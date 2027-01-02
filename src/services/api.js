import { APPS_SCRIPT_URL, DEFAULT_COMPANIES, DEFAULT_TEAM_MEMBERS } from "../config";
import { addDaysISO, getTodayISO } from "../utils/date";

const STORAGE_KEYS = {
  companies: "rgc_cc_companies_v1",
  tasks: "rgc_cc_tasks_v1",
  users: "rgc_cc_users_v1",
  seeded: "rgc_cc_seeded_v1",
};

export function isLiveBackendConfigured() {
  return Boolean(APPS_SCRIPT_URL && APPS_SCRIPT_URL.trim().length > 0);
}

function generateId(prefix) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function buildSampleTasks() {
  const today = getTodayISO();
  return [
    {
      id: "task-seed-1",
      companyId: "comp-rgc",
      title: "Q1 Brand Launch Reel",
      platform: "Instagram",
      assignee: "Priya",
      status: "In Progress",
      deadline: addDaysISO(today, 2),
      notes: "Hook: 3 trends shaping 2027. Keep under 45 seconds.\nhttps://docs.google.com",
      updatedAt: new Date().toISOString(),
    },
    {
      id: "task-seed-2",
      companyId: "comp-rgc",
      title: "Founder Story Interview",
      platform: "YouTube",
      assignee: "Aarav",
      status: "Review",
      deadline: addDaysISO(today, -2),
      notes: "Thumbnail v2 pending final approval from leadership.",
      updatedAt: new Date().toISOString(),
    },
    {
      id: "task-seed-3",
      companyId: "comp-rgc",
      title: "Client Case Study Carousel",
      platform: "LinkedIn",
      assignee: "Rohan",
      status: "Scheduled",
      deadline: addDaysISO(today, 5),
      notes: "Highlight 2.4x conversion lift across campaigns.",
      updatedAt: new Date().toISOString(),
    },
    {
      id: "task-seed-4",
      companyId: "comp-rgc",
      title: "Year-End Recap Post",
      platform: "Facebook",
      assignee: "Sneha",
      status: "Published",
      deadline: addDaysISO(today, -5),
      notes: "Published with team photo collage.",
      updatedAt: new Date().toISOString(),
    },
    {
      id: "task-seed-5",
      companyId: "comp-propsarthi",
      title: "Top 5 Residential Hotspots",
      platform: "YouTube",
      assignee: "Vikram",
      status: "Idea",
      deadline: addDaysISO(today, 4),
      notes: "Include drone B-roll and price-per-sqft comparison chart.",
      updatedAt: new Date().toISOString(),
    },
    {
      id: "task-seed-6",
      companyId: "comp-propsarthi",
      title: "First-Time Buyer Checklist",
      platform: "Instagram",
      assignee: "Ananya",
      status: "In Progress",
      deadline: addDaysISO(today, 1),
      notes: "7-slide carousel covering RERA, loan pre-approval, and hidden costs.",
      updatedAt: new Date().toISOString(),
    },
    {
      id: "task-seed-7",
      companyId: "comp-vide-academy",
      title: "New Cohort Announcement",
      platform: "LinkedIn",
      assignee: "Kabir",
      status: "Scheduled",
      deadline: addDaysISO(today, 3),
      notes: "Include early-bird registration link in first comment.",
      updatedAt: new Date().toISOString(),
    },
    {
      id: "task-seed-8",
      companyId: "comp-vide-academy",
      title: "Student Placement Testimonial",
      platform: "Instagram",
      assignee: "Neha",
      status: "Published",
      deadline: addDaysISO(today, -1),
      notes: "Boosted for 3 days targeting final-year students.",
      updatedAt: new Date().toISOString(),
    },
  ];
}

function normalizeUsers(rawUsers) {
  if (!Array.isArray(rawUsers)) return [];
  return rawUsers
    .map((u, idx) => {
      if (typeof u === "string") {
        return { id: `user-str-${idx}`, name: u, role: "", email: "" };
      }
      if (u && typeof u === "object" && u.name) {
        return {
          id: u.id || `user-${idx}`,
          name: String(u.name),
          role: String(u.role || ""),
          email: String(u.email || ""),
        };
      }
      return null;
    })
    .filter(Boolean);
}

