-- Додаємо необов'язкову оцінку відгуку від 1 до 5.
-- Наявні записи та старий віджет залишаються сумісними.

ALTER TABLE public.feedback
  ADD COLUMN rating SMALLINT
  CONSTRAINT feedback_rating_check
  CHECK (rating BETWEEN 1 AND 5);
