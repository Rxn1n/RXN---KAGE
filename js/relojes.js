'use strict';
/* =========================================================
   9. MOTOR DE TIEMPO
   Usa la hora real (Date.now), así no se desfasa si el
   celular bloquea la pantalla o la app pasa a segundo plano.
   ========================================================= */
const Ticker = {
  subs: new Set(), id: null,
  add(f) { this.subs.add(f); if (!this.id) this.id = setInterval(() => this.run(), 200); },
  del(f) { this.subs.delete(f); if (!this.subs.size && this.id) { clearInterval(this.id); this.id = null; } },
  run() { for (const f of [...this.subs]) { try { f(); } catch (e) { console.error(e); } } }
};

class Secuencia {
  constructor(segs, h = {}) { this.segs = segs; this.h = h; this.i = 0; this.pausado = false; this.fin = false; this.atrasado = false; this.f = () => this.tick(); }
  get seg() { return this.segs[this.i]; }
  ahora() { return this.pausado ? this.pIni : Date.now(); }
  el() { return (this.ahora() - this.t0 - this.pAcc) / 1000; }
  start(pos) { this.i = pos?.i||0; this.t0 = Date.now()-(pos?.el||0)*1000; this.pAcc = 0; this.ult = null; this.h.seg && this.h.seg(this.seg, this); Ticker.add(this.f); this.tick(); }
  tick() {
    if (this.fin || this.pausado) return;
    let s = this.seg;
    while (s && s.dur != null && this.el() >= s.dur) {
      const sobra = this.el() - s.dur; this.atrasado = sobra > 1.5;
      this.avanzar(sobra, true); if (this.fin) return; s = this.seg;
    }
    this.atrasado = false;
    const el = this.el(), rem = s.dur != null ? s.dur - el : null;
    if (rem != null) { const r = Math.ceil(rem); if (r !== this.ult) { this.ult = r; this.h.sec && this.h.sec(s, r, this); } }
    this.h.tick && this.h.tick(s, el, rem, this);
  }
  avanzar(sobra = 0, auto = false) {
    if(this.fin)return;this.h.finSeg && this.h.finSeg(this.seg, this.el(), auto, this);
    this.i++;
    if (this.i >= this.segs.length) { this.terminar(true); return; }
    this.t0 = Date.now() - sobra * 1000; this.pAcc = 0; this.ult = null;
    this.h.seg && this.h.seg(this.seg, this);
  }
  pausar() { if (!this.pausado&&!this.fin) { this.pausado = true; this.pIni = Date.now(); Ticker.del(this.f); } }
  reanudar() { if (this.pausado&&!this.fin) { this.pAcc += Date.now() - this.pIni; this.pausado = false; Ticker.add(this.f); } }
  saltar() { if(this.fin)return;this.reanudar(); this.avanzar(0, false); if (!this.fin) this.tick(); }
  terminar(completo) { if (this.fin) return; if (!completo && this.seg) { this.h.finSeg && this.h.finSeg(this.seg, this.el(), false, this); } this.fin = true; Ticker.del(this.f); this.h.fin && this.h.fin(completo, this); }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) { Ticker.run(); Wake.revisar(); try { if (Sonido.ctx && Sonido.ctx.state !== 'running') Sonido.ctx.resume(); } catch (e) { } } });

