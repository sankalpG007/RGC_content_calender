import { useState, useEffect, useMemo, useCallback } from "react";
import { Filter, Search, X } from "lucide-react";
import {
  AUTO_REFRESH_INTERVAL_MS,
  PLATFORMS,
  STATUSES,
  parsePlatforms,
} from "./config";
import {
  addCompany,
  updateCompany,
  deleteCompany,
  addUser,
  updateUser,
  deleteUser,
  createTask,
  deleteTask,
  fetchAllData,
  isLiveBackendConfigured,
  updateTask,
} from "./services/api";
import { isOverdue } from "./utils/date";
import Header from "./components/Header";
import SummaryBar from "./components/SummaryBar";
import CalendarView from "./components/CalendarView";
import BoardView from "./components/BoardView";
import ListView from "./components/ListView";
import TaskDrawer from "./components/TaskDrawer";
import AddCompanyModal from "./components/AddCompanyModal";
import ManageCompaniesModal from "./components/ManageCompaniesModal";
import ManageTeamModal from "./components/ManageTeamModal";
import SpecialDateModal from "./components/SpecialDateModal";
import Toast from "./components/Toast";

const THEME_KEY = "rgc_cc_theme_v1";
const ACTIVE_COMPANY_KEY = "rgc_cc_active_company_v1";

export default function App() {
  const isLive = isLiveBackendConfigured();

  // Theme
  const [darkMode, setDarkMode] = useState(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved) return saved === "dark";
      return window.matchMedia?.("(prefers-color-scheme: dark)").matches || false;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add("dark");
    else root.classList.remove("dark");
    localStorage.setItem(THEME_KEY, darkMode ? "dark" : "light");
  }, [darkMode]);

  // Core data
  const [companies, setCompanies] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [specialDates, setSpecialDates] = useState([]);
  const [selectedSpecialDate, setSelectedSpecialDate] = useState(null);
  const [users, setUsers] = useState([]);
  const [activeCompanyId, setActiveCompanyId] = useState(() => {
    try {
      return localStorage.getItem(ACTIVE_COMPANY_KEY) || "";
    } catch {
      return "";
    }
  });
  const [loading, setLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);

  // Views & calendar month state
  const now = new Date();
  const [viewMode, setViewMode] = useState("calendar");
  const [calYear, setCalYear] = useState(now.getFullYear());
  const [calMonth, setCalMonth] = useState(now.getMonth());

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [platformFilter, setPlatformFilter] = useState("all");
  const [assigneeFilter, setAssigneeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  // Modals / Drawers
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [drawerDefaultDeadline, setDrawerDefaultDeadline] = useState("");
  const [companyModalOpen, setCompanyModalOpen] = useState(false);
  const [manageCompaniesOpen, setManageCompaniesOpen] = useState(false);
  const [manageTeamOpen, setManageTeamOpen] = useState(false);

  // Toast
  const [toast, setToast] = useState(null);
  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  }, []);

  // Load / Sync
  const loadData = useCallback(
    async ({ silent = false } = {}) => {
      if (silent) setIsSyncing(true);
      else setLoading(true);
      try {
        const data = await fetchAllData();
        setCompanies(data.companies);
        setTasks((prev) => {
          if (!silent) return data.tasks;
          // Merge cleanly so a newly created task isn't wiped out before Sheet returns it
          const remoteIds = new Set(data.tasks.map((t) => String(t.id)));
          const localOnlyRecent = prev.filter((t) => {
            if (remoteIds.has(String(t.id))) return false;
            const ts = new Date(t.created_at || t.updated_at || t.updatedAt || 0).getTime();
            return Date.now() - ts < 60000;
          });
          return [...data.tasks, ...localOnlyRecent];
        });
        setUsers(data.users || []);
        setSpecialDates(Array.isArray(data.specialDates) ? data.specialDates : []);
        setLastSyncedAt(new Date());

        setActiveCompanyId((prev) => {
          if (prev && data.companies.some((c) => c.id === prev)) return prev;
          return data.companies[0]?.id || "";
        });
        if (silent) showToast("Synced latest updates");
      } catch (err) {
        if (silent) {
          console.warn("[RGC Sync] Transient background refresh error ignored:", err?.message || err);
        } else {
          showToast(err?.message || "Sync failed", "error");
        }
      } finally {
        setLoading(false);
        setIsSyncing(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Persist active company
  useEffect(() => {
    if (activeCompanyId) {
      localStorage.setItem(ACTIVE_COMPANY_KEY, activeCompanyId);
    }
  }, [activeCompanyId]);

  // Auto-refresh polling when connected to Google Apps Script
  useEffect(() => {
    if (!isLive) return;
    const timer = setInterval(() => {
      loadData({ silent: true });
    }, AUTO_REFRESH_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [isLive, loadData]);

  const activeCompany = useMemo(
    () => companies.find((c) => c.id === activeCompanyId) || companies[0] || { id: "", name: "" },
    [companies, activeCompanyId]
  );

  // Tasks isolated to the active company (string-safe comparison for Google Sheets)
  const companyTasks = useMemo(
    () =>
      tasks.filter(
        (t) =>
          String(t.companyId ?? t.company_id ?? "").trim() ===
          String(activeCompanyId).trim()
      ),
    [tasks, activeCompanyId]
  );

  // Task count map per company for ManageCompaniesModal
  const taskCountByCompany = useMemo(() => {
    const map = {};
    for (const t of tasks) {
      map[t.companyId] = (map[t.companyId] || 0) + 1;
    }
    return map;
  }, [tasks]);

  // Strictly build assignee dropdown list from the active managed users state
  const teamMemberNames = useMemo(
    () => users.map((u) => u.name),
    [users]
  );

  // Summary stats for active company
  const stats = useMemo(() => {
    let overdue = 0;
    let inProgress = 0;
    let published = 0;
    for (const t of companyTasks) {
      if (isOverdue(t.deadline, t.status)) overdue++;
      if (t.status === "In Progress") inProgress++;
      if (t.status === "Published") published++;
    }
    return {
      total: companyTasks.length,
      overdue,
      inProgress,
      published,
    };
  }, [companyTasks]);

  // Filtered tasks
  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return companyTasks
      .filter((t) => {
        if (
          platformFilter &&
          platformFilter.toLowerCase() !== "all" &&
          !parsePlatforms(t.platform).includes(platformFilter)
        ) {
          return false;
        }
        if (
          assigneeFilter &&
          assigneeFilter.toLowerCase() !== "all" &&
          String(t.assignee || "").trim().toLowerCase() !==
            String(assigneeFilter).trim().toLowerCase()
        ) {
          return false;
        }
        if (statusFilter === "overdue") {
          if (!isOverdue(t.deadline, t.status)) return false;
        } else if (statusFilter !== "all" && t.status !== statusFilter) {
          return false;
        }
        if (
          q &&
          !t.title?.toLowerCase().includes(q) &&
          !t.notes?.toLowerCase().includes(q) &&
          !t.assignee?.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => (a.deadline || "").localeCompare(b.deadline || ""));
  }, [companyTasks, platformFilter, assigneeFilter, statusFilter, searchQuery]);

  const companySpecialDates = useMemo(() => {
    const activeCid = String(activeCompanyId || "").trim();
    if (!activeCid) return [];
    return specialDates.filter(
      (d) => String(d.company_id || d.companyId || "").trim() === activeCid
    );
  }, [specialDates, activeCompanyId]);

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    platformFilter !== "all" ||
    assigneeFilter !== "all" ||
    statusFilter !== "all";

  const clearFilters = () => {
    setSearchQuery("");
    setPlatformFilter("all");
    setAssigneeFilter("all");
    setStatusFilter("all");
  };

  // Company handlers
  const handleAddCompany = async (name) => {
    const created = await addCompany(name);
    setCompanies((prev) => [...prev, created]);
    setActiveCompanyId(created.id);
    setLastSyncedAt(new Date());
    showToast(`Added "${created.name}"`);
  };

  const handleRenameCompany = async (companyData) => {
    const updated = await updateCompany(companyData);
    setCompanies((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    setLastSyncedAt(new Date());
    showToast(`Renamed to "${updated.name}"`);
  };

  const handleDeleteCompany = async (companyId) => {
    const target = companies.find((c) => c.id === companyId);
    await deleteCompany(companyId);
    const remaining = companies.filter((c) => c.id !== companyId);
    setCompanies(remaining);
    setTasks((prev) => prev.filter((t) => t.companyId !== companyId));
    if (activeCompanyId === companyId) {
      setActiveCompanyId(remaining[0]?.id || "");
    }
    setLastSyncedAt(new Date());
    showToast(`Deleted "${target?.name || "company"}"`);
  };

  // Team / User handlers
  const handleAddUser = async (userData) => {
    const created = await addUser(userData);
    setUsers((prev) => [...prev, created]);
    setLastSyncedAt(new Date());
    showToast(
      created.emailSent
        ? "Member added & welcome email sent!"
        : `Added "${created.name}" to team`
    );
  };

  const handleUpdateUser = async (userData, previousName) => {
    const updated = await updateUser(userData, previousName);
    setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
    if (previousName && previousName !== updated.name) {
      setTasks((prev) =>
        prev.map((t) => (t.assignee === previousName ? { ...t, assignee: updated.name } : t))
      );
      if (assigneeFilter === previousName) {
        setAssigneeFilter(updated.name);
      }
    }
    setLastSyncedAt(new Date());
    showToast(`Updated "${updated.name}"`);
  };

  const handleDeleteUser = async (userId) => {
    const target = users.find((u) => u.id === userId);
    await deleteUser(userId);
    setUsers((prev) => prev.filter((u) => u.id !== userId));
    if (target && assigneeFilter === target.name) {
      setAssigneeFilter("all");
    }
    setLastSyncedAt(new Date());
    showToast(`Removed "${target?.name || "member"}"`);
  };

  // Task handlers
  const handleOpenNewTask = (deadline = "", status = "Idea") => {
    setEditingTask(status !== "Idea" ? { status, deadline } : null);
    setDrawerDefaultDeadline(deadline);
    setDrawerOpen(true);
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setDrawerDefaultDeadline("");
    setDrawerOpen(true);
  };

  const handleSaveTask = async (taskData) => {
    if (taskData.id) {
      const updated = await updateTask({ ...taskData, companyId: activeCompanyId });
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      showToast("Task updated");
    } else {
      const created = await createTask({ ...taskData, companyId: activeCompanyId });
      setTasks((prev) => [...prev, created]);
      showToast("Task created");
    }
    setLastSyncedAt(new Date());
  };

  const handleDeleteTask = async (taskId) => {
    await deleteTask(taskId);
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    setLastSyncedAt(new Date());
    showToast("Task deleted");
  };

  const handlePrevMonth = () => {
    if (calMonth === 0) {
      setCalMonth(11);
      setCalYear((y) => y - 1);
    } else {
      setCalMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (calMonth === 11) {
      setCalMonth(0);
      setCalYear((y) => y + 1);
    } else {
      setCalMonth((m) => m + 1);
    }
  };

  const handleToday = () => {
    const t = new Date();
    setCalYear(t.getFullYear());
    setCalMonth(t.getMonth());
  };

  const handleQuickSummaryFilter = (filterId) => {
    setStatusFilter((prev) => (prev === filterId ? "all" : filterId));
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Header
        companies={companies}
        activeCompanyId={activeCompanyId}
        onSelectCompany={setActiveCompanyId}
        onOpenAddCompany={() => setCompanyModalOpen(true)}
        onOpenManageCompanies={() => setManageCompaniesOpen(true)}
        onOpenManageTeam={() => setManageTeamOpen(true)}
        viewMode={viewMode}
        onChangeView={setViewMode}
        onOpenNewTask={() => handleOpenNewTask()}
        onSync={() => loadData({ silent: true })}
        isSyncing={isSyncing}
        lastSyncedAt={lastSyncedAt}
        isLiveBackend={isLive}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
      />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-5">
        {loading ? (
          <div className="flex h-64 items-center justify-center rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <div className="flex items-center gap-2.5 text-sm text-slate-500 dark:text-slate-400">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
              Loading workspace...
            </div>
          </div>
        ) : (
          <>
            {/* Summary KPI Bar */}
            <SummaryBar
              stats={stats}
              activeStatusFilter={statusFilter}
              onQuickFilter={handleQuickSummaryFilter}
            />

            {/* Filter Toolbar */}
            <div className="flex flex-col md:flex-row md:items-center gap-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 shadow-sm">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search title, assignee, notes..."
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-8 pr-3 py-1.5 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="hidden lg:inline-flex items-center gap-1 text-xs font-medium text-slate-400">
                  <Filter className="h-3.5 w-3.5" />
                </span>

                <select
                  aria-label="Filter by platform"
                  value={platformFilter}
                  onChange={(e) => setPlatformFilter(e.target.value)}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                >
                  <option value="all">All Platforms</option>
                  {PLATFORMS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Filter by assignee"
                  value={assigneeFilter}
                  onChange={(e) => setAssigneeFilter(e.target.value)}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                >
                  <option value="all">All Assignees</option>
                  {teamMemberNames.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Filter by status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                >
                  <option value="all">All Statuses</option>
                  <option value="overdue">Overdue Only</option>
                  {STATUSES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition-colors"
                  >
                    <X className="h-3.5 w-3.5" />
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* Active View */}
            {viewMode === "calendar" && (
              <CalendarView
                year={calYear}
                month={calMonth}
                onPrevMonth={handlePrevMonth}
                onNextMonth={handleNextMonth}
                onToday={handleToday}
                tasks={filteredTasks}
                specialDates={companySpecialDates}
                activeCompanyId={activeCompanyId}
                totalTasks={tasks.length}
                onEditTask={handleEditTask}
                onSelectSpecialDate={setSelectedSpecialDate}
                onAddTaskOnDate={(dateISO) => handleOpenNewTask(dateISO)}
              />
            )}

            {viewMode === "board" && (
              <BoardView
                tasks={filteredTasks}
                specialDates={companySpecialDates}
                activeCompanyId={activeCompanyId}
                totalTasks={tasks.length}
                onEditTask={handleEditTask}
                onAddTaskWithStatus={(status) => handleOpenNewTask("", status)}
              />
            )}

            {viewMode === "list" && (
              <ListView
                tasks={filteredTasks}
                specialDates={companySpecialDates}
                activeCompanyId={activeCompanyId}
                totalTasks={tasks.length}
                onEditTask={handleEditTask}
                onDeleteTask={handleDeleteTask}
              />
            )}
          </>
        )}
      </main>

      {/* Slide-over Task Drawer */}
      <TaskDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        task={editingTask}
        defaultDeadline={drawerDefaultDeadline}
        activeCompanyName={activeCompany.name}
        teamMembers={teamMemberNames}
        onSave={handleSaveTask}
        onDelete={handleDeleteTask}
      />

      {/* Add Company Modal */}
      <AddCompanyModal
        isOpen={companyModalOpen}
        onClose={() => setCompanyModalOpen(false)}
        onAdd={handleAddCompany}
        existingNames={companies.map((c) => c.name)}
      />

      {/* Manage Companies Modal (Rename / Delete) */}
      <ManageCompaniesModal
        isOpen={manageCompaniesOpen}
        onClose={() => setManageCompaniesOpen(false)}
        companies={companies}
        taskCountByCompany={taskCountByCompany}
        onRenameCompany={handleRenameCompany}
        onDeleteCompany={handleDeleteCompany}
      />

      {/* Manage Team Members Modal (Create / Edit / Delete) */}
      <ManageTeamModal
        isOpen={manageTeamOpen}
        onClose={() => setManageTeamOpen(false)}
        users={users}
        onAddUser={handleAddUser}
        onUpdateUser={handleUpdateUser}
        onDeleteUser={handleDeleteUser}
      />

      {/* Read-Only Special Date Info Modal */}
      <SpecialDateModal
        specialDate={selectedSpecialDate}
        onClose={() => setSelectedSpecialDate(null)}
      />

      {/* Subtle Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 py-4 text-center">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Built by <span className="font-medium text-slate-700 dark:text-slate-300">Sankalp</span>
        </p>
      </footer>

      {/* Toast Feedback */}
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
