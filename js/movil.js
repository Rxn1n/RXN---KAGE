'use strict';
// Los perfiles afectan solo a la presentación. El cronometraje usa la hora real.
const Movil=(()=>{
  const perfiles={auto:'Equilibrado',fluido:'Fluido',ahorro:'Ahorro'};
  const reducir=matchMedia('(prefers-reduced-motion: reduce)');
  const perfil=()=>S?.kage?.ahorro?'ahorro':S?.kage?.fluido?'fluido':'auto';
  const quieto=()=>perfil()==='ahorro'||S?.ajustes?.animaciones===false||reducir.matches;
  const movil=()=>window.innerWidth<=760||navigator.maxTouchPoints>0;
  function densidad(w,h){
    const p=perfil(),r=window.devicePixelRatio||1.5;
    const limite=p==='ahorro'?1.25:p==='fluido'||!movil()?2:1.5;
    return Math.min(r,limite,Math.sqrt((p==='fluido'?1600000:950000)/Math.max(1,w*h)))
  }
  function panel(){
    const p=perfil();
    const mensaje=p==='ahorro'?'Posturas fijas y menos efectos. El control manual del visor sigue disponible.':
      p==='fluido'?'Mayor resolución y movimiento continuo mientras el avatar esté visible.':
      'La portada queda en reposo tras cuatro segundos. Las demostraciones se mantienen activas con resolución adaptada a la pantalla.';
    return `<div class="m14"><div class="row sb"><b>Perfil visual</b><span class="kicker">${quieto()?'Estático':'Animado'}</span></div>
      <div class="lab-op">${Object.entries(perfiles).map(([k,t])=>`<button data-act="m14modo" data-k="${k}" aria-pressed="${k===p}">${t}</button>`).join('')}</div>
      <p class="mut sm">${p!=='ahorro'&&quieto()?'Las animaciones están desactivadas en la app o el sistema. Puedes recorrer las posturas a mano.':mensaje}</p></div>`
  }
  function elegir(k){
    if(!Object.hasOwn(perfiles,k))return;
    const previo=S.kage;S.kage={...previo,ahorro:k==='ahorro',fluido:k==='fluido'};
    if(!guardar()){S.kage=previo;return}
    render()
  }
  // Un solo aviso para la próxima frontera de segundo, únicamente con reloj visible.
  let aviso=null;
  function detener(){clearTimeout(aviso);aviso=null}
  function reloj(){
    detener();
    if(!S.activa||document.hidden||document.querySelector('#modal:not(.hidden)')?.id==='modal'||
       document.querySelector('#timer:not(.hidden):not(.dmini)')?.id==='timer')return;
    const etiquetas=document.querySelectorAll('[data-reloj]');if(!etiquetas.length)return;
    const ms=Math.max(0,Date.now()-S.activa.inicio);if(!Number.isFinite(ms))return;
    const txt=fmt(Math.floor(ms/1000));
    etiquetas.forEach(el=>{if(el.textContent!==txt)el.textContent=txt});
    aviso=setTimeout(reloj,1005-ms%1000)
  }
  function visibilidad(){if(document.hidden)detener();else reloj()}
  document.addEventListener('visibilitychange',visibilidad);
  window.addEventListener('pagehide',detener);
  window.addEventListener('pageshow',visibilidad);
  reducir.addEventListener?.('change',()=>{
    if(!S)return;
    Fig.despertar();Shinobi.reactivar();
    if(UI.vista==='ajustes'){const el=$('.m14');if(el)el.outerHTML=panel()}
  });
  return {perfil,quieto,densidad,panel,reloj,detener,acciones:{m14modo:d=>elegir(d.k)}}
})();
