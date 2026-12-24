'use strict';
/* ---------- Rangos ninja, XP y retos semanales ---------- */
const RANGOS = () => P().rangos_ninja || [];
const XPR = () => P().xp || {};


function siguienteRango() { const L = RANGOS(), i = L.findIndex(r => r.id === S.rango.actual); return L[i + 1] || null; }
function xpSesion(s) {
  if (!Kage.trabajo(s)) return {total:0,partes:{}}; const X = XPR(), ser = s.fuerza.reduce((a, e) => a + e.series.filter(x => x.hecha&&x.valor>0).length, 0);
  if (s.tipo === 'extra') { const p = { extra: X.extra_base || 40, series: ser * (X.serie || 2) }; return { total: p.extra + p.series, partes: p }; }
  const p = {
    mision: X.mision || 100, series: ser * (X.serie || 2), saco: s.saco.asaltosHechos * (X.asalto || 10), abdomen: (s.abs ? s.abs.rondasHechas : 0) * (X.ronda_abdomen || 5),
    records: (s.nRecords || 0) * (X.record || 25), desahogo: s.saco.desahogoS ? (X.desahogo || 20) : 0, emom: s.emom && s.emom.hecho ? (X.emom || 30) : 0, lluvia: s.lluvia ? (X.lluvia || 15) : 0
  };
  return { total: Object.values(p).reduce((a, b) => a + b, 0), partes: p };
}
const xpDe = s => (s.xp && s.xp.total != null ? s.xp.total : xpSesion(s).total);
function xpTotal() {
  return S.sesiones.reduce((a, s) => a + xpDe(s), 0) + S.extras.reduce((a, x) => a + (x.xp ?? (XPR().desahogo || 20)), 0)
    + Object.values(S.retosHechos).reduce((a, w) => a + Object.values(w).reduce((b, x) => b + (x.xp || 0), 0), 0);
}
function emblema(r, grande) { const i = Math.max(0, RANGOS().indexOf(r)); return `<span class="emb r${i}${grande ? ' big' : ''}" aria-hidden="true">${i === 0 ? '◇' : i >= RANGOS().length - 1 ? '影' : '✦'.repeat(i)}</span>`; }
const nombreTest = id => { const t = P().ciclo.tests_fin_ciclo.find(x => x.id === id); return t ? t.nombre.replace('Máx. ', '') : id; };
const unidadTest = id => { const t = P().ciclo.tests_fin_ciclo.find(x => x.id === id); return t && t.medida === 's' ? ' s' : ''; };
function examenEstado() {
  const sig = siguienteRango(), xp = xpTotal(); if (!sig) return { sig: null, xp };
  const faltaXp = Math.max(0, sig.xp - xp), ult = S.rango.ultimoExamen;
  const espera = ult ? Math.max(0, (XPR().espera_examen_dias || 7) - diasEntre(parseISO(ult), new Date())) : 0;
  return { sig, xp, faltaXp, espera, listo: faltaXp === 0 && espera === 0 };
}
function tarjetaRango() {
  const r = rangoActual(), e = examenEstado();
  let h = `<div class="card rk"><div class="row" style="gap:14px">${emblema(r, true)}<div style="flex:1;min-width:0"><div class="kicker">Tu rango</div><div class="hero-t" style="font-size:22px;margin:2px 0">${esc(r.nombre)}</div><div class="mut sm">${fmtNum(e.xp)} XP</div></div></div>`;
  if (!e.sig) return h + '<p class="sm" style="margin:10px 0 0">👑 Has alcanzado el rango más alto. Defiéndelo con constancia.</p></div>';
  const pct = Math.min(100, Math.max(0, ((e.xp - r.xp) / (e.sig.xp - r.xp)) * 100));
  h += `<div class="prog" style="height:8px;margin-top:12px"><i style="width:${pct.toFixed(1)}%"></i></div>
    <div class="row sb xs mut" style="margin-top:5px"><span>${esc(r.nombre)}</span><span>${e.faltaXp ? 'Faltan ' + fmtNum(e.faltaXp) + ' XP para ' + esc(e.sig.nombre) : '¡XP completa para ' + esc(e.sig.nombre) + '!'}</span></div>
    <details style="margin-top:8px"><summary>Examen de ${esc(e.sig.nombre)}</summary><div class="chips" style="margin-top:8px">${Object.entries(e.sig.examen).map(([k, v]) => `<span class="chip">${esc(nombreTest(k))} ≥ ${v}${unidadTest(k)}</span>`).join('')}</div></details>`;
  if (e.listo) h += `<button class="btn full" style="margin-top:10px" data-act="examen">📜 Presentar examen de ${esc(e.sig.nombre)}</button>`;
  else if (!e.faltaXp && e.espera) h += `<p class="sm" style="margin:10px 0 0">⏳ Podrás repetir el examen en ${e.espera} día${e.espera > 1 ? 's' : ''}. Entrena las marcas que te faltaron.</p>`;
  return h + '</div>';
}
function modalExamen() {
  const e = examenEstado(); if (!e.sig || !e.listo) return;
  const dias = XPR().espera_examen_dias || 7;
  modal(`<h2>📜 Examen de ${esc(e.sig.nombre)}</h2><p class="mut sm" style="margin:0 0 6px">Descansado, con buena técnica y sin trampas: necesitas superar <b>todas</b> las marcas. Si fallas, podrás repetirlo en ${dias} días.</p><form id="fExam">
    ${Object.entries(e.sig.examen).map(([k, v]) => `<label class="f">${esc(nombreTest(k))} · mínimo ${v}${unidadTest(k)}</label><input class="inp" type="number" inputmode="numeric" name="${k}" required>`).join('')}
    <div class="mbar"><button type="button" class="btn ghost" data-act="cerrar-modal">Cancelar</button><button class="btn" type="submit">Entregar examen</button></div></form>`);
  $('#fExam').addEventListener('submit', ev => {
    ev.preventDefault(); const f = new FormData(ev.target), res = {};
    for (const k of Object.keys(e.sig.examen)) { const v = num(f.get(k)); if (v != null) res[k] = v; }
    const { semana, ciclo } = semanaCiclo();
    S.tests.push({ id: uid('test'), fecha: isoLocal(), semana, ciclo, resultados: res, examen: e.sig.id });
    const fallos = Object.entries(e.sig.examen).filter(([k, v]) => (res[k] ?? -1) < v);
    if (!fallos.length) { S.rango.actual = e.sig.id; S.rango.historial.push({ rango: e.sig.id, fecha: isoLocal() }); S.rango.ultimoExamen = null; guardar(); celebrarAscenso(e.sig); }
    else {
      S.rango.ultimoExamen = isoLocal(); guardar();
      modal(`<div class="c"><div style="font-size:48px">🥋</div><h2>Aún no</h2><p class="mut">Te faltó: ${fallos.map(([k, v]) => esc(nombreTest(k)) + ' (' + (res[k] ?? 0) + ' de ' + v + unidadTest(k) + ')').join(', ')}.</p><p class="sm">Entrena esas marcas y vuelve en ${dias} días. Un shinobi no se rinde.</p><button class="btn full" data-act="cerrar-modal">Entendido</button></div>`);
    }
    render();
  });
}
function celebrarAscenso(r) {
  Sonido.init(); Sonido.campana(3); vibrar([200, 100, 200, 100, 400]);
  Sonido.redoble(1.2); setTimeout(() => Coach.decir('rango', { r: r.nombre }, { energia: 0.9 }), 1400);
  modal(`<div class="c asc">${emblema(r, true)}<h2 style="margin-top:14px">¡Ascendiste a ${esc(r.nombre)}!</h2><p class="mut">Tu entrenamiento da frutos. El siguiente examen será más duro.</p><button class="btn full" data-act="cerrar-modal">Continuar</button></div>`);
}
const claveSemana = (d = new Date()) => isoLocal(lunesDe(d));
function sesionesSemana(k) { const ini = parseISO(k), fin = new Date(ini); fin.setDate(fin.getDate() + 7); return S.sesiones.filter(s => { const d = parseISO(s.fecha); return d >= ini && d < fin; }); }
const sumaSeries = (ss, filtro) => ss.reduce((a, s) => a + s.fuerza.filter(filtro).reduce((b, e) => b + e.series.filter(x => x.hecha).reduce((c, x) => c + (x.valor || 0) * (e.porLado ? 2 : 1), 0), 0), 0);
const RETOS = [
  { id: 'misiones', ico: '⚔️', txt: n => `Completa ${n} misiones`, meta: i => (i >= 3 ? 5 : 4), val: ss => ss.filter(s => s.tipo !== 'extra').length },
  { id: 'dominadas', ico: '🧗', txt: n => `Suma ${n} dominadas`, meta: i => [50, 70, 100, 140, 180, 220][i], val: ss => sumaSeries(ss, e => e.medida !== 's' && /domin/i.test(e.nombre)) },
  { id: 'flexiones', ico: '💥', txt: n => `Suma ${n} flexiones`, meta: i => [120, 160, 220, 300, 380, 450][i], val: ss => sumaSeries(ss, e => e.medida !== 's' && /flexi/i.test(e.nombre)) },
  { id: 'asaltos', ico: '🥊', txt: n => `Completa ${n} asaltos de saco`, meta: i => [12, 15, 18, 22, 26, 30][i], val: ss => ss.reduce((a, s) => a + (s.saco ? s.saco.asaltosHechos : 0), 0) },
  { id: 'isometria', ico: '⏱', txt: n => `Acumula ${n} s de isométricos`, meta: i => [300, 400, 520, 650, 800, 950][i], val: ss => sumaSeries(ss, e => e.medida === 's') },
  { id: 'records', ico: '🏆', txt: n => (n > 1 ? `Bate ${n} récords personales` : 'Bate un récord personal'), meta: i => (i < 2 ? 1 : i < 4 ? 2 : 3), val: ss => ss.reduce((a, s) => a + (s.nRecords || 0), 0) },
  { id: 'desahogo', ico: '💢', txt: n => `Desahoga ${n} veces`, meta: () => 2, val: (ss, k) => ss.filter(s => s.saco && s.saco.desahogoS > 0).length + S.extras.filter(x => x.tipo !== 'cardio' && claveSemana(parseISO(x.fecha)) === k).length },
  { id: 'abdomen', ico: '🔥', txt: n => `Completa ${n} circuitos de abdomen`, meta: i => (i < 3 ? 3 : 4), val: ss => ss.filter(s => s.abs && s.abs.rondasHechas >= s.abs.rondasPlan).length },
  { id: 'estilos', ico: '🥋', txt: n => `Entrena ${n} estilos de pelea distintos`, meta: () => 3, val: ss => new Set(ss.filter(s => s.saco && s.saco.asaltosHechos && s.saco.estilo).map(s => s.saco.estilo)).size },
  { id: 'muaythai', ico: '🦵', txt: () => 'Termina un bloque completo de Muay Thai', meta: () => 1, val: ss => ss.filter(s => s.saco && s.saco.estilo === 'muaythai' && s.saco.asaltosPlan > 0 && s.saco.asaltosHechos >= s.saco.asaltosPlan).length },
  { id: 'extras', ico: '⚡', txt: n => `Haz ${n} rutinas extra`, meta: () => 2, val: ss => ss.filter(s => s.tipo === 'extra').length },
  { id: 'intenso', ico: '🌋', txt: n => `Termina ${n} bloques de saco con RPE 8 o más`, meta: i => (i < 3 ? 2 : 3), val: ss => ss.filter(s => s.saco && s.saco.rpe >= 8).length },
  { id: 'cardio', desde: '2026-11-30', ico: '🫀', txt: n => `Haz ${n} sesiones de cardio`, meta: i => (i < 3 ? 2 : 3), val: (ss, k) => cardiosSemana(k).filter(x => x.segundos >= 300).length },
  { id: 'kcal_cardio', desde: '2026-11-30', ico: '🔥', txt: n => `Quema ${n} kcal con cardio`, meta: i => [300, 400, 500, 650, 800, 1000][i], val: (ss, k) => cardiosSemana(k).reduce((a, x) => a + (x.kcal || 0), 0) },
  { id: 'tabata', desde: '2026-11-30', ico: '⚡', txt: () => 'Completa el Tabata del Relámpago', meta: () => 1, val: (ss, k) => cardiosSemana(k).filter(x => x.rutinaId === 'tabata' && x.completo).length }
];
function retosSemana(k = claveSemana()) {
  const i = Math.max(0, RANGOS().findIndex(r => r.id === S.rango.actual)), r = azar(semilla('retos|' + k)), pool = RETOS.filter(x => !x.desde || k >= x.desde), sel = [];
  while (sel.length < 3 && pool.length) sel.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
  const ss = sesionesSemana(k);
  return sel.map(x => { const meta = x.meta(i), val = Math.min(meta, Math.round(x.val(ss, k))); return { id: x.id, ico: x.ico, txt: x.txt(meta), meta, val, ok: val >= meta, xp: XPR().reto || 150 }; });
}
function revisarRetos() {
  const k = claveSemana(), lista = retosSemana(k), hechos = S.retosHechos[k] = S.retosHechos[k] || {}, nuevos = [];
  for (const r of lista) if (r.ok && !hechos[r.id]) { hechos[r.id] = { xp: r.xp, fecha: isoLocal() }; nuevos.push(r); }
  if (lista.every(r => r.ok) && !hechos._todos) { hechos._todos = { xp: XPR().retos_completos || 250, fecha: isoLocal() }; nuevos.push({ ico: '🏅', xp: hechos._todos.xp }); }
  if (nuevos.length) { guardar(); setTimeout(() => { Sonido.campana(2); toast(nuevos.map(r => r.ico + ' Reto cumplido: +' + r.xp + ' XP').join(' · ')); }, 700); }
  return nuevos;
}
function tarjetaRetos() {
  const k = claveSemana(), lista = retosSemana(k), fin = parseISO(k); fin.setDate(fin.getDate() + 7);
  const quedan = Math.max(1, diasEntre(new Date(), fin)), todos = lista.every(r => r.ok), bonus = XPR().retos_completos || 250;
  return `<div class="card"><div class="row sb"><h2>Retos de la semana</h2><span class="mut xs">${quedan === 1 ? 'Último día' : 'Quedan ' + quedan + ' días'}</span></div>
    ${lista.map((r,i) => `<div class="reto ${r.ok ? 'ok' : ''}"><span class="ri">${r.ok ? '✓' : pad(i+1)}</span><div style="flex:1;min-width:0"><div class="row sb" style="align-items:flex-start"><b class="sm">${esc(r.txt)}</b><span class="xs mut" style="white-space:nowrap">+${r.xp} XP</span></div><div class="prog"><i style="width:${Math.round(r.val / r.meta * 100)}%"></i></div><div class="xs mut" style="margin-top:3px">${fmtNum(r.val)} / ${fmtNum(r.meta)}</div></div></div>`).join('')}
    <p class="xs ${todos ? '' : 'mut'}" style="margin:8px 0 0">${todos ? '🏅 ¡Semana perfecta! +' + bonus + ' XP extra' : 'Bonus por completar los 3: +' + bonus + ' XP'}</p></div>`;
}