/* ---------- Temporizador a pantalla completa ---------- */
const Timer = {
  sq: null, cfg: null,
  abrir(cfg) {
    Movil.detener();Continuidad.preparar(cfg);Sonido.init(); this.cfg = cfg; $('#timer').classList.remove('dmini');
    const t = $('#timer'); t.classList.remove('hidden','r9timer'); t.dataset.e = 'prep';
    t.innerHTML = `
      <div class="tm-top"><button data-act="tm-cerrar" aria-label="Cerrar">✕</button><div class="tm-tit">${esc(cfg.titulo)}</div><button id="dmin" data-act="dmini">Reducir</button><div class="tm-ronda" id="tmRonda"></div></div>
      <div id="r9avance"></div>
      <div class="tm-mid">
        <div class="vtramo"><span id="vpausa" role="status"></span><span id="vtramo"></span></div>
        <div class="tm-estado" id="tmEstado" role="status"></div>
        <div class="dial12"><div class="tm-reloj" id="tmReloj" role="timer">0:00</div></div>
        <div class="tm-bar"><i id="tmBar"></i></div>
        <svg class="fig tm-fig hidden" id="tmFig" viewBox="0 0 160 104" aria-hidden="true"></svg>
        <div id="r9anim"></div><div id="r9guia"></div>
        <div class="tm-resp hidden" id="tmResp"><i></i></div>
        <div class="tm-combo" id="tmCombo"></div>
        <div class="tm-combo-n" id="tmComboN"></div>
        <div class="tm-info" id="tmInfo"></div><div id="vproximo"></div>
      </div>
      <div style="width:100%;display:flex;flex-direction:column;align-items:center">
        <div id="r9fin"></div>
        <div class="tm-ctl">
          ${Kage.micro()}<button id="tmPausa" data-act="tm-pausa">Pausa</button>
          <button data-act="tm-saltar">Saltar</button>
          <button id="tmHecho" class="hecho hidden" data-act="tm-hecho">Hecho ✓</button>
        </div>
        <div class="tm-mus" id="tmMus">${htmlMusTimer()}</div>
      </div>`;
    pintarMusica();
    const h = cfg.hooks || {};
    this.sq = new Secuencia(cfg.segs, {
      seg: (s, sq) => { this.pintarSeg(s); Interfaz.tramo(sq); h.seg && h.seg(s, sq); Rincon.bloque(s,sq);Continuidad.foto(sq,true); },
      sec: (s, r, sq) => { h.sec && h.sec(s, r, sq); },
      tick: (s, el, rem, sq) => { this.pintarTick(s, el, rem); h.tick && h.tick(s, el, rem, sq); Continuidad.foto(sq); },
      finSeg: (s, el, auto, sq) => { Continuidad.finSeg(cfg,s,el,auto);h.finSeg && h.finSeg(s, el, auto, sq); },
      fin: (completo, sq) => { if(cfg.tipo)delete S.kage.reloj; $('#timer').classList.remove('dmini');h.fin && h.fin(completo, sq); if(cfg.tipo&&!guardar())cfg.finTxt='Error al guardar. Exporta tu historial.'; this.terminado(completo&&(!cfg.completado||cfg.completado())); }
    });
    if (YTM.actual) { $('#ytFlot').classList.add('en-timer'); t.classList.add('con-yt'); }
    this.sq.start(cfg.ensayo?cfg.pos:cfg.tipo?Continuidad.pos():null); Wake.revisar();
  },
  pintarSeg(s) {
    const t = $('#timer'); t.dataset.e = s.tipo;
    $('#tmEstado').textContent = s.etq || '';
    $('#tmRonda').textContent = s.ronda ? s.ronda + '/' + s.total : '';
    $('#tmInfo').textContent = s.info || '';
    $('#tmCombo').textContent = s.combo || ''; $('#tmComboN').textContent = '';
    $('#tmCombo').style.fontSize = (s.tipo === 'emom' || s.cardio || (s.dojo && !s.asalto)) ? 'min(9vw,40px)' : '';
    $('#tmResp').classList.toggle('hidden', s.tipo !== 'respira');
    const fk = s.fig || null; t.classList.toggle('con-fig', !!fk);
    Fig.poner($('#tmFig'), fk);
    const man = s.dur == null;
    $('#tmHecho').classList.toggle('hidden', !man);
    $('#tmHecho').textContent = s.tipo === 'desahogo' ? 'Terminar ✓' : 'Hecho ✓';
    $('#vpausa').textContent='';$('#tmPausa').textContent = 'Pausa';
  },
  pintarTick(s, el, rem) {
    Voz.vigilar();
    const valor=rem!=null?fmt(Math.ceil(rem)):fmt(el),reloj=$('#tmReloj');
    if(reloj.textContent!==valor)reloj.textContent=valor;
    else if(Movil.perfil()==='ahorro'&&s.tipo!=='respira')return;
    $('#timer').style.setProperty('--avance12',(rem!=null&&s.dur>0?Math.max(0,Math.min(1,el/s.dur))*100:0)+'%');
    $('#tmBar').style.width = (rem != null ? Math.min(100, (el / s.dur) * 100) : 0) + '%';
    if (s.tipo === 'work' && rem != null && rem <= S.ajustes.avisoFinal && $('#timer').dataset.e === 'work') $('#timer').dataset.e = 'warn';
    if (s.tipo === 'respira') {
      const c = el % 10, inh = c < 4;
      $('#tmResp').firstElementChild.style.setProperty('--s', inh ? (0.55 + 0.45 * (c / 4)).toFixed(3) : (1 - 0.45 * ((c - 4) / 6)).toFixed(3));
      $('#tmCombo').textContent = inh ? 'Inhala' : 'Exhala';
    }
  },
  combo(txt, nombre) { $('#tmCombo').textContent = txt; $('#tmComboN').textContent = nombre || ''; },
  terminado(completo) {
    Wake.revisar();const t = $('#timer'); t.dataset.e = 'fin'; Interfaz.tramo(this.sq); $('#dmin').hidden=true;
    $('#tmEstado').textContent = completo ? '¡TERMINADO!' : 'DETENIDO';
    const parcial=this.cfg.parcial;
    if(parcial)$('#tmEstado').textContent='ASALTOS COMPLETOS';
    $('#tmReloj').textContent = parcial ? parcial.hechos+'/'+parcial.plan : '✓';
    $('#tmBar').style.width = parcial ? (100*parcial.hechos/parcial.plan)+'%' : '100%';
    $('#tmCombo').textContent = ''; $('#tmComboN').textContent = ''; $('#tmResp').classList.add('hidden'); $('#tmFig').classList.add('hidden'); t.classList.remove('con-fig');
    $('#tmInfo').textContent = this.cfg.finTxt || 'Buen trabajo, shinobi.';
    this.cfg.finCompleto=completo;$('#r9anim').innerHTML='';$('#r9guia').textContent='';$('#r9fin').innerHTML=Rincon.panelTimer(this.cfg);$('#vproximo').textContent='';
    $('.tm-ctl').innerHTML=Cierre.botones(this.cfg,completo);
  },
  salir() {
    const cfg = this.cfg; this.sq = null; this.cfg = null;
    $('#timer').classList.add('hidden'); $('#timer').classList.remove('con-yt','r9timer'); $('#timer').innerHTML = ''; Fig.limpiar(); $('#ytFlot').classList.remove('en-timer');
    pintarMusica(); Wake.revisar();
    cfg && cfg.alSalir && cfg.alSalir(); render();
  }
};

