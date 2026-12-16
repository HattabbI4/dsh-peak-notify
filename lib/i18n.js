/**
 * Host-side copy for the native prompt/notification flow.
 * Add a locale by adding one entry here; the client has its own matching UI
 * dictionary because browser modules cannot import this file directly.
 */

export const FALLBACK_LOCALE = 'en'

export const HOST_MESSAGES = {
  en: {
    'choice.postpone': 'Postpone',
    'choice.continue': 'Continue',
    'choice.yesAuto': 'Yes, resume',
    'choice.yesRemind': 'Yes, remind me',
    'choice.no': 'No, stop',
    'choice.skipPeak': "Don't ask during this peak",
    'choice.never': "Don't ask again",
    'warn.header': 'Peak hours',
    'warn.question': "It's peak hours on DeepSeek — this request may cost more. What would you like to do?",
    'warn.detail': 'The higher rate applies until **{ends}**.\n\nYou can run the request now or postpone it until the peak ends.',
    'warn.postpone.auto': "Don't run it now; it will resume automatically after the peak.",
    'warn.postpone.confirm': "Don't run it now; I'll remind you after the peak and ask whether to continue.",
    'warn.continue': 'Run the request now, at peak-hour rates.',
    'defer.header': 'Postponed request',
    'defer.question.auto': 'Resume the request when peak hours end?',
    'defer.question.confirm': 'Remind you when peak hours end?',
    'defer.detail.auto': 'At the end of the peak — at **{ends}** — the request will run automatically. If you choose "No", the current answer and its tools will be stopped, and the request will not resume.',
    'defer.detail.confirm': 'At the end of the peak — at **{ends}** — I\'ll remind you and ask whether to continue. If you choose "No", the current answer and its tools will be stopped, and the request will not resume.',
    'defer.yes.desc.auto': 'The request will run automatically after the peak; a notification will appear.',
    'defer.yes.desc.confirm': 'At the end of the peak, a notification will offer Continue or Delete request.',
    'defer.no.desc': 'Stop the current answer and its tools; do not resume the request.',
    'pref.header': 'Peak hours',
    'pref.question': 'The request will continue now. What should happen with warnings during future peak hours?',
    'pref.detail': 'To keep warnings as they are, just close this card. You can change this later in Settings → Peak hours.',
    'pref.skipPeak.desc': "Don't warn again until the current peak ends ({ends}); I'll ask again next peak.",
    'pref.never.desc': "Don't warn again unless you re-enable warnings in Settings.",
  },
  ru: {
    'choice.postpone': 'Отложить',
    'choice.continue': 'Продолжить',
    'choice.yesAuto': 'Да, возобновить',
    'choice.yesRemind': 'Да, напомнить',
    'choice.no': 'Нет, остановить',
    'choice.skipPeak': 'Не спрашивать в этот пик',
    'choice.never': 'Не спрашивать',
    'warn.header': 'Часы пик',
    'warn.question': 'Сейчас часы пик DeepSeek — запрос может стоить дороже. Что сделать?',
    'warn.detail': 'Повышенный тариф действует до **{ends}**.\n\nМожно выполнить запрос сразу или отложить его до окончания пика.',
    'warn.postpone.auto': 'Не выполнять сейчас; запрос автоматически продолжится после пика.',
    'warn.postpone.confirm': 'Не выполнять сейчас; напомню после пика и спрошу, продолжать ли.',
    'warn.continue': 'Выполнить запрос сейчас, по тарифу часов пик.',
    'defer.header': 'Отложить запрос',
    'defer.question.auto': 'Возобновить запрос, когда часы пик закончатся?',
    'defer.question.confirm': 'Напомнить, когда часы пик закончатся?',
    'defer.detail.auto': 'В конце пика — в **{ends}** — запрос выполнится автоматически. Если выбрать «Нет», текущий ответ и его инструменты будут остановлены, а запрос не возобновится.',
    'defer.detail.confirm': 'В конце пика — в **{ends}** — я напомню о запросе и спрошу, продолжать ли. Если выбрать «Нет», текущий ответ и его инструменты будут остановлены, а запрос не возобновится.',
    'defer.yes.desc.auto': 'Запрос выполнится автоматически после пика; появится уведомление.',
    'defer.yes.desc.confirm': 'В конце пика появится уведомление с выбором «Продолжить» или «Удалить запрос».',
    'defer.no.desc': 'Остановить текущий ответ и его инструменты; запрос не возобновлять.',
    'pref.header': 'Часы пик',
    'pref.question': 'Запрос продолжится сейчас. Что делать с предупреждениями в следующие часы пик?',
    'pref.detail': 'Чтобы оставить предупреждения как есть, просто закройте эту карточку. Изменить выбор можно в разделе «Настройки → Часы пик».',
    'pref.skipPeak.desc': 'Больше не предупреждать до конца текущего пика ({ends}); в следующий пик спрошу снова.',
    'pref.never.desc': 'Больше не предупреждать никогда, пока вы не включите предупреждения снова в настройках.',
  },
}

export const HOST_ALIASES = {
  en: {
    postpone: ['postpone', 'defer', 'later'],
    continue: ['continue', 'proceed'],
    yes: ['yes', 'resume', 'remind'],
    no: ['no', 'stop', 'cancel'],
    skipPeak: ['this peak', 'until the end', 'current peak'],
    never: ['never', 'do not ask again', "don't ask again", 'dont ask again', 'stop asking', 'mute'],
  },
  ru: {
    postpone: ['отлож'],
    continue: ['продолж'],
    yes: ['да', 'возобнов', 'напомин'],
    no: ['нет', 'останов'],
    skipPeak: ['этот пик', 'до конца'],
    never: ['навсегда', 'никогда', 'больше не'],
  },
}

export function interpolateMessage(template, params) {
  if (!params) return template
  return template.replace(/\{(\w+)\}/g, (_, key) => String(params[key] ?? ''))
}

/** Map an arbitrary DSH locale id to a locale this plugin ships, or undefined. */
export function normalizeLocale(locale) {
  if (typeof locale !== 'string') return undefined
  const primary = locale.trim().toLowerCase().split(/[-_]/)[0]
  return Object.hasOwn(HOST_MESSAGES, primary) ? primary : undefined
}

/** Unknown UI languages fall back to English; adding a language is adding a dictionary entry. */
export function hostLocale(preference) {
  return normalizeLocale(preference) ?? FALLBACK_LOCALE
}

export function hostMessage(locale, key, params) {
  const code = hostLocale(locale)
  const template = HOST_MESSAGES[code][key] ?? HOST_MESSAGES[FALLBACK_LOCALE][key] ?? key
  return interpolateMessage(template, params)
}

export function hostAliases(locale, key) {
  const code = hostLocale(locale)
  return HOST_ALIASES[code][key] ?? HOST_ALIASES[FALLBACK_LOCALE][key] ?? []
}
