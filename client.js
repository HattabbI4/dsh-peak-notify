/* global window */
/**
 * Browser half: the native settings section and the post-peak notice.
 * No DSH client package is imported; React comes from the page module table.
 */
window.__ModuleLoader__.load({
  id: 'dsh-peak-notify',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const NS = 'peak-notify'
    const LOCALE_NS = 'dsh.peakNotify'
    const COMMON_ZONES = [
      'Asia/Yekaterinburg', 'Europe/Moscow', 'Asia/Shanghai', 'UTC',
      'Europe/Berlin', 'Europe/London', 'America/New_York', 'Asia/Tokyo',
    ]
    const USER_FIELDS = [
      'timeZone', 'weekdays', 'intervals', 'holidays', 'excludeHolidays',
      'autoSync', 'resumeMode', 'muted', 'exemptUntil',
    ]
    const DEFAULT_INTERVALS = [
      { start: '01:00', end: '04:00' },
      { start: '06:00', end: '10:00' },
    ]
    const WEEKDAYS = [1, 2, 3, 4, 5, 6, 7]

    const RU = {
      nav: 'Часы пик',
      title: 'Часы пик DeepSeek',
      intro: 'Запросы в часы пик выполняются по повышенному тарифу. Плагин предупреждает перед выполнением и умеет отложить запрос до окончания пика.',
      schedule: 'Расписание',
      autoSync: 'Сверять с сайтом при запуске',
      autoSyncHint: 'Плагин читает часы пик со страницы тарифов DeepSeek при каждом запуске. Если включено, ручные изменения расписания будут заменены данными с сайта при следующем запуске.',
      source: 'Страница тарифов DeepSeek',
      timeZone: 'Часовой пояс для показа',
      timeZoneHint: 'На сайте DeepSeek время указано в UTC. Часы и дни ниже задаются по UTC, а здесь показываются в выбранном поясе.',
      preview: 'Местное время пиков',
      previewNone: 'Пиков нет — предупреждения не появятся.',
      weekdays: 'Дни недели (UTC)',
      intervals: 'Интервалы (UTC)',
      addInterval: 'Добавить интервал',
      removeInterval: 'Удалить',
      startAria: 'Начало интервала (UTC)',
      endAria: 'Конец интервала (UTC)',
      intervalRange: 'Интервал',
      excludeHolidays: 'Не считать пиком праздники Китая',
      holidays: 'Праздничные дни Китая',
      holidaysHint: 'Одна дата в строке: ГГГГ-ММ-ДД. По умолчанию — официальные выходные 2026–2027 годов; новые даты можно добавить вручную.',
      afterPeak: 'После окончания пика',
      autoLabel: 'Продолжить запрос автоматически',
      autoHint: 'Когда пик закончится, отложенный запрос выполнится сам. В правом верхнем углу появится уведомление.',
      confirmLabel: 'Напомнить и ждать подтверждения',
      confirmHint: 'Появится уведомление с кнопками «Продолжить» и «Удалить запрос». Без ответа запрос не запустится.',
      warnings: 'Предупреждения',
      ask: 'Предупреждать перед запросом в часы пик',
      askHint: 'Если выключить, запросы в часы пик будут выполняться без вопросов. Снова включить можно здесь: «Настройки → Часы пик».',
      exemptActive: 'Для текущего пика действует исключение до {time}.',
      clearExempt: 'Снять исключение',
      noExempt: 'Исключение для текущего пика не установлено.',
      save: 'Сохранить',
      saving: 'Сохранение…',
      reset: 'Сбросить настройки',
      resetConfirm: 'Подтвердить сброс',
      resetArmedHint: 'Нажмите ещё раз, чтобы сбросить расписание, режим и исключения к значениям по умолчанию.',
      saved: 'Сохранено.',
      saveFailed: 'Не удалось сохранить настройки. Проверьте значения и попробуйте снова.',
      resetDone: 'Настройки сброшены на значения по умолчанию.',
      resetFailed: 'Не удалось сбросить настройки.',
      readOnly: 'Настройки доступны только для чтения.',
      loading: 'Загрузка настроек…',
      unavailable: 'Настройки плагина сейчас недоступны.',
      invalidZone: 'Укажите корректный часовой пояс IANA, например Asia/Yekaterinburg.',
      invalidInterval: 'Интервал {n}: укажите начало и конец, причём начало должно быть раньше конца.',
      invalidHoliday: 'Праздник «{value}»: нужна дата в формате ГГГГ-ММ-ДД.',
      dirty: 'Есть несохранённые изменения.',
      noticeDismiss: 'Понятно',
      noticeContinue: 'Продолжить',
      noticeCancel: 'Удалить запрос',
      noticeSending: 'Отправка…',
      noticeError: 'Не удалось отправить ответ. Попробуйте ещё раз.',
      noticeConfirmTitle: 'Часы пик закончились',
      noticeConfirmBody: 'Отложенный запрос готов к продолжению. Продолжить сейчас? Если удалить запрос, он не выполнится.',
      noticeResumedTitle: 'Часы пик закончились',
      noticeResumedBody: 'Отложенный запрос продолжен автоматически.',
      noticeDeferredTitle: 'Запрос отложен',
      noticeDeferredAuto: 'Запрос «{excerpt}» отложен до окончания пика. Он выполнится автоматически в {ends}.',
      noticeDeferredAutoNoExcerpt: 'Запрос отложен до окончания пика. Он выполнится автоматически в {ends}.',
      noticeDeferredConfirm: 'Запрос «{excerpt}» отложен до окончания пика. Напомню в {ends} и спрошу, продолжать ли.',
      noticeDeferredConfirmNoExcerpt: 'Запрос отложен до окончания пика. Напомню в {ends} и спрошу, продолжать ли.',
      'day.1.short': 'Пн', 'day.1.long': 'Понедельник',
      'day.2.short': 'Вт', 'day.2.long': 'Вторник',
      'day.3.short': 'Ср', 'day.3.long': 'Среда',
      'day.4.short': 'Чт', 'day.4.long': 'Четверг',
      'day.5.short': 'Пт', 'day.5.long': 'Пятница',
      'day.6.short': 'Сб', 'day.6.long': 'Суббота',
      'day.7.short': 'Вс', 'day.7.long': 'Воскресенье',
    }

    const EN = {
      nav: 'Peak hours',
      title: 'DeepSeek peak hours',
      intro: 'Requests during peak hours are billed at the higher rate. The plugin warns you before running a request and can postpone it until the peak ends.',
      schedule: 'Schedule',
      autoSync: 'Check the website at startup',
      autoSyncHint: "The plugin reads peak hours from DeepSeek's pricing page at every startup. While this is on, manual schedule changes will be replaced by the website's values on the next startup.",
      source: 'DeepSeek pricing page',
      timeZone: 'Display time zone',
      timeZoneHint: "DeepSeek's page uses UTC. Hours and days below are set in UTC and shown here in the selected time zone.",
      preview: 'Peak hours in local time',
      previewNone: 'No peak intervals — warnings will not appear.',
      weekdays: 'Days of the week (UTC)',
      intervals: 'Intervals (UTC)',
      addInterval: 'Add interval',
      removeInterval: 'Remove',
      startAria: 'Interval start (UTC)',
      endAria: 'Interval end (UTC)',
      intervalRange: 'Interval',
      excludeHolidays: 'Treat Chinese public holidays as off-peak',
      holidays: 'Chinese public holidays',
      holidaysHint: 'One date per line: YYYY-MM-DD. The defaults cover official days off in 2026–2027; add new dates manually.',
      afterPeak: 'After the peak ends',
      autoLabel: 'Resume the request automatically',
      autoHint: 'When the peak ends, the postponed request runs by itself. A notification appears in the top-right corner.',
      confirmLabel: 'Remind me and wait for confirmation',
      confirmHint: 'A notice appears with Continue and Delete request buttons. Without an answer the request will not start.',
      warnings: 'Warnings',
      ask: 'Warn before running a request during peak hours',
      askHint: 'When off, peak-hour requests run without questions. Turn warnings back on here: Settings → Peak hours.',
      exemptActive: 'The current peak is exempt until {time}.',
      clearExempt: 'Clear exemption',
      noExempt: 'There is no current-peak exemption.',
      save: 'Save',
      saving: 'Saving…',
      reset: 'Reset settings',
      resetConfirm: 'Confirm reset',
      resetArmedHint: 'Click again to reset the schedule, mode and exemptions to defaults.',
      saved: 'Saved.',
      saveFailed: 'Could not save the settings. Check the values and try again.',
      resetDone: 'Settings were reset to defaults.',
      resetFailed: 'Could not reset the settings.',
      readOnly: 'Settings are read-only.',
      loading: 'Loading settings…',
      unavailable: 'Plugin settings are unavailable right now.',
      invalidZone: 'Enter a valid IANA time zone, for example Asia/Yekaterinburg.',
      invalidInterval: 'Interval {n}: enter a start and end, with the start earlier than the end.',
      invalidHoliday: 'Holiday “{value}”: use the YYYY-MM-DD format.',
      dirty: 'You have unsaved changes.',
      noticeDismiss: 'Got it',
      noticeContinue: 'Continue',
      noticeCancel: 'Delete request',
      noticeSending: 'Sending…',
      noticeError: 'Could not send the answer. Try again.',
      noticeConfirmTitle: 'Peak hours are over',
      noticeConfirmBody: 'The postponed request is ready to continue. Continue now? If you delete the request, it will not run.',
      noticeResumedTitle: 'Peak hours are over',
      noticeResumedBody: 'The postponed request resumed automatically.',
      noticeDeferredTitle: 'Request postponed',
      noticeDeferredAuto: 'The request “{excerpt}” was postponed until the peak ends. It will run automatically at {ends}.',
      noticeDeferredAutoNoExcerpt: 'The request was postponed until the peak ends. It will run automatically at {ends}.',
      noticeDeferredConfirm: 'The request “{excerpt}” was postponed until the peak ends. I\'ll remind you at {ends} and ask whether to continue.',
      noticeDeferredConfirmNoExcerpt: 'The request was postponed until the peak ends. I\'ll remind you at {ends} and ask whether to continue.',
      'day.1.short': 'Mon', 'day.1.long': 'Monday',
      'day.2.short': 'Tue', 'day.2.long': 'Tuesday',
      'day.3.short': 'Wed', 'day.3.long': 'Wednesday',
      'day.4.short': 'Thu', 'day.4.long': 'Thursday',
      'day.5.short': 'Fri', 'day.5.long': 'Friday',
      'day.6.short': 'Sat', 'day.6.long': 'Saturday',
      'day.7.short': 'Sun', 'day.7.long': 'Sunday',
    }

    const UI_MESSAGES = { en: EN, ru: RU }

    function interpolate(text, params) {
      if (!params) return text
      return text.replace(/\{(\w+)\}/g, (_, key) => String(params[key] ?? ''))
    }

    const CSS = `
.dsh-peak-settings{display:flex;flex-direction:column;gap:28px;width:100%;min-width:0;padding:8px 0;color:var(--dsw-alias-label-primary);box-sizing:border-box}
.dsh-peak-settings *,.dsh-peak-toast *{box-sizing:border-box}
.dsh-peak-title{margin:0 0 -4px;font-size:18px;line-height:28px;font-weight:500}
.dsh-peak-intro{margin:0;max-width:68ch;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary)}
.dsh-peak-group{display:flex;flex-direction:column;gap:10px;min-width:0}
.dsh-peak-group-title{margin:0;font-size:13px;line-height:22px;font-weight:500}
.dsh-peak-card{min-width:0;padding:0 16px;border:0.5px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-1)}
.dsh-peak-row{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;padding:12px 0}
.dsh-peak-row.fixed{align-items:center}
.dsh-peak-row + .dsh-peak-row{border-top:0.5px solid var(--dsw-alias-border-l2)}
.dsh-peak-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}
.dsh-peak-label{font-size:13px;line-height:1.5;font-weight:500;color:var(--dsw-alias-label-primary)}
.dsh-peak-hint{margin:0;font-size:12px;line-height:1.5;color:var(--dsw-alias-label-tertiary)}
.dsh-peak-link{color:var(--dsw-alias-brand-primary);text-decoration:none}
.dsh-peak-link:hover{text-decoration:underline}
.dsh-peak-stack{display:flex;flex-direction:column;gap:8px;padding:12px 0}
.dsh-peak-days{display:flex;flex-wrap:wrap;gap:6px}
.dsh-peak-day{display:inline-flex;align-items:center;gap:5px;height:30px;padding:0 9px;border:0.5px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-layer-2);font-size:12px;line-height:1.5;cursor:pointer}
.dsh-peak-day input{accent-color:var(--dsw-alias-brand-primary);margin:0;width:14px;height:14px}
.dsh-peak-interval{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.dsh-peak-interval-label{min-width:72px;font-size:12px;line-height:1.5;color:var(--dsw-alias-label-secondary)}
.dsh-peak-input{box-sizing:border-box;height:32px;min-width:0;padding:0 10px;border:0.5px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;line-height:20px}
.dsh-peak-input::placeholder{color:var(--dsw-alias-label-tertiary)}
.dsh-peak-input:focus-visible,.dsh-peak-btn:focus-visible,.dsh-peak-switch:focus-visible,.dsh-peak-summary:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}
.dsh-peak-input[type=time]{width:104px;padding:0 6px}
.dsh-peak-input.zone{width:min(260px,100%);flex:1}
.dsh-peak-textarea{width:100%;min-height:128px;resize:vertical;padding:8px 10px;line-height:1.6;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:12px}
.dsh-peak-details{width:100%}
.dsh-peak-summary{cursor:pointer;font-size:13px;line-height:1.5;font-weight:500;color:var(--dsw-alias-label-primary);user-select:none}
.dsh-peak-details[open] .dsh-peak-summary{margin-bottom:6px}
.dsh-peak-btn{display:inline-flex;align-items:center;justify-content:center;gap:4px;height:32px;padding:0 12px;border:0;border-radius:8px;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;line-height:1.5;cursor:pointer;white-space:nowrap}
.dsh-peak-btn:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover,var(--dsw-alias-bg-layer-2))}
.dsh-peak-btn:active:not(:disabled){background:var(--dsw-alias-interactive-bg-active,var(--dsw-alias-bg-layer-2))}
.dsh-peak-btn:disabled{opacity:.4;cursor:default}
.dsh-peak-btn.primary{background:var(--dsw-alias-label-primary);color:var(--dsw-alias-bg-layer-1)}
.dsh-peak-btn.primary:hover:not(:disabled){background:var(--dsw-alias-label-primary);opacity:.88}
.dsh-peak-btn.outline{box-shadow:inset 0 0 0 0.5px var(--dsw-alias-border-l3,var(--dsw-alias-border-l2))}
.dsh-peak-btn.small{height:28px;padding:0 9px;font-size:12px}
.dsh-peak-btn.danger{color:var(--dsw-alias-state-error-primary)}
.dsh-peak-switch{position:relative;flex:0 0 auto;width:36px;height:20px;padding:2px;border:0;border-radius:999px;background:var(--dsw-alias-border-l3,var(--dsw-alias-border-l2));cursor:pointer}
.dsh-peak-switch[aria-checked=true]{background:var(--dsw-alias-brand-primary)}
.dsh-peak-switch:disabled{opacity:.5;cursor:default}
.dsh-peak-switch-thumb{display:block;width:16px;height:16px;border-radius:50%;background:var(--dsw-alias-label-primary-foreground,var(--dsw-alias-bg-base));transition:transform 120ms ease}
.dsh-peak-switch[aria-checked=false] .dsh-peak-switch-thumb{background:var(--dsw-alias-label-secondary)}
.dsh-peak-switch[aria-checked=true] .dsh-peak-switch-thumb{transform:translateX(16px)}
.dsh-peak-choice{display:flex;align-items:flex-start;gap:9px;padding:9px 0;cursor:pointer}
.dsh-peak-choice + .dsh-peak-choice{border-top:0.5px solid var(--dsw-alias-border-l2)}
.dsh-peak-choice input{margin:3px 0 0;accent-color:var(--dsw-alias-brand-primary);width:15px;height:15px}
.dsh-peak-choice-text{display:flex;flex-direction:column;gap:3px;min-width:0}
.dsh-peak-footer{position:sticky;bottom:-8px;z-index:2;display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin:0 -2px -8px;padding:12px 2px 8px;border-top:0.5px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2)}
.dsh-peak-msg{flex:1 1 100%;margin:0;font-size:12px;line-height:1.5;color:var(--dsw-alias-label-tertiary)}
.dsh-peak-msg.ok{color:var(--dsw-alias-state-success-primary,#2f855a)}
.dsh-peak-msg.err{color:var(--dsw-alias-state-error-primary)}
.dsh-peak-msg.warn{color:var(--dsw-alias-state-warn-primary)}
.dsh-peak-preview{font-size:12px;line-height:1.5;color:var(--dsw-alias-label-secondary)}
.dsh-peak-toast{position:fixed;top:56px;right:16px;z-index:60;width:min(360px,calc(100vw - 32px));padding:14px 16px;border:0.5px solid var(--dsw-alias-border-l2);border-radius:12px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);box-shadow:0 8px 28px rgba(0,0,0,.16)}
.dsh-peak-toast-head{display:flex;gap:10px;align-items:flex-start}
.dsh-peak-toast-icon{flex:0 0 auto;width:20px;height:20px;color:var(--dsw-alias-state-warn-primary);margin-top:1px}
.dsh-peak-toast-title{margin:0;font-size:13px;line-height:20px;font-weight:600}
.dsh-peak-toast-body{margin:4px 0 0;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary)}
.dsh-peak-toast-actions{display:flex;justify-content:flex-end;flex-wrap:wrap;gap:8px;margin-top:12px}
.dsh-peak-toast-error{margin:8px 0 0;font-size:12px;line-height:1.5;color:var(--dsw-alias-state-error-primary)}
@media (max-width:520px){.dsh-peak-toast{top:48px;right:8px;width:calc(100vw - 16px)}}
`

    function validZone(zone) {
      if (typeof zone !== 'string' || zone.length === 0 || zone.length > 80) return false
      try {
        new Intl.DateTimeFormat('en-US', { timeZone: zone }).format(0)
        return true
      } catch { return false }
    }

    function clockMinutes(clock) {
      const match = /^(\d{1,2}):(\d{2})$/.exec(String(clock ?? '').trim())
      if (!match) return undefined
      const h = Number(match[1])
      const m = Number(match[2])
      if (h > 24 || m > 59 || (h === 24 && m !== 0)) return undefined
      return h * 60 + m
    }

    function paddedClock(clock) {
      const minutes = clockMinutes(clock)
      if (minutes === undefined) return String(clock ?? '')
      return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
    }

    function clockInZone(clock, zone) {
      const minutes = clockMinutes(clock)
      if (minutes === undefined || minutes >= 1440 || !validZone(zone)) return clock
      const now = new Date()
      const base = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), Math.floor(minutes / 60), minutes % 60)
      try {
        const parts = new Intl.DateTimeFormat('en-US', {
          timeZone: zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
        }).formatToParts(base)
        const value = {}
        for (const part of parts) if (part.type !== 'literal') value[part.type] = part.value
        return `${String(Number(value.hour) % 24).padStart(2, '0')}:${value.minute}`
      } catch { return clock }
    }

    function toDraft(live) {
      const source = live && typeof live === 'object' ? live : {}
      return {
        timeZone: typeof source.timeZone === 'string' ? source.timeZone : 'Asia/Yekaterinburg',
        weekdays: Array.isArray(source.weekdays) ? source.weekdays.filter(day => Number.isInteger(day) && day >= 1 && day <= 7) : [1, 2, 3, 4, 5],
        intervals: Array.isArray(source.intervals)
          ? source.intervals.map(item => ({ start: paddedClock(item?.start), end: paddedClock(item?.end) }))
          : DEFAULT_INTERVALS.map(item => ({ ...item })),
        holidays: Array.isArray(source.holidays) ? source.holidays.join('\n') : '',
        excludeHolidays: source.excludeHolidays !== false,
        autoSync: source.autoSync !== false,
        resumeMode: source.resumeMode === 'confirm' ? 'confirm' : 'auto',
        muted: source.muted === true,
        exemptUntil: Number.isFinite(source.exemptUntil) ? source.exemptUntil : 0,
      }
    }

    function parseDraft(draft, t) {
      const errors = []
      const zone = draft.timeZone.trim()
      if (!validZone(zone)) errors.push(t('invalidZone'))
      const intervals = []
      draft.intervals.forEach((item, index) => {
        const start = clockMinutes(item.start)
        const end = clockMinutes(item.end)
        if (start === undefined || end === undefined || start >= end) {
          errors.push(interpolate(t('invalidInterval'), { n: index + 1 }))
        } else {
          intervals.push({ start: paddedClock(item.start), end: paddedClock(item.end) })
        }
      })
      const holidays = []
      for (const raw of draft.holidays.split(/\r?\n/)) {
        const line = raw.trim()
        if (!line) continue
        const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(line)
        const valid = match !== null && (() => {
          const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])))
          return date.getUTCFullYear() === Number(match[1]) && date.getUTCMonth() === Number(match[2]) - 1 && date.getUTCDate() === Number(match[3])
        })()
        if (!valid) errors.push(interpolate(t('invalidHoliday'), { value: line }))
        else if (!holidays.includes(line)) holidays.push(line)
      }
      return {
        errors,
        values: {
          timeZone: zone,
          weekdays: [...draft.weekdays].sort((a, b) => a - b),
          intervals,
          holidays: holidays.sort(),
          excludeHolidays: !!draft.excludeHolidays,
          autoSync: !!draft.autoSync,
          resumeMode: draft.resumeMode === 'confirm' ? 'confirm' : 'auto',
          muted: !!draft.muted,
          exemptUntil: Number.isFinite(draft.exemptUntil) ? draft.exemptUntil : 0,
        },
      }
    }

    function fmtDateTime(timestamp, zone, locale) {
      const code = locale || 'en'
      try {
        return new Intl.DateTimeFormat(code, {
          timeZone: validZone(zone) ? zone : 'Asia/Yekaterinburg',
          day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
        }).format(timestamp)
      } catch { return new Date(timestamp).toLocaleString(code) }
    }

    function formatTimeInZone(timestamp, zone, locale) {
      const code = locale || 'en'
      const options = { timeZone: zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }
      try {
        return new Intl.DateTimeFormat(code, options).format(timestamp)
      } catch {
        return new Intl.DateTimeFormat('en-GB', options).format(timestamp)
      }
    }

    /** Mirrors lib/schedule.js describePeakEnd without storing pre-localized copy. */
    function describeEndAt(timestamp, zone, locale) {
      const safeZone = validZone(zone) ? zone : 'Asia/Yekaterinburg'
      const local = formatTimeInZone(timestamp, safeZone, locale)
      const utc = formatTimeInZone(timestamp, 'UTC', locale)
      return safeZone === 'UTC' ? `${utc} UTC` : `${local} (${safeZone}), ${utc} UTC`
    }

    function useFormSnapshot(form) {
      const [snapshot, setSnapshot] = React.useState(() => form.getSnapshot())
      React.useEffect(() => {
        setSnapshot(form.getSnapshot())
        return form.subscribe(() => setSnapshot(form.getSnapshot()))
      }, [form])
      return snapshot
    }

    function Switch({ checked, onChange, disabled, label }) {
      return h('button', {
        type: 'button', role: 'switch', className: 'dsh-peak-switch',
        'aria-checked': checked, 'aria-label': label, disabled: !!disabled,
        onClick: () => { if (!disabled) onChange(!checked) },
      }, h('span', { className: 'dsh-peak-switch-thumb', 'aria-hidden': true }))
    }

    function Row({ label, hint, control, fixed, children }) {
      return h('div', { className: `dsh-peak-row${fixed === false ? '' : ' fixed'}` },
        h('div', { className: 'dsh-peak-main' },
          label ? h('div', { className: 'dsh-peak-label' }, label) : null,
          hint ? h('p', { className: 'dsh-peak-hint' }, hint) : null,
          children ?? null,
        ),
        control ?? null,
      )
    }

    function Group({ title, children }) {
      return h('section', { className: 'dsh-peak-group' },
        h('h3', { className: 'dsh-peak-group-title' }, title),
        h('div', { className: 'dsh-peak-card' }, children),
      )
    }

    function NoticeToast({ form, t, localeCode }) {
      const snapshot = useFormSnapshot(form)
      const notice = snapshot?.status === 'ready' && snapshot.value && typeof snapshot.value.notice === 'object'
        ? snapshot.value.notice
        : null
      const [sending, setSending] = React.useState(null)
      const [failed, setFailed] = React.useState(false)
      const noticeId = notice?.id
      React.useEffect(() => { setSending(null); setFailed(false) }, [noticeId])
      if (!notice) return null

      const legacy = typeof notice.title === 'string' && typeof notice.body === 'string'
      let title
      let body
      if (legacy) {
        title = notice.title
        body = notice.body
      } else if (notice.kind === 'confirm') {
        title = t('noticeConfirmTitle')
        body = t('noticeConfirmBody')
      } else if (notice.kind === 'resumed') {
        title = t('noticeResumedTitle')
        body = t('noticeResumedBody')
      } else if (notice.kind === 'deferred') {
        const ends = Number.isFinite(notice.endsAt)
          ? describeEndAt(notice.endsAt, snapshot.value.timeZone, localeCode)
          : ''
        const excerpt = typeof notice.excerpt === 'string' ? notice.excerpt : ''
        const confirmMode = snapshot.value.resumeMode === 'confirm'
        title = t('noticeDeferredTitle')
        body = confirmMode
          ? t(excerpt ? 'noticeDeferredConfirm' : 'noticeDeferredConfirmNoExcerpt', { excerpt, ends })
          : t(excerpt ? 'noticeDeferredAuto' : 'noticeDeferredAutoNoExcerpt', { excerpt, ends })
      } else {
        return null
      }

      const disabled = sending !== null || !snapshot.writable
      const respond = async (choice) => {
        if (disabled) return
        setSending(choice)
        setFailed(false)
        try {
          const ok = await form.set('noticeResponse', { id: notice.id, choice })
          if (!ok) throw new Error('refused')
        } catch {
          setSending(null)
          setFailed(true)
        }
      }
      const dismiss = async () => {
        if (disabled) return
        setSending('dismiss')
        setFailed(false)
        try {
          const ok = await form.set('notice', null)
          if (!ok) throw new Error('refused')
        } catch {
          setSending(null)
          setFailed(true)
        }
      }

      const isConfirm = notice.kind === 'confirm'
      const actions = isConfirm
        ? [
            h('button', {
              key: 'cancel', type: 'button', className: 'dsh-peak-btn outline',
              disabled, onClick: () => void respond('cancel'),
            }, legacy ? notice.cancelLabel || t('noticeCancel') : t('noticeCancel')),
            h('button', {
              key: 'continue', type: 'button', className: 'dsh-peak-btn primary',
              disabled, onClick: () => void respond('continue'),
            }, sending === 'continue' ? t('noticeSending') : (legacy ? notice.continueLabel || t('noticeContinue') : t('noticeContinue'))),
          ]
        : [
            h('button', {
              key: 'ok', type: 'button', className: 'dsh-peak-btn primary',
              disabled, onClick: () => void dismiss(),
            }, sending === 'dismiss' ? t('noticeSending') : t('noticeDismiss')),
          ]

      const titleId = `dsh-peak-notice-title-${notice.id}`
      const bodyId = `dsh-peak-notice-body-${notice.id}`
      return h(React.Fragment, null,
        h('style', null, CSS),
        h('div', {
          className: 'dsh-peak-toast', role: isConfirm ? 'alertdialog' : 'status',
          'aria-live': isConfirm ? 'assertive' : 'polite', 'aria-atomic': true,
          'aria-labelledby': titleId, 'aria-describedby': bodyId, tabIndex: -1,
          'data-peak-notice': notice.id,
        },
          h('div', { className: 'dsh-peak-toast-head' },
            h('svg', { className: 'dsh-peak-toast-icon', viewBox: '0 0 20 20', fill: 'none', 'aria-hidden': true },
              h('circle', { cx: 10, cy: 10, r: 8.25, stroke: 'currentColor', strokeWidth: 1.5 }),
              h('path', { d: 'M10 5.8v5.1', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' }),
              h('circle', { cx: 10, cy: 14, r: 0.95, fill: 'currentColor' }),
            ),
            h('div', null,
              h('h2', { className: 'dsh-peak-toast-title', id: titleId }, title),
              h('p', { className: 'dsh-peak-toast-body', id: bodyId }, body),
            ),
          ),
          h('div', { className: 'dsh-peak-toast-actions' }, ...actions),
          failed ? h('p', { className: 'dsh-peak-toast-error', role: 'alert' }, t('noticeError')) : null,
        ),
      )
    }

    function SettingsPage({ form, t, localeCode }) {
      const snapshot = useFormSnapshot(form)
      const live = snapshot.value
      const [draft, setDraft] = React.useState(() => toDraft(live))
      const [dirty, setDirty] = React.useState(false)
      const [busy, setBusy] = React.useState(null)
      const [message, setMessage] = React.useState(null)
      const [resetArmed, setResetArmed] = React.useState(false)
      const liveKey = snapshot.status === 'ready' ? JSON.stringify(toDraft(live)) : ''

      React.useEffect(() => {
        if (!dirty && snapshot.status === 'ready') setDraft(toDraft(live))
      }, [liveKey, dirty, snapshot.status])
      React.useEffect(() => {
        if (!resetArmed) return undefined
        const timer = setTimeout(() => setResetArmed(false), 5000)
        return () => clearTimeout(timer)
      }, [resetArmed])

      if (snapshot.status === 'loading') {
        return h('div', { className: 'dsh-peak-settings' }, h('style', null, CSS), h('p', { className: 'dsh-peak-hint' }, t('loading')))
      }
      if (snapshot.status === 'unavailable') {
        return h('div', { className: 'dsh-peak-settings' }, h('style', null, CSS), h('p', { className: 'dsh-peak-hint' }, t('unavailable')))
      }

      const parsed = parseDraft(draft, t)
      const parsedPreview = parseDraft(draft, t)
      const writable = snapshot.writable === true
      const disabled = !writable || busy !== null
      const change = (patch) => {
        setDirty(true)
        setMessage(null)
        setResetArmed(false)
        setDraft(previous => ({ ...previous, ...patch }))
      }
      const changeInterval = (index, patch) => {
        setDirty(true)
        setMessage(null)
        setResetArmed(false)
        setDraft(previous => ({
          ...previous,
          intervals: previous.intervals.map((item, i) => i === index ? { ...item, ...patch } : item),
        }))
      }
      const toggleDay = (day) => {
        change({ weekdays: draft.weekdays.includes(day) ? draft.weekdays.filter(value => value !== day) : [...draft.weekdays, day] })
      }

      const save = async () => {
        if (disabled || parsed.errors.length > 0 || !dirty) return
        setBusy('save')
        setMessage(null)
        try {
          const operations = USER_FIELDS.map(field => ({ op: 'set', path: [field], value: parsed.values[field] }))
          const ok = await form.mutate(operations)
          if (!ok) throw new Error('refused')
          setDraft(toDraft(form.getSnapshot().value))
          setDirty(false)
          setMessage({ kind: 'ok', text: t('saved') })
        } catch {
          setMessage({ kind: 'err', text: t('saveFailed') })
        } finally { setBusy(null) }
      }

      const reset = async () => {
        if (disabled) return
        if (!resetArmed) { setResetArmed(true); return }
        setResetArmed(false)
        setBusy('reset')
        setMessage(null)
        try {
          const operations = USER_FIELDS.map(field => ({ op: 'unset', path: [field] }))
          const ok = await form.mutate(operations)
          if (!ok) throw new Error('refused')
          setDraft(toDraft(form.getSnapshot().value))
          setDirty(false)
          setMessage({ kind: 'ok', text: t('resetDone') })
        } catch {
          setMessage({ kind: 'err', text: t('resetFailed') })
        } finally { setBusy(null) }
      }

      const preview = parsedPreview.values
      const previewText = preview.intervals.length === 0
        ? t('previewNone')
        : `${preview.intervals.map(item => `${clockInZone(item.start, preview.timeZone)}–${clockInZone(item.end, preview.timeZone)}`).join(', ')} · ${preview.timeZone}`
      const exemptionActive = draft.exemptUntil > Date.now()
      const errors = parsed.errors

      const timeZoneInput = h('input', {
        className: 'dsh-peak-input zone', type: 'text', list: 'dsh-peak-timezones', spellCheck: false,
        value: draft.timeZone, disabled, 'aria-label': t('timeZone'),
        onChange: event => change({ timeZone: event.target.value }),
      })
      const timeZones = h('datalist', { id: 'dsh-peak-timezones' }, ...COMMON_ZONES.map(zone => h('option', { key: zone, value: zone })))

      return h('div', { className: 'dsh-peak-settings' },
        h('style', null, CSS),
        h('h2', { className: 'dsh-peak-title' }, t('title')),
        h('p', { className: 'dsh-peak-intro' }, t('intro')),

        h(Group, { title: t('schedule') },
          h(Row, {
            label: t('autoSync'), hint: t('autoSyncHint'),
            control: h(Switch, { checked: draft.autoSync, disabled, label: t('autoSync'), onChange: next => change({ autoSync: next }) }),
          }),
          h('div', { className: 'dsh-peak-hint', style: { paddingBottom: '12px', marginTop: '-8px' } },
            h('a', { className: 'dsh-peak-link', href: 'https://api-docs.deepseek.com/quick_start/pricing/', target: '_blank', rel: 'noopener noreferrer' }, t('source')),
          ),
          h(Row, { label: t('timeZone'), hint: t('timeZoneHint'), control: h(React.Fragment, null, timeZoneInput, timeZones) }),
          h('div', { className: 'dsh-peak-row', style: { display: 'block' } },
            h('div', { className: 'dsh-peak-label' }, t('preview')),
            h('div', { className: 'dsh-peak-preview', style: { marginTop: '4px' } }, previewText),
          ),
          h('div', { className: 'dsh-peak-stack' },
            h('div', { className: 'dsh-peak-label' }, t('weekdays')),
            h('div', { className: 'dsh-peak-days' }, ...WEEKDAYS.map(day => {
              const short = t(`day.${day}.short`)
              const full = t(`day.${day}.long`)
              return h('label', { key: day, className: 'dsh-peak-day', title: full },
                h('input', {
                  type: 'checkbox', checked: draft.weekdays.includes(day), disabled,
                  'aria-label': full, onChange: () => toggleDay(day),
                }),
                short,
              )
            })),
          ),
          h('div', { className: 'dsh-peak-stack' },
            h('div', { className: 'dsh-peak-label' }, t('intervals')),
            ...draft.intervals.map((item, index) => h('div', { className: 'dsh-peak-interval', key: index },
              h('span', { className: 'dsh-peak-interval-label' }, `${t('intervalRange')} ${index + 1}`),
              h('input', {
                className: 'dsh-peak-input', type: 'time', value: item.start, disabled,
                'aria-label': `${t('startAria')} ${index + 1}`,
                onChange: event => changeInterval(index, { start: event.target.value }),
              }),
              h('span', { className: 'dsh-peak-hint', 'aria-hidden': true }, '—'),
              h('input', {
                className: 'dsh-peak-input', type: 'time', value: item.end, disabled,
                'aria-label': `${t('endAria')} ${index + 1}`,
                onChange: event => changeInterval(index, { end: event.target.value }),
              }),
              h('button', {
                type: 'button', className: 'dsh-peak-btn small outline', disabled,
                'aria-label': `${t('removeInterval')} ${index + 1}`,
                onClick: () => { change({ intervals: draft.intervals.filter((_, i) => i !== index) }) },
              }, t('removeInterval')),
            )),
            h('div', null, h('button', {
              type: 'button', className: 'dsh-peak-btn small outline', disabled,
              onClick: () => change({ intervals: [...draft.intervals, { start: '', end: '' }] }),
            }, `+ ${t('addInterval')}`)),
          ),
          h(Row, {
            label: t('excludeHolidays'),
            control: h(Switch, { checked: draft.excludeHolidays, disabled, label: t('excludeHolidays'), onChange: next => change({ excludeHolidays: next }) }),
          }),
          h('div', { className: 'dsh-peak-row', style: { display: 'block' } },
            h('details', { className: 'dsh-peak-details' },
              h('summary', { className: 'dsh-peak-summary' }, t('holidays')),
              h('p', { className: 'dsh-peak-hint', style: { marginBottom: '6px' } }, t('holidaysHint')),
              h('textarea', {
                className: 'dsh-peak-input dsh-peak-textarea', value: draft.holidays, disabled,
                spellCheck: false, 'aria-label': t('holidays'),
                onChange: event => change({ holidays: event.target.value }),
              }),
            ),
          ),
        ),

        h(Group, { title: t('afterPeak') },
          h('div', { role: 'radiogroup', 'aria-label': t('afterPeak') },
            ...['auto', 'confirm'].map(mode => h('label', { key: mode, className: 'dsh-peak-choice' },
              h('input', {
                type: 'radio', name: 'dsh-peak-resume-mode', value: mode,
                checked: draft.resumeMode === mode, disabled,
                onChange: () => change({ resumeMode: mode }),
              }),
              h('span', { className: 'dsh-peak-choice-text' },
                h('span', { className: 'dsh-peak-label' }, t(mode === 'auto' ? 'autoLabel' : 'confirmLabel')),
                h('span', { className: 'dsh-peak-hint' }, t(mode === 'auto' ? 'autoHint' : 'confirmHint')),
              ),
            )),
          ),
        ),

        h(Group, { title: t('warnings') },
          h(Row, {
            label: t('ask'), hint: t('askHint'),
            control: h(Switch, {
              checked: !draft.muted, disabled, label: t('ask'),
              onChange: next => change({ muted: !next }),
            }),
          }),
          exemptionActive
            ? h(Row, {
                label: interpolate(t('exemptActive'), { time: fmtDateTime(draft.exemptUntil, parsedPreview.values.timeZone, localeCode) }),
                control: h('button', {
                  type: 'button', className: 'dsh-peak-btn small outline', disabled,
                  onClick: () => change({ exemptUntil: 0 }),
                }, t('clearExempt')),
              })
            : h('div', { className: 'dsh-peak-row' }, h('p', { className: 'dsh-peak-hint' }, t('noExempt'))),
        ),

        h('div', { className: 'dsh-peak-footer' },
          h('button', {
            type: 'button', className: 'dsh-peak-btn primary', disabled: disabled || !dirty || errors.length > 0,
            onClick: () => void save(),
          }, busy === 'save' ? t('saving') : t('save')),
          h('button', {
            type: 'button', className: `dsh-peak-btn outline${resetArmed ? ' danger' : ''}`, disabled,
            onClick: () => void reset(),
          }, busy === 'reset' ? t('saving') : resetArmed ? t('resetConfirm') : t('reset')),
          !writable ? h('p', { className: 'dsh-peak-msg' }, t('readOnly')) : null,
          errors.length > 0 ? h('p', { className: 'dsh-peak-msg err', role: 'alert' }, errors[0]) : null,
          message ? h('p', { className: `dsh-peak-msg ${message.kind}`, role: message.kind === 'err' ? 'alert' : 'status' }, message.text) : null,
          resetArmed && !message ? h('p', { className: 'dsh-peak-msg warn' }, t('resetArmedHint')) : null,
          dirty && errors.length === 0 && !message ? h('p', { className: 'dsh-peak-msg' }, t('dirty')) : null,
        ),
      )
    }

    function apply(ctx) {
      const locale = ctx.locale
      ctx.effect(() => locale.register(LOCALE_NS, UI_MESSAGES), 'peak-notify: dictionaries')
      const translate = locale.bind(LOCALE_NS)
      const t = (key, params) => interpolate(translate(key), params)
      const form = ctx.configForms.get(NS)
      const localeBound = Component => function LocaleBound() {
        const [snapshot, setSnapshot] = React.useState(() => locale.getLocale())
        React.useEffect(() => locale.subscribe(() => setSnapshot(locale.getLocale())), [])
        return h(Component, { form, t, localeCode: snapshot.active })
      }
      const BoundNotice = localeBound(NoticeToast)
      const BoundSettings = localeBound(SettingsPage)

      ctx.effect(() => ctx.configForms.whileServed([NS], () => {
        return ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay', id: 'peak-notify.notice', order: 40, locale: LOCALE_NS,
        }, BoundNotice))
      }), 'peak-notify: post-peak notice')

      ctx.effect(() => ctx.configForms.whileServed([NS], () => {
        return ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section', id: 'peak-notify', order: 24,
          label: () => t('nav'), locale: LOCALE_NS,
        }, BoundSettings))
      }), 'peak-notify: settings section')
    }

    return { inject: ['slots', 'locale', 'configForms'], apply }
  },
})
