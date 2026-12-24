'use strict';
/* =========================================================
   4. PROGRAMA: días, ciclo, sustitutos de lluvia
   ========================================================= */
const P = () => S.programa;
const diaPorId = id => P().dias.find(d => d.id === id);
// --- elegir misión: se recomienda la siguiente en la rotación, pero eliges tú ---
function misionRecomendada() {
  const ds = P().dias, ult = [...S.sesiones].reverse().find(s => s.tipo !== 'extra'&&!s.casa);
  if (!ult) return ds[0];
  const i = ds.findIndex(d => d.id === ult.diaId);
  return ds[(i + 1) % ds.length] || ds[0];
}
function ultimaVez(diaId) { const s = [...S.sesiones].reverse().find(x => x.diaId === diaId); return s ? diasEntre(parseISO(s.fecha), new Date()) : null; }
function diasSeguidos() {
  let n = 0; const d = new Date();
  if (!S.sesiones.some(s => s.fecha === isoLocal(d))) d.setDate(d.getDate() - 1);
  while (S.sesiones.some(s => s.fecha === isoLocal(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
// --- azar con semilla: misma variante durante todo el periodo ---
function semilla(txt) { let h = 2166136261; for (let i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function azar(seed) { let x = seed || 1; return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return (x >>> 0) / 4294967296; }; }
const uno = arr => arr[Math.floor(Math.random() * arr.length)];
const FRECUENCIAS = { semanal: 'cada semana', quincenal: 'cada 2 semanas', ciclo: 'cada ciclo (4 semanas)', nunca: 'nunca (plan fijo)' };
function periodo() {
  const { semana, ciclo } = semanaCiclo(), abs = (ciclo - 1) * P().ciclo.semanas + (semana - 1), f = S.ajustes.variar.frecuencia;
  return { base: ciclo - 1, acc: f === 'semanal' ? abs : f === 'quincenal' ? Math.floor(abs / 2) : ciclo - 1 };
}
const claveVar = () => { const p = periodo(); return p.base + '-' + p.acc; };
function resolverRef(r) {
  if (typeof r !== 'string') return r;
  const sub = P().sustitutos_lluvia[r]; if (sub) return { ...sub, id: r };
  for (const d of P().dias) { const e = d.fuerza.find(x => x.id === r); if (e) return e; }
  return null;
}
// Los 2 ejercicios principales cambian por ciclo (para poder medir progreso); el resto según la frecuencia elegida.
function ejerciciosDelDia(dia) {
  if (S.ajustes.variar.frecuencia === 'nunca' || !P().variantes) return dia.fuerza;
  const p = periodo(), rr = S.rerolls[dia.id], n = rr && rr.k === claveVar() ? rr.n : 0, usados = new Set();
  return dia.fuerza.map(e => {
    const opts = [e, ...((P().variantes[e.id] || []).map(resolverRef).filter(Boolean))];
    const r = azar(semilla([dia.id, e.id, e.principal ? 'b' + p.base : 'a' + p.acc, n].join('|')));
    let pick = e;
    for (let t = 0; t < 6; t++) { const c = opts[Math.floor(r() * opts.length)]; if (!usados.has(c.id)) { pick = c; break; } }
    usados.add(pick.id);
    return { ...pick, principal: e.principal, bloque: e.bloque, baseId: e.id, esVariante: pick.id !== e.id };
  });
}
function nuevaVariante(diaId) { const k = claveVar(), rr = S.rerolls[diaId]; S.rerolls[diaId] = { k, n: rr && rr.k === k ? rr.n + 1 : 1 }; guardar(); }
function generarAbs(txt, rondas = 3) {
  const pool = P().abdomen.pool || [], r = azar(semilla(txt)), N = { antiext: 'anti-extensión', flex: 'flexión', rot: 'rotación' };
  const ejercicios = Object.keys(N).map(c => { const op = pool.filter(x => x.cat === c); return op.length ? { ...op[Math.floor(r() * op.length)] } : null; }).filter(Boolean);
  return { nombre: 'Circuito variado', nota: 'Generado hoy: ' + Object.values(N).join(' + '), rondas, ejercicios, generado: true };
}
const rutinaAbs = s => (s && s.abs && (s.abs.rutina || P().abdomen.rutinas[s.abs.rutinaId])) || null;
const figDe = e => (e.fig && Fig.spec(e.fig)) ? e.fig : Fig.clave(e.ejId || e.id, e.nombre);
function visEj(k) {
  const sp = k && Fig.spec(k); if (!sp) return '';
  const m = Fig.musculos(k, sp), N = Fig.NOMBRES;
  return `<div class="ej-vis">${Fig.svg(k, 'ej-fig')}${Fig.mapa(k)}</div><div class="musc">${m.p.map(x => `<span class="p">${N[x] || x}</span>`).join('')}${m.s.map(x => `<span>${N[x] || x}</span>`).join('')}</div>`;
}
const usaKg = c => c === 'mancuerna' || c === 'peso_corporal_lastrable';
function semanaCiclo(fecha = new Date()) {
  const n = Math.max(0, diasEntre(parseISO(S.ajustes.inicioCiclo), fecha));
  const sem = Math.floor(n / 7), L = P().ciclo.semanas;
  return { semana: (sem % L) + 1, ciclo: Math.floor(sem / L) + 1 };
}
const esDescarga = sem => sem === P().ciclo.semana_descarga;
const reducir = n => Math.max(1, Math.ceil(n * P().ciclo.factor_volumen_descarga));
function rangoTxt(r, medida) { const u = medida === 's' ? ' s' : ''; return r[0] === r[1] ? r[0] + u : r[0] + '–' + r[1] + u; }

function resolverEj(ej, lluvia) {
  if (lluvia && ej.requiere_barra && ej.sustituto_lluvia) {
    const s = P().sustitutos_lluvia[ej.sustituto_lluvia];
    if (s) return { ...s, id: ej.sustituto_lluvia, sustituyeA: ej.nombre, bloque: ej.bloque };
  }
  return { ...ej };
}
function emomDe(dia, lluvia) {
  if (!dia.emom_ref) return null;
  let id = dia.emom_ref, em = P().emoms[id];
  if (lluvia && em.requiere_barra && em.sustituto_lluvia) { id = em.sustituto_lluvia; em = P().emoms[id]; }
  return { id, ...em };
}
function tareaEmom(em, m) {
  if (em.ciclo_min) return em.minutos[(m - 1) % em.ciclo_min].trabajo;
  const f = em.minutos.find(x => x.patron === (m % 2 ? 'impar' : 'par'));
  return f ? f.trabajo : '';
}

/* =========================================================
   5. HISTORIAL Y SUGERENCIAS DE PROGRESIÓN
   ========================================================= */
function historialEj(ejId) {
  const out = [];
  for (const s of S.sesiones) {
    const f = s.fuerza.find(x => x.ejId === ejId);
    if (!f) continue;
    const hechas = f.series.filter(x => x.hecha && x.valor != null);
    if (hechas.length) out.push({ id: s.id, fecha: s.fecha, descarga: s.descarga, rango: f.rango, medida: f.medida, series: hechas });
  }
  return out;
}
function ultimoKg(ejId) {
  for (let i = S.sesiones.length - 1; i >= 0; i--) {
    const f = S.sesiones[i].fuerza.find(x => x.ejId === ejId);
    if (f) { const c = f.series.filter(x => x.kg != null); if (c.length) return c[c.length - 1].kg; }
  }
  return null;
}
const kgMax = r => { const ks = r.series.map(x => x.kg).filter(k => k != null); return ks.length ? Math.max(...ks) : null; };
function textoUltima(ejId) {
  const h = historialEj(ejId); if (!h.length) return null;
  const u = h[h.length - 1]; const k = kgMax(u);
  return fechaCorta(u.fecha) + ': ' + u.series.map(x => x.valor).join(' · ') + (u.medida === 's' ? ' s' : '') + (k ? ' (' + fmtKg(k) + ')' : '');
}
function sugerencia(ej, enDescarga) {
  if(S.activa?.casa)return {tipo:'info',txt:ej.notas};
  const hoy=Entrenador.hoy();
  if(hoy?.dolor)return {tipo:'info',txt:'Has registrado molestias. Pausa la sesión.'};
  if(hoy&&(hoy.sueno==='poco'||hoy.energia==='suave'||hoy.fatiga==='alta'))return {tipo:'mant',txt:'Prioriza el descanso. Evita subir la carga hoy.'};
  if (enDescarga) return { tipo: 'info', txt: 'Semana de descarga: misma carga, menos series. Recupera.' };
  const h = historialEj(ej.ejId).filter(x => !x.descarga);
  if (!h.length) return { tipo: 'info', txt: 'Primera vez: busca el rango dejando 1–2 repeticiones en reserva.' };
  const [min, max] = ej.rango;
  const alTope = r => r.series.length === ej.series.length && r.series.every(x => x.valor >= max && x.rir != null && x.rir >= 2);
  const bajo = r => r.series.some(x => x.valor < min);
  const u = h[h.length - 1], p = h[h.length - 2];
  if (ej.habilidad) {
    if(alTope(u))return {tipo:'mant',txt:'Llegaste al rango previsto. Pide a tu entrenador que revise la técnica antes de cambiar de variante.'};
    return { tipo: 'mant', txt: 'Habilidad: calidad ante todo, para antes de la fatiga.' };
  }
  if(p&&alTope(u)&&alTope(p))return {tipo:'subir',txt:'Dos registros en el tope del rango con margen. Revisa con tu entrenador si conviene progresar.'};
  if(bajo(u))return {tipo:'mant',txt:'Prioriza una variante cómoda y evita forzar la última repetición.'};
  return {tipo:'mant',txt:'La propuesta usa tus series previas. Haz solo las repeticiones que puedas controlar.'};

}
function textoSubir(ej, u) {
  const kg = kgMax(u);
  if (ej.medida === 's') return 'Sube 2–5 s por serie o alarga la palanca.';
  if (ej.carga === 'mancuerna') {
    if (kg != null && kg >= S.ajustes.mancuernaMax) return 'Ya usas ' + S.ajustes.mancuernaMax + ' kg: baja en 3–5 s o añade una pausa de 1–2 s.';
    return 'Sube 1–2,5 kg y vuelve al inicio del rango.';
  }
  if (ej.carga === 'peso_corporal_lastrable') {
    const lim = S.ajustes.lastreMax;
    if (lim != null && kg != null && kg >= lim) return 'Lastre al límite de tu barra (' + lim + ' kg): usa tempo lento o pausa arriba.';
    return 'Añade 1–2,5 kg de lastre' + (ej.variante ? ' (' + ej.variante + ')' : '') + '.';
  }
  return ej.variante ? 'Pasa a: ' + ej.variante + '.' : 'Baja en 3–5 s o añade una pausa de 1–2 s.';
}
function sugeridoSerie(ej, j) {
  if(S.activa?.casa)return ej.rango[0];
  const h = historialEj(ej.ejId); const u = h[h.length - 1];
  if(u && u.series[j])return Avance.meta(ej,j,u);
  return ej.rango[0];
}
const mejorSerie = series => series.reduce((b, x) => (!b || (x.kg || 0) > (b.kg || 0) || ((x.kg || 0) === (b.kg || 0) && x.valor > b.valor)) ? x : b, null);

