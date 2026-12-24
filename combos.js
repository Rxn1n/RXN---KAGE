'use strict';
/* =========================================================
   7. COMBINACIONES DE GOLPES
   1 jab · 2 cross · 3/4 gancho · 5/6 uppercut · b = al cuerpo
   S esquiva · R rueda · P pivote
   ========================================================= */
const DEF = { S: ['Esquiva', 'esquiva'], R: ['Rueda', 'rueda'], P: ['Pivote', 'pivota'], B: ['Bloqueo', 'cúbrete'], PA: ['Parada', 'para'], CH: ['Chequeo', 'chequea'], VA: ['Valla', 'manos arriba'], PL: ['Palma', 'palma'], SA: ['Salida', 'sal'] };
function nombreGolpe(g) {
  const z = P().saco.guardia === 'zurda';
  const de = n => (n % 2 ? (z ? 'der.' : 'izq.') : (z ? 'izq.' : 'der.'));
  return { 1: 'Jab', 2: 'Cross', 3: 'Gancho ' + de(3), 4: 'Gancho ' + de(4), 5: 'Uppercut ' + de(5), 6: 'Uppercut ' + de(6) }[g];
}
const VOZ_NUM = { 1: 'uno', 2: 'dos', 3: 'tres', 4: 'cuatro', 5: 'cinco', 6: 'seis' };
const VOZ_NOM = { 1: 'jab', 2: 'cros', 3: 'gancho', 4: 'gancho atrás', 5: 'upper', 6: 'upper atrás' };
// Muay Thai (I = lado adelantado, D = atrasado; en guardia ortodoxa: izquierda y derecha)
const MT_TOK = { TE: ['Teep', 'tip', 'A'], PI: ['Patada', 'patada', 'A'], PD: ['Patada', 'patada', 'T'], LI: ['Low kick', 'baja', 'A'], LD: ['Low kick', 'baja', 'T'], RI: ['Rodilla', 'rodilla', 'A'], RD: ['Rodilla', 'rodilla', 'T'], CI: ['Codo', 'codo', 'A'], CD: ['Codo', 'codo', 'T'] };
function ladoNombre(rol) { const z = P().saco.guardia === 'zurda'; return rol === 'A' ? (z ? 'der.' : 'izq.') : (z ? 'izq.' : 'der.'); }
function partesCombo(c) {
  return String(c).split('-').map(t => {
    t = t.trim(); const m = t.match(/^([1-6])(b?)$/i);
    if (m) return { g: m[1], cuerpo: !!m[2] };
    const u = t.toUpperCase(); if (MT_TOK[u]) return { mt: u };
    const d = DEF[u]; return d ? { d: u } : { otro: t };
  });
}
const comboNombre = c => partesCombo(c).map(p => p.g ? nombreGolpe(p.g) + (p.cuerpo ? ' al cuerpo' : '') : p.mt ? (p.mt === 'TE' ? 'Teep' : MT_TOK[p.mt][0] + ' ' + ladoNombre(MT_TOK[p.mt][2])) : p.d ? DEF[p.d][0] : p.otro).join(' · ');
function comboVoz(c) {
  const z = P().saco.guardia === 'zurda';
  return partesCombo(c).map(p => {
    if (p.g) return (S.ajustes.voz.modo === 'nombres' ? VOZ_NOM[p.g] : VOZ_NUM[p.g]) + (p.cuerpo ? ' abajo' : '');
    if (p.mt) { const [, v, rol] = MT_TOK[p.mt]; return p.mt === 'TE' ? 'tip' : v + (rol === 'A' ? (z ? ' derecha' : ' izquierda') : ''); }
    return p.d ? DEF[p.d][1] : p.otro;
  }).join(', ');
}

