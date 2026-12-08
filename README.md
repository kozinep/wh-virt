# Академия Архитектора

Интерактивный курс по архитектуре ПО и AI-системам на материалах книг из личной библиотеки. Тринадцать модулей: семь базовых — от роли архитектора и характеристик до компромиссов, стилей, микросервисов, данных и документации; шесть по AI — LLM, RAG, агенты, оценка качества, безопасность и GenAI System Design.

Каждый тезис сопровождается ссылкой на книгу и страницу. Методические интерпретации помечены отдельно. Курс не заменяет книги, а помогает перейти от чтения к решениям: в каждом модуле есть интерактив, квиз с объяснениями и карточки для повторения.

**Демо:** https://kozinep.github.io/wh-virt/

## Страницы

| Файл | Назначение |
|---|---|
| `index.html` | Главная: маршрут из семи модулей, методика, библиотека книг |
| `lesson.html?m=<id>` | Универсальная страница модуля (`architecture`, `characteristics`, `tradeoffs`, `components`, `microservices`, `data`, `documentation`, `llm`, `rag`, `agents`, `evals`, `ai-security`, `genai-design`) |
| `lesson-webhooks.html` | Старый практикум «Webhook, WebSocket и интеграции» — сохранён отдельно |

## Структура проекта

```
assets/
  academy.css            — стили академии и практикума
  data.js                — книги и реестр модулей
  core.js                — прогресс, Supabase Auth, синхронизация, тосты
  home.js                — главная страница
  lesson.js              — рендер модуля, квиз, карточки, прогресс
  widgets.js             — интерактивные виджеты модулей
  modules/
    01-architecture.js
    02-characteristics.js
    03-tradeoffs.js
    04-components.js
    05-microservices.js
    06-data.js
    07-documentation.js
    08-llm.js
    09-rag.js
    10-agents.js
    11-evals.js
    12-ai-security.js
    13-genai-design.js
supabase/migrations/
  0001_lesson_progress.sql  — прогресс практикума
  0002_academy_progress.sql — прогресс курса
```

Модуль — это объект `{id, num, title, nav, tagline, duration, level, accent, track, goals, sources, sections, cards, quiz, summary, artifact}`. Он добавляется в `ACADEMY_MODULES`; страница модуля собирается из этих данных автоматически. Чтобы добавить новый модуль, создайте файл в `assets/modules/` и подключите его в `index.html` и `lesson.html` — он появится в маршруте и в навигации.

## Источники

Используются только книги (PDF-извлечения), без видео и курсов:

- Head First. Архитектура ПО — главы 1–5, 10–11;
- Solutions Architect — главы 1, 16;
- Микросервисы. Паттерны разработки и рефакторинга — главы 3–4;
- Высоконагруженные приложения (DDIA) — главы 1, 5–6;
- System Design. Подготовка к сложному интервью — главы 1–2;
- Разработка требований к программному обеспечению (Вигерс) — глава 14;
- Как работает LLM. Издание 2.0 (Сапунов) — главы 1–5, 13–14, 19–25;
- Building Agentic AI Systems (Permani, Paul) — главы 1, 5–9;
- Agentic AI for Platform Engineering (Levan) — главы 1–6;
- System Design. Подготовка к сложному интервью по GenAI (Аминиан, Шенг) — главы 1, 2, 6, 9, 11;
- Keycloak, 2-е изд. — главы 3–8, 11–12.

Ссылки на страницы указаны по печатному изданию; для EPUB-книг — по главам. Для книг, где нумерация PDF отличается от печатной, применены смещения, проверенные по оглавлению и колонцифрам.

## Аккаунт и прогресс

Сайт работает без входа: прогресс хранится в `localStorage` под ключом `academy.progress.v1`. После входа по email и паролю он синхронизируется между устройствами через Supabase:

- посещённые разделы каждого модуля;
- ответы на вопросы и лучший результат квиза;
- последний активный модуль и время завершения.

Пароль обрабатывает Supabase Auth. В браузере хранятся только access/refresh-токены сессии и сам прогресс. Прогресс практикума (`whvirt.progress.v1` и таблица `lesson_progress`) отделён от прогресса курса, поэтому страницы не перезаписывают данные друг друга.

## Настройка Supabase

Проект: `https://ewvgoniyfpqvwtdutrwm.supabase.co`.

1. Откройте **SQL Editor**:
   https://supabase.com/dashboard/project/ewvgoniyfpqvwtdutrwm/sql/new
2. Выполните [`supabase/migrations/0002_academy_progress.sql`](supabase/migrations/0002_academy_progress.sql).
   Для практикума при необходимости — [`0001_lesson_progress.sql`](supabase/migrations/0001_lesson_progress.sql).
3. В **Authentication → Providers → Email** включён вход по email; **Confirm email** выключен — регистрация сразу возвращает сессию.
4. Publishable-ключ находится в `assets/core.js` (константа `SUPABASE_KEY`). Это публичный ключ для клиента; доступ к данным закрывает RLS.

Если таблицы `academy_progress` ещё нет, сайт использует резервное хранилище — `user_metadata` пользователя Supabase Auth (ключ `academy_progress`). После создания таблицы прогресс автоматически переносится при следующей синхронизации; кнопка «Синхронизировать» в диалоге аккаунта запускает перенос вручную.

### Схема данных

Таблица `public.academy_progress`:

| Поле | Тип | Назначение |
|---|---|---|
| `user_id` | `uuid` → `auth.users.id` | владелец строки, он же первичный ключ |
| `data` | `jsonb` | прогресс курса, до 128 КБ |
| `updated_at` | `timestamptz` | время последнего изменения |

Формат `data`:

```json
{
  "version": 1,
  "modules": {
    "architecture": {
      "visited": { "four-dimensions": true, "two-laws": true, "quiz": true },
      "lastSection": "quiz",
      "quiz": {
        "answers": { "0": { "o": 2, "at": 1765200000000 } },
        "best": 4,
        "clearedAt": 0
      },
      "completedAt": null,
      "lastActiveAt": 1765200000000
    }
  },
  "updatedAt": "2026-12-08T13:00:00.000Z"
}
```

RLS разрешает пользователю читать и изменять только свою строку. Роль `anon` не имеет доступа к таблице.

## Локальный запуск

Достаточно открыть `index.html` в браузере. Для проверки авторизации и загрузки модулей удобнее поднять локальный сервер:

```bash
python -m http.server 8770 --bind 127.0.0.1
```

Затем откройте http://127.0.0.1:8770/.

## Деплой

```bash
git add .
git commit -m "Build Academy"
git push origin main
```

GitHub Pages пересоберёт сайт автоматически. Проверить статус:

```bash
gh api repos/kozinep/wh-virt/pages/builds/latest --jq '.status'
```

## Безопасность

- В клиенте используется только publishable-ключ Supabase. Service role key в репозитории отсутствует.
- RLS включён: без входа прочитать или изменить чужой прогресс нельзя.
- Пароль не хранится в приложении и не пишется в логи.
- Публичный репозиторий не содержит секретов; данные пользователей лежат в Supabase.
