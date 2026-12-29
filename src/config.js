// Paste your deployed Google Apps Script Web App "/exec" URL here.
// Leave empty ("") to run in automatic localStorage mode for local testing.
export const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzk6BxB12JJ6KRndB3BFDnfdVB-WUlLHrlBnsgSTjbMUjv_e7Cgu6JnttCGmN3Rhf3p/exec";

// Auto-refresh interval (in ms) when connected to Google Apps Script
export const AUTO_REFRESH_INTERVAL_MS = 30000;

// Default companies pre-seeded ONLY when the backend / storage has none
export const DEFAULT_COMPANIES = [
  { id: "comp-rgc", name: "RGC" },
  { id: "comp-propsarthi", name: "PropSarthi" },
  { id: "comp-vide-academy", name: "Vide Academy" },
];

// Default team members pre-seeded ONLY when the backend / storage has none
export const DEFAULT_TEAM_MEMBERS = [
  { id: "user-1", name: "Aarav", role: "Content Lead" },
  { id: "user-2", name: "Priya", role: "Copywriter" },
  { id: "user-3", name: "Rohan", role: "Video Editor" },
  { id: "user-4", name: "Sneha", role: "Designer" },
  { id: "user-5", name: "Vikram", role: "Strategist" },
  { id: "user-6", name: "Ananya", role: "Designer" },
  { id: "user-7", name: "Kabir", role: "Video Editor" },
  { id: "user-8", name: "Neha", role: "Social Manager" },
];

export const PLATFORMS = [
  {
    id: "Instagram",
    label: "Instagram",
    badge:
      "bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-950/50 dark:text-pink-300 dark:border-pink-800/60",
    dot: "bg-pink-500",
    ring: "ring-pink-500/30",
    text: "text-pink-600 dark:text-pink-400",
  },
  {
    id: "YouTube",
    label: "YouTube",
    badge:
      "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800/60",
    dot: "bg-red-500",
    ring: "ring-red-500/30",
    text: "text-red-600 dark:text-red-400",
  },
  {
    id: "LinkedIn",
    label: "LinkedIn",
    badge:
      "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800/60",
    dot: "bg-sky-500",
    ring: "ring-sky-500/30",
    text: "text-sky-600 dark:text-sky-400",
  },
  {
    id: "Facebook",
    label: "Facebook",
    badge:
      "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800/60",
    dot: "bg-indigo-500",
    ring: "ring-indigo-500/30",
    text: "text-indigo-600 dark:text-indigo-400",
  },
];

export const STATUSES = [
  {
    id: "Idea",
    label: "Idea",
    badge:
      "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
    columnHeader: "bg-slate-100/80 dark:bg-slate-800/60",
    dot: "bg-slate-400",
  },
  {
    id: "In Progress",
    label: "In Progress",
    badge:
      "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60",
    columnHeader: "bg-amber-50/80 dark:bg-amber-950/30",
    dot: "bg-amber-500",
  },
  {
    id: "Review",
    label: "Review",
    badge:
      "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/50 dark:text-violet-300 dark:border-violet-800/60",
    columnHeader: "bg-violet-50/80 dark:bg-violet-950/30",
    dot: "bg-violet-500",
  },
  {
    id: "Scheduled",
    label: "Scheduled",
    badge:
      "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800/60",
    columnHeader: "bg-blue-50/80 dark:bg-blue-950/30",
    dot: "bg-blue-500",
  },
  {
    id: "Published",
    label: "Published",
    badge:
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60",
    columnHeader: "bg-emerald-50/80 dark:bg-emerald-950/30",
    dot: "bg-emerald-500",
  },
];

export function getPlatformMeta(platformId) {
  return PLATFORMS.find((p) => p.id === platformId) || PLATFORMS[0];
}

export function getStatusMeta(statusId) {
  return STATUSES.find((s) => s.id === statusId) || STATUSES[0];
}

export function parsePlatforms(platformValue) {
  if (Array.isArray(platformValue)) {
    return platformValue.map((s) => String(s).trim()).filter(Boolean);
  }
  if (!platformValue || typeof platformValue !== "string") return [];
  return platformValue
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function formatPlatforms(platforms) {
  return parsePlatforms(platforms).join(", ");
}
