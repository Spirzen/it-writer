# IT Writer

Редактор технических статей для экосистемы [«Вселенная IT»](https://spirzen.ru/).

**Продакшен:** [writer.spirzen.ru](https://writer.spirzen.ru)  
**Локально:** `http://127.0.0.1:4323`

IT Writer помогает техническому писателю готовить Markdown/MDX-статьи под формат энциклопедии и порталов: frontmatter, блоки `article-tags`, `complexity-badge`, callout, embed code/play, линтер и экспорт.

## Возможности (MVP)

- Редактор Markdown с подсветкой (CodeMirror 6)
- Форма метаданных: title, description, tags, related, путь экспорта
- Шаблоны: энциклопедия, lab, tools, terms
- Вставка фрагментов: Play/Code embed, callout, wiki-link, картинка assets
- Линтер структуры статьи перед экспортом
- Экспорт `.md`, HTML, печать в PDF
- Автосохранение черновика в `localStorage`
- Открытие существующего `.md` / `.mdx`

## Быстрый старт

```bash
cd it-writer
npm install
npm run dev
```

Откройте [http://127.0.0.1:4323](http://127.0.0.1:4323).

## Сборка и деплой

```bash
npm run build
npm run preview
```

GitHub Actions (`.github/workflows/deploy.yml`) публикует `dist/` на GitHub Pages → `writer.spirzen.ru`.

После первого push в `main` включите **GitHub Pages** в настройках репозитория (Source: GitHub Actions) и добавьте CNAME `writer.spirzen.ru`.

## Рабочий процесс

1. Выберите шаблон портала.
2. Заполните метаданные слева.
3. Пишите текст в центральной панели.
4. Проверьте предпросмотр и линтер внизу.
5. **Экспорт .md** → положите файл в нужный репозиторий (`it-knowledge-base/docs/…` и т.д.) → PR.

## Стек

| Слой | Технология |
|------|------------|
| UI | React 19 + Vite 7 |
| Редактор | CodeMirror 6 |
| Frontmatter | собственный парсер (без Node.js Buffer) |
| Preview | marked (GFM) |
| Экспорт | file-saver |

## Экосистема

| Сервис | Домен |
|--------|-------|
| Энциклопедия | spirzen.ru |
| **Writer** | **writer.spirzen.ru** |
| Код | code.spirzen.ru |
| Play | play.spirzen.ru |
| Медиа | assets.spirzen.ru |

## Лицензия

MIT — см. [LICENSE](./LICENSE).
