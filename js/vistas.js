'use strict';
/* =========================================================
   11. VISTAS
   ========================================================= */
function render() {
  const v = UI.vista, app = $('#app');
  const views = { hoy: Kage.inicio, catalogo: vHoy, perfil: Kage.perfil, sesion: vSesion, historial: vHistorial, detalle: vDetalle, progreso: vProgreso, ajustes: vAjustes, plan: vPlan };
  app.innerHTML = (views[v] || Kage.inicio)();
  const tabV = v === 'sesion' ? 'hoy' : v === 'detalle' || v==='historial' ? 'progreso' : v === 'plan' ? 'ajustes' : v;
  document.querySelectorAll('#nav button').forEach(b => {const actual=b.dataset.v===tabV;b.classList.toggle('act',actual);if(actual)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  const navHoy = $('#nav button[data-v="hoy"]');
  $('#navHoyTxt').textContent = S.activa ? 'Misión' : 'Hoy';
  navHoy.querySelector('.dot')?.remove(); if (S.activa) navHoy.insertAdjacentHTML('beforeend', '<i class="dot"></i>');
  const { semana, ciclo } = semanaCiclo(); $('#chipCiclo').textContent = 'C' + ciclo + ' · S' + semana + (esDescarga(semana) ? ' ↓' : '');
  pintarMusica(); actualizarRelojes(); Fig.montar(app); Kage.montar(app);
}
function actualizarRelojes(){Movil.reloj()}

const sw = (attrs, on) => `<label class="sw"><input type="checkbox" ${attrs} ${on ? 'checked' : ''}><i></i></label>`;
const stepper = (act, val, extra = '') => `<div class="stepper"><button data-act="${act}" data-d="-1" ${extra}>−</button><output>${val}</output><button data-act="${act}" data-d="1" ${extra}>+</button></div>`;

/* ---------- Hoy ---------- */
function rachaSemanas() {
  let n = 0; const lun = lunesDe(new Date());
  for (let w = 0; w < 104; w++) {
    const ini = new Date(lun); ini.setDate(ini.getDate() - 7 * w); const fin = new Date(ini); fin.setDate(fin.getDate() + 7);
    const c = S.sesiones.filter(s => { const d = parseISO(s.fecha); return d >= ini && d < fin; }).length;
    if (c >= 4) n++; else if (w > 0) break;
  }
  return n;
}
function rangoActual() { return RANGOS().find(r => r.id === S.rango.actual) || RANGOS()[0]; }

function vHoy() {
  const { semana, ciclo } = semanaCiclo(), desc = esDescarga(semana), rec = misionRecomendada();
  const dia = (UI.diaSel && diaPorId(UI.diaSel)) || rec;
  let h = '';
  h+='<div data-rc-aviso>'+Edicion.aviso()+'</div>';
  const dCopia = S.ajustes.ultimaCopia ? diasEntre(new Date(S.ajustes.ultimaCopia), new Date()) : null;
  if (S.sesiones.length >= 2 && (dCopia == null || dCopia >= S.ajustes.recordatorioDias))
    h += `<div class="banner"><span>💾 ${dCopia == null ? 'Aún no has hecho copia de seguridad.' : 'Tu última copia es de hace ' + dCopia + ' días.'}</span><button class="btn sm" data-act="exportar">Copiar</button></div>`;
  if (S.activa) {
    const st = statsSesion(S.activa);
    h += `<div class="card hl"><div class="kicker">${S.activa.tipo === 'extra' ? 'Rutina extra en curso' : 'Misión en curso'}</div><div class="hero-t">${esc(S.activa.nombreDia)}</div>
      <div class="mut sm">${S.activa.fecha !== isoLocal() ? 'Empezada el ' + fechaLarga(S.activa.fecha) + ' · ' : ''}${st.hechas}/${st.total} series · <span data-reloj></span></div>
      <button class="btn full" style="margin-top:12px" data-act="nav" data-v="sesion">Continuar ▶</button></div>`;
  }
  h += '<div class="khead"><div class="kicker">Biblioteca</div><h1>Entrenar</h1></div>'+Kage.accesos();
  const seguidos = diasSeguidos(), hoyHecho = S.sesiones.some(x => x.fecha === isoLocal() && x.tipo !== 'extra');
  if (hoyHecho) h += `<div class="banner"><span>✅ Ya completaste una misión hoy. ¿Quieres más? Prueba una rutina extra.</span></div>`;
  else if (seguidos >= 3) h += `<div class="banner"><span>😮‍💨 Llevas ${seguidos} días seguidos entrenando. Descansar también es entrenar: hoy te vendría bien la rutina de movilidad.</span></div>`;
  h += `<div class="row sb" style="margin:6px 2px 8px"><h2 style="font-size:17px">Elige tu misión</h2><span class="mut sm">Ciclo ${ciclo} · S${semana}${desc ? ' · <b style="color:var(--am)">descarga</b>' : ''}</span></div>
    <div class="misiones">${P().dias.map(d => { const u = ultimaVez(d.id); return `<button class="mis ${d.id === dia.id ? 'on' : ''}" data-act="dia-sel" data-id="${d.id}"><span class="mnum">M${d.mision}</span><span class="mtxt"><b>${esc(d.nombre)}</b><small>${esc(d.enfoque)}</small></span><span class="mmeta">${d.id === rec.id ? '<i class="chip or">Recomendada</i>' : ''}<small>${u == null ? 'Nueva' : u === 0 ? 'Hoy' : u === 1 ? 'Ayer' : 'Hace ' + u + ' días'}</small></span></button>`; }).join('')}</div>`;
  const ejs = ejerciciosDelDia(dia).map(e=>resolverEj(e,UI.lluvia)), b = P().saco.bloques[dia.saco_ref] || {}, nA = desc ? reducir(b.asaltos || 0) : b.asaltos, fijo = S.ajustes.variar.frecuencia === 'nunca';
  const est = S.ajustes.saco.estilo === 'auto' ? ESTILOS[estiloSesion(S.sesiones.filter(x => x.tipo !== 'extra').length)] : ESTILOS[S.ajustes.saco.estilo];
  h += `<div class="card hl"><div class="kicker">Misión ${dia.mision}${dia.id === rec.id ? ' · recomendada' : ''}</div>
    <div class="hero-t">${esc(dia.nombre)}</div><div class="mut">${esc(dia.enfoque)}</div>
    <div class="chips" style="margin:12px 0 8px">
      <span class="chip">💪 ${ejs.length} ejercicios</span>
      <span class="chip">${UI.lluvia ? '🌧️ Sombra' : '🥊 Saco'} · ${nA}×${fmt(b.asalto_s || 0)}</span><span class="chip">Cuerda · 4–8 min</span><span class="chip">Abdominales</span>
      ${est ? `<span class="chip">${est.emoji} ${esc(est.nombre)}</span>` : ''}
      ${dia.emom_ref ? '<span class="chip">⏱ EMOM 12 min</span>' : ''}
    </div>
    <div class="ej-prev">${ejs.map(e => `<span class="${e.esVariante ? 'v' : ''}">${e.esVariante ? '✦ ' : ''}${esc(e.nombre)}</span>`).join('')}</div>
    <div class="row sb" style="margin:4px 0 8px;gap:10px"><span class="mut xs">${fijo ? 'Plan fijo' : 'Los ejercicios cambian ' + FRECUENCIAS[S.ajustes.variar.frecuencia] + ' · ✦ variante'}</span>${fijo ? '' : `<button class="btn sm ghost" data-act="variar" data-id="${dia.id}">🎲 Otra variante</button>`}</div>
    <div class="set-line" style="border:0;padding:4px 0 12px"><label><b>🌧️ Modo lluvia</b><div class="mut sm">Sin barra y sombra en lugar de saco</div></label>${sw('data-lluvia', UI.lluvia)}</div>
    <button class="btn full" data-act="empezar" data-id="${dia.id}" ${S.activa ? 'disabled' : ''}>Empezar misión ⚔️</button>
    ${S.activa ? '<p class="mut xs c" style="margin:8px 0 0">Termina o descarta la sesión en curso primero.</p>' : ''}
    <button class="btn ghost full" data-act="ir-dojo" style="margin-top:8px">¿Hoy sin fuerza? 🥋 Rutina de combate</button></div>`;
  h += tarjetaRetos();
  const lun = lunesDe(new Date()); let cnt = 0, dots = '';
  for (let i = 0; i < 7; i++) {
    const d = new Date(lun); d.setDate(d.getDate() + i); const iso = isoLocal(d);
    const ss = S.sesiones.filter(s => s.fecha === iso && s.tipo !== 'extra'); if (ss.length) cnt++;
    dots += `<div class="wd ${ss.length ? 'done' : ''} ${iso === isoLocal() ? 'today' : ''}">${DIAS[d.getDay()].slice(0, 2)}<b>${ss.length ? ss[0].mision : d.getDate()}</b></div>`;
  }
  const rs = rachaSemanas();
  h += `<div class="card"><div class="row sb"><h2>Esta semana</h2><span class="chip ${cnt >= 4 ? 'or' : ''}">${cnt}/5 misiones</span></div>
    <div class="week">${dots}</div>${(() => { const kc = S.sesiones.filter(s => parseISO(s.fecha) >= lun).reduce((a, s) => a + ((kcalDe(s) || {}).total || 0), 0) + S.extras.filter(x => parseISO(x.fecha) >= lun).reduce((a, x) => a + kcalExtra(x), 0); return kc ? '<p class="sm" style="margin:10px 0 0">🔥 ≈ <b>' + fmtNum(kc) + ' kcal</b> quemadas esta semana</p>' : ''; })()}<p class="mut sm" style="margin:10px 0 0">${rs ? '🔥 Racha: ' + rs + (rs === 1 ? ' semana' : ' semanas') + ' con 4 o más misiones.' : 'Completa 4 misiones esta semana para empezar tu racha.'}</p></div>`;
  h += `<div class="card"><h2>⚡ Rutinas extra</h2><p class="mut sm" style="margin:0 0 10px">Sesiones cortas para hacer aparte, después de una misión o en días de descanso.</p>
    <div class="extras">${(P().rutinas_extra || []).map(x => `<button class="xtra" data-act="extra" data-id="${x.id}"><span class="xe">${x.emoji}</span><b>${esc(x.nombre)}</b><small>${x.duracion_min} min · ${x.fuerza.length} ejercicios</small></button>`).join('')}</div></div>`;
  h += tarjetaDojo();
  h += tarjetaCardio();
  if (desc) h += `<div class="card"><h2>📋 Semana de marcas</h2><p class="mut sm" style="margin:0 0 10px">Semana de descarga: buen momento para medir tus marcas o presentar tu examen de rango.</p><button class="btn ghost full" data-act="tests">Registrar marcas</button></div>`;
  h += `<div class="card"><div class="row sb"><div><h2>💥 Desahogo rápido</h2><div class="mut sm">Saco libre, sin combos, cuando lo necesites.</div></div><button class="btn sm" data-act="desahogo-rapido">Ir</button></div></div>`;
  return h;
}
function modalExtra(id) {
  const x = (P().rutinas_extra || []).find(r => r.id === id); if (!x) return; UI.extraSel=id;
  modal(`<div class="row sb"><h2>${x.emoji} ${esc(x.nombre)}</h2><button class="btn sm ghost" data-act="cerrar-modal">Cerrar</button></div>
    <p class="mut sm" style="margin:0 0 10px">${esc(x.desc)} · ${x.duracion_min} min</p>
    ${x.fuerza.map(e=>resolverEj(e,UI.lluvia)).map(e => `<div class="set-line"><span class="row">${Fig.svg(figDe(e), 'mini')}<span><b>${esc(e.nombre)}</b><br><small class="mut">${e.series} × ${rangoTxt(e.rango, e.medida)}${e.por_lado ? ' por lado' : ''}${e.requiere_barra ? ' · barra' : ''}</small></span></span></div>`).join('')}
    ${x.nota ? '<p class="sm" style="margin:10px 0 0;color:#FFC9A6">⚠️ ' + esc(x.nota) + '</p>' : ''}
    <div class="set-line" style="border:0"><label><b>🌧️ Sin barra</b><div class="mut sm">Cambia los ejercicios de barra</div></label>${sw('data-lluvia', UI.lluvia)}</div>
    <button class="btn full" data-act="extra-empezar" data-id="${x.id}" ${S.activa ? 'disabled' : ''}>Empezar ⚡</button>
    ${S.activa ? '<p class="mut xs c" style="margin:8px 0 0">Termina o descarta la sesión en curso primero.</p>' : ''}`);
}

/* ---------- Sesión en curso ---------- */
function vSesion() {
  const s = S.activa; if (!s) { UI.vista = 'hoy'; return Kage.inicio(); }
  const visor=Rincon.vista(s);if(visor)return visor;
  const pasos = PASOS.filter(([p]) => (p !== 'abs' || s.abs) && (s.tipo !== 'extra' || p === 'cal' || p === 'fuerza' || p === 'cuerda' || p === 'resumen'));
  let h = `<div class="ses-head"><div><div class="kicker">${s.tipo === 'extra' ? 'Rutina extra' : 'Misión ' + s.mision}${s.casa?' · Semana '+s.semana:''}${s.lluvia ? ' · 🌧️ lluvia' : ''}${s.descarga ? ' · descarga' : ''}</div><div class="t">${esc(s.nombreDia)}</div></div>
    <div class="clock">⏱ <span data-reloj></span></div></div>
    <div class="steps">${pasos.map(([p, n]) => `<button class="${s.paso === p ? 'on' : ''} ${pasoHecho(s, p) ? 'ok' : ''}" data-act="paso" data-p="${p}" aria-pressed="${s.paso===p}">${pasoHecho(s, p) ? '✓ ' : ''}${p==='cuerda'&&s.material?.cuerda===false?'Pasos':n}</button>`).join('')}</div>`;
  if(s.paso!=='resumen'&&(s.casa||s.paso==='fuerza')&&!Timer.sq&&!S.kage.reloj)h+=Rincon.entrar(s);
  if(s.casa)h+=Rincon.progreso(s)+Rincon.aviso(s)+Ciclo.indicacion(s,s.paso);
  h += Continuidad.panel()+Kage.controles(s); h += ({ cal: pCal, fuerza: pFuerza, saco: s.casa?Semana.boxeo:pSaco, cuerda: Cierre.panel, abs: pAbs, resumen: pResumen }[s.paso] || pCal)(s);
  if(s.paso!=='resumen'&&pasoHecho(s,s.paso))h+=Rincon.valorar(s,s.paso);
  const i = pasos.findIndex(([p]) => p === s.paso);
  if (s.paso !== 'resumen') h += `<div class="navbtns">${i > 0 ? `<button class="btn ghost" data-act="paso" data-p="${pasos[i - 1][0]}">← Atrás</button>` : '<span></span>'}<button class="btn" data-act="paso" data-p="${pasos[i + 1][0]}">Siguiente: ${pasos[i+1][0]==='cuerda'&&s.material?.cuerda===false?'Pasos':pasos[i+1][1]} →</button></div>`;
  return h;
}
function pCal(s) {
  return `<div class="card"><h2>Calentamiento · ${s.tipo==="extra"?3:10} min</h2>${s.cal.map((c, i) => `<label class="check-item"><input type="checkbox" data-cal="${i}" ${c.hecho ? 'checked' : ''}>${Fig.svg(Fig.clave(c.id, c.nombre), 'mini')}<div><div class="b">${esc(c.nombre)}</div>${c.det ? '<div class="mut sm">' + esc(c.det) + '</div>' : ''}</div></label>`).join('')}
    <button class="btn ghost full" style="margin-top:10px" data-act="cal-todo">Marcar todo</button></div>`;
}
function pFuerza(s) {
  const dia = diaPorId(s.diaId) || {}; let h = Interfaz.series(s), bloq = null;
  s.fuerza.forEach((e, i) => {
    if(s.uno&&i!==Interfaz.indice(s))return;
    if (e.bloque && e.bloque !== bloq) { bloq = e.bloque; h += `<div class="blk-h">Bloque ${esc(e.bloque)}${dia.bloques && dia.bloques[e.bloque] ? ' · ' + esc(dia.bloques[e.bloque]) : ''}</div>`; }
    const done = e.series.filter(x => x.hecha).length, sg = sugerencia(e, s.descarga), ult = textoUltima(e.ejId), kgOn = usaKg(e.carga);
    h += `<div data-ficha="${i}" class="card ej ${done === e.series.length ? 'done' : ''}">
      <div class="top"><div><div class="nm">${esc(e.nombre)}</div>
        <div class="mut sm">${e.series.length} × ${rangoTxt(e.rango, e.medida)}${e.porLado ? ' por lado' : ''} · descanso ${fmt(e.descanso)}${e.tempo ? ' · tempo ' + esc(e.tempo) : ''}${e.esVariante ? ' · <span style="color:var(--or2)">✦ variante</span>' : ''}</div>
        ${e.sustituyeA ? '<div class="sm" style="color:#8DB2FF">🌧️ Sustituye a: ' + esc(e.sustituyeA) + '</div>' : ''}</div>
        <div class="cnt">${done}/${e.series.length}</div></div>
      ${visEj(figDe(e))}${Kage.demo(e)}${done===0&&!s.casa?`<button class="klink" data-act="dcambiar" data-i="${i}">Cambiar este ejercicio ↗</button>`:""}${Avance.resumen(e)}
      <div class="sug ${sg.tipo}">${esc(sg.txt)}</div>
      ${ult ? '<div class="mut xs">Última vez · ' + esc(ult) + '</div>' : ''}
      ${e.notas&&!s.casa ? '<details><summary>Notas técnicas</summary><p>' + esc(e.notas) + '</p></details>' : ''}
      <div class="sets"><div class="srow hd"><span>#</span><span>${e.medida === 's' ? 'Segundos' : 'Reps'}</span><span>${kgOn ? (e.carga === 'mancuerna' ? 'kg' : 'Lastre') : ''}</span><span>RIR</span><span></span></div>
      ${e.series.map((x, j) => `<div class="srow ${x.hecha ? 'ok' : ''}"><span class="n">${x.n}</span>
        <div class="vw"><input type="number" inputmode="numeric" min="0" data-in="valor" data-e="${i}" data-s="${j}" value="${x.valor ?? ''}" placeholder="${sugeridoSerie(e, j)}" aria-label="${e.medida === 's' ? 'Segundos' : 'Repeticiones'} serie ${x.n}">
        ${e.medida === 's' ? `<button class="cr" data-act="crono" data-e="${i}" data-s="${j}" aria-label="Cronómetro">⏱</button>` : ''}</div>
        ${kgOn ? `<input type="number" inputmode="decimal" step="0.5" min="0" data-in="kg" data-e="${i}" data-s="${j}" value="${x.kg ?? ''}" placeholder="0" aria-label="kg">` : '<span></span>'}
        <select data-in="rir" data-e="${i}" data-s="${j}" aria-label="RIR"><option value="">–</option>${[0, 1, 2, 3, 4].map(r => `<option value="${r}" ${x.rir === r ? 'selected' : ''}>${r === 4 ? '4+' : r}</option>`).join('')}</select>
        <button class="chk" data-act="serie" data-e="${i}" data-s="${j}" aria-label="Serie ${j+1} de ${esc(e.nombre)}" aria-pressed="${!!x.hecha}">✓</button></div>`).join('')}</div></div>`;
  });
  h+=Interfaz.siguiente(s);
  if (s.emom) {
    const em = P().emoms[s.emom.id];
    h += `<div class="card ${s.emom.hecho ? 'ej done' : ''}"><div class="row sb"><h2>⏱ ${esc(em.nombre)}</h2>${s.emom.hecho ? '<span class="chip te">✓ ' + s.emom.minutos + ' min</span>' : ''}</div>
      <ul class="sm" style="margin:4px 0 12px;padding-left:18px">${em.minutos.map(m => '<li style="display:flex;align-items:center;gap:10px;margin:4px 0">' + Fig.svg(Fig.clave(null, m.trabajo), 'mini') + '<span>' + (m.patron ? 'Minutos ' + (m.patron === 'impar' ? 'impares' : 'pares') : 'Minuto ' + m.min) + ': ' + esc(m.trabajo) + '</span></li>').join('')}</ul>
      ${em.ajuste ? '<p class="mut xs" style="margin:-4px 0 10px">' + esc(em.ajuste) + '</p>' : ''}
      <button class="btn full ${s.emom.hecho ? 'ghost' : ''}" data-act="emom">${s.emom.hecho ? 'Repetir EMOM' : 'Iniciar EMOM ▶'}</button></div>`;
  }
  h += `<p class="mut xs c">RIR = repeticiones que te quedaban en reserva. Si dejas un campo vacío, al marcar ✓ se usa el valor gris.</p>`;
  return h;
}
function pSaco(s) {
  const sc = s.saco, b = P().saco.bloques[sc.bloqueId] || {}, E = ESTILOS[sc.estilo] || null, A = S.ajustes;
  const combos = sc.combosLista && sc.combosLista.length ? sc.combosLista : (b.combos || []);
  let h = `<div class="card hl"><div class="kicker">Cardio · 1 de 2 · ${sc.modo === 'sombra' ? '🌧️ Sombra (shadowboxing)' : '🥊 Saco'} · guardia ${esc(P().saco.guardia)}</div>
    <h2 style="font-size:20px;margin:4px 0">${E ? E.emoji + ' ' + esc(E.nombre) : '📋 ' + esc(b.nombre || 'Saco')}</h2><div class="mut sm">${esc(E ? E.desc : (b.foco || ''))}</div>
    <div class="mut xs" style="margin-top:4px">Estructura: ${esc(b.nombre || '')}${b.rpe_objetivo ? ' · RPE objetivo ' + b.rpe_objetivo : ''}</div>
    ${E && E.nota ? '<p class="sm" style="margin:8px 0 0;color:#FFC9A6">⚠️ ' + esc(E.nota) + '</p>' : ''}
    <div class="chips" style="margin:12px 0 4px">${[...ESTILO_ORDEN, 'bloque'].map(k => `<button class="sel-chip ${sc.estilo === k ? 'on' : ''}" data-act="estilo" data-k="${k}">${k === 'bloque' ? '📋 Fijos' : ESTILOS[k].emoji + ' ' + ESTILOS[k].nombre}</button>`).join('')}</div>
    <div class="set-line"><label>Asaltos</label>${stepper('saco-adj', sc.asaltosPlan, 'data-k="asaltosPlan"')}</div>
    <div class="set-line"><label>Duración del asalto</label>${stepper('saco-adj', fmt(sc.asaltoS), 'data-k="asaltoS"')}</div>
    <div class="set-line"><label>Descanso</label>${stepper('saco-adj', fmt(sc.descansoS), 'data-k="descansoS"')}</div>
    <div class="set-line"><label><b>Voz de entrenador</b><div class="mut sm">${A.voz.estilo === 'combos' ? 'Solo combos' : 'Combos + frases de ánimo'} · ritmo ${esc(A.voz.ritmo)}</div></label>${sw('data-aj="voz.activa"', A.voz.activa)}</div>
    ${b.rafagas ? '<p class="sm" style="margin:8px 0 0">⚡ Ráfaga de ' + b.rafagas.trabajo_s + ' s cada ' + b.rafagas.cada_s + ' s: ' + esc(E && E.raf ? E.raf.txt : 'golpes rectos') + '.</p>' : ''}
    <button class="btn full" style="margin-top:12px" data-act="saco-start">${sc.terminado ? 'Repetir asaltos' : 'Empezar asaltos ▶'}</button></div>`;
  h += `<div class="card"><div class="row sb"><h3>Combinaciones de hoy</h3>${sc.estilo !== 'bloque' ? '<button class="btn sm ghost" data-act="combos-nuevos">🎲 Otros</button>' : ''}</div>
    <p class="mut xs" style="margin:0 0 8px">${sc.estilo === 'bloque' ? 'Combos fijos del bloque (edítalos en el plan).' : 'Generadas para este estilo.'} Toca para marcar las que trabajaste.</p>
    <div class="combo-list">${combos.map(c => `<button class="combo ${sc.combos.includes(c) ? 'on' : ''}" data-act="combo-tg" data-c="${esc(c)}"><b>${esc(c)}</b><span>${esc(comboNombre(c))}</span>${Fig.svg('combo:' + c, 'cmb')}</button>`).join('')}</div></div>`;
  const conPiernas = sc.estilo === 'muaythai' || sc.estilo === 'kickboxing';
  const guia = ['1', '2', '3', '4', '5', '6', '2b', 'S', 'R', ...(conPiernas ? ['TE', 'PD', 'PI', 'LD', 'RD', 'CD'] : [])];
  h += `<div class="card"><details><summary><b>Guía de golpes</b> · ${esc(P().saco.guardia)}${conPiernas ? ' · con piernas' : ''}</summary><div class="golpes" style="margin-top:10px">${guia.map(g => `<div>${Fig.svg('combo:' + g)}<b>${g}</b> ${esc(comboNombre(g))}</div>`).join('')}</div></details></div>`;
  if (sc.terminado || sc.asaltosHechos) {
    h += `<div class="card"><h3>Registro del bloque</h3>
      <div class="set-line"><label>Asaltos completados</label>${stepper('saco-adj', sc.asaltosHechos + '/' + sc.asaltosPlan, 'data-k="asaltosHechos"')}</div>
      <label class="f mut sm" style="display:block;margin:10px 0 6px">Intensidad percibida (RPE)</label>
      <div class="rpe">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => `<button class="${sc.rpe === n ? 'on' : ''}" data-act="rpe" data-n="${n}">${n}</button>`).join('')}</div>
      <textarea class="inp" style="margin-top:10px" placeholder="Notas (opcional)" data-txt="saco.notas">${esc(sc.notas)}</textarea></div>`;
  }
  if (A.desahogo.activo) {
    const ok = sc.desahogoS > 0;
    h += `<div class="card"><div class="row sb"><h2>💥 Tiempo para desahogar</h2>${ok ? '<span class="chip te">✓ ' + fmt(sc.desahogoS) + '</span>' : ''}</div>
      <p class="mut sm" style="margin:0 0 10px">Golpeo libre, sin combos dictados. Suelta la tensión con técnica.${ok && sc.animoAntes && sc.animoDespues ? ' Ánimo: ' + MOODS[sc.animoAntes - 1][0] + ' → ' + MOODS[sc.animoDespues - 1][0] : ''}</p>
      <div class="chips" style="margin-bottom:10px">${[[60, '1 min'], [120, '2 min'], [180, '3 min'], [300, '5 min'], [0, 'Libre']].map(([v, t]) => `<button class="sel-chip ${A.desahogo.duracion === v ? 'on' : ''}" data-act="des-dur" data-v="${v}">${t}</button>`).join('')}</div>
      <button class="btn full ${ok ? 'ghost' : ''}" data-act="desahogo">${ok ? 'Desahogar otra vez' : 'Desahogar ▶'}</button></div>`;
  }
  return h;
}

function pAbs(s) {
  const r = rutinaAbs(s);
  return `<div class="card hl"><div class="kicker">Abdomen · ${s.casa?'Control y estabilidad':esc(P().abdomen.nota || '')}</div><div class="row sb"><h2 style="font-size:20px;margin:4px 0 8px">${esc(r.nombre)}</h2>${r.generado && !s.abs.rondasHechas ? '<button class="btn sm ghost" data-act="abs-nuevo">🎲 Otro</button>' : ''}</div>
    ${r.nota ? '<p class="mut sm" style="margin:0 0 8px">' + esc(r.nota) + '</p>' : ''}
    ${r.ejercicios.map(e => `<div class="set-line"><span class="row">${Fig.svg(Fig.clave(null, e.nombre), 'mini')}${esc(e.nombre)}</span><b>${e.objetivo}${e.medida === 's' ? ' s' : ''}${e.por_lado ? ' /lado' : ''}</b></div>`).join('')}
    <div class="set-line"><label>Rondas</label>${stepper('abs-adj', s.abs.rondasPlan, 'data-k="rondasPlan"')}</div>
    <button class="btn full" style="margin-top:10px" data-act="abs-start">Circuito guiado ▶</button></div>
    <div class="card"><div class="set-line"><label><b>Rondas hechas</b><div class="mut sm">Si lo hiciste sin temporizador, anótalas aquí.</div></label>${stepper('abs-adj', s.abs.rondasHechas + '/' + s.abs.rondasPlan, 'data-k="rondasHechas"')}</div></div>`;
}

const MOODS = [['😡', 'Muy tenso'], ['😤', 'Tenso'], ['😐', 'Normal'], ['🙂', 'Bien'], ['😌', 'En calma']];
function pResumen(s) {
  const st = statsSesion(s), prs = recordsSesion(s);
  const ultPeso = S.pesos.length ? S.pesos[S.pesos.length - 1].kg : null;
  return `<div class="card hl"><div class="kicker">Resumen</div><h2 style="font-size:20px;margin:4px 0 12px">${s.tipo === 'extra' ? '¡Rutina casi lista!' : '¡Misión casi cumplida!'}</h2>
    <div class="grid2">
      <div class="stat"><div class="v" data-reloj></div><div class="l">Duración</div></div>
      <div class="stat"><div class="v">${st.hechas}/${st.total}</div><div class="l">Series</div></div>
      <div class="stat"><div class="v">${st.reps}${st.seg ? ' · ' + st.seg + ' s' : ''}</div><div class="l">Reps totales${st.seg ? ' · isométricos' : ''}</div></div>
      ${s.tipo !== 'extra' && (s.saco.asaltosHechos || s.saco.desahogoS) ? `<div class="stat"><div class="v">${s.saco.asaltosHechos}/${s.saco.asaltosPlan}</div><div class="l">Asaltos${s.saco.desahogoS ? ' + ' + fmt(s.saco.desahogoS) + ' desahogo' : ''}</div></div>` : ''}
      <div class="stat" style="border-color:rgba(124,92,240,.6)"><div class="v">+${xpSesion({...s,nRecords:prs.length}).total} XP</div><div class="l">Experiencia${recordsSesion(s).length ? ' (con récords)' : ''}</div></div>
      ${s.abs ? `<div class="stat"><div class="v">${s.abs.rondasHechas}/${s.abs.rondasPlan}</div><div class="l">Rondas de abdomen</div></div>` : ''}
      ${s.emom ? `<div class="stat"><div class="v">${s.emom.minutos}</div><div class="l">Min. de EMOM</div></div>` : ''}
    </div>
    ${(() => { const c = calorias(s); return c
      ? `<div class="stat" style="margin-top:10px;border-color:rgba(242,107,29,.5)"><div class="v">🔥 ≈ ${fmtNum(c.total)} kcal</div><div class="l">${esc(desgloseKcal(c))} · con ${fmtKg(c.kg)}</div></div><details><summary>¿Cómo se calcula?</summary><p class="mut sm">${COMO_KCAL}</p></details>`
      : `<div class="stat" style="margin-top:10px"><div class="v">🔥 —</div><div class="l">Anota tu peso abajo para calcular las calorías</div></div>`; })()}
    </div>
    ${prs.length ? `<div class="card"><h3>🏆 Récords de hoy</h3>${prs.map(p => '<div class="pr">✦ ' + esc(p) + '</div>').join('')}</div>` : ''}
    <div class="card">${S.ajustes.peso.preguntar ? `<label class="f mut sm" style="display:block;margin-bottom:6px">Peso corporal (kg, opcional)</label><input class="inp" type="number" inputmode="decimal" step="0.1" data-peso value="${s.peso ?? ''}" placeholder="${ultPeso ?? 'ej. 72,5'}">` : ''}
    <label class="f mut sm" style="display:block;margin:10px 0 6px">Notas de la sesión</label><textarea class="inp" data-txt="notas" placeholder="Cómo te sentiste, molestias, ideas…">${esc(s.notas)}</textarea></div>
    ${Cierre.resumen(s)}${Ciclo.cierre(s)}${Rincon.resumen(s)}
    <button ${Kage.trabajo(s)?"":"disabled"} class="btn full" data-act="terminar">Guardar misión</button>${Kage.trabajo(s)?"":`<p class="mut sm c">Completa al menos una serie, un asalto o una ronda para guardar.</p>`}
    <button class="btn danger full" style="margin-top:10px" data-act="descartar">Descartar misión</button>`;
}

/* ---------- Historial ---------- */
function vHistorial() {
  const items = [...S.sesiones.map(s => ({ t: 's', f: s.fecha, k: s.inicio, s })), ...S.extras.map(x => ({ t: 'x', f: x.fecha, k: x.ts || 0, x }))].sort((a, b) => b.f.localeCompare(a.f) || b.k - a.k);
  if (!items.length) return `<div class="empty"><div style="font-size:40px">📜</div><p>Aún no hay misiones guardadas.<br>Tu historial aparecerá aquí.</p></div>`;
  let h = '<h2 style="margin:4px 2px 4px">Historial</h2>', mes = '';
  for (const it of items) {
    const d = parseISO(it.f), m = MESES[d.getMonth()] + ' ' + d.getFullYear();
    if (m !== mes) { mes = m; h += `<div class="mes">${m}</div>`; }
    if (it.t === 's') {
      const s = it.s, st = statsSesion(s);
      h += `<button class="hist" data-act="detalle" data-id="${s.id}"><div><div class="d">${fechaCorta(s.fecha)} · ${s.tipo === 'extra' ? '' : 'M' + s.mision + ' '}${esc(s.nombreDia)}</div>
        <div class="mut sm">${st.hechas}/${st.total} series${!s.saco.asaltosHechos ? '' : ' · ' + s.saco.asaltosHechos + ' asaltos'}${s.saco.desahogoS ? ' · 💥' : ''} · ${fmtDur(st.dur)}${kcalDe(s) ? ' · 🔥 ' + fmtNum(kcalDe(s).total) + ' kcal' : ''} · +${xpDe(s)} XP</div></div><div>${s.lluvia ? '🌧️' : ''}${s.descarga ? '↓' : ''} ›</div></button>`;
    } else {
      const x = it.x; if(x.tipo==='guiada'){h+=Kage.historia(x);continue;}
      if (x.tipo === 'dojo' || x.tipo === 'combate') { h += `<div class="hist"><div><div class="d">${fechaCorta(x.fecha)} · ${x.emoji || '🥋'} ${esc(x.nombre)}</div><div class="mut sm">${x.tipo === 'dojo' ? '📚 Lección' : '⚔️ Combate'} · ${x.modo === 'sombra' ? 'sombra' : 'saco'} · ${fmt(x.segundos)}${x.completo ? '' : ' (parcial)'}${x.kcal ? ' · 🔥 ' + x.kcal + ' kcal' : ''} · +${x.xp} XP</div></div><button class="btn sm ghost" data-act="borrar-extra" data-id="${x.id}">🗑</button></div>`; continue; }
      if (x.tipo === 'cardio') { h += `<div class="hist"><div><div class="d">${fechaCorta(x.fecha)} · ${x.emoji || '🫀'} ${esc(x.nombre)}</div><div class="mut sm">🫀 Cardio${x.sesionId?' · En misión':''} · ${fmt(x.segundos)}${x.completo ? '' : ' (parcial)'}${x.lluvia ? ' · 🌧️' : ''}${x.kcal ? ' · 🔥 ' + x.kcal + ' kcal' : ''} · +${x.xp} XP</div>${Cierre.desglose(x)}</div><button class="btn sm ghost" data-act="borrar-extra" data-id="${x.id}">🗑</button></div>`; continue; }
      h += `<div class="hist"><div><div class="d">${fechaCorta(x.fecha)} · 💥 Desahogo</div><div class="mut sm">${fmt(x.segundos)}${x.animoAntes && x.animoDespues ? ' · ' + MOODS[x.animoAntes - 1][0] + ' → ' + MOODS[x.animoDespues - 1][0] : ''}${kcalExtra(x) ? ' · 🔥 ' + kcalExtra(x) + ' kcal' : ''}</div></div>
        <button class="btn sm ghost" data-act="borrar-extra" data-id="${x.id}">🗑</button></div>`;
    }
  }
  return h;
}
function vDetalle() {
  const s = S.sesiones.find(x => x.id === UI.detalle); if (!s) { UI.vista = 'historial'; return vHistorial(); }
  const st = statsSesion(s);
  let h = `<button class="btn sm ghost" data-act="nav" data-v="historial">← Historial</button>
    <div class="card hl" style="margin-top:10px"><div class="kicker">${s.tipo === 'extra' ? 'Rutina extra' : 'Misión ' + s.mision}${s.lluvia ? ' · 🌧️' : ''}${s.descarga ? ' · descarga' : ''}</div><h2 style="font-size:20px">${esc(s.nombreDia)}</h2>
    <div class="mut sm">${fechaLarga(s.fecha)} · ${fmtDur(st.dur)} · ciclo ${s.ciclo}, semana ${s.semana}</div>
    <div class="grid3" style="margin-top:12px"><div class="stat"><div class="v">${st.hechas}/${st.total}</div><div class="l">Series</div></div>
      <div class="stat"><div class="v">${s.saco.asaltosHechos}</div><div class="l">Asaltos</div></div><div class="stat"><div class="v">${s.saco.rpe ?? '–'}</div><div class="l">RPE saco</div></div></div>
    ${kcalDe(s) ? `<div class="stat" style="margin-top:8px"><div class="v">🔥 ≈ ${fmtNum(kcalDe(s).total)} kcal</div><div class="l">${esc(desgloseKcal(kcalDe(s)))} · con ${fmtKg(kcalDe(s).kg)}</div></div>` : '<p class="mut sm" style="margin:8px 0 0">🔥 Sin peso corporal registrado: anótalo en Ajustes para estimar calorías.</p>'}</div>`;
  s.fuerza.forEach((e, i) => {
    const kgOn = usaKg(e.carga);
    h += `<div class="card"><h3>${esc(e.nombre)}</h3><table class="tbl"><tr><th>#</th><th>${e.medida === 's' ? 'Seg' : 'Reps'}</th>${kgOn ? '<th>kg</th>' : ''}<th>RIR</th><th>Hecha</th></tr>
      ${e.series.map((x, j) => `<tr><td>${x.n}</td><td><input type="number" inputmode="numeric" data-hin="valor" data-e="${i}" data-s="${j}" value="${x.valor ?? ''}"></td>${kgOn ? `<td><input type="number" inputmode="decimal" step="0.5" data-hin="kg" data-e="${i}" data-s="${j}" value="${x.kg ?? ''}"></td>` : ''}
      <td><input type="number" inputmode="numeric" data-hin="rir" data-e="${i}" data-s="${j}" value="${x.rir ?? ''}"></td><td><input type="checkbox" data-hin="hecha" data-e="${i}" data-s="${j}" ${x.hecha ? 'checked' : ''} style="width:22px;height:22px;accent-color:var(--or)"></td></tr>`).join('')}</table></div>`;
  });
  const sc = s.saco;
  h+=Ciclo.historial(s)+Rincon.historial(s);
  if(Cierre.registros(s).length)h+='<section class="card"><h3>Cardio</h3>'+Cierre.filas(s)+'</section>';
  if (s.tipo !== 'extra' && (sc.asaltosHechos || sc.desahogoS || sc.notas || sc.combos.length)) h += `<div class="card"><h3>${sc.modo === 'sombra' ? '🌧️ Sombra' : '🥊 Saco'} · ${esc(ESTILOS[sc.estilo] ? ESTILOS[sc.estilo].emoji + ' ' + ESTILOS[sc.estilo].nombre : (sc.nombre || ''))}</h3><div class="sm">${sc.asaltosHechos}/${sc.asaltosPlan} asaltos de ${fmt(sc.asaltoS)} · descanso ${fmt(sc.descansoS)} · RPE ${sc.rpe ?? '–'}</div>
    ${sc.combos.length ? '<div class="chips" style="margin-top:8px">' + sc.combos.map(c => '<span class="chip">' + esc(c) + '</span>').join('') + '</div>' : ''}
    ${sc.desahogoS ? '<div class="sm" style="margin-top:8px">💥 Desahogo ' + fmt(sc.desahogoS) + (sc.animoAntes && sc.animoDespues ? ' · ' + MOODS[sc.animoAntes - 1][0] + ' → ' + MOODS[sc.animoDespues - 1][0] : '') + '</div>' : ''}
    ${sc.notas ? '<p class="sm mut">' + esc(sc.notas) + '</p>' : ''}</div>`;
  if (s.abs) h += `<div class="card"><h3>🔥 Abdomen · ${esc(s.abs.nombre || '')}</h3><div class="sm">${s.abs.rondasHechas}/${s.abs.rondasPlan} rondas</div></div>`;
  if (s.notas || s.peso) h += `<div class="card">${s.peso ? '<div class="sm">Peso corporal: <b>' + fmtKg(s.peso) + '</b></div>' : ''}${s.notas ? '<p class="sm" style="margin:6px 0 0">' + esc(s.notas) + '</p>' : ''}</div>`;
  h += `<button class="btn danger full" data-act="borrar-sesion" data-id="${s.id}">Eliminar esta misión</button>`;
  return h;
}

/* ---------- Progreso y gráficas ---------- */
function pasoBonito(r) { if (r <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(r))), n = r / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p; }
function escala(mn, mx, n = 4) { if (mn === mx) { mn -= 1; mx += 1; } const st = pasoBonito((mx - mn) / n); const a = Math.floor(mn / st) * st, b = Math.ceil(mx / st) * st; const t = []; for (let v = a; v <= b + st / 2; v += st) t.push(Math.round(v * 100) / 100); return { a: Math.max(0, a), b, t: t.filter(v => v >= 0) }; }
function niceMax(v) { if (v <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(v))), n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p; }
function grafLinea(pts, { color = '#F26B1D', suf = '', alto = 190 } = {}) {
  if (!pts.length) return '<p class="mut sm">Sin datos todavía.</p>';
  if (pts.length === 1) return `<p class="sm">Un registro: <b>${pts[0].y}${suf}</b> (${fechaCorta(pts[0].x)}). Con dos o más verás la gráfica.</p>`;
  const W = 340, H = alto, L = 34, R = 12, T = 14, B = 26, ys = pts.map(p => p.y);
  const E = escala(Math.min(...ys), Math.max(...ys)), mn = E.a, mx = E.b;
  const X = i => L + (i * (W - L - R)) / (pts.length - 1), Y = v => T + (1 - (v - mn) / (mx - mn)) * (H - T - B);
  let g = ''; for (const v of E.t) g += `<line class="grid" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${L - 5}" y="${Y(v) + 3}" text-anchor="end">${String(v).replace('.', ',')}</text>`;
  const d = pts.map((p, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p.y).toFixed(1)).join(' ');
  const idx = [...new Set([0, Math.floor((pts.length - 1) / 2), pts.length - 1])];
  const xl = idx.map(i => `<text x="${X(i)}" y="${H - 7}" text-anchor="${i === 0 ? 'start' : i === pts.length - 1 ? 'end' : 'middle'}">${fechaCorta(pts[i].x).slice(4)}</text>`).join('');
  const dots = pts.map((p, i) => `<circle cx="${X(i)}" cy="${Y(p.y)}" r="${i === pts.length - 1 ? 4.5 : 3}" fill="${color}"/>`).join('');
  const lp = pts[pts.length - 1];
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfica de progreso">${g}<path d="${d}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>${dots}
    <text x="${X(pts.length - 1) - 6}" y="${Y(lp.y) - 9 < 11 ? Y(lp.y) + 17 : Y(lp.y) - 9}" text-anchor="end" style="fill:#EEF0F6;font-weight:700;font-size:11px">${lp.y}${suf}</text>${xl}</svg>`;
}
function grafBarras(cats, series, { meta = null, alto = 180, suf = '' } = {}) {
  const W = 340, H = alto, L = 30, R = 8, T = 12, B = 24;
  const tot = cats.map((_, i) => series.reduce((a, s) => a + (s.vals[i] || 0), 0));
  const E = escala(0, Math.max(meta || 0, ...tot, 1), 3), mx = E.b, bw = (W - L - R) / cats.length;
  const Y = v => T + (1 - v / mx) * (H - T - B);
  let g = ''; for (const v of E.t) g += `<line class="grid" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${L - 4}" y="${Y(v) + 3}" text-anchor="end">${String(v).replace('.', ',')}</text>`;
  let bars = '';
  cats.forEach((c, i) => {
    let acc = 0;
    series.forEach(s => { const v = s.vals[i] || 0; if (v > 0) { const y1 = Y(acc + v), y0 = Y(acc); bars += `<rect x="${(L + i * bw + bw * 0.18).toFixed(1)}" y="${y1.toFixed(1)}" width="${(bw * 0.64).toFixed(1)}" height="${Math.max(0, y0 - y1).toFixed(1)}" rx="3" fill="${s.color}"/>`; acc += v; } });
    if (i % 2 === (cats.length - 1) % 2) bars += `<text x="${L + i * bw + bw / 2}" y="${H - 7}" text-anchor="middle">${c}</text>`;
  });
  const m = meta ? `<line x1="${L}" x2="${W - R}" y1="${Y(meta)}" y2="${Y(meta)}" stroke="#F2A541" stroke-dasharray="4 4" stroke-width="1.5"/><text x="${W - R}" y="${Y(meta) - 4}" text-anchor="end" style="fill:#F2A541">meta ${meta}${suf}</text>` : '';
  const leg = series.length > 1 ? `<div class="legend">${series.map(s => `<span><i style="background:${s.color}"></i>${esc(s.nombre)}</span>`).join('')}</div>` : '';
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfica de barras">${g}${bars}${m}</svg>${leg}`;
}
function ultimasSemanas(n) {
  const out = [], lun = lunesDe(new Date());
  for (let w = n - 1; w >= 0; w--) { const ini = new Date(lun); ini.setDate(ini.getDate() - 7 * w); const fin = new Date(ini); fin.setDate(fin.getDate() + 7); out.push({ ini, fin, et: ini.getDate() + '/' + (ini.getMonth() + 1) }); }
  return out;
}
const enSemana = (iso, w) => { const d = parseISO(iso); return d >= w.ini && d < w.fin; };
function vProgreso() {
  const tabs = [['fuerza', 'Fuerza'], ['constancia', 'Constancia'], ['saco', 'Saco'], ['cuerpo', 'Rango']];
  let h = Kage.informe() + `<div class="seg">${tabs.map(([k, n]) => `<button class="${UI.vprog === k ? 'on' : ''}" data-act="vprog" data-k="${k}">${n}</button>`).join('')}</div>`;
  if (UI.vprog === 'fuerza') {
    const ejs = new Map(); for (const s of S.sesiones) for (const e of s.fuerza) if (e.series.some(x => x.hecha)) ejs.set(e.ejId, e.nombre);
    if (!ejs.size) return h + '<div class="empty">Completa tu primera misión para ver tu progreso de fuerza.</div>';
    if (!UI.progEj || !ejs.has(UI.progEj)) UI.progEj = [...ejs.keys()][0];
    const hist = historialEj(UI.progEj), med = hist.length ? hist[0].medida : 'reps', suf = med === 's' ? ' s' : '';
    const pts = hist.map(r => { const b = mejorSerie(r.series); return { x: r.fecha, y: b.valor, kg: b.kg }; });
    const kgPts = pts.filter(p => p.kg != null && p.kg > 0).map(p => ({ x: p.x, y: p.kg }));
    const vol = hist.map(r => ({ x: r.fecha, y: r.series.reduce((a, x) => a + x.valor, 0) }));
    const comparables = new Set(pts.map(p=>p.kg??null)).size===1 && hist.every(x=>x.medida===med&&!x.descarga);
    const best = pts.reduce((m, p) => Math.max(m, p.y), 0), first = pts[0] ? pts[0].y : 0, last = pts.length ? pts[pts.length - 1].y : 0;
    h += `<div class="card"><select class="inp" data-progej>${[...ejs].map(([id, n]) => `<option value="${id}" ${id === UI.progEj ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>
      <div class="grid3" style="margin:12px 0"><div class="stat"><div class="v">${best}${suf}</div><div class="l">Mejor serie</div></div><div class="stat"><div class="v">${last}${suf}</div><div class="l">Última</div></div>
      <div class="stat"><div class="v">${comparables && first ? (last - first >= 0 ? '+' : '') + (last - first) : '–'}</div><div class="l">Desde el inicio</div></div></div>
      ${!comparables?'<p class="mut sm">Hay cargas, unidades o sesiones de descarga distintas. Para comparar series equivalentes, abre Fuerza en KAGE LAB.</p>':''}<h3>Mejor serie por sesión</h3>${grafLinea(pts, { suf })}</div>`;
    if (kgPts.length) h += `<div class="card"><h3>Carga (kg)</h3>${grafLinea(kgPts, { color: '#2A9D8F', suf: ' kg' })}</div>`;
    h += `<div class="card"><h3>Volumen por sesión (${med === 's' ? 'segundos' : 'reps'} totales)</h3>${grafLinea(vol, { color: '#7C5CF0', suf })}</div>`;
  } else if (UI.vprog === 'constancia') {
    const ws = ultimasSemanas(12), vals = ws.map(w => S.sesiones.filter(s => enSemana(s.fecha, w)).length);
    const series = ws.map(w => S.sesiones.filter(s => enSemana(s.fecha, w)).reduce((a, s) => a + s.fuerza.reduce((b, e) => b + e.series.filter(x => x.hecha).length, 0), 0));
    const sem4 = vals.filter(v => v >= 4).length;
    const kcalW = ws.map(w => Math.round(S.sesiones.filter(s => enSemana(s.fecha, w)).reduce((a, s) => a + ((kcalDe(s) || {}).total || 0), 0) + S.extras.filter(x => enSemana(x.fecha, w)).reduce((a, x) => a + kcalExtra(x), 0)));
    const conK = S.sesiones.map(kcalDe).filter(Boolean), medK = conK.length ? conK.reduce((a, c) => a + c.total, 0) / conK.length : 0;
    h += `<div class="grid3" style="margin-bottom:12px"><div class="stat"><div class="v">${S.sesiones.length}</div><div class="l">Misiones</div></div><div class="stat"><div class="v">${rachaSemanas()}</div><div class="l">Racha (sem.)</div></div><div class="stat"><div class="v">${sem4}/12</div><div class="l">Semanas ≥4</div></div></div>
      <div class="card"><h3>Misiones por semana</h3>${grafBarras(ws.map(w => w.et), [{ nombre: 'Misiones', color: '#F26B1D', vals }], { meta: 5 })}</div>
      <div class="card"><div class="row sb"><h3>🔥 Calorías por semana</h3>${medK ? '<span class="chip or">≈ ' + fmtNum(medK) + ' kcal/misión</span>' : ''}</div>${conK.length ? grafBarras(ws.map(w => w.et), [{ nombre: 'kcal', color: '#E5484D', vals: kcalW }]) : '<p class="mut sm">Registra tu peso corporal (Ajustes o al terminar una misión) para estimar las calorías.</p>'}<p class="mut xs" style="margin:6px 0 0">${COMO_KCAL}</p></div>
      <div class="card"><h3>Series completadas por semana</h3>${grafBarras(ws.map(w => w.et), [{ nombre: 'Series', color: '#3B7BF6', vals: series }])}</div>`;
  } else if (UI.vprog === 'saco') {
    const ws = ultimasSemanas(12);
    const sacoV = ws.map(w => Math.round(S.sesiones.filter(s => enSemana(s.fecha, w)).reduce((a, s) => a + s.saco.asaltosHechos * s.saco.asaltoS, 0) / 60));
    const desV = ws.map(w => Math.round((S.sesiones.filter(s => enSemana(s.fecha, w)).reduce((a, s) => a + (s.saco.desahogoS || 0), 0) + S.extras.filter(x => x.tipo==='desahogo' && enSemana(x.fecha, w)).reduce((a, x) => a + x.segundos, 0)) / 60));
    const asaltos = S.sesiones.reduce((a, s) => a + s.saco.asaltosHechos, 0);
    const hace28 = new Date(); hace28.setDate(hace28.getDate() - 28);
    const rpes = S.sesiones.filter(s => s.saco.rpe && parseISO(s.fecha) >= hace28).map(s => s.saco.rpe);
    const cc = {}; S.sesiones.forEach(s => s.saco.combos.forEach(c => { cc[c] = (cc[c] || 0) + 1; }));
    const top = Object.entries(cc).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const moods = [...S.sesiones.map(s => s.saco), ...S.extras].filter(x => x.animoAntes && x.animoDespues);
    const dm = moods.length ? moods.reduce((a, x) => a + (x.animoDespues - x.animoAntes), 0) / moods.length : null;
    h += `<div class="grid3" style="margin-bottom:12px"><div class="stat"><div class="v">${asaltos}</div><div class="l">Asaltos totales</div></div><div class="stat"><div class="v">${rpes.length ? (rpes.reduce((a, b) => a + b, 0) / rpes.length).toFixed(1) : '–'}</div><div class="l">RPE medio (4 sem.)</div></div>
      <div class="stat"><div class="v">${dm == null ? '–' : (dm >= 0 ? '+' : '') + dm.toFixed(1)}</div><div class="l">Ánimo tras desahogo</div></div></div>
      <div class="card"><h3>Asaltos y desahogo por semana (min)</h3>${grafBarras(ws.map(w => w.et), [{ nombre: 'Asaltos', color: '#F26B1D', vals: sacoV }, { nombre: 'Desahogo', color: '#7C5CF0', vals: desV }], { suf: ' min' })}</div>
      <div class="card"><h3>Combinaciones más trabajadas</h3>${top.length ? top.map(([c, n]) => `<div class="set-line"><span><b>${esc(c)}</b> <span class="mut sm">${esc(comboNombre(c))}</span></span><span class="chip">${n}×</span></div>`).join('') : '<p class="mut sm">Marca los combos que trabajas en cada sesión.</p>'}</div>`;
  } else {
    const pts = S.pesos.map(p => ({ x: p.fecha, y: p.kg })), L = RANGOS(), cur = L.findIndex(r => r.id === S.rango.actual);
    const nRetos = Object.values(S.retosHechos).reduce((a, w) => a + Object.keys(w).filter(k => k !== '_todos').length, 0);
    h += tarjetaRango();
    h += `<div class="grid3" style="margin-bottom:12px"><div class="stat"><div class="v">${fmtNum(xpTotal())}</div><div class="l">XP total</div></div><div class="stat"><div class="v">${nRetos}</div><div class="l">Retos cumplidos</div></div><div class="stat"><div class="v">${S.rango.historial.length}</div><div class="l">Ascensos</div></div></div>
      <div class="card"><h3>El camino del shinobi</h3>${L.map((r, i) => `<div class="lad ${i < cur ? 'ok' : i === cur ? 'cur' : ''}">${emblema(r)}<div style="flex:1;min-width:0"><b>${esc(r.nombre)}</b><div class="xs mut">${i === 0 ? 'Punto de partida' : fmtNum(r.xp) + ' XP + examen: ' + Object.entries(r.examen).map(([k, v]) => esc(nombreTest(k)) + ' ' + v + unidadTest(k)).join(' · ')}</div></div>${i < cur ? '✓' : i === cur ? '<span class="chip or">Actual</span>' : '🔒'}</div>`).join('')}</div>
      <div class="card"><div class="row sb"><h3>Marcas</h3><button class="btn sm" data-act="tests">Registrar marcas</button></div><p class="mut xs" style="margin:4px 0 0">Mídelas en la semana de descarga para ver tu evolución. El examen de rango se presenta desde la tarjeta de rango.</p></div>`;
    if (S.tests.length) {
      const T = P().ciclo.tests_fin_ciclo;
      h += `<div class="card"><h3>Tests</h3><div style="overflow-x:auto"><table class="tbl"><tr><th>Fecha</th>${T.map(t => '<th>' + esc(t.nombre.replace('Máx. ', '')) + '</th>').join('')}<th></th></tr>
        ${[...S.tests].reverse().map(t => `<tr><td>${fechaCorta(t.fecha)}</td>${T.map(x => '<td>' + (t.resultados[x.id] ?? '–') + '</td>').join('')}<td><button class="btn sm ghost" data-act="borrar-test" data-id="${t.id}">🗑</button></td></tr>`).join('')}</table></div></div>`;
    }
    h += `<div class="card"><div class="row sb"><h3>Peso corporal</h3><button class="btn sm ghost" data-act="peso-nuevo">+ Anotar</button></div>${grafLinea(pts, { color: '#2A9D8F', suf: ' kg' })}</div>`;
  }
  return h;
}

/* ---------- Ajustes ---------- */
function vAjustes() {
  const A = S.ajustes, MB = Musica.lista.reduce((a, t) => a + t.tam, 0) / 1048576;
  return `<h2 style="margin:4px 2px 12px">Ajustes</h2>${Kage.ajustes()}
  <div class="card"><h3>Ciclo de entrenamiento</h3>
    <div class="set-line"><label>Inicio del ciclo<div class="mut sm">Define en qué semana (1–4) estás</div></label><input class="inp" style="width:auto" type="date" data-aj="inicioCiclo" value="${A.inicioCiclo}"></div>
    <button class="btn ghost full" style="margin-top:8px" data-act="ciclo-hoy">Empezar un ciclo nuevo esta semana</button></div>
  <div class="card"><h3>🎲 Variación de rutinas</h3>
    <div class="set-line"><label>Cambiar ejercicios<div class="mut sm">Los 2 principales de cada misión cambian por ciclo para poder medir tu progreso; el resto, con esta frecuencia</div></label><select class="inp" style="width:auto" data-aj="variar.frecuencia">${Object.entries(FRECUENCIAS).map(([k, t]) => `<option value="${k}" ${A.variar.frecuencia === k ? 'selected' : ''}>${t[0].toUpperCase() + t.slice(1)}</option>`).join('')}</select></div></div>
  <div class="card"><h3>Material</h3>
    <div class="set-line"><label>Mancuernas: peso máximo<div class="mut sm">Al llegar aquí, la app sugiere tempo o pausas</div></label><input class="inp n" type="number" inputmode="decimal" data-aj="mancuernaMax" value="${A.mancuernaMax ?? ''}"></div>
    <div class="set-line"><label>Límite de lastre de tu barra (kg)<div class="mut sm">La app te avisará si lo superas</div></label><input class="inp n" type="number" inputmode="decimal" data-aj="lastreMax" value="${A.lastreMax ?? ''}" placeholder="—"></div>
    <div class="set-line"><label>Pedir peso corporal al terminar</label>${sw('data-aj="peso.preguntar"', A.peso.preguntar)}</div>
    <div class="set-line"><label>Tu peso para calcular calorías (kg)<div class="mut sm">${S.pesos.length ? 'Se usa tu último registro: ' + fmtKg(S.pesos[S.pesos.length - 1].kg) : 'Se usa si no anotas peso en la misión'}</div></label><input class="inp n" type="number" inputmode="decimal" step="0.1" data-aj="pesoBase" value="${A.pesoBase ?? ''}" placeholder="kg"></div></div>
  <div class="card"><h3>Saco y voz</h3>
    <div class="set-line"><label>Guardia</label><select class="inp" style="width:auto" data-pg="saco.guardia"><option value="ortodoxa" ${P().saco.guardia === 'ortodoxa' ? 'selected' : ''}>Ortodoxa</option><option value="zurda" ${P().saco.guardia === 'zurda' ? 'selected' : ''}>Zurda</option></select></div>
    <div class="set-line"><label>Voz dicta combos</label>${sw('data-aj="voz.activa"', A.voz.activa)}</div>
    <div class="set-line"><label>Cómo dice los golpes</label><select class="inp" style="width:auto" data-aj="voz.modo"><option value="numeros" ${A.voz.modo === 'numeros' ? 'selected' : ''}>Números (uno, dos)</option><option value="nombres" ${A.voz.modo === 'nombres' ? 'selected' : ''}>Nombres (jab, cros)</option></select></div>
    <div class="set-line"><label>Estilo de pelea<div class="mut sm">Genera combos nuevos en cada sesión</div></label><select class="inp" style="width:auto" data-aj="saco.estilo"><option value="auto" ${A.saco.estilo === 'auto' ? 'selected' : ''}>Rotar automáticamente</option>${ESTILO_ORDEN.map(k => `<option value="${k}" ${A.saco.estilo === k ? 'selected' : ''}>${ESTILOS[k].emoji} ${ESTILOS[k].nombre}</option>`).join('')}<option value="bloque" ${A.saco.estilo === 'bloque' ? 'selected' : ''}>📋 Combos fijos del bloque</option></select></div>
    </div>
  <div class="card"><h3>🗣 Voz</h3>
    <div class="set-line"><label>Estilo en el saco</label><select class="inp" style="width:auto" data-aj="voz.estilo"><option value="entrenador" ${A.voz.estilo !== 'combos' ? 'selected' : ''}>Combos + entrenador</option><option value="combos" ${A.voz.estilo === 'combos' ? 'selected' : ''}>Solo combos</option></select></div>
    <div class="set-line"><label>Voz del celular</label><select class="inp" style="width:auto;max-width:52%" data-aj="voz.nombre"><option value="">Automática (la mejor)</option>${Voz.voces().map(v => `<option value="${esc(v.name)}" ${A.voz.nombre === v.name ? 'selected' : ''}>${esc(v.name)} · ${esc(v.lang)}</option>`).join('')}</select></div>
    <div class="set-line"><label>Ritmo de combos</label><select class="inp" style="width:auto" data-aj="voz.ritmo">${['tranquilo', 'normal', 'intenso'].map(k => `<option value="${k}" ${A.voz.ritmo === k ? 'selected' : ''}>${k[0].toUpperCase() + k.slice(1)}</option>`).join('')}</select></div>
    <div class="set-line"><label>Velocidad de la voz</label><input type="range" min="0.8" max="1.4" step="0.05" data-aj="voz.velocidad" value="${A.voz.velocidad}" style="width:130px;accent-color:var(--or)"></div>
    <div class="set-line"><label>Tambores al empezar cada asalto</label>${sw('data-aj="voz.tambores"', A.voz.tambores === true)}</div>
    <div class="row" style="margin-top:10px;flex-wrap:wrap;gap:8px"><button class="btn ghost sm" data-act="probar-voz">🔊 Probar voz</button><button class="btn ghost sm" data-act="grabar-voz">🎙 Grabar mis frases${Grab.total() ? ' (' + Grab.total() + ')' : ''}</button></div>
    <div class="set-line"><label>Aviso antes del final del asalto (s)</label><input class="inp n" type="number" data-aj="avisoFinal" value="${A.avisoFinal}"></div>
    <div class="set-line"><label>Cuenta de preparación (s)</label><input class="inp n" type="number" data-aj="preparacion" value="${A.preparacion}"></div>
    <div class="row" style="margin-top:10px"><button class="btn ghost sm" data-act="probar-campana">🔔 Probar campana</button></div></div>
  <div class="card"><h3>💥 Tiempo para desahogar</h3>
    <div class="set-line"><label>Mostrar tras el saco</label>${sw('data-aj="desahogo.activo"', A.desahogo.activo)}</div>
    <div class="set-line"><label>Respiración al final (s)</label><input class="inp n" type="number" data-aj="desahogo.respiracion" value="${A.desahogo.respiracion}"></div>
    <div class="set-line"><label>Preguntar el ánimo antes y después</label>${sw('data-aj="desahogo.animo"', A.desahogo.animo)}</div></div>
  <div class="card"><h3>Sonido y pantalla</h3>
    <div class="row" style="gap:8px;flex-wrap:wrap;margin:4px 0 8px"><button class="btn sm" data-act="prueba-sonido">🔊 Prueba de sonido</button></div>
    <div class="set-line"><label>Sonidos</label>${sw('data-aj="sonido"', A.sonido)}</div>
    <div class="set-line"><label>Mezclar con música de otras apps<div class="mut sm">Para escuchar Spotify debajo. En iPhone, con esto activado la app se calla si el teléfono está en silencio.</div></label>${sw('data-aj="audio.mezclar"', A.audio && A.audio.mezclar)}</div>
    <div class="set-line"><label>Vibración<div class="mut sm">Solo en Android</div></label>${sw('data-aj="vibracion"', A.vibracion)}</div>
    <div class="set-line"><label>Mantener pantalla encendida durante la misión</label>${sw('data-aj="pantallaEncendida"', A.pantallaEncendida)}</div>
    <div class="set-line"><label>Animar las figuras de los ejercicios<div class="mut sm">Si lo apagas, se muestra la postura clave fija</div></label>${sw('data-aj="animaciones"', A.animaciones)}</div></div>
  <div class="card"><div class="row sb"><h3>♪ Música</h3><button class="btn sm" data-act="abrir-musica">Abrir reproductor</button></div>
    <p class="mut sm" style="margin:6px 0 0">${Musica.lista.length} canción(es) · ${MB.toFixed(1)} MB guardados en el celular · ${S.musicaYT.favoritos.length} favorito(s) de YouTube</p>
    <div class="set-line"><label>Bajar la música en avisos y combos</label>${sw('data-aj="musica.atenuar"', A.musica.atenuar)}</div>
    <div class="set-line"><label>Volumen de la música</label><input type="range" min="0" max="1" step="0.05" data-aj="musica.volumen" value="${A.musica.volumen}" style="width:130px;accent-color:var(--or)"></div>
    <div class="set-line"><label>Volumen al bajar</label><input type="range" min="0" max="1" step="0.05" data-aj="musica.atenuado" value="${A.musica.atenuado}" style="width:130px;accent-color:var(--or)"></div>
    <div class="set-line"><label>Orden aleatorio</label>${sw('data-aj="musica.aleatorio"', A.musica.aleatorio)}</div>
    <div class="set-line"><label>Clave de YouTube (opcional)<div class="mut sm">Para buscar canciones dentro de la app (gratis, hasta 100 búsquedas al día). Sin clave puedes pegar enlaces. <a href="https://console.cloud.google.com/apis/library/youtube.googleapis.com" target="_blank" rel="noopener" style="color:var(--or2)">Crear clave</a></div></label><input class="inp" type="password" autocomplete="off" data-aj="ytKey" value="${esc(A.ytKey || '')}" placeholder="AIza…" style="max-width:44%"></div></div>
  <div class="card"><h3>Plan de entrenamiento</h3><p class="mut sm" style="margin:4px 0 10px">Cambia ejercicios, series, rangos, asaltos, combos y abdomen.</p><button class="btn ghost full" data-act="nav" data-v="plan">✎ Editar plan</button></div>
  <div class="card"><h3>💾 Tus datos</h3><p class="mut sm" style="margin:4px 0 10px">El historial se guarda en este dispositivo. Para cambiar de dispositivo, exporta una copia JSON e impórtala en el nuevo. La música y las grabaciones se guardan por separado.<br>Última copia: ${A.ultimaCopia ? fechaLarga(isoLocal(new Date(A.ultimaCopia))) : 'nunca'}.</p>
    <div class="grid2"><button class="btn" data-act="exportar">Exportar JSON</button><button class="btn ghost" data-act="importar">Importar JSON</button></div>
    <button class="btn ghost full" style="margin-top:10px" data-act="csv">Exportar series a CSV (Excel)</button>
    <button class="btn danger full" style="margin-top:10px" data-act="borrar-todo">Borrar el historial y los ajustes locales</button></div>
  <p class="mut xs c">RXN KAGE v${APP_VERSION} · funciona sin internet una vez instalada</p>`;
}

/* ---------- Editor del plan ---------- */
function vPlan() {
  const tabs = [['dias', 'Días'], ['saco', 'Saco'], ['abs', 'Abdomen']];
  let h = `<div class="row sb" style="margin-bottom:10px"><button class="btn sm ghost" data-act="nav" data-v="ajustes">← Ajustes</button><button class="btn sm danger" data-act="plan-reset">Restaurar original</button></div>
    <div class="seg">${tabs.map(([k, n]) => `<button class="${UI.vplan === k ? 'on' : ''}" data-act="vplan" data-k="${k}">${n}</button>`).join('')}</div>`;
  if (UI.vplan === 'dias') {
    const d = diaPorId(UI.planDia) || P().dias[0];
    h += `<div class="chips" style="margin-bottom:12px">${P().dias.map(x => `<button class="sel-chip ${x.id === d.id ? 'on' : ''}" data-act="plan-dia" data-id="${x.id}">M${x.mision}</button>`).join('')}</div>
      <div class="card"><h2>${esc(d.nombre)}</h2>
      <div class="set-line"><label>Bloque de saco</label><select class="inp" style="width:auto" data-pd="saco_ref">${Object.entries(P().saco.bloques).map(([k, b]) => `<option value="${k}" ${d.saco_ref === k ? 'selected' : ''}>${esc(b.nombre)}</option>`).join('')}</select></div>
      <div class="set-line"><label>Abdomen</label><select class="inp" style="width:auto" data-pd="abdomen_ref">${Object.entries(P().abdomen.rutinas).map(([k, r]) => `<option value="${k}" ${d.abdomen_ref === k ? 'selected' : ''}>${esc(r.nombre)}</option>`).join('')}</select></div>
      <hr class="sep">${d.fuerza.map((e, i) => `<div class="ed-row">${Fig.svg(figDe(e), 'mini')}<div class="nm"><div class="b">${esc(e.nombre)}</div><div class="mut sm">${e.series} × ${rangoTxt(e.rango, e.medida)}${e.por_lado ? ' /lado' : ''} · ${fmt(e.descanso_s)}${e.requiere_barra ? ' · barra' : ''}</div></div>
        <button data-act="ej-mover" data-i="${i}" data-d="-1">↑</button><button data-act="ej-mover" data-i="${i}" data-d="1">↓</button><button data-act="ej-editar" data-i="${i}">✎</button><button data-act="ej-borrar" data-i="${i}">🗑</button></div>`).join('')}
      <button class="btn ghost full" style="margin-top:10px" data-act="ej-editar" data-i="-1">+ Añadir ejercicio</button></div>`;
  } else if (UI.vplan === 'saco') {
    h += Object.entries(P().saco.bloques).map(([k, b]) => `<div class="card"><input class="inp b" data-pb="${k}.nombre" value="${esc(b.nombre)}">
      <div class="grid3" style="margin-top:8px"><label class="sm mut">Asaltos<input class="inp" type="number" data-pb="${k}.asaltos" value="${b.asaltos}"></label><label class="sm mut">Asalto (s)<input class="inp" type="number" data-pb="${k}.asalto_s" value="${b.asalto_s}"></label><label class="sm mut">Descanso (s)<input class="inp" type="number" data-pb="${k}.descanso_s" value="${b.descanso_s}"></label></div>
      <label class="sm mut" style="display:block;margin-top:8px">Foco<input class="inp" data-pb="${k}.foco" value="${esc(b.foco || '')}"></label>
      <label class="sm mut" style="display:block;margin-top:8px">Combinaciones (una por línea; 1–6, «b» al cuerpo, S/R/P defensas)<textarea class="inp" data-pb="${k}.combos" rows="4">${esc((b.combos || []).join('\n'))}</textarea></label></div>`).join('');
  } else {
    h += Object.entries(P().abdomen.rutinas).map(([k, r]) => `<div class="card"><div class="row sb"><input class="inp b" style="flex:1" data-pa="${k}.nombre" value="${esc(r.nombre)}"><label class="sm mut row">Rondas <input class="inp n" style="width:60px" type="number" data-pa="${k}.rondas" value="${r.rondas}"></label></div>
      ${r.ejercicios.map((e, i) => `<div class="ed-row"><input class="inp" style="flex:1" data-pa="${k}.ejercicios.${i}.nombre" value="${esc(e.nombre)}"><input class="inp n" style="width:58px" type="number" data-pa="${k}.ejercicios.${i}.objetivo" value="${e.objetivo}">
        <select class="inp" style="width:72px;padding-right:20px" data-pa="${k}.ejercicios.${i}.medida"><option value="reps" ${e.medida === 'reps' ? 'selected' : ''}>reps</option><option value="s" ${e.medida === 's' ? 'selected' : ''}>s</option></select>
        <button data-act="abs-ej-borrar" data-k="${k}" data-i="${i}">🗑</button></div>`).join('')}
      <button class="btn ghost sm" style="margin-top:8px" data-act="abs-ej-nuevo" data-k="${k}">+ Ejercicio</button></div>`).join('');
  }
  return h;
}
function modalEjercicio(i) {
  const d = diaPorId(UI.planDia) || P().dias[0];
  const e = i >= 0 ? d.fuerza[i] : { id: uid('ej'), nombre: '', series: 3, medida: 'reps', rango: [8, 12], descanso_s: 90, carga: 'peso_corporal', notas: '' };
  const subs = Object.entries(P().sustitutos_lluvia);
  modal(`<h2>${i >= 0 ? 'Editar' : 'Nuevo'} ejercicio</h2><form id="fEj">
    <label class="f">Nombre</label><input class="inp" name="nombre" value="${esc(e.nombre)}" required>
    <div class="grid3"><div><label class="f">Series</label><input class="inp" type="number" name="series" value="${e.series}"></div><div><label class="f">Mín.</label><input class="inp" type="number" name="min" value="${e.rango[0]}"></div><div><label class="f">Máx.</label><input class="inp" type="number" name="max" value="${e.rango[1]}"></div></div>
    <div class="grid2"><div><label class="f">Medida</label><select class="inp" name="medida"><option value="reps" ${e.medida === 'reps' ? 'selected' : ''}>Repeticiones</option><option value="s" ${e.medida === 's' ? 'selected' : ''}>Segundos</option></select></div>
      <div><label class="f">Descanso (s)</label><input class="inp" type="number" name="descanso_s" value="${e.descanso_s}"></div></div>
    <div class="grid2"><div><label class="f">Carga</label><select class="inp" name="carga"><option value="peso_corporal" ${e.carga === 'peso_corporal' ? 'selected' : ''}>Peso corporal</option><option value="peso_corporal_lastrable" ${e.carga === 'peso_corporal_lastrable' ? 'selected' : ''}>Corporal + lastre</option><option value="mancuerna" ${e.carga === 'mancuerna' ? 'selected' : ''}>Mancuerna</option></select></div>
      <div><label class="f">Tempo</label><input class="inp" name="tempo" value="${esc(e.tempo || '')}" placeholder="ej. 3-1-1"></div></div>
    <div class="set-line"><label>Por lado</label>${sw('name="por_lado"', e.por_lado)}</div>
    <div class="set-line"><label>Habilidad (no se entrena al fallo)</label>${sw('name="habilidad"', e.habilidad)}</div>
    <div class="set-line"><label>Necesita la barra</label>${sw('name="requiere_barra"', e.requiere_barra)}</div>
    <label class="f">Sustituto si llueve</label><select class="inp" name="sustituto_lluvia"><option value="">—</option>${subs.map(([k, s]) => `<option value="${k}" ${e.sustituto_lluvia === k ? 'selected' : ''}>${esc(s.nombre)}</option>`).join('')}</select>
    <label class="f">Siguiente variante (progresión)</label><input class="inp" name="variante_siguiente" value="${esc(e.variante_siguiente || '')}">
    <label class="f">Notas técnicas</label><textarea class="inp" name="notas">${esc(e.notas || '')}</textarea>
    <div class="mbar"><button type="button" class="btn ghost" data-act="cerrar-modal">Cancelar</button><button class="btn" type="submit">Guardar</button></div></form>`);
  $('#fEj').addEventListener('submit', ev => {
    ev.preventDefault(); const f = new FormData(ev.target), g = k => f.get(k);
    const mn = num(g('min')) ?? 1, mx = Math.max(mn, num(g('max')) ?? mn);
    Object.assign(e, { nombre: g('nombre').trim() || 'Ejercicio', series: Math.max(1, num(g('series')) || 1), medida: g('medida'), rango: [mn, mx], descanso_s: num(g('descanso_s')) || 60,
      carga: g('carga'), tempo: g('tempo').trim() || undefined, por_lado: !!g('por_lado'), habilidad: !!g('habilidad'), requiere_barra: !!g('requiere_barra'),
      sustituto_lluvia: g('sustituto_lluvia') || undefined, variante_siguiente: g('variante_siguiente').trim() || undefined, notas: g('notas').trim() });
    if (i < 0) d.fuerza.push(e);
    guardar(); cerrarModal(); render(); toast('Plan actualizado');
  });
}

/* ---------- Modales ---------- */
function modal(html) { Movil.detener(); const m = $('#modal'); m.innerHTML = `<div class="box" role="dialog" aria-modal="true" aria-label="Opciones">${html}</div>`; m.classList.remove('hidden'); Fig.montar(m);Shinobi.reactivar(); }
function cerrarModal(aceptado=false) { Reflejos.salir(); PruebaMovil.alCerrar(aceptado===true); if (typeof Grab !== 'undefined' && Grab.rec) Grab.parar(); $('#modal').classList.add('hidden'); $('#modal').innerHTML = ''; Movil.reloj(); Fig.limpiar();Fig.despertar();Shinobi.reactivar(); }
function confirmar(txt, si, { ok = 'Sí', peligro = false } = {}) {
  modal(`<h2>${esc(txt)}</h2><div class="grid2" style="margin-top:14px"><button class="btn ghost" data-act="cerrar-modal">Cancelar</button><button class="btn ${peligro ? 'danger' : ''}" id="mOk">${esc(ok)}</button></div>`);
  $('#mOk').onclick = () => { cerrarModal(true); si(); };
}
function pedirAnimo(titulo, cb) {
  if (!S.ajustes.desahogo.animo) { cb(null); return; }
  modal(`<h2>${esc(titulo)}</h2><div class="moods">${MOODS.map((m, i) => `<button data-mood="${i + 1}">${m[0]}<small>${m[1]}</small></button>`).join('')}</div>
    <button class="btn ghost full" style="margin-top:12px" data-mood="0">Omitir</button>`);
  $('#modal').querySelectorAll('[data-mood]').forEach(b => b.onclick = () => { cerrarModal(); cb(+b.dataset.mood || null); });
}
function flujoDesahogo(enSesion,recuerdo) {
  const dur = S.ajustes.desahogo.duracion || null;
  const abrirLibre=antes=>{
    timerDesahogo({
      dur:recuerdo?recuerdo.dur:dur, antes, enSesion, alTerminar: seg => {
        if (!seg) return;
        pedirAnimo('¿Y cómo sales?', despues => {
          if (enSesion && S.activa) { const sc = S.activa.saco; sc.desahogoS = (sc.desahogoS || 0) + seg; if (antes) sc.animoAntes = antes; if (despues) sc.animoDespues = despues; }
          else { const x = { id: uid('x'), tipo: 'desahogo', fecha: isoLocal(), ts: Date.now(), segundos: seg, animoAntes: antes, animoDespues: despues }; x.kcal = kcalExtra(x); S.extras.push(x); revisarRetos(); }
          guardar(); render(); toast('💥 Desahogo registrado: ' + fmt(seg));
        });
      }
    });
  }; if(recuerdo)abrirLibre(recuerdo.antes);else pedirAnimo('¿Cómo llegas?',abrirLibre);
}
function modalTests() {
  const T = P().ciclo.tests_fin_ciclo;
  modal(`<h2>📋 Registrar marcas</h2><p class="mut sm" style="margin:0 0 6px">Descansado y con buena técnica. Deja vacío lo que no midas.</p><form id="fTest">
    ${T.map(t => `<label class="f">${esc(t.nombre)} (${t.medida === 's' ? 'segundos' : 'reps'})</label><input class="inp" type="number" inputmode="numeric" name="${t.id}">`).join('')}
    <div class="mbar"><button type="button" class="btn ghost" data-act="cerrar-modal">Cancelar</button><button class="btn" type="submit">Guardar</button></div></form>`);
  $('#fTest').addEventListener('submit', ev => {
    ev.preventDefault(); const f = new FormData(ev.target), res = {};
    T.forEach(t => { const v = num(f.get(t.id)); if (v != null) res[t.id] = v; });
    if (!Object.keys(res).length) { cerrarModal(); return; }
    const { semana, ciclo } = semanaCiclo();
    S.tests.push({ id: uid('test'), fecha: isoLocal(), semana, ciclo, resultados: res }); guardar(); cerrarModal();
    toast('Marcas guardadas'); UI.vista = 'progreso'; UI.vprog = 'cuerpo'; render();
  });
}

function modalMusica() {
  const on = YTM.online(), L = Musica.lista, F = S.musicaYT.favoritos, key = !!(S.ajustes.ytKey || '').trim();
  const tab = UI.musTab || (on && (F.length || key) ? 'linea' : (L.length ? 'local' : 'linea'));
  let h = `<div class="mus-panel"><div class="row sb"><h2>♪ Música</h2><button class="btn sm ghost" data-act="cerrar-modal">Cerrar</button></div>
    <div class="seg"><button class="${tab === 'linea' ? 'on' : ''}" data-act="mus-tab" data-k="linea">▶ En línea${on ? '' : ' (sin red)'}</button><button class="${tab === 'local' ? 'on' : ''}" data-act="mus-tab" data-k="local">📁 Mis canciones</button></div>`;
  if (tab === 'linea') {
    if (!on) h += `<div class="empty">📴 Sin conexión.<br>Usa <b>Mis canciones</b>: funcionan sin internet.</div>`;
    else {
      h += `<form id="fYT" class="row" style="gap:8px"><input class="inp" name="q" placeholder="${key ? 'Canción, artista o enlace…' : 'Pega un enlace o escribe para buscar'}" value="${esc(UI.ytQ || '')}" autocomplete="off" enterkeyhint="search"><button class="btn" type="submit">${key ? 'Buscar' : 'Ir'}</button></form>`;
      if (!key) h += `<p class="mut xs" style="margin:6px 0 0">Pega un enlace de YouTube (video o lista) y pulsa <b>Ir</b>. Si escribes texto, se abre la búsqueda en YouTube: copia el enlace y pégalo aquí. Para buscar sin salir, añade tu clave en Ajustes → Música.</p>`;
      h += `<div class="chips" style="margin:10px 0">${['Música para entrenar', 'Boxing training music', 'Muay Thai training', 'Phonk gym', 'Rock motivación'].map(q => `<button class="sel-chip" data-act="yt-q" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>`;
      if (YTM.actual) h += `<div class="banner"><span>▶ ${esc(YTM.actual.titulo || 'YouTube')}</span><button class="btn sm ghost" data-act="yt-fav-actual">★ Guardar</button></div>`;
      if (UI.ytRes && UI.ytRes.length) h += '<h3 style="margin-top:6px">Resultados</h3>' + UI.ytRes.map((r, i) => `<div class="trk">${r.thumb ? `<img src="${esc(r.thumb)}" alt="" width="56" height="42" style="border-radius:6px;object-fit:cover;flex:none">` : ''}<span class="nm"><b>${esc(r.titulo)}</b><br><small class="mut">${esc(r.canal || '')}</small></span><button class="btn sm" data-act="yt-play-res" data-i="${i}">▶</button><button class="btn sm ghost" data-act="yt-fav-res" data-i="${i}">★</button></div>`).join('');
      h += '<h3 style="margin-top:12px">★ Favoritos</h3>' + (F.length ? F.map((f, i) => `<div class="trk ${YTM.actual && YTM.actual.id === f.id && YTM.actual.lista === f.lista ? 'on' : ''}"><button class="btn sm" data-act="yt-play-fav" data-i="${i}">▶</button><span class="nm">${f.lista ? '📃 ' : '🎵 '}${esc(f.titulo || 'Video de YouTube')}</span><button class="btn sm ghost" data-act="yt-fav-borrar" data-i="${i}">🗑</button></div>`).join('') : '<p class="mut sm">Guarda tus videos o listas (★) para ponerlos con un toque.</p>');
      h += `<p class="mut xs" style="margin:10px 0 0">El video se ve en una ventana pequeña: YouTube exige que su reproductor quede visible (mínimo 200 × 200 px). En iPhone no se puede bajar su volumen automáticamente en los avisos.</p>`;
    }
  } else {
    h += `<p class="mut sm" style="margin:0 0 10px">Tus canciones (MP3/M4A) quedan guardadas en el celular y suenan sin internet. Con la campana y los combos la música baja sola.</p>
      <div class="row" style="justify-content:center;gap:10px;margin:6px 0 12px"><button class="btn ghost" data-act="mus-ant">⏮</button><button class="btn" style="min-width:90px" data-act="mus-toggle">${Musica.sonando ? '⏸ Pausa' : '▶ Play'}</button><button class="btn ghost" data-act="mus-sig">⏭</button></div>
      ${L.length ? L.map((t, i) => `<div class="trk ${i === Musica.idx ? 'on' : ''}"><button class="btn sm ghost" data-act="mus-play" data-i="${i}">${i === Musica.idx && Musica.sonando ? '♪' : '▶'}</button><span class="nm">${esc(t.nombre)}</span><span class="mut xs">${(t.tam / 1048576).toFixed(1)} MB</span><button class="btn sm ghost" data-act="mus-borrar" data-id="${t.id}">🗑</button></div>`).join('') : '<div class="empty">Aún no has añadido canciones.</div>'}
      <button class="btn full" style="margin-top:12px" data-act="mus-add">+ Añadir canciones</button>
      <p class="mut xs" style="margin:10px 0 0">¿Prefieres Spotify u otra app? Ábrela de fondo: la campana y la voz suenan por encima.</p>`;
  }
  modal(h + '</div>');
  const f = $('#fYT'); if (f) f.addEventListener('submit', ev => { ev.preventDefault(); buscarYT(new FormData(f).get('q')); });
}

