import type { Project } from "./types";

const KEY = "sitemagic.projects.v1";
export function getLocalProjects(): Project[] {
  try { return JSON.parse(localStorage.getItem(KEY) || "[]") as Project[]; }
  catch { return []; }
}
export function saveLocalProject(project: Project) {
  const all = getLocalProjects();
  const next = [project, ...all.filter(p => p.id !== project.id)];
  localStorage.setItem(KEY, JSON.stringify(next));
}
export function deleteLocalProject(id: string) {
  localStorage.setItem(KEY, JSON.stringify(getLocalProjects().filter(p => p.id !== id)));
}