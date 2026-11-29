# Документация nicych

Статический сайт с документацией вымышленного CI/CD-инструмента `nicych`.
Собран для CDN (GitHub Pages как Origin, Cloudflare Free как CDN, домен
`kultyapka3.dpdns.org` через DigitalPlat).

---

## Сайт

- Production: https://kultyapka3.dpdns.org/
- Origin: https://kultyapka3.github.io/

---

## Структура

```
core
├── index.html             - главная
├── faq.html               - FAQ
├── 404.html               - кастомная 404
├── style.css              - общий стиль
├── image.jpg              - баннер главной
├── search-index.json      - индекс клиентского поиска
├── before.html            - архивная версия (ЛР 2.2)
├── style-v1.css           - CSS архивной версии
├── getting-started/       - установка, первый pipeline
├── concepts/              - stages, jobs, runners, кэш
├── config/                - синтаксис nicych.yml, переменные, шаблоны
├── guides/                - pytest + playwright, allure, docker, траблшутинг
├── api/                   - REST API контроллера
├── examples/              - готовые конфигурации, миграция с GitLab CI
└── assets/                - ассеты
    ├── img/               - favicon.svg, pipeline/architecture/cache.svg
    ├── js/                - highlight.js, search.js, pipeline.js
    ├── yaml/              - pytest.yml, playwright.yml, allure.yml, docker.yml
    └── data/pipeline.json - данные для визуализатора pipeline
```

---

## Ключевые фичи сайта

- 23 страницы, подкаталоги с `index.html` внутри каждого раздела
- Все ссылки относительные (`../style.css?v=N`), сайт работает и в корне, и в подкаталоге
- Версионирование статики через `?v=N` — для демонстрации инвалидации кэша в ЛР 2.2
- Локальные JS: подсветка синтаксиса, клиентский поиск, интерактивный визуализатор pipeline
- Внешних CDN нет — весь трафик идёт через Cloudflare
- Кастомная 404 с инлайн-стилями
- `.nojekyll` отключает Jekyll на GitHub Pages

---

## Security Config

Документация по конфигурации безопасности записана в [SECURITY_CONFIG.md](./SECURITY_CONFIG.md).
