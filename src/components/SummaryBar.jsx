import { Layers, AlertCircle, Clock, CheckCircle2 } from "lucide-react";

export default function SummaryBar({ stats, activeStatusFilter, onQuickFilter }) {
  const cards = [
    {
      id: "all",
      label: "Total",
      value: stats.total,
      icon: Layers,
      iconWrap: "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400",
      valueClass: "text-slate-900 dark:text-white",
      ring: "ring-indigo-500/40",
    },
    {
      id: "overdue",
      label: "Overdue",
      value: stats.overdue,
      icon: AlertCircle,
      iconWrap:
        stats.overdue > 0
          ? "bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400"
          : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400",
      valueClass:
        stats.overdue > 0
          ? "text-rose-600 dark:text-rose-400"
          : "text-slate-900 dark:text-white",
      ring: "ring-rose-500/40",
    },
    {
      id: "In Progress",
      label: "In Progress",
      value: stats.inProgress,
      icon: Clock,
      iconWrap: "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400",
      valueClass: "text-slate-900 dark:text-white",
      ring: "ring-amber-500/40",
    },
    {
      id: "Published",
      label: "Published",
      value: stats.published,
      icon: CheckCircle2,
      iconWrap: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400",
      valueClass: "text-slate-900 dark:text-white",
      ring: "ring-emerald-500/40",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        const isActive = activeStatusFilter === card.id;
        return (
          <button
            key={card.id}
            type="button"
            onClick={() => onQuickFilter?.(card.id)}
            className={`group flex items-center justify-between rounded-xl border bg-white dark:bg-slate-900 px-4 py-3.5 text-left transition-all hover:shadow-sm ${
              isActive
                ? `border-transparent ring-2 ${card.ring}`
                : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
            }`}
          >
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {card.label}
              </p>
              <p className={`mt-1 text-2xl font-bold tracking-tight ${card.valueClass}`}>
                {card.value}
              </p>
            </div>
            <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${card.iconWrap}`}>
              <Icon className="h-5 w-5" />
            </div>
          </button>
        );
      })}
    </div>
  );
}
