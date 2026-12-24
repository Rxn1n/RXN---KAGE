'use strict';
/* =========================================================
   6. SONIDO, VIBRACIÓN, VOZ Y PANTALLA ENCENDIDA
   ========================================================= */
const Sonido = {
  ctx: null,
  init() {
    try {
      if (!this.ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; this.ctx = new AC(); }
      if (this.ctx.state === 'suspended') this.ctx.resume();
      sesionAudio();
    } catch (e) { }
  },
  tono(f, dur, { tipo = 'sine', vol = 0.3, at = 0 } = {}) {
    if (!S.ajustes.sonido || !this.ctx) return;
    const c = this.ctx, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = tipo; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.05);
  },
  campana(veces = 1) {
    Musica.atenuar(1.2 + veces * 0.45);
    for (let k = 0; k < veces; k++) { const at = k * 0.42; [[660, .35, 1.6], [1320, .14, 1.1], [1822, .09, .8], [3564, .04, .4]].forEach(([f, v, d]) => this.tono(f, d, { vol: v, at })); }
  },
  clack() { Musica.atenuar(0.8); this.tono(1900, 0.05, { tipo: 'square', vol: 0.18 }); this.tono(1700, 0.05, { tipo: 'square', vol: 0.18, at: 0.14 }); },
  pip(alto = false) { Musica.atenuar(0.5); this.tono(alto ? 1320 : 880, 0.13, { vol: 0.32 }); },
  rafaga() { Musica.atenuar(1); [0, 0.12, 0.24].forEach(at => this.tono(1560, 0.08, { tipo: 'square', vol: 0.2, at })); },
  tick() { this.tono(2300, 0.035, { tipo: 'triangle', vol: 0.22 }); },
  // tambor taiko sintetizado (sube la energía en inicios y finales)
  taiko(vol = 0.9, at = 0) {
    if (!S.ajustes.sonido || !this.ctx || S.ajustes.voz.tambores === false) return;
    try {
      const c = this.ctx, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(46, t + 0.32);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.55);
      if (!this._ruido) { const b = c.createBuffer(1, Math.floor(c.sampleRate * 0.2), c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3); this._ruido = b; }
      const n = c.createBufferSource(), f = c.createBiquadFilter(), gn = c.createGain(); n.buffer = this._ruido; f.type = 'lowpass'; f.frequency.value = 900; gn.gain.value = vol * 0.45;
      n.connect(f).connect(gn).connect(c.destination); n.start(t);
    } catch (e) { }
  },
  doble() { Musica.atenuar(1); this.taiko(0.85, 0); this.taiko(0.95, 0.24); },
  redoble(seg = 2) { Musica.atenuar(seg + 0.6); let at = 0, k = 0; while (at < seg) { this.taiko(0.3 + 0.5 * (at / seg), at); at += Math.max(0.07, 0.3 - k * 0.025); k++; } this.taiko(1, seg + 0.06); }
};
// En iPhone, el modo «ambient» obedece al interruptor de silencio y apaga TODO el audio de la app.
// Por defecto usamos «playback»: suena aunque el iPhone esté en silencio (como una app de música).
function reanudarAudio() {
  try { const c = Sonido.ctx; if (c && c.state !== 'running') c.resume(); } catch (e) { }
  try { if (Musica.sonando && Musica.audio && Musica.audio.paused) Musica.audio.play().catch(() => { }); } catch (e) { }
}
function sesionAudio() { try { if (navigator.audioSession) navigator.audioSession.type = S && S.ajustes.audio && S.ajustes.audio.mezclar ? 'ambient' : 'playback'; } catch (e) { } }
// WAV de silencio de 0,5 s: en iOS antiguos (sin audioSession), reproducirlo en bucle hace que el audio web ignore el modo silencio
const WAV_SILENCIO = (() => { const n = 4000, b = new ArrayBuffer(44 + n * 2), v = new DataView(b), w = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 16000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
  let bin = ''; new Uint8Array(b).forEach(x => bin += String.fromCharCode(x)); return 'data:audio/wav;base64,' + btoa(bin); })();
const AudioIOS = {
  listo: false, silencio: null,
  // se llama en cada toque: desbloquea y reactiva el audio (iOS lo suspende o «interrumpe» al bloquear la pantalla o cambiar de app)
  desbloquear() {
    try {
      Sonido.init(); sesionAudio();
      const c = Sonido.ctx;
      if (c && c.state !== 'running') c.resume();
      if (!this.listo && c) {
        const b = c.createBuffer(1, 1, 22050), src = c.createBufferSource(); src.buffer = b; src.connect(c.destination); src.start(0);
        this.listo = true;
      }
      if (!navigator.audioSession && !(S.ajustes.audio && S.ajustes.audio.mezclar) && /iP(hone|ad|od)|Macintosh/.test(navigator.userAgent) && 'ontouchend' in document) {
        if (!this.silencio) { this.silencio = new Audio(WAV_SILENCIO); this.silencio.loop = true; this.silencio.setAttribute('playsinline', ''); }
        if (this.silencio.paused) this.silencio.play().catch(() => { });
      }
    } catch (e) { }
  },
  vozLista: false, vozHablo: false,
  // en iPhone la voz queda bloqueada hasta que se habla dentro de un toque real (touchend o click)
  desbloquearVoz() {
    if (this.vozLista || !('speechSynthesis' in window)) return;
    try {
      if (speechSynthesis.speaking || speechSynthesis.pending) return;
      const u = new SpeechSynthesisUtterance('.'); u.volume = 0.01; u.rate = 2; u.pitch = 0.6;
      u.onstart = () => { this.vozLista = true; };
      u.onend = () => { this.vozLista = true; };
      if (Voz.voz) { u.voice = Voz.voz; u.lang = Voz.voz.lang; } else u.lang = 'es-ES';
      speechSynthesis.speak(u);
    } catch (e) { }
  },
  estado() {
    const c = Sonido.ctx;
    return { contexto: c ? c.state : 'sin iniciar', sesion: navigator.audioSession ? navigator.audioSession.type : 'no disponible', voces: Voz.voces().length, voz: Voz.voz ? Voz.voz.name : 'ninguna', habla: this.vozHablo ? 'sí' : 'no', app: matchMedia('(display-mode: standalone)').matches || navigator.standalone ? 'instalada' : 'navegador' };
  },
  async prueba() {
    this.desbloquear();
    // la voz se lanza dentro del toque (iPhone la bloquea si se llama más tarde)
    Voz.decir('Prueba de sonido. Si me escuchas, todo está listo.', { prio: 2, fijo: true });
    setTimeout(() => Sonido.campana(1), 3800);
    if (Musica.lista.length && !Musica.sonando) setTimeout(() => Musica.play(0), 6000);
    setTimeout(() => { const e = this.estado(); toast('Audio: ' + e.contexto + ' · sesión ' + e.sesion + ' · ' + e.voces + ' voces · ' + e.voz + ' · voz habló: ' + e.habla, 6000); }, 2500);
  }
};
['pointerdown', 'touchend', 'keydown'].forEach(ev => document.addEventListener(ev, () => AudioIOS.desbloquear(), { capture: true, passive: true }));
function vibrar(p) { try { if (S.ajustes.vibracion && navigator.vibrate) navigator.vibrate(p); } catch (e) { } }

