# DeepSeek peak hours

English | [Русский](README.ru.md)

A DeepSeek Harness plugin that warns before running a user request during DeepSeek peak hours and can postpone the request until the peak is over.

![Peak hours settings in English](screenshots/en/settings-top.webp)

## What it does

- At startup it checks the [DeepSeek pricing page](https://api-docs.deepseek.com/quick_start/pricing/). The built-in schedule is `01:00–04:00` and `06:00–10:00` UTC, Monday–Friday, excluding Chinese public holidays. Days and intervals are evaluated in UTC, as on that page.
- During peak hours it shows a native question card with **Postpone** and **Continue**.
- **Postpone → Yes, resume** (default mode): saves the request, shows a “Request postponed” notice, and runs the request automatically after the peak. **Yes, remind me** (confirmation mode) instead waits for **Continue** or **Delete request** in the post-peak notice.
- **Postpone → No, stop**: stops the current answer together with its running tools; the request is not resumed.
- **Continue**: runs the request now and asks **Don't ask during this peak** (until the current interval ends) or **Don't ask again** (until warnings are re-enabled in Settings). Closing that card keeps warnings enabled.
- Settings live in **Settings → Peak hours**: schedule, weekdays, holidays, display time zone, post-peak mode, warnings and exemptions, plus reset to defaults.
- A postponed request is stored on disk. If DSH is closed when the peak ends, it catches up after the next launch; nothing runs while DSH is closed.
- Notices appear in the top-right corner of DSH and stay until dismissed or answered.

## Warning and choices

The first card explains that the higher rate applies until the end of the peak. The current DSH interface language is used automatically.

![Peak-hours warning card in English](screenshots/en/peak-warning.webp)

If text is typed instead of picking an option, or the card is closed or skipped, the question reappears: the request never starts by accident during a peak.

## Settings

![Lower part of the Peak hours settings in English](screenshots/en/settings-lower.webp)

The settings section covers every stored preference:

- **Schedule** — sync with the pricing page at startup, display time zone, weekdays (UTC) and any number of intervals (UTC).
- **Chinese public holidays** — turn holiday exclusion on or off and edit the list of dates, one `YYYY-MM-DD` per line. The defaults cover official days off in 2026–2027.
- **After the peak ends** — resume automatically, or remind and wait for confirmation.
- **Warnings** — re-enable warnings, or clear the exemption for the current peak.
- **Save / Reset settings** — the footer stays visible while scrolling; reset asks for a second click and does not cancel already-postponed requests.

## Language support

The client UI reads DSH’s active locale through `ctx.locale` and updates live when the language changes in **Settings → General → Language**. Notices are built from structured data, so they switch language too. English is the baseline fallback.

Host-generated question cards read DSH’s saved language preference (`locale.preference`): Russian and English are included; any other language, or no saved preference, falls back to English. The browser-derived provisional language (before a saved preference exists) is used by the client UI but is not visible to the Host.

### Adding a language

There are no language-specific branches in the feature code. To add a locale `<code>`:

1. Add `HOST_MESSAGES.<code>` and `HOST_ALIASES.<code>` in `lib/i18n.js` with the same keys as English. Aliases are words used to recognize typed custom answers.
2. Add `UI_MESSAGES.<code>` in `client.js` with the same keys as English, including the 14 `day.*` keys and all `notice*` keys.
3. Add `locale/<code>.json` with the localized `meta.title`, `meta.description`, and `meta.detail` pointing to your localized README.
4. Add a localized README with screenshots (for example `README.<code>.md`) and link it from the language switcher at the top.
5. Run the test commands below. The i18n tests fail when a dictionary is missing a key or a placeholder differs.

Placeholders (`{ends}`, `{time}`, `{excerpt}`, …) must stay identical across translations. English remains the fallback for unknown or incomplete locales.

## Limitations

- Messages not sent by a human (subagents, background continuations, commands) are not intercepted.
- The default Chinese holiday list covers 2026–2027; add newer dates manually in Settings.
- If the pricing page is unavailable or changes its wording, the last saved or built-in schedule stays in effect. The plugin only sends a GET request to the pricing page; no user data leaves the machine.
- Warnings appear in the DSH web UI. Profiles without that UI pass requests through without a question.
- Reset does not cancel already-postponed requests.

## Installation

Open **Plugins → Add plugin** and enter one of the supported sources:

| Source | What to enter |
| --- | --- |
| npm | `dsh-peak-notify` |
| GitHub | `github:HattabbI4/dsh-peak-notify` |
| GitHub Release tarball | `https://github.com/HattabbI4/dsh-peak-notify/releases/latest/download/dsh-peak-notify.tgz` |
| local checkout | the absolute path to this directory |

Then enable **DeepSeek peak hours** in **Plugins**.

The same sources work from the CLI when you name the profile you use, for example `web`:

```sh
dsh plugin --profile web add dsh-peak-notify
dsh plugin --profile web add github:HattabbI4/dsh-peak-notify
```

Every `v*` tag is tested and published to npm by [GitHub Actions](.github/workflows/publish.yml), which also attaches the tarball to the GitHub Release.

## Development

The plugin has no runtime dependencies. From this directory run:

```sh
npm test
```

## License

[MIT](LICENSE)