/* ---------- Constructores de temporizadores ---------- */
const RITMOS = { tranquilo: [7, 11], normal: [4.5, 7.5], intenso: [3, 5.5] };
const CUES_GEN = ['¡Manos arriba!', '¡Respira!', '¡Muévete!', '¡Eso es!', '¡Más rápido!', 'Barbilla abajo', '¡Vamos!', 'Vuelve a tu guardia', '¡Gira la cadera!', 'Pies activos', '¡Buen golpe!', 'Exhala en cada golpe'];
function timerSaco(ses) {
  if(!Continuidad.pos())delete ses.saco.hechos;
  const sc = ses.saco, b = P().saco.bloques[sc.bloqueId] || {}, n = sc.asaltosPlan, A = S.ajustes, E = ESTILOS[sc.estilo] || null;
  const combos = (sc.combosLista && sc.combosLista.length ? sc.combosLista : (b.combos || [])).filter(Boolean);
  const info = E ? E.emoji + ' ' + E.desc : (b.foco || '');
  const segs = [{ tipo: 'prep', dur: A.preparacion, etq: 'PREPÁRATE', info: (sc.modo === 'sombra' ? 'Sombra · ' : '') + 'Asalto 1 de ' + n, fig: 'combo:' }];
  for (let r = 1; r <= n; r++) {
    segs.push({ tipo: 'work', dur: sc.asaltoS, ronda: r, total: n, etq: 'ASALTO ' + r, info, fig: 'combo:' });
    if (r < n) segs.push({ tipo: 'rest', dur: sc.descansoS, ronda: r, total: n, etq: 'DESCANSO', info: 'Siguiente: asalto ' + (r + 1) + ' de ' + n });
  }
  if(ses.casa)for(const item of segs)if(item.tipo==='work'){
    item.fig=(sc.modo==='sombra'?'sombra:':'combo:')+'1-2';item.combo=sc.modo==='sombra'?'Sombra suave':'Saco técnico';
    item.info=Ciclo.pauta(ses,'saco')||'Ritmo cómodo · Mantén el equilibrio'
  }
  const [rmin, rmax] = RITMOS[A.voz.ritmo] || RITMOS.normal, coach = A.voz.estilo !== 'combos';
  const raf = b.rafagas, rafE = E && E.raf ? E.raf : { txt: 'Máxima velocidad, golpes rectos', combo: '1-2-1-2-1-2' };
  const energia = (s, el) => Math.min(1, 0.25 + 0.45 * (el / (s.dur || 1)) + 0.3 * ((s.ronda || 1) / (s.total || 1)));
  let prox = 3, ult = null, enR = false, cueEn = null;
  Timer.abrir({
    tipo:'saco',sesion:ses.id,completado:()=>sc.terminado,titulo: (sc.modo === 'sombra' ? '🌧️ Sombra · ' : '🥊 ') + (E ? E.nombre : (b.nombre || 'Saco')), segs,
    finTxt: ses.casa?'Recupera el aliento antes de continuar.':'Registra tu RPE y los combos que trabajaste.',
    hooks: {
      seg: (s, sq) => {
        if (s.tipo === 'work') { prox = rnd(3, 3.8); enR = false; cueEn = null; }
        if (sq.atrasado) return;
        if (s.tipo === 'prep') { if (coach) Coach.decir('inicio', {}, { energia: 0.2 }); else Voz.decir('Prepárate', { prio: 2, fijo: true }); if (E) setTimeout(() => Voz.decir('Estilo ' + E.nombre, { prio: 1 }), 3800); }
        if (s.tipo === 'work') {
          Sonido.campana(1); Sonido.doble(); vibrar(400);
          if (coach) setTimeout(() => Coach.decir(s.ronda === s.total && s.total > 1 ? 'ultimo' : 'asalto', { n: s.ronda, t: s.total }, { energia: 0.3 + 0.4 * s.ronda / s.total }), 1000);
          else setTimeout(() => Voz.decir('Asalto ' + s.ronda, { prio: 2 }), 1000);
        }
        if (s.tipo === 'rest') { Sonido.campana(3); vibrar([300, 150, 300]); if (coach) Coach.decir('descanso', {}, { energia: 0 }); else Voz.decir('Descanso', { prio: 2, fijo: true }); }
      },
      sec: (s, r, sq) => {
        if (sq.atrasado) return;
        if (s.tipo === 'work') {
          if (coach && s.dur >= 120 && r === Math.round(s.dur / 2)) { Coach.decir('mitad', {}, { energia: 0.5 }); prox = Math.max(prox, sq.el() + 2.6); }
          if (r === 30 && s.dur >= 90 && coach) { Coach.decir('s30', {}, { energia: 0.7 }); prox = Math.max(prox, sq.el() + 3); }
          if (r === A.avisoFinal && s.dur > A.avisoFinal + 5) { Sonido.clack(); Sonido.redoble(1.2); vibrar([60, 60, 60]); if (coach) setTimeout(() => Coach.decir('s10', {}, { energia: 1 }), 300); prox = Math.max(prox, sq.el() + 3.2); }
        }
        if (s.tipo === 'rest' && r === 10 && s.dur > 15 && coach) Coach.decir('descanso10', {}, { energia: 0.3 });
        if ((s.tipo === 'rest' || s.tipo === 'prep') && r <= 3 && r > 0) Sonido.pip(r === 1);
      },
      tick: (s, el, rem) => {
        if (ses.casa||s.tipo !== 'work') return;
        if (raf && raf.cada_s) {
          const ahora = (el % raf.cada_s) >= (raf.cada_s - raf.trabajo_s) && rem > 0.5;
          if (ahora && !enR) { Sonido.rafaga(); vibrar([100, 50, 100]); if (coach) Coach.decir('rafaga', {}, { energia: 1, rate: 1.3 }); else Voz.decir('¡Ráfaga!', { prio: 2 }); $('#timer').dataset.e = 'rafaga'; Timer.combo('RÁFAGA', rafE.txt); Fig.poner($('#tmFig'), 'combo:' + rafE.combo); }
          if (!ahora && enR) { $('#timer').dataset.e = rem <= A.avisoFinal ? 'warn' : 'work'; Timer.combo('', ''); if (rem > 3) { if (coach) Coach.decir('finRafaga', {}, { energia: 0.4 }); else Voz.decir('Técnica', { prio: 2 }); } prox = el + rnd(2, 3); }
          enR = ahora; if (enR) return;
        }
        if (cueEn != null && el >= cueEn && rem > 4) {
          if (E && E.cues && Math.random() < 0.35) Voz.decir(uno(E.cues), { prio: 1, energia: energia(s, el) }); else Coach.decir('animo', {}, { prio: 1, energia: energia(s, el) });
          cueEn = null; prox = Math.max(prox, el + 1.8); return;
        }
        if (combos.length && el >= prox && rem > 3) {
          let c; do { c = combos[Math.floor(Math.random() * combos.length)]; } while (combos.length > 1 && c === ult);
          ult = c; Sonido.tick(); Timer.combo(c, comboNombre(c)); Fig.poner($('#tmFig'), 'combo:' + c);
          const cm = $('#tmCombo'); cm.classList.remove('flash'); void cm.offsetWidth; cm.classList.add('flash');
          sc.llamados[c] = (sc.llamados[c] || 0) + 1;
          Voz.decir(comboVoz(c), { prio: 1, rate: (A.voz.velocidad || 1.1) * 1.12, energia: energia(s, el) });
          const fase = el < 15 ? 1.2 : rem < 30 ? 0.75 : 1;
          prox = el + rnd(rmin, rmax) * fase + Math.min(2, partesCombo(c).length * 0.3);
          if (coach && Math.random() < 0.3 * Coach.factor()) cueEn = el + Math.min(rnd(2, 2.8), (prox - el) * 0.6);
        }
      },
      finSeg: (s, el, auto) => { if (s.tipo === 'work' && auto) { sc.hechos = (sc.hechos || 0) + 1; } },
      fin: (completo) => {
        const total=Math.min(sc.asaltosPlan,sc.hechos||0);
        if(total<sc.asaltosPlan)Timer.cfg.parcial={hechos:total,plan:sc.asaltosPlan};
        if(total<sc.asaltosPlan)Timer.cfg.finTxt=total+' de '+sc.asaltosPlan+' asaltos completos. Los parciales no se suman.';
        Sonido.campana(3); vibrar([400, 150, 400]); if (completo&&total===sc.asaltosPlan) { if (coach) Coach.decir('fin', {}, { energia: 0.5 }); else Voz.decir('Terminado', { prio: 2, fijo: true }); }
        sc.asaltosHechos = total; delete sc.hechos; sc.terminado = sc.asaltosHechos===sc.asaltosPlan;
        if (!sc.combos.length) sc.combos = Object.keys(sc.llamados);
        guardar();
      }
    }
  });
}

