import { AlertCircle, Calendar as CalendarIcon, ExternalLink, Pencil, Trash2 } from "lucide-react";
import { getStatusMeta, parsePlatforms } from "../config";
import { extractFirstUrl, formatShortDate, isOverdue } from "../utils/date";
import PlatformBadge from "./PlatformBadge";

export default function ListView({ tasks, onEditTask, onDeleteTask }) {
  if (tasks.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-10 text-center">
        <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
          No content tasks match your filters.
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Try clearing a filter or create a new task.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <th className="px-4 py-3">Task</th>
              <th className="px-4 py-3">Platform</th>
              <th className="px-4 py-3">Assignee</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Deadline</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {tasks.map((task) => {
              const statusMeta = getStatusMeta(task.status);
              const overdue = isOverdue(task.deadline, task.status);
              const scriptUrl = extractFirstUrl(task.notes);
              return (
                <tr
                  key={task.id}
                  onClick={() => onEditTask(task)}
                  className="cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {task.title}
                      </span>
                      {scriptUrl && (
                        <a
                          href={scriptUrl}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          title="Open script link"
                          className="text-indigo-500 hover:text-indigo-700 dark:hover:text-indigo-300"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-1">
                      {parsePlatforms(task.platform).map((pl) => (
                        <PlatformBadge key={pl} platform={pl} />
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-slate-700 dark:text-slate-300">
                    {task.assignee || "Unassigned"}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusMeta.badge}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dot}`} />
                      {statusMeta.label}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-medium ${
                        overdue
                          ? "text-rose-600 dark:text-rose-400"
                          : "text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      {overdue ? (
                        <AlertCircle className="h-3.5 w-3.5" />
                      ) : (
                        <CalendarIcon className="h-3.5 w-3.5 text-slate-400" />
                      )}
                      {formatShortDate(task.deadline)}
                      {overdue && <span className="ml-0.5 font-semibold">(Overdue)</span>}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-right">
                    <div
                      className="inline-flex items-center gap-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => onEditTask(task)}
                        aria-label={`Edit ${task.title}`}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800 dark:hover:text-indigo-400 transition-colors"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteTask(task.id)}
                        aria-label={`Delete ${task.title}`}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
