'use strict';
/* =========================================================
   8. MÚSICA (tus canciones, guardadas en el celular)
   ========================================================= */
const Musica = {
  audio: new Audio(), lista: [], idx: -1, sonando: false, url: null, gain: null, duckT: null, _db: null,
  db() {
    return this._db ||= new Promise((res, rej) => {
      const r = indexedDB.open('shinobi-musica', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('pistas', { keyPath: 'id' });
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
  },
  async tx(modo, fn) {
    const db = await this.db();
    return new Promise((res, rej) => {
      const t = db.transaction('pistas', modo); let out; const r = fn(t.objectStore('pistas'));
      if (r) r.onsuccess = () => { out = r.result; };
      t.oncomplete = () => res(out); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
    });
  },
  async cargarLista() {
    try {
      const all = await this.tx('readonly', st => st.getAll());
      this.lista = (all || []).map(p => ({ id: p.id, nombre: p.nombre, tam: p.blob.size, orden: p.orden })).sort((a, b) => a.orden - b.orden);
    } catch (e) { this.lista = []; }
    pintarMusica();
  },
  async agregar(files) {
    let orden = this.lista.length ? Math.max(...this.lista.map(x => x.orden)) + 1 : 0, n = 0;
    for (const f of files) {
      if (!(f.type || '').startsWith('audio') && !/\.(mp3|m4a|aac|wav|ogg|opus|flac)$/i.test(f.name)) continue;
      try { await this.tx('readwrite', st => st.put({ id: uid('t'), nombre: f.name.replace(/\.[^.]+$/, ''), blob: f, orden: orden++ })); n++; }
      catch (e) { toast('No cabe más música en el celular.'); break; }
    }
    await this.cargarLista();
    toast(n ? '♪ ' + n + ' canción(es) añadidas' : 'No se añadió ningún audio');
  },
  async borrar(id) {
    const actual = this.lista[this.idx];
    if (actual && actual.id === id) { this.audio.pause(); this.audio.removeAttribute('src'); this.sonando = false; this.idx = -1; }
    await this.tx('readwrite', st => st.delete(id)); await this.cargarLista();
  },
  conectar() {
    if (this.gain || !Sonido.ctx) return;
    try { const src = Sonido.ctx.createMediaElementSource(this.audio); this.gain = Sonido.ctx.createGain(); src.connect(this.gain).connect(Sonido.ctx.destination); } catch (e) { this.gain = null; }
  },
  setVol(v) {
    if (this.gain) this.gain.gain.setTargetAtTime(v, Sonido.ctx.currentTime, 0.08);
    else this.audio.volume = v;
  },
  async play(i) {
    if (!this.lista.length) { toast('Añade canciones en el reproductor (♪)'); return; }
    if (YTM.actual) YTM.cerrar();
    Sonido.init(); this.conectar();
    this.idx = ((i % this.lista.length) + this.lista.length) % this.lista.length;
    const p = await this.tx('readonly', st => st.get(this.lista[this.idx].id));
    if (!p) return;
    if (this.url) URL.revokeObjectURL(this.url);
    this.url = URL.createObjectURL(p.blob); this.audio.src = this.url;
    this.setVol(S.ajustes.musica.volumen); sesionAudio();
    try { await this.audio.play(); this.sonando = true; } catch (e) { this.sonando = false; }
    if ('mediaSession' in navigator) {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({ title: p.nombre, artist: 'RXN KAGE' });
        navigator.mediaSession.setActionHandler('play', () => this.toggle());
        navigator.mediaSession.setActionHandler('pause', () => this.toggle());
        navigator.mediaSession.setActionHandler('nexttrack', () => this.sig());
        navigator.mediaSession.setActionHandler('previoustrack', () => this.ant());
      } catch (e) { }
    }
    pintarMusica();
  },
  toggle() {
    if (this.idx < 0 || !this.audio.src) { this.play(0); return; }
    Sonido.init();
    if (this.audio.paused) { this.audio.play().catch(() => { }); this.sonando = true; sesionAudio(); }
    else { this.audio.pause(); this.sonando = false; sesionAudio(); }
    pintarMusica();
  },
  sig() { const a = S.ajustes.musica.aleatorio && this.lista.length > 1; let i = this.idx + 1; if (a) { do { i = Math.floor(Math.random() * this.lista.length); } while (i === this.idx); } this.play(i); },
  ant() { if (this.audio.currentTime > 4) { this.audio.currentTime = 0; return; } this.play(this.idx - 1); },
  atenuar(seg) {
    const ahora=Date.now(); this.hasta=Math.max(this.hasta||0,ahora+seg*1000);seg=(this.hasta-ahora)/1000;
    YTM.atenuar(seg);
    if (!this.sonando || !S.ajustes.musica.atenuar) return;
    this.setVol(S.ajustes.musica.atenuado); clearTimeout(this.duckT);
    this.duckT=setTimeout(()=>{if(window.speechSynthesis?.speaking&&this.sonando)this.atenuar(.45);else this.setVol(S.ajustes.musica.volumen)},seg*1000);
  }
};
Musica.audio.addEventListener('ended', () => Musica.sig());
Musica.audio.addEventListener('pause', () => { if (!Musica.audio.ended) { Musica.sonando = false; pintarMusica(); } });
Musica.audio.addEventListener('play', () => { Musica.sonando = true; pintarMusica(); });

function pintarMusica() {
  const bar = $('#barMusica'), btn = $('#btnMusica');
  btn.classList.toggle('on', Musica.sonando || YTM.sonando);
  const t = Musica.lista[Musica.idx];
  if (!t || Timer.sq || YTM.actual) { bar.classList.add('hidden'); }
  else {
    bar.classList.remove('hidden');
    bar.innerHTML = `<div class="bar music"><div class="big">♪</div><div class="txt"><div class="ell b">${esc(t.nombre)}</div><div class="mut xs">${Musica.idx + 1} de ${Musica.lista.length}</div></div>
      <button data-act="mus-ant" aria-label="Anterior">⏮</button><button data-act="mus-toggle" aria-label="Reproducir o pausar">${Musica.sonando ? '⏸' : '▶'}</button><button data-act="mus-sig" aria-label="Siguiente">⏭</button></div>`;
  }
  const tm = $('#tmMus'); if (tm) tm.innerHTML = htmlMusTimer();
  if ($('#modal .mus-panel')) modalMusica();
}
const htmlMusTimer = () => !YTM.actual && Musica.lista.length ? `<button data-act="mus-ant">⏮</button><button data-act="mus-toggle">${Musica.sonando ? '⏸' : '▶'}</button><button data-act="mus-sig">⏭</button><span>${esc((Musica.lista[Musica.idx] || {}).nombre || 'Música')}</span>` : '';

/* ---------- YouTube dentro de la app (necesita internet) ----------
   Reproductor oficial (IFrame API). YouTube exige que quede visible y de al menos 200×200 px.
   Buscar dentro de la app usa tu propia clave de la API de YouTube Data (opcional, 100 búsquedas/día). */
const YTM = {
  player: null, listo: false, cargando: null, actual: null, sonando: false, duckT: null,
  online() { return navigator.onLine !== false; },
  api() {
    if (window.YT && window.YT.Player) return Promise.resolve();
    if (this.cargando) return this.cargando;
    this.cargando = new Promise((res, rej) => {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { if (prev) prev(); res(); };
      const sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; sc.async = true;
      sc.onerror = () => { this.cargando = null; rej(new Error('red')); };
      document.head.appendChild(sc);
      setTimeout(() => { if (!(window.YT && window.YT.Player)) { this.cargando = null; rej(new Error('tiempo')); } }, 15000);
    });
    return this.cargando;
  },
  async reproducir(item) {
    if (!this.online()) { toast('Sin conexión: usa tus canciones guardadas'); return; }
    if (Musica.sonando) { Musica.audio.pause(); Musica.sonando = false; }
    this.actual = { ...item }; S.musicaYT.ultimo = this.actual; guardar();
    $('#ytFlot').classList.remove('hidden'); document.body.classList.add('con-yt'); $('#ytTit').textContent = item.titulo || 'Cargando…';
    if (Timer.sq) { $('#ytFlot').classList.add('en-timer'); $('#timer').classList.add('con-yt'); }
    try { await this.api(); } catch (e) { toast('No se pudo conectar con YouTube'); this.cerrar(); return; }
    if (!this.player) {
      this.player = new YT.Player('ytPlayer', {
        width: '100%', height: '100%',
        playerVars: { playsinline: 1, rel: 0, autoplay: 1, origin: location.origin },
        events: { onReady: () => { this.listo = true; this._cargar(); }, onStateChange: e => this._estado(e), onError: e => this._error(e) }
      });
    } else if (this.listo) this._cargar();
    pintarMusica();
  },
  _cargar() {
    const a = this.actual; if (!a || !this.player) return;
    try {
      if (a.lista) this.player.loadPlaylist({ list: a.lista, listType: 'playlist', index: 0 });
      else this.player.loadVideoById(a.id);
      this.player.setVolume(Math.round(S.ajustes.musica.volumen * 100));
    } catch (e) { }
  },
  _estado(e) {
    this.sonando = e.data === 1;
    if (this.sonando && this.actual) {
      try {
        const d = this.player.getVideoData();
        if (d && d.title) {
          this.actual.titulo = d.title; $('#ytTit').textContent = d.title;
          const fav = S.musicaYT.favoritos.find(f => f.id === this.actual.id && f.lista === this.actual.lista);
          if (fav && fav.auto) { fav.titulo = (fav.lista ? 'Lista · ' : '') + d.title; delete fav.auto; guardar(); }
        }
      } catch (_) { }
    }
    pintarMusica();
  },
  _error(e) {
    const c = e.data;
    toast(c === 101 || c === 150 ? 'Este video no permite reproducirse fuera de YouTube. Prueba otro.' : c === 153 ? 'YouTube no reconoció la app: ábrela desde su dirección web.' : c === 100 ? 'Video no disponible.' : 'No se pudo reproducir este video.');
    if (this.actual && this.actual.lista) { try { this.player.nextVideo(); } catch (_) { } }
  },
  pausar() { try { if (this.player && this.listo) this.player.pauseVideo(); } catch (e) { } },
  cerrar() {
    try { if (this.player && this.listo) this.player.stopVideo(); } catch (e) { }
    this.sonando = false; this.actual = null;
    $('#ytFlot').classList.add('hidden'); $('#ytFlot').classList.remove('en-timer'); document.body.classList.remove('con-yt'); $('#timer').classList.remove('con-yt');
    pintarMusica();
  },
  atenuar(seg) {
    if (!this.sonando || !S.ajustes.musica.atenuar || !this.player) return;
    try { this.player.setVolume(Math.round(S.ajustes.musica.atenuado * 100)); } catch (e) { }
    clearTimeout(this.duckT);
    this.duckT = setTimeout(() => { try { this.player.setVolume(Math.round(S.ajustes.musica.volumen * 100)); } catch (e) { } }, seg * 1000);
  },
  async buscar(q) {
    const key = (S.ajustes.ytKey || '').trim(); if (!key) return null;
    const u = 'https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoEmbeddable=true&maxResults=10&q=' + encodeURIComponent(q) + '&key=' + encodeURIComponent(key);
    const r = await fetch(u), j = await r.json();
    if (!r.ok) throw new Error((j.error && j.error.errors && j.error.errors[0] && j.error.errors[0].reason) || 'error');
    return (j.items || []).map(it => ({ id: it.id.videoId, titulo: decodeHTML(it.snippet.title), canal: decodeHTML(it.snippet.channelTitle), thumb: it.snippet.thumbnails && it.snippet.thumbnails.default && it.snippet.thumbnails.default.url }));
  }
};
function decodeHTML(t) { const x = document.createElement('textarea'); x.innerHTML = t || ''; return x.value; }
function parseYT(txt) {
  try {
    const t = String(txt || '').trim();
    if (/^[\w-]{11}$/.test(t)) return { id: t };
    if (!/youtu/i.test(t)) return null;
    const u = new URL(/^https?:/i.test(t) ? t : 'https://' + t), h = u.hostname.replace(/^(www|m|music)\./, '');
    const lista = u.searchParams.get('list'); let id = null;
    if (h === 'youtu.be') id = u.pathname.slice(1, 12);
    else if (h.endsWith('youtube.com')) id = u.searchParams.get('v') || (u.pathname.match(/\/(shorts|embed|live)\/([\w-]{11})/) || [])[2] || null;
    else return null;
    return id || lista ? { id, lista } : null;
  } catch (e) { return null; }
}
async function buscarYT(q) {
  q = String(q || '').trim(); if (!q) return;
  const link = parseYT(q);
  if (link) { UI.ytQ = ''; YTM.reproducir({ ...link, titulo: link.lista ? 'Lista de YouTube' : 'Video de YouTube' }); modalMusica(); return; }
  UI.ytQ = q;
  if (!(S.ajustes.ytKey || '').trim()) { window.open('https://www.youtube.com/results?search_query=' + encodeURIComponent(q), '_blank', 'noopener'); modalMusica(); return; }
  try { toast('Buscando…'); UI.ytRes = await YTM.buscar(q); if (!UI.ytRes.length) toast('Sin resultados'); }
  catch (e) { toast(/quota/i.test(e.message) ? 'Se agotó el cupo diario de búsquedas de tu clave (100 al día)' : 'No se pudo buscar: revisa tu clave de YouTube en Ajustes'); }
  modalMusica();
}
function guardarFav(item) {
  const F = S.musicaYT.favoritos;
  if (F.some(f => f.id === item.id && f.lista === item.lista)) { toast('Ya está en favoritos'); return; }
  const generico = !item.titulo || /^(Video|Lista) de YouTube$/.test(item.titulo);
  F.push({ id: item.id || null, lista: item.lista || null, titulo: generico ? (item.lista ? 'Lista de YouTube' : 'Video de YouTube') : item.titulo, auto: generico || undefined });
  guardar(); toast('★ Guardado en favoritos');
}
window.addEventListener('online', () => { toast('📶 Conexión recuperada: música en línea disponible'); if ($('#modal .mus-panel')) modalMusica(); });
window.addEventListener('offline', () => { toast('📴 Sin conexión: usa tus canciones guardadas'); if ($('#modal .mus-panel')) modalMusica(); });

