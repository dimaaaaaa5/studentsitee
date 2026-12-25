import { useState, useEffect } from "react";
import { Star, Send, CheckCircle2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { submitRatedFeedback } from "@/services/feedbackService";

/**
 * Універсальний блок оцінки 1-5 з необов'язковим коментарем.
 * Якщо коментар заповнено — він додатково надсилається у «Відгуки»
 * через ваш штатний submitRatedFeedback.
 *
 * @param {"announcement" | "event" | "project" | "board"} targetType
 * @param {string | number} targetId
 * @param {string} targetTitle
 */
export default function ContentRating({ targetType, targetId, targetTitle = "" }) {
  const [userId, setUserId] = useState(null);
  const [avg, setAvg] = useState(0);
  const [count, setCount] = useState(0);

  const [myRating, setMyRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!active) return;
      if (user) setUserId(user.id);

      const { data } = await supabase
        .from("content_ratings")
        .select("user_id, rating, comment")
        .eq("target_type", targetType)
        .eq("target_id", String(targetId));

      if (!active || !data) return;

      if (data.length > 0) {
        const sum = data.reduce((acc, r) => acc + r.rating, 0);
        setAvg(sum / data.length);
        setCount(data.length);
      } else {
        setAvg(0);
        setCount(0);
      }

      if (user) {
        const mine = data.find((r) => r.user_id === user.id);
        if (mine) {
          setMyRating(mine.rating);
          setComment(mine.comment || "");
        }
      }
    }
    if (targetId != null) load();
    return () => {
      active = false;
    };
  }, [targetType, targetId]);

  async function handleSave(ratingValue = myRating) {
    if (!userId) {
      setSavedMsg("Увійди в акаунт, щоб залишити оцінку.");
      return;
    }
    if (ratingValue < 1 || ratingValue > 5) return;

    setSaving(true);
    setSavedMsg("");
    const trimmed = comment.trim();

    // 1. Зберігаємо оцінку в content_ratings
    const { error } = await supabase.from("content_ratings").upsert(
      {
        user_id: userId,
        target_type: targetType,
        target_id: String(targetId),
        target_title: targetTitle || null,
        rating: ratingValue,
        comment: trimmed || null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id,target_type,target_id" }
    );

    if (error) {
      setSaving(false);
      setSavedMsg("Помилка: " + error.message);
      return;
    }

    // 2. Якщо є текст — відправляємо його через ваш штатний submitRatedFeedback у «Відгуки»
    let feedbackSent = false;
    if (trimmed) {
      const typeLabels = {
        announcement: "Оголошення",
        event: "Подія",
        project: "Проєкт",
        board: "Студ-дошка",
      };
      const label = typeLabels[targetType] || targetType;
      const formattedText = targetTitle
        ? `[${label}: ${targetTitle}] ${trimmed}`
        : `[${label}] ${trimmed}`;

      try {
        await submitRatedFeedback({
          rating: ratingValue,
          text: formattedText,
        });
        feedbackSent = true;
      } catch (fbErr) {
        console.error("Помилка відправки у відгуки:", fbErr?.message || fbErr);
      }
    }

    setSaving(false);
    setMyRating(ratingValue);
    setSavedMsg(
      trimmed
        ? feedbackSent
          ? "Оцінку збережено та надіслано у «Відгуки»!"
          : "Оцінку збережено (коментар не вдалося продублювати у «Відгуки»)."
        : "Оцінку збережено!"
    );

    // 3. Оновлюємо середній рейтинг
    const { data } = await supabase
      .from("content_ratings")
      .select("rating")
      .eq("target_type", targetType)
      .eq("target_id", String(targetId));

    if (data && data.length > 0) {
      const sum = data.reduce((acc, r) => acc + r.rating, 0);
      setAvg(sum / data.length);
      setCount(data.length);
    }
  }

  return (
    <div className="mt-4 rounded-2xl border border-indigo-200/80 dark:border-slate-700/80 bg-white/80 dark:bg-slate-900/70 p-3.5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => {
            const filled = star <= (hoverRating || myRating);
            return (
              <button
                key={star}
                type="button"
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                onClick={() => handleSave(star)}
                disabled={saving}
                title={`Оцінити на ${star}`}
                className="p-0.5 transition-transform hover:scale-110 active:scale-95 cursor-pointer"
              >
                <Star
                  className={`w-5 h-5 ${
                    filled
                      ? "fill-amber-400 text-amber-400"
                      : "text-slate-400 dark:text-slate-600"
                  }`}
                />
              </button>
            );
          })}
        </div>

        <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">
          {count > 0 ? (
            <>
              <span className="text-amber-500 font-extrabold">{avg.toFixed(1)}</span>{" "}
              / 5 ({count})
            </>
          ) : (
            "Ще немає оцінок"
          )}
        </div>
      </div>

      {myRating > 0 && (
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            placeholder="Чому така оцінка? (необов'язково — піде у Відгуки)"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
          />
          <button
            type="button"
            onClick={() => handleSave(myRating)}
            disabled={saving}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-bold transition disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            Надіслати
          </button>
        </div>
      )}

      {savedMsg && (
        <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="w-3.5 h-3.5" />
          {savedMsg}
        </p>
      )}
    </div>
  );
}