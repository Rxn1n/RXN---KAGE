'use strict';
/* =========================================================
   14. ARRANQUE + modo sin conexión (service worker)
   ========================================================= */
Kage.iniciar(); cargar(); DojoV3.preparar(); Dock.init(); Voz.init(); render(); Musica.cargarLista(); Grab.cargar();
if (S.activa) { Wake.on(); Kage.recuperarDescanso();if(S.activa?.inmersivo&&Dock.modo&&UI.vista==="sesion")render(); }
try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) { }
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').then(reg => {
    const avisar=Edicion.disponible;
    if (reg.waiting && navigator.serviceWorker.controller) avisar(reg.waiting);
    reg.addEventListener('updatefound', () => { const w = reg.installing; w && w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) avisar(w); }); });
  }).catch(() => { Kage.sinCache=true;Edicion.montar(); });
  let controlada=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{
    if(controlada)Edicion.cambio();
    else {controlada=true;Edicion.montar()}
  });
}
