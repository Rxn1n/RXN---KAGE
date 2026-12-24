'use strict';
// Un solo intervalo en curso. Se conserva la posición, nunca se suman segundos con la app cerrada.
const Continuidad=(()=>{
  let recuperando=null,ultimo=0;
  const memoria=()=>recuperando?.estado||{};
  const activo=()=>S.kage.reloj;
  function foto(sq,forzar=false){
    const cfg=Timer.cfg;if(!cfg?.tipo||sq.fin)return;
    if(!forzar&&Date.now()-ultimo<5000)return;ultimo=Date.now();
    const old=activo(),intro=old?.id===cfg.id?old:null;
    S.kage.reloj={id:cfg.id,tipo:cfg.tipo,titulo:cfg.titulo,param:cfg.param||{},sesion:cfg.sesion||null,
      i:sq.i,el:Math.max(0,sq.el()),segs:intro?.segs||clone(sq.segs),estado:cfg.estado?.()||{},
      actividad:cfg.actividad||[],pausado:sq.pausado};
    guardar()
  }
  function preparar(cfg){
    if(!cfg.tipo)return;
    cfg.id=recuperando?.id||uid('reloj');cfg.actividad=recuperando?.actividad||[];
    if(recuperando)cfg.segs=recuperando.segs;
  }
  function finSeg(cfg,s,el,auto){
    if(cfg.tipo==='saco'&&!auto)return;
    if(s.tipo==='manual'&&!Timer.sq.confirmada)return;
    if(!cfg.tipo||['prep','rest','respira'].includes(s.tipo)||el<(s.dur?s.dur*.6:1))return;
    const fig=s.fig||Fig.clave(null,s.combo||s.etq);
    if(fig)cfg.actividad.push({fig,nombre:s.asalto?'Asalto':s.ej||s.combo||s.etq,bloques:1})
  }
  function seguir(){
    const p=activo();if(!p||Timer.sq)return;
    if(p.param?.r?.cierre&&Entrenador.hoy()?.dolor)return toast('Has registrado molestias. Deja el cardio en pausa.');
    if(p.sesion&&p.sesion!==S.activa?.id)return toast('La misión asociada ya no está abierta. Puedes descartar este reloj.');
    if(!Array.isArray(p.segs)||!p.segs[p.i])return toast('No hay un segmento recuperable.');
    recuperando=p;const d=p.param;
    try{
      if(p.sesion){UI.vista='sesion';render()}
      switch(p.tipo){
        case 'precal':Rincon.guiar(S.activa);break;
        case 'saco':timerSaco(S.activa);break;
        case 'abs':timerAbs(S.activa);break;
        case 'emom':timerEmom(S.activa);break;
        case 'cardio':timerCardio(d.r,d.lluvia,p.sesion);break;
        case 'dojo':timerDojo(d.def,d.modo,d.esLeccion);break;
        case 'desahogo':flujoDesahogo(d.enSesion,d);break;
      }
    }finally{recuperando=null}
  }
  function panel(){
    const p=activo(),c=S.kage.crono;
    if(c&&S.activa?.id===c.id&&Dock.modo!=='crono')return `<section class="card"><h3>Isométrico en pausa · ${fmt(c.segs)}</h3><div class="grid2"><button class="btn" data-act="drecrono">Reanudar</button><button class="btn ghost" data-act="dsincrono">Descartar reloj</button></div></section>`;
    if(!p||Timer.sq)return '';
    return `<section class="card"><div class="kicker">Reloj en pausa</div><h3>${esc(p.titulo)}</h3><p class="mut sm">Bloque ${p.i+1} de ${p.segs.length} · ${fmt(p.el)} transcurridos</p><div class="grid2"><button class="btn" data-act="dreanudar">Reanudar</button><button class="btn ghost" data-act="dolvidar">Descartar reloj</button></div></section>`
  }
  function ver(){
    if(Timer.sq){cerrarModal();ACT.vpantalla();return}
    cerrarModal();UI.vista='hoy';render();window.scrollTo(0,0);toast('Reanuda o descarta primero el temporizador pendiente.')
  }
  function crono(force=false){
    if(Dock.modo!=='crono'||!S.activa||(!force&&Date.now()-ultimo<3000))return;ultimo=Date.now();
    S.kage.crono={id:S.activa.id,...Dock.ref,segs:(Date.now()-Dock.ini)/1000};guardar()
  }
  function pausaSalida(){
    if(Timer.sq&&!Timer.sq.fin)foto(Timer.sq,true);crono(true)
  }
  window.addEventListener('pagehide',pausaSalida);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pausaSalida()});
  const fit=()=>{if(S.activa?.inmersivo&&$('#r9'))render();PruebaMovil.mini();Fig.despertar();Shinobi.reactivar();const t=$('#timer');t.classList.toggle('dmini');Movil.reloj();$('#dmin').textContent=t.classList.contains('dmini')?'Ampliar':'Reducir'};
  function guardas(){
    for(const key of ['r9cal','s8inicio','cfstart','saco-start','emom','abs-start','cardio-empezar','dojo-empezar','desahogo','desahogo-rapido','empezar','extra-empezar','terminar','descartar','crono','kplan','kseguir','kstart','dguiada','importar','borrar-todo','dvolver','plan-reset','actualizar','serie','dcambiar','dsustituir','saco-adj','kcancelar']){
      const fn=ACT[key];if(!fn)continue;
      ACT[key]=(...args)=>{
        if(Timer.sq||activo()||S.kage.temporizador&&!['kplan','kseguir','kstart','dguiada','kcancelar'].includes(key)||S.kage.crono&&Dock.modo!=='crono'&&S.kage.crono.id===S.activa?.id)return ver();
        if(Dock.modo==='crono')return toast('Detén antes el cronómetro de la serie.');
        return fn(...args)
      }
    }
  }
  const acciones={
    dmini:fit,dreanudar:seguir,dolvidar:()=>confirmar('¿Descartar solo este temporizador y su avance parcial?',()=>{if(activo()?.tipo==='saco'&&S.activa)delete S.activa.saco.hechos;delete S.kage.reloj;guardar();render()}),
    drecrono:()=>{const c=S.kage.crono;if(!c||c.id!==S.activa?.id)return;UI.vista='sesion';render();Dock.crono(c.e,c.s);Dock.ini=Date.now()-c.segs*1000;crono(true);Dock.tick()},
    dsincrono:()=>{delete S.kage.crono;guardar();render()}
  };
  return {acciones,foto,preparar,memoria,finSeg,panel,guardas,crono,seguir,pos:()=>recuperando}
})();