// adivina si una voz del sistema es masculina o femenina por su nombre
const VOZ_M = /(jorge|juan|diego|carlos|pablo|ra[uú]l|[aá]lvaro|dar[ií]o|gerardo|eddy|reed|rocko|grandpa|abuelo|enrique|miguel|andr[eé]s|alonso|tom[aá]s|jos[eé]|antonio|male\b|hombre|masculin)/i;
const VOZ_F = /(paulina|m[oó]nica|sabina|helena|laura|elvira|dalia|marisol|ang[eé]lica|isabela|paloma|soledad|luciana|francisca|carmen|luc[ií]a|elena|female|mujer|femenin|grandma|abuela|shelley|sandy|\bflo\b|google espa)/i;
const generoVoz = v => (!v ? '?' : VOZ_M.test(v.name) ? 'm' : VOZ_F.test(v.name) ? 'f' : '?');
const Voz = {
  voz: null, hablandoDesde: 0, _pick: null,
  voces() { try { return speechSynthesis.getVoices().filter(v => /^es/i.test(v.lang)); } catch (e) { return []; } },
  init() {
    if (!('speechSynthesis' in window)) return;
    this._pick = () => {
      const pref = S && S.ajustes.voz.nombre;
      const nota = v => (pref && v.name === pref ? 100 : 0) + (/(enhanced|premium|mejorad|natural|neural)/i.test(v.name) ? 20 : 0)
        + (/(paulina|m[oó]nica|jorge|juan|diego|sabina|google)/i.test(v.name) ? 10 : 0) + (/^es[-_](EC|MX|US|419|CO|PE|AR)/i.test(v.lang) ? 5 : 0) + (v.localService ? 2 : 0);
      this.voz = this.voces().sort((a, b) => nota(b) - nota(a))[0] || null;
    };
    this._pick(); speechSynthesis.onvoiceschanged = this._pick;
  },
  // prio 2 = aviso importante (puede cortar); prio 1 = combo o frase (no corta lo que se está diciendo)
  decir(txt, o = {}) {
    if (Array.isArray(txt)) txt = txt.filter(Boolean).join(' ');
    if (S.kage?.coach==='silencio'||!S.ajustes.voz.activa || !('speechSynthesis' in window) || !txt) return;
    try {
      if (Grab.sonando() && (o.prio ?? 1) < 2) return;
      if (speechSynthesis.speaking || speechSynthesis.pending) {
        if ((o.prio ?? 1) < 2 && Date.now() - this.hablandoDesde < 4000) return;
        speechSynthesis.cancel();
        setTimeout(() => this._hablar(txt, o), 90);   // en iPhone se pierde la frase si se habla justo tras cancelar
        return;
      }
      this._hablar(txt, o);
    } catch (e) { }
  },
  _hablar(txt, o) {
    try {
      const u = new SpeechSynthesisUtterance(txt), base = S.ajustes.voz.velocidad || 1.1;
      u.lang = this.voz ? this.voz.lang : 'es-ES'; if (this.voz) u.voice = this.voz;
      u.rate = Math.min(1.6, Math.max(0.7, (o.rate || base) * (o.fijo ? 1 : rnd(0.96, 1.07))));
      u.pitch=o.pitch||(S.kage.coach==='guerrero'?.91:S.kage.coach==='sensei'?.98:1);if(!o.rate&&S.kage.coach==='sensei')u.rate*=.94; u.volume = 1;
      u.onstart = () => { this.hablandoDesde = Date.now(); AudioIOS.vozHablo = true; };
      u.onend = u.onerror = () => { this.hablandoDesde = 0; reanudarAudio(); };
      this.hablandoDesde = Date.now();
      Musica.atenuar(1.2 + txt.length * 0.06);
      speechSynthesis.resume();
      speechSynthesis.speak(u);
    } catch (e) { }
  },
  // Algunos navegadores "congelan" la voz tras un rato: la reactivamos.
  vigilar() {
    try {
      if (!('speechSynthesis' in window)) return;
      if (speechSynthesis.paused) speechSynthesis.resume();
      if (speechSynthesis.speaking && this.hablandoDesde && Date.now() - this.hablandoDesde > 9000) { speechSynthesis.cancel(); this.hablandoDesde = 0; }
    } catch (e) { }
  }
};

/* =========================================================
   ENTRENADOR DE VOZ: personalidades, frases por momento,
   sin repetir, con entonación que sube con el esfuerzo.
   Variables: {a} apodo · {n} asalto · {t} total · {ej} ejercicio ·
   {sig} siguiente · {rango} rango actual · {r} rango nuevo.
   "|" separa partes que se dicen con énfasis distinto.
   ========================================================= */