function readLocalStorage() {
  let companies = [];
  let tasks = [];
  let users = [];

  try {
    const rawCompanies = localStorage.getItem(STORAGE_KEYS.companies);
    const rawTasks = localStorage.getItem(STORAGE_KEYS.tasks);
    const rawUsers = localStorage.getItem(STORAGE_KEYS.users);
    companies = rawCompanies ? JSON.parse(rawCompanies) : [];
    tasks = rawTasks ? JSON.parse(rawTasks) : [];
    users = rawUsers ? normalizeUsers(JSON.parse(rawUsers)) : [];
  } catch {
    companies = [];
    tasks = [];
    users = [];
  }

  // Pre-seed default companies only if none exist yet
  if (!Array.isArray(companies) || companies.length === 0) {
    companies = DEFAULT_COMPANIES;
    localStorage.setItem(STORAGE_KEYS.companies, JSON.stringify(companies));

    if (!localStorage.getItem(STORAGE_KEYS.seeded)) {
      tasks = buildSampleTasks();
      localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(tasks));
      localStorage.setItem(STORAGE_KEYS.seeded, "true");
    }
  }

  // Pre-seed default team members only if none exist yet
  if (!Array.isArray(users) || users.length === 0) {
    users = DEFAULT_TEAM_MEMBERS;
    localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
  }

  return {
    companies,
    tasks: Array.isArray(tasks) ? tasks : [],
    users,
    specialDates: [],
  };
}

function writeLocalStorage({ companies, tasks, users }) {
  if (companies !== undefined) {
    localStorage.setItem(STORAGE_KEYS.companies, JSON.stringify(companies));
  }
  if (tasks !== undefined) {
    localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(tasks));
  }
  if (users !== undefined) {
    localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
  }
}

async function postToAppsScript(action, payload) {
  try {
    const response = await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: JSON.stringify({ action, payload }),
    });

    const text = await response.text();
    if (!response.ok) {
      console.error(`[RGC Sync] POST ${action} failed (${response.status}):`, text);
      throw new Error(`Sync failed (${response.status})`);
    }

    try {
      const parsed = JSON.parse(text);
      console.log(`[RGC Sync] POST ${action} ok:`, parsed);
      return parsed;
    } catch {
      console.log(`[RGC Sync] POST ${action} raw ok:`, text);
      return { ok: true };
    }
  } catch (err) {
    console.error(`[RGC Sync] POST ${action} error:`, err);
    throw err;
  }
}

export async function fetchAllData() {
  if (!isLiveBackendConfigured()) {
    return readLocalStorage();
  }

  const url = `${APPS_SCRIPT_URL}${APPS_SCRIPT_URL.includes("?") ? "&" : "?"}action=getAll`;
  try {
    const response = await fetch(url, { method: "GET", cache: "no-store" });
    const text = await response.text();
    if (!response.ok) {
      console.error(`[RGC Sync] GET getAll failed (${response.status}):`, text);
      throw new Error(`Sync failed (${response.status})`);
    }

    const data = JSON.parse(text);
    console.log("[RGC Sync] GET getAll ok:", data);

    let companies = Array.isArray(data.companies) ? data.companies : [];
    const tasks = Array.isArray(data.tasks)
      ? data.tasks.map((row) => {
          const cid = String(row.company_id || row.companyId || "").trim();
          return { ...row, company_id: cid, companyId: cid };
        })
      : [];
    // Use data.users directly from Google Sheets even when empty []
    const users = normalizeUsers(data.users);
    const specialDates = Array.isArray(data.specialDates) ? data.specialDates : [];

    // Pre-seed default companies ONLY if the backend has none
    if (companies.length === 0) {
      const seeded = [];
      for (const comp of DEFAULT_COMPANIES) {
        await postToAppsScript("addCompany", comp);
        seeded.push(comp);
      }
      companies = seeded;
    }

    return { companies, tasks, users, specialDates };
  } catch (err) {
    console.error("[RGC Sync] GET getAll error:", err);
    throw err;
  }
}

// ── Company CRUD ────────────────────────────────────────────────
export async function addCompany(name) {
  const company = {
    id: generateId("comp"),
    name: name.trim(),
  };

  if (!isLiveBackendConfigured()) {
    const state = readLocalStorage();
    writeLocalStorage({ companies: [...state.companies, company] });
    return company;
  }

  const res = await postToAppsScript("addCompany", company);
  return res.company || company;
}

export async function updateCompany(companyData) {
  const company = {
    ...companyData,
    name: companyData.name.trim(),
  };

  if (!isLiveBackendConfigured()) {
    const state = readLocalStorage();
    const updatedCompanies = state.companies.map((c) => (c.id === company.id ? company : c));
    writeLocalStorage({ companies: updatedCompanies });
    return company;
  }

  const res = await postToAppsScript("updateCompany", company);
  return res.company || company;
}

