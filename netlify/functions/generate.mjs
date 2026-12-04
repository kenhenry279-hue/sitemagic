const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json"
};

function reply(statusCode, body) {
  return { statusCode, headers: corsHeaders, body: JSON.stringify(body) };
}

function extractText(response) {
  if (typeof response.output_text === "string") return response.output_text;
  const chunks = [];
  for (const item of response.output || []) {
    for (const part of item.content || []) {
      if (part.type === "output_text" && part.text) chunks.push(part.text);
    }
  }
  return chunks.join("\n");
}

function cleanHtml(text) {
  return text.replace(/^\s*```(?:html)?\s*/i, "").replace(/\s*```\s*$/, "").trim();
}

export async function handler(event) {
  if (event.httpMethod === "OPTIONS") return { statusCode: 204, headers: corsHeaders, body: "" };
  if (event.httpMethod !== "POST") return reply(405, { error: "Use POST to generate an application." });

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return reply(503, { error: "AI is not connected yet. Add OPENAI_API_KEY in Netlify environment variables, then redeploy." });

  let input;
  try { input = JSON.parse(event.body || "{}"); }
  catch { return reply(400, { error: "The request body must be valid JSON." }); }

  const prompt = typeof input.prompt === "string" ? input.prompt.trim() : "";
  const mode = input.mode === "edit" ? "edit" : "create";
  const currentHtml = typeof input.currentHtml === "string" ? input.currentHtml : "";
  if (!prompt) return reply(400, { error: "Please describe the application you want." });
  if (prompt.length > 6000) return reply(400, { error: "Please keep your description under 6,000 characters." });
  if (mode === "edit" && !currentHtml) return reply(400, { error: "There is no existing application to update." });

  const instructions = `You are SiteMagic, an expert web application builder. Return ONLY a complete, self-contained HTML document. Include all CSS and JavaScript inside the HTML. Do not use markdown fences. Make the app polished, responsive, accessible, and genuinely interactive. Use semantic HTML, thoughtful empty states, realistic sample data, working navigation and controls, and localStorage for demo persistence where appropriate. Do not claim to connect to real services, payments, databases, or authentication unless credentials/integrations are actually provided. Never include secrets or ask for API keys in client-side code. The user is in Benin, so use XOF/FCFA for money examples when relevant. Make a clear application title in the document title and visible heading. If the request is ambiguous, make sensible product decisions and build a useful first version.`;
  const task = mode === "create"
    ? `Create a complete web application from this user brief:\n\n${prompt}`
    : `Modify the existing web application according to this request. Preserve existing working features and visual identity unless asked otherwise. Return the entire updated HTML document, not a patch.\n\nChange request:\n${prompt}\n\nExisting application HTML:\n${currentHtml.slice(0, 42000)}`;

  try {
    const upstream = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
        instructions,
        input: task,
        max_output_tokens: 12000
      })
    });
    const data = await upstream.json();
    if (!upstream.ok) {
      const detail = data?.error?.message || "The AI provider rejected the request.";
      return reply(upstream.status === 429 ? 429 : 502, { error: detail });
    }
    const html = cleanHtml(extractText(data));
    if (!html.toLowerCase().includes("<html") || !html.toLowerCase().includes("</html>")) {
      return reply(502, { error: "The AI response was incomplete. Please try again with a shorter description." });
    }
    const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.replace(/<[^>]+>/g, "").trim();
    return reply(200, { html, name: title || prompt.slice(0, 32) });
  } catch (error) {
    return reply(502, { error: "Could not reach the AI service. Please try again shortly." });
  }
}
