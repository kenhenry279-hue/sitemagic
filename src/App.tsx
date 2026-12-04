import { useMemo, useState } from "react";
import { Sparkles, Menu, X, FolderOpen, Trash2, Monitor, Smartphone, Tablet, Code2, Eye, ArrowUpRight } from "lucide-react";
import { getLocalProjects, saveLocalProject, deleteLocalProject } from "./lib/storage";
import { makeDemoHtml } from "./lib/demo";
import type { Project } from "./lib/types";

const starterPrompt = "Build a student task planner with a dashboard, task lists, priorities and due dates.";
function makePreviewDocument(html: string) {
  const compatibilityScript = `<script>
    (() => {
      function createMemoryStorage() {
        const values = Object.create(null);
        return {
          getItem(key) { return Object.prototype.hasOwnProperty.call(values, String(key)) ? values[String(key)] : null; },
          setItem(key, value) { values[String(key)] = String(value); },
          removeItem(key) { delete values[String(key)]; },
          clear() { Object.keys(values).forEach(key => delete values[key]); },
          key(index) { return Object.keys(values)[index] ?? null; },
          get length() { return Object.keys(values).length; }
        };
      }
      try { Object.defineProperty(window, "localStorage", { configurable: true, value: createMemoryStorage() }); } catch {}
      try { Object.defineProperty(window, "sessionStorage", { configurable: true, value: createMemoryStorage() }); } catch {}
    })();
  <\/script>`;
  if (/<head(?:\\s[^>]*)?>/i.test(html)) {
    return html.replace(/<head(?:\\s[^>]*)?>/i, match => match + compatibilityScript);
  }
  if (/<html(?:\\s[^>]*)?>/i.test(html)) {
    return html.replace(/<html(?:\\s[^>]*)?>/i, match => match + "<head>" + compatibilityScript + "</head>");
  }
  return "<!doctype html><html><head>" + compatibilityScript + "</head><body>" + html + "</body></html>";
}

const starterProject: Project = {
  id: "welcome", name: "Welcome preview", prompt: starterPrompt,
  html: makeDemoHtml(starterPrompt, "Your first application"), updatedAt: new Date().toISOString()
};

