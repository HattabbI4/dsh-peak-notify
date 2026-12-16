/**
 * Host half of the DeepSeek peak-hours guard.
 *
 * A human prompt that arrives during a peak interval is paused at `agent/pre-step`.
 * The built-in question card collects the user's choice. Postponed messages are
 * stored in a DSH storage domain and delivered again after the peak; delivery is
 * idempotent by the original message id. After a peak the browser shows a
 * theme-styled notice from the live configuration.
 */

import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { randomUUID } from 'node:crypto'
import {
  DEFAULT_CONFIG, DEFAULT_HOLIDAYS, DEFAULT_INTERVALS, DEFAULT_TIME_ZONE, DEFAULT_WEEKDAYS,
  describePeakEnd, fetchOfficialSchedule, isValidTimeZone, peakAt,
} from './lib/schedule.js'
import { hostAliases, hostLocale, hostMessage } from './lib/i18n.js'

export const inject = ['agents', 'sessions', 'sessionController', 'storageDomain', 'userQuestions', 'settings', 'configEditor']

/** Resolve schemastery from the running Harness, as a local linked bundle has no own node_modules. */
function loadSchemastery() {
  const anchors = []
  try {
    if (typeof process.argv[1] === 'string' && process.argv[1] !== '') anchors.push(pathToFileURL(process.argv[1]).href)
  } catch { /* the running entry has no file URL */ }
  anchors.push(import.meta.url)
  for (const anchor of anchors) {
    try {
      const mod = createRequire(anchor)('@deepseek-ai/schemastery')
      if (mod) return mod.default || mod
    } catch { /* try the next anchor */ }
  }
  return undefined
}

const Schema = loadSchemastery()
const supportsVolatile = (() => {
  try { return typeof Schema?.boolean?.().volatile === 'function' } catch { return false }
})()

const volatile = schema => supportsVolatile ? schema.volatile() : schema
const IntervalSchema = Schema && Schema.object({
  start: Schema.string().required(),
  end: Schema.string().required(),
})

export const Config = Schema && Schema.object({
  timeZone: volatile(Schema.string()).default(DEFAULT_TIME_ZONE),
  weekdays: volatile(Schema.array(Schema.number())).default([...DEFAULT_WEEKDAYS]),
  intervals: volatile(Schema.array(IntervalSchema)).default(DEFAULT_INTERVALS.map(item => ({ ...item }))),
  holidays: volatile(Schema.array(Schema.string())).default([...DEFAULT_HOLIDAYS]),
  excludeHolidays: volatile(Schema.boolean()).default(true),
  autoSync: volatile(Schema.boolean()).default(true),
  resumeMode: volatile(Schema.union(['auto', 'confirm'])).default('auto'),
  muted: volatile(Schema.boolean()).default(false),
  exemptUntil: volatile(Schema.number()).default(0),
  notice: volatile(Schema.any()).default(null),
  noticeResponse: volatile(Schema.any()).default(null),
})

const DOMAIN_NAME = 'peak_notify'
const DOMAIN_VERSION = 1
const TABLE = 'pending'
const KEY_CHOICE = 'peak-choice'
const KEY_DEFER = 'peak-defer'
const KEY_CONTINUE = 'peak-continue'
const RETRY_MS = 30_000

const pendingRecordSchema = {
  parse(value) {
    if (!value || typeof value !== 'object'
      || typeof value.id !== 'string'
      || typeof value.sessionId !== 'string'
      || !Array.isArray(value.messages) || value.messages.length === 0
      || !Number.isFinite(value.dueAt)) {
      throw new Error('Invalid peak-notify pending record')
    }
    return value
  },
}

function configValue(config, key) {
  const value = config?.[key]
  return value && typeof value.get === 'function' ? value.get() : value
}

function log(...args) {
  console.warn('[peak-notify]', ...args)
}

function isHumanMessage(message) {
  return message?.role === 'user' && message.source?.kind === 'user'
}

