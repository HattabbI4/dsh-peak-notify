# dshmarket: подготовленная заявка

dshmarket берёт плагины из курируемого реестра
[awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin).
В реестр добавляется **один файл**:

```
data/plugins/HattabbI4__dsh-peak-notify.yml
```

Его содержимое лежит рядом: [`HattabbI4__dsh-peak-notify.yml`](HattabbI4__dsh-peak-notify.yml).
Готовый текст PR: [`PR_BODY.md`](PR_BODY.md).

**PR открыт:** https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/24479
(ветка `HattabbI4:add-HattabbI4-dsh-peak-notify`, один добавленный файл
`data/plugins/HattabbI4__dsh-peak-notify.yml`).

## Что уже готово

- [x] Репозиторий `HattabbI4/dsh-peak-notify` публичный, в нём есть тема `dsh-plugin`.
- [x] `package.json` объявляет `dsh.bundle`, `cordis.patch.yml` лежит в корне.
- [x] `screenshots.json` лежит в корне репозитория.
- [x] `dsh-peak-notify@1.1.1` — `latest` в npm, опубликован из GitHub Actions с provenance;
      поле `repository` указывает на `HattabbI4/dsh-peak-notify`.
- [x] Тег `v1.1.1` и GitHub Release с `dsh-peak-notify.tgz` созданы; tarball совпадает с npm-пакетом.
- [x] Trusted Publishing для workflow `publish.yml` настроен и подтверждён успешной публикацией 1.1.1.
- [x] Установка проверена в чистом профиле DSH 0.3.0-rc.3 тремя путями: npm,
      `github:HattabbI4/dsh-peak-notify` и tarball из GitHub Release.

- [x] Репозиторий старше 1 суток: создан `2026-12-16T21:19:53Z`, порог
      `2026-12-17T21:19:53Z` (2026-12-18 02:19:53 по Екатеринбургу) пройден.
- [x] PR открыт: https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/24479

## Что дальше

- Дождаться зелёного CI и ревью мейнтейнера; после merge плагин появляется в
  dshmarket обычно в течение суток (сайт и market подхватывают запись из реестра
  автоматически).
- Если ревьюер попросит правки — пушить их в ветку
  `HattabbI4:add-HattabbI4-dsh-peak-notify` форка `HattabbI4/awesome-dsh-plugin`
  или написать комментарий в PR.

## Заголовок PR

```
Add HattabbI4/dsh-peak-notify
```

## Как был открыт PR

Пример команд для повторной подачи (из корня репозитория):

```powershell
gh repo fork awesome-dsh-plugin/awesome-dsh-plugin --clone=false --remote=false
$branch = 'add-HattabbI4-dsh-peak-notify'
$content = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes((Get-Content docs/dshmarket/HattabbI4__dsh-peak-notify.yml -Raw)))
gh api repos/HattabbI4/awesome-dsh-plugin/contents/data/plugins/HattabbI4__dsh-peak-notify.yml -X PUT -f message='Add HattabbI4/dsh-peak-notify' -f content=$content -f branch=$branch
gh pr create --repo awesome-dsh-plugin/awesome-dsh-plugin --head "HattabbI4:$branch" --title 'Add HattabbI4/dsh-peak-notify' --body-file docs/dshmarket/PR_BODY.md
```

Сейчас PR уже создан; эти команды приведены для истории и на случай повторной
подачи.
