import { useState, useEffect, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  MapPin,
  User,
  ExternalLink,
  CheckCircle2,
  XCircle,
  BookOpen,
  FlaskConical,
  PenLine,
  Sparkles,
  Award,
  StickyNote,
  RefreshCw,
  BarChart3,
  ArrowLeft,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { studyFromEmail } from "@/constants/university";

const DAYS_FULL = {
  1: "Понеділок",
  2: "Вівторок",
  3: "Середа",
  4: "Четвер",
  5: "П'ятниця",
  6: "Субота",
  7: "Неділя",
};

const DAYS_SHORT = {
  1: "Пн",
  2: "Вт",
  3: "Ср",
  4: "Чт",
  5: "Пт",
  6: "Сб",
};

const PAIR_TIMES = {
  1: { start: "08:30", end: "09:50" },
  2: { start: "10:05", end: "11:25" },
  3: { start: "11:40", end: "13:00" },
  4: { start: "13:15", end: "14:35" },
  5: { start: "14:50", end: "16:10" },
  6: { start: "16:25", end: "17:45" },
  7: { start: "18:00", end: "19:20" },
  8: { start: "19:35", end: "20:55" },
};

const MONTHS = [
  { key: "2026-09", label: "Вересень", active: "bg-amber-400 text-slate-950 shadow-amber-400/40" },
  { key: "2026-10", label: "Жовтень", active: "bg-orange-400 text-slate-950 shadow-orange-400/40" },
  { key: "2026-11", label: "Листопад", active: "bg-rose-400 text-white shadow-rose-400/40" },
  { key: "2026-12", label: "Грудень", active: "bg-cyan-400 text-slate-950 shadow-cyan-400/40" },
];

const GRADE_SLOTS = 7;

// Понеділок 1-го тижня семестру (чисельник)
const SEMESTER_START = new Date("2026-09-07T00:00:00");

// Розклад показуємо лише в межах поточного (осіннього) семестру.
const SEMESTER_FIRST_DAY = "2026-09-01";
const SEMESTER_LAST_DAY = "2026-12-31";

function clampToSemester(iso) {
  if (iso < SEMESTER_FIRST_DAY) return SEMESTER_FIRST_DAY;
  if (iso > SEMESTER_LAST_DAY) return SEMESTER_LAST_DAY;
  return iso;
}

function toISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getWeekType(dateStr) {
  const date = new Date(`${dateStr}T00:00:00`);
  const diffDays = Math.floor((date - SEMESTER_START) / (1000 * 60 * 60 * 24));
  const weekNumber = Math.floor(diffDays / 7);
  return Math.abs(weekNumber) % 2 === 0 ? "numerator" : "denominator";
}

function getDayOfWeek(dateStr) {
  const jsDay = new Date(`${dateStr}T00:00:00`).getDay();
  return jsDay === 0 ? 7 : jsDay;
}

function getWeekDays(selectedDateStr) {
  const base = new Date(`${selectedDateStr}T00:00:00`);
  const currentDay = getDayOfWeek(selectedDateStr);
  const monday = new Date(base);
  monday.setDate(base.getDate() - (currentDay - 1));

  return [1, 2, 3, 4, 5, 6].map((dayNum) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + (dayNum - 1));
    return {
      dayNum,
      short: DAYS_SHORT[dayNum],
      dateNum: d.getDate(),
      monthShort: d.toLocaleString("uk-UA", { month: "short" }).replace(".", ""),
      iso: toISODate(d),
    };
  });
}

function shiftDate(dateStr, deltaDays) {
  const d = new Date(`${dateStr}T00:00:00`);
  d.setDate(d.getDate() + deltaDays);
  return toISODate(d);
}

function formatShortDate(iso) {
  if (!iso) return "";
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  return `${parts[2]}/${parts[1]}`;
}

