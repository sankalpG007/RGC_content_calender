export function toISODate(date) {
  const d = date instanceof Date ? date : new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getTodayISO() {
  return toISODate(new Date());
}

export function addDaysISO(baseISO, days) {
  const [y, m, d] = baseISO.split("-").map(Number);
  const dt = new Date(y, m - 1, d + days);
  return toISODate(dt);
}

export function toLocalDateKey(val) {
  if (!val) return "";
  if (typeof val === "string" && /^\d{4}-\d{2}-\d{2}$/.test(val.trim())) return val.trim();
  const d = val instanceof Date ? val : new Date(val);
  if (Number.isNaN(d.getTime())) return String(val).slice(0, 10);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

export function normalizeDate(value) {
  return toLocalDateKey(value);
}

export function getTaskCalendarDate(task) {
  if (!task) return "";
  return toLocalDateKey(
    task.created_at || task.createdAt || task.updated_at || task.updatedAt || task.deadline
  );
}

export function isOverdue(deadline, status) {
  if (!deadline || status === "Published") return false;
  const normalized = normalizeDate(deadline);
  if (!normalized) return false;
  return normalized < getTodayISO();
}

export function formatShortDate(isoDate) {
  const normalized = normalizeDate(isoDate);
  if (!normalized) return "—";
  const [y, m, d] = normalized.split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export function formatMonthYear(year, monthIndex) {
  return new Date(year, monthIndex, 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
}

export function getMonthMatrix(year, monthIndex) {
  const firstDay = new Date(year, monthIndex, 1);
  const startWeekday = firstDay.getDay(); // 0 = Sun
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, monthIndex, 0).getDate();

  const cells = [];

  // Leading days from previous month
  for (let i = startWeekday - 1; i >= 0; i--) {
    const dayNum = daysInPrevMonth - i;
    const dt = new Date(year, monthIndex - 1, dayNum);
    cells.push({
      dateISO: toISODate(dt),
      dayNumber: dayNum,
      isCurrentMonth: false,
      isToday: toISODate(dt) === getTodayISO(),
    });
  }

  // Days in current month
  for (let dayNum = 1; dayNum <= daysInMonth; dayNum++) {
    const dt = new Date(year, monthIndex, dayNum);
    cells.push({
      dateISO: toISODate(dt),
      dayNumber: dayNum,
      isCurrentMonth: true,
      isToday: toISODate(dt) === getTodayISO(),
    });
  }

  // Trailing days to complete final week row (35 or 42 cells)
  const totalCells = cells.length <= 35 ? 35 : 42;
  let nextDay = 1;
  while (cells.length < totalCells) {
    const dt = new Date(year, monthIndex + 1, nextDay);
    cells.push({
      dateISO: toISODate(dt),
      dayNumber: nextDay,
      isCurrentMonth: false,
      isToday: toISODate(dt) === getTodayISO(),
    });
    nextDay++;
  }

  return cells;
}

export function extractFirstUrl(text) {
  if (!text) return null;
  const match = text.match(/https?:\/\/[^\s]+/i);
  return match ? match[0] : null;
}