const PERSONAS = {
  original: {
    nombre: 'Original', emoji: '🔊', desc: 'La voz de siempre.', pitch: 1, rate: 1, exP: 0, plano: true,
    lineas: {
      inicio: ['Prepárate'], asalto: ['¡Asalto {n}!'], ultimo: ['¡Asalto {n}!'], mitad: [], s30: ['¡Treinta segundos!'], s10: ['¡Diez! ¡Todo lo que tengas!'],
      descanso: ['Descanso. Respira profundo.', 'Buen asalto. Recupera.', 'Descanso. Suelta los hombros.'], descanso10: ['Diez segundos. Prepárate.'],
      rafaga: ['¡Ráfaga!'], finRafaga: ['Técnica'],
      animo: ['¡Manos arriba!', '¡Respira!', '¡Muévete!', '¡Eso es!', '¡Más rápido!', 'Barbilla abajo', '¡Vamos!', 'Vuelve a tu guardia', '¡Gira la cadera!', 'Pies activos', '¡Buen golpe!', 'Exhala en cada golpe'],
      fin: ['Terminado. Buen trabajo.', 'Bloque completado. Gran trabajo, shinobi.', 'Tiempo. Eso fue duro, bien hecho.'],
      ej: ['{ej}'], sig: ['Descanso. Sigue {sig}'], ultimaRonda: ['Última ronda'], ronda: ['Ronda {n}'], desahogo: ['Suelta todo'], serie: ['A trabajar'], rango: ['¡Felicidades! Ahora eres {r}']
    }
  },
  neutral: {
    nombre: 'Neutral', emoji: '🎙️', desc: 'Voz normal del celular. Claro y directo.', pitch: 1, rate: 1, exP: 0, plano: true,
    lineas: {
      inicio: ['Comenzamos.|Prepárate.', 'Empezamos.'], asalto: ['Asalto {n}.'], ultimo: ['Último asalto.'], mitad: ['Mitad del asalto.'],
      s30: ['Treinta segundos.'], s10: ['Diez segundos.'], descanso: ['Descanso.'], descanso10: ['Diez segundos.'], rafaga: ['Ráfaga.'], finRafaga: ['Técnica.'],
      animo: ['Bien.', 'Sigue así.', 'Respira.', 'Guardia arriba.', 'Buen ritmo.', 'Vamos.'], fin: ['Terminado.|Buen trabajo.'], ej: ['{ej}.'],
      sig: ['Descanso.|Sigue {sig}.'], ultimaRonda: ['Última ronda.'], ronda: ['Ronda {n}.'], desahogo: ['Golpeo libre.'], serie: ['Siguiente serie.'], rango: ['Has ascendido a {r}.']
    }
  },
  guerrero: {
    nombre: 'Guerrero', emoji: '⚔️', desc: 'Voz grave y seca. Pocas palabras, todas pesan.', pitch: 0.62, rate: 0.9, exP: 0, grave: true,
    lineas: {
      inicio: ['De pie, {a}.|Hoy se forja el acero.', 'Silencio.|Empieza la batalla.', 'Respira hondo.|Ahora, guerra.', 'El dolor es tu maestro.|Escúchalo.'],
      asalto: ['Asalto {n}.|A la guerra.', 'Asalto {n}.|Golpea con intención.', 'Asalto {n}.|Sin piedad.', 'Asalto {n}.|Que tiemble el saco.'],
      ultimo: ['Último asalto.|Aquí mueren las excusas.', 'El último.|Vacíalo todo.', 'Asalto final.|Gánate tu nombre.'],
      mitad: ['Mitad.|No retrocedas.', 'Mitad del camino.|Mantén la guardia.'],
      s30: ['Treinta segundos.|Aprieta.', 'Treinta.|El débil afloja. Tú no.', 'Treinta segundos.|Más duro.'],
      s10: ['¡Diez!|¡Todo!', '¡Diez segundos!|¡Destrúyelo!', '¡Diez!|¡Ahora, guerrero!'],
      descanso: ['Descansa.|La batalla no ha terminado.', 'Respira.|Recupera fuerzas.', 'Bien.|Prepárate para más.'],
      descanso10: ['Diez segundos.|En guardia.', 'De pie.|Vuelve a la batalla.'],
      rafaga: ['¡Ráfaga!', '¡Ahora!|¡Ráfaga!', '¡Desata todo!'],
      finRafaga: ['Técnica.', 'Controla.|Respira.'],
      animo: ['Más duro.', 'No te detengas.', 'Guardia arriba.', 'Golpea con el alma.', 'Eres acero.', 'El dolor pasa.|La gloria queda.', 'Sin miedo.', 'Aguanta.', 'Así se pelea.', 'Respira y ataca.', 'Nadie te va a regalar nada.', 'Un guerrero no se rinde.'],
      fin: ['Terminado.|Hoy fuiste un guerrero.', 'Batalla ganada, {a}.', 'Completo.|Que se note mañana.'],
      ej: ['{ej}.', '{ej}.|Ahora.', 'Siguiente:|{ej}.'],
      sig: ['Respira.|Viene {sig}.', 'Recupera.|Siguiente: {sig}.'],
      ultimaRonda: ['Última ronda.|Sin reservas.', 'La última.|Gánatela.'],
      ronda: ['Ronda {n}.', 'Ronda {n}.|Más duro.', '{n} de {t}.|Sigue.'],
      desahogo: ['Suéltalo.|Todo.', 'Que el saco pague.'],
      serie: ['De pie.|Siguiente serie.', 'A la barra.|Ahora.'],
      rango: ['Has ascendido a {r}.|Te lo ganaste en batalla.']
    }
  },
  sensei: {
    nombre: 'Sensei', emoji: '🧘', desc: 'Firme y sabio. Calma que exige.', pitch: 0.8, rate: 0.93, exP: 0.03, grave: true,
    lineas: {
      inicio: ['Respira. Hoy forjamos al shinobi.', 'Concéntrate, {a}.|La disciplina empieza ahora.', 'Mente fría, puños firmes.|Comenzamos.', 'Cada sesión es un paso hacia el kage.|Empecemos.'],
      asalto: ['Asalto {n}.|Técnica primero.', 'Asalto {n}.|Que cada golpe tenga intención.', 'Asalto {n}.|Respira y fluye.', 'Asalto {n}.|Pies ligeros, mente clara.'],
      ultimo: ['Último asalto.|Aquí se separa el guerrero del resto.', 'Asalto final, {a}.|Vacía el tanque con técnica.', 'El último.|Hazlo digno de tu rango.'],
      mitad: ['Mitad del camino.|Mantén la forma.', 'Vas a la mitad.|Respira por la nariz.', 'La mitad.|No sueltes la técnica.'],
      s30: ['Treinta segundos.|Sube el ritmo sin perder la guardia.', 'Treinta.|El cansancio miente. Sigue.', 'Treinta segundos.|Ahora se entrena la voluntad.'],
      s10: ['¡Diez!|¡Todo lo que tienes!', '¡Diez segundos!|¡Ahora, {a}!', '¡Diez!|¡Termina como un kage!'],
      descanso: ['Descanso.|Respira profundo, suelta los hombros.', 'Bien hecho.|Recupera, el siguiente viene más fuerte.', 'Descansa.|El guerrero también sabe recuperar.'],
      descanso10: ['Diez segundos.|Vuelve a tu centro.', 'Prepárate.|Diez segundos.'],
      rafaga: ['¡Ráfaga!', '¡Ráfaga, ahora!', '¡Velocidad!'],
      finRafaga: ['Técnica.', 'Respira.|Técnica.', 'Vuelve a tu ritmo.'],
      animo: ['Guardia arriba.', 'Respira.', 'Gira la cadera.', 'El dolor es temporal, la disciplina queda.', 'Así se forja el carácter.', 'Pies ligeros.', 'Uno más que ayer.', 'Mente tranquila, golpe fuerte.', 'Barbilla abajo.', 'Controla, no apresures.', 'Tu yo de mañana te lo agradece.'],
      fin: ['Terminado.|Hoy fuiste mejor que ayer.', 'Completo.|Inclínate ante tu esfuerzo, {a}.', 'Eso es disciplina.|Bien hecho.'],
      ej: ['{ej}.', '{ej}.|Forma perfecta.', 'Ahora:|{ej}.'],
      sig: ['Descansa.|Sigue {sig}.', 'Recupera.|Viene {sig}.'],
      ultimaRonda: ['Última ronda.|Hazla tu mejor ronda.', 'La última.|Con todo y con técnica.'],
      ronda: ['Ronda {n}.', 'Ronda {n}.|Respira.', '{n} de {t}.|Forma perfecta.'],
      desahogo: ['Suéltalo todo.|Pero con técnica.', 'Que el saco se lleve lo que pesa.'],
      serie: ['A trabajar.|Siguiente serie.', 'Descanso terminado.|Concéntrate.'],
      rango: ['Has ascendido a {r}.|Lo ganaste con disciplina.']
    }
  },
  hermano: {
    nombre: 'Hermano de batalla', emoji: '🔥', desc: 'Eufórico. Te grita como tu mejor compañero de gym.', pitch: 0.95, rate: 1.1, exP: 0.06,
    lineas: {
      inicio: ['¡Vamos, {a}!|¡Hoy se rompe todo!', '¡Arrancamos!|¡Modo bestia activado!', '¡Esto es lo tuyo!|¡A darle con todo!', '¡Llegó la hora!|¡Vamos, vamos!'],
      asalto: ['¡Asalto {n}!|¡Vamos, vamos!', '¡Asalto {n}!|¡Dale duro!', '¡Asalto {n}, {a}!|¡A romperla!', '¡Asalto {n}!|¡Con todo!'],
      ultimo: ['¡Último asalto!|¡Lo dejas todo aquí!', '¡El último, {a}!|¡Que se sienta!', '¡Asalto final!|¡Esto es tuyo!'],
      mitad: ['¡Ya vas a la mitad!|¡No aflojes!', '¡Mitad!|¡Vas volando!', '¡La mitad!|¡Sigue así!'],
      s30: ['¡Treinta segundos!|¡Ahora sube!', '¡Treinta!|¡Más rápido, más fuerte!', '¡Treinta segundos!|¡No bajes!'],
      s10: ['¡Diez!|¡Todo, todo, todo!', '¡Diez segundos!|¡Vacíate!', '¡Diez!|¡No pares, no pares!', '¡Diez!|¡Remata, {a}!'],
      descanso: ['¡Esooo!|¡Qué asalto!', '¡Brutal, {a}!|Respira, que viene otro.', '¡Así se hace!|Recupera rápido.'],
      descanso10: ['¡Diez segundos!|¡Ponte listo!', '¡Arriba!|¡Ya volvemos!'],
      rafaga: ['¡Ráfaga!|¡Rápido, rápido!', '¡Ráfaga!|¡Suelta todo!', '¡Ahora!|¡Ráfaga!'],
      finRafaga: ['¡Eso!|Técnica.', '¡Bien!|Respira.', '¡Brutal!|Vuelve al ritmo.'],
      animo: ['¡Vamos!', '¡Eso, bestia!', '¡No te me rindas!', '¡Más fuerte!', '¡Tú puedes con esto!', '¡Así se pega!', '¡Sigue, sigue!', '¡Qué bárbaro!', '¡Vas increíble!', '¡Manos arriba, campeón!', '¡Respira y dale!', '¡Nadie te para!'],
      fin: ['¡Terminaste!|¡Eres una máquina!', '¡Lo lograste, {a}!|¡Qué orgullo!', '¡Completo!|¡Hoy subiste de nivel!'],
      ej: ['¡{ej}!|¡Dale!', '¡Vamos con {ej}!', '¡{ej}!|¡Con todo!'],
      sig: ['¡Bien!|Ahora viene {sig}.', '¡Respira!|Siguiente: {sig}.'],
      ultimaRonda: ['¡Última ronda!|¡Que sea la mejor!', '¡La última!|¡Vacía el tanque!'],
      ronda: ['¡Ronda {n}!|¡Vamos!', '¡{n} de {t}!|¡Dale!', '¡Otra!|¡Ronda {n}!', '¡Ronda {n}!|¡Sin parar!'],
      desahogo: ['¡Suelta todo!|¡Sácalo!', '¡Ahora sí!|¡Revienta ese saco!'],
      serie: ['¡Vamos!|¡Otra serie!', '¡Arriba!|¡A la barra!'],
      rango: ['¡Felicidades!|¡Ahora eres {r}!']
    }
  },
  rival: {
    nombre: 'Rival', emoji: '😈', desc: 'Te provoca y te reta a demostrar lo que vales.', pitch: 0.82, rate: 1.0, exP: 0.03, grave: true,
    lineas: {
      inicio: ['Tu rival ya está entrenando.|¿Y tú?', '{rango}, dices.|Veamos si es verdad.', '¿Listo?|Demuéstrame que no vienes a pasear.'],
      asalto: ['Asalto {n}.|No me decepciones.', 'Asalto {n}.|Te estoy mirando.', 'Asalto {n}.|¿Eso es todo lo que tienes?'],
      ultimo: ['Último asalto.|Aquí te rindes o me callas.', 'El último.|Gánatelo.'],
      mitad: ['Mitad.|Y ya estás cansado, ¿verdad?', 'Vas a la mitad.|Yo no aflojaría.'],
      s30: ['Treinta segundos.|¿Vas a aflojar ahora?', 'Treinta.|Los débiles bajan aquí. Tú no.'],
      s10: ['¡Diez!|¡Demuéstramelo!', '¡Diez segundos!|¡Cállame!', '¡Diez!|¡Ahora o nunca!'],
      descanso: ['No estuvo mal.|Pero puedes más.', 'Descansa.|Lo vas a necesitar.', 'Aceptable.|El siguiente, mejor.'],
      descanso10: ['Diez segundos.|Ni pienses en rendirte.', 'Se acaba el descanso.|Levántate.'],
      rafaga: ['¡Ráfaga!|¡Más rápido que eso!', '¡Ráfaga!|¡Sorpréndeme!'],
      finRafaga: ['Mejor.|Técnica.', 'Nada mal.|Respira.'],
      animo: ['¿Eso es todo?', 'Más rápido.', 'Te estás quedando.', 'Demuéstrame algo.', 'Tu rival no descansa.', 'Guardia arriba o caes.', 'Sigo esperando.', 'Ahí está. Así sí.', 'No bajes las manos.', 'Quiero verte sudar.'],
      fin: ['Terminaste.|Hoy te ganaste mi respeto.', 'Está bien, {a}.|Lo admito, eso fue duro.', 'Completado.|Mañana, más.'],
      ej: ['{ej}.|A ver qué tan rápido.', '{ej}.|Sin trampas.', 'Ahora {ej}.|Sorpréndeme.'],
      sig: ['Respira.|Viene {sig}.', 'Descansa poco.|Sigue {sig}.'],
      ultimaRonda: ['Última ronda.|Hazla bien o repítela.'],
      ronda: ['Ronda {n}.|Sin aflojar.', '{n} de {t}.|¿Cansado ya?', 'Otra.|Ronda {n}.'],
      desahogo: ['Golpea.|Como si fuera yo.', 'Suéltalo.|Todo.'],
      serie: ['Se acabó el descanso.|Levántate.', 'Otra serie.|No te escondas.'],
      rango: ['Así que ahora eres {r}.|Veamos si lo mantienes.']
    }
  }
};
const Coach = {
  bolsas: {}, ult: {},
  p() { return PERSONAS[S.ajustes.voz.persona] || PERSONAS.original; },
  frase(key, v = {}) {
    const per = S.ajustes.voz.persona in PERSONAS ? S.ajustes.voz.persona : 'original';
    const L = this.p().lineas[key] || PERSONAS.original.lineas[key]; if (!L || !L.length) return null;
    const id = per + key; let b = this.bolsas[id];
    if (!b || !b.length) { b = this.bolsas[id] = L.map((_, i) => i).sort(() => Math.random() - 0.5); if (b.length > 1 && b[b.length - 1] === this.ult[id]) b.unshift(b.pop()); }
    const i = b.pop(); this.ult[id] = i;
    const vars = Object.assign({ a: (S.ajustes.voz.apodo || '').trim() || 'shinobi', rango: (rangoActual() || {}).nombre || 'shinobi' }, v);
    return L[i].replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '').split('|').map(x => x.trim()).filter(Boolean);
  },
  prosodia(energia, i, txt) { const p = this.p(), ex = /[¡!]/.test(txt); if (p.plano) return { pitch: 1, rate: 1 }; if (p.grave) return { pitch: p.pitch - energia * 0.04 - (i ? 0.02 : 0), rate: p.rate * (1 + energia * 0.1) * (ex ? 1.05 : 1) }; return { pitch: p.pitch + energia * 0.09 + (ex ? p.exP : 0) + (i ? 0.04 : 0), rate: p.rate * (1 + energia * 0.1) * (ex ? 1.04 : 1) }; },
  factor() { return { poca: 0.45, normal: 1, mucha: 1.7 }[S.ajustes.voz.animo] ?? 1; },
  // dice una frase del momento; si grabaste esa frase con tu voz, suena la grabación
  decir(key, v, o = {}) {
    if (S.kage?.coach==='silencio' || (S.kage?.coach==='tactico' && ['animo','mitad','inicio','fin'].includes(key)) || !S.ajustes.voz.activa) return false;
    if (S.ajustes.voz.grabaciones !== false && Grab.tiene(key)) { if ((o.prio ?? 2) < 2 && (Grab.sonando() || speechSynthesis.speaking)) return false; Grab.play(key); return true; }
    const f = this.frase(key, v); if (!f) return false;
    Voz.decir(f.join(' '), Object.assign({ prio: 2 }, o)); return true;
  },
  demo() {
    Sonido.init(); const c = uno(['1-2-3b', '1-2-PD', 'S-2-3', 'TE-1-2-LD']);
    Voz.decir('¡Vamos! ' + comboVoz(c), { prio: 2 }); toast(c + ' → ' + comboNombre(c));
  }
};


/* ---------- Efecto «voz de guerrero» para grabaciones e importaciones ----------
   Baja el tono sin cambiar la duración (desplazamiento granular), refuerza los
   graves, satura un poco, comprime y añade eco de dojo. Todo en el celular. */
const curvaSat = k => { const n = 1024, c = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; c[i] = Math.tanh(k * x) / Math.tanh(k); } return c; };
const Efecto = {
  cache: new Map(), ir: null, activo: false, fuente: null,
  async decodificar(blob) { Sonido.init(); const ab = await blob.arrayBuffer(); return await new Promise((res, rej) => Sonido.ctx.decodeAudioData(ab, res, rej)); },
  async buffer(c) {
    const A = S.ajustes.voz, modo = A.efecto || 'guerrero', st = A.grave ?? -4, key = c.id + '|' + modo + '|' + st;
    if (this.cache.has(key)) return this.cache.get(key);
    let buf = await this.decodificar(c.blob);
    if (modo === 'guerrero' && st < 0) buf = this.grave(Sonido.ctx, buf, st);
    if (this.cache.size > 40) this.cache.clear();
    this.cache.set(key, buf); return buf;
  },
  // baja el tono conservando la duración: remuestreo + WSOLA (solapamiento alineado por similitud de onda)
  grave(ctx, buf, semis) {
    const r = Math.pow(2, semis / 12), sr = buf.sampleRate, len = buf.length;
    const inp = new Float32Array(len);
    for (let ch = 0; ch < buf.numberOfChannels; ch++) { const d = buf.getChannelData(ch); for (let i = 0; i < len; i++) inp[i] += d[i] / buf.numberOfChannels; }
    const L2 = Math.floor(len / r), y = new Float32Array(L2);
    for (let k = 0; k < L2; k++) { const q = k * r, j = Math.floor(q), f = q - j; y[k] = (inp[j] || 0) * (1 - f) + (inp[j + 1] || 0) * f; }
    const N = Math.round(sr * 0.03), Ha = N >> 1, tol = Math.round(sr * 0.012);
    const out = new Float32Array(len + N), ws = new Float32Array(len + N), win = new Float32Array(N);
    for (let i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1));
    let sig = 0;
    for (let o = 0, m = 0; o < len; o += Ha, m++) {
      const nom = Math.round(o / r); let best = Math.min(nom, Math.max(0, L2 - N - 1)), bc = -Infinity;
      if (m > 0) for (let d = -tol; d <= tol; d += 2) { const c0 = nom + d; if (c0 < 0 || c0 + N >= L2) continue; let sm = 0; for (let i = 0; i < N; i += 4) sm += y[c0 + i] * y[sig + i]; if (sm > bc) { bc = sm; best = c0; } }
      for (let i = 0; i < N; i++) { out[o + i] += (y[best + i] || 0) * win[i]; ws[o + i] += win[i]; }
      sig = Math.min(best + Ha, L2 - N - 1);
    }
    let pico = 0;
    for (let i = 0; i < len; i++) { out[i] = ws[i] > 1e-3 ? out[i] / ws[i] : 0; pico = Math.max(pico, Math.abs(out[i])); }
    const g = pico > 0 ? Math.min(4, 0.9 / pico) : 1, b = ctx.createBuffer(1, len, sr), d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = out[i] * g;
    return b;
  },
  impulso(ctx) {
    if (this.ir) return this.ir;
    const sr = ctx.sampleRate, n = Math.floor(sr * 1.3), ir = ctx.createBuffer(2, n, sr);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let lp = 0; for (let i = 0; i < n; i++) { lp = lp * 0.6 + (Math.random() * 2 - 1) * 0.4; d[i] = lp * Math.pow(1 - i / n, 3.2); } }
    return (this.ir = ir);
  },
  async reproducir(c) {
    Sonido.init(); const ctx = Sonido.ctx; if (!ctx) return false;
    const buf = await this.buffer(c);
    if (this.fuente) try { this.fuente.stop(); } catch (e) { }
    const src = ctx.createBufferSource(); src.buffer = buf;
    const salida = ctx.createGain(); salida.gain.value = 1.1; salida.connect(ctx.destination);
    if ((S.ajustes.voz.efecto || 'guerrero') === 'guerrero') {
      const ls = ctx.createBiquadFilter(); ls.type = 'lowshelf'; ls.frequency.value = 160; ls.gain.value = 7;
      const pk = ctx.createBiquadFilter(); pk.type = 'peaking'; pk.frequency.value = 2600; pk.Q.value = 0.9; pk.gain.value = 2.5;
      const hs = ctx.createBiquadFilter(); hs.type = 'highshelf'; hs.frequency.value = 7000; hs.gain.value = -6;
      const sat = ctx.createWaveShaper(); sat.curve = curvaSat(1.8); sat.oversample = '2x';
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -20; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.15;
      src.connect(ls).connect(pk).connect(hs).connect(sat).connect(comp);
      const seco = ctx.createGain(); seco.gain.value = 0.9; comp.connect(seco).connect(salida);
      const rev = ctx.createConvolver(); rev.buffer = this.impulso(ctx); const moj = ctx.createGain(); moj.gain.value = 0.28; comp.connect(rev).connect(moj).connect(salida);
    } else src.connect(salida);
    this.activo = true; this.fuente = src;
    src.onended = () => { if (this.fuente === src) { this.activo = false; this.fuente = null; } };
    src.start(); return true;
  }
};
// nombre de archivo → momento (inicio_1.mp3, s10-2.m4a, diez.mp3, animo3.wav…)
const ALIAS_GRAB = { inicio: 'inicio', empezar: 'inicio', comienzo: 'inicio', asalto: 'asalto', ronda: 'asalto', ultimo: 'ultimo', mitad: 'mitad', s30: 's30', treinta: 's30', '30': 's30', s10: 's10', diez: 's10', '10': 's10', rafaga: 'rafaga', descanso: 'descanso', animo: 'animo', fin: 'fin', final: 'fin', terminado: 'fin' };
function claveArchivo(nombre) {
  const base = String(nombre).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\.[a-z0-9]+$/, '');
  const tok = base.split(/[_\-\s.]+/)[0], sinNum = tok.replace(/\d+$/, '');
  return ALIAS_GRAB[tok] || ALIAS_GRAB[sinNum] || null;
}
const GUION = {
  inicio: ['De pie, guerrero. Hoy se forja el acero.', 'Silencio. Empieza la batalla.', 'Respira hondo. Ahora, guerra.'],
  asalto: ['¡A la guerra!', '¡Golpea con intención!', 'Sin piedad.', 'Que tiemble el saco.'],
  ultimo: ['Último asalto. Aquí mueren las excusas.', 'Asalto final. Gánate tu nombre.'],
  mitad: ['Mitad. No retrocedas.', 'Mitad del camino. Guardia arriba.'],
  s30: ['Treinta segundos. Aprieta.', 'Treinta. El débil afloja. Tú no.'],
  s10: ['¡Diez! ¡Todo lo que tienes!', '¡Diez segundos! ¡Destrúyelo!'],
  rafaga: ['¡Ráfaga! ¡Desata todo!', '¡Ahora! ¡Ráfaga!'],
  descanso: ['Descansa. La batalla no ha terminado.', 'Respira. Recupera fuerzas.'],
  animo: ['Más duro.', 'Eres acero.', 'Un guerrero no se rinde.', 'El dolor pasa. La gloria queda.', 'Sin miedo.', 'Aguanta.'],
  fin: ['Batalla ganada. Hoy fuiste un guerrero.', 'Terminado. Que se note mañana.']
};
function modalGuion() {
  modal(`<div class="row sb"><h2>📜 Guion de guerrero</h2><span class="row" style="gap:6px"><button class="btn sm ghost" data-act="grabar-voz">← Volver</button><button class="btn sm ghost" data-act="cerrar-modal">Cerrar</button></span></div>
    <p class="mut sm" style="margin:0 0 8px">Frases para grabar (tú o un amigo) o para generar con un generador de voz con IA eligiendo una voz masculina grave en español. Habla desde el pecho, despacio y sin gritar al micrófono: el efecto de guerrero pone la gravedad y el eco.</p>
    ${GRAB_KEYS.map(([k, t]) => `<div class="grab"><div class="gt"><b class="sm">${t}</b> <span class="mut xs">· archivo: ${k}_1.mp3, ${k}_2.mp3…</span>${(GUION[k] || []).map(f => `<div class="sm" style="margin-top:3px">«${esc(f)}»</div>`).join('')}</div></div>`).join('')}
    <p class="mut xs" style="margin:8px 0 0">Si nombras los archivos así, «📁 Importar pack» los coloca solos en su momento.</p>`);
}

/* ---------- Grabaciones propias (tu voz o la de un amigo) ---------- */
const GRAB_KEYS = [['inicio', 'Al empezar'], ['asalto', 'Inicio de asalto o ronda'], ['ultimo', 'Último asalto'], ['mitad', 'Mitad del asalto'], ['s30', 'Quedan 30 s'], ['s10', 'Quedan 10 s'], ['rafaga', '¡Ráfaga!'], ['descanso', 'Descanso'], ['animo', 'Ánimo (frases sueltas)'], ['fin', 'Al terminar']];
const Grab = {
  lista: {}, _db: null, rec: null, audio: new Audio(), url: null,
  db() {
    return this._db ||= new Promise((res, rej) => {
      const r = indexedDB.open('rxnkage-voz', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('clips', { keyPath: 'id' });
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
  },
  async tx(modo, fn) {
    const db = await this.db();
    return new Promise((res, rej) => {
      const t = db.transaction('clips', modo); let out; const r = fn(t.objectStore('clips'));
      if (r) r.onsuccess = () => { out = r.result; };
      t.oncomplete = () => res(out); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
    });
  },
  async cargar() {
    try { const all = await this.tx('readonly', st => st.getAll()); this.lista = {}; for (const c of all || []) (this.lista[c.key] ||= []).push({ id: c.id, dur: c.dur, ts: c.ts || 0 }); }
    catch (e) { this.lista = {}; }
  },
  total() { return Object.values(this.lista).reduce((a, l) => a + l.length, 0); },
  tiene(k) { return !!(this.lista[k] && this.lista[k].length); },
  sonando() { return Efecto.activo || (!this.audio.paused && !this.audio.ended); },
  async importar(files, clave) {
    let n = 0, sin = 0, malos = 0;
    for (const f of files) {
      if (!(f.type || '').startsWith('audio') && !/\.(mp3|m4a|aac|wav|ogg|opus|webm|mp4)$/i.test(f.name)) continue;
      const k = clave || claveArchivo(f.name); if (!k) { sin++; continue; }
      let dur = 3; try { dur = (await Efecto.decodificar(f)).duration; } catch (e) { malos++; continue; }
      if (dur > 15) { malos++; continue; }
      try { await this.tx('readwrite', x => x.put({ id: uid('v'), key: k, blob: f, dur, ts: Date.now(), importado: true })); n++; } catch (e) { toast('No cabe más audio en el celular.'); break; }
    }
    await this.cargar(); modalGrab();
    toast(n ? '🎙 ' + n + ' audio(s) importados' + (sin ? ' · ' + sin + ' sin momento reconocido' : '') + (malos ? ' · ' + malos + ' no válidos (máx. 15 s)' : '') : 'No se importó ningún audio' + (sin ? ': revisa los nombres (ej. s10_1.mp3)' : ''));
  },
  async play(k, id) {
    const L = this.lista[k]; if (!L || !L.length) return;
    try {
      const c = await this.tx('readonly', st => st.get(id || uno(L).id)); if (!c) return;
      try { speechSynthesis.cancel(); } catch (e) { }
      Musica.atenuar((c.dur || 3) + 1.2);
      try { if (await Efecto.reproducir(c)) return; } catch (e) { }
      if (this.url) URL.revokeObjectURL(this.url);
      this.url = URL.createObjectURL(c.blob); this.audio.src = this.url;
      await this.audio.play();
    } catch (e) { }
  },
  async grabar(k) {
    if (this.rec) { const otra = this.rec.k !== k; this.parar(); if (!otra) return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) { toast('Este navegador no permite grabar audio.'); return; }
    let st; try { st = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { toast('Necesito permiso del micrófono para grabar.'); return; }
    const mr = new MediaRecorder(st), partes = [], t0 = Date.now();
    mr.ondataavailable = e => { if (e.data && e.data.size) partes.push(e.data); };
    mr.onstop = async () => {
      st.getTracks().forEach(t => t.stop()); clearTimeout(this.tope); this.rec = null;
      const blob = new Blob(partes, { type: mr.mimeType || 'audio/mp4' }), dur = (Date.now() - t0) / 1000;
      if (dur > 0.5 && blob.size) { try { await this.tx('readwrite', x => x.put({ id: uid('v'), key: k, blob, dur, ts: Date.now() })); await this.cargar(); toast('🎙 Frase guardada'); } catch (e) { toast('No se pudo guardar la grabación.'); } }
      if ($('#modal [data-grab]')) modalGrab();
    };
    this.rec = { mr, k }; mr.start(); this.tope = setTimeout(() => this.parar(), 6000);
    Sonido.init(); Sonido.pip(true); modalGrab();
  },
  parar() { try { if (this.rec && this.rec.mr.state !== 'inactive') this.rec.mr.stop(); } catch (e) { } },
  async borrar(id) { await this.tx('readwrite', x => x.delete(id)); await this.cargar(); modalGrab(); }
};
function modalGrab() {
  const g = Grab.rec;
  modal(`<div data-grab class="row sb"><h2>🎙 Tu propio entrenador</h2><button class="btn sm ghost" data-act="cerrar-modal">Cerrar</button></div>
    <p class="mut sm" style="margin:0 0 6px">La voz más imponente es una voz humana. Graba frases cortas (máx. 6 s) con tu voz o la de un amigo, o importa audios (máx. 15 s). En ese momento sonará tu audio en lugar de la voz del celular; con varios por momento, se eligen al azar.</p>
    <div class="set-line"><label><b>Efecto de voz</b><div class="mut sm">Guerrero: más grave, con cuerpo y eco de dojo</div></label><select class="inp" style="width:auto" data-aj="voz.efecto" data-regrab><option value="guerrero" ${(S.ajustes.voz.efecto || 'guerrero') === 'guerrero' ? 'selected' : ''}>⚔️ Guerrero</option><option value="natural" ${S.ajustes.voz.efecto === 'natural' ? 'selected' : ''}>Natural</option></select></div>
    <div class="set-line"><label>Gravedad<div class="mut sm">${Math.abs(S.ajustes.voz.grave ?? -4)} semitonos más grave</div></label><input type="range" min="-7" max="-1" step="1" data-aj="voz.grave" data-regrab value="${S.ajustes.voz.grave ?? -4}" style="width:130px;accent-color:var(--or)"></div>
    <div class="row" style="gap:8px;flex-wrap:wrap;margin:8px 0 4px"><label class="btn sm ghost">📁 Importar pack<input type="file" accept="audio/*" multiple hidden data-grab-imp=""></label><button class="btn sm ghost" data-act="guion">📜 Guion para grabar</button></div>
    ${GRAB_KEYS.map(([k, t]) => { const L = Grab.lista[k] || [], on = g && g.k === k; return `<div class="grab"><div class="gt"><b class="sm">${t}</b><div class="clips">${L.map((c, i) => `<button data-act="grab-play" data-k="${k}" data-id="${c.id}">▶ ${i + 1} · ${c.dur.toFixed(1)} s</button><button data-act="grab-del" data-id="${c.id}" aria-label="Borrar">🗑</button>`).join('') || '<span class="mut xs">Sin grabaciones · usa la voz del celular</span>'}</div></div><label class="btn sm ghost" aria-label="Importar audio">📁<input type="file" accept="audio/*" multiple hidden data-grab-imp="${k}"></label><button class="btn sm ${on ? 'rec' : ''}" data-act="grab" data-k="${k}">${on ? '■ Parar' : '● Grabar'}</button></div>`; }).join('')}
    <div class="set-line" style="border:0"><label>Usar mis grabaciones</label>${sw('data-aj="voz.grabaciones"', S.ajustes.voz.grabaciones !== false)}</div>
    <p class="mut xs" style="margin:6px 0 0">Las grabaciones se guardan solo en este celular y no van en la copia de seguridad.</p>`);
}

const Wake = {
  lock:null,pendiente:null,
  permitido(){return !!(S?.ajustes.pantallaEncendida&&!document.hidden&&(S.activa||Timer.sq&&!Timer.sq.fin&&!Timer.sq.pausado))},
  async on(){
    if(!this.permitido()||!navigator.wakeLock||this.lock||this.pendiente)return;
    const solicitud={};this.pendiente=solicitud;
    try{
      const lock=await navigator.wakeLock.request('screen');
      if(this.pendiente!==solicitud||!this.permitido()){await lock.release();return}
      this.lock=lock;
      lock.addEventListener('release',()=>{if(this.lock===lock)this.lock=null},{once:true})
    }catch{}finally{if(this.pendiente===solicitud)this.pendiente=null}
  },
  off(){
    this.pendiente=null;
    const lock=this.lock;this.lock=null;
    try{lock?.release()?.catch?.(()=>{})}catch{}
  },
  revisar(){if(this.permitido())return this.on();this.off()}
};
window.addEventListener('pagehide',()=>Wake.off());
window.addEventListener('pageshow',()=>Wake.revisar());
document.addEventListener('visibilitychange',()=>{if(document.hidden)Wake.off()});