function timerDesahogo({ dur, alTerminar, antes, enSesion }) {
  const A = S.ajustes, d = P().saco.desahogo || {};
  const segs = [{ tipo: 'prep', dur: 5, etq: 'PREPÁRATE', info: 'Tiempo para desahogar' },
  { tipo: 'desahogo', dur: dur, etq: 'DESAHOGA', info: 'Sin combos. Suelta todo, con técnica.', fig: 'combo:1-2-3-2-6-3b-4-1-1-2' }];
  if (A.desahogo.respiracion > 0) segs.push({ tipo: 'respira', dur: A.desahogo.respiracion, etq: 'RESPIRA', info: 'Inhala 4 s · exhala 6 s' });
  let segDesahogo=Continuidad.memoria().segDesahogo||0;
  Timer.abrir({
    tipo:'desahogo',param:{dur,antes,enSesion},sesion:enSesion?S.activa.id:null,estado:()=>({segDesahogo}),titulo: '💥 ' + (d.nombre || 'Tiempo para desahogar'), segs, finTxt: 'Bien hecho. Que se quede en el saco.',
    hooks: {
      seg: (s, sq) => { if (sq.atrasado) return; if (s.tipo === 'desahogo') { Sonido.campana(1); Sonido.doble(); vibrar(400); Coach.decir('desahogo', {}, { energia: 0.8 }); } if (s.tipo === 'respira') { Sonido.campana(2); Voz.decir('Respira'); } },
      sec: (s, r, sq) => { if (sq.atrasado) return; if (s.tipo === 'desahogo' && r === 10 && s.dur > 20) Sonido.clack(); if (s.tipo === 'prep' && r <= 3 && r > 0) Sonido.pip(r === 1); },
      finSeg: (s, el) => { if (s.tipo === 'desahogo') segDesahogo = Math.round(Math.min(el, s.dur ?? el)); },
      fin: () => { Sonido.campana(1); }
    },
    alSalir: () => alTerminar(segDesahogo)
  });
}

