'use strict';
// Un solo bloque de cardio puede alternar dos gestos. La misión conserva su propio registro.
const Cierre=(()=>{
  const modos={boxeo:'Boxeo en sombra',cuerda:'Saltar la cuerda',mixto:'Boxeo + cuerda'};
  const minutos=[4,6,8],tiempos=[20,30];
  const elegir=(o={})=>({modo:Object.hasOwn(modos,o?.modo)?o.modo:'mixto',min:minutos.includes(o?.min)?o.min:6,activo:tiempos.includes(o?.activo)?o.activo:30});
  const registros=s=>S.extras.filter(x=>x.tipo==='cardio'&&x.sesionId===s.id);
  const realizado=s=>registros(s).some(x=>x.rutinaId==='cierre-cuerda'&&x.completo);
  const pausa=()=>{const h=Entrenador.hoy();return h?.dolor||h?.fatiga==='alta'||h?.energia==='suave'||h?.sueno==='poco'||S.kage.descansos.includes(isoLocal())};
  function crear(op){
    const {modo,min,activo}=elegir(op);
    const sombra={nombre:'Boxeo en sombra',fig:'sombra:1-2',met:'moderada'};
    const cuerda=op.sinSalto?{nombre:'Pasos sin salto',fig:'paso_lateral',met:'moderada'}:{nombre:'Saltos con cuerda',fig:'saltar_cuerda',met:'aerobic_alto'};
    const ejercicios=modo==='mixto'?[sombra,cuerda]:[modo==='boxeo'?sombra:cuerda];
    return {id:'cierre-'+modo,cierre:modo,sinSalto:!!op.sinSalto,nombre:op.sinSalto?'Pasos sin salto':modos[modo],emoji:modo==='cuerda'?'🪢':'🥊',
      formato:'intervalos',rondas:min/ejercicios.length,trabajo_s:activo,descanso_s:60-activo,ejercicios}
  }
  function filas(s,lista=registros(s)){
    return lista.map(x=>`<div class="kline"><span><b>${esc(x.nombre)}</b><small>${x.completo?'Completo':'Parcial'} · ${fmt(x.activo||0)} en movimiento</small>${desglose(x)}</span><b>${fmt(x.segundos)}</b></div>`).join('')
  }
  function desglose(x){
    if(x.rutinaId!=='cierre-mixto'||!Number.isFinite(x.cuerdaS))return '';
    return `<small>Sombra ${fmt(Math.max(0,x.activo-x.cuerdaS))} · Cuerda ${fmt(x.cuerdaS)}</small>`
  }
  const acceso=(txt='Boxeo y cuerda')=>`<button class="btn ghost full cf-link" data-act="cfver">${txt} →</button>`;
function panel(s){
    const suave=s.material?.cuerda===false;
    const saltos=registros(s).filter(x=>x.rutinaId==='cierre-cuerda');
    return `<section class="card cf-panel"><div class="kicker">Cardio · 2 de 2</div>
      <h2>${suave?'Pasos sin salto':'Salto de cuerda'}</h2>
      ${s.saco.asaltosHechos?`<div class="kline"><span>Boxeo · ${s.saco.asaltosHechos} asaltos</span><b>${fmt(s.saco.asaltosHechos*s.saco.asaltoS)}</b></div>`:''}
      ${filas(s,saltos)}
      ${saltos.some(x=>x.completo)?'<p class="mut sm">Bloque completado. Continúa cuando estés listo.</p>':
        pausa()?'<p class="mut sm">Por tu registro de hoy, omite los saltos y descansa.</p>':
        `<div class="row cf-intro">${Fig.svg(suave?'paso_lateral':'saltar_cuerda','mini')}<span><b>${suave?'Sin material':'Cuerda real'}</b><small>${s.casa?s.cuerdaMin+' min con pausas':'4, 6 u 8 minutos con pausas'}</small></span></div>
          <p class="mut sm">Recupera el aliento. Si estás cansado o te cuesta aterrizar con control, puedes omitir este paso.</p>
          <button class="btn full" data-act="cfver" data-k="cuerda">${saltos.length?'Preparar otro bloque':suave?'Preparar pasos':'Preparar cuerda'}</button>`}
      </section>`
  }
  function resumen(s){
    const lista=filas(s),n=s.saco.asaltosHechos;
    if(!lista&&!n)return '';
    return `<section class="card"><h3>Cardio de la misión</h3>
      ${n?`<div class="kline"><span>Boxeo · ${n} asaltos<small>${s.saco.modo==='sombra'?'Sombra':'Saco'} · tiempo activo</small></span><b>${fmt(n*s.saco.asaltoS)}</b></div>`:''}
      ${lista}</section>`
  }
  function siguiente(cfg,completo){
    const s=S.activa;
    if(!completo||!s||cfg?.sesion!==s.id||s.paso==='resumen')return null;
    if(cfg.tipo==='saco'&&s.paso==='saco'&&s.saco.terminado)return ['cuerda',s.material?.cuerda===false?'Pasos':'Cuerda'];
    if(cfg.tipo==='cardio'&&s.paso==='cuerda'&&cfg.param?.r?.cierre==='cuerda'&&realizado(s))
      return s.abs?['abs','Abdominales']:['resumen','Resumen'];
    if(cfg.tipo==='abs'&&s.paso==='abs'&&pasoHecho(s,'abs'))return ['resumen','Resumen'];
    return null
  }
  function botones(cfg,completo){
    const sig=siguiente(cfg,completo);
    return sig?`<button class="hecho" data-act="cfpaso">Ir a ${sig[1]}</button><button class="btn ghost" data-act="tm-salir">Revisar</button>`:'<button class="hecho" data-act="tm-salir">Continuar</button>'
  }

  function trasGuiada(){
    const ultima=S.extras.at(-1);
    if(S.activa||Timer.sq||S.kage.temporizador||S.kage.reloj||pausa()||ultima?.fecha!==isoLocal()||ultima.foco!=='atBase'||!ultima.completo||ultima.revision==='dificil'||S.extras.some(x=>x.tipo==='cardio'&&x.fecha===isoLocal()))return '';
    return acceso('Cardio opcional · Boxeo y cuerda')
  }
  let op;
  function ver(){
    const {modo,min,activo}=op;const solo=S.activa?.paso==='cuerda';
    const chips=(key,valores,txt)=>`<div class="cf-chips">${valores.map(k=>`<button type="button" aria-pressed="${op[key]===k}" class="sel-chip ${op[key]===k?'on':''}" data-act="cfop" data-k="${key}" data-v="${k}">${txt(k)}</button>`).join('')}</div>`;
    const suave=solo&&S.activa.material?.cuerda===false,mixto=modo==='mixto',conCuerda=!suave&&modo!=='boxeo';
    const gesto=suave?'Pasos':modo==='boxeo'?'Sombra':'Cuerda';
    modal(`<div class="row sb"><span class="kicker">Cardio por intervalos</span><button class="btn sm ghost" data-act="cerrar-modal">Cerrar</button></div>
      <h2>${suave?'Pasos sin salto':modos[modo]}</h2>${solo?'':chips('modo',Object.keys(modos),k=>({mixto:'Mixto',boxeo:'Boxeo',cuerda:'Cuerda'})[k])}
      <div class="cf-plan"><div class="row sb"><b>${mixto?min/2:min} ${mixto?'vueltas':'intervalos'}</b><span class="mut sm">${fmt(min*activo)} activos</span></div>
      <div class="cf-banda" aria-hidden="true">${Array.from({length:min},(_,i)=>`<i class="${modo==='cuerda'||mixto&&i%2?'cf-salto':''}" style="--cf:${activo/60*100}%"></i>`).join('')}</div>
      <div class="sm">${mixto?'Sombra → pausa → cuerda → pausa':gesto+' → pausa'} · Repite</div></div>
      <b class="sm">Duración con pausas</b>${chips('min',solo&&S.activa.casa?minutos.filter(m=>m<=S.activa.cuerdaMin):minutos,k=>k+' min')}
      <b class="sm">Trabajo y pausa</b>${chips('activo',solo&&S.activa.casa&&S.activa.descarga?[20]:tiempos,k=>k+' s / '+(60-k)+' s')}
      <p class="sm">${conCuerda?'Usa una cuerda real, despeja el suelo y el espacio sobre tu cabeza. Haz saltos bajos y suaves. ':''}${mixto?'Deja la cuerda a un lado durante la pausa antes de cada bloque de sombra. ':''}${modo!=='cuerda'?'Haz sombra sin contacto ni pesas. ':''}Si pierdes el control o sientes molestias, para.</p>
      ${pausa()?'<p class="mut">Hoy toca recuperar. Puedes cerrar este bloque.</p>':`<button class="btn full" data-act="cfstart">Empezar · ${min} min</button><p class="mut xs c">${S.ajustes.preparacion} s de preparación adicional. ${S.activa?'Se vincula a tu misión.':'Calienta antes de empezar.'}</p>`}`)
  }
  const acciones={
    cfpaso:()=>{
      if(!Timer.sq?.fin)return;
      const sig=siguiente(Timer.cfg,true);if(!sig)return;
      ACT['tm-salir']();UI.vista='sesion';ACT.paso({p:sig[0]})
    },
    cfver:d=>{op=elegir(S.kage.cardioFinal);if(S.activa?.paso==='cuerda'){op.modo='cuerda';if(S.activa.casa){op.min=S.activa.cuerdaMin;op.activo=20}}else if(Object.hasOwn(modos,d?.k))op.modo=d.k;ver()},
    cfop:d=>{if(!op||S.activa?.paso==='cuerda'&&d.k==='modo'||!['min','modo','activo'].includes(d.k))return;op=elegir({...op,[d.k]:d.k==='modo'?d.v:Number(d.v)});ver()},
    cfstart:()=>{
      if(!op||Timer.sq||S.kage.reloj||S.kage.temporizador)return;
      if(pausa())return toast('Hoy conviene descansar.');
      const rutina=crear({...op,sinSalto:S.activa?.paso==='cuerda'&&S.activa.material?.cuerda===false});S.kage.cardioFinal={...op};op=null;
      cerrarModal();Dock.cerrar();Sonido.init();timerCardio(rutina,false,S.activa?.id||null)
    }
  };
  return {acciones,botones,crear,registros,realizado,filas,desglose,panel,resumen,acceso,trasGuiada}
})();
