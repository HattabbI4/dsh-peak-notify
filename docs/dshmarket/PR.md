# dshmarket: подготовленная заявка

dshmarket берёт плагины из курируемого реестра
[awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin).
В реестр добавляется **один файл**:

```
data/plugins/HattabbI4__dsh-peak-notify.yml
```

Его содержимое лежит рядом: [`HattabbI4__dsh-peak-notify.yml`](HattabbI4__dsh-peak-notify.yml).
PR в реестр пока **не открыт** — это решение пользователя.

## Что уже готово

- [x] Репозиторий `HattabbI4/dsh-peak-notify` публичный, в нём есть тема `dsh-plugin`.
- [x] `package.json` объявляет `dsh.bundle`, `cordis.patch.yml` лежит в корне.
- [x] `screenshots.json` лежит в корне репозитория.
- [x] Ветка `main` запушена; тег `v1.1.0` и GitHub Release с `dsh-peak-notify.tgz` созданы.
- [x] `dsh-peak-notify@1.1.0` опубликован в npm и является `latest`; поле `repository`
      указывает на `HattabbI4/dsh-peak-notify`.
- [x] Установка проверена в чистом профиле DSH 0.3.0-rc.3 тремя путями: npm,
      `github:HattabbI4/dsh-peak-notify` и tarball из GitHub Release.

## Что осталось до PR

- [ ] Репозиторий должен быть старше 1 суток: создан `2026-12-16T21:19:53Z`,
      порог `2026-12-17T21:19:53Z`. Это проверяет CI реестра автоматически; PR можно
      открыть и раньше — проверка перезапустится сама, когда порог пройдёт.
- [ ] Открыть PR (по решению пользователя — пока не открыт).

## Заголовок PR

```
Add HattabbI4/dsh-peak-notify
```

## Текст PR

```markdown
Adds one entry: `data/plugins/HattabbI4__dsh-peak-notify.yml`.

**Plugin:** [HattabbI4/dsh-peak-notify](https://github.com/HattabbI4/dsh-peak-notify) —
DeepSeek Harness plugin that warns before a user request runs during DeepSeek peak
hours and can postpone it until the peak ends, resume it automatically, or stop it.
Settings cover the schedule, Chinese public holidays, display time zone, warnings,
and post-peak behavior. The UI is English and Russian.

- `dsh.bundle` is declared in `package.json`; the plugin has no runtime dependencies
  and no build scripts, so source installs need no build approval.
- Published on npm as [`dsh-peak-notify`](https://www.npmjs.com/package/dsh-peak-notify);
  its `repository` field points back to this repository.
- Screenshots are declared in the repository's `screenshots.json`.
- Category: `notify`.

The repository was created on 2026-12-16, so the one-day age gate may need its
automatic re-run after 2026-12-17T21:19:53Z.
```

## Как открыть PR позже

1. Форкнуть реестр и создать ветку, например `add-HattabbI4-dsh-peak-notify`.
2. Положить `HattabbI4__dsh-peak-notify.yml` в `data/plugins/` (README реестра
   генерируются автоматически — их править не нужно).
3. Открыть PR с заголовком и текстом выше.
4. Дождаться зелёного CI и ревью; после merge плагин появляется в dshmarket
   обычно в течение суток.

Или просто попросить агента открыть PR, когда репозиторий и npm-пакет будут готовы.
