import test from 'node:test'
import assert from 'node:assert/strict'
import {
  DEFAULT_CONFIG, DEFAULT_HOLIDAYS, describePeakEnd, parsePricingPage, peakAt,
  fetchOfficialSchedule, isValidTimeZone, utcClockInZone,
} from '../lib/schedule.js'

const SAMPLE = `
  <html><body><table><tr><td>Peak hours are 01:00 - 04:00 and 06:00 - 10:00 UTC,
  Monday through Friday, excluding Chinese public holidays. All other hours are off-peak.
  </td></tr></table></body></html>
`

test('parses the official sentence into UTC intervals, weekdays and holidays', () => {
  assert.deepEqual(parsePricingPage(SAMPLE), {
    intervals: [{ start: '01:00', end: '04:00' }, { start: '06:00', end: '10:00' }],
    weekdays: [1, 2, 3, 4, 5],
    excludeHolidays: true,
  })
})

test('rejects a page without peak hours or with a non-UTC zone', () => {
  assert.throws(() => parsePricingPage('<p>Prices changed</p>'), /no "Peak hours are/)
  assert.throws(() => parsePricingPage('<p>Peak hours are 09:00 - 10:00 Beijing time.</p>'), /UTC/)
})

test('handles other phrasing the page may use', () => {
  const parsed = parsePricingPage('<p>Peak hours are 23:00 to 23:30 UTC every day.</p>')
  assert.deepEqual(parsed.intervals, [{ start: '23:00', end: '23:30' }])
  assert.deepEqual(parsed.weekdays, [1, 2, 3, 4, 5, 6, 7])
  assert.equal(parsed.excludeHolidays, false)
})

test('Thursday 01:30 UTC is peak and ends at 04:00 UTC', () => {
  const now = Date.UTC(2026, 11, 17, 1, 30)
  assert.equal(new Date(now).getUTCDay(), 4)
  const peak = peakAt(now, DEFAULT_CONFIG)
  assert.ok(peak)
  assert.equal(peak.endsAt, Date.UTC(2026, 11, 17, 4, 0))
  assert.equal(describePeakEnd(peak.endsAt, 'Asia/Yekaterinburg', 'ru-RU'), '09:00 (Asia/Yekaterinburg), 04:00 UTC')
  assert.equal(describePeakEnd(peak.endsAt, 'Asia/Yekaterinburg', 'en'), '09:00 (Asia/Yekaterinburg), 04:00 UTC')
})

test('boundaries: start is inside, end is outside; gaps and weekends are off-peak', () => {
  const at = (h, m = 0) => Date.UTC(2026, 11, 17, h, m)
  assert.ok(peakAt(at(1), DEFAULT_CONFIG))
  assert.equal(peakAt(at(4), DEFAULT_CONFIG), null)
  assert.equal(peakAt(at(5), DEFAULT_CONFIG), null)
  assert.ok(peakAt(at(6), DEFAULT_CONFIG))
  assert.equal(peakAt(at(10), DEFAULT_CONFIG), null)
  // Saturday 2026-12-19 02:00 UTC.
  assert.equal(peakAt(Date.UTC(2026, 11, 19, 2), DEFAULT_CONFIG), null)
})

test('Chinese public holidays are off-peak, including weekends and weekdays', () => {
  assert.ok(DEFAULT_HOLIDAYS.includes('2026-10-01'))
  assert.deepEqual(DEFAULT_HOLIDAYS.slice(0, 3), ['2026-01-01', '2026-01-02', '2026-01-03'])
  assert.equal(peakAt(Date.UTC(2026, 9, 1, 2), DEFAULT_CONFIG), null)
  assert.equal(peakAt(Date.UTC(2026, 8, 30, 2), DEFAULT_CONFIG)?.end, 240)
  assert.ok(peakAt(Date.UTC(2026, 9, 1, 2), { ...DEFAULT_CONFIG, excludeHolidays: false }))
})

test('end-of-day and custom schedules compile safely', () => {
  const schedule = { weekdays: [4], intervals: [{ start: '23:00', end: '24:00' }], holidays: [] }
  const peak = peakAt(Date.UTC(2026, 11, 17, 23, 59), schedule)
  assert.equal(peak?.endsAt, Date.UTC(2026, 11, 18, 0, 0))
  const broken = { weekdays: [4], intervals: [{ start: 'later', end: '10:00' }, { start: '11:00', end: '10:00' }], holidays: [] }
  assert.equal(peakAt(Date.UTC(2026, 11, 17, 7, 0), broken), null)
})

test('display helpers validate IANA zones and convert UTC clocks', () => {
  assert.equal(isValidTimeZone('Asia/Yekaterinburg'), true)
  assert.equal(isValidTimeZone('Not/A_Zone'), false)
  assert.equal(utcClockInZone('01:00', 'Asia/Yekaterinburg'), '06:00')
  assert.equal(utcClockInZone('06:00', 'Asia/Yekaterinburg'), '11:00')
  assert.equal(utcClockInZone('10:00', 'UTC'), '10:00')
})

test('the live page fetch path uses the same parser', async () => {
  const result = await fetchOfficialSchedule({
    fetchImpl: async () => new Response(SAMPLE, { status: 200 }),
  })
  assert.deepEqual(result.intervals[0], { start: '01:00', end: '04:00' })
  await assert.rejects(
    () => fetchOfficialSchedule({ fetchImpl: async () => new Response('no', { status: 503 }) }),
    /HTTP 503/,
  )
})
