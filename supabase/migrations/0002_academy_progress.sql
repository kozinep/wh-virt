-- Прогресс «Академии Архитектора»: одна JSON-строка на пользователя.
-- Применить в Supabase SQL Editor проекта ewvgoniyfpqvwtdutrwm
-- или через `supabase db push` после `supabase link`.
--
-- Важно: таблица отдельная от lesson_progress, чтобы старый практикум
-- и новый курс не перезаписывали прогресс друг друга.

create table if not exists public.academy_progress (
    user_id uuid primary key references auth.users (id) on delete cascade,
    data jsonb not null default '{}'::jsonb,
    updated_at timestamptz not null default now(),
    constraint academy_progress_data_is_object check (jsonb_typeof(data) = 'object'),
    constraint academy_progress_data_size check (pg_column_size(data) <= 131072)
);

comment on table public.academy_progress is
    'Прогресс курса «Академия Архитектора»: модули, разделы, ответы и результаты квизов';
comment on column public.academy_progress.data is
    'JSON: {version, modules:{<id>:{visited,lastSection,quiz:{answers,best,clearedAt},completedAt,lastActiveAt}}, updatedAt}';

alter table public.academy_progress enable row level security;

drop policy if exists "academy_progress_select_own" on public.academy_progress;
drop policy if exists "academy_progress_insert_own" on public.academy_progress;
drop policy if exists "academy_progress_update_own" on public.academy_progress;
drop policy if exists "academy_progress_delete_own" on public.academy_progress;

create policy "academy_progress_select_own"
    on public.academy_progress for select
    using (auth.uid() = user_id);

create policy "academy_progress_insert_own"
    on public.academy_progress for insert
    with check (auth.uid() = user_id);

create policy "academy_progress_update_own"
    on public.academy_progress for update
    using (auth.uid() = user_id)
    with check (auth.uid() = user_id);

create policy "academy_progress_delete_own"
    on public.academy_progress for delete
    using (auth.uid() = user_id);

revoke all on public.academy_progress from anon;
grant select, insert, update, delete on public.academy_progress to authenticated;

create or replace function public.academy_progress_touch()
returns trigger
language plpgsql
as $$
begin
    new.updated_at = now();
    return new;
end;
$$;

drop trigger if exists academy_progress_touch on public.academy_progress;
create trigger academy_progress_touch
    before update on public.academy_progress
    for each row execute function public.academy_progress_touch();
