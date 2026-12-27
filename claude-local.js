// Reemplaza las funciones de claude.ai por versiones locales:
//  - sample  -> OpenCode (a través de server.js)
//  - db/user -> archivo datos.json en tu computador
//  - tts     -> voz del navegador
//  - dictation -> dictado del navegador (Edge o Chrome)
(function () {
  const blobToB64 = b => new Promise((ok, no) => {
    if (typeof b === 'string') return ok(b.replace(/^data:[^,]+,/, ''));
    const r = new FileReader();
    r.onload = () => ok(String(r.result).replace(/^data:[^,]+,/, ''));
    r.onerror = no; r.readAsDataURL(b);
  });

  // En internet (landco.com.co) no hay servidor con OpenCode: la IA solo funciona en el computador (iniciar.bat)
  const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  window.INSTRUCTOR_WEB = !LOCAL;
  if (!LOCAL) document.documentElement.classList.add('web');   // oculta "mirar mi pantalla", que solo sirve en el computador
  const offline = () => Object.assign(new Error('Esta parte usa la IA del instructor y solo funciona en la versión de tu computador: abre iniciar.bat y entra a http://localhost:4310.'), {code: 'offline'});

  async function ask(prompt, opts = {}, json = false) {
    if (!LOCAL) throw offline();
    const images = await Promise.all((opts.images || []).map(blobToB64));
    const res = await fetch('/api/ask', {
      method: 'POST', headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({prompt, json, images, screen: !!opts.screen})
    });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) { const e = new Error(j.error || 'Error de OpenCode'); e.code = j.code || 'error'; throw e; }
    if (!j.text) throw offline();
    return j.text;
  }

  function parseJSON(t) {
    const s = String(t).replace(/```(?:json)?/g, '');
    const a = s.indexOf('{'), b = s.lastIndexOf('}');
    if (a < 0 || b < a) throw new Error('La respuesta no trae JSON');
    return JSON.parse(s.slice(a, b + 1));
  }

  const sample = async (prompt, opts = {}) => {
    const text = await ask(prompt, opts);
    try { opts.onText && opts.onText({text}); } catch (e) {}
    return {text};
  };
  sample.json = async (prompt, opts = {}) => parseJSON(await ask(prompt + '\n\nResponde SOLO con un objeto JSON válido, sin texto antes ni después.', opts, true));
  sample.limits = async () => ({images: {maxCount: 8}});

  // ---- datos: servidor local (datos.json) o localStorage en hosting estático
  const perfil = () => {
    const raw = (localStorage.getItem('instructor-user') || 'Santiago').trim() || 'Santiago';
    return raw;
  };
  const perfilSlug = () => perfil().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0, 40) || 'santiago';
  const localKey = () => 'instructor-db-' + perfilSlug();
  let cache = null; let useLocal = false; const listeners = [];
  const load = async () => {
    if (cache) return cache;
    try {
      const r = await fetch('/api/db?user=' + encodeURIComponent(perfilSlug()));
      if (!r.ok) throw new Error('no api');
      cache = await r.json();
      return cache;
    } catch (e) {
      useLocal = true;
      try { cache = JSON.parse(localStorage.getItem(localKey()) || '{}'); } catch (e2) { cache = {}; }
      return cache;
    }
  };
  const emit = () => { const docs = Object.entries(cache).map(([id, d]) => ({id, data: () => d})); listeners.forEach(f => f({docs})); };
  const persist = async (payload) => {
    if (useLocal) { localStorage.setItem(localKey(), JSON.stringify(cache)); return; }
    try {
      const r = await fetch('/api/db?user=' + encodeURIComponent(perfilSlug()), {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(payload)});
      if (!r.ok) throw new Error('no api');
    } catch (e) {
      useLocal = true;
      localStorage.setItem(localKey(), JSON.stringify(cache));
    }
  };
  const db = {
    doc(path) {
      const id = path.split('/').pop();
      return {
        async set(data) { await load(); cache[id] = data; emit(); await persist({id, data, user: perfilSlug()}); },
        async delete() { await load(); delete cache[id]; emit(); await persist({id, delete: true, user: perfilSlug()}); }
      };
    },
    collection() { return {onSnapshot(ok, fail) { listeners.push(ok); load().then(emit).catch(fail); return () => {}; }}; }
  };
  const user = {id: async () => perfilSlug(), name: async () => perfil()};

  // ---- voz
  const tts = window.speechSynthesis ? (() => {
    let lineCb = null, stateCb = null, stopped = false;
    const voiceFor = lang => speechSynthesis.getVoices().find(v => v.lang.toLowerCase().startsWith(lang));
    return {
      speak(input, o = {}) {
        stopped = false; speechSynthesis.cancel();
        const lines = Array.isArray(input) ? input : [{text: String(input), language: o.language || 'es'}];
        return lines.reduce((p, l) => p.then(() => new Promise((ok, no) => {
          if (stopped) return no(new Error('stopped'));
          const u = new SpeechSynthesisUtterance(l.text || '');
          const lang = l.language || o.language || 'es'; u.lang = lang === 'en' ? 'en-US' : 'es-CO';
          const v = voiceFor(lang); if (v) u.voice = v;
          u.onstart = () => { lineCb && lineCb({id: l.id}); stateCb && stateCb({state: 'speaking'}); };
          u.onend = ok; u.onerror = () => ok();
          speechSynthesis.speak(u);
        })), Promise.resolve()).then(() => { stateCb && stateCb({state: 'idle'}); });
      },
      stop() { stopped = true; speechSynthesis.cancel(); stateCb && stateCb({state: 'idle', reason: 'viewer_stopped'}); },
      onLine(f) { lineCb = f; }, onState(f) { stateCb = f; }
    };
  })() : null;

  // ---- dictado
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const dictation = SR ? (() => {
    let rec = null, fin = null, st = null;
    return {
      async start() {
        rec = new SR(); rec.lang = 'es-CO'; rec.continuous = true; rec.interimResults = false;
        rec.onresult = e => { for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) fin && fin({text: e.results[i][0].transcript}); };
        rec.onstart = () => st && st({state: 'listening'});
        rec.onend = () => st && st({state: 'idle'});
        rec.onerror = e => { if (e.error === 'not-allowed') { const x = new Error('sin permiso'); x.code = 'not_granted'; throw x; } };
        rec.start();
      },
      async stop() { rec && rec.stop(); },
      onFinal(f) { fin = f; }, onState(f) { st = f; }
    };
  })() : null;

  const caps = {sample, db, user, tts, dictation};
  window.claude = {use: async name => caps[name] || null};
})();
