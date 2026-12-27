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

  // En internet (landco.com.co) la IA y la captura las da el Ayudante, un programa pequeño que corre en tu computador (puerto 4311).
  // En la versión local (iniciar.bat, localhost:4310) las da server.js como siempre.
  const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const AYU = 'http://localhost:4311';
  window.INSTRUCTOR_WEB = !LOCAL;
  if (!LOCAL) document.documentElement.classList.add('web');   // sin Ayudante se oculta "mirar mi pantalla"
  let ayuP = null;
  const probe = () => ayuP || (ayuP = fetch(AYU + '/api/health', {cache: 'no-store', signal: AbortSignal.timeout ? AbortSignal.timeout(2000) : undefined})
    .then(r => r.ok ? r.json() : null).catch(() => null)
    .then(h => { window.INSTRUCTOR_AYUDANTE = h; if (h) try { localStorage.setItem('instructor-ayudante', '1'); } catch (e) {} document.documentElement.classList.toggle('web', !(h && h.captura)); if (!h || !h.listo) ayuP = null; try { window.dispatchEvent(new Event('ayudante')); } catch (e) {} return h; }));
  // solo se busca al cargar si ya se usó antes (así nadie ve el aviso de red local sin necesitarlo)
  window.INSTRUCTOR_AYUDANTE_LISTO = LOCAL ? Promise.resolve({local: true, listo: true}) : (localStorage.getItem('instructor-ayudante') ? probe() : Promise.resolve(null));
  const offline = (h) => Object.assign(new Error(h ? 'Falta un paso en el Ayudante: abre http://localhost:4311 en este computador, pega tu clave de Gemini y guarda.' : 'Esta parte usa la IA del instructor: instala y abre el Ayudante en tu computador (te mostramos cómo).'), {code: 'offline'});

  function showInstall(h){
    let d = document.getElementById('ayuDlg');
    if (!d) {
      d = document.createElement('dialog'); d.id = 'ayuDlg'; d.className = 'perfil-dlg';
      document.body.appendChild(d);
      d.addEventListener('click', e => { if (e.target.closest('[data-ayu-close]')) d.close(); if (e.target.closest('[data-ayu-retry]')) { ayuP = null; probe().then(x => { if (x && x.listo) { d.close(); window.dispatchEvent(new Event('ayudante')); } else showInstall(x); }); } });
    }
    d.innerHTML = h
      ? '<h3 style="margin:0 0 8px">Casi listo: falta tu clave</h3><p>El Ayudante ya está abierto, pero le falta la clave de Gemini.</p><ol><li>Abre <a href="' + AYU + '" target="_blank" rel="noopener">localhost:4311</a> en este computador.</li><li>Sigue los pasos para sacar tu clave gratis y pégala.</li><li>Guarda y vuelve aquí.</li></ol><div class="bar" style="margin-top:14px"><button class="main" type="button" data-ayu-retry>Ya lo hice</button><button type="button" data-ayu-close>Cerrar</button></div>'
      : '<h3 style="margin:0 0 8px">Activa tu instructor con IA</h3><p>Las lecciones, las dudas, las revisiones y "mirar mi pantalla" las hace el <b>Ayudante</b>, un programa pequeño para Windows que corre en tu computador.</p><ol><li><a href="https://github.com/santiagol17/instructor-civil-landco/releases/latest/download/InstructorAyudante.exe">Descarga el Ayudante</a> (Windows, 58 MB).</li><li>Ábrelo. Si Windows muestra "Windows protegió tu PC", pulsa <b>Más información → Ejecutar de todas formas</b> (el programa no tiene firma comercial).</li><li>Se abre una página para pegar tu clave gratis de Gemini. Guárdala.</li><li>Deja abierta la ventana negra del Ayudante y pulsa <b>Ya lo abrí</b>. Si el navegador pregunta si landco.com.co puede acceder a dispositivos de tu red local, pulsa <b>Permitir</b>: así habla con el Ayudante.</li></ol><p class="muted" style="font-size:13px">El Ayudante solo atiende a landco.com.co y a tu computador. Las capturas no se guardan.</p><div class="bar" style="margin-top:14px"><button class="main" type="button" data-ayu-retry>Ya lo abrí</button><button type="button" data-ayu-close>Ahora no</button></div>';
    if (!d.open) d.showModal();
  }
  window.INSTRUCTOR_AYUDANTE_GUIA = () => probe().then(h => { if (!h || !h.listo) showInstall(h); });

  async function ask(prompt, opts = {}, json = false) {
    let base = '';
    if (!LOCAL) {
      const h = await probe();
      if (!h || !h.listo) { showInstall(h); throw offline(h); }
      base = AYU;
    }
    const images = await Promise.all((opts.images || []).map(blobToB64));
    const res = await fetch(base + '/api/ask', {
      method: 'POST', headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({prompt, json, images, screen: !!opts.screen})
    }).catch(() => { ayuP = null; throw offline(); });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) { const e = new Error(j.error || 'Error del instructor'); e.code = j.code === 'config' ? 'offline' : (j.code || 'error'); if (j.code === 'config') showInstall({}); throw e; }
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
          const lang = l.language || o.language || 'es'; u.lang = lang === 'en' ? 'en-US' : lang === 'de' ? 'de-DE' : 'es-CO';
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
        rec = new SR(); rec.lang = window.INSTRUCTOR_CARRERA === 'idiomas' ? 'de-DE' : 'es-CO'; rec.continuous = true; rec.interimResults = false;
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
