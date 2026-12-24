'use strict';
/* =========================================================
   13. EVENTOS
   ========================================================= */
function toast(t, ms = 2400) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), ms); }

const ACT = {
  nav: d => { UI.vista = d.v; if (d.v === 'hoy' && S.activa) UI.vista = 'sesion'; window.scrollTo(0, 0); render(); },
  'dia-sel': d => { UI.diaSel = d.id; render(); },
  'extra-empezar': d => { if (S.activa) return; cerrarModal(); S.activa = crearSesion(null, UI.lluvia, d.id); guardar(); UI.vista = 'sesion'; Voz.decir(S.activa.nombreDia.replace(/^\S+\s/, ''), { prio: 2, fijo: true }); Wake.on(); window.scrollTo(0, 0); render(); },
  empezar: d => { if (S.activa) return; S.activa = crearSesion(d.id, UI.lluvia); guardar(); UI.vista = 'sesion'; UI.diaSel = null; Voz.decir('Misión ' + S.activa.mision + '. ' + S.activa.nombreDia, { prio: 2, fijo: true }); Wake.on(); window.scrollTo(0, 0); render(); },
  paso: d => { if(!S.activa.casa&&d.p!=='fuerza')S.activa.inmersivo=false;S.activa.paso = d.p; guardar(); window.scrollTo(0, 0); render(); },
  'cal-todo': () => { S.activa.cal.forEach(c => c.hecho = true); guardar(); render(); },
  serie: d => {
    const s = S.activa, e = s.fuerza[+d.e], x = e.series[+d.s];
    if (x.hecha) { x.hecha = false; guardar(); render(); return; }
    if (x.valor == null) x.valor = sugeridoSerie(e, +d.s);if(!(x.valor>0))return toast("Introduce un valor positivo.");
    x.hecha = true; guardar(); vibrar(40);
    const queda = s.fuerza.some(f => f.series.some(y => !y.hecha));
    if (queda) Dock.descanso(e.descanso, 'Siguiente: ' + siguienteSerie(s)); else { Dock.cerrar(); toast('💪 Fuerza completada'); }
    render();
  },
  crono: d => {Dock.crono(+d.e,+d.s);if(Rincon.aplica(S.activa))render()},
  'dock-adj': d => Dock.ajustar(+d.d),
  'dock-cerrar': () => Dock.cerrar(),
  emom: () => timerEmom(S.activa),
  'saco-adj': d => {
    const sc = S.activa.saco, k = d.k, s = +d.d;
    if (k === 'asaltosPlan') sc.asaltosPlan = Math.min(20, Math.max(1, sc.asaltosPlan + s));
    if (k === 'asaltoS') sc.asaltoS = Math.min(600, Math.max(30, sc.asaltoS + 30 * s));
    if (k === 'descansoS') sc.descansoS = Math.min(300, Math.max(15, sc.descansoS + 15 * s));
    if (k === 'asaltosHechos') { sc.asaltosHechos = Math.min(sc.asaltosPlan, Math.max(0, sc.asaltosHechos + s)); sc.terminado = sc.terminado || sc.asaltosHechos > 0; }
    guardar(); render();
  },
  'saco-start': () => { Dock.cerrar(); S.activa.saco.llamados = S.activa.saco.llamados || {}; timerSaco(S.activa); },
  'combo-tg': d => { const sc = S.activa.saco, c = d.c; sc.combos = sc.combos.includes(c) ? sc.combos.filter(x => x !== c) : [...sc.combos, c]; guardar(); render(); },
  rpe: d => { S.activa.saco.rpe = +d.n; guardar(); render(); },
  'des-dur': d => { S.ajustes.desahogo.duracion = +d.v; guardar(); render(); },
  desahogo: () => flujoDesahogo(true),
  'desahogo-rapido': () => flujoDesahogo(false),
  'abs-adj': d => { const a = S.activa.abs, s = +d.d; if (d.k === 'rondasPlan') a.rondasPlan = Math.min(10, Math.max(1, a.rondasPlan + s)); else a.rondasHechas = Math.min(a.rondasPlan, Math.max(0, a.rondasHechas + s)); guardar(); render(); },
  'abs-start': () => { Dock.cerrar(); timerAbs(S.activa); },
  terminar: () => terminarSesion(),
  'tm-pausa': () => { const sq = Timer.sq; if (!sq || sq.fin) return; if (sq.pausado) { sq.reanudar(); $('#tmPausa').textContent = 'Pausa'; } else { sq.pausar(); $('#tmPausa').textContent = 'Seguir ▶'; try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) { } } PruebaMovil.pausa(); },
  'tm-saltar': () => { const sq = Timer.sq; if (sq && !sq.fin) sq.saltar(); },
  'tm-hecho': () => { const sq = Timer.sq; if (sq && !sq.fin) sq.saltar(); },
  'tm-cerrar': () => {const sq=Timer.sq;if(!sq||sq.fin)Timer.salir();else PruebaMovil.cierre(sq)}, 
  'tm-salir': () => Timer.salir(),
  detalle: d => { UI.vista = 'detalle'; UI.detalle = d.id; window.scrollTo(0, 0); render(); },
  vprog: d => { UI.vprog = d.k; render(); },
  tests: () => modalTests(),
  'peso-nuevo': () => {
    modal(`<h2>Peso corporal</h2><form id="fPeso"><input class="inp" type="number" inputmode="decimal" step="0.1" name="kg" placeholder="kg" required><div class="mbar"><button type="button" class="btn ghost" data-act="cerrar-modal">Cancelar</button><button class="btn" type="submit">Guardar</button></div></form>`);
    $('#fPeso').addEventListener('submit', ev => { ev.preventDefault(); const kg = num(new FormData(ev.target).get('kg')); if (kg) { S.pesos = S.pesos.filter(p => p.fecha !== isoLocal()); S.pesos.push({ fecha: isoLocal(), kg }); S.pesos.sort((a, b) => a.fecha.localeCompare(b.fecha)); guardar(); } cerrarModal(); render(); });
  },
  'ciclo-hoy': () => confirmar('¿Empezar el ciclo 1, semana 1, esta semana?', () => { S.ajustes.inicioCiclo = isoLocal(lunesDe(new Date())); guardar(); render(); toast('Ciclo reiniciado'); }),
  'probar-voz': () => Coach.demo(),
  'probar-combo': () => { Sonido.init(); const c = uno(['1-2-3b', '1-2-PD', 'S-2-3', 'TE-1-2-LD']); Voz.decir(comboVoz(c), { prio: 2 }); toast(c + ' → ' + comboNombre(c)); },
  'probar-campana': () => { Sonido.init(); Sonido.campana(1); },
  'prueba-sonido': () => AudioIOS.prueba(),
  exportar: () => exportar(),
  csv: () => exportarCSV(),
  importar: () => $('#fileImport').click(),
  'borrar-todo': () => confirmar('¿Borrar tu historial, ajustes y copias automáticas locales? El plan, audios y copias externas se conservarán. Esto no se puede deshacer.', () => confirmar('¿Seguro? Exporta una copia antes si la quieres.', () => { const original=S,prog = S.programa; S = normalizar(estadoNuevo()); S.programa = prog; if(!guardar()){S=original;return} Dock.cerrar();Wake.revisar();Dispositivo.limpiar(); PruebaMovil.quitar(); DojoV3.preparar(); UI.vista = 'hoy'; render(); toast('Datos borrados'); }, { ok: 'Borrar todo', peligro: true }), { ok: 'Continuar', peligro: true }),
  'abrir-musica': () => modalMusica(),
  'mus-toggle': () => Musica.toggle(),
  'mus-sig': () => Musica.sig(),
  'mus-ant': () => Musica.ant(),
  'mus-play': d => Musica.play(+d.i),
  'mus-add': () => $('#fileMusica').click(),
  'mus-borrar': d => Musica.borrar(d.id),
  'cerrar-modal': () => cerrarModal(),
  vplan: d => { UI.vplan = d.k; render(); },
  'plan-dia': d => { UI.planDia = d.id; render(); },
  'ej-editar': d => modalEjercicio(+d.i),
  'ej-borrar': d => { const dia = diaPorId(UI.planDia); confirmar('¿Quitar «' + dia.fuerza[+d.i].nombre + '» del plan?', () => { dia.fuerza.splice(+d.i, 1); guardar(); render(); }, { ok: 'Quitar', peligro: true }); },
  'ej-mover': d => { const f = diaPorId(UI.planDia).fuerza, i = +d.i, j = i + +d.d; if (j < 0 || j >= f.length) return; [f[i], f[j]] = [f[j], f[i]]; guardar(); render(); },
  'abs-ej-borrar': d => { P().abdomen.rutinas[d.k].ejercicios.splice(+d.i, 1); guardar(); render(); },
  'abs-ej-nuevo': d => { P().abdomen.rutinas[d.k].ejercicios.push({ nombre: 'Nuevo ejercicio', medida: 'reps', objetivo: 10 }); guardar(); render(); },
  'plan-reset': () => confirmar('¿Restaurar el plan original? Perderás tus cambios en el plan (no tu historial).', () => { const g = P().saco.guardia; S.programa = clone(PROGRAMA_DEF); S.programa.saco.guardia = g; S.kage.conPiernas=false; Kage.migrar(S); guardar(); render(); toast('Plan restaurado'); }, { ok: 'Restaurar', peligro: true }),
  variar: d => { nuevaVariante(d.id); toast('🎲 Nueva variante generada'); render(); },
  extra: d => modalExtra(d.id),
  cardio: d => modalCardio(d.id),
  leccion: d => modalLeccion(d.id),
  combate: d => modalCombate(d.id),
  'ir-dojo': () => { const el = $('#dojo'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
  'dojo-modo': d => { UI.dojoModo = d.v; const sel = UI.dojoSel; if (sel) (sel.tipo === 'leccion' ? modalLeccion : modalCombate)(sel.id); },
  'dojo-empezar': () => { const sel = UI.dojoSel; if (!sel) return; const esL = sel.tipo === 'leccion', def = esL ? DOJO.find(x => x.id === sel.id) : COMBATE.find(x => x.id === sel.id); if (!def) return; cerrarModal(); Sonido.init(); timerDojo(def, !esL && def.sombra ? 'sombra' : modoDojo(), esL); },
  'cardio-elegir': () => modalCardioLista(),
  'cardio-opt': d => { const o = UI.cardioOpts; if (d.k === 'min') o.min = +d.v; else if (d.k === 'impacto') o.impacto = d.v; else o[d.k] = !o[d.k]; UI.cardioGen = generarCardio(); modalCardio('sorpresa'); },
  'cardio-gen': () => { UI.cardioGen = generarCardio(); modalCardio('sorpresa'); },
  'cardio-empezar': d => { const r = cardioRutina(d.id); if (!r) return; cerrarModal(); Sonido.init(); timerCardio(r, UI.lluvia, S.activa ? S.activa.id : null); },
  persona: d => { S.ajustes.voz.persona = d.id; guardar(); render(); Coach.demo(); },
  'grabar-voz': () => modalGrab(),
  guion: () => modalGuion(),
  grab: d => Grab.grabar(d.k),
  'grab-play': d => { Sonido.init(); Grab.play(d.k, d.id); },
  'grab-del': d => Grab.borrar(d.id),
  examen: () => modalExamen(),
  estilo: d => { const sc = S.activa.saco, b = P().saco.bloques[sc.bloqueId] || {}; sc.estilo = d.k; sc.giro = 0; sc.combosLista = d.k === 'bloque' ? (b.combos || []).slice() : generarCombos(d.k, S.activa.id); sc.combos = []; guardar(); render(); },
  'combos-nuevos': () => { const sc = S.activa.saco; sc.giro = (sc.giro || 0) + 1; sc.combosLista = generarCombos(sc.estilo, S.activa.id + ':' + sc.giro); sc.combos = []; guardar(); render(); },
  'abs-nuevo': () => { const a = S.activa.abs; a.giro = (a.giro || 0) + 1; a.rutina = generarAbs(S.activa.id + ':' + a.giro, a.rutina.rondas); a.nombre = a.rutina.nombre; guardar(); render(); },
  'mus-tab': d => { UI.musTab = d.k; modalMusica(); },
  'yt-q': d => { UI.ytQ = d.q; buscarYT(d.q); },
  'yt-play-res': d => { const r = UI.ytRes && UI.ytRes[+d.i]; if (r) { YTM.reproducir({ id: r.id, titulo: r.titulo }); modalMusica(); } },
  'yt-fav-res': d => { const r = UI.ytRes && UI.ytRes[+d.i]; if (r) { guardarFav({ id: r.id, titulo: r.titulo }); modalMusica(); } },
  'yt-play-fav': d => { const f = S.musicaYT.favoritos[+d.i]; if (f) { YTM.reproducir(f); modalMusica(); } },
  'yt-fav-borrar': d => { S.musicaYT.favoritos.splice(+d.i, 1); guardar(); modalMusica(); },
  'yt-fav-actual': () => { if (YTM.actual) { guardarFav(YTM.actual); modalMusica(); } },
  'yt-lado': () => $('#ytFlot').classList.toggle('izq'),
  'yt-cerrar': () => YTM.cerrar(),
  actualizar: () => Edicion.actualizar()
};

document.addEventListener('click', e => {
  Sonido.init();
  const el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
  const fn = ACT[el.dataset.act]; if (!fn) return;
  e.preventDefault(); fn(el.dataset, el, e);
});
document.addEventListener('change', e => {
  if(e.target.id==='l10ej'||e.target.id==='l10test')return Laboratorio.elegir(e.target);
  const el = e.target;
  if (el.dataset.in && S.activa) {
    const x = S.activa.fuerza[+el.dataset.e].series[+el.dataset.s], k = el.dataset.in;
    x[k] = k === 'rir' ? (el.value === '' ? null : +el.value) : num(el.value);
    if (k === 'kg' && x.kg != null && S.ajustes.lastreMax != null && S.activa.fuerza[+el.dataset.e].carga === 'peso_corporal_lastrable' && x.kg > S.ajustes.lastreMax) toast('⚠️ Supera el límite de lastre de tu barra (' + S.ajustes.lastreMax + ' kg)');
    guardar(); return;
  }
  if (el.dataset.hin) {
    const s = S.sesiones.find(x => x.id === UI.detalle); if (!s) return;
    const x = s.fuerza[+el.dataset.e].series[+el.dataset.s], k = el.dataset.hin;
    x[k] = k === 'hecha' ? el.checked : num(el.value); if(!(x.valor>0))x.hecha=false; Kage.recalcular(s.inicio); if(guardar()) { const a=window.scrollY; render(); window.scrollTo(0,a); } return;
  }
  if (el.dataset.cal != null && S.activa) { S.activa.cal[+el.dataset.cal].hecho = el.checked; guardar(); return; }
  if (el.dataset.grabImp != null) { Grab.importar([...el.files], el.dataset.grabImp || null); el.value = ''; return; }
  if (el.hasAttribute('data-cardio-lluvia')) { UI.lluvia = el.checked; if (UI.cardioSel === 'sorpresa') UI.cardioGen = generarCardio(); modalCardio(UI.cardioSel); return; }
  if (el.hasAttribute('data-lluvia')) { UI.lluvia = el.checked; UI.cardioGen=null; if (!$('#modal').classList.contains('hidden')&&UI.extraSel) {modalExtra(UI.extraSel);return} render(); return; }
  if (el.hasAttribute('data-peso') && S.activa) { S.activa.peso = num(el.value); guardar(); render(); return; }
  if (el.hasAttribute('data-progej')) { UI.progEj = el.value; render(); return; }
  if (el.dataset.aj) {
    const cur = getPath(S.ajustes, el.dataset.aj);
    let v = el.type === 'checkbox' ? el.checked : (el.type === 'number' || el.type === 'range') ? num(el.value) : el.value;
    if (el.type === 'number' && v == null && el.dataset.aj !== 'lastreMax' && el.dataset.aj !== 'pesoBase') v = cur;
    setPath(S.ajustes, el.dataset.aj, v);if(el.dataset.aj==='pantallaEncendida')Wake.revisar();
    if (el.dataset.aj.startsWith('musica.volumen') && Musica.sonando) Musica.setVol(S.ajustes.musica.volumen);
    if (el.dataset.aj === 'voz.nombre' && Voz._pick) Voz._pick();
    if (el.dataset.aj === 'audio.mezclar') { guardar(); sesionAudio(); if (AudioIOS.silencio && S.ajustes.audio.mezclar) AudioIOS.silencio.pause(); return; }
    if (el.hasAttribute('data-regrab')) { guardar(); modalGrab(); return; }
    guardar(); if (UI.vista === 'sesion') render(); return;
  }
  if (el.dataset.pg) { setPath(S.programa, el.dataset.pg, el.value); guardar(); return; }
  if (el.dataset.pd) { diaPorId(UI.planDia)[el.dataset.pd] = el.value; guardar(); return; }
  if (el.dataset.pb) {
    const [k, campo] = el.dataset.pb.split('.'), b = P().saco.bloques[k];
    b[campo] = campo === 'combos' ? el.value.split(/\n|,/).map(x => x.trim()).filter(Boolean) : ['asaltos', 'asalto_s', 'descanso_s'].includes(campo) ? Math.max(1, num(el.value) || 1) : el.value;
    guardar(); return;
  }
  if (el.dataset.pa) {
    const [k, ...rest] = el.dataset.pa.split('.'), r = P().abdomen.rutinas[k], path = rest.join('.');
    const v = /(objetivo|rondas)$/.test(path) ? Math.max(1, num(el.value) || 1) : el.value;
    setPath(r, path, v); guardar(); return;
  }
});
document.addEventListener('input', e => {
  const el = e.target;
  if (el.dataset.txt && S.activa) { setPath(S.activa, el.dataset.txt, el.value); guardar(); }
});
$('#fileImport').addEventListener('change', e => { const f = e.target.files[0]; if (f) importar(f); e.target.value = ''; });
$('#fileMusica').addEventListener('change', e => { const fs = [...e.target.files]; e.target.value = ''; if (fs.length) { toast('Guardando música…'); Musica.agregar(fs); } });
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') cerrarModal(); });