function timerEmom(ses) {
  const dia = diaPorId(ses.diaId), em = emomDe(dia, ses.lluvia), M = em.duracion_min;
  const segs = [{ tipo: 'prep', dur: 10, etq: 'PREPÁRATE', info: 'Minuto 1: ' + tareaEmom(em, 1) }];
  for (let m = 1; m <= M; m++) segs.push({ tipo: 'emom', dur: 60, ronda: m, total: M, etq: 'MINUTO ' + m, combo: tareaEmom(em, m), fig: Fig.clave(null, tareaEmom(em, m)), info: m < M ? 'Siguiente: ' + tareaEmom(em, m + 1) : 'Último minuto' });
  let hechos=Continuidad.memoria().hechos||0;
  Timer.abrir({tipo:'emom',sesion:ses.id,estado:()=>({hechos}),
    titulo: '⏱ ' + em.nombre, segs,
    hooks: {
      seg: (s, sq) => { if (sq.atrasado) return; if (s.tipo === 'emom') { Sonido.pip(true); vibrar(300); Coach.decir('ej', { ej: s.combo }, { energia: 0.3 + 0.6 * s.ronda / s.total }); } },
      sec: (s, r, sq) => { if (!sq.atrasado && r <= 3 && r > 0) Sonido.pip(r === 1); },
      finSeg: (s, el) => { if (s.tipo === 'emom' && el >= 45) hechos++; },
      fin: () => { Sonido.campana(2); ses.emom.minutos = hechos; ses.emom.hecho = hechos >= M - 1; guardar(); }
    }
  });
}

