'use strict';
function cardioRutina(id) { if (id === 'sorpresa') return UI.cardioGen || (UI.cardioGen = generarCardio()); return ((P().cardio || {}).rutinas || []).find(r => r.id === id) || null; }
const ejCardio = (e, lluvia) => (lluvia && e.sombra ? Object.assign({}, e, e.sombra, { sombra: null }) : e);
const figCardio = e => (e.fig && Fig.spec(e.fig) ? e.fig : Fig.clave(null, e.nombre));
function segsCardio(r, lluvia) {
  const segs = [{ tipo: 'prep', dur: S.ajustes.preparacion, etq: 'PREPÁRATE', info: r.nombre, met: 'reposo' }];
  const W = (e, dur, ronda, total, sig) => ({ tipo: e.tipo === 'rafaga' ? 'rafaga' : 'work', cardio: 1, dur, ronda, total, etq: e.tipo === 'rafaga' ? '¡RÁFAGA!' : e.activo ? 'ACTIVO' : 'TRABAJO', combo: e.nombre, ej: e.nombre, met: e.met, fig: figCardio(e), info: sig ? 'Siguiente: ' + sig : '' });
  const D = (dur, ronda, total, sig, fig, txt) => ({ tipo: 'rest', cardio: 1, dur, ronda, total, etq: 'DESCANSO', combo: txt || '', info: sig ? 'Siguiente: ' + sig : '', sig: sig || '', fig: fig || null, met: 'reposo' });
  if (r.formato === 'tabata') {
    const B = r.bloques.map(e => ejCardio(e, lluvia));
    B.forEach((e, bi) => {
      for (let k = 1; k <= r.rondas; k++) {
        { const w = W(e, r.trabajo_s, k, r.rondas, ''); w.bloque = bi + 1; w.bloques = B.length; w.info = 'Bloque ' + (bi + 1) + ' de ' + B.length + (k === r.rondas && B[bi + 1] ? ' · después: ' + B[bi + 1].nombre : ''); segs.push(w); }
        if (k < r.rondas) segs.push(D(r.descanso_s, k, r.rondas, e.nombre, figCardio(e)));
      }
      if (bi < B.length - 1) segs.push(D(r.descanso_bloque_s, r.rondas, r.rondas, B[bi + 1].nombre, figCardio(B[bi + 1]), 'Bloque ' + (bi + 2) + ' de ' + B.length));
    });
  } else if (r.formato === 'emom') {
    for (let m = 1; m <= r.minutos; m++) { const t = ejCardio(r.tareas[(m - 1) % r.tareas.length], lluvia), nx = r.tareas[m % r.tareas.length]; segs.push({ tipo: 'emom', cardio: 1, dur: 60, ronda: m, total: r.minutos, etq: 'MINUTO ' + m, combo: t.nombre, ej: t.nombre, met: t.met, mezcla: 0.65, fig: figCardio(t), info: m < r.minutos ? 'Siguiente: ' + nx.nombre : 'Último minuto' }); }
  } else if (r.formato === 'escalera') {
    const e = ejCardio(r.ejercicio, lluvia), tot = r.hasta - r.desde + 1;
    for (let n = r.desde; n <= r.hasta; n++) {
      segs.push({ tipo: 'manual', cardio: 1, dur: null, ronda: n - r.desde + 1, total: tot, etq: 'ESCALÓN ' + n, combo: n + ' ' + e.nombre.toLowerCase(), ej: n + ' ' + e.nombre.toLowerCase(), met: e.met, reps: n, fig: figCardio(e), info: 'Toca «Hecho» al terminar' });
      if (n < r.hasta && r.descanso_s) segs.push(D(r.descanso_s, n - r.desde + 1, tot, (n + 1) + ' ' + e.nombre.toLowerCase(), figCardio(e)));
    }
  } else {
    const E = r.ejercicios.map(e => ejCardio(e, lluvia)), R = r.rondas;
    for (let k = 1; k <= R; k++) {
      E.forEach((e, i) => {
        const nx = E[i + 1] || (k < R ? E[0] : null), last = i === E.length - 1;
        segs.push(W(e, e.s || r.trabajo_s, k, R, nx ? nx.nombre : (r.remate ? ejCardio(r.remate, lluvia).nombre : '')));
        if (!last && r.descanso_s) segs.push(D(r.descanso_s, k, R, nx.nombre, figCardio(nx)));
      });
      if (k < R && r.descanso_ronda_s) segs.push(D(r.descanso_ronda_s, k, R, E[0].nombre, figCardio(E[0]), 'Ronda ' + (k + 1) + ' de ' + R));
      else if (k < R && r.descanso_s && !r.descanso_ronda_s) segs.push(D(r.descanso_s, k, R, E[0].nombre, figCardio(E[0])));
    }
    if(r.cierre)segs.push(D(r.descanso_s,R,R,'',null,'Recupera la respiración'));
    if(r.id==='sorpresa') segs.push(D(20,R,R,'',null,'Vuelta a la calma')); if (r.remate) { const e = ejCardio(r.remate, lluvia); segs.push(Object.assign(W(e, e.s || 60, R, R, ''), { remate: true })); }
  }
  // marca el inicio de la última ronda
  const ultR = segs.find(x => x.tipo !== 'rest' && x.tipo !== 'prep' && x.total > 1 && x.ronda === x.total && !x.bloque);
  if (ultR && !r.cierre && r.formato === 'intervalos') ultR.ultimaRonda = true;
  if(r.cierre)for(let i=1;i<segs.length;i++){
    const s=segs[i];
    s.ronda=Math.ceil(i/2);s.total=(segs.length-1)/2;
    if(s.tipo==='work')s.etq=r.sinSalto?'PASOS':s.fig==='saltar_cuerda'?'CUERDA':'SOMBRA';
    if(s.tipo==='rest'&&r.cierre==='mixto'&&s.sig)s.combo=s.fig==='saltar_cuerda'?'Prepara la cuerda':'Aparta la cuerda';
  }
  return segs;
}
const metSeg = s => (s.mezcla ? CMET(s.met) * s.mezcla + MET.reposo * (1 - s.mezcla) : CMET(s.met));
function estCardio(r, lluvia) {
  const kg = pesoPara(); let seg = 0, kc = 0;
  for (const s of segsCardio(r, lluvia)) { if (s.tipo === 'prep') continue; const d = s.dur ?? (s.reps || 5) * 4; seg += d; kc += metSeg(s) * (kg || 0) * d / 3600; }
  return { seg, kcal: kg ? Math.round(kc) : 0 };
}
function estructuraCardio(r) {
  if (r.formato === 'tabata') return `${r.bloques.length} bloques × ${r.rondas} rondas · ${r.trabajo_s} s / ${r.descanso_s} s · ${fmt(r.descanso_bloque_s)} entre bloques`;
  if (r.formato === 'emom') return `${r.minutos} minutos · una tarea cada minuto, ${r.tareas.length} tareas en rotación`;
  if (r.formato === 'escalera') { let t = 0; for (let n = r.desde; n <= r.hasta; n++) t += n; return `De ${r.desde} a ${r.hasta} · ${t} ${r.ejercicio.nombre.toLowerCase()} en total · ${r.descanso_s} s entre escalones`; }
  const t = r.trabajo_s ? `${r.trabajo_s} s / ${r.descanso_s} s` : 'sin descanso';
  return `${r.rondas} rondas · ${r.ejercicios.length} ejercicios · ${t}${r.descanso_ronda_s ? ' · ' + fmt(r.descanso_ronda_s) + ' entre rondas' : ''}`;
}
function listaCardio(r, lluvia) {
  const L = r.formato === 'tabata' ? r.bloques : r.formato === 'emom' ? r.tareas : r.formato === 'escalera' ? [r.ejercicio] : [...r.ejercicios, ...(r.remate ? [r.remate] : [])];
  return L.map(e => ejCardio(e, lluvia));
}
function generarCardio() {
  const o = UI.cardioOpts, C = P().cardio, n = (UI.cardioN = (UI.cardioN || 0) + 1);
  const rr = azar(semilla('cardio|' + isoLocal() + '|' + n + '|' + JSON.stringify(o)));
  const pool = C.pool.filter(e => (o.impacto === 'alto' || e.impacto === 'bajo') && (!e.equipo || (e.equipo === 'saco' ? o.saco && !UI.lluvia : o.mancuernas)));
  const altos = pool.filter(e => e.impacto === 'alto'), sel = [];
  if (o.impacto === 'alto' && altos.length) sel.push(altos.splice(Math.floor(rr() * altos.length), 1)[0]);
  const resto = pool.filter(e => !sel.includes(e));
  while (sel.length < 4 && resto.length) sel.push(resto.splice(Math.floor(rr() * resto.length), 1)[0]);
  const R = { 12: 3, 16: 4, 20: 5 }[o.min] || 3, eq = [...new Set(sel.map(e => e.equipo).filter(Boolean))];
  return { id: 'sorpresa', emoji: '🎲', nombre: 'Cardio sorpresa', desc: 'Generado para ti con lo que elegiste. Cambia cada vez que tocas 🎲.', nivel: o.impacto === 'alto' ? 'Duro' : 'Medio', impacto: o.impacto, equipo: eq,
    formato: 'intervalos', rondas: R, trabajo_s: 40, descanso_s: 20, descanso_ronda_s: 20, ejercicios: sel.map(e => ({ nombre: e.nombre, met: e.met })) };
}
function cardiosSemana(k){
  const lista=S.extras.filter(x=>x.tipo==='cardio'&&claveSemana(parseISO(x.fecha))===k);
  for(const s of S.sesiones)if(s.saco?.asaltosHechos&&claveSemana(parseISO(s.fecha))===k){
    const i=lista.findIndex(x=>x.sesionId===s.id),segundos=s.saco.asaltosHechos*s.saco.asaltoS;
    if(i<0)lista.push({sesionId:s.id,segundos,kcal:0});
    else lista[i]={...lista[i],segundos:lista[i].segundos+segundos};
  }
  return lista
}
function tarjetaCardio() {
  const C = P().cardio; if (!C) return '';
  const n = cardiosSemana(claveSemana()).length;
  return `<div class="card" id="cardio"><div class="row sb"><h2>🫀 Cardio</h2>${n ? '<span class="chip te">' + n + ' esta semana</span>' : ''}</div>
    ${Cierre.acceso("Boxeo, cuerda o mixto")}
    <div class="extras">${C.rutinas.map(r => { const e = estCardio(r, UI.lluvia); return `<button class="xtra" data-act="cardio" data-id="${r.id}"><span class="xe">${r.emoji}</span><b>${esc(r.nombre)}</b><small>${Math.round(e.seg / 60)} min${e.kcal ? ' · ≈' + e.kcal + ' kcal' : ''}</small><span class="imp ${r.impacto}">${r.impacto === 'alto' ? 'Con saltos' : r.impacto === 'bajo' ? 'Sin saltos' : 'Impacto medio'}${r.equipo.includes('saco') ? ' · saco' : r.equipo.includes('mancuernas') ? ' · mancuernas' : ''}</span></button>`; }).join('')}
    <button class="xtra sorpresa" data-act="cardio" data-id="sorpresa"><span class="xe">🎲</span><b>Cardio sorpresa</b><small>Se genera a tu medida</small></button></div></div>`;
}
function modalCardioLista() {
  const C = P().cardio; if (!C) return;
  modal(`<div class="row sb"><h2>🫀 Elegir cardio</h2><button class="btn sm ghost" data-act="cerrar-modal">Cerrar</button></div>
    ${Cierre.acceso("Boxeo, cuerda o mixto")}<p class="mut sm">Otras rutinas</p>
    <div class="extras">${[...C.rutinas, { id: 'sorpresa', emoji: '🎲', nombre: 'Cardio sorpresa' }].map(r => { const e = r.id === 'sorpresa' ? null : estCardio(r, UI.lluvia); return `<button class="xtra" data-act="cardio" data-id="${r.id}"><span class="xe">${r.emoji}</span><b>${esc(r.nombre)}</b><small>${e ? Math.round(e.seg / 60) + ' min' + (e.kcal ? ' · ≈' + e.kcal + ' kcal' : '') : 'A tu medida'}</small></button>`; }).join('')}</div>`);
}
function modalCardio(id) {
  const r = cardioRutina(id); if (!r) return;
  UI.cardioSel = id;
  const lluvia = UI.lluvia, est = estCardio(r, lluvia), L = listaCardio(r, lluvia), o = UI.cardioOpts;
  const opt = (k, v, t) => `<button class="${(k === 'min' ? o.min === v : k === 'impacto' ? o.impacto === v : o[k]) ? 'on' : ''}" data-act="cardio-opt" data-k="${k}" data-v="${v}">${t}</button>`;
  modal(`<div class="row sb"><h2>${r.emoji} ${esc(r.nombre)}</h2><button class="btn sm ghost" data-act="cerrar-modal">Cerrar</button></div>
    <p class="mut sm" style="margin:0 0 8px">${esc(r.desc)}</p>
    <div class="chips" style="margin:0 0 8px"><span class="chip">⏱ ${Math.round(est.seg / 60)} min</span>${est.kcal ? `<span class="chip or">🔥 ≈ ${est.kcal} kcal</span>` : '<span class="chip">🔥 anota tu peso en Ajustes</span>'}<span class="chip">${esc(IMPACTO[r.impacto] || '')}</span><span class="chip">${esc(r.nivel)}</span></div>
    ${id === 'sorpresa' ? `<div class="opts">${opt('min', 12, '12 min')}${opt('min', 16, '16 min')}${opt('min', 20, '20 min')}</div><div class="opts">${opt('impacto', 'alto', '💥 Con saltos')}${opt('impacto', 'bajo', '🤫 Sin saltos')}${opt('saco', 1, '🥊 Saco')}${opt('mancuernas', 1, '🏋️ Mancuernas')}</div><button class="btn ghost sm full" data-act="cardio-gen" style="margin-bottom:8px">🎲 Generar otra</button>` : ''}
    <p class="xs mut" style="margin:0 0 4px">${esc(estructuraCardio(r))}</p>
    ${L.map(e => `<div class="set-line"><span class="row">${Fig.svg(figCardio(e), 'mini')}<span><b>${esc(e.nombre)}</b>${e.s ? '<br><small class="mut">' + e.s + ' s</small>' : ''}</span></span></div>`).join('')}
    ${r.nota ? '<p class="sm" style="margin:10px 0 0;color:#FFC9A6">⚠️ ' + esc(r.nota) + '</p>' : ''}
    ${r.equipo.includes('saco') || id === 'sorpresa' ? `<div class="set-line" style="border:0"><label><b>🌧️ Lluvia: sin saco</b><div class="mut sm">Los golpes al saco pasan a sombra</div></label>${sw('data-cardio-lluvia', lluvia)}</div>` : ''}
    <p class="mut xs" style="margin:8px 0 10px">${esc(P().cardio.nota)}</p>
    <button class="btn full" data-act="cardio-empezar" data-id="${r.id}">Empezar cardio 🫀</button>`);
}
function timerCardio(r, lluvia, sesionId) {
  const segs = segsCardio(r, lluvia), kg = pesoPara();
  let {kcal=0,total=0,activo=0,hechos=0,cuerdaS=0}=Continuidad.memoria();
  const trabajos = segs.filter(s => s.tipo !== 'prep' && s.tipo !== 'rest').length;
  const E = s => Math.min(1, 0.2 + 0.6 * ((s.ronda || 1) / (s.total || 1)) + (s.bloque ? 0.2 * s.bloque / s.bloques : 0));
  Timer.abrir({tipo:'cardio',sesion:sesionId,param:{r,lluvia},estado:()=>({kcal,total,activo,hechos,cuerdaS}),
    titulo: r.emoji + ' ' + r.nombre, segs, finTxt: '¡Cardio terminado!',
    hooks: {
      seg: (s, sq) => {
        if (sq.atrasado) return;
        if (s.tipo === 'prep') { Coach.decir('inicio', {}, { energia: 0.3 }); return; }
        if (s.tipo === 'rest') { Sonido.pip(false); vibrar(200); if (s.dur >= 12 && s.sig) Coach.decir('sig', { sig: s.sig }, { energia: 0.2 }); return; }
        Sonido.doble(); vibrar(300);
        if (s.tipo === 'rafaga') Coach.decir('rafaga', {}, { energia: 1 });
        else if (s.ultimaRonda) { Coach.decir('ultimaRonda', {}, { energia: 0.9 }); setTimeout(() => Voz.decir(s.ej, { prio: 1, energia: 0.9 }), 2600); }
        else if (s.bloque && s.ronda > 1) Coach.decir(s.ronda === s.total ? 'ultimaRonda' : 'ronda', { n: s.ronda, t: s.total }, { energia: E(s) });
        else Coach.decir('ej', { ej: s.ej }, { energia: E(s) });
      },
      sec: (s, r2, sq) => {
        if (sq.atrasado) return;
        if (s.tipo !== 'rest' && s.tipo !== 'prep' && s.dur) {
          if (s.dur >= 40 && r2 === Math.round(s.dur / 2) && Math.random() < 0.7 * Coach.factor()) Coach.decir('animo', {}, { prio: 1, energia: E(s) });
          else if (s.dur >= 20 && s.dur < 40 && r2 === Math.round(s.dur / 2) && Math.random() < 0.35 * Coach.factor()) Coach.decir('animo', {}, { prio: 1, energia: E(s) });
          if (r2 === 10 && s.dur >= 45) { Sonido.clack(); Coach.decir('s10', {}, { energia: 1 }); }
        }
        if (r2 <= 3 && r2 > 0 && s.dur > 5) Sonido.pip(r2 === 1);
      },
      finSeg: (s, el, auto, sq) => {
        if (s.tipo === 'prep') return;
        const e = Math.max(0, Math.min(el, s.dur ?? el)); total += e;
        if (kg) kcal += metSeg(s) * kg * e / 3600;
        if (s.tipo !== 'rest') { activo += e; if(r.cierre&&s.fig==='saltar_cuerda')cuerdaS+=e; if (s.dur == null ? sq.confirmada : e >= s.dur * 0.6) hechos++;sq.confirmada=false; }
      },
      fin: (completo) => {
        Sonido.campana(3); vibrar([400, 150, 400]);
        const X = XPR(), min = activo / 60, xp = hechos>0 && min >= 3 ? (X.cardio_base || 30) + Math.round(Math.min(30, min) * (X.cardio_min || 3)) : 0;
        if (total >= 30 && (!r.cierre || activo>0)) {
          const x = { id: uid('c'), tipo: 'cardio', ejercicios:Timer.cfg.actividad, rutinaId: r.id, nombre: r.nombre, emoji: r.emoji, fecha: isoLocal(), ts: Date.now(), segundos: Math.round(total), activo: Math.round(activo), kcal: kg ? Math.round(kcal) : 0, xp, completo: !!completo&&hechos===trabajos, lluvia: !!lluvia, sesionId: sesionId || null, hechos, trabajos };
          if(r.cierre)x.cuerdaS=Math.round(cuerdaS); S.extras.push(x); guardar();
          Timer.cfg.finTxt = r.cierre ? (x.completo?'Completado':'Parcial')+' · '+fmt(x.activo)+' en movimiento · '+fmt(x.segundos)+' total' : (x.kcal ? '🔥 ≈ ' + x.kcal + ' kcal · ' : '') + '+' + xp + ' XP · ' + fmt(total) + (kg ? '' : ' · anota tu peso para ver calorías');
          setTimeout(() => revisarRetos(), 400);
        } else Timer.cfg.finTxt = r.cierre?'Sin registro. Se requieren 30 s de sesión y algo de movimiento.':'Muy corto para guardarlo. ¡La próxima va completa!';
        if (completo) Coach.decir('fin', {}, { energia: 0.6 });
      }
    },
    alSalir: () => { if (UI.vista === 'hoy' || UI.vista === 'historial') render(); }
  });
}

