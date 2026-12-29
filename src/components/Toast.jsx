import { CheckCircle2, AlertCircle, X } from "lucide-react";

export default function Toast({ toast, onDismiss }) {
  if (!toast) return null;
  const isError = toast.type === "error";

  return (
    <div className="fixed bottom-4 right-4 z-[60] max-w-sm">
      <div
        className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg backdrop-blur-md ${
          isError
            ? "border-rose-200 bg-rose-50/95 text-rose-800 dark:border-rose-800 dark:bg-rose-950/95 dark:text-rose-200"
            : "border-slate-200 bg-white/95 text-slate-800 dark:border-slate-700 dark:bg-slate-900/95 dark:text-slate-100"
        }`}
      >
        {isError ? (
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
        ) : (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
        )}
        <span className="flex-1">{toast.message}</span>
        <button
          type="button"
          onClick={onDismiss}
          className="rounded p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          aria-label="Dismiss notification"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