function timerAbs(ses) {
  const r = rutinaAbs(ses); if (!r) return;
  const R = ses.abs.rondasPlan, segs = [{ tipo: 'prep', dur: 5, etq: 'PREPÁRATE', info: r.nombre }];
  for (let k = 1; k <= R; k++) {
    r.ejercicios.forEach((e, i) => {
      const last = i === r.ejercicios.length - 1;
      const meta = e.objetivo + (e.medida === 's' ? ' s' : ' reps') + (e.por_lado ? ' por lado' : ''), fig = Fig.clave(null, e.nombre);
      if (e.medida === 's') {
        if (e.por_lado) { segs.push({ tipo: 'work', dur: e.objetivo, ronda: k, total: R, etq: e.nombre, info: 'Lado 1 · ' + meta, fig }); segs.push({ tipo: 'work', dur: e.objetivo, ronda: k, total: R, etq: e.nombre, info: 'Lado 2 · ' + meta, fig }); }
        else segs.push({ tipo: 'work', dur: e.objetivo, ronda: k, total: R, etq: e.nombre, info: meta, fig });
      } else segs.push({ tipo: 'manual', dur: null, ronda: k, total: R, etq: e.nombre, info: meta + ' · toca «Hecho» al terminar', fig });
      if (!last) segs.push({ tipo: 'rest', dur: 20, ronda: k, total: R, etq: 'DESCANSO', info: 'Siguiente: ' + r.ejercicios[i + 1].nombre, fig: Fig.clave(null, r.ejercicios[i + 1].nombre) });
      else segs.push({ tipo: 'rest', dur: k < R ? 60 : 0.01, ronda: k, total: R, etq: 'DESCANSO', info: k < R ? 'Ronda ' + (k + 1) + ' de ' + R : '', finRonda: true });
    });
  }
  let rondas=Continuidad.memoria().rondas||0,incompleta=Continuidad.memoria().incompleta||false;
  Timer.abrir({tipo:'abs',sesion:ses.id,estado:()=>({rondas,incompleta}),
    titulo: '🔥 Abdomen · ' + r.nombre, segs,
    hooks: {
      seg: (s, sq) => { if (sq.atrasado) return; if (s.tipo === 'work' || s.tipo === 'manual') { Sonido.pip(true); vibrar(200); Coach.decir('ej', { ej: s.etq }, { energia: 0.3 + 0.5 * s.ronda / s.total }); } if (s.tipo === 'rest' && s.dur > 1) Sonido.pip(false); },
      sec: (s, r2, sq) => { if (!sq.atrasado && (s.tipo === 'work' || s.tipo === 'rest') && r2 <= 3 && r2 > 0 && s.dur > 5) Sonido.pip(r2 === 1); },
      finSeg:(s,t,auto,sq)=>{if(s.tipo==='work'&&t<s.dur*.6||s.tipo==='manual'&&!sq.confirmada)incompleta=true; sq.confirmada=false;if(s.finRonda){if(!incompleta)rondas++;incompleta=false}},
      fin: () => { Sonido.campana(2); ses.abs.rondasHechas = Math.max(ses.abs.rondasHechas, rondas); guardar(); }
    }
  });
}

