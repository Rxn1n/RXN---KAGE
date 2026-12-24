'use strict';
/* =========================================================
   2. UTILIDADES
   ========================================================= */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clone = o => JSON.parse(JSON.stringify(o));
const uid = (p = 'id') => p + '_' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3);
const pad = n => String(n).padStart(2, '0');
const rnd = (a, b) => a + Math.random() * (b - a);
const num = v => { if (v === '' || v == null) return null; const n = parseFloat(String(v).replace(',', '.')); return isNaN(n) ? null : n; };
const fmt = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + pad(s % 60); };
const fmtDur = ms => { const m = Math.round(ms / 60000); return m >= 60 ? Math.floor(m / 60) + ' h ' + pad(m % 60) + ' min' : m + ' min'; };
const fmtKg = k => (k == null ? '' : String(k).replace('.', ',') + ' kg');
const isPlain = o => o && typeof o === 'object' && !Array.isArray(o);
function deepMerge(base, over) { for (const k of Object.keys(over)) { if (['__proto__','constructor','prototype'].includes(k)) continue; if (isPlain(over[k]) && isPlain(base[k])) deepMerge(base[k], over[k]); else base[k] = over[k]; } return base; }
function getPath(o, path) { return path.split('.').reduce((a, k) => (a == null ? a : a[k]), o); }
function setPath(o, path, v) { const ks = path.split('.'); const last = ks.pop(); const t = ks.reduce((a, k) => (a[k] ??= {}), o); t[last] = v; }

const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
function isoLocal(d = new Date()) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function parseISO(s) { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }
function lunesDe(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; }
function diasEntre(a, b) { return Math.round((parseISO(isoLocal(b)) - parseISO(isoLocal(a))) / 86400000); }
function fechaCorta(iso) { const d = parseISO(iso); return DIAS[d.getDay()].slice(0, 3) + ' ' + d.getDate() + ' ' + MESES[d.getMonth()].slice(0, 3); }
function fechaLarga(iso) { const d = parseISO(iso); return DIAS[d.getDay()] + ' ' + d.getDate() + ' de ' + MESES[d.getMonth()]; }

/* =========================================================
   3. ESTADO Y GUARDADO
   ========================================================= */
const AJUSTES_DEF = {
  inicioCiclo: isoLocal(lunesDe(new Date())),
  sonido: true, vibracion: true, pantallaEncendida: true, animaciones: true,
  voz: { activa: true, modo: 'numeros', estilo: 'entrenador', ritmo: 'normal', velocidad: 1.1, nombre: '', persona: 'original', apodo: '', animo: 'normal', tambores: false, grabaciones: true, efecto: 'guerrero', grave: -4 },
  variar: { frecuencia: 'quincenal' }, saco: { estilo: 'auto' }, ytKey: '',
  avisoFinal: 10, preparacion: 10,
  desahogo: { activo: true, duracion: 180, respiracion: 30, animo: true },
  peso: { preguntar: true },
  lastreMax: null, mancuernaMax: 15, pesoBase: null,
  musica: { atenuar: true, volumen: 0.8, atenuado: 0.25, aleatorio: false }, audio: { mezclar: false },
  ultimaCopia: null, recordatorioDias: 7
};
let S = null;
const UI = { cardioSel: null, cardioGen: null, cardioN: 0, cardioOpts: { min: 16, impacto: 'alto', saco: true, mancuernas: true }, vista: 'hoy', diaSel: null, lluvia: false, musTab: null, ytRes: null, ytQ: '', extraSel: null, detalle: null, vprog: 'fuerza', progEj: null, vplan: 'dias', planDia: 'lunes', updateListo: null };

function estadoNuevo() {
  return { v: 1, programa: clone(PROGRAMA_DEF), sesiones: [], extras: [], tests: [], pesos: [], ajustes: {}, activa: null, rango: { actual: 'estudiante', historial: [], ultimoExamen: null }, retosHechos: {}, rerolls: {}, musicaYT: { favoritos: [], ultimo: null }, creado: new Date().toISOString() };
}
function normalizar(st) {
  st.ajustes = deepMerge(clone(AJUSTES_DEF), st.ajustes || {});
  for (const k of ['sesiones', 'extras', 'tests', 'pesos']) if (!Array.isArray(st[k])) st[k] = [];
  if (!st.programa || !st.programa.dias) st.programa = clone(PROGRAMA_DEF);
  st.rango = st.rango || { actual: 'estudiante', historial: [], ultimoExamen: null };
  st.retosHechos = st.retosHechos || {}; st.rerolls = st.rerolls || {};
  st.musicaYT = st.musicaYT || { favoritos: [], ultimo: null };
  // migración de planes guardados con la versión 1
  const pg = st.programa, D = PROGRAMA_DEF;
  if (!pg.version || pg.version < 2) {
    for (const k of ['variantes', 'rangos_ninja', 'xp', 'rutinas_extra', 'variacion']) if (!pg[k]) pg[k] = clone(D[k]);
    if (!pg.abdomen.pool) pg.abdomen.pool = clone(D.abdomen.pool);
    for (const t of D.ciclo.tests_fin_ciclo) if (!pg.ciclo.tests_fin_ciclo.some(x => x.id === t.id)) pg.ciclo.tests_fin_ciclo.push(clone(t));
    for (const dia of pg.dias) {
      const dd = D.dias.find(x => x.id === dia.id); if (!dd) continue;
      for (const e of dia.fuerza) { const de = dd.fuerza.find(x => x.id === e.id); if (de && de.principal) e.principal = true; }
    }
    pg.version = 2;
  }
  // v2.2: la voz de guerrero pasa a ser la predeterminada
  if (!st.ajustes.voz._v22) { st.ajustes.voz._v22 = 1; }
  if (!st.ajustes.voz._v223) { st.ajustes.voz._v223 = 1; }
  if (!st.ajustes.voz._v230) { st.ajustes.voz._v230 = 1; st.ajustes.voz.persona = 'original'; st.ajustes.voz.nombre = ''; st.ajustes.voz.tambores = false; }
  // versión 3: cardio y nuevas reglas de XP
  if (!pg.cardio && D.cardio) pg.cardio = clone(D.cardio);
  pg.xp = Object.assign(clone(D.xp || {}), pg.xp || {});
  if ((pg.version || 0) < 3) pg.version = 3;
  st.sesiones.sort((a, b) => (a.inicio || 0) - (b.inicio || 0));
  return Kage.migrar(st);
}
function cargar() {
  try {
    const original=localStorage.getItem(LS_KEY);Integridad.leido(original);Kage.bloqueado=false;
    S=original===null?normalizar(estadoNuevo()):Kage.validar(JSON.parse(original));
  } catch(err) {
    Kage.bloqueado=true; S=normalizar(estadoNuevo());
  }
}
function guardar() {return Kage.persistir(S)}









