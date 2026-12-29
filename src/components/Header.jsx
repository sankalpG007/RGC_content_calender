import { useState, useEffect } from "react";
import {
  Building2,
  Plus,
  Settings,
  Users,
  Calendar as CalendarIcon,
  LayoutGrid,
  List,
  RefreshCw,
  Sun,
  Moon,
  ChevronDown,
  Wifi,
  HardDrive,
} from "lucide-react";

function formatLiveClock(date) {
  const datePart = date.toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const timePart = date.toLocaleTimeString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
  return `${datePart} • ${timePart.toUpperCase()}`;
}

export default function Header({
  companies,
  activeCompanyId,
  onSelectCompany,
  onOpenAddCompany,
  onOpenManageCompanies,
  onOpenManageTeam,
  viewMode,
  onChangeView,
  onOpenNewTask,
  onSync,
  isSyncing,
  lastSyncedAt,
  isLiveBackend,
  darkMode,
  onToggleDarkMode,
}) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const formattedSync = lastSyncedAt
    ? lastSyncedAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : "—";

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 py-3">
          {/* Left: Brand + Grouped Multi-Company Controls */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/25">
              <CalendarIcon className="h-5 w-5" />
            </div>

            <div className="hidden sm:block shrink-0">
              <h1 className="text-sm font-bold leading-tight tracking-tight text-slate-900 dark:text-white">
                RGC Content Calendar
              </h1>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                {isLiveBackend ? (
                  <>
                    <Wifi className="h-3 w-3 text-emerald-500" />
                    <span>Synced · {formattedSync}</span>
                  </>
                ) : (
                  <>
                    <HardDrive className="h-3 w-3 text-amber-500" />
                    <span>Local mode · {formattedSync}</span>
                  </>
                )}
                <span className="hidden xl:inline text-slate-300 dark:text-slate-700">|</span>
                <span className="hidden xl:inline font-medium tabular-nums text-slate-600 dark:text-slate-300">
                  {formatLiveClock(now)}
                </span>
              </div>
            </div>

            <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block" />

            {/* Grouped Company Switcher + Add + Manage */}
            <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 divide-x divide-slate-200 dark:divide-slate-700 shadow-sm">
              <div className="relative">
                <Building2 className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <select
                  aria-label="Select company"
                  value={activeCompanyId}
                  onChange={(e) => onSelectCompany(e.target.value)}
                  className="appearance-none rounded-l-lg bg-transparent pl-8 pr-7 py-1.5 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500/30 cursor-pointer max-w-[140px] sm:max-w-[190px] truncate"
                >
                  {companies.map((c) => (
                    <option key={c.id} value={c.id} className="bg-white dark:bg-slate-900">
                      {c.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              </div>

              <button
                type="button"
                onClick={onOpenAddCompany}
                title="Add new company"
                aria-label="Add new company"
                className="inline-flex h-[34px] w-[34px] items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
              >
                <Plus className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onOpenManageCompanies}
                title="Manage companies (rename / delete)"
                aria-label="Manage companies"
                className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-r-lg text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
              >
                <Settings className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Right: View Switcher + Team + Sync + Theme + New Task */}
          <div className="flex items-center gap-2 ml-auto">
            {/* View toggle */}
            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100/80 dark:bg-slate-800/80 p-0.5">
              {[
                { id: "calendar", label: "Calendar", icon: CalendarIcon },
                { id: "board", label: "Board", icon: LayoutGrid },
                { id: "list", label: "List", icon: List },
              ].map((v) => {
                const Icon = v.icon;
                const active = viewMode === v.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => onChangeView(v.id)}
                    title={v.label}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
                      active
                        ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span className="hidden lg:inline">{v.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Team button */}
            <button
              type="button"
              onClick={onOpenManageTeam}
              title="Manage team members"
              aria-label="Manage team members"
              className="inline-flex h-[34px] items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 hover:border-slate-300 dark:hover:border-slate-600 transition-colors"
            >
              <Users className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
              <span className="hidden md:inline">Team</span>
            </button>

            {/* Refresh / Sync */}
            <button
              type="button"
              onClick={onSync}
              disabled={isSyncing}
              title={isLiveBackend ? "Sync with Google Sheets" : "Refresh local data"}
              aria-label="Refresh and sync"
              className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-60 transition-colors"
            >
              <RefreshCw className={`h-4 w-4 ${isSyncing ? "animate-spin text-indigo-500" : ""}`} />
            </button>

            {/* Dark / Light Mode */}
            <button
              type="button"
              onClick={onToggleDarkMode}
              title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              aria-label="Toggle dark mode"
              className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
            >
              {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Primary CTA */}
            <button
              type="button"
              onClick={() => onOpenNewTask()}
              className="inline-flex h-[34px] items-center gap-1.5 rounded-lg bg-indigo-600 px-3 text-xs sm:text-sm font-semibold text-white hover:bg-indigo-700 transition-colors shadow-sm"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">New Task</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