/* ---------- Dock: descanso entre series y cronómetro ---------- */
const Dock = {
  modo: null, f: null,
  init() { this.f = () => this.tick(); },
  descanso(seg, siguiente) { this.dibujo=null; this.modo = 'desc'; this.total = seg; this.fin = Date.now() + seg * 1000; this.sig = siguiente; this.avisado = false; this.ult = null; Ticker.add(this.f); this.tick(); Kage.descanso(this); },
  crono(e, s) {
    if(this.modo==='desc')this.cerrar();const ej = S.activa.fuerza[e];
    this.dibujo=null; this.modo = 'crono'; this.ref = { e, s }; this.ini = Date.now(); Continuidad.crono(true); this.rango = ej.rango; this.nombre = ej.nombre; this.ult = -1;
    Sonido.init(); Sonido.pip(true); Ticker.add(this.f); this.tick();
  },
  ajustar(d) { if (this.modo === 'desc') { this.fin += d * 1000; this.total = Math.max(this.total + d, 1); this.avisado = false; this.tick(); Kage.descanso(this); } },
  cerrar() { delete S.kage.crono; Kage.descanso(null);
    if (this.modo === 'crono' && S.activa) {
      const seg = Math.round((Date.now() - this.ini) / 1000), { e, s } = this.ref;
      const se = S.activa.fuerza[e] && S.activa.fuerza[e].series[s];
      if (se) { se.valor = seg; guardar(); toast('⏱ ' + seg + ' s anotados'); }
      this.modo = null; Ticker.del(this.f); $('#barDock').classList.add('hidden'); render(); return;
    }
    this.modo = null; Ticker.del(this.f); $('#barDock').classList.add('hidden');
  },
  tick() {
    const bar = $('#barDock');
    Rincon.vigilar();
    if(this.modo==='crono')Continuidad.crono();
    if (this.modo === 'desc') {
      const rem = (this.fin - Date.now()) / 1000, r = Math.ceil(rem);
      if (r !== this.ult) { this.ult = r; if (r <= 3 && r > 0) Sonido.pip(false); }
      if (rem <= 0 && !this.avisado) { this.avisado = true; Sonido.campana(2); vibrar([300, 120, 300]); Coach.decir('serie', {}, { energia: 0.4 }); setTimeout(() => { if (this.modo === 'desc' && this.avisado) {this.cerrar();if(Rincon.aplica(S.activa))render()} }, Rincon.aplica(S.activa)?700:8000); }
      const go = rem <= 0;
      const ancho=Math.min(100,Math.max(0,(1-Math.max(rem,0)/this.total)*100))+'%';
      if(this.dibujo===(go?'listo':'desc')&&bar.querySelector('.big')){
        const el=bar.querySelector('.big'),t=go?'¡Ya!':fmt(r);
        if(t!==el.textContent)el.textContent=t;
        if(!go)bar.querySelector('.prog i').style.width=ancho;
        return
      }
      this.dibujo=go?'listo':'desc';
      bar.classList.remove('hidden');
      bar.innerHTML = `<div class="bar ${go ? 'go' : 'rest'}"><div class="big">${go ? '¡Ya!' : fmt(r)}</div>
        <div class="txt"><div class="b">${go ? 'A trabajar' : 'Descanso'}</div><div class="ell mut">${esc(this.sig || '')}</div><div class="prog"><i style="width:${Math.min(100, (1 - Math.max(rem, 0) / this.total) * 100)}%"></i></div></div>
        ${go ? '' : '<button data-act="dock-adj" data-d="-15">−15</button><button data-act="dock-adj" data-d="15">+15</button>'}<button data-act="dock-cerrar" aria-label="Cerrar">✕</button></div>`;
    } else if (this.modo === 'crono') {
      const el = (Date.now() - this.ini) / 1000, s = Math.floor(el), [mn, mx] = this.rango;
      if (s !== this.ult) { this.ult = s; if (s === mn) { Sonido.pip(true); vibrar(150); } if (s === mx) { Sonido.campana(1); vibrar([200, 100, 200]); Voz.decir('Tiempo'); } }
      const col = s >= mx ? 'go' : 'crono';
      if(this.dibujo===col&&bar.querySelector('.big')){
        const texto=bar.querySelector('.big'),t=s+' s';
        if(texto.textContent!==t)texto.textContent=t;
        bar.querySelector('.prog i').style.width=Math.min(100,el/mx*100)+'%';
        return
      }
      this.dibujo=col;
      bar.classList.remove('hidden');
      bar.innerHTML = `<div class="bar ${col}"><div class="big">${s} s</div><div class="txt"><div class="b ell">${esc(this.nombre)}</div><div class="mut">Objetivo ${rangoTxt(this.rango, 's')}</div>
        <div class="prog"><i style="width:${Math.min(100, (el / mx) * 100)}%"></i></div></div><button data-act="dock-cerrar" style="background:var(--or);border-color:var(--or)">Parar</button></div>`;
    }
  }
};

