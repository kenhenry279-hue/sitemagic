import { useMemo, useState } from "react";
import { Sparkles, Plus, FolderOpen, Settings, Rocket, Monitor, Smartphone, Tablet, Code2, Eye, Trash2, WandSparkles, ChevronDown, Menu, X, Zap, ShieldCheck, Globe2, ArrowUpRight } from "lucide-react";
import { hasSupabase, supabase } from "./lib/supabase";
import { getLocalProjects, saveLocalProject, deleteLocalProject } from "./lib/storage";
import { makeDemoHtml } from "./lib/demo";
import type { Project } from "./lib/types";

const starter = "Build a clean, modern task management app for students. Include a dashboard, task cards, priorities, due dates and a responsive mobile layout.";
const initialProject: Project = {
  id: "welcome", name: "Student task dashboard", prompt: starter,
  html: makeDemoHtml(starter, "Student task dashboard"), updatedAt: new Date().toISOString()
};

export default function App() {
  const [projects, setProjects] = useState<Project[]>(() => {
    const saved = getLocalProjects();
    return saved.length ? saved : [initialProject];
  });
  const [active, setActive] = useState<Project>(projects[0] || initialProject);
  const [prompt, setPrompt] = useState("");
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const [device, setDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [busy, setBusy] = useState(false);
  const [buildMode, setBuildMode] = useState<"create" | "edit">("create");
  const [notice, setNotice] = useState("Your workspace is ready.");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const srcDoc = useMemo(() => active.html, [active.html]);

  function persist(project: Project) {
    saveLocalProject(project);
    setProjects(getLocalProjects());
    setActive(project);
  }

  async function generate() {
    const request = prompt.trim();
    if (!request || busy) return;
    setBusy(true); setNotice("Creating your application...");
    try {
      const response = await fetch("/api/generate", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: request, mode: buildMode, previousHtml: buildMode === "edit" ? active.html : undefined })
      });
      if (!response.ok) throw new Error("AI service is not configured yet.");
      const data = await response.json() as { html: string; name?: string };
      const project: Project = {
        id: crypto.randomUUID(), name: data.name || request.slice(0, 34),
        prompt: request, html: data.html, updatedAt: new Date().toISOString()
      };
      persist(project); setPrompt(""); setTab("preview"); setNotice("Application generated successfully.");
    } catch {
      const html = makeDemoHtml(request, request.split(" ").slice(0, 5).join(" "));
      const project: Project = {
        id: crypto.randomUUID(), name: request.split(" ").slice(0, 5).join(" "),
        prompt: request, html, updatedAt: new Date().toISOString()
      };
      persist(project); setPrompt(""); setTab("preview");
      setNotice("Demo preview created. Connect an AI key to generate full applications.");
    } finally { setBusy(false); }
  }

  function newProject() {
    const p = { ...initialProject, id: crypto.randomUUID(), name: "Untitled application", prompt: "", updatedAt: new Date().toISOString() };
    persist(p); setPrompt(""); setSidebarOpen(false);
  }

  function removeProject(id: string) {
    deleteLocalProject(id);
    const remaining = getLocalProjects();
    setProjects(remaining);
    if (active.id === id) setActive(remaining[0] || initialProject);
    setNotice("Project removed.");
  }

  async function syncToSupabase() {
    if (!supabase) { setNotice("Add your Supabase URL and anon key to enable cloud accounts and sync."); return; }
    const { data: session } = await supabase.auth.getSession();
    if (!session.session) { setNotice("Cloud sync is ready to configure. Authentication screen is not enabled in this starter build."); return; }
    setNotice("Supabase connection detected.");
  }

  return <div className="app-shell">
    <header className="topbar">
      <button className="icon-btn mobile-menu" onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="Toggle menu">{sidebarOpen ? <X/> : <Menu/>}</button>
      <div className="brand"><span className="brand-mark"><Sparkles size={18}/></span><span>Site<span className="brand-accent">Magic</span></span><span className="beta">STUDIO</span></div>
      <div className="top-actions"><span className="save-state"><span className="green-dot"/> Saved locally</span><button className="icon-btn" onClick={() => setShowSettings(!showSettings)} aria-label="Settings"><Settings size={18}/></button><button className="avatar">H</button></div>
    </header>
    <div className="workspace">
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <button className="new-project" onClick={newProject}><Plus size={17}/> New application</button>
        <div className="side-label">WORKSPACE</div>
        <button className="side-link active"><FolderOpen size={17}/> My applications <span className="count">{projects.length}</span></button>
        <button className="side-link" onClick={() => setShowSettings(true)}><Settings size={17}/> Settings</button>
        <div className="side-label recent-label">RECENT PROJECTS</div>
        <div className="project-list">{projects.map(p => <div className={`project-row ${active.id === p.id ? "selected" : ""}`} key={p.id}>
          <button className="project-select" onClick={() => {setActive(p); setSidebarOpen(false);}}><span className="project-file"><Code2 size={15}/></span><span className="project-name">{p.name}</span></button>
          <button className="delete-btn" title="Delete project" onClick={() => removeProject(p.id)}><Trash2 size={14}/></button>
        </div>)}</div>
        <div className="sidebar-bottom"><div className="plan-card"><div className="plan-icon"><Zap size={16}/></div><b>Your creative space</b><p>Build, refine and launch your ideas.</p><span className="plan-tag">FREE WORKSPACE</span></div><div className="user-row"><div className="user-avatar">H</div><div><b>My workspace</b><small>Personal account</small></div><ChevronDown size={15}/></div></div>
      </aside>
      <main className="main-area">
        <div className="page-heading"><div><div className="breadcrumb">WORKSPACE <span>/</span> APPLICATION BUILDER</div><h1>What will you <span>create?</span></h1><p>Describe your idea. SiteMagic will help bring it to life.</p></div><div className="heading-badge"><Sparkles size={15}/> AI APP BUILDER</div></div>
        <section className="prompt-panel">
          <div className="prompt-top"><div className="prompt-label"><span className="sparkle-small"><WandSparkles size={16}/></span> Describe your application</div><div className="mode-switch"><button className={buildMode === "create" ? "mode-active" : ""} onClick={() => setBuildMode("create")}>Create new</button><button className={buildMode === "edit" ? "mode-active" : ""} onClick={() => setBuildMode("edit")}>Modify current</button></div></div>
          <textarea value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="Example: Create a booking app for a local barber shop with appointment slots, service prices, customer profiles and an admin dashboard..." />
          <div className="prompt-bottom"><div className="suggestions"><span>Try:</span><button onClick={() => setPrompt("Build an online store for handmade products with product cards, shopping cart and checkout.")}>Online store</button><button onClick={() => setPrompt("Create a personal finance tracker with income, expenses, charts and monthly budgets.")}>Finance tracker</button><button onClick={() => setPrompt("Build a school portal with student dashboard, assignments, timetable and announcements.")}>School portal</button></div><button className="generate-btn" onClick={generate} disabled={!prompt.trim() || busy}>{busy ? <span className="spinner"/> : <Sparkles size={16}/>} {busy ? "Creating..." : "Generate app"}</button></div>
        </section>
        <div className="builder-heading"><div><div className="section-kicker">YOUR WORKSPACE</div><h2>Application preview</h2></div><div className="preview-actions"><button className={`view-tab ${tab === "preview" ? "tab-active" : ""}`} onClick={() => setTab("preview")}><Eye size={15}/> Preview</button><button className={`view-tab ${tab === "code" ? "tab-active" : ""}`} onClick={() => setTab("code")}><Code2 size={15}/> Code</button><span className="vertical-line"/><button className={`device-btn ${device === "desktop" ? "device-active" : ""}`} onClick={() => setDevice("desktop")} title="Desktop"><Monitor size={16}/></button><button className={`device-btn ${device === "tablet" ? "device-active" : ""}`} onClick={() => setDevice("tablet")} title="Tablet"><Tablet size={16}/></button><button className={`device-btn ${device === "mobile" ? "device-active" : ""}`} onClick={() => setDevice("mobile")} title="Mobile"><Smartphone size={16}/></button></div></div>
        <section className="preview-shell">
          <div className="preview-toolbar"><div className="window-dots"><i/><i/><i/></div><div className="preview-url"><ShieldCheck size={13}/> preview.sitemagic.app / {active.name.toLowerCase().replace(/[^a-z0-9]+/g,"-").slice(0,24)}</div><button className="open-preview" onClick={() => {const w = window.open(); if (w) {w.document.write(active.html); w.document.close();}}}><ArrowUpRight size={14}/></button></div>
          <div className="preview-stage">{tab === "preview" ? <iframe title="Application preview" className={`preview-frame frame-${device}`} srcDoc={srcDoc} sandbox="allow-scripts allow-forms" /> : <pre className="code-view"><code>{active.html}</code></pre>}</div>
          <div className="preview-footer"><span><span className="green-dot"/> Preview ready</span><span>{device.toUpperCase()} VIEW</span></div>
        </section>
        <div className="status-line"><span className="status-icon"><Sparkles size={14}/></span>{notice}</div>
        <footer className="footer"><span>© 2026 SiteMagic Studio</span><span>Built for ideas that deserve to exist.</span><a href="https://sitemagic.netlify.app" target="_blank" rel="noreferrer">SiteMagic <Globe2 size={12}/></a></footer>
      </main>
    </div>
    {showSettings && <div className="modal-backdrop" onClick={() => setShowSettings(false)}><section className="settings-modal" onClick={e => e.stopPropagation()}><div className="modal-head"><div><span className="section-kicker">PREFERENCES</span><h2>Workspace settings</h2></div><button className="icon-btn" onClick={() => setShowSettings(false)}><X/></button></div><div className="setting-item"><div><b>Cloud database</b><p>{hasSupabase ? "Supabase credentials detected." : "Not connected. Local projects remain on this device."}</p></div><span className={`connection-pill ${hasSupabase ? "connected" : ""}`}>{hasSupabase ? "Connected" : "Local mode"}</span></div><div className="setting-item"><div><b>Project storage</b><p>Projects are currently saved in this browser.</p></div><span className="connection-pill">Browser</span></div><button className="primary-wide" onClick={syncToSupabase}>Check cloud connection</button><p className="modal-note">AI generation and cloud accounts require configuration before deployment. Secret API keys belong in Netlify environment variables, never in frontend code.</p></section></div>}
  </div>;
}