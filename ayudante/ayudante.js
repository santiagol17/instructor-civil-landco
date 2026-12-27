// Ayudante del Instructor de carrera
// Programa pequeño que corre en tu computador y le da al Instructor (landco.com.co):
//  - respuestas de IA (Gemini con tu clave, o OpenCode si lo tienes instalado)
//  - "mirar mi pantalla": toma una captura de la ventana en la que estás trabajando
// Solo atiende a landco.com.co y a tu propio computador. No guarda tus capturas.
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const {spawn} = require('child_process');

const VERSION = '1.2.0';
const PORT = 4311;
const WIN = process.platform === 'win32';
const DIR = path.join(process.env.APPDATA || path.join(os.homedir(), '.config'), 'InstructorAyudante');
const CFG_FILE = path.join(DIR, 'config.json');
const TMP = path.join(os.tmpdir(), 'instructor-ayudante');
fs.mkdirSync(DIR, {recursive: true}); fs.mkdirSync(TMP, {recursive: true});

const ORIGENES = [/^https:\/\/(www\.)?landco\.com\.co$/, /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/];
if (process.env.AYUDANTE_ORIGEN_PRUEBA) ORIGENES.push(new RegExp(process.env.AYUDANTE_ORIGEN_PRUEBA));
const origenOk = o => !o || ORIGENES.some(r => r.test(o));

const DEF = {motor: 'gemini', claveGemini: '', modelo: 'auto', opencode: 'opencode', segundosEspera: 5};
const leerCfg = () => { try { return {...DEF, ...JSON.parse(fs.readFileSync(CFG_FILE, 'utf8'))}; } catch (e) { return {...DEF}; } };
const guardarCfg = c => fs.writeFileSync(CFG_FILE, JSON.stringify(c, null, 1));
let CFG = leerCfg();
if (/^gemini-2\.[05]-flash/.test(CFG.modelo || '')) { CFG.modelo = 'auto'; try { guardarCfg(CFG); } catch (e) {} }   // modelos que Google retiró
const STARTUP = WIN && process.env.APPDATA ? path.join(process.env.APPDATA, 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Startup', 'InstructorAyudante.cmd') : '';
const EMPAQUETADO = !!process.pkg;
function inicioWindows(on) {
  if (!STARTUP || !EMPAQUETADO) return;
  try { if (on) fs.writeFileSync(STARTUP, `@echo off\r\nstart "Ayudante del Instructor" /min "${process.execPath}"\r\n`); else if (fs.existsSync(STARTUP)) fs.unlinkSync(STARTUP); } catch (e) { console.log('No pude cambiar el inicio con Windows:', e.message); }
}
const listo = () => CFG.motor === 'opencode' || !!CFG.claveGemini;

const PS = String.raw`param([string]$Salida, [int]$Espera = 5)
Add-Type -AssemblyName System.Windows.Forms, System.Drawing
Add-Type @"
using System;
using System.Runtime.InteropServices;
public class Win {
  [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern int GetWindowText(IntPtr h, System.Text.StringBuilder s, int n);
  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int Left, Top, Right, Bottom; }
}
"@
[void][Win]::SetProcessDPIAware()
Start-Sleep -Seconds $Espera
$h = [Win]::GetForegroundWindow()
$r = New-Object Win+RECT
[void][Win]::GetWindowRect($h, [ref]$r)
$w = $r.Right - $r.Left; $hh = $r.Bottom - $r.Top
if ($w -lt 200 -or $hh -lt 150) {
  $b = [System.Windows.Forms.SystemInformation]::VirtualScreen
  $r.Left = $b.Left; $r.Top = $b.Top; $w = $b.Width; $hh = $b.Height
}
$bmp = New-Object System.Drawing.Bitmap $w, $hh
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.CopyFromScreen($r.Left, $r.Top, 0, 0, $bmp.Size)
$enc = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$ep = New-Object System.Drawing.Imaging.EncoderParameters 1
$ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality, [long]88)
$bmp.Save($Salida, $enc, $ep)
$g.Dispose(); $bmp.Dispose()
[System.Media.SystemSounds]::Asterisk.Play()
$sb = New-Object System.Text.StringBuilder 300
[void][Win]::GetWindowText($h, $sb, 300)
Write-Output $sb.ToString()
`;
const PS_FILE = path.join(TMP, 'captura.ps1');
fs.writeFileSync(PS_FILE, '\ufeff' + PS);

function run(cmd, args, segundos = 300) {
  return new Promise(ok => {
    const p = spawn(cmd, args, {shell: WIN, windowsHide: true});
    let out = '', err = '';
    const t = setTimeout(() => { p.kill(); err += '\n(tiempo agotado)'; }, segundos * 1000);
    p.stdout.on('data', d => out += d); p.stderr.on('data', d => err += d);
    p.on('close', code => { clearTimeout(t); ok({code, out, err}); });
    p.on('error', e => { clearTimeout(t); ok({code: -1, out, err: String(e)}); });
  });
}
const q = s => WIN ? `"${s}"` : s;

async function captura() {
  if (!WIN) return null;
  const f = path.join(TMP, `pantalla-${Date.now()}.jpg`);
  const r = await run('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', q(PS_FILE), '-Salida', q(f), '-Espera', String(CFG.segundosEspera || 5)], 60);
  if (!fs.existsSync(f)) return null;
  const b64 = fs.readFileSync(f).toString('base64'); fs.rm(f, () => {});
  return {b64, titulo: r.out.trim()};
}

// Modelos gratis de Gemini. Google retira modelos viejos (404) y los nuevos a veces están saturados (503),
// así que el Ayudante pide la lista con tu clave, prueba primero el último que funcionó y salta rápido al siguiente.
let modelosCache = null, modelosHora = 0, ultimoBueno = '';
const muertos = new Set();
async function modelos() {
  if (modelosCache && Date.now() - modelosHora < 6 * 3600e3) return modelosCache;
  let lista = [];
  try {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', {headers: {'x-goog-api-key': CFG.claveGemini}, signal: AbortSignal.timeout(15000)});
    const j = await r.json();
    lista = (j.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => m.name.replace(/^models\//, ''))
      .filter(n => /^gemini-[\d.]+-flash(-lite)?$/.test(n));
  } catch (e) {}
  const ver = n => parseFloat((n.match(/gemini-([\d.]+)/) || [0, 0])[1]);
  // primero los "lite" (rápidos y casi nunca saturados en el plan gratis), del más nuevo al más viejo; luego los flash
  lista.sort((x, y) => (y.includes('lite') - x.includes('lite')) || (ver(y) - ver(x)));
  const pref = ['gemini-flash-lite-latest', ...lista.filter(n => n.includes('lite')), 'gemini-flash-latest', ...lista.filter(n => !n.includes('lite'))];
  if (CFG.modelo && CFG.modelo !== 'auto') pref.unshift(CFG.modelo);
  modelosCache = [...new Set(pref)]; modelosHora = Date.now();
  return modelosCache;
}
async function gemini(prompt, imgs, json) {
  const parts = [{text: prompt}, ...imgs.map(i => ({inline_data: {mime_type: i.mime, data: i.b64}}))];
  const body = JSON.stringify({contents: [{role: 'user', parts}], generationConfig: json ? {responseMimeType: 'application/json'} : {}});
  let ultimo = null, limite = false;
  const inicio = Date.now();
  const orden = [...new Set([ultimoBueno, ...(await modelos())].filter(m => m && !muertos.has(m)))];
  for (const m of orden) {
    if (Date.now() - inicio > 100000) break;                       // no dejar a la alumna esperando más de ~2 minutos
    let r, j;
    try {
      r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent`,
        {method: 'POST', headers: {'Content-Type': 'application/json', 'x-goog-api-key': CFG.claveGemini}, body, signal: AbortSignal.timeout(imgs.length ? 60000 : 40000)});
      j = await r.json().catch(() => ({}));
    } catch (e) { ultimo = new Error(e.name === 'TimeoutError' ? 'Gemini tardó demasiado en responder. Intenta de nuevo.' : 'No hay conexión con Gemini. Revisa tu internet.'); continue; }
    if (r.ok) {
      const text = (j.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('').trim();
      if (text) { if (m !== ultimoBueno) console.log('  (modelo: ' + m + ')'); ultimoBueno = m; return text; }
      ultimo = new Error('Gemini no devolvió respuesta (puede ser un filtro de contenido). Intenta reformular.'); continue;
    }
    const msg = j.error?.message || String(r.status);
    if (r.status === 400 && /api key|API_KEY/i.test(msg) || r.status === 401 || r.status === 403)
      throw Object.assign(new Error('Gemini no aceptó tu clave. Revísala en http://localhost:4311 (' + msg + ')'), {code: 'clave'});
    if (r.status === 404) { muertos.add(m); continue; }              // modelo retirado: no volver a probarlo
    if (r.status === 429) { limite = true; ultimo = new Error('Llegaste al límite gratis de Gemini por ahora. Espera un minuto (o hasta mañana si es el límite diario).'); continue; }
    if (r.status >= 500) { ultimo = new Error('Gemini está saturado en este momento. Intenta de nuevo en un rato.'); if (m === ultimoBueno) ultimoBueno = ''; continue; }
    ultimo = new Error('Gemini: ' + msg);
  }
  throw Object.assign(ultimo || new Error('Gemini no respondió.'), {code: limite ? 'rate_limited' : 'error'});
}

async function opencode(prompt, imgs, json) {
  const id = Date.now();
  const files = imgs.map((im, i) => { const f = path.join(TMP, `img-${id}-${i}.png`); fs.writeFileSync(f, Buffer.from(im.b64, 'base64')); return f; });
  const pedido = path.join(TMP, `pedido-${id}.md`);
  fs.writeFileSync(pedido, (files.length ? `IMÁGENES ADJUNTAS (míralas antes de responder):\n${files.map(f => '- ' + f).join('\n')}\n\n` : '') + prompt +
    (json ? '\n\nTu respuesta completa debe ser SOLO el objeto JSON pedido.' : '') + '\n\nResponde directamente con el resultado final. No edites archivos ni ejecutes comandos.');
  const r = await run(CFG.opencode || 'opencode', ['run', q(`Lee el archivo ${pedido} y cumple exactamente lo que pide.`), ...files.flatMap(f => ['-f', q(f)])]);
  [pedido, ...files].forEach(f => fs.rm(f, () => {}));
  const text = r.out.replace(/\x1b\[[0-9;?]*[ -\/]*[@-~]/g, '').replace(/\r/g, '').trim();
  if (!text) throw new Error('OpenCode no respondió: ' + r.err.slice(-300));
  return text;
}

async function preguntar({prompt = '', images = [], screen = false, json = false}) {
  const imgs = images.slice(0, 8).map(b64 => ({b64, mime: 'image/jpeg'}));
  let nota = '';
  if (screen) {
    const c = await captura();
    if (c) { imgs.unshift({b64: c.b64, mime: 'image/jpeg'}); nota = `\n\nLa PRIMERA imagen es una captura de la pantalla de la alumna en este momento (ventana: "${c.titulo || 'pantalla completa'}"). Mírala con atención: di en una frase qué ves (programa, menú o cuadro abierto, valores), si hay un error dónde está y por qué, y cómo corregirlo paso a paso con los nombres de botones y menús como aparecen en su programa. Si la captura no muestra lo necesario, dile qué abrir y que vuelva a preguntar.`; }
  }
  const full = prompt + nota;
  return CFG.motor === 'opencode' ? opencode(full, imgs, json) : gemini(full, imgs, json);
}

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const pagina = (msg = '') => `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Ayudante del Instructor</title>
<style>body{font:16px/1.5 system-ui,sans-serif;background:#F6F3EC;color:#1E211E;max-width:640px;margin:40px auto;padding:0 20px}h1{font:600 28px Georgia,serif}label{display:block;margin:14px 0 4px;font-weight:600}input,select{width:100%;padding:10px;font:inherit;border:1px solid #C9C0AD;background:#fff;box-sizing:border-box}button{margin-top:18px;padding:11px 20px;font:inherit;font-weight:600;background:#B44A2D;color:#fff;border:0;cursor:pointer}.ok{background:#E3EDE5;padding:10px 14px;border-left:4px solid #4E6B57}.muted{color:#4E4C45;font-size:14px}ol li{margin:6px 0}</style>
<h1>Ayudante del Instructor</h1>
<p class="ok">${listo() ? '✔ Listo. Deja esta ventana negra del Ayudante abierta y vuelve a <a href="https://landco.com.co">landco.com.co</a>.' : 'Falta un paso: pega tu clave de Gemini abajo y guarda.'}</p>
${msg ? `<p><b>${esc(msg)}</b></p>` : ''}
<form method="post" action="/config">
<label>Motor de IA</label><select name="motor"><option value="gemini" ${CFG.motor === 'gemini' ? 'selected' : ''}>Gemini de Google (gratis con tu clave)</option><option value="opencode" ${CFG.motor === 'opencode' ? 'selected' : ''}>OpenCode (si ya lo tienes instalado)</option></select>
<label>Clave de Gemini</label><input name="claveGemini" type="password" autocomplete="off" placeholder="${CFG.claveGemini ? 'Guardada · escribe otra solo si la quieres cambiar' : 'Empieza por AIza…'}">
<p class="muted">Cómo sacarla (2 minutos): <ol class="muted"><li>Entra a <a href="https://aistudio.google.com/apikey" target="_blank">aistudio.google.com/apikey</a> con tu cuenta de Google.</li><li>Pulsa <b>Create API key</b> y copia la clave.</li><li>Pégala aquí y pulsa Guardar. Se guarda solo en este computador.</li></ol></p>
<label>Modelo de Gemini</label><input name="modelo" value="${esc(CFG.modelo)}"><p class="muted">Déjalo en <b>auto</b>: el Ayudante elige solo un modelo gratis que esté respondiendo${ultimoBueno ? ' (ahora usa ' + esc(ultimoBueno) + ')' : ''}.</p>
${EMPAQUETADO && WIN ? `<label style="display:flex;gap:8px;align-items:center;font-weight:400"><input type="checkbox" name="inicio" style="width:auto" ${STARTUP && fs.existsSync(STARTUP) ? 'checked' : ''}> Abrir el Ayudante solo cada vez que prendo el computador</label>` : ''}
<label>Segundos para cambiar de ventana antes de la captura</label><input name="segundosEspera" type="number" min="2" max="20" value="${esc(CFG.segundosEspera)}">
<button>Guardar</button> <a href="/prueba" style="margin-left:14px">Probar la IA</a></form>
<p class="muted">Versión ${VERSION} · tu configuración está en ${esc(CFG_FILE)}</p></html>`;

function leerBody(req, max = 60e6) {
  return new Promise((ok, no) => {
    let n = 0; const parts = [];
    req.on('data', c => { n += c.length; if (n > max) { no(new Error('muy grande')); req.destroy(); } else parts.push(c); });
    req.on('end', () => ok(Buffer.concat(parts).toString('utf8')));
  });
}

http.createServer(async (req, res) => {
  const origin = req.headers.origin;
  const cors = origin && origenOk(origin) ? {'Access-Control-Allow-Origin': origin, 'Vary': 'Origin', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Private-Network': 'true'} : {};
  const send = (code, obj, type = 'application/json; charset=utf-8') => { res.writeHead(code, {'Content-Type': type, 'Cache-Control': 'no-store', ...cors}); res.end(typeof obj === 'string' ? obj : JSON.stringify(obj)); };
  if (!origenOk(origin)) return send(403, {error: 'origen no permitido'});
  if (req.method === 'OPTIONS') { res.writeHead(204, cors); return res.end(); }
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/api/health') return send(200, {ok: true, listo: listo(), motor: CFG.motor, version: VERSION, captura: WIN, espera: CFG.segundosEspera});
    if (url.pathname === '/api/ask' && req.method === 'POST') {
      if (!/application\/json/.test(req.headers['content-type'] || '')) return send(415, {error: 'tipo no válido'});
      if (!listo()) return send(400, {error: 'Falta configurar el Ayudante: abre http://localhost:4311 y pega tu clave de Gemini.', code: 'config'});
      const b = JSON.parse(await leerBody(req) || '{}');
      console.log(new Date().toLocaleTimeString(), b.screen ? '· Duda mirando tu pantalla' : b.images?.length ? `· Revisión con ${b.images.length} captura(s)` : '· Pregunta');
      try { return send(200, {text: await preguntar(b)}); }
      catch (e) { console.log('  Error:', e.message); return send(500, {error: e.message, code: e.code || 'error'}); }
    }
    if (url.pathname === '/config' && req.method === 'POST') {
      if (origin && !/localhost|127\.0\.0\.1/.test(origin)) return send(403, {error: 'solo desde este computador'});
      const f = new URLSearchParams(await leerBody(req, 1e5));
      const n = {...CFG, motor: f.get('motor') === 'opencode' ? 'opencode' : 'gemini', modelo: (f.get('modelo') || 'auto').trim(), segundosEspera: Math.max(2, Math.min(20, parseInt(f.get('segundosEspera')) || 5))};
      const k = (f.get('claveGemini') || '').trim(); if (k) n.claveGemini = k;
      CFG = n; guardarCfg(CFG); modelosCache = null;
      if (EMPAQUETADO && WIN) inicioWindows(f.get('inicio') === 'on');
      return send(200, pagina('Guardado.'), 'text/html; charset=utf-8');
    }
    if (url.pathname === '/prueba') {
      if (!listo()) return send(200, pagina('Primero pega y guarda tu clave.'), 'text/html; charset=utf-8');
      try { const t = await preguntar({prompt: 'Responde solo con la palabra: funcionando'}); return send(200, pagina('Prueba correcta. La IA respondió: ' + t.slice(0, 60)), 'text/html; charset=utf-8'); }
      catch (e) { return send(200, pagina('La prueba falló: ' + e.message), 'text/html; charset=utf-8'); }
    }
    if (url.pathname === '/') return send(200, pagina(), 'text/html; charset=utf-8');
    send(404, {error: 'no encontrado'});
  } catch (e) { send(500, {error: e.message}); }
}).on('error', e => {
  if (e.code === 'EADDRINUSE') { console.log('El Ayudante ya está abierto en otra ventana. Puedes cerrar esta.'); setTimeout(() => process.exit(0), 6000); }
  else console.log(e.message);
}).listen(PORT, '127.0.0.1', () => {
  console.log('==============================================');
  console.log('  Ayudante del Instructor · versión ' + VERSION);
  console.log('  Listo en http://localhost:' + PORT);
  console.log('  Deja esta ventana abierta mientras usas el');
  console.log('  Instructor en landco.com.co. Para cerrarlo,');
  console.log('  cierra la ventana.');
  console.log('==============================================');
  if (!listo() && WIN) spawn('cmd', ['/c', 'start', '', 'http://localhost:' + PORT], {windowsHide: true, detached: true});
});
