-- Захист від спаму у «Відгуках»: не більше 5 відгуків на годину від одного студента
-- і без повторення того самого тексту протягом доби.
-- Адміністрацію (moderator / admin) не обмежуємо.
-- Запуск: Supabase → SQL Editor → вставити весь файл → Run (один раз).

create or replace function public.feedback_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or public.is_staff() then
    return new;
  end if;

  if (select count(*) from public.feedback
      where user_id = auth.uid() and created_at > now() - interval '1 hour') >= 5 then
    raise exception 'Забагато відгуків за годину. Спробуйте пізніше.';
  end if;

  if exists (select 1 from public.feedback
      where user_id = auth.uid() and created_at > now() - interval '1 day'
        and lower(btrim(text)) = lower(btrim(new.text))) then
    raise exception 'Ви вже надсилали такий відгук.';
  end if;

  return new;
end;
$$;

create trigger feedback_rate_limit
  before insert on public.feedback
  for each row execute function public.feedback_rate_limit();
