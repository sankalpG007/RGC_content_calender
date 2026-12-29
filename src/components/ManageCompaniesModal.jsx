import { useState, useEffect } from "react";
import { Building2, X, Pencil, Trash2, Check, AlertTriangle } from "lucide-react";

export default function ManageCompaniesModal({
  isOpen,
  onClose,
  companies,
  taskCountByCompany = {},
  onRenameCompany,
  onDeleteCompany,
}) {
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setEditingId(null);
      setEditName("");
      setConfirmDeleteId(null);
      setError("");
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const startEdit = (company) => {
    setConfirmDeleteId(null);
    setError("");
    setEditingId(company.id);
    setEditName(company.name);
  };

  const handleRename = async (company) => {
    const trimmed = editName.trim();
    if (!trimmed) {
      setError("Company name cannot be empty.");
      return;
    }
    if (
      companies.some(
        (c) => c.id !== company.id && c.name.toLowerCase() === trimmed.toLowerCase()
      )
    ) {
      setError("Another company already uses that name.");
      return;
    }

    setBusyId(company.id);
    setError("");
    try {
      await onRenameCompany({ ...company, name: trimmed });
      setEditingId(null);
      setEditName("");
    } catch (err) {
      setError(err?.message || "Failed to rename company.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (companyId) => {
    if (companies.length <= 1) {
      setError("At least one company must remain.");
      setConfirmDeleteId(null);
      return;
    }
    setBusyId(companyId);
    setError("");
    try {
      await onDeleteCompany(companyId);
      setConfirmDeleteId(null);
    } catch (err) {
      setError(err?.message || "Failed to delete company.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Manage Companies
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Rename or remove companies and their associated tasks.
              </p>
            </div>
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

        <div className="max-h-[60vh] overflow-y-auto px-6 py-4 space-y-2">
          {error && (
            <div className="mb-3 rounded-lg border border-rose-200 dark:border-rose-800/60 bg-rose-50 dark:bg-rose-950/40 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          {companies.map((company) => {
            const count = taskCountByCompany[company.id] || 0;
            const isEditing = editingId === company.id;
            const isConfirming = confirmDeleteId === company.id;
            const isBusy = busyId === company.id;

            return (
              <div
                key={company.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 px-3.5 py-2.5 transition-colors"
              >
                <div className="flex items-center justify-between gap-3">
                  {isEditing ? (
                    <div className="flex flex-1 items-center gap-2">
                      <input
                        type="text"
                        autoFocus
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleRename(company);
                          if (e.key === "Escape") setEditingId(null);
                        }}
                        className="flex-1 rounded-lg border border-indigo-400 dark:border-indigo-600 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleRename(company)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60 transition-colors"
                        aria-label="Save company name"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800"
                        aria-label="Cancel rename"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {company.name}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {count} {count === 1 ? "task" : "tasks"}
                        </p>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEdit(company)}
                          title="Rename company"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-indigo-600 dark:hover:bg-slate-800 dark:hover:text-indigo-400 transition-colors"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          disabled={companies.length <= 1}
                          onClick={() => {
                            setEditingId(null);
                            setConfirmDeleteId(isConfirming ? null : company.id);
                          }}
                          title={
                            companies.length <= 1
                              ? "Cannot delete the last company"
                              : "Delete company"
                          }
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </>
                  )}
                </div>

                {isConfirming && (
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-200 dark:border-rose-800/60 bg-rose-50/90 dark:bg-rose-950/40 px-3 py-2">
                    <span className="inline-flex items-center gap-1.5 text-xs text-rose-700 dark:text-rose-300">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                      Removes <strong>{company.name}</strong> and its {count} tasks.
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleDelete(company.id)}
                        className="rounded-md bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60 transition-colors"
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded-md px-2 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-800"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex justify-end border-t border-slate-200 dark:border-slate-800 px-6 py-3.5 bg-slate-50/60 dark:bg-slate-900/60">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-1.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
