const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json"
};

function reply(statusCode, body) {
  return { statusCode, headers: corsHeaders, body: JSON.stringify(body) };
}

function cleanHtml(text) {
  return text.replace(/^\\s*```(?:html)?\\s*/i, "").replace(/\\s*```\\s*$/, "").trim();
}

export async function handler(event) {
  if (event.httpMethod === "OPTIONS") return { statusCode: 204, headers: corsHeaders, body: "" };
  if (event.httpMethod !== "POST") return reply(405, { error: "Use POST to generate an application." });

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return reply(503, { error: "AI is not connected yet. Add GROQ_API_KEY in Netlify environment variables, then redeploy." });

  let input;
  try { input = JSON.parse(event.body || "{}"); }
  catch { return reply(400, { error: "The request body must be valid JSON." }); }

  const prompt = typeof input.prompt === "string" ? input.prompt.trim() : "";
  const mode = input.mode === "edit" ? "edit" : "create";
  const currentHtml = typeof input.currentHtml === "string" ? input.currentHtml : "";
  if (!prompt) return reply(400, { error: "Please describe the application you want." });
  if (prompt.length > 6000) return reply(400, { error: "Please keep your description under 6,000 characters." });
  if (mode === "edit" && !currentHtml) return reply(400, { error: "There is no existing application to update." });

  const instructions = `You are SiteMagic, an expert web application builder. Return ONLY a complete, self-contained HTML document. Include all CSS and JavaScript inside the HTML. Do not use markdown fences. Make the app polished, responsive, accessible, and genuinely interactive. Every visible button, input, tab, menu, and control must have a real working behavior; never render decorative controls that appear functional but do nothing. Implement all required JavaScript event handlers and connect them to the UI. For calculators, implement correct arithmetic for every displayed operation, number entry, decimal input, clear, sign toggle, percent, equals, and error handling; verify common calculations such as 7 + 8 = 15 before returning the page. For forms, validate inputs and show useful success or error feedback. Use semantic HTML, thoughtful empty states, realistic sample data, working navigation and controls, and localStorage for demo persistence where appropriate. Do not claim to connect to real services, payments, databases, or authentication unless credentials/integrations are actually provided. Never include secrets or ask for API keys in client-side code. The user is in Benin, so use XOF/FCFA for money examples when relevant. Make a clear application title in the document title and visible heading. If the request is ambiguous, make sensible product decisions and build a useful first version.`;
  const task = mode === "create"
    ? `Create a complete web application from this user brief:\\n\\n${prompt}`
    : `Modify the existing web application according to this request. Preserve existing working features and visual identity unless asked otherwise. Return the entire updated HTML document, not a patch.\\n\\nChange request:\\n${prompt}\\n\\nExisting application HTML:\\n${currentHtml.slice(0, 42000)}`;

  try {
    const upstream = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
        messages: [
          { role: "system", content: instructions },
          { role: "user", content: task }
        ],
        max_tokens: 12000
      })
    });
    const data = await upstream.json();
    if (!upstream.ok) {
      const detail = data?.error?.message || "The Groq API rejected the request.";
      return reply(upstream.status === 429 ? 429 : 502, { error: detail });
    }
    const responseText = data?.choices?.[0]?.message?.content;
    if (typeof responseText !== "string" || !responseText.trim()) {
      return reply(502, { error: "Groq returned an empty response. Please try again." });
    }
    const html = cleanHtml(responseText);
    if (!html.toLowerCase().includes("<html") || !html.toLowerCase().includes("</html>")) {
      return reply(502, { error: "The AI response was incomplete. Please try again with a shorter description." });
    }
    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const title = titleMatch?.[1]?.replace(/<[^>]+>/g, "").trim();
    return reply(200, { html, name: title || prompt.slice(0, 32) });
  } catch {
    return reply(502, { error: "Could not reach Groq. Please try again shortly." });
  }
}
