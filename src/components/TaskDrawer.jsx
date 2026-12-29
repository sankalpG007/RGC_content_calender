import { useState, useEffect } from "react";
import { X, Trash2, ExternalLink, AlertTriangle, Calendar, User, FileText, Check } from "lucide-react";
import { PLATFORMS, STATUSES, parsePlatforms, formatPlatforms } from "../config";
import { getTodayISO, isOverdue, extractFirstUrl } from "../utils/date";
import { PlatformIcon } from "./PlatformBadge";

export default function TaskDrawer({
  isOpen,
  onClose,
  task,
  defaultDeadline,
  activeCompanyName,
  teamMembers = [],
  onSave,
  onDelete,
}) {
  const isEditing = Boolean(task && task.id);
  const memberNames = teamMembers.map((m) => (typeof m === "string" ? m : m.name));

  const [form, setForm] = useState({
    title: "",
    platforms: ["Instagram"],
    assignee: "",
    status: "Idea",
    deadline: getTodayISO(),
    notes: "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setError("");
      setConfirmDelete(false);
      if (task) {
        const parsed = parsePlatforms(task.platform);
        setForm({
          title: task.title || "",
          platforms: parsed.length > 0 ? parsed : ["Instagram"],
          assignee: task.assignee || "",
          status: task.status || "Idea",
          deadline: task.deadline || getTodayISO(),
          notes: task.notes || "",
        });
      } else {
        setForm({
          title: "",
          platforms: ["Instagram"],
          assignee: memberNames[0] || "",
          status: "Idea",
          deadline: defaultDeadline || getTodayISO(),
          notes: "",
        });
      }
    }
  }, [isOpen, task, defaultDeadline]);

  if (!isOpen) return null;

  const taskOverdue = isOverdue(form.deadline, form.status);
  const scriptUrl = extractFirstUrl(form.notes);

  const togglePlatform = (platformId) => {
    setForm((f) => {
      const exists = f.platforms.includes(platformId);
      if (exists) {
        if (f.platforms.length <= 1) {
          setError("Select at least one platform.");
          return f;
        }
        setError("");
        return { ...f, platforms: f.platforms.filter((id) => id !== platformId) };
      }
      setError("");
      return { ...f, platforms: [...f.platforms, platformId] };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError("Task title is required.");
      return;
    }
    if (form.platforms.length === 0) {
      setError("Please select at least one platform.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      await onSave({
        ...(task || {}),
        created_at: task?.created_at || task?.createdAt || defaultDeadline || getTodayISO(),
        title: form.title.trim(),
        platform: formatPlatforms(form.platforms),
        assignee: form.assignee.trim() || "Unassigned",
        status: form.status,
        deadline: form.deadline,
        notes: form.notes.trim(),
      });
      onClose();
    } catch (err) {
      setError(err?.message || "Failed to save task.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!isEditing) return;
    setSaving(true);
    try {
      await onDelete(task.id);
      onClose();
    } catch (err) {
      setError(err?.message || "Failed to delete task.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative flex h-full w-full max-w-lg flex-col bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-5 py-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              {activeCompanyName}
            </p>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              {isEditing ? "Edit Content Task" : "New Content Task"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800 transition-colors"
            aria-label="Close drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
            {error && (
              <div className="rounded-lg border border-rose-200 dark:border-rose-800/60 bg-rose-50 dark:bg-rose-950/40 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
                {error}
              </div>
            )}

            {/* Title */}
            <div>
              <label
                htmlFor="task-title"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Title
              </label>
              <input
                id="task-title"
                type="text"
                autoFocus
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="e.g. Launch teaser reel for Q1 campaign"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            {/* Platform multi-select pills */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Platforms
                </label>
                <span className="text-[11px] text-slate-400">
                  {form.platforms.length} selected
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {PLATFORMS.map((p) => {
                  const selected = form.platforms.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => togglePlatform(p.id)}
                      className={`flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-medium transition-all ${
                        selected
                          ? `${p.badge} ring-2 ${p.ring}`
                          : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                      }`}
                    >
                      <PlatformIcon platform={p.id} className="w-3.5 h-3.5" />
                      <span>{p.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Status & Deadline */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="task-status"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Status
                </label>
                <select
                  id="task-status"
                  value={form.status}
                  onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                >
                  {STATUSES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="task-deadline"
                  className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    Deadline
                  </span>
                  {taskOverdue && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                      <AlertTriangle className="w-3 h-3" />
                      Overdue
                    </span>
                  )}
                </label>
                <input
                  id="task-deadline"
                  type="date"
                  value={form.deadline}
                  onChange={(e) => setForm((f) => ({ ...f, deadline: e.target.value }))}
                  className={`w-full cursor-pointer rounded-lg border bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 [color-scheme:light] dark:[color-scheme:dark] focus:outline-none focus:ring-2 ${
                    taskOverdue
                      ? "border-rose-400 dark:border-rose-700 focus:border-rose-500 focus:ring-rose-500/20"
                      : "border-slate-300 dark:border-slate-700 focus:border-indigo-500 focus:ring-indigo-500/20"
                  }`}
                />
              </div>
            </div>

            {/* Assignee (editable input + datalist + quick chips) */}
            <div>
              <label
                htmlFor="task-assignee"
                className="flex items-center gap-1 text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                <User className="w-3.5 h-3.5 text-slate-400" />
                Assignee
              </label>
              <input
                id="task-assignee"
                type="text"
                list="team-members-list"
                value={form.assignee}
                onChange={(e) => setForm((f) => ({ ...f, assignee: e.target.value }))}
                placeholder="Type or select a team member..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              <datalist id="team-members-list">
                {memberNames.map((member) => (
                  <option key={member} value={member} />
                ))}
              </datalist>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {memberNames.map((member) => {
                  const active = form.assignee === member;
                  return (
                    <button
                      key={member}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, assignee: member }))}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors border ${
                        active
                          ? "bg-indigo-600 text-white border-indigo-600"
                          : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-300"
                      }`}
                    >
                      {member}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Notes / Script Link */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="task-notes"
                  className="flex items-center gap-1 text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  <FileText className="w-3.5 h-3.5 text-slate-400" />
                  Notes / Script Link
                </label>
                {scriptUrl && (
                  <a
                    href={scriptUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    Open link
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
              <textarea
                id="task-notes"
                rows={5}
                value={form.notes}
                onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                placeholder="Paste Google Doc / Drive script link, hook ideas, caption drafts, or feedback notes..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 resize-y"
              />
            </div>
          </div>

          {/* Drawer Footer */}
          <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/80 px-5 py-3.5">
            {isEditing ? (
              confirmDelete ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleDelete}
                    className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60 transition-colors"
                  >
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="rounded-lg px-2 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              )
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60 transition-colors shadow-sm"
              >
                <Check className="h-4 w-4" />
                {saving ? "Saving..." : isEditing ? "Save Changes" : "Create Task"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