export function pickAnswerChoice(answer, id, choices) {
  const item = answer?.answers?.find(entry => entry.id === id)
  if (!item) return undefined
  const custom = typeof item.custom === 'string' ? item.custom.trim().toLowerCase() : ''
  if (custom) {
    const tokens = custom.split(/[^a-zа-яё0-9]+/i).filter(Boolean)
    for (const choice of choices) {
      if (custom === choice.label.toLowerCase()) return choice.value
      if (choice.aliases?.some(alias => alias.length <= 3 ? tokens.includes(alias) : custom.includes(alias))) {
        return choice.value
      }
    }
    return undefined
  }
  return choices.find(choice => choice.label === item.selected?.[0])?.value
}

export function apply(ctx, config) {
  let closed = false
  let ready
  let domain
  let pendingTable
  let wakeTimer
  let pendingSync
  let processingAll = false
  let entryId = 'peak-notify'
  const memory = new Map()
  const processing = new Set()

  try {
    const entry = ctx.fiber?.entry
    if (entry?.id) entryId = String(entry.id).split(':').pop()
  } catch { /* retain the patch id */ }

  try {
    ctx.effect(() => ctx.settings.configure({ auto: false }), 'peak-notify: disable generated settings page')
  } catch (error) {
    log('settings.configure failed:', error?.message ?? error)
  }

  /** Read live config; settings.describe reflects volatile edits immediately. */
  function readConfig() {
    try {
      const described = ctx.settings.describe({ redactSecrets: true })
      const found = described.find(item => item?.ns === entryId)
        ?? described.find(item => typeof item?.ns === 'string' && item.ns.endsWith(':peak-notify'))
      if (found?.value && typeof found.value === 'object') return found.value
    } catch (error) {
      log('settings.describe failed:', error?.message ?? error)
    }
    const result = {}
    for (const key of Object.keys(DEFAULT_CONFIG)) {
      const value = configValue(config, key)
      result[key] = value === undefined ? DEFAULT_CONFIG[key] : value
    }
    result.notice = configValue(config, 'notice') ?? null
    result.noticeResponse = configValue(config, 'noticeResponse') ?? null
    return result
  }

  function value(key) {
    const current = readConfig()
    return current[key] === undefined ? DEFAULT_CONFIG[key] : current[key]
  }

  /** The DSH UI language is persisted under the locale entry's `preference` field. */
  function dshLocale() {
    try {
      const described = ctx.settings.describe({ redactSecrets: true })
      const found = described.find(item => item?.ns === 'locale')
      return hostLocale(found?.value?.preference)
    } catch {
      return hostLocale(undefined)
    }
  }

  /**
   * Startup runs inside HMR's async-local transaction; a config write there fails
   * as a nested transaction. Leave that async context when the HMR service exposes
   * its AsyncLocalStorage, and run normally in environments without HMR.
   */
  function withoutHmrTransaction(operation) {
    const storage = ctx.get('hmr')?.executing
    if (storage && typeof storage.exit === 'function' && storage.getStore() === true) {
      return storage.exit(operation)
    }
    return operation()
  }

  function scheduleInput() {
    const current = readConfig()
    return {
      weekdays: pendingSync?.weekdays ?? current.weekdays,
      intervals: pendingSync?.intervals ?? current.intervals,
      holidays: current.holidays,
      excludeHolidays: pendingSync?.excludeHolidays ?? current.excludeHolidays,
    }
  }

  function peakNow(timestamp = Date.now()) {
    return peakAt(timestamp, scheduleInput())
  }

  function displayZone() {
    const zone = value('timeZone')
    return isValidTimeZone(zone) ? zone : DEFAULT_TIME_ZONE
  }

  async function writeConfig(patch) {
    const entry = ctx.fiber?.entry
    const editor = ctx.get('configEditor') ?? ctx.configEditor
    if (!entry || !editor) throw new Error('peak-notify: configuration editor is unavailable')
    await editor.edit(entry, current => ({ ...current, ...patch }))
  }

  const store = {
    entries() {
      return pendingTable ? [...pendingTable.entries()] : [...memory.entries()]
    },
    async put(id, record) {
      if (pendingTable) await pendingTable.put(id, record)
      else memory.set(id, record)
    },
    async delete(id) {
      if (pendingTable) await pendingTable.delete(id)
      else memory.delete(id)
    },
  }

  async function syncSchedule() {
    if (value('autoSync') !== true) return
    try {
      const fetched = await fetchOfficialSchedule()
      const current = readConfig()
      const changed = JSON.stringify(current.intervals) !== JSON.stringify(fetched.intervals)
        || JSON.stringify(current.weekdays) !== JSON.stringify(fetched.weekdays)
        || Boolean(current.excludeHolidays) !== fetched.excludeHolidays
      if (changed) {
        pendingSync = fetched
        await flushPendingSync()
      }
    } catch (error) {
      log('official pricing page check failed; keeping the current schedule:', error?.message ?? error)
    }
  }

  async function flushPendingSync() {
    if (!pendingSync || closed) return
    try {
      await writeConfig({
        intervals: pendingSync.intervals,
        weekdays: pendingSync.weekdays,
        excludeHolidays: pendingSync.excludeHolidays,
      })
      pendingSync = undefined
      log('peak schedule updated from the official pricing page')
    } catch (error) {
      log('could not save the fetched schedule; will retry on the next request:', error?.message ?? error)
    }
  }

  async function openStore() {
    try {
      domain = await ctx.storageDomain.open({
        name: DOMAIN_NAME,
        version: DOMAIN_VERSION,
        tables: { [TABLE]: { valueSchema: pendingRecordSchema } },
      })
      pendingTable = domain.table(TABLE)
    } catch (error) {
      log('durable pending store is unavailable; using memory for this run:', error?.message ?? error)
    }
  }

  function clearWakeTimer() {
    if (wakeTimer !== undefined) {
      clearTimeout(wakeTimer)
      wakeTimer = undefined
    }
  }

  function scheduleWake() {
    clearWakeTimer()
    if (closed) return
    let next = Infinity
    for (const [id, job] of store.entries()) {
      if (!processing.has(id)) next = Math.min(next, job.dueAt)
    }
    if (next === Infinity) return
    const delay = Math.max(0, Math.min(next - Date.now(), 2_147_000_000))
    wakeTimer = setTimeout(() => {
      wakeTimer = undefined
      void processDue()
    }, delay)
  }

  function hasMessage(agent, messageId) {
    if (agent.session.ownEvents().some(event => event.type === 'user/message' && event.data?.id === messageId)) return true
    return agent.inbox.nextTurn.some(message => message.id === messageId)
      || agent.inbox.nextStep.some(message => message.id === messageId)
  }

  async function deliver(job) {
    const resolved = await ctx.sessionController.resolveAgent(job.sessionId)
    if (resolved?.error) {
      const code = resolved.error.code
      if (code === 'session/not-found') return { outcome: 'missing' }
      const error = new Error(`session resolve failed: ${code ?? 'unknown'}`)
      error.retryable = true
      throw error
    }
    const agent = resolved.agent
    for (const message of job.messages) {
      if (!hasMessage(agent, message.id)) agent.followup(message)
    }
    try {
      await ctx.sessions.flush(agent.session)
    } catch (error) {
      log('session flush after resume failed:', error?.message ?? error)
    }
    return { outcome: 'delivered', agent }
  }

  function autoNotice(job) {
    return {
      id: job.id,
      kind: 'resumed',
      createdAt: Date.now(),
    }
  }

  function confirmNotice(job) {
    return {
      id: job.id,
      kind: 'confirm',
      createdAt: Date.now(),
    }
  }

  async function clearNotice(id) {
    try {
      const notice = value('notice')
      const response = value('noticeResponse')
      if (notice?.id === id || response?.id === id) {
        await writeConfig({ notice: null, noticeResponse: null })
      }
    } catch (error) {
      log('could not clear a peak notice:', error?.message ?? error)
    }
  }

  async function waitForNoticeResponse(id) {
    for (;;) {
      if (closed) return 'closed'
      const response = value('noticeResponse')
      if (response?.id === id && (response.choice === 'continue' || response.choice === 'cancel')) {
        return response.choice
      }
      const notice = value('notice')
      if (!notice || notice.id !== id) return 'dismissed'
      await new Promise(resolve => setTimeout(resolve, 300))
    }
  }

  async function retryLater(id, job, extra = {}) {
    await store.put(id, { ...job, ...extra, dueAt: Date.now() + RETRY_MS })
  }

  async function handleDueJob(id, job) {
    if (closed) return
    const peak = peakNow()
    if (peak) {
      // The host may have been closed through this peak and opened during another one.
      await store.put(id, { ...job, dueAt: peak.endsAt })
      return
    }

    if (job.delivered) {
      if (job.needsNotice) {
        await writeConfig({ notice: autoNotice(job), noticeResponse: null })
      }
      await store.delete(id)
      return
    }

    const mode = value('resumeMode') === 'confirm' ? 'confirm' : 'auto'

    if (mode === 'confirm') {
      try {
        await writeConfig({ notice: confirmNotice(job), noticeResponse: null })
      } catch (error) {
        log('could not show the confirmation notice:', error?.message ?? error)
        await retryLater(id, job)
        return
      }
      const response = await waitForNoticeResponse(id)
      if (response === 'closed') return
      if (response === 'dismissed') {
        await retryLater(id, job)
        return
      }
      if (response === 'cancel') {
        await clearNotice(id)
        await store.delete(id)
        return
      }
      // Explicit Continue: deliver, then retire the notice only after confirming delivery.
      let result
      try {
        result = await deliver(job)
      } catch (error) {
        log('deferred request could not be resumed:', error?.message ?? error)
        await clearNotice(id)
        await retryLater(id, job)
        return
      }
      if (result.outcome === 'missing') {
        await clearNotice(id)
        await store.delete(id)
        return
      }
      await store.put(id, { ...job, delivered: true, needsNotice: false })
      await clearNotice(id)
      await store.delete(id)
      return
    }

    // Automatic resume, followed by a dismissible notice.
    let result
    try {
      result = await deliver(job)
    } catch (error) {
      log('deferred request could not be resumed:', error?.message ?? error)
      await retryLater(id, job)
      return
    }
    if (result.outcome === 'missing') {
      await store.delete(id)
      return
    }
    await store.put(id, { ...job, delivered: true, needsNotice: true })
    try {
      await writeConfig({ notice: autoNotice(job), noticeResponse: null })
      await store.delete(id)
    } catch (error) {
      log('could not show the resumed notice; will retry:', error?.message ?? error)
      await retryLater(id, job, { delivered: true, needsNotice: true })
    }
  }

  function rowsDue() {
    const now = Date.now()
    return store.entries()
      .filter(([id, job]) => !processing.has(id) && job.dueAt <= now)
      .sort((a, b) => a[1].dueAt - b[1].dueAt)
  }

  async function processDue() {
    if (closed || processingAll) return
    processingAll = true
    try {
      for (;;) {
        if (closed) break
        const due = rowsDue()
        if (due.length === 0) break
        for (const [id, job] of due) {
          if (closed) break
          if (processing.has(id)) continue
          processing.add(id)
          try {
            await handleDueJob(id, job)
          } catch (error) {
            log('background task failed:', error?.message ?? error)
            const present = store.entries().some(([key]) => key === id)
            if (present) {
              try { await retryLater(id, job) } catch { /* nothing else to persist */ }
            }
          } finally {
            processing.delete(id)
          }
        }
      }
    } finally {
      processingAll = false
      scheduleWake()
    }
  }

  async function ask(agent, signal, questions) {
    return ctx.userQuestions.ask({ agent, signal, questions })
  }

  async function askUntilChosen(agent, signal, questions, id, choices) {
    for (;;) {
      if (signal?.aborted) return { aborted: true }
      let answer
      try {
        answer = await ask(agent, signal, questions)
      } catch (error) {
        if (signal?.aborted) return { aborted: true }
        // Closing, skipping or typing an unrecognized answer must never silently run
        // the request during peak hours: ask again until one of the options is chosen.
        if (error?.code === 'ASK_CANCELLED') continue
        return { error }
      }
      if (signal?.aborted) return { aborted: true }
      const choice = pickAnswerChoice(answer, id, choices)
      if (choice !== undefined) return { choice }
    }
  }

  async function persistPostponed(agent, messages, endsAt) {
    const record = {
      id: randomUUID(),
      sessionId: agent.id,
      messages,
      dueAt: endsAt,
      createdAt: Date.now(),
      delivered: false,
      needsNotice: false,
    }
    await store.put(record.id, record)
    return record
  }

  function messageExcerpt(messages) {
    const text = messages
      .flatMap(message => Array.isArray(message.content) ? message.content : [])
      .filter(block => block?.type === 'text' && typeof block.text === 'string')
      .map(block => block.text.replace(/\s+/g, ' ').trim())
      .filter(Boolean)
      .join(' ')
    if (!text) return ''
    return text.length > 90 ? `${text.slice(0, 89)}…` : text
  }

  async function showDeferredNotice(record, messages) {
    const excerpt = messageExcerpt(messages)
    try {
      await writeConfig({
        notice: {
          id: record.id,
          kind: 'deferred',
          excerpt,
          endsAt: record.dueAt,
          createdAt: Date.now(),
        },
        noticeResponse: null,
      })
    } catch (error) {
      log('could not show the deferred notice:', error?.message ?? error)
    }
  }

  async function setExemption(endsAt) {
    await writeConfig({ exemptUntil: endsAt })
  }

  async function setMuted() {
    await writeConfig({ muted: true })
  }

  async function onPreStep(payload, next) {
    const { agent, messages, signal } = payload
    const human = messages.filter(isHumanMessage)
    if (human.length === 0) return next()
    if (agent.session?.header?.origin === 'subagent') return next()

    await ready
    if (closed) return next()
    await flushPendingSync()

    const now = Date.now()
    const peak = peakNow(now)
    if (!peak) return next()
    const current = readConfig()
    if (current.muted === true) return next()
    if (Number(current.exemptUntil) > now) return next()

    const locale = dshLocale()
    const tr = (key, params) => hostMessage(locale, key, params)
    const labels = {
      postpone: tr('choice.postpone'),
      continue: tr('choice.continue'),
      yesAuto: tr('choice.yesAuto'),
      yesRemind: tr('choice.yesRemind'),
      no: tr('choice.no'),
      skipPeak: tr('choice.skipPeak'),
      never: tr('choice.never'),
    }
    const ends = describePeakEnd(peak.endsAt, displayZone(), locale)
    const resumeMode = value('resumeMode') === 'confirm' ? 'confirm' : 'auto'
    const warningQuestion = [{
      id: KEY_CHOICE,
      header: tr('warn.header'),
      question: tr('warn.question'),
      detail: tr('warn.detail', { ends }),
      options: [
        {
          label: labels.postpone,
          description: tr(resumeMode === 'confirm' ? 'warn.postpone.confirm' : 'warn.postpone.auto'),
        },
        { label: labels.continue, description: tr('warn.continue') },
      ],
    }]
    const warningChoices = [
      { value: 'postpone', label: labels.postpone, aliases: hostAliases(locale, 'postpone') },
      { value: 'continue', label: labels.continue, aliases: hostAliases(locale, 'continue') },
    ]
    const first = await askUntilChosen(agent, signal, warningQuestion, KEY_CHOICE, warningChoices)
    if (first.aborted) return next()
    if (first.error) {
      // No answer surface (CLI, API-only client): never block the user's work.
      log('peak warning could not be shown:', first.error?.code ?? first.error?.message ?? first.error)
      return next()
    }
    const firstChoice = first.choice

    if (firstChoice === 'postpone') {
      const auto = resumeMode === 'auto'
      const yesLabel = auto ? labels.yesAuto : labels.yesRemind
      const deferQuestion = [{
        id: KEY_DEFER,
        header: tr('defer.header'),
        question: tr(auto ? 'defer.question.auto' : 'defer.question.confirm'),
        detail: tr(auto ? 'defer.detail.auto' : 'defer.detail.confirm', { ends }),
        options: [
          {
            label: yesLabel,
            description: tr(auto ? 'defer.yes.desc.auto' : 'defer.yes.desc.confirm'),
          },
          { label: labels.no, description: tr('defer.no.desc') },
        ],
      }]
      const deferChoices = [
        { value: 'yes', label: yesLabel, aliases: hostAliases(locale, 'yes') },
        { value: 'no', label: labels.no, aliases: hostAliases(locale, 'no') },
      ]
      const second = await askUntilChosen(agent, signal, deferQuestion, KEY_DEFER, deferChoices)
      if (second.aborted) return next()
      if (!second.error && second.choice === 'no') {
        agent.cancel({ kind: 'hook', reason: 'peak-hours: user stopped the request' })
        return { kind: 'reject' }
      }
      // Explicit Yes, or the confirmation surface disappeared after the user already
      // chose to postpone: scheduling is the safe default.
      try {
        const record = await persistPostponed(agent, human, peak.endsAt)
        await showDeferredNotice(record, human)
        scheduleWake()
        return { kind: 'reject' }
      } catch (error) {
        log('could not save a postponed request:', error?.message ?? error)
        return next()
      }
    }

    if (firstChoice === 'continue') {
      const continueQuestion = [{
        id: KEY_CONTINUE,
        header: tr('pref.header'),
        question: tr('pref.question'),
        detail: tr('pref.detail'),
        options: [
          { label: labels.skipPeak, description: tr('pref.skipPeak.desc', { ends }) },
          { label: labels.never, description: tr('pref.never.desc') },
        ],
      }]
      let second
      try {
        second = await ask(agent, signal, continueQuestion)
      } catch (error) {
        if (signal?.aborted) return next()
        return next()
      }
      if (signal?.aborted) return next()
      const continueChoice = pickAnswerChoice(second, KEY_CONTINUE, [
        { value: 'skipPeak', label: labels.skipPeak, aliases: hostAliases(locale, 'skipPeak') },
        { value: 'never', label: labels.never, aliases: hostAliases(locale, 'never') },
      ])
      try {
        if (continueChoice === 'skipPeak') await setExemption(peak.endsAt)
        else if (continueChoice === 'never') await setMuted()
      } catch (error) {
        log('could not save the warning preference:', error?.message ?? error)
      }
      return next()
    }

    // Defensive fallback; askUntilChosen only returns one of warningChoices.
    return next()
  }

  function onPreStepSafe(payload, next) {
    return onPreStep(payload, next).catch(error => {
      log('request guard failed open:', error?.message ?? error)
      return next()
    })
  }

  ctx.on('agent/pre-step', onPreStepSafe)

  ready = (async () => {
    await openStore()
    await withoutHmrTransaction(() => syncSchedule())
    scheduleWake()
    // Let the freshly applied plugin see jobs that became due while DSH was closed.
    void processDue()
  })().catch(error => {
    log('startup failed:', error?.message ?? error)
  })

  ctx.effect(() => () => {
    closed = true
    clearWakeTimer()
    return (async () => {
      await ready
      if (domain) await domain.close().catch(error => log('domain close failed:', error?.message ?? error))
    })()
  }, 'peak-notify: timers and durable pending store')
}
