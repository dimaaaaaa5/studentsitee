import { createClient } from "@supabase/supabase-js";
import "dotenv/config";

const API_BASE = "https://timetable-proxy-production.up.railway.app";

const SUPABASE_URL =
  process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const SUPABASE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.VITE_SUPABASE_ANON_KEY ||
  process.env.SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error(
    "❌ Не знайдено VITE_SUPABASE_URL або SUPABASE_SERVICE_ROLE_KEY / VITE_SUPABASE_ANON_KEY у .env"
  );
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const DAYS_MAP = {
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
  sunday: 7,
  пн: 1,
  вт: 2,
  ср: 3,
  чт: 4,
  пт: 5,
  сб: 6,
  нд: 7,
};

const TYPE_MAP = {
  lection: "Лекція",
  lecture: "Лекція",
  practical: "Практична",
  practice: "Практична",
  lab: "Лабораторна",
  laboratory: "Лабораторна",
};

function normalizeDay(day) {
  if (typeof day === "number") return day;
  if (!day) return null;
  const s = String(day).trim().toLowerCase();
  if (/^\d+$/.test(s)) return Number(s);
  return DAYS_MAP[s] || null;
}

function normalizeWeekType(item) {
  if (item.isFirstWeek && item.isSecondWeek) return "all";
  if (item.isFirstWeek) return "numerator";
  if (item.isSecondWeek) return "denominator";
  return "all";
}

function normalizeSubgroup(item) {
  if (item.isFirstSubgroup && item.isSecondSubgroup) return 0;
  if (item.isFirstSubgroup) return 1;
  if (item.isSecondSubgroup) return 2;
  return 0;
}

function mapLessonToRow(groupName, item) {
  const day = normalizeDay(item.day);
  const pair = Number(item.number ?? 0);
  if (!day || !pair || !item.subject) return null;

  const typeRaw = String(item.type || "").toLowerCase();
  const lessonType = TYPE_MAP[typeRaw] || item.type || "Заняття";

  const teachers =
    Array.isArray(item.lecturers) && item.lecturers.length > 0
      ? item.lecturers.join(", ")
      : item.lecturer || "";

  let roomStr = item.location || "";
  if (!roomStr && Array.isArray(item.rooms) && item.rooms.length > 0) {
    roomStr = item.rooms
      .map((r) =>
        typeof r === "string"
          ? r
          : `${r.room || ""} ${r.building || ""}`.trim()
      )
      .filter(Boolean)
      .join(", ");
  }

  const vnsUrl =
    Array.isArray(item.urls) && item.urls.length > 0 ? item.urls[0] : null;

  return {
    group_name: groupName.trim().toUpperCase(),
    semester: 1,
    day_of_week: day,
    pair_number: pair,
    subject: String(item.subject).trim(),
    lesson_type: lessonType,
    teacher: teachers || null,
    room: roomStr || null,
    subgroup: normalizeSubgroup(item),
    week_type: normalizeWeekType(item),
    vns_url: vnsUrl || null,
  };
}

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}`);
  }
  return res.json();
}

async function fetchAllGroups() {
  console.log("🔍 Отримую список усіх інститутів ЛПНУ...");
  const institutes = await fetchJson(`${API_BASE}/institutes`);
  console.log(`✅ Знайдено інститутів: ${institutes.length}`);

  const allGroups = new Set();
  for (const inst of institutes) {
    try {
      const groups = await fetchJson(
        `${API_BASE}/institutes/${encodeURIComponent(inst)}/groups`
      );
      if (Array.isArray(groups)) {
        groups.forEach((g) => allGroups.add(String(g).trim().toUpperCase()));
        console.log(`   • ${inst}: ${groups.length} груп`);
      }
    } catch (e) {
      console.warn(`   ⚠️ Не вдалося отримати групи для ${inst}: ${e.message}`);
    }
  }

  return [...allGroups].sort();
}

async function fetchScheduleForGroup(groupName) {
  const encoded = encodeURIComponent(groupName);
  const url = `${API_BASE}/timetables/regular/${encoded}`;

  try {
    const data = await fetchJson(url);
    if (data && Array.isArray(data.items)) return data.items;
    if (Array.isArray(data)) return data;
  } catch {
    // тихо пропускаємо, якщо розкладу для групи немає
  }
  return [];
}

async function importGroup(groupName) {
  const raw = await fetchScheduleForGroup(groupName);
  if (!raw.length) return 0;

  const rows = raw.map((item) => mapLessonToRow(groupName, item)).filter(Boolean);
  if (!rows.length) return 0;

  const { error: delError } = await supabase
    .from("schedule_items")
    .delete()
    .eq("group_name", groupName);

  if (delError) {
    throw new Error(`Delete error: ${delError.message}`);
  }

  const { error: insError } = await supabase
    .from("schedule_items")
    .insert(rows);

  if (insError) {
    throw new Error(`Insert error: ${insError.message}`);
  }

  return rows.length;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const args = process.argv.slice(2);
  let targetGroups = [];

  if (args.includes("--all") || args.length === 0) {
    targetGroups = await fetchAllGroups();
    console.log(`\n🚀 Починаю повний імпорт для ${targetGroups.length} груп ЛПНУ...\n`);
  } else {
    targetGroups = args.map((g) => g.trim().toUpperCase());
    console.log(`\n🚀 Імпорт для вибраних груп: ${targetGroups.join(", ")}\n`);
  }

  let okCount = 0;
  let totalRows = 0;
  let failCount = 0;

  for (let i = 0; i < targetGroups.length; i++) {
    const group = targetGroups[i];
    try {
      const count = await importGroup(group);
      totalRows += count;
      if (count > 0) {
        okCount++;
        console.log(`[${i + 1}/${targetGroups.length}] ✅ ${group}: ${count} пар`);
      } else {
        console.log(`[${i + 1}/${targetGroups.length}] ⚪ ${group}: порожньо`);
      }
    } catch (err) {
      failCount++;
      console.error(`[${i + 1}/${targetGroups.length}] ❌ ${group}: ${err.message}`);
    }
    await sleep(120);
  }

  console.log("\n🏁 Готово!");
  console.log(`   Імпортовано груп: ${okCount}`);
  console.log(`   Всього пар у базі: ${totalRows}`);
  console.log(`   Помилок: ${failCount}`);
}

main().catch((e) => {
  console.error("💥 Критична помилка:", e);
  process.exit(1);
});
