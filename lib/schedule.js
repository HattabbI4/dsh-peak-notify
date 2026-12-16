/**
 * Peak-hours policy, independent of DSH so it can be unit-tested with plain Node.
 * Schedule wall times are UTC, exactly as the official pricing page states them.
 */

export const SOURCE_URL = 'https://api-docs.deepseek.com/quick_start/pricing/'
export const SOURCE_TIME_ZONE = 'UTC'
export const DEFAULT_TIME_ZONE = 'Asia/Yekaterinburg'
export const CHINA_TIME_ZONE = 'Asia/Shanghai'

export const DEFAULT_WEEKDAYS = Object.freeze([1, 2, 3, 4, 5])
export const DEFAULT_INTERVALS = Object.freeze([
  Object.freeze({ start: '01:00', end: '04:00' }),
  Object.freeze({ start: '06:00', end: '10:00' }),
])

// Official Chinese public-holiday periods. The pricing page excludes these days.
const HOLIDAY_RANGES = [
  ['2026-01-01', '2026-01-03'],
  ['2026-02-15', '2026-02-23'],
  ['2026-04-04', '2026-04-06'],
  ['2026-05-01', '2026-05-05'],
  ['2026-06-19', '2026-06-21'],
  ['2026-09-25', '2026-09-27'],
  ['2026-10-01', '2026-10-07'],
  ['2027-01-01', '2027-01-03'],
  ['2027-02-05', '2027-02-13'],
  ['2027-04-03', '2027-04-05'],
  ['2027-05-01', '2027-05-05'],
  ['2027-06-09', '2027-06-09'],
  ['2027-09-15', '2027-09-15'],
  ['2027-10-01', '2027-10-07'],
]

function dateRange(start, end) {
  const [y, m, d] = start.split('-').map(Number)
  let cursor = Date.UTC(y, m - 1, d)
  const last = Date.UTC(...end.split('-').map((v, i) => i === 1 ? Number(v) - 1 : Number(v)))
  const dates = []
  while (cursor <= last) {
    dates.push(new Date(cursor).toISOString().slice(0, 10))
    cursor += 86_400_000
  }
  return dates
}

export const DEFAULT_HOLIDAYS = Object.freeze([...new Set(HOLIDAY_RANGES.flatMap(([a, b]) => dateRange(a, b)))])

export const DEFAULT_CONFIG = Object.freeze({
  timeZone: DEFAULT_TIME_ZONE,
  weekdays: DEFAULT_WEEKDAYS,
  intervals: DEFAULT_INTERVALS,
  holidays: DEFAULT_HOLIDAYS,
  excludeHolidays: true,
  autoSync: true,
  resumeMode: 'auto',
  muted: false,
  exemptUntil: 0,
})

/** Parse HH:MM into minutes from midnight; invalid values return undefined. */
export function clockMinutes(value) {
  if (typeof value !== 'string') return undefined
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim())
  if (!match) return undefined
  const hours = Number(match[1])
  const minutes = Number(match[2])
  if (hours > 24 || minutes > 59 || (hours === 24 && minutes !== 0)) return undefined
  return hours * 60 + minutes
}

function clockString(minutes) {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
}

function normalizeWeekdays(value) {
  if (value === undefined) return new Set(DEFAULT_WEEKDAYS)
  if (!Array.isArray(value)) return new Set(DEFAULT_WEEKDAYS)
  return new Set(value.filter(day => Number.isInteger(day) && day >= 1 && day <= 7))
}

function normalizeIntervals(value) {
  if (value === undefined) value = DEFAULT_INTERVALS
  if (!Array.isArray(value)) return []
  const intervals = []
  for (const item of value) {
    const start = clockMinutes(item?.start)
    const end = clockMinutes(item?.end)
    if (start === undefined || end === undefined || start >= end) continue
    intervals.push({ start, end })
  }
  intervals.sort((a, b) => a.start - b.start)
  return intervals
}

function normalizeHolidays(value) {
  if (value === undefined) return new Set(DEFAULT_HOLIDAYS)
  if (!Array.isArray(value)) return new Set(DEFAULT_HOLIDAYS)
  return new Set(value.filter(date => typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)))
}

export function isValidTimeZone(timeZone) {
  if (typeof timeZone !== 'string' || timeZone.length === 0 || timeZone.length > 80) return false
  try {
    new Intl.DateTimeFormat('en-US', { timeZone }).format(0)
    return true
  } catch {
    return false
  }
}

function partsInZone(timestamp, timeZone) {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })
  const parts = {}
  for (const part of formatter.formatToParts(new Date(timestamp))) {
    if (part.type !== 'literal') parts[part.type] = part.value
  }
  const weekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday)
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour) % 24,
    minute: Number(parts.minute),
    weekday,
  }
}

/** The calendar date in China, where "Chinese public holidays" are defined. */
export function chinaDate(timestamp) {
  const p = partsInZone(timestamp, CHINA_TIME_ZONE)
  return `${String(p.year).padStart(4, '0')}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`
}

/**
 * Return the current peak interval and its UTC end, or null outside peak.
 * Schedule days, hours and holidays are evaluated in UTC / China time respectively.
 */
