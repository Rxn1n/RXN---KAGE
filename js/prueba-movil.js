'use strict';
// El ensayo comparte el reloj de la app. Su estado temporal se guarda aparte.
const PruebaMovil=(()=>{
  const key='rxnkage.ensayo.v1';
  const tramos=[
    {etq:'Gira la pantalla',tipo:'prep',dur:6,info:'Comprueba que ves todos los controles.'},
    {etq:'Pausa y continúa',tipo:'work',dur:10,fig:'sentadilla',info:'Es una demostración. No hace falta entrenar.'},
    {etq:'Prueba completada',tipo:'rest',dur:4,info:'Vuelve a Ajustes para ver el resultado.'}
  ];
  let estado=null,resultado=null,ultimo=-1,mensaje='',cancelarSalida=null;
  const medidas=()=>({w:Math.round(window.innerWidth||document.documentElement.clientWidth||0),h:Math.round(window.innerHeight||0)});
  const pantalla=()=>{const {w,h}=medidas();return w&&h?w+' × '+h+' · '+(w>h?'horizontal':'vertical'):'Sin datos'};
  function orientacion(){
    const {w,h}=medidas();if(!estado||!w||!h)return;
    estado[w>h?'horizontal':'vertical']=true;
    const t=$('#timer');
    if(t.clientWidth&&t.scrollWidth>t.clientWidth+2)estado.desborde=true
  }
  function leer(){
    try{
      const p=JSON.parse(localStorage.getItem(key)||'null');
      if(p&&Number.isInteger(p.i)&&tramos[p.i]&&Number.isFinite(p.el)&&p.el>=0&&p.el<=tramos[p.i].dur&&Date.now()-p.ts<86400000&&Date.now()>=p.ts)return p;
      if(p)localStorage.removeItem(key)
    }catch{}
    return null
  }
  function quitar(){try{localStorage.removeItem(key)}catch{}}
  function foto(sq,ahora=false){
    if(!estado||!sq||sq.fin||!Timer.cfg?.ensayo)return;
    const t=Date.now();if(!ahora&&t-ultimo<1000)return;
    ultimo=t;orientacion();
    Object.assign(estado,{i:sq.i,el:Math.min(sq.seg.dur,Math.max(0,sq.el())),ts:t});
    try{localStorage.setItem(key,JSON.stringify(estado))}catch{estado.error=true}
  }
  function disponible(){
    return !(Timer.sq||S.activa||Dock.modo||S.kage.temporizador||S.kage.reloj||S.kage.crono)
  }
  function iniciar(retomar=false){
    if(!disponible())return toast('Termina o recupera la sesión pendiente antes de probar el reloj.');
    const p=retomar?leer():null;
    if(retomar&&!p){render();return toast('No se encontró el punto de reanudación.')}
    estado=p?{...p,recuperado:true}:{};resultado=null;ultimo=-1;
    cerrarModal();Timer.abrir({ensayo:true,pos:p,titulo:'Ensayo · 20 s',segs:tramos,finTxt:'Sin cambios en tu historial.',hooks:{
      seg:(_,sq)=>foto(sq,true),tick:(_,t,r,sq)=>foto(sq),
      finSeg:(s,t,auto)=>{if(!auto)estado.omitido=true},
      fin:completo=>{
        orientacion();resultado={...estado,completo:completo&&!estado.omitido};estado=null;quitar();
        Timer.cfg.finTxt=(resultado.completo?'Ensayo completo':'Ensayo parcial')+' · Sin cambios en tus XP.'
      }
    },alSalir:()=>{UI.vista='ajustes';window.scrollTo(0,0)}})
  }
  function informe(){
    const r=resultado;if(!r)return '';
    return `<div class="qa-resultado" role="status"><b>${r.completo?'Ensayo completo':'Ensayo parcial'}</b>
      ${[['Ambas orientaciones',r.vertical&&r.horizontal],['Pausa y continuación',r.continuo],['Recuperación tras recarga',r.recuperado],['Reloj reducido',r.mini]].map(([label,ok])=>`<div><span>${label}</span><strong>${ok?'Detectado':'Pendiente'}</strong></div>`).join('')}
      ${r.desborde?'<p>El reloj superó el ancho de la pantalla.</p>':''}${r.error?'<p>No fue posible guardar el ensayo localmente.</p>':''}</div>`
  }
  function panel(){
    const p=leer(),ocupado=!disponible();
    return `<section class="card qa-movil"><div class="kicker">Comprobación local</div>
    <h2>Prueba del dispositivo</h2><p class="sm mut">Reloj de 20 segundos sin registrar una sesión ni sumar XP. Gira el teléfono, pulsa Pausa y luego Seguir. También puedes reducirlo.</p>
    <p class="sm" id="qaPantalla">${pantalla()}</p>
    ${informe()}
    ${ocupado?'<p class="sm mut">Disponible cuando termines la sesión en curso.</p>':p?`<p class="sm">Ensayo en pausa · Bloque ${p.i+1} de 3 · ${fmt(p.el)} transcurridos</p><div class="grid2"><button class="btn" data-act="qaSeguir">Reanudar</button><button class="btn ghost" data-act="qaQuitar">Descartar</button></div>`:'<button class="btn full" data-act="qaInicio">Probar reloj · 20 s</button>'}
    <p class="sm mut">Para probar la recuperación, pausa el ensayo y recarga la app. Vuelve a Ajustes y pulsa Reanudar. El punto de prueba caduca en 24 horas.</p>
    <button class="btn full ghost sm" data-act="qaVerificar">Comprobar almacenamiento y funciones</button>
    <div id="qaDatos" aria-live="polite">${mensaje}</div></section>`
  }
  function escritura(){
    const k=key+'.'+Math.random();
    try{localStorage.setItem(k,'prueba');return localStorage.getItem(k)==='prueba'}catch{return false}
    finally{try{localStorage.removeItem(k)}catch{}}
  }
  async function cache(){
    if(location.protocol==='file:')return 'Archivo local';
    if(!navigator.serviceWorker?.controller||!window.caches)return 'Sin confirmar';
    try{
      const scope=navigator.serviceWorker.controller.scriptURL;
      const archivos=['./','index.html','estilos.css','manifest.webmanifest','apple-touch-icon.png','icon-192.png','icon-512.png',...Array.from(document.querySelectorAll('script[src]'),s=>s.src)];
      if(archivos.length===7)return 'HTML autónomo';
      const nombre=Edicion.nombreCache(scope);
      if(!(await window.caches.keys()).includes(nombre))return 'Sin caché de esta versión';
      const c=await window.caches.open(nombre);
      const items=new Set((await c.keys()).map(r=>r.url));
      if(archivos.every(f=>items.has(new URL(f,scope).href)))return 'Recursos presentes';
      return 'Recursos incompletos'
    }catch{return 'Sin confirmar'}
  }
  async function verificar(){
    const el=$('#qaDatos');el.textContent='Comprobando…';
    const local=escritura(),datos=await cache();
    const indicador=x=>x?'Disponible':'No detectado';
    const filas=[['Escritura local',local?'Verificada':'No disponible'],['Historial',Kage.bloqueado?'Error de lectura':'Sin error de lectura'],['Caché de la app',datos],['Lienzo gráfico',indicador(document.createElement('canvas').getContext('2d'))],['Síntesis de voz',indicador(window.speechSynthesis)],['Órdenes de voz',indicador(window.SpeechRecognition||window.webkitSpeechRecognition)],['Movimiento',indicador(window.isSecureContext&&window.DeviceMotionEvent)],['Avisos',indicador(window.isSecureContext&&window.Notification)]];
    mensaje=`<div class="qa-resultado">${filas.map(([a,b])=>`<div><span>${a}</span><strong>${b}</strong></div>`).join('')}</div><p class="sm mut">Solo se comprueba la disponibilidad. No se solicitan permisos. Prueba el modo avión para confirmar el inicio sin conexión.</p>`;
    el.innerHTML=mensaje
  }
  function pausa(){
    Interfaz.pausa();Wake.revisar();Fig.despertar();Shinobi.reactivar();
    const sq=Timer.sq;if(!sq||sq.fin)return;
    if(estado){if(sq.pausado)estado.pausa=true;else if(estado.pausa)estado.continuo=true;foto(sq,true)}
    else if(Timer.cfg.tipo)Continuidad.foto(sq,true);
    else if(S.kage.temporizador)sq.guardarTiempo?.()
  }
  function alSalir(){
    const sq=Timer.sq;
    if(sq&&!sq.fin){
      if(!sq.pausado&&(Timer.cfg.ensayo||!S.kage.segundoPlano))ACT['tm-pausa']();
      else if(estado)foto(sq,true)
    }
    if(Dock.modo==='crono'&&!S.kage.segundoPlano){
      Continuidad.crono(true);Ticker.del(Dock.f);Dock.modo=null;$('#barDock').classList.add('hidden');if(UI.vista==='sesion')render()
    }
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)alSalir()});
  window.addEventListener('pagehide',alSalir);
  window.addEventListener('resize',()=>{const e=$('#qaPantalla');if(e)e.textContent=pantalla();if(estado)foto(Timer.sq,true)});
  const acciones={qaInicio:()=>iniciar(),qaSeguir:()=>iniciar(true),qaQuitar:()=>{quitar();render()},qaVerificar:verificar};
  function cierre(sq){
    const antes=sq.pausado;sq.pausar();$('#tmPausa').textContent='Seguir ▶';pausa();
    confirmar(sq===Timer.sq&&Timer.cfg.ensayo?'¿Terminar el ensayo?':'¿Terminar el temporizador ahora?',()=>{sq.terminar(false);Timer.salir()},{ok:'Terminar'});
    cancelarSalida=()=>{if(sq===Timer.sq&&!sq.fin&&!antes&&!document.hidden){sq.reanudar();$('#tmPausa').textContent='Pausa';pausa()}}
  }
  function alCerrar(aceptado=false){
    const fn=cancelarSalida;cancelarSalida=null;if(!aceptado&&fn)fn()
  }
  return {panel,acciones,leer,escritura,cache,pausa,alSalir,cierre,alCerrar,mini(){if(estado){estado.mini=true;foto(Timer.sq,true)}},quitar,resultado:()=>resultado}
})();
