-- Прогресс интерактивного урока: одна JSON-строка на пользователя.
-- Применить в Supabase SQL Editor проекта ewvgoniyfpqvwtdutrwm
-- или через `supabase db push` после `supabase link`.

create table if not exists public.lesson_progress (
    user_id uuid primary key references auth.users (id) on delete cascade,
    data jsonb not null default '{}'::jsonb,
    updated_at timestamptz not null default now(),
    constraint lesson_progress_data_is_object check (jsonb_typeof(data) = 'object'),
    constraint lesson_progress_data_size check (pg_column_size(data) <= 65536)
);

comment on table public.lesson_progress is
    'Прогресс интерактивного урока: разделы, ответы и результат квиза';
comment on column public.lesson_progress.data is
    'JSON: {version, quiz:{answers,best,clearedAt}, visited, lastSection, updatedAt}';

alter table public.lesson_progress enable row level security;

drop policy if exists "lesson_progress_select_own" on public.lesson_progress;
drop policy if exists "lesson_progress_insert_own" on public.lesson_progress;
drop policy if exists "lesson_progress_update_own" on public.lesson_progress;
drop policy if exists "lesson_progress_delete_own" on public.lesson_progress;

create policy "lesson_progress_select_own"
    on public.lesson_progress for select
    using (auth.uid() = user_id);

create policy "lesson_progress_insert_own"
    on public.lesson_progress for insert
    with check (auth.uid() = user_id);

create policy "lesson_progress_update_own"
    on public.lesson_progress for update
    using (auth.uid() = user_id)
    with check (auth.uid() = user_id);

create policy "lesson_progress_delete_own"
    on public.lesson_progress for delete
    using (auth.uid() = user_id);

revoke all on public.lesson_progress from anon;
grant select, insert, update, delete on public.lesson_progress to authenticated;

create or replace function public.lesson_progress_touch()
returns trigger
language plpgsql
as $$
begin
    new.updated_at = now();
    return new;
end;
$$;

drop trigger if exists lesson_progress_touch on public.lesson_progress;
create trigger lesson_progress_touch
    before update on public.lesson_progress
    for each row execute function public.lesson_progress_touch();
