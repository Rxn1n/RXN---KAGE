'use strict';
// Comparación de registros equivalentes. No modifica automáticamente el peso ni las marcas.
const Avance=(()=>{
  function tendencia(e){
    const lista=historialEj(e.ejId).filter(x=>!x.descarga).slice(-3);
    if(lista.length<3)return null;
    const valores=lista.map(s=>mejorSerie(s.series));
    if(!valores.every(x=>(x.kg||0)===(valores[0].kg||0)))return null;
    const v=valores.map(x=>x.valor);
    return {v,igual:v.every(x=>x===v[0]),baja:v[0]>v[1]&&v[1]>v[2]}
  }
  function resumen(e){
    const t=tendencia(e);if(!t)return '';
    const mensaje=t.igual?'Marca estable':t.baja?'Descenso en tres registros':'Últimas tres marcas';
    return `<div class="kline sm"><span>${mensaje}</span><b>${t.v.join(' → ')} ${e.medida==='s'?'s':'reps'}</b></div>`
  }
  function meta(e,j,u){
    const ant=u.series[j],min=e.rango[0],max=e.rango[1];
    if(!ant||!ant.valor)return min;
    const hoy=Entrenador.hoy();if(hoy&&(hoy.dolor||hoy.sueno==='poco'||hoy.energia==='suave'||hoy.fatiga==='alta'))return Math.min(ant.valor,min);
    if(S.activa?.descarga||u.descarga||tendencia(e)?.baja)return Math.min(max,ant.valor);
    const previa=historialEj(e.ejId).at(-2)?.series[j];
    if(previa&&previa.rir>=2&&ant.rir>=2&&ant.valor>=previa.valor&&(previa.kg||0)===(ant.kg||0))
      return Math.min(max,ant.valor+1);
    return Math.min(ant.valor,max);
  }
  function caminos(){
    const ss=S.sesiones,extra=S.extras;
    const caminos=[
      ['Dominio corporal',ss.filter(s=>s.fuerza.some(e=>e.medida==='s'&&e.series.some(x=>x.hecha))).length,'sesiones con isométricos'],
      ['Exploración',new Set(ss.filter(s=>s.tipo!=='extra').map(x=>x.diaId)).size,'misiones diferentes'],
      ['Dojo',new Set(extra.filter(s=>s.tipo==='dojo'&&s.completo).map(x=>x.leccionId)).size,'lecciones diferentes']
    ];
    const prestigio=Math.floor(Math.max(0,xpTotal()-70000)/10000);
    return `<section class="card"><h2>Caminos del shinobi</h2><p class="mut sm">Cada camino tiene tres niveles. Conservas tus avances al cambiar de rango.</p>
    ${caminos.map(([titulo,n,label])=>`<div class="kline"><span><b>${titulo}</b><small>${n} ${label}</small></span><div class="knodos">${[1,3,6].map(meta=>`<i class="${n>=meta?'abierto':''}" aria-label="${meta} ${label}">${n>=meta?'✓':meta}</i>`).join('')}</div></div>`).join('')}
    ${siguienteRango()?'':`<div class="kline">Prestigio Kage <b>${prestigio}</b></div><small>Un nivel por cada 10.000 XP después de 70.000.</small>`}
    </section>`
  }
  function mes(inicio,lista){
    const filas=lista.filter(x=>x.fuerza),sets=filas.flatMap(s=>s.fuerza).flatMap(e=>e.series).filter(x=>x.hecha).length;
    const ids=new Set(filas.map(s=>s.id));
    const t=lista.reduce((a,s)=>a+(s.fuerza?statsSesion(s).dur:ids.has(s.sesionId)?0:1000*(s.segundos||0)),0);
    const libre=S.kage.descansos.filter(x=>x.startsWith(inicio)).length;
    return `<div class="kline sm"><span>${sets} series</span><span>${fmtDur(t)} en sesiones</span><span>${libre} descansos</span></div>`
  }
  return {resumen,meta,caminos,mes}
})();