function getLessonStyle(lessonType = "") {
  const t = lessonType.toLowerCase();
  if (t.includes("лекц")) {
    return {
      badge:
        "bg-cyan-500/10 text-cyan-700 border-cyan-400/50 dark:bg-cyan-400/15 dark:text-cyan-300 dark:border-cyan-400/40 dark:shadow-[0_0_12px_rgba(34,211,238,0.18)]",
      accent: "from-cyan-400 via-sky-500 to-blue-600",
      glow: "hover:border-cyan-400/70 hover:shadow-[0_8px_30px_rgba(34,211,238,0.16)] dark:hover:shadow-[0_0_28px_rgba(34,211,238,0.22)]",
      icon: BookOpen,
    };
  }
  if (t.includes("лаб")) {
    return {
      badge:
        "bg-lime-500/15 text-lime-700 border-lime-500/50 dark:bg-lime-400/15 dark:text-lime-300 dark:border-lime-400/40 dark:shadow-[0_0_12px_rgba(163,230,53,0.18)]",
      accent: "from-lime-400 via-emerald-400 to-teal-500",
      glow: "hover:border-lime-400/70 hover:shadow-[0_8px_30px_rgba(132,204,22,0.18)] dark:hover:shadow-[0_0_28px_rgba(163,230,53,0.22)]",
      icon: FlaskConical,
    };
  }
  if (t.includes("практ")) {
    return {
      badge:
        "bg-fuchsia-500/10 text-fuchsia-700 border-fuchsia-400/50 dark:bg-fuchsia-400/15 dark:text-fuchsia-300 dark:border-fuchsia-400/40 dark:shadow-[0_0_12px_rgba(232,121,249,0.18)]",
      accent: "from-fuchsia-400 via-purple-500 to-indigo-500",
      glow: "hover:border-fuchsia-400/70 hover:shadow-[0_8px_30px_rgba(217,70,239,0.16)] dark:hover:shadow-[0_0_28px_rgba(232,121,249,0.22)]",
      icon: PenLine,
    };
  }
  return {
    badge:
      "bg-slate-200/80 text-slate-700 border-slate-300 dark:bg-slate-700/60 dark:text-slate-300 dark:border-slate-500/40",
    accent: "from-indigo-400 to-purple-500",
    glow: "hover:border-indigo-400/60",
    icon: BookOpen,
  };
}

