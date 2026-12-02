export function makeDemoHtml(prompt: string, title = "Your new app") {
  const safeTitle = title.replace(/[<>&"]/g, "");
  const safePrompt = prompt.replace(/[<>&"]/g, "");
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${safeTitle}</title>
<style>
*{box-sizing:border-box}body{margin:0;font-family:Inter,system-ui,sans-serif;color:#172033;background:#f5f7fb}
nav{height:72px;padding:0 7%;display:flex;align-items:center;justify-content:space-between;background:white;border-bottom:1px solid #e8ebf2}
.logo{font-weight:800;font-size:20px;color:#6558e8}.navlink{color:#667085;text-decoration:none;margin-left:22px;font-size:14px}
.hero{max-width:960px;margin:90px auto;padding:0 24px;text-align:center}.eyebrow{color:#6558e8;font-weight:700;letter-spacing:2px;font-size:12px;text-transform:uppercase}
h1{font-size:clamp(38px,7vw,68px);line-height:1.05;letter-spacing:-3px;margin:18px 0;color:#101828}
p{color:#667085;line-height:1.7;font-size:17px}.button{display:inline-block;background:#6558e8;color:white;padding:14px 23px;border-radius:12px;text-decoration:none;font-weight:700;margin-top:18px}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:16px;max-width:900px;margin:55px auto;padding:0 24px}.card{background:white;border:1px solid #e8ebf2;border-radius:18px;padding:24px;text-align:left}.card b{font-size:16px}.card p{font-size:14px}
footer{text-align:center;padding:30px;color:#98a2b3;font-size:13px}
</style></head><body>
<nav><div class="logo">${safeTitle}</div><div><a class="navlink" href="#features">Features</a><a class="navlink" href="#about">About</a></div></nav>
<main><section class="hero"><div class="eyebrow">Made with SiteMagic</div><h1>${safeTitle}</h1><p>${safePrompt || "A fresh idea, ready to take shape."}</p><a class="button" href="#features">Explore the app</a></section>
<section class="cards" id="features"><article class="card"><b>Simple to use</b><p>A clear experience that helps people get things done.</p></article><article class="card"><b>Works anywhere</b><p>Designed to adapt to mobile, tablet and desktop screens.</p></article><article class="card"><b>Ready to grow</b><p>A flexible starting point for your next big idea.</p></article></section></main>
<footer>Created with SiteMagic · Your idea, brought to life.</footer></body></html>`;
}