'use strict';
// El identificador de compilación lo actualiza preparar.cjs.
const KAGE_BUILD='80be2c939e99';
const Edicion=(()=>{
  let activada=false,solicitada=false,recargando=false,enEspera=null;
  const local=()=>location.protocol==='file:';
  const independiente=()=>window.matchMedia('(display-mode: standalone)').matches||!!navigator.standalone;
  const ocupado=()=>!!(S.activa||Timer.sq||Dock.modo||S.kage.temporizador||S.kage.reloj||S.kage.crono||document.body.classList.contains('rf-activo'));
  const nombreCache=url=>'rxnkage-3-'+encodeURIComponent(new URL('./',url).href)+':'+KAGE_BUILD;
  function aviso(){
    if(!activada&&!UI.updateListo)return '';
    const pausa=ocupado();
    const texto=pausa?'Nueva versión disponible. Termina tu sesión para actualizar.':activada?'La nueva versión ya está lista.':'Actualización disponible';
    return `<div class="banner rc-aviso" role="status"><span>${texto}</span>${pausa?'':`<button class="btn sm" data-act="actualizar" ${solicitada?'disabled':''}>${solicitada?'Instalando…':activada?'Recargar':'Actualizar'}</button>`}</div>`
  }
  function refrescar(){
    document.querySelectorAll('[data-rc-aviso]').forEach(el=>el.innerHTML=aviso())
  }
  function disponible(w){
    if(!w||activada)return;
    UI.updateListo=w;refrescar()
  }
  function actualizar(){
    if(solicitada||recargando||(!activada&&!UI.updateListo))return;
    if(ocupado())return toast('Termina la sesión antes de actualizar.');
    if(Kage.bloqueado||!guardar())return;
    if(activada){recargando=true;location.reload();return}
    solicitada=true;refrescar();
    try{
      UI.updateListo.postMessage('SKIP_WAITING');
      enEspera=setTimeout(()=>{
        if(!solicitada||recargando)return;
        solicitada=false;refrescar();toast('La instalación sigue pendiente. Inténtalo de nuevo.')
      },15000)
    }catch{solicitada=false;refrescar();toast('No se pudo activar la actualización.')}
  }
  function cambio(){
    if(recargando)return;
    clearTimeout(enEspera);
    const propia=solicitada;solicitada=false;activada=true;UI.updateListo=null;
    if(propia&&!ocupado()&&!Kage.bloqueado&&guardar()){recargando=true;location.reload();return}
    refrescar();montar()
  }
  function panel(){
    const modo=local()?'Archivo local':independiente()?'App instalada':'Navegador';
    const detalle=local()?'El historial se guarda en este navegador. Exporta una copia antes de mover o cambiar el archivo.':'Conserva una copia antes de cambiar de dispositivo o borrar los datos del navegador.';
    return `<section class="card rc-panel" aria-labelledby="rc-titulo">
      <div class="rc-cab"><h3 id="rc-titulo">RXN KAGE <span>${APP_VERSION}</span></h3><b>Estable</b></div>
      <div class="rc-info"><span>${modo}</span><span id="koffline" role="status">${local()?'HTML autónomo':'Comprobando…'}</span></div>
      <div data-rc-aviso>${aviso()}</div>
      <div class="rc-datos">${Kage.bloqueado?'Historial sin leer':`<div><strong>${S.sesiones.length}</strong> Misiones</div><div><strong>${S.extras.length}</strong> Actividades</div>`}</div>
      <p class="mut sm">${detalle}</p>
      <button class="btn full ghost" data-act="${Kage.bloqueado?'krescate':'exportar'}">${Kage.bloqueado?'Rescatar datos originales':'Exportar copia JSON'}</button>
    </section>`
  }
  async function montar(){
    const el=$('#koffline');if(!el||local())return;
    const mensaje=activada?'Recarga pendiente':Kage.sinCache?'Sin caché confirmada':await PruebaMovil.cache();
    if(el.isConnected)el.textContent=activada?'Recarga pendiente':mensaje
  }
  return {aviso,panel,disponible,actualizar,cambio,montar,nombreCache}
})();
