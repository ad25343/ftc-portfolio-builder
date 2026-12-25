// Run:  node test-ai.js     — checks your Gemini key/model and shows where it fails or stalls.
const fs = require('fs'), path = require('path');
try { require('dns').setDefaultResultOrder('ipv4first'); } catch {}
for (const f of [path.join(__dirname, '.env'), path.join(__dirname, '..', '.env')]) {
  try { fs.readFileSync(f, 'utf8').split(/\r?\n/).forEach(l => { const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/i); if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, ''); }); } catch {}
}
const key = process.env.GEMINI_API_KEY, model = process.env.PORTFOLIO_GEMINI_MODEL || 'gemini-3.8-flash';
console.log(`key: ${key ? 'found (' + key.length + ' chars)' : 'MISSING'}  model: ${model}`);
if (!key) process.exit(1);
const t0 = Date.now(), tick = setInterval(() => console.log(`  …waiting ${Math.round((Date.now() - t0) / 1000)}s`), 5000);
fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
  method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
  body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'Reply with the single word: ready' }] }], generationConfig: { maxOutputTokens: 2048 } }),
  signal: AbortSignal.timeout(60000),
}).then(async r => {
  const j = await r.json(); clearInterval(tick);
  console.log(`HTTP ${r.status} in ${Date.now() - t0} ms`);
  if (!r.ok) return console.log('ERROR:', j.error?.message || JSON.stringify(j).slice(0, 400));
  console.log('finishReason:', j.candidates?.[0]?.finishReason);
  console.log('reply:', (j.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('').trim() || '(empty)');
}).catch(e => { clearInterval(tick); console.log(`FAILED after ${Date.now() - t0} ms:`, e.name, e.cause?.code || e.message); });
