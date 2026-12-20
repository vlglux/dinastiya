# ДИНАСТИЯ — сайт агентства

Статический коммерческий сайт Владимира Глушича. Основные правила и этапы проекта описаны в [AGENTS.md](AGENTS.md).

## Устройство

- Корневые HTML — [главная](index.html), [услуги](services.html), [кейсы](projects.html), [обо мне](about.html), [контакты](contacts.html), [404](404.html).
- assets/ — CSS, JS, favicon и локальные WOFF2 с лицензиями OFL.
- images/ — портрет, два баннера рабочего сайта и фирменная OG-обложка.
- [robots.txt](robots.txt) — правила обхода поисковыми роботами; [sitemap.xml](sitemap.xml) — пять основных адресов Layero.
- files/ — публичный PDF-резюме и его побайтовая копия в JS для автономного скачивания. Хранение в Git полного резюме (files/resume.pdf, files/resume-download.js) и портрета (images/photo.jpg) согласовано владельцем 19.12.2026.
- scripts/ — локальный сервер предпросмотра и синхронизация общей разметки.
- docs/ — рабочая документация. Локальный archive/ хранит историю этапов отдельно от Git.

## Локальный запуск

Нужен Node.js (проверено на v24.14.1). Для сайта установка npm-пакетов и сборка не требуются.

    node scripts/preview.mjs

Откройте http://127.0.0.1:4753/. Сервер показывает чистые адреса /services, /projects, /about, /contacts и возвращает 404 для неизвестных путей. Остановка — Ctrl+C. HTML также можно открыть непосредственно с диска.

На Layero и GitHub Pages общий скрипт `assets/menu.js` переводит внутренние ссылки в короткие относительные адреса. Исходные `.html`-ссылки обеспечивают работу при открытии файлов с диска и в отсутствие JavaScript. При смене хостинга следует проверить поддержку коротких маршрутов и обновить список хостов в этом скрипте.

## Редактирование и публикация

- Вносить согласованные правки в нужную HTML-страницу, стили и скрипты. Сверять каталог и кейсы с документацией.
- При редактировании Title, Meta Description и Open Graph вручную синхронизировать HTML и [docs/seo.md](docs/seo.md). Там же описаны правила индексации и задачи, требующие домена.
- Общие шапка, подвал и баннер консультации берутся из index.html. После их правок выполнить команду ниже и проверить diff всех страниц. Скрипт сохраняет активный пункт меню и финальную реплику только на главной.

      node scripts/sync-layout.mjs

- При обновлении files/resume.pdf обновить и files/resume-download.js. Команда из корня проекта:

      node -e "const fs=require('node:fs');fs.writeFileSync('files/resume-download.js','window.localResumeDownloadUrl = '+JSON.stringify('data:application/pdf;base64,'+fs.readFileSync('files/resume.pdf').toString('base64'))+';
')"

- Перед публикацией проверить все страницы и маршруты, загрузку ресурсов, контакты, карусели, меню и скачивание. Хостинг должен отдавать страницы по согласованным коротким URL и правильный HTTP 404. Публикуются шесть HTML, robots.txt, итоговый sitemap.xml и каталоги assets/, images/, files/. Исключение рабочих документов, скриптов и служебных файлов из публичного корня отложено владельцем. Архив исключён из Git. Задачи SEO при деплое описаны в [docs/seo.md](docs/seo.md), этапы запуска — в [docs/launch.md](docs/launch.md).

## Локальные скиллы

Скиллы используются по задаче. Файлы установок остаются в игнорируемом .agents/skills/. В Git хранится skills-lock.json с восемью зафиксированными версиями (формат 2, commit и computedHash). Для установки из корня проекта:

    npx skills@1.11.0 install --frozen-lockfile --agent codex

Для отдельной установки доступны команды ниже (при установке без lock возможна более новая версия). Не запускать обновление автоматически. Источники зафиксированных версий также указаны в lock-файле.

| Скилл | Применение | Источник | Установка отдельно |
| --- | --- | --- | --- |
| copywriting | Коммерческие тексты | coreyhaines31/marketingskills | npx skills add coreyhaines31/marketingskills --skill copywriting --agent codex |
| cro | Анализ сценариев обращения и конверсии | coreyhaines31/marketingskills | npx skills add coreyhaines31/marketingskills --skill cro --agent codex |
| product-marketing | Позиционирование и предложения | coreyhaines31/marketingskills | npx skills add coreyhaines31/marketingskills --skill product-marketing --agent codex |
| seo-audit | SEO-аудит и сопровождение | coreyhaines31/marketingskills | npx skills add coreyhaines31/marketingskills --skill seo-audit --agent codex |
| site-architecture | Карта сайта и перелинковка | coreyhaines31/marketingskills | npx skills add coreyhaines31/marketingskills --skill site-architecture --agent codex |
| frontend-design | Новые компоненты и страницы | anthropics/skills | npx skills add anthropics/skills --skill frontend-design --agent codex |
| impeccable | Визуальные и UX-проверки, улучшения вёрстки | pbakaus/impeccable | npx impeccable install |
| SVG Logo Designer | Постоянный логотип при возобновлении работы | rknall/claude-skills | npx skills add rknall/claude-skills --skill "SVG Logo Designer" --agent codex |
| find-skills | Поиск дополнительных скиллов по необходимости | vercel-labs/skills | npx skills add vercel-labs/skills --skill find-skills --agent codex |

Установленный impeccable 4.13.16 присутствует локально вне lock-файла, поскольку установлен отдельно. Источник и команда восстановления указаны, точный commit не установлен. Если владелец переносит локальный архив, точную копию 4.13.16 можно восстановить копированием archive/local-skills/impeccable/ в .agents/skills/impeccable/. При следующей обычной установке выбрать проект и Codex. Восемь остальных локальных установок сверены с computedHash на этапе 4.1.
