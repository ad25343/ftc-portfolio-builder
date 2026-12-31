# FTC Portfolio Builder

A free website that walks your team through building your FIRST Tech Challenge engineering portfolio, one section at a time. It is a **helper tool** based on the published 2026-27 award rules. It does not guarantee any award, because the judges decide, and it is not affiliated with or endorsed by FIRST.

**Built by Team Circuit Breakers 13353, with help from our coaches and mentors.**

**Use it here:** https://ad25343.github.io/ftc-portfolio-builder/

No account. No download. No cost.

### Watch and download
- **Watch the 2-minute walkthrough:** [Portfolio_Builder_Walkthrough.mp4](Portfolio_Builder_Walkthrough.mp4) (subtitles: [.srt file](Portfolio_Builder_Walkthrough.srt))
- **Blank templates to fill in** (placeholders and tips for every question, 1 cover + about 10 pages, easy to edit in Word or Google Docs):
  - By award: [Word](templates/Blank_Portfolio_By_Award.docx) · [PDF](templates/Blank_Portfolio_By_Award.pdf)
  - Season story: [Word](templates/Blank_Portfolio_Season_Story.docx) · [PDF](templates/Blank_Portfolio_Season_Story.pdf)
  - Robot first: [Word](templates/Blank_Portfolio_Robot_First.docx) · [PDF](templates/Blank_Portfolio_Robot_First.pdf)
- **See a finished example:** [Sample_Portfolio.pdf](Sample_Portfolio.pdf) (a fictional team: cover plus 15 pages)
- **Plan on paper first:** [Portfolio_Questions_by_Category.pdf](Portfolio_Questions_by_Category.pdf) (every question, grouped by award category)

**Open a template directly** (add these to the end of the site address):
- `?structure=award` · `?structure=story` · `?structure=robot`
- `?style=classic` · `?style=modern` · `?style=compact` · `?style=photo`
- `&blank=1` shows the empty template. Example: `?structure=story&style=modern&blank=1`

The "Copy link to this template" button in Preview & Export makes these for you. A link only changes the template choices, never a team's answers.

On GitHub, click a file name, then the download icon (or "View raw") to save it.

---

## How to use it (students start here)

1. **Open the link above.**
2. **Enter your team number and name** on the first screen.
3. **Pick a section** (for example "Design Process" or "Outreach") and answer the questions. Write in your own words. The site never writes your portfolio for you.
4. **Watch the checklists.** They show which judging awards each answer helps, and warn you about rule problems (wrong dates, full student names, tiny text).
5. **Save a backup often.** Click **Save backup** to download a file. Keep it somewhere safe, such as a shared team drive.
6. **When you are done,** click **Preview & Export**. Pick your team colors if you like, then choose **Print / Save as PDF**, **Word (.docx)**, or **Editable Google Doc** (the site gives you the 3 steps to open the file in Google Docs).

### Important: where your work is saved
Your work saves **only in the browser you are using** on that computer. If you clear your browser data, use a different computer, or use a private window, it will look empty. **Save a backup file** to move your work or to be safe. Click **Load** to bring it back.

### Rules to remember (from the Competition Manual)
- 1 cover page plus up to 15 content pages.
- Only work done since **January 1, 2026** counts.
- Use **first name and last initial only** (for example "Sam K.").
- Judges cannot click links. Use text at least 10 pt.
- If you used AI to help, say so in the portfolio.

---

## Optional: AI feedback

The AI gives **feedback and questions only**. It will not write your portfolio.

1. Open a section, write a few sentences, then click **Get feedback on this section**.
2. Choose a provider in the drop-down: Google Gemini, Anthropic Claude, or OpenAI.
3. Paste your **API key** when asked. The key stays in your browser. We never see it.

How to get a key (ask a parent or mentor, since some providers need an adult account):
- **Google Gemini** (has a free tier): https://aistudio.google.com/app/apikey
- **Anthropic Claude** (paid): https://console.anthropic.com/settings/keys
- **OpenAI** (paid): https://platform.openai.com/api-keys

Never share your key or post it online. To remove it, click **remove** next to the provider.

---

## For mentors and developers

### Put your own copy online (free)
1. Fork this repo on GitHub.
2. Go to **Settings, Pages**. Set Source to **Deploy from a branch**, Branch `main`, Folder `/docs`, then **Save**.
3. Your site appears at `https://<your-username>.github.io/ftc-portfolio-builder/` in about a minute.

### Run it on your own computer

**Option 1: just open the file (easiest, no install)**
1. On the GitHub page, click the green **Code** button, then **Download ZIP**.
2. Unzip it (double-click the ZIP on a Mac; right-click, **Extract All** on Windows).
3. Open the `docs` folder and double-click **index.html**. It opens in your browser.

**Option 2: run the small local server (needs Node)**
1. Install Node 18 or newer from https://nodejs.org (the "LTS" button).
2. Open a terminal (Mac: Terminal, Windows: PowerShell) and go to the folder:
   ```
   cd path/to/ftc-portfolio-builder
   ```
3. Start it:
   ```
   node server.js
   ```
4. Open http://localhost:3100 in your browser. Press **Ctrl+C** in the terminal to stop.

Or with Git: `git clone https://github.com/ad25343/ftc-portfolio-builder.git`, then `cd ftc-portfolio-builder` and `node server.js`.

**Good to know**
- Your work is saved in the browser, **separately for each way you open the site**. Work typed on the website will not appear in a locally opened copy (and the other way round). Use **Save backup** and **Load** to move it.
- AI feedback is optional in both options: paste your own key when asked. (I have not tested the AI button on a double-clicked file, so tell us if it fails there.)
- If you see "address already in use", the server is already running, or run `PORT=3200 node server.js` (Windows PowerShell: `$env:PORT=3200; node server.js`) and open http://localhost:3200.
- Chromebooks can use Option 1 (download the ZIP in Chrome and open `docs/index.html`).

### Optional shared AI key (server only)
If you host with `node server.js`, you can supply one AI key for everyone:
1. Copy `.env.example` to `.env`.
2. Fill in one key and set `PORTFOLIO_AI_PROVIDER`.
3. Restart the server. Never commit `.env`.

License: MIT.

## Credits
Built by **Team Circuit Breakers 13353** with help from our coaches and mentors.

---

## What it does
- 11 guided sections with prompts tied to the judged awards (Think, Control, Innovate, Design, Reach, Sustain, Connect, Inspire)
- Decision matrix (Think: comparing choices), control-components table (Control), dated season log
- Page budget (1 cover + max 15 content pages), award coverage %, and a rules check
  (Jan 1 2026 cutoff, PII, links, AI credit, readability)
- Print-ready preview → Save as PDF (US Letter), or download a Word (.docx) file you can edit in Word or Google Docs
- Templates: pick a **structure** (By award, Season story, Robot first) and a **style** (Classic, Modern, Compact, Photo-heavy), show placeholders and tips for unanswered questions, and print or download an empty **blank template** in Preview & Export
- A built-in color contrast check (same math as the WebAIM Contrast Checker) with a link to check each color pair, and a Rules Check item for the manual's advice to avoid low-contrast text and fonts under 10 pt
- Pick your team's primary, secondary and background colors for the cover, headings, tables and pages (to print a background color, tick "Background graphics" in the print window)
