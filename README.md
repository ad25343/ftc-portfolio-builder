# FTC Portfolio Builder

A free, guided site that helps FIRST Tech Challenge teams build an engineering portfolio, based on the
official 2026–27 Competition Manual (awards and portfolio rules A201–A202).

## Use it (no install, no account)
Open the site, fill in the sections, and click **Print / Save as PDF**.
Your work saves in your own browser. Use **Save backup** to move it to another device.

**AI feedback is optional.** Click "Get feedback on this section" and pick a provider (Google Gemini, Anthropic Claude or OpenAI)
and paste your own API key. Gemini has a free tier. The key stays in your browser. The AI only gives feedback and
questions; it never writes your portfolio.

## Put it online for free (GitHub Pages)
1. Fork or upload this folder to GitHub.
2. Settings → Pages → Source: `main` branch, folder `/docs`.
3. Your site is live at `https://<you>.github.io/<repo>/`. No server or keys needed.

## Run it locally (optional)
Double-click `docs/index.html`, or run `node server.js` (Node 18+) and open http://localhost:3100.
The server is optional. It only lets a host supply one shared AI key via `.env` (see `.env.example`).
Never commit `.env`.

License: MIT.

## What it does
- 11 guided sections with prompts tied to the judged awards (Think, Control, Innovate, Design, Reach, Sustain, Connect, Inspire)
- Decision matrix (Think: comparing choices), control-components table (Control), dated season log
- Page budget (1 cover + max 15 content pages), award coverage %, and a rules check
  (Jan 1 2026 cutoff, PII, links, AI credit, readability)
- Print-ready preview → Save as PDF (US Letter)
