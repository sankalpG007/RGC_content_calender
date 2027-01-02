import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Plus, AlertCircle, Sparkles, X, Calendar as CalendarIcon } from "lucide-react";
import { formatMonthYear, formatShortDate, getMonthMatrix, isOverdue, toLocalDateKey } from "../utils/date";
import { getPlatformMeta, parsePlatforms } from "../config";
import { PlatformIcon } from "./PlatformBadge";
import { getSpecialDateStyle } from "./SpecialDateModal";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function CalendarView({
  year,
  month,
  onPrevMonth,
  onNextMonth,
  onToday,
  tasks,
  specialDates = [],
  activeCompanyId,
  totalTasks,
  onEditTask,
  onAddTaskOnDate,
}) {
  const [selectedSpecialDate, setSelectedSpecialDate] = useState(null);
  const cells = useMemo(() => getMonthMatrix(year, month), [year, month]);

  const specialDatesByDate = useMemo(() => {
    const map = {};
    for (const d of specialDates) {
      const key = toLocalDateKey(d.date);
      if (!key) continue;
      if (!map[key]) map[key] = [];
      map[key].push(d);
    }
    return map;
  }, [specialDates]);

  const tasksByDate = useMemo(() => {
    const map = {};
    const addEntry = (dateKey, task, entryType) => {
      if (!dateKey) return;
      if (!map[dateKey]) map[dateKey] = [];
      map[dateKey].push({ task, entryType });
    };

    for (const task of tasks) {
      const createdKey = toLocalDateKey(
        task.created_at || task.createdAt || task.updated_at || task.updatedAt
      );
      const dueKey = toLocalDateKey(task.deadline);

      if (createdKey && dueKey && createdKey === dueKey) {
        addEntry(createdKey, task, "both");
      } else {
        if (createdKey) addEntry(createdKey, task, "created");
        if (dueKey) addEntry(dueKey, task, "due");
      }
    }
    return map;
  }, [tasks]);

  console.log("[Calendar Debug]", {
    activeCompanyId,
    totalTasks: totalTasks ?? tasks.length,
    companyTasks: tasks.length,
    sampleTask: tasks[tasks.length - 1],
  });

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
      {/* Calendar Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 px-4 py-3 sm:px-5">
        <div className="flex items-center gap-3">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            {formatMonthYear(year, month)}
          </h2>
          <button
            type="button"
            onClick={onToday}
            className="rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            Today
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onPrevMonth}
            aria-label="Previous month"
            className="rounded-lg p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={onNextMonth}
            aria-label="Next month"
            className="rounded-lg p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Scrollable wrapper for narrow mobile screens */}
      <div className="overflow-x-auto">
        <div className="min-w-[680px]">
          {/* Weekday Headers */}
          <div className="grid grid-cols-7 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="px-2 py-2 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Day Grid */}
          <div className="grid grid-cols-7 divide-x divide-y divide-slate-200 dark:divide-slate-800">
            {cells.map((cell) => {
              const cellDateKey = toLocalDateKey(cell.dateISO);
              const daySpecialDates = specialDatesByDate[cellDateKey] || [];
              const dayTasks = tasksByDate[cellDateKey] || [];
              return (
                <div
                  key={cell.dateISO}
                  className={`group relative min-h-[112px] p-1.5 sm:p-2 transition-colors ${
                    cell.isCurrentMonth
                      ? "bg-white dark:bg-slate-900"
                      : "bg-slate-50/70 dark:bg-slate-950/50"
                  }`}
                >
                  {/* Day Number + Quick Add */}
                  <div className="mb-1.5 flex items-center justify-between">
                    <span
                      className={`inline-flex h-6 min-w-[24px] items-center justify-center rounded-full px-1 text-xs font-semibold ${
                        cell.isToday
                          ? "bg-indigo-600 text-white"
                          : cell.isCurrentMonth
                          ? "text-slate-700 dark:text-slate-200"
                          : "text-slate-400 dark:text-slate-600"
                      }`}
                    >
                      {cell.dayNumber}
                    </span>

                    <button
                      type="button"
                      onClick={() => onAddTaskOnDate(cell.dateISO)}
                      title={`Add task on ${cell.dateISO}`}
                      aria-label={`Add task on ${cell.dateISO}`}
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-slate-400 opacity-60 group-hover:opacity-100 focus:opacity-100 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-950/60 dark:hover:text-indigo-400 transition-all"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Special Date Banners + Task Pills */}
                  <div className="max-h-[160px] overflow-y-auto space-y-1 pr-0.5">
                    {daySpecialDates.map((sd, idx) => (
                      <button
                        key={sd.id || `sd-${cellDateKey}-${idx}`}
                        type="button"
                        onClick={() => setSelectedSpecialDate(sd)}
                        className={`flex w-full items-center gap-1 rounded-md border px-1.5 py-0.5 text-left text-[10px] font-semibold transition-opacity hover:opacity-85 ${getSpecialDateStyle(sd.category)}`}
                        title={sd.title || sd.name || "Special Date"}
                      >
                        <Sparkles className="h-2.5 w-2.5 shrink-0" />
                        <span className="truncate">{sd.title || sd.name || "Special Date"}</span>
                      </button>
                    ))}
                    {dayTasks.map(({ task, entryType }) => {
                      const taskPlatforms = parsePlatforms(task.platform);
                      const overdue = isOverdue(task.deadline, task.status);
                      const isPublished = task.status === "Published";
                      const isDueEntry = entryType === "due";
                      const isBothEntry = entryType === "both";

                      const cardStyle = isDueEntry
                        ? isPublished
                          ? "border-emerald-300/80 bg-emerald-50/80 dark:border-emerald-800/70 dark:bg-emerald-950/40"
                          : overdue
                          ? "border-rose-300 bg-rose-50/90 dark:border-rose-800/70 dark:bg-rose-950/40"
                          : "border-amber-300/80 bg-amber-50/80 dark:border-amber-800/70 dark:bg-amber-950/35"
                        : overdue && !isPublished
                        ? "border-rose-300 bg-rose-50/80 dark:border-rose-800/70 dark:bg-rose-950/35"
                        : isPublished
                        ? "border-emerald-200/80 bg-emerald-50/60 dark:border-emerald-900/60 dark:bg-emerald-950/30 opacity-85"
                        : "border-slate-200/90 bg-slate-50/90 dark:border-slate-700/80 dark:bg-slate-800/80 hover:border-indigo-300 dark:hover:border-indigo-600";

                      return (
                        <button
                          key={`${task.id}-${entryType}`}
                          type="button"
                          onClick={() => onEditTask(task)}
                          className={`w-full rounded-md border px-1.5 py-1 text-left transition-all hover:shadow-sm ${cardStyle}`}
                        >
                          <div className="flex items-center gap-1">
                            <div className="flex items-center gap-0.5 shrink-0">
                              {(taskPlatforms.length > 0 ? taskPlatforms : ["Instagram"]).map((pl) => {
                                const pMeta = getPlatformMeta(pl);
                                return (
                                  <span key={pl} className={pMeta.text} title={pl}>
                                    <PlatformIcon platform={pl} className="h-3 w-3" />
                                  </span>
                                );
                              })}
                            </div>
                            <span
                              className={`truncate text-[11px] font-medium ${
                                overdue && !isPublished
                                  ? "text-rose-800 dark:text-rose-200"
                                  : isPublished
                                  ? "line-through text-slate-500 dark:text-slate-400"
                                  : "text-slate-800 dark:text-slate-100"
                              }`}
                            >
                              {task.title}
                            </span>
                            {overdue && !isPublished && (
                              <AlertCircle className="ml-auto h-3 w-3 shrink-0 text-rose-500" />
                            )}
                          </div>

                          <div className="mt-0.5 flex flex-wrap items-center gap-1">
                            {isBothEntry && (
                              <span
                                className={`inline-flex items-center rounded px-1 py-0.2 text-[9px] font-semibold ${
                                  isPublished
                                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300"
                                    : overdue
                                    ? "bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300"
                                    : "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300"
                                }`}
                              >
                                Added • Due Today
                              </span>
                            )}

                            {entryType === "created" && (
                              <>
                                <span className="inline-flex items-center rounded bg-slate-200/80 px-1 py-0.2 text-[9px] font-semibold text-slate-600 dark:bg-slate-700/80 dark:text-slate-300">
                                  Added
                                </span>
                                {task.deadline && (
                                  <span
                                    className={`inline-flex items-center rounded px-1 py-0.2 text-[9px] font-medium ${
                                      overdue
                                        ? "bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300"
                                        : "bg-slate-200/60 text-slate-600 dark:bg-slate-700/60 dark:text-slate-300"
                                    }`}
                                  >
                                    Due: {formatShortDate(task.deadline)}
                                  </span>
                                )}
                              </>
                            )}

                            {entryType === "due" && (
                              <span
                                className={`inline-flex items-center rounded px-1 py-0.2 text-[9px] font-semibold ${
                                  isPublished
                                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300"
                                    : overdue
                                    ? "bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300"
                                    : "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300"
                                }`}
                              >
                                {isPublished ? "Done" : overdue ? "Overdue" : "Due"}
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Read-Only Special Date Info Modal */}
      {selectedSpecialDate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={() => setSelectedSpecialDate(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1.5">
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getSpecialDateStyle(selectedSpecialDate.category)}`}
                >
                  <Sparkles className="h-3 w-3" />
                  {selectedSpecialDate.category || "Special Date"}
                </span>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {selectedSpecialDate.title || selectedSpecialDate.name || "Special Date"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSpecialDate(null)}
                aria-label="Close"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
              <CalendarIcon className="h-3.5 w-3.5 text-slate-400" />
              <span>{selectedSpecialDate.date ? formatShortDate(selectedSpecialDate.date) : "—"}</span>
            </div>

            {(selectedSpecialDate.ritual || selectedSpecialDate.notes || selectedSpecialDate.description) && (
              <div className="mt-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3 text-xs leading-relaxed text-slate-700 dark:text-slate-200 whitespace-pre-wrap">
                {selectedSpecialDate.ritual || selectedSpecialDate.notes || selectedSpecialDate.description}
              </div>
            )}

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedSpecialDate(null)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-3.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