export async function deleteCompany(companyId) {
  if (!isLiveBackendConfigured()) {
    const state = readLocalStorage();
    const updatedCompanies = state.companies.filter((c) => c.id !== companyId);
    const updatedTasks = state.tasks.filter((t) => t.companyId !== companyId);
    writeLocalStorage({ companies: updatedCompanies, tasks: updatedTasks });
    return { ok: true, id: companyId };
  }

  return postToAppsScript("deleteCompany", { id: companyId });
}

// ── Team Member / User CRUD ─────────────────────────────────────
export async function addUser({ name, role = "", email = "" }) {
  const user = {
    id: generateId("user"),
    name: name.trim(),
    role: role.trim(),
    email: email.trim(),
  };

  if (!isLiveBackendConfigured()) {
    const state = readLocalStorage();
    writeLocalStorage({ users: [...state.users, user] });
    return { ...user, emailSent: false };
  }

  const res = await postToAppsScript("addUser", user);
  const resolvedId = res?.id || res?.user?.id || user.id;
  return {
    ...user,
    ...(res?.user || {}),
    id: resolvedId,
    emailSent: Boolean(res?.emailSent),
  };
}

export async function updateUser(userData, previousName) {
  const user = {
    id: userData.id,
    name: userData.name.trim(),
    role: (userData.role || "").trim(),
    email: (userData.email || "").trim(),
  };

  if (!isLiveBackendConfigured()) {
    const state = readLocalStorage();
    const updatedUsers = state.users.map((u) => (u.id === user.id ? user : u));
    let updatedTasks = state.tasks;
    if (previousName && previousName !== user.name) {
      updatedTasks = state.tasks.map((t) =>
        t.assignee === previousName ? { ...t, assignee: user.name } : t
      );
    }
    writeLocalStorage({ users: updatedUsers, tasks: updatedTasks });
    return user;
  }

  const payload = { id: user.id, name: user.name, role: user.role, email: user.email };
  console.log("updateUser payload:", payload);

  const res = await fetch(APPS_SCRIPT_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({
      action: "updateUser",
      payload,
    }),
  });

  const data = await res.json();
  console.log("updateUser response:", data);

  if (data && data.ok === false && data.error === "Not found") {
    console.warn("updateUser returned 'Not found' — creating row via addUser:", payload);
    return addUser({ name: user.name, role: user.role, email: user.email });
  }

  if (!data || !data.ok) {
    throw new Error(data?.error || `updateUser failed (${res.status})`);
  }

  return data.user || user;
}

export async function deleteUser(userId) {
  if (!isLiveBackendConfigured()) {
    const state = readLocalStorage();
    const updatedUsers = state.users.filter((u) => u.id !== userId);
    writeLocalStorage({ users: updatedUsers });
    return { ok: true, id: userId };
  }

  return postToAppsScript("deleteUser", { id: userId });
}

// ── Task CRUD ───────────────────────────────────────────────────
export async function createTask(taskData) {
  const nowIso = new Date().toISOString();
  const todayIST = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  const companyId = String(taskData.company_id || taskData.companyId || "").trim();
  const task = {
    ...taskData,
    id: generateId("task"),
    company_id: companyId,
    companyId,
    created_at: taskData.created_at || todayIST,
    updated_at: nowIso,
    updatedAt: nowIso,
  };

  if (!isLiveBackendConfigured()) {
    const state = readLocalStorage();
    writeLocalStorage({ tasks: [...state.tasks, task] });
    return task;
  }

  const res = await postToAppsScript("createTask", task);
  const resolvedId = res?.id || res?.task?.id || task.id;
  return { ...task, ...(res?.task || {}), id: resolvedId, company_id: companyId, companyId };
}

export async function updateTask(taskData) {
  const nowIso = new Date().toISOString();
  const companyId = String(taskData.company_id || taskData.companyId || "").trim();
  const task = {
    ...taskData,
    company_id: companyId,
    companyId,
    updated_at: nowIso,
    updatedAt: nowIso,
  };

  if (!isLiveBackendConfigured()) {
    const state = readLocalStorage();
    const updatedTasks = state.tasks.map((t) => (t.id === task.id ? task : t));
    writeLocalStorage({ tasks: updatedTasks });
    return task;
  }

  const res = await postToAppsScript("updateTask", task);
  return { ...(res.task || task), company_id: companyId, companyId };
}

export async function deleteTask(taskId) {
  if (!isLiveBackendConfigured()) {
    const state = readLocalStorage();
    const updatedTasks = state.tasks.filter((t) => t.id !== taskId);
    writeLocalStorage({ tasks: updatedTasks });
    return { ok: true, id: taskId };
  }

  return postToAppsScript("deleteTask", { id: taskId });
}
