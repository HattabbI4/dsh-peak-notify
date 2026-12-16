import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
import {
  FALLBACK_LOCALE, HOST_MESSAGES, hostAliases, hostLocale, hostMessage, interpolateMessage, normalizeLocale,
} from '../lib/i18n.js'
import { pickAnswerChoice } from '../index.js'

const placeholders = text => [...text.matchAll(/\{(\w+)\}/g)].map(match => match[1]).sort()

test('host dictionaries are complete and keep identical placeholders', () => {
  const en = HOST_MESSAGES.en
  const ru = HOST_MESSAGES.ru
  assert.deepEqual(Object.keys(ru).sort(), Object.keys(en).sort())
  for (const key of Object.keys(en)) {
    assert.ok(en[key].trim().length > 0, `empty English message: ${key}`)
    assert.ok(ru[key].trim().length > 0, `empty Russian message: ${key}`)
    assert.deepEqual(placeholders(ru[key]), placeholders(en[key]), `placeholder mismatch: ${key}`)
  }
})

test('DSH locale ids normalize to a supported host locale with English fallback', () => {
  assert.equal(normalizeLocale('ru'), 'ru')
  assert.equal(normalizeLocale('ru-RU'), 'ru')
  assert.equal(normalizeLocale('en-US'), 'en')
  assert.equal(normalizeLocale('zh-CN'), undefined)
  assert.equal(normalizeLocale(undefined), undefined)
  assert.equal(hostLocale('ru-RU'), 'ru')
  assert.equal(hostLocale('zh-CN'), FALLBACK_LOCALE)
  assert.equal(hostLocale(undefined), FALLBACK_LOCALE)
})

test('host messages interpolate and fall back to English', () => {
  const ends = '10:00 (UTC)'
  const en = hostMessage('en-US', 'warn.detail', { ends })
  assert.match(en, /higher rate applies until/)
  assert.match(en, /10:00 \(UTC\)/)
  assert.match(hostMessage('ru', 'warn.detail', { ends }), /Повышенный тариф/)
  assert.match(hostMessage('zh', 'warn.detail', { ends }), /higher rate applies until/)
  assert.equal(hostMessage('en', 'missing.key'), 'missing.key')
  assert.equal(interpolateMessage('A {x} and {y}', { x: 'one' }), 'A one and ')
  assert.deepEqual(hostAliases('ru', 'postpone'), ['отлож'])
  assert.ok(hostAliases('en', 'postpone').includes('postpone'))
})

test('English custom answers map through the same option picker', () => {
  const choices = [
    { value: 'postpone', label: 'Postpone', aliases: hostAliases('en', 'postpone') },
    { value: 'continue', label: 'Continue', aliases: hostAliases('en', 'continue') },
  ]
  const answer = (selected, custom) => ({ answers: [{ id: 'choice', selected, ...(custom === undefined ? {} : { custom }) }] })
  assert.equal(pickAnswerChoice(answer([], 'defer for later'), 'choice', choices), 'postpone')
  assert.equal(pickAnswerChoice(answer([], 'proceed now'), 'choice', choices), 'continue')
  assert.equal(pickAnswerChoice(answer([]), 'choice', choices), undefined)
  assert.equal(pickAnswerChoice(answer([], 'some unrelated text'), 'choice', choices), undefined)
})

test('browser dictionaries en/ru have parity, day labels and matching placeholders', () => {
  let entry
  const source = fs.readFileSync(new URL('../client.js', import.meta.url), 'utf8')
  vm.runInNewContext(source, { window: { __ModuleLoader__: { load(value) { entry = value } } } })
  assert.equal(entry.id, 'dsh-peak-notify')
  const plugin = entry.factory(() => ({}))
  let dictionaries
  const ctx = {
    locale: {
      register(ns, dicts) { dictionaries = dicts; return () => {} },
      bind() { return key => dictionaries?.en?.[key] ?? key },
      getLocale() { return { active: 'en', locales: [], revision: 0 } },
      subscribe() { return () => {} },
    },
    configForms: {
      get() { return { getSnapshot() { return { status: 'loading', value: undefined, writable: false } }, subscribe() { return () => {} } } },
      whileServed() { return () => {} },
    },
    slots: { inject() { return () => {} }, register() { return () => {} } },
    effect(callback) { callback() },
  }
  plugin.apply(ctx)
  assert.deepEqual(Object.keys(dictionaries).sort(), ['en', 'ru'])
  assert.deepEqual(Object.keys(dictionaries.ru).sort(), Object.keys(dictionaries.en).sort())
  for (const code of ['en', 'ru']) {
    for (let day = 1; day <= 7; day++) {
      assert.ok(dictionaries[code][`day.${day}.short`])
      assert.ok(dictionaries[code][`day.${day}.long`])
    }
    for (const key of Object.keys(dictionaries[code])) {
      assert.ok(dictionaries[code][key].trim().length > 0, `empty ${code} UI message: ${key}`)
    }
  }
  for (const key of Object.keys(dictionaries.en)) {
    assert.deepEqual(placeholders(dictionaries.ru[key]), placeholders(dictionaries.en[key]), `UI placeholder mismatch: ${key}`)
  }
})