export default function App() {
  const [projects, setProjects] = useState<Project[]>(() => getLocalProjects());
  const [active, setActive] = useState<Project | null>(() => getLocalProjects()[0] || null);
  const [prompt, setPrompt] = useState("");
  const [editPrompt, setEditPrompt] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [showProjects, setShowProjects] = useState(false);
  const [device, setDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [showCode, setShowCode] = useState(false);
  const preview = useMemo(() => active?.html || starterProject.html, [active]);
  const previewDocument = useMemo(() => makePreviewDocument(preview), [preview]);

  function save(project: Project) {
    saveLocalProject(project);
    const updated = getLocalProjects();
    setProjects(updated);
    setActive(project);
    setShowProjects(false);
  }

  async function generate(mode: "create" | "edit" = "create") {
    const request = (mode === "edit" ? editPrompt : prompt).trim();
    if (!request || busy) return;
    setBusy(true);
    setNotice("Building your application…");
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: request, mode, currentHtml: mode === "edit" ? active?.html : undefined })
      });
      const data = await response.json() as { html?: string; name?: string; error?: string };
      if (!response.ok) throw new Error(data.error || "AI generation failed.");
      if (!data.html) throw new Error("No application was returned.");
      const project: Project = {
        id: mode === "edit" && active ? active.id : crypto.randomUUID(),
        name: data.name || (mode === "edit" && active ? active.name : request.slice(0, 32)),
        prompt: mode === "edit" && active ? active.prompt : request,
        html: data.html, updatedAt: new Date().toISOString()
      };
      save(project);
      if (mode === "edit") setEditPrompt(""); else setPrompt("");
      setNotice(mode === "edit" ? "Your changes have been applied." : "Your application is ready.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Generation failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function removeProject(id: string) {
    deleteLocalProject(id);
    const updated = getLocalProjects();
    setProjects(updated);
    if (active?.id === id) setActive(updated[0] || null);
  }

  return <div className="simple-app">
    <header className="simple-header">
      <a className="simple-brand" href="/" aria-label="SiteMagic home"><span className="simple-mark"><Sparkles size={19}/></span><span>SITE<span>MAGIC</span></span></a>
      <div className="header-actions">
        <button className="my-apps-button" onClick={() => setShowProjects(!showProjects)}><FolderOpen size={16}/> My apps <span>{projects.length}</span></button>
        <button className="simple-menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">{menuOpen ? <X/> : <Menu/>}</button>
      </div>
      {menuOpen && <div className="simple-menu"><button onClick={() => {setShowProjects(true);setMenuOpen(false);}}>My applications</button><a href="mailto:support@sitemagic.app">Contact</a></div>}
    </header>

    {showProjects && <div className="projects-popover">
      <div className="popover-heading"><b>My applications</b><button onClick={() => setShowProjects(false)} aria-label="Close"><X size={17}/></button></div>
      {projects.length === 0 ? <p className="empty-projects">Your saved applications will appear here.</p> : projects.map(project => <div className="saved-project" key={project.id}>
        <button className="saved-project-name" onClick={() => {setActive(project);setShowProjects(false);}}>{project.name}</button>
        <button className="remove-project" onClick={() => removeProject(project.id)} aria-label={"Delete "+project.name}><Trash2 size={15}/></button>
      </div>)}
    </div>}

    <main className="simple-main">
      <div className="simple-eyebrow"><span/> AI APPLICATION BUILDER <i/> MADE FOR BENIN 🇧🇯</div>
      <h1>Bring your idea<br/><em>to life.</em></h1>
      <p className="simple-intro">Describe the app you want. SiteMagic helps turn your idea into a working application.</p>

      <section className="simple-prompt-card">
        <label htmlFor="app-prompt">What should we build?</label>
        <textarea id="app-prompt" value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="e.g. A school management app where teachers can share assignments and students can track their progress…" />
        <div className="prompt-card-bottom">
          <span>Be as clear as you like. You can refine it later.</span>
          <button className="simple-generate" onClick={() => generate("create")} disabled={!prompt.trim() || busy}>{busy ? <span className="simple-spinner"/> : <Sparkles size={17}/>} {busy ? "Building…" : "Generate"}</button>
        </div>
      </section>

      <div className="quick-start"><span>NEED AN IDEA?</span>
        <div className="quick-chips">
          <button onClick={() => setPrompt("Build an online store with product listings, a shopping cart and order management.")}>🛍️ Online store</button>
          <button onClick={() => setPrompt("Create a school portal with student profiles, assignments and a timetable.")}>🎓 School portal</button>
          <button onClick={() => setPrompt("Build an appointment booking app for a local service business.")}>📅 Booking app</button>
        </div>
      </div>

      {notice && <p className="simple-notice"><span/> {notice}</p>}

      {active && <section className="simple-result">
        <div className="result-heading"><div><span className="result-kicker">YOUR LATEST BUILD</span><h2>{active.name}</h2></div><button className="new-build" onClick={() => {setActive(null);setPrompt("");setNotice("");}}>＋ New app</button></div>
        <div className="result-tools"><button className={!showCode ? "tool-active" : ""} onClick={() => setShowCode(false)}><Eye size={15}/> Preview</button><button className={showCode ? "tool-active" : ""} onClick={() => setShowCode(true)}><Code2 size={15}/> Code</button><span className="tool-spacer"/><button className={device === "desktop" ? "tool-active" : ""} onClick={() => setDevice("desktop")} aria-label="Desktop"><Monitor size={16}/></button><button className={device === "tablet" ? "tool-active" : ""} onClick={() => setDevice("tablet")} aria-label="Tablet"><Tablet size={16}/></button><button className={device === "mobile" ? "tool-active" : ""} onClick={() => setDevice("mobile")} aria-label="Mobile"><Smartphone size={16}/></button><button className="external-preview" onClick={() => {const w=window.open();if(w){w.document.write(preview);w.document.close();}}} aria-label="Open preview"><ArrowUpRight size={16}/></button></div>
        <div className="simple-preview-area">{showCode ? <pre className="simple-code">{preview}</pre> : <iframe title="Application preview" className={"simple-frame frame-"+device} srcDoc={previewDocument} sandbox="allow-scripts allow-forms"/>}</div>
        <div className="edit-app-panel"><label htmlFor="edit-prompt">Want to change something?</label><div className="edit-app-row"><input id="edit-prompt" value={editPrompt} onChange={e => setEditPrompt(e.target.value)} placeholder="e.g. Add a dark mode and a student profile page…" /><button className="simple-generate" onClick={() => generate("edit")} disabled={!editPrompt.trim() || busy}>{busy ? "Working…" : "Update app"}</button></div><p>Describe the change in plain language. The AI will update this application.</p></div>
      </section>}
    </main>
    <footer className="simple-footer"><span>© 2026 SiteMagic</span><span>Ideas into applications.</span></footer>
  </div>;
}
