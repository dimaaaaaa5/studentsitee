-- Одна поточна відповідь адміністрації на відгук.
BEGIN;
SET LOCAL lock_timeout = '5s';

-- Зберігаємо єдиний прямий зв'язок feedback → profiles для author:profiles(...).
ALTER TABLE public.feedback
  ADD COLUMN reply text,
  ADD COLUMN replied_by uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  ADD COLUMN replied_at timestamptz,
  ADD COLUMN status text NOT NULL DEFAULT 'new',
  ADD CONSTRAINT feedback_status_check
    CHECK (status IN ('new', 'under_review', 'resolved')),
  ADD CONSTRAINT feedback_reply_check CHECK (
    (reply IS NULL AND replied_by IS NULL AND replied_at IS NULL)
    OR
    -- Після видалення облікового запису відповідь і дата залишаються.
    (reply IS NOT NULL AND reply ~ '[^[:space:]]' AND replied_at IS NOT NULL)
  );

-- Зберігаємо чинні SELECT, RLS та права серверних ролей.
-- TRUNCATE і REFERENCES не обмежуються RLS. Клієнтам не потрібен TRIGGER.
REVOKE INSERT, UPDATE, TRUNCATE, REFERENCES, TRIGGER
  ON TABLE public.feedback FROM authenticated;
GRANT INSERT (text, rating) ON TABLE public.feedback TO authenticated;
GRANT UPDATE (reply, status) ON TABLE public.feedback TO authenticated;

-- Діє разом із "feedback: send" і "blocked: no insert".
CREATE POLICY "feedback: initial state" ON public.feedback
  AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK (
    status = 'new' AND reply IS NULL AND replied_by IS NULL AND replied_at IS NULL
  );

-- "feedback: staff read" продовжує дозволяти адміністрації читати всі відгуки.
CREATE POLICY "feedback: read own" ON public.feedback
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() AND NOT public.is_blocked());

-- Чинна обмежувальна політика "blocked: no update" також залишається в силі.
CREATE POLICY "feedback: staff update" ON public.feedback
  FOR UPDATE TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

CREATE FUNCTION public.feedback_set_reply_metadata()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
BEGIN
  IF auth.uid() IS NULL OR public.is_staff() IS NOT TRUE
     OR public.is_blocked() IS NOT FALSE THEN
    RAISE EXCEPTION 'Змінювати статус і відповідати може лише адміністрація'
      USING ERRCODE = '42501';
  END IF;

  IF NEW.reply IS DISTINCT FROM OLD.reply THEN
    IF NEW.reply IS NULL OR NEW.reply !~ '[^[:space:]]' THEN
      RAISE EXCEPTION 'Відповідь не може бути порожньою'
        USING ERRCODE = '23514';
    END IF;
    NEW.reply := btrim(NEW.reply);
    NEW.replied_by := auth.uid();
    NEW.replied_at := now();
  END IF;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.feedback_set_reply_metadata()
  FROM PUBLIC, anon, authenticated;

-- Оновлення зовнішніх ключів через ON DELETE SET NULL не запускає цей тригер.
CREATE TRIGGER feedback_set_reply_metadata
  BEFORE UPDATE OF reply, status ON public.feedback
  FOR EACH ROW EXECUTE FUNCTION public.feedback_set_reply_metadata();

COMMIT;