export default function Diary() {
  const todayIso = toISODate(new Date());
  const defaultMonthKey = MONTHS.some((m) => todayIso.startsWith(m.key))
    ? todayIso.slice(0, 7)
    : "2026-12";

  const [activeTab, setActiveTab] = useState("schedule"); // "schedule" | "grades"
  const [selectedMonth, setSelectedMonth] = useState(defaultMonthKey);

  const [group, setGroup] = useState(null);
  const [availableGroups, setAvailableGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState("");
  const [savingGroup, setSavingGroup] = useState(false);

  const [subgroupFilter, setSubgroupFilter] = useState(() => {
    const saved = Number(localStorage.getItem("diary_subgroup"));
    return saved === 1 || saved === 2 ? saved : 1;
  });

  const [selectedDate, setSelectedDateRaw] = useState(() => clampToSemester(todayIso));
  const setSelectedDate = (iso) => iso && setSelectedDateRaw(clampToSemester(iso));
  const [weekOverride, setWeekOverride] = useState(null);
  const [allSchedule, setAllSchedule] = useState([]);
  const [entries, setEntries] = useState({});
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState(null);
  const [detectedProgram, setDetectedProgram] = useState(null);
  const [message, setMessage] = useState("");

  const activeWeekType = weekOverride || getWeekType(selectedDate);
  const selectedDayOfWeek = getDayOfWeek(selectedDate);
  const weekDays = useMemo(() => getWeekDays(selectedDate), [selectedDate]);

  const handleSubgroupChange = (val) => {
    setSubgroupFilter(val);
    localStorage.setItem("diary_subgroup", String(val));
  };

  const loadFullSchedule = useCallback(async (uid, userGroup) => {
    const normalizedGroup = userGroup.trim().toUpperCase();

    const { data: items, error } = await supabase
      .from("schedule_items")
      .select("*")
      .eq("group_name", normalizedGroup)
      .order("day_of_week", { ascending: true })
      .order("pair_number", { ascending: true });

    if (error) {
      setMessage("Помилка завантаження розкладу: " + error.message);
      return;
    }

    setAllSchedule(items || []);
    setMessage("");

    if (items && items.length > 0) {
      const ids = items.map((i) => i.id);
      const { data: diaryData } = await supabase
        .from("diary_entries")
        .select("*")
        .eq("user_id", uid)
        .in("schedule_item_id", ids);

      const map = {};
      (diaryData || []).forEach((e) => {
        map[e.schedule_item_id] = e;
      });
      setEntries(map);
    } else {
      setEntries({});
    }
  }, []);

  useEffect(() => {
    async function initDiary() {
      setLoading(true);
      setMessage("");

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setMessage("Увійди в акаунт, щоб користуватися електронним щоденником.");
        setLoading(false);
        return;
      }

      setUserId(user.id);
      const study = studyFromEmail(user.email || "");
      setDetectedProgram(study);

      const { data: profile } = await supabase
        .from("profiles")
        .select("group_code")
        .eq("id", user.id)
        .single();

      if (profile?.group_code) {
        const userGroup = profile.group_code.trim().toUpperCase();
        setGroup(userGroup);
        await loadFullSchedule(user.id, userGroup);
      } else {
        const { data: groupRows } = await supabase
          .from("schedule_items")
          .select("group_name");

        const allGroups = [
          ...new Set((groupRows || []).map((r) => r.group_name).filter(Boolean)),
        ].sort();

        let filtered = allGroups;
        if (study.programCode) {
          const codePrefix = `${study.programCode}-`;
          const byProgram = allGroups.filter((g) => g.startsWith(codePrefix));
          if (byProgram.length > 0) {
            filtered = byProgram;
            if (study.year) {
              const yearPrefix = `${study.programCode}-${study.year}`;
              const byYear = byProgram.filter((g) => g.startsWith(yearPrefix));
              if (byYear.length > 0) {
                filtered = byYear;
              }
            }
          }
        }

        setAvailableGroups(filtered);
        if (filtered.length > 0) {
          setSelectedGroup(filtered[0]);
        }
      }

      setLoading(false);
    }

    initDiary();
  }, [loadFullSchedule]);

  async function handleConfirmGroup() {
    if (!userId || !selectedGroup) return;
    setSavingGroup(true);
    setMessage("");

    const normalized = selectedGroup.trim().toUpperCase();

    const { error } = await supabase
      .from("profiles")
      .update({ group_code: normalized })
      .eq("id", userId);

    if (error) {
      setMessage("Не вдалося зберегти групу: " + error.message);
      setSavingGroup(false);
      return;
    }

    setGroup(normalized);
    await loadFullSchedule(userId, normalized);
    setSavingGroup(false);
  }

  async function updateEntry(itemId, patch) {
    if (!userId) return;

    const current = entries[itemId] || {
      user_id: userId,
      schedule_item_id: itemId,
      is_absent: false,
      grade: "",
      note: "",
      entry_date: selectedDate,
    };

    const updated = {
      ...current,
      ...patch,
      entry_date: selectedDate,
    };
    setEntries((prev) => ({ ...prev, [itemId]: updated }));

    const payload = {
      user_id: userId,
      schedule_item_id: itemId,
      is_absent: updated.is_absent,
      grade: updated.grade || null,
      note: updated.note || null,
      entry_date: updated.entry_date,
    };

    let { error } = await supabase
      .from("diary_entries")
      .upsert(payload, { onConflict: "user_id,schedule_item_id" });

    // Якщо колонку entry_date ще не додали в Supabase — зберігаємо без неї
    if (error && error.message?.includes("entry_date")) {
      const { entry_date, ...fallbackPayload } = payload;
      const res = await supabase
        .from("diary_entries")
        .upsert(fallbackPayload, { onConflict: "user_id,schedule_item_id" });
      error = res.error;
    }

    if (error) {
      setMessage("Помилка збереження: " + error.message);
    }
  }

  // Пари на вибраний день
  const dayPairs = useMemo(() => {
    return allSchedule.filter((item) => {
      if (item.week_type !== "all" && item.week_type !== activeWeekType) {
        return false;
      }
      if (item.day_of_week !== selectedDayOfWeek) return false;
      const sg = Number(item.subgroup ?? 0);
      return sg === 0 || sg === subgroupFilter;
    });
  }, [allSchedule, activeWeekType, selectedDayOfWeek, subgroupFilter]);

  const stats = useMemo(() => {
    let absent = 0;
    let graded = 0;
    dayPairs.forEach((item) => {
      const e = entries[item.id];
      if (e?.is_absent) absent += 1;
      if (e?.grade && String(e.grade).trim() !== "") graded += 1;
    });
    return { total: dayPairs.length, absent, graded };
  }, [dayPairs, entries]);

  // Журнал оцінок по предметах за вибраний місяць (7 клітинок)
  const monthlyJournalRows = useMemo(() => {
    const map = new Map();

    allSchedule.forEach((item) => {
      const sg = Number(item.subgroup ?? 0);
      if (sg !== 0 && sg !== subgroupFilter) return;

      const subjectName = (item.subject || "Без назви").trim();
      if (!map.has(subjectName)) {
        map.set(subjectName, {
          subject: subjectName,
          grades: [],
          absences: 0,
        });
      }

      const row = map.get(subjectName);
      const e = entries[item.id];
      if (!e) return;

      // Визначаємо місяць запису (якщо entry_date є — фільтруємо по місяцю)
      const entryDate = e.entry_date || null;
      const matchesMonth = entryDate ? entryDate.startsWith(selectedMonth) : true;
      if (!matchesMonth) return;

      if (e.is_absent) row.absences += 1;

      const gText = e.grade ? String(e.grade).trim() : "";
      if (gText) {
        row.grades.push({
          id: item.id,
          value: gText,
          date: entryDate ? formatShortDate(entryDate) : `${DAYS_SHORT[item.day_of_week] || ""}`,
        });
      }
    });

    return Array.from(map.values())
      .map((row) => {
        const numeric = row.grades
          .map((g) => parseFloat(g.value.replace(",", ".")))
          .filter((n) => !Number.isNaN(n));
        const avg =
          numeric.length > 0
            ? (numeric.reduce((a, b) => a + b, 0) / numeric.length).toFixed(1)
            : null;
        return { ...row, avg };
      })
      .sort((a, b) => a.subject.localeCompare(b.subject, "uk"));
  }, [allSchedule, entries, subgroupFilter, selectedMonth]);

  const formattedSelectedDate = useMemo(() => {
    const d = new Date(`${selectedDate}T00:00:00`);
    return d.toLocaleDateString("uk-UA", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }, [selectedDate]);

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 text-slate-900 dark:text-white space-y-6">
      {/* Шапка */}
      <div className="relative overflow-hidden rounded-3xl border border-indigo-200/80 dark:border-fuchsia-500/25 bg-gradient-to-br from-white via-indigo-50/70 to-cyan-50/60 dark:from-[#0d0d16] dark:via-[#111022] dark:to-[#0c1a2a] p-5 sm:p-6 shadow-xl shadow-indigo-500/10 dark:shadow-[0_0_40px_rgba(168,85,247,0.12)]">
        <div className="pointer-events-none absolute -top-20 -right-16 w-64 h-64 rounded-full bg-fuchsia-500/15 dark:bg-fuchsia-600/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-cyan-400/15 dark:bg-cyan-500/15 blur-3xl" />

        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-600 dark:from-fuchsia-300 dark:via-cyan-200 dark:to-lime-200 bg-clip-text text-transparent">
                Електронний щоденник
              </h1>
              {group && (
                <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-gradient-to-r from-purple-600 to-cyan-500 text-white shadow-md shadow-purple-500/25 dark:shadow-[0_0_16px_rgba(34,211,238,0.35)]">
                  {group}
                </span>
              )}
            </div>

            {group && (
              <div className="flex flex-wrap items-center gap-2.5 text-sm text-slate-600 dark:text-slate-400">
                <button
                  type="button"
                  onClick={() =>
                    setWeekOverride(
                      activeWeekType === "numerator" ? "denominator" : "numerator"
                    )
                  }
                  title="Натисни, щоб перемкнути Чисельник / Знаменник"
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer ${
                    activeWeekType === "numerator"
                      ? "bg-fuchsia-500/10 text-fuchsia-700 border-fuchsia-400/50 hover:bg-fuchsia-500/20 dark:bg-fuchsia-500/20 dark:text-fuchsia-200 dark:border-fuchsia-400/50 dark:shadow-[0_0_14px_rgba(232,121,249,0.28)]"
                      : "bg-lime-500/15 text-lime-800 border-lime-500/50 hover:bg-lime-500/25 dark:bg-lime-400/20 dark:text-lime-200 dark:border-lime-400/50 dark:shadow-[0_0_14px_rgba(163,230,53,0.28)]"
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {activeWeekType === "numerator" ? "Чисельник" : "Знаменник"}
                  <RefreshCw className="w-3 h-3 opacity-70 ml-0.5" />
                </button>
                <span className="text-slate-400 dark:text-slate-600">•</span>
                <Link
                  to="/feedback"
                  className="text-xs font-medium text-slate-600 hover:text-purple-600 dark:text-slate-400 dark:hover:text-cyan-300 transition underline underline-offset-4"
                >
                  Помилився з групою? Напиши в підтримку
                </Link>
              </div>
            )}
          </div>

          {group && activeTab === "schedule" && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedDate(todayIso);
                  setWeekOverride(null);
                }}
                className="px-4 py-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-xs font-extrabold text-white transition-all hover:scale-[1.03] active:scale-95 shadow-md shadow-cyan-500/25"
              >
                Сьогодні
              </button>
              <div className="relative">
                <CalendarIcon className="w-4 h-4 text-purple-500 dark:text-cyan-300 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="date"
                  min={SEMESTER_FIRST_DAY}
                  max={SEMESTER_LAST_DAY}
                  value={selectedDate}
                  onChange={(e) => {
                    setSelectedDate(e.target.value);
                    setWeekOverride(null);
                  }}
                  className="pl-9 pr-3 py-2 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-indigo-200 dark:border-cyan-500/30 text-xs sm:text-sm font-semibold text-slate-800 dark:text-white focus:outline-none focus:border-cyan-400 transition"
                />
              </div>
            </div>
          )}

          {group && activeTab === "grades" && (
            <button
              type="button"
              onClick={() => setActiveTab("schedule")}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-indigo-200 dark:border-cyan-500/40 text-xs font-extrabold text-slate-800 dark:text-cyan-200 hover:border-cyan-400 transition self-start sm:self-auto"
            >
              <ArrowLeft className="w-4 h-4" />
              Назад до розкладу
            </button>
          )}
        </div>

        {/* Календар тижня */}
        {group && activeTab === "schedule" && (
          <div className="relative mt-6 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setSelectedDate(shiftDate(selectedDate, -7));
                setWeekOverride(null);
              }}
              disabled={weekDays[0].iso <= SEMESTER_FIRST_DAY}
              className="p-2.5 rounded-2xl bg-white/80 hover:bg-white dark:bg-slate-900/70 dark:hover:bg-slate-800 border border-indigo-200/80 dark:border-slate-700/80 text-slate-700 dark:text-slate-300 hover:text-purple-600 dark:hover:text-cyan-300 transition-all active:scale-95 shrink-0 shadow-sm disabled:opacity-40 disabled:pointer-events-none"
              title="Попередній тиждень"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="grid grid-cols-6 gap-2 flex-1">
              {weekDays.map((d) => {
                const isSelected = d.iso === selectedDate;
                const isToday = d.iso === todayIso;
                return (
                  <button
                    key={d.iso}
                    type="button"
                    onClick={() => {
                      setSelectedDate(d.iso);
                      setWeekOverride(null);
                    }}
                    className={`relative flex flex-col items-center justify-center py-3 px-1 rounded-2xl border transition-all duration-200 ${
                      isSelected
                        ? "bg-gradient-to-br from-fuchsia-500 via-purple-600 to-cyan-500 border-white/40 text-white shadow-lg shadow-purple-500/35 dark:shadow-[0_0_24px_rgba(168,85,247,0.45)] scale-[1.05]"
                        : "bg-white/80 dark:bg-slate-900/60 border-indigo-100 dark:border-slate-700/60 text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800/80 hover:border-purple-400/60 dark:hover:border-cyan-400/60 hover:-translate-y-0.5"
                    }`}
                  >
                    <span
                      className={`text-[11px] font-bold tracking-wide ${
                        isSelected
                          ? "text-white/90"
                          : "text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      {d.short}
                    </span>
                    <span className="text-lg font-extrabold leading-tight my-0.5">
                      {d.dateNum}
                    </span>
                    <span
                      className={`text-[10px] uppercase tracking-wider font-medium ${
                        isSelected
                          ? "text-white/85"
                          : "text-slate-400 dark:text-slate-500"
                      }`}
                    >
                      {d.monthShort}
                    </span>
                    {isToday && !isSelected && (
                      <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]" />
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                setSelectedDate(shiftDate(selectedDate, 7));
                setWeekOverride(null);
              }}
              disabled={weekDays[weekDays.length - 1].iso >= SEMESTER_LAST_DAY}
              className="p-2.5 rounded-2xl bg-white/80 hover:bg-white dark:bg-slate-900/70 dark:hover:bg-slate-800 border border-indigo-200/80 dark:border-slate-700/80 text-slate-700 dark:text-slate-300 hover:text-purple-600 dark:hover:text-cyan-300 transition-all active:scale-95 shrink-0 shadow-sm disabled:opacity-40 disabled:pointer-events-none"
              title="Наступний тиждень"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {loading && (
        <div className="p-12 text-center text-slate-500 dark:text-slate-400 animate-pulse">
          Завантаження електронного щоденника...
        </div>
      )}

      {message && (
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/80 border border-indigo-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-sm shadow-sm">
          {message}
        </div>
      )}

      {!loading && userId && !group && (
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900/80 border border-indigo-200/80 dark:border-fuchsia-500/25 max-w-lg space-y-4 shadow-xl">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Обери свою академічну групу
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {detectedProgram?.specialty
                ? `Знайдено спеціальність: ${detectedProgram.specialty}${
                    detectedProgram.year ? `, ${detectedProgram.year} курс` : ""
                  }. Обери свою групу нижче.`
                : "Група закріпиться за твоїм профілем один раз, щоб розклад відкривався автоматично."}
            </p>
          </div>

          {availableGroups.length > 0 ? (
            <div className="flex flex-col sm:flex-row gap-3">
              <select
                value={selectedGroup}
                onChange={(e) => setSelectedGroup(e.target.value)}
                className="flex-1 px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-indigo-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-purple-500"
              >
                {availableGroups.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>

              <button
                onClick={handleConfirmGroup}
                disabled={savingGroup}
                className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-fuchsia-500 via-purple-600 to-cyan-500 text-white font-bold transition-all shadow-lg shadow-purple-500/30 disabled:opacity-50"
              >
                {savingGroup ? "Збереження..." : "Підтвердити групу"}
              </button>
            </div>
          ) : (
            <p className="text-sm text-amber-600 dark:text-amber-400">
              У базі ще немає завантажених груп. Запусти скрипт імпорту розкладу.
            </p>
          )}
        </div>
      )}

      {/* === ВКЛАДКА 1: РОЗКЛАД === */}
      {!loading && group && activeTab === "schedule" && (
        <>
          {/* Рядок: День | Кнопка "Переглянути оцінки" | Перемикач підгруп */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 px-1">
            <div className="space-y-1.5">
              <h2 className="text-xl sm:text-2xl font-extrabold flex items-center gap-2.5 text-slate-900 dark:text-white">
                {DAYS_FULL[selectedDayOfWeek]}
                <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                  · {formattedSelectedDate}
                </span>
              </h2>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="px-3 py-1 rounded-xl bg-white dark:bg-slate-900/90 border border-indigo-200/80 dark:border-cyan-500/30 text-slate-700 dark:text-slate-300 shadow-sm">
                  Пар:{" "}
                  <strong className="text-cyan-600 dark:text-cyan-300">
                    {stats.total}
                  </strong>
                </span>
                <span
                  className={`px-3 py-1 rounded-xl border shadow-sm ${
                    stats.absent
                      ? "bg-red-500/10 border-red-400/50 text-red-600 dark:text-red-300"
                      : "bg-white dark:bg-slate-900/90 border-indigo-200/80 dark:border-slate-700/80 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  Пропусків: <strong>{stats.absent}</strong>
                </span>
                <span
                  className={`px-3 py-1 rounded-xl border shadow-sm ${
                    stats.graded
                      ? "bg-lime-500/15 border-lime-500/50 text-lime-700 dark:text-lime-300"
                      : "bg-white dark:bg-slate-900/90 border-indigo-200/80 dark:border-slate-700/80 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  Оцінок: <strong>{stats.graded}</strong>
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
              {/* Кнопка "Переглянути оцінки" у червоній зоні */}
              <button
                type="button"
                onClick={() => setActiveTab("grades")}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-fuchsia-500 via-purple-600 to-indigo-600 hover:from-fuchsia-400 hover:to-indigo-500 text-white text-xs sm:text-sm font-extrabold shadow-lg shadow-purple-500/30 dark:shadow-[0_0_20px_rgba(232,121,249,0.35)] transition-all hover:scale-[1.03] active:scale-95 cursor-pointer"
              >
                <BarChart3 className="w-4 h-4" />
                Переглянути оцінки
              </button>

              <div className="flex rounded-2xl bg-white/90 dark:bg-[#0f0f1a] border border-indigo-200/80 dark:border-fuchsia-500/30 p-1 text-xs shadow-md shadow-indigo-500/5">
                {[
                  { val: 1, label: "I підгрупа" },
                  { val: 2, label: "II підгрупа" },
                ].map((opt) => (
                  <button
                    key={opt.val}
                    type="button"
                    onClick={() => handleSubgroupChange(opt.val)}
                    className={`px-4 py-2 rounded-xl font-extrabold transition-all duration-200 ${
                      subgroupFilter === opt.val
                        ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/30 dark:shadow-[0_0_16px_rgba(34,211,238,0.4)]"
                        : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {selectedDayOfWeek === 7 || dayPairs.length === 0 ? (
              <div className="p-12 rounded-3xl border border-indigo-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/60 text-center space-y-3 shadow-lg">
                <div className="w-14 h-14 rounded-2xl bg-lime-500/15 border border-lime-400/40 mx-auto flex items-center justify-center text-lime-600 dark:text-lime-400">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                  {selectedDayOfWeek === 7
                    ? "Вихідний день!"
                    : "Сьогодні пар немає"}
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Можна відпочити або підготуватися до наступних занять.
                </p>
              </div>
            ) : (
              dayPairs.map((item) => {
                const entry = entries[item.id] || {};
                const style = getLessonStyle(item.lesson_type);
                const TypeIcon = style.icon;
                const time = PAIR_TIMES[item.pair_number];
                const sgNum = Number(item.subgroup ?? 0);
                const sgLabel =
                  sgNum === 1
                    ? "I підгрупа"
                    : sgNum === 2
                    ? "II підгрупа"
                    : null;

                return (
                  <div
                    key={item.id}
                    className={`group relative overflow-hidden rounded-3xl border transition-all duration-300 hover:-translate-y-0.5 ${style.glow} ${
                      entry.is_absent
                        ? "border-red-400/60 bg-red-50 dark:bg-red-950/25 shadow-md"
                        : "border-indigo-200/70 dark:border-slate-700/70 bg-white/95 dark:bg-[#0e0f1a]/90 shadow-lg shadow-indigo-500/5 dark:shadow-black/30"
                    }`}
                  >
                    <div
                      className={`absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b ${style.accent}`}
                    />

                    <div className="p-4 sm:p-5 pl-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="flex items-start gap-4 min-w-0">
                        <div className="flex flex-col items-center justify-center rounded-2xl bg-indigo-50/90 dark:bg-slate-800/90 border border-indigo-200/70 dark:border-slate-700/80 px-3.5 py-2.5 min-w-[82px] shrink-0">
                          <span className="text-[11px] font-extrabold text-purple-600 dark:text-cyan-400 uppercase tracking-wider">
                            {item.pair_number} пара
                          </span>
                          <span className="text-sm font-extrabold text-slate-900 dark:text-white leading-tight mt-0.5">
                            {time?.start || "--:--"}
                          </span>
                          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-tight">
                            {time?.end || "--:--"}
                          </span>
                        </div>

                        <div className="space-y-1.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            {item.lesson_type && (
                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-[11px] font-bold border ${style.badge}`}
                              >
                                <TypeIcon className="w-3 h-3" />
                                {item.lesson_type}
                              </span>
                            )}
                            {sgLabel && (
                              <span className="px-2.5 py-0.5 rounded-lg text-[11px] font-bold bg-purple-500/10 text-purple-700 border border-purple-400/40 dark:bg-cyan-400/15 dark:text-cyan-300 dark:border-cyan-400/40">
                                {sgLabel}
                              </span>
                            )}
                          </div>

                          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-snug group-hover:text-purple-700 dark:group-hover:text-cyan-200 transition-colors">
                            {item.subject}
                          </h3>

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                            {item.teacher && (
                              <span className="inline-flex items-center gap-1.5">
                                <User className="w-3.5 h-3.5 text-purple-500 dark:text-fuchsia-400 shrink-0" />
                                {item.teacher}
                              </span>
                            )}
                            {item.room && (
                              <span className="inline-flex items-center gap-1.5">
                                <MapPin className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" />
                                {item.room}
                              </span>
                            )}
                          </div>

                          {item.vns_url && (
                            <a
                              href={item.vns_url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1 mt-1 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-xs font-bold text-cyan-700 dark:text-cyan-300 transition-all"
                            >
                              Відкрити у ВНС
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 lg:shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-indigo-100 dark:border-slate-800/80">
                        <button
                          type="button"
                          onClick={() =>
                            updateEntry(item.id, { is_absent: !entry.is_absent })
                          }
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl text-xs font-extrabold border transition-all active:scale-95 ${
                            entry.is_absent
                              ? "bg-gradient-to-r from-rose-500 to-fuchsia-500 text-white border-rose-400/60 shadow-md shadow-rose-500/30"
                              : "bg-slate-100 hover:bg-fuchsia-50 text-slate-700 border-slate-200 hover:border-fuchsia-400/60 dark:bg-slate-800/80 dark:text-slate-200 dark:border-fuchsia-500/30 dark:hover:bg-fuchsia-500/15 dark:hover:text-fuchsia-200"
                          }`}
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          {entry.is_absent ? "Пропущено" : "Пропуск"}
                        </button>

                        <div className="relative">
                          <Award className="w-3.5 h-3.5 text-lime-600 dark:text-lime-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            type="text"
                            placeholder="Оцінка"
                            value={entry.grade || ""}
                            onChange={(e) =>
                              updateEntry(item.id, { grade: e.target.value })
                            }
                            className="w-24 pl-8 pr-2.5 py-2.5 text-xs font-bold rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-lime-500/30 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-lime-400 focus:ring-2 focus:ring-lime-400/25 transition"
                          />
                        </div>

                        <div className="relative flex-1 sm:w-44">
                          <StickyNote className="w-3.5 h-3.5 text-purple-500 dark:text-cyan-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            type="text"
                            placeholder="Нотатка..."
                            value={entry.note || ""}
                            onChange={(e) =>
                              updateEntry(item.id, { note: e.target.value })
                            }
                            className="w-full pl-8 pr-3 py-2.5 text-xs font-medium rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-cyan-500/30 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/25 transition"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </>
      )}

      {/* === ВКЛАДКА 2: ЖУРНАЛ ОЦІНОК ПО МІСЯЦЯХ (7 КЛІТИНОК) === */}
      {!loading && group && activeTab === "grades" && (
        <div className="space-y-4">
          {/* Кольорові вкладки місяців */}
          <div className="flex flex-wrap gap-2">
            {MONTHS.map((m) => {
              const isActive = selectedMonth === m.key;
              return (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setSelectedMonth(m.key)}
                  className={`px-4 py-2 rounded-2xl text-xs font-extrabold transition-all duration-200 cursor-pointer ${
                    isActive
                      ? `${m.active} shadow-lg scale-[1.04]`
                      : "bg-white/90 dark:bg-slate-900/80 border border-indigo-200/80 dark:border-slate-700/70 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>

          {/* Таблиця журналу */}
          <div className="overflow-x-auto rounded-3xl border border-indigo-200/80 dark:border-slate-700/70 bg-white/95 dark:bg-[#0e0f1a]/95 shadow-xl">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-indigo-100 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 bg-indigo-50/60 dark:bg-slate-900/60">
                  <th className="py-3.5 px-4 font-extrabold min-w-[230px]">
                    Предмет
                  </th>
                  {Array.from({ length: GRADE_SLOTS }).map((_, idx) => (
                    <th
                      key={idx}
                      className="py-3.5 px-2 font-bold text-center min-w-[66px]"
                    >
                      {idx + 1}
                    </th>
                  ))}
                  <th className="py-3.5 px-3 font-extrabold text-center min-w-[80px]">
                    Пропуски
                  </th>
                  <th className="py-3.5 px-4 font-extrabold text-center min-w-[84px]">
                    Середній
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-indigo-50 dark:divide-slate-800/80">
                {monthlyJournalRows.map((row, rowIdx) => (
                  <tr
                    key={row.subject}
                    className="hover:bg-indigo-50/50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                      <span className="text-slate-400 dark:text-slate-500 mr-2 font-medium">
                        {rowIdx + 1}.
                      </span>
                      {row.subject}
                    </td>

                    {Array.from({ length: GRADE_SLOTS }).map((_, slotIdx) => {
                      const g = row.grades[slotIdx];
                      return (
                        <td key={slotIdx} className="py-2 px-1.5 text-center">
                          {g ? (
                            <div className="flex flex-col items-center justify-center rounded-xl bg-lime-500/15 dark:bg-lime-400/15 border border-lime-500/40 px-1.5 py-1">
                              <span className="text-sm font-extrabold text-lime-800 dark:text-lime-200 leading-none">
                                {g.value}
                              </span>
                              <span className="text-[9px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5 leading-none">
                                {g.date}
                              </span>
                            </div>
                          ) : (
                            <div className="h-[36px] rounded-xl border border-dashed border-slate-200 dark:border-slate-700/70 bg-slate-50/60 dark:bg-slate-900/40" />
                          )}
                        </td>
                      );
                    })}

                    <td className="py-3 px-3 text-center">
                      {row.absences > 0 ? (
                        <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-xl text-xs font-extrabold bg-rose-500/15 text-rose-600 dark:text-rose-300 border border-rose-400/40">
                          {row.absences}
                        </span>
                      ) : (
                        <span className="text-slate-400 dark:text-slate-600">0</span>
                      )}
                    </td>

                    <td className="py-3 px-4 text-center">
                      {row.avg ? (
                        <span className="inline-flex items-center justify-center px-3 py-1 rounded-xl text-xs font-extrabold bg-amber-400/25 text-amber-800 dark:text-amber-200 border border-amber-400/50">
                          {row.avg}
                        </span>
                      ) : (
                        <span className="text-slate-400 dark:text-slate-600">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}