import type { Project } from "./types";

const STORAGE_KEY = "sitemagic.projects.v1";

export function getLocalProjects(): Project[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is Project =>
      !!item && typeof item === "object" &&
      typeof item.id === "string" &&
      typeof item.name === "string" &&
      typeof item.prompt === "string" &&
      typeof item.html === "string" &&
      typeof item.updatedAt === "string"
    );
  } catch { return []; }
}

export function saveLocalProject(project: Project): void {
  try {
    const projects = getLocalProjects();
    localStorage.setItem(STORAGE_KEY, JSON.stringify([project, ...projects.filter(p => p.id !== project.id)]));
  } catch { /* Keep the current session usable if storage is unavailable. */ }
}

export function deleteLocalProject(id: string): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(getLocalProjects().filter(p => p.id !== id)));
  } catch { /* Ignore storage errors. */ }
}
