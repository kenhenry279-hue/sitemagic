# SiteMagic Studio

SiteMagic is a prompt-driven web application builder. This repository is a fresh replacement for the previous SiteMagic version.

## Included in this build

- Responsive builder dashboard for phone and desktop
- Prompt composer with starter ideas
- Preview, code view, and desktop/tablet/mobile preview sizes
- Local project saving in the browser
- AI generation and natural-language modification endpoint (`netlify/functions/generate.mjs`)
- Supabase project table and row-level security starter schema
- Netlify deployment configuration

## Run locally

1. Install Node.js 20 or newer.
2. Open this folder in a terminal.
3. Run `npm install`.
4. Copy `.env.example` to `.env` and fill in values if needed.
5. Run `npm run dev`.

The dashboard runs in local demo mode without external credentials. In that mode, generated previews are design mockups, not fully AI-generated functional applications.

## Enable AI generation

Deploy on Netlify and add these environment variables in **Site configuration → Environment variables**:

- `AI_API_KEY`: secret key from your chosen AI provider
- `AI_BASE_URL`: provider's OpenAI-compatible API base URL (default: `https://api.openai.com/v1`)
- `AI_MODEL`: model identifier supported by your provider

Then redeploy. The key is used only by the serverless function and must never be exposed as a `VITE_` variable.

## Enable Supabase

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the Supabase SQL editor.
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to your local `.env` and Netlify environment.
4. Redeploy.

The current UI detects Supabase configuration but does not yet include a complete sign-up/sign-in flow or cloud project CRUD. Those are required before describing cloud accounts as live.

## Important product boundary

This is the first complete repository foundation and working builder shell. Real AI generation works after adding a compatible provider key and deploying the Netlify function. Authentication, cloud sync, billing, and one-click publishing are not yet production-enabled; payment/publishing integrations must be implemented and tested before charging users.

## Deploy to Netlify

Connect this GitHub repository to Netlify. Netlify should detect the build command `npm run build` and publish directory `dist`. Add the server-side AI environment variables before testing generation.

## Suggested next implementation tasks

1. Add Supabase Auth UI and cloud project CRUD.
2. Add secure usage limits and per-user generation tracking.
3. Add version history and robust generated-code preview isolation.
4. Add publishing pipeline with project-specific deployment.
5. Integrate a payment provider after the product and legal requirements are confirmed.
