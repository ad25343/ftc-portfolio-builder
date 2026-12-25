// FTC Portfolio Builder — static site + optional AI feedback endpoint.
// No dependencies (Node 18+). Run:  ANTHROPIC_API_KEY=sk-... node server.js
const http = require('http');
try { require('dns').setDefaultResultOrder('ipv4first'); } catch {}  // avoids stalls on networks with broken IPv6
const fs   = require('fs');
const path = require('path');

// Load .env from this folder, then fall back to the Alliance IQ .env one level up
(function loadEnv(){
  for (const f of [path.join(__dirname,'.env'), path.join(__dirname,'..','.env')]) {
    try { fs.readFileSync(f,'utf8').split(/\r?\n/).forEach(l => {
      const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/i);
      if (m && !m[1].startsWith('#') && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g,'');
    }); } catch {}
  }
})();

const PORT   = process.env.PORT || 3100;
const KEYS   = {
  gemini: process.env.GEMINI_API_KEY || '',
  claude: process.env.ANTHROPIC_API_KEY || process.env.CLAUDE_API_KEY || '',
  openai: process.env.OPENAI_API_KEY || '',
};
// Gemini ONLY by default (never silently spends Claude/OpenAI credits).
// To use another provider, set PORTFOLIO_AI_PROVIDER=claude or openai explicitly.
const PROVIDER = (process.env.PORTFOLIO_AI_PROVIDER || 'gemini').toLowerCase();
const PROVIDER_OK = KEYS[PROVIDER] ? PROVIDER : null;
const MODELS = {
  gemini: process.env.PORTFOLIO_GEMINI_MODEL || 'gemini-3.8-flash',
  claude: process.env.PORTFOLIO_AI_MODEL     || 'claude-sonnet-5-5',
  openai: process.env.PORTFOLIO_OPENAI_MODEL || 'gpt-4o-mini',
};
const PUB   = path.join(__dirname, 'docs');
const MIME  = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.svg':'image/svg+xml' };

// very small per-IP rate limit: 20 AI requests / 10 min
const hits = new Map();
function limited(ip) {
  const now = Date.now(), win = 10 * 60 * 1000;
  const arr = (hits.get(ip) || []).filter(t => now - t < win);
  arr.push(now); hits.set(ip, arr);
  return arr.length > 20;
}

const SYSTEM = `You are a supportive FIRST Tech Challenge judge-coach reviewing ONE section of a student engineering portfolio.
RULES:
- The portfolio must be the students' own work. NEVER write, rewrite, or draft portfolio text for them.
- Give feedback only: what already meets the award criteria, what is missing or unclear, and 3-5 specific guiding questions that push the team to add evidence.
- Judges only consider the current season, cannot click links, and cannot read tiny text. Remind the team of these only when relevant.
- Be encouraging, concrete, and brief (under 250 words). Use short bullet lists.
- Never ask for or repeat full student names (first name + last initial only).`;

const ts  = () => new Date().toISOString().slice(11, 19);
const log = (...a) => console.log(`[${ts()}]`, ...a);
const err = (...a) => console.error(`[${ts()}] ERROR`, ...a);

function readBody(req) {
  return new Promise((resolve, reject) => {
    let b = ''; req.on('data', c => { b += c; if (b.length > 60000) { reject(new Error('too large')); req.destroy(); } });
    req.on('end', () => resolve(b)); req.on('error', reject);
  });
}

