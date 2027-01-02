import { Calendar as CalendarIcon, Sparkles, X } from "lucide-react";
import { formatShortDate } from "../utils/date";

export function getSpecialDateStyle(category) {
  const key = String(category || "").trim().toLowerCase();
  if (key.includes("holiday")) {
    return "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30";
  }
  if (key.includes("festival")) {
    return "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30";
  }
  if (key.includes("power")) {
    return "bg-violet-500/15 text-violet-700 dark:text-violet-400 border-violet-500/30";
  }
  if (key.includes("transit") || key.includes("eclipse")) {
    return "bg-cyan-500/15 text-cyan-700 dark:text-cyan-400 border-cyan-500/30";
  }
  if (key.includes("gupt") || key.includes("navratri")) {
    return "bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-400 border-fuchsia-500/30";
  }
  return "bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 border-indigo-500/30";
}

export default function SpecialDateModal({ specialDate, onClose }) {
  if (!specialDate) return null;

  const badgeStyle = getSpecialDateStyle(specialDate.category);
  const title = specialDate.title || specialDate.name || "Special Date";
  const notes = specialDate.notes || specialDate.ritual || specialDate.description || "";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden">
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 px-5 py-4">
          <div className="space-y-1.5 min-w-0">
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badgeStyle}`}
            >
              <Sparkles className="h-3 w-3" />
              {specialDate.category || "Special Date"}
            </span>
            <h2 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800 transition-colors"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-5 py-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
            <CalendarIcon className="h-4 w-4 text-slate-400" />
            <span>{formatShortDate(specialDate.date)}</span>
          </div>

          {notes ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                Ritual / Notes
              </p>
              <p className="text-sm text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed">
                {notes}
              </p>
            </div>
          ) : (
            <p className="text-xs italic text-slate-400">No additional notes.</p>
          )}
        </div>

        <div className="flex justify-end border-t border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
