'use strict';
const BUILD='103f554eb408';
const PREFIJO='rxnkage-3-'+encodeURIComponent(self.registration.scope)+':';
const CACHE=PREFIJO+BUILD, ARCHIVOS=[
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./estilos.css",
  "apple-touch-icon.png",
  "icon-192.png",
  "icon-512.png",
  "js/biomecanica.js",
  "js/figuras.js",
  "js/programa.js",
  "js/estado.js",
  "js/plan.js",
  "js/audio.js",
  "js/combos.js",
  "js/musica.js",
  "js/relojes.js",
  "js/sesiones.js",
  "js/cardio.js",
  "js/dojo.js",
  "js/rangos.js",
  "js/vistas.js",
  "js/copias.js",
  "js/eventos.js",
  "js/avance.js",
  "js/modelo.js",
  "js/kage.js",
  "js/guiadas.js",
  "js/movimiento.js",
  "js/atleta.js",
  "js/rendimiento.js",
  "js/semana.js",
  "js/entrenador.js",
  "js/continuidad.js",
  "js/evolucion.js",
  "js/informes.js",
  "js/dispositivo.js",
  "js/dojo3.js",
  "js/prueba-movil.js",
  "js/interfaz.js",
  "js/cierre.js",
  "js/coach9.js",
  "js/laboratorio.js",
  "js/ciclo.js",
  "js/reflejos.js",
  "js/movil.js",
  "js/integridad.js",
  "js/edicion.js",
  "js/arranque.js"
];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ARCHIVOS.map(p=>new Request(p,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys()){
    if(k===CACHE)continue;
    if(k.startsWith(PREFIJO))await caches.delete(k);
    else if(/^rxnkage-3-[a-f0-9]{12}$/.test(k)){
      const anterior=await caches.open(k);
      if(await anterior.match(self.registration.scope))await caches.delete(k)
    }
  }
  await self.clients.claim()
})()));
self.addEventListener('message',e=>{if(e.data==='SKIP_WAITING')e.waitUntil(self.skipWaiting())});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||!u.href.startsWith(self.registration.scope))return;
  const asset=ARCHIVOS.find(f=>new URL(f,self.registration.scope).pathname===u.pathname);
  if(!asset)return;
  e.respondWith(caches.open(CACHE).then(async c=>(await c.match(asset))||fetch(e.request)))
});
