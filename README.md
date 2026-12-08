# Webhook, WebSocket и интеграции

Интерактивный урок на одной HTML-странице: живая схема доставки событий, три стратегии (webhook, WebSocket, polling), конвейер с очередью, retry, DLQ и outbox, примеры кода, квиз на 10 вопросов и шпаргалка.

**Демо:** https://kozinep.github.io/wh-virt/

## Что внутри

- `index.html` — весь сайт: разметка, стили и скрипты без сборки и библиотек.
- `supabase/migrations/0001_lesson_progress.sql` — таблица прогресса, RLS и гранты.
- GitHub Pages раздаёт статику из ветки `main`.

## Аккаунт и прогресс

Сайт работает и без входа: разделы и ответы квиза сохраняются в `localStorage`. После входа по email и паролю прогресс синхронизируется между устройствами через Supabase:

- пройденные разделы;
- ответы на вопросы квиза и лучший результат;
- последний просмотренный раздел.

Пароль обрабатывает Supabase Auth. В браузере хранятся только access/refresh-токены сессии и сам прогресс.

## Настройка Supabase

Проект: `https://ewvgoniyfpqvwtdutrwm.supabase.co`.

1. Откройте **SQL Editor**:
   https://supabase.com/dashboard/project/ewvgoniyfpqvwtdutrwm/sql/new
2. Выполните файл [`supabase/migrations/0001_lesson_progress.sql`](supabase/migrations/0001_lesson_progress.sql).
   В текущем проекте таблица уже создана — файл нужен для повторного развёртывания.
3. В **Authentication → Providers → Email** включён вход по email, а **Confirm email** выключен — регистрация сразу возвращает сессию.
4. Publishable-ключ уже находится в `index.html` (константа `SUPABASE_KEY`). Это публичный ключ, он предназначен для клиента; доступ к данным закрывает RLS.

Если таблицы ещё нет, сайт использует резервное хранилище — `user_metadata` пользователя Supabase Auth. После создания таблицы прогресс автоматически переносится в неё при следующей синхронизации; кнопка «Синхронизировать» в диалоге аккаунта запускает перенос вручную.

### Схема данных

Таблица `public.lesson_progress`:

| Поле | Тип | Назначение |
|---|---|---|
| `user_id` | `uuid` → `auth.users.id` | владелец строки, он же первичный ключ |
| `data` | `jsonb` | прогресс, до 64 КБ |
| `updated_at` | `timestamptz` | время последнего изменения |

Формат `data`:

```json
{
  "version": 1,
  "quiz": {
    "answers": { "0": { "o": 1, "at": 1765200000000 } },
    "best": 8,
    "clearedAt": 0
  },
  "visited": { "basics": true, "integrations": true },
  "lastSection": "integrations",
  "updatedAt": "2026-12-08T13:00:00.000Z"
}
```

RLS разрешает пользователю читать и изменять только свою строку. Роль `anon` не имеет доступа к таблице.

## Локальный запуск

Достаточно открыть `index.html` в браузере. Для проверки авторизации удобнее поднять локальный сервер:

```bash
python -m http.server 8770 --bind 127.0.0.1
```

Затем откройте http://127.0.0.1:8770/.

## Деплой

```bash
git add .
git commit -m "Update lesson"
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