/* ---------- Estilos de pelea: cada uno genera sus propios combos ---------- */
const ESTILOS = {
  tecnico: { nombre: 'Boxeo técnico', emoji: '🎯', desc: 'Jab, distancia y salir en ángulo. Golpea y no te quedes.', len: [2, 4], abre: { 1: 5, 2: 1 }, pAbre: 0.8, pool: { 1: 4, 2: 4, 3: 2, '1b': 1, '2b': 1, 5: 0.6, 6: 0.4 }, cierre: { P: 2, S: 1.5 }, pCierre: 0.45, cues: ['Usa el jab', 'Pies ligeros', 'Golpea y sal', 'Cambia de ángulo', 'Mantén la distancia', 'Jab al cuerpo'], raf: { txt: 'Jab-cross rápidos', combo: '1-2-1-2-1-2' } },
  presion: { nombre: 'Presión', emoji: '🔥', desc: 'Corta distancia, castiga el cuerpo y no dejes respirar al saco.', len: [3, 5], pool: { 1: 1.5, 2: 3, 3: 3, 4: 2, 5: 2, 6: 2, '3b': 2.5, '4b': 1.5, '2b': 1.5 }, medio: { R: 1 }, pMedio: 0.25, cierre: { 3: 1, R: 1.2 }, pCierre: 0.35, cues: ['Encima', 'Al cuerpo', 'Gira la cadera', 'No pares', 'Cabeza en movimiento', 'Corta el paso'], raf: { txt: 'Ganchos al cuerpo', combo: '3b-4b-3b-4b' } },
  peekaboo: { nombre: 'Peek-a-boo', emoji: '🌀', desc: 'Guardia alta, esquivas constantes y ganchos explosivos desde abajo.', len: [2, 4], abre: { S: 1, R: 1.2 }, pAbre: 0.5, pool: { 3: 3, 4: 2, 5: 2.5, 6: 2.5, 2: 1.5, 1: 1, '3b': 1.5 }, medio: { S: 2, R: 2 }, pMedio: 0.45, cues: ['Manos a las mejillas', 'Mueve la cabeza', 'Explota desde las piernas', 'Esquiva y castiga', 'Péndulo'], raf: { txt: 'Uppercuts', combo: '5-6-5-6' } },
  contragolpe: { nombre: 'Contragolpe', emoji: '⚡', desc: 'Defiende primero y responde al instante.', len: [2, 3], abre: { S: 2, R: 1.5, P: 1 }, pAbre: 1, pool: { 2: 3, 3: 2.5, 1: 1, 6: 1.5, 5: 1, '2b': 1, 4: 1 }, cues: ['Espera y castiga', 'Esquiva y responde', 'Lee el golpe', 'Paciencia', 'Respuesta inmediata'], raf: { txt: 'Esquiva y responde', combo: 'S-2-R-3' } },
  muaythai: { nombre: 'Muay Thai', emoji: '🦵', desc: 'Las 8 armas: puños, codos, rodillas y patadas.', len: [1, 4], pool: { 1: 3, 2: 3, 3: 1.5, PD: 3, PI: 1.5, LD: 2, LI: 0.6, TE: 2, RD: 1.5, RI: 1, CD: 1.5, CI: 1 }, cierre: { PD: 3, LD: 2, RD: 1, TE: 1 }, pCierre: 0.55, cues: ['Gira la cadera en la patada', 'Patea con la espinilla', 'Guardia alta al patear', 'Teep para controlar la distancia', 'Rodillas al centro', 'Vuelve a tu guardia'], raf: { txt: 'Rodillas rápidas', combo: 'RD-RI-RD-RI' }, nota: 'Patea con la espinilla, no con el empeine, y empieza suave para acondicionarla. Solo si tu saco está bien anclado: patadas y rodillas lo mueven mucho más que los puños.' },
  kickboxing: { nombre: 'Kickboxing', emoji: '🥋', desc: 'Combinaciones de puños que terminan en patada.', len: [2, 4], pool: { 1: 3, 2: 3, 3: 2, 4: 1, 5: 1, 6: 1, '2b': 1 }, cierre: { PD: 3, LD: 2, PI: 1.5, TE: 1 }, pCierre: 0.85, cues: ['Termina con patada', 'Puños para entrar, patada para salir', 'Cadera detrás de la patada', 'Manos arriba al patear'], raf: { txt: 'Patadas alternas', combo: 'PD-PI-PD-PI' }, nota: 'Patea con la espinilla y empieza suave. Solo si tu saco está bien anclado.' }
};
const ESTILO_ORDEN = ['tecnico', 'presion', 'peekaboo', 'contragolpe', 'muaythai', 'kickboxing'];
const ladoTok = t => { const u = String(t).toUpperCase(); if (/^[135]B?$/.test(u)) return 'A'; if (/^[246]B?$/.test(u)) return 'T'; return MT_TOK[u] ? MT_TOK[u][2] : null; };
const esDefensa = t => !!DEF[String(t).toUpperCase()];
const esPatadaTok = t => /^(PD|PI|LD|LI|TE|RD|RI)$/i.test(t);
function elegirTok(pool, r, prev, permitirDef) {
  const last = prev[prev.length - 1];
  const ents = Object.entries(pool).map(([t, w]) => {
    if (t === last && t !== '1') w = 0;
    const la = ladoTok(t), lb = last != null ? ladoTok(last) : null;
    if (la && lb && la === lb && !(t === '1' && last === '1')) w *= 0.18;   // alterna manos y piernas
    if (esPatadaTok(t) && last && esPatadaTok(last)) w *= 0.35;
    if (esDefensa(t) && ((last != null && esDefensa(last)) || (!permitirDef && last == null))) w = 0;
    return [t, w];
  });
  const tot = ents.reduce((a, [, w]) => a + w, 0); if (!tot) return '1';
  let x = r() * tot; for (const [t, w] of ents) { x -= w; if (x <= 0) return t; }
  return ents[ents.length - 1][0];
}
function generarCombo(E, r) {
  const L = E.len[0] + Math.floor(r() * (E.len[1] - E.len[0] + 1)), out = [];
  if (E.abre && r() < (E.pAbre ?? 1)) out.push(elegirTok(E.abre, r, out, true));
  for (let g = 0; out.filter(t => !esDefensa(t)).length < L && g < 12; g++) {
    const last = out[out.length - 1];
    if (E.medio && out.length && !esDefensa(last) && out.filter(esDefensa).length < 2 && r() < E.pMedio) out.push(elegirTok(E.medio, r, out, true));
    else out.push(elegirTok(E.pool, r, out));
  }
  if (E.cierre && r() < E.pCierre) { const c = elegirTok(E.cierre, r, out, true); if (c !== out[out.length - 1] && !(esDefensa(c) && out.filter(esDefensa).length >= 2)) out.push(c); }
  return out.join('-');
}
function generarCombos(estilo, txt, n = 6) {
  const E = ESTILOS[estilo] || ESTILOS.tecnico, r = azar(semilla(estilo + '|' + txt)), set = new Set();
  for (let i = 0; i < 40 && set.size < n; i++) set.add(generarCombo(E, r));
  return [...set];
}
function estiloSesion(num) { const pref = S.ajustes.saco.estilo; return pref && pref !== 'auto' ? pref : ESTILO_ORDEN[num % ESTILO_ORDEN.length]; }

