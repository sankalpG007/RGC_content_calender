import { AlertCircle, Calendar as CalendarIcon, Plus } from "lucide-react";
import { STATUSES, parsePlatforms } from "../config";
import { formatShortDate, isOverdue } from "../utils/date";
import PlatformBadge from "./PlatformBadge";

export default function BoardView({ tasks, onEditTask, onAddTaskWithStatus }) {
  return (
    <div className="flex gap-4 overflow-x-auto pb-3 snap-x">
      {STATUSES.map((status) => {
        const colTasks = tasks.filter((t) => t.status === status.id);
        return (
          <div
            key={status.id}
            className="flex w-[280px] sm:w-[290px] shrink-0 snap-start flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-900/50"
          >
            {/* Column Header */}
            <div
              className={`flex items-center justify-between rounded-t-2xl border-b border-slate-200 dark:border-slate-800 px-3.5 py-2.5 ${status.columnHeader}`}
            >
              <div className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${status.dot}`} />
                <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200">
                  {status.label}
                </h3>
                <span className="rounded-full bg-white/80 dark:bg-slate-800 px-1.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  {colTasks.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onAddTaskWithStatus(status.id)}
                title={`Add ${status.label} task`}
                className="rounded-md p-1 text-slate-500 hover:bg-white/70 hover:text-indigo-600 dark:hover:bg-slate-800 dark:hover:text-indigo-400 transition-colors"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Cards */}
            <div className="flex-1 space-y-2.5 p-2.5 min-h-[160px]">
              {colTasks.length === 0 ? (
                <div className="flex h-24 items-center justify-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-400 dark:text-slate-500">
                  No tasks
                </div>
              ) : (
                colTasks.map((task) => {
                  const overdue = isOverdue(task.deadline, task.status);
                  return (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => onEditTask(task)}
                      className={`w-full rounded-xl border bg-white dark:bg-slate-900 p-3 text-left shadow-sm transition-all hover:shadow-md ${
                        overdue
                          ? "border-rose-300 dark:border-rose-800/70"
                          : "border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-600"
                      }`}
                    >
                      <div className="mb-2 flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1">
                          {parsePlatforms(task.platform).map((pl) => (
                            <PlatformBadge key={pl} platform={pl} />
                          ))}
                        </div>
                        {overdue && (
                          <span className="shrink-0 inline-flex items-center gap-0.5 rounded-full bg-rose-50 dark:bg-rose-950/60 px-1.5 py-0.5 text-[10px] font-semibold text-rose-600 dark:text-rose-400">
                            <AlertCircle className="h-2.5 w-2.5" />
                            Overdue
                          </span>
                        )}
                      </div>

                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug line-clamp-2">
                        {task.title}
                      </p>

                      <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="truncate max-w-[130px] font-medium text-slate-600 dark:text-slate-300">
                          {task.assignee || "Unassigned"}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 ${
                            overdue
                              ? "bg-rose-50 dark:bg-rose-950/60 font-semibold text-rose-600 dark:text-rose-400"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                          }`}
                        >
                          <CalendarIcon className="h-3 w-3" />
                          Due: {formatShortDate(task.deadline)}
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