async function callProvider(system, user) {
  if (PROVIDER_OK === 'gemini') {
    const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 60000);
    let r, j;
    try {
      r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODELS.gemini}:generateContent`, {
        method:'POST', headers:{'content-type':'application/json','x-goog-api-key':KEYS.gemini}, signal: ctl.signal,
        // generous output budget: newer Gemini models spend part of it on internal "thinking"
        body: JSON.stringify({ systemInstruction:{parts:[{text:system}]}, contents:[{role:'user',parts:[{text:user}]}], generationConfig:{maxOutputTokens:4096} }),
      });
      j = await r.json();
    } catch (e) { throw new Error(e.name === 'AbortError' ? 'Gemini took too long (60s). Try again.' : 'Could not reach Gemini: ' + (e.cause?.code || e.message)); }
    finally { clearTimeout(timer); }
    if (!r.ok) throw new Error(j.error?.message || 'Gemini request failed');
    const text = (j.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('\n').trim();
    if (!text) throw new Error('Gemini returned no text (' + (j.candidates?.[0]?.finishReason || j.promptFeedback?.blockReason || 'unknown reason') + '). Try again or add more detail.');
    return text;
  }
  if (PROVIDER_OK === 'openai') {
    const r = await fetch('https://api.openai.com/v1/chat/completions', {
      method:'POST', headers:{'content-type':'application/json',authorization:'Bearer '+KEYS.openai},
      body: JSON.stringify({ model:MODELS.openai, max_tokens:700, messages:[{role:'system',content:system},{role:'user',content:user}] }),
    });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error?.message || 'OpenAI request failed');
    return j.choices?.[0]?.message?.content || '';
  }
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method:'POST', headers:{'content-type':'application/json','x-api-key':KEYS.claude,'anthropic-version':'2023-06-01'},
    body: JSON.stringify({ model:MODELS.claude, max_tokens:700, system, messages:[{role:'user',content:user}] }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error?.message || 'Claude request failed');
  return (j.content || []).map(b => b.text || '').join('\n');
}

async function feedback(req, res) {
  const send = (code, obj) => { res.writeHead(code, { 'Content-Type':'application/json' }); res.end(JSON.stringify(obj)); };
  if (!PROVIDER_OK) { err('AI request rejected: no API key for provider ' + PROVIDER); return send(503, { error: 'AI feedback is not configured on this server (no API key found).' }); }
  if (limited(req.socket.remoteAddress)) { err('Rate limit hit for ' + req.socket.remoteAddress); return send(429, { error: 'Too many requests — try again in a few minutes.' }); }
  let data;
  try { data = JSON.parse(await readBody(req)); } catch { err('Bad request body'); return send(400, { error: 'Bad request' }); }
  const { sectionTitle, awards = [], criteria = [], content = '' } = data;
  if (!content || content.trim().split(/\s+/).length < 15) return send(400, { error: 'Write at least a few sentences first.' });
  const user = `Section: ${sectionTitle}\nAwards this section supports: ${awards.join(', ') || 'n/a'}\nCriteria to check:\n${criteria.map(c => '- ' + c).join('\n')}\n\nStudent draft:\n"""\n${String(content).slice(0, 8000)}\n"""`;
  const t0 = Date.now();
  log(`AI → ${PROVIDER_OK}/${MODELS[PROVIDER_OK]} section="${sectionTitle}" (${content.trim().split(/\s+/).length} words, ${criteria.length} criteria)`);
  try {
    const text = await callProvider(SYSTEM, user);
    log(`AI ✓ ${PROVIDER_OK} replied in ${Date.now() - t0} ms (${text.length} chars)`);
    send(200, { feedback: text });
  } catch (e) {
    err(`AI ✗ ${PROVIDER_OK} after ${Date.now() - t0} ms: ${e.message}`);
    send(502, { error: e.message || 'Could not reach the AI service.' });
  }
}

http.createServer((req, res) => {
  const url = req.url.split('?')[0];
  if (url.startsWith('/api/')) res.on('finish', () => log(`${req.method} ${url} → ${res.statusCode}`));
  if (req.method === 'POST' && url === '/api/feedback') return feedback(req, res);
  if (req.method === 'GET' && url === '/api/status') { res.writeHead(200, {'Content-Type':'application/json'}); return res.end(JSON.stringify({ ai: !!PROVIDER_OK, provider: PROVIDER_OK })); }
  let f = path.normalize(path.join(PUB, url === '/' ? 'index.html' : url));
  if (!f.startsWith(PUB)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (err, buf) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
    res.end(buf);
  });
}).listen(PORT, () => {
  log(`FTC Portfolio Builder → http://localhost:${PORT}`);
  log(`AI feedback: ${PROVIDER_OK ? `${PROVIDER_OK} (${MODELS[PROVIDER_OK]})` : `OFF — no key for "${PROVIDER}" (set ${PROVIDER.toUpperCase()}_API_KEY in .env)`}`);
});