function recordsSesion(s) {
  const out = [];
  for (const e of s.fuerza) {
    const hs = e.series.filter(x => x.hecha && x.valor != null); if (!hs.length) continue;
    const prev = []; for (const o of S.sesiones) { if (o.id === s.id) break; const f = o.fuerza.find(x => x.ejId === e.ejId); if (f) prev.push(...f.series.filter(x => x.hecha && x.valor != null)); }
    if (!prev.length) continue;
    const a = mejorSerie(hs), b = mejorSerie(prev);
    if ((a.kg || 0) > (b.kg || 0) || ((a.kg || 0) === (b.kg || 0) && a.valor > b.valor))
      out.push(e.nombre + ': ' + a.valor + (e.medida === 's' ? ' s' : ' reps') + (a.kg ? ' con ' + fmtKg(a.kg) : '') + ' (antes ' + b.valor + (b.kg ? ' · ' + fmtKg(b.kg) : '') + ')');
  }
  return out;
}
function terminarSesion() {
  if(!S.activa||!Kage.trabajo(S.activa))return toast('Registra actividad antes de guardar la misión.');
  const anterior=S; S=clone(anterior); const s=S.activa; s.fin=Date.now();
  if (s.peso != null) { S.pesos = S.pesos.filter(p => p.fecha !== s.fecha); S.pesos.push({ fecha: s.fecha, kg: s.peso }); S.pesos.sort((a, b) => a.fecha.localeCompare(b.fecha)); }
  const antes = examenEstado();
  s.nRecords = recordsSesion(s).length; s.kcal = calorias(s); s.xp = xpSesion(s);
  S.sesiones.push(s); S.sesiones.sort((a, b) => a.inicio - b.inicio);
  S.activa = null; delete S.kage.crono;delete S.kage.descanso; if(!guardar()){S=anterior;return} Dock.cerrar(); Wake.revisar();
  toast('✅ Guardado · +' + s.xp.total + ' XP'); revisarRetos();
  const ahora = examenEstado();
  if (ahora.listo && !antes.listo) setTimeout(() => toast('📜 ¡Ya puedes presentar el examen de ' + ahora.sig.nombre + '!'), 2600);
  UI.vista = 'detalle'; UI.detalle = s.id; render(); Evolucion.victoria(s);
}