export function peakAt(timestamp, schedule) {
  const date = new Date(timestamp)
  if (Number.isNaN(date.getTime())) return null
  const isoDay = date.getUTCDay() === 0 ? 7 : date.getUTCDay()
  if (!normalizeWeekdays(schedule?.weekdays).has(isoDay)) return null
  if ((schedule?.excludeHolidays ?? true) && normalizeHolidays(schedule?.holidays).has(chinaDate(timestamp))) return null
  const minutes = date.getUTCHours() * 60 + date.getUTCMinutes()
  const interval = normalizeIntervals(schedule?.intervals).find(item => minutes >= item.start && minutes < item.end)
  if (interval === undefined) return null
  const dayStart = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
  return {
    start: interval.start,
    end: interval.end,
    endsAt: dayStart + interval.end * 60_000,
  }
}

/** Convert the first two peak ranges of the sentence on the pricing page. */
export function parsePeakSentence(sentence) {
  const intervals = []
  const range = /(\d{1,2}:\d{2})\s*(?:-|–|—|to)\s*(\d{1,2}:\d{2})/gi
  for (const match of sentence.matchAll(range)) {
    const start = clockMinutes(match[1])
    const end = clockMinutes(match[2])
    if (start === undefined || end === undefined || start >= end) continue
    if (!intervals.some(item => item.start === start && item.end === end)) {
      intervals.push({ start, end })
    }
  }
  if (intervals.length === 0) throw new Error('Peak hours were not found on the pricing page')
  intervals.sort((a, b) => a.start - b.start)

  if (!/\b(?:UTC|GMT)\b/i.test(sentence)) {
    throw new Error('The pricing page peak-hours time zone is not UTC/GMT')
  }

  const lower = sentence.toLowerCase()
  let weekdays
  if (/\b(?:every\s+day|daily|all\s+days|seven\s+days)\b/.test(lower)) {
    weekdays = [1, 2, 3, 4, 5, 6, 7]
  } else {
    const rangeMatch = /\b(mon(?:day)?|tue(?:sday)?|wed(?:nesday)?|thu(?:rsday)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?)\s*(?:through|to|until|[-–—])\s*(mon(?:day)?|tue(?:sday)?|wed(?:nesday)?|thu(?:rsday)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?)\b/.exec(lower)
    if (rangeMatch) {
      const first = weekdayNumber(rangeMatch[1])
      const last = weekdayNumber(rangeMatch[2])
      weekdays = []
      for (let day = first; day <= last; day++) weekdays.push(day)
    } else {
      const found = [...lower.matchAll(/\b(mon(?:day)?|tue(?:sday)?|wed(?:nesday)?|thu(?:rsday)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?)\b/g)]
        .map(match => weekdayNumber(match[1]))
      weekdays = [...new Set(found)]
    }
  }
  if (weekdays.length === 0) throw new Error('Peak weekdays were not found on the pricing page')
  weekdays.sort((a, b) => a - b)

  return {
    intervals: intervals.map(item => ({ start: clockString(item.start), end: clockString(item.end) })),
    weekdays,
    excludeHolidays: /holiday/i.test(sentence),
  }
}

function weekdayNumber(name) {
  return ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].indexOf(name.slice(0, 3)) + 1
}

function plainText(html) {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;|&#160;|&#xa0;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, ' ')
}

/** Extract the sentence beginning "Peak hours are ..." from the public pricing page. */
export function parsePricingPage(html) {
  if (typeof html !== 'string' || html.length === 0) throw new Error('The pricing page is empty')
  const text = plainText(html)
  const match = /peak\s+hours\s+are\s+/i.exec(text)
  if (!match) throw new Error('The pricing page has no "Peak hours are ..." sentence')
  const rest = text.slice(match.index + match[0].length)
  const stop = rest.indexOf('. ')
  const sentence = stop === -1 ? rest : rest.slice(0, stop)
  return parsePeakSentence(sentence)
}

export async function fetchOfficialSchedule(options = {}) {
  const fetchImpl = options.fetchImpl ?? globalThis.fetch
  if (typeof fetchImpl !== 'function') throw new Error('fetch is unavailable')
  const response = await fetchImpl(SOURCE_URL, {
    redirect: 'follow',
    signal: AbortSignal.timeout(options.timeoutMs ?? 8000),
    headers: {
      accept: 'text/html,application/xhtml+xml',
      'user-agent': 'dsh-peak-notify/1.0',
    },
  })
  if (!response.ok) throw new Error(`Pricing page returned HTTP ${response.status}`)
  return parsePricingPage(await response.text())
}

/** Short time label in the display time zone, for notifications. */
export function formatTime(timestamp, timeZone, locale = 'en-GB') {
  const options = {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }
  try {
    return new Intl.DateTimeFormat(locale, options).format(timestamp)
  } catch {
    return new Intl.DateTimeFormat('en-GB', options).format(timestamp)
  }
}

/** Human-readable end of a peak, including both the chosen zone and UTC when different. */
export function describePeakEnd(timestamp, timeZone = DEFAULT_TIME_ZONE, locale = 'en-GB') {
  const zone = isValidTimeZone(timeZone) ? timeZone : DEFAULT_TIME_ZONE
  const local = formatTime(timestamp, zone, locale)
  const utc = formatTime(timestamp, SOURCE_TIME_ZONE, locale)
  if (zone === SOURCE_TIME_ZONE) return `${utc} UTC`
  return `${local} (${zone}), ${utc} UTC`
}

/** Convert a UTC clock label into the same instant's clock label in another zone (for the UI). */
export function utcClockInZone(clock, timeZone) {
  const minutes = clockMinutes(clock)
  if (minutes === undefined || minutes >= 1440 || !isValidTimeZone(timeZone)) return clock
  const p = partsInZone(Date.UTC(2026, 0, 15, 0, minutes), timeZone)
  return clockString(p.hour * 60 + p.minute)
}
