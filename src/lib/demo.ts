export function makeDemoHtml(prompt: string, title: string): string {
  const safeTitle = escapeHtml(title || "Your application");
  const safePrompt = escapeHtml(prompt);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${safeTitle}</title>
<style>
*{box-sizing:border-box}body{margin:0;padding:32px;font-family:Inter,system-ui,sans-serif;background:#f4f6fb;color:#172033}
main{max-width:850px;margin:5vh auto;background:white;padding:clamp(24px,5vw,48px);border-radius:24px;box-shadow:0 18px 60px #17203312}
.tag{display:inline-block;padding:7px 12px;border-radius:30px;background:#eef0ff;color:#5548d9;font-size:12px;font-weight:700;letter-spacing:.08em}
h1{font-size:clamp(30px,6vw,48px);margin:22px 0 12px;letter-spacing:-.04em}
p{color:#647087;line-height:1.7}.card{margin-top:28px;padding:22px;border:1px solid #e8ebf2;border-radius:16px;background:#fbfcff}
small{color:#7b8496}button{margin-top:18px;border:0;border-radius:10px;padding:12px 18px;background:#5b50e6;color:white;font-weight:700}
</style></head>
<body><main><span class="tag">SITEMAGIC PREVIEW</span><h1>${safeTitle}</h1>
<p>This is a starter preview for the application you described.</p>
<section class="card"><b>Your idea</b><p>${safePrompt}</p><small>Demo mode · Connect an AI provider to generate a complete custom application.</small></section>
<button type="button" onclick="alert('Your app preview is working!')">Test interaction</button></main></body></html>`;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char] ?? char);
}
