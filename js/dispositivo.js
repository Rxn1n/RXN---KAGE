'use strict';
const Dispositivo=(()=>{
  const prefijo='rxnkage.historial.v3.',clave='rxnkage.recordatorio';
  let copiaDia=null;
  let errorCopia=false,contando=false,expira=0,intervalo=0;
  function falta(){return typeof Notification==='undefined'||!window.isSecureContext}
  function copias(){
    try{return [0,1,2].map(i=>JSON.parse(localStorage.getItem(prefijo+i)||'null')).filter(x=>x?.app==='rxn-kage').sort((a,b)=>b.exportado.localeCompare(a.exportado))}catch{return []}
  }
  function respaldo(ahora=false){
    if(Kage.bloqueado||S.kage.sinCopias||(!S.sesiones.length&&!S.extras.length&&!S.tests.length&&!S.pesos.length&&!S.kage.marcas?.length&&!S.kage.reflejos?.length))return;
    try{
      const dia=isoLocal();if(!ahora&&dia===copiaDia)return;
      const k=prefijo+(Math.floor(Date.parse(isoLocal())/86400000)%3),anterior=localStorage.getItem(k);
      if(!ahora&&anterior&&JSON.parse(anterior).dia===dia){copiaDia=dia;return}
      const datos=Kage.copia();Integridad.desvincular(datos,datos.activa?.id);datos.activa=null;
      localStorage.setItem(k,JSON.stringify({app:'rxn-kage',version:APP_VERSION,dia:isoLocal(),exportado:new Date().toISOString(),datos}));copiaDia=dia;errorCopia=false;return true
    }catch{errorCopia=true;return false}
  }
  function limpiar(){copiaDia=null;try{for(let i=0;i<3;i++)localStorage.removeItem(prefijo+i);localStorage.removeItem(clave)}catch{}}
  async function notificar(t){
    if(!falta()&&Notification.permission==='granted'){
      try{
        const reg=await navigator.serviceWorker?.getRegistration();
        if(reg){await reg.showNotification('RXN KAGE',{body:t,tag:'rxn-hoy',icon:'icon-192.png'});return}
        new Notification('RXN KAGE',{body:t,tag:'rxn-hoy'});return
      }catch{}
    }
    toast(t,6000)
  }
  function recordar(){
    if(!S?.kage?.hora)return;
    try{const h=new Date(),k=isoLocal();if(pad(h.getHours())+':'+pad(h.getMinutes())<S.kage.hora||localStorage.getItem(clave)===k)return;
      localStorage.setItem(clave,k);if(S.kage.descansos.includes(k)||[...S.sesiones,...S.extras].some(x=>x.fecha===k))return;
      notificar('Revisa tu plan de hoy y elige si quieres entrenar o descansar.')
    }catch{}
  }
  async function programar(){
    const h=$('#dhora').value;if(!h)return toast('Elige una hora');
    if(!falta()&&Notification.permission==='default')try{await Notification.requestPermission()}catch{}
    S.kage.hora=h;guardar();render();toast(!falta()&&Notification.permission==='granted'?'Aviso local activado':'Aviso dentro de la app activado')
  }
  function parar(){
    if(contando){window.removeEventListener('devicemotion',mov);contando=false}clearTimeout(expira);
    const e=$('#dmedidor');if(e)e.textContent='Sensor detenido.'
  }
  let muestreo=-Infinity;
  function mov(e){
    const p=e.acceleration||e.accelerationIncludingGravity;if(!p||p.x==null)return;
    const ahora=performance.now();if(ahora-muestreo<100)return;muestreo=ahora;
    const m=Math.hypot(p.x,p.y,p.z),dom=$('#dmedidor');if(!dom)return parar();
    dom.textContent='Movimiento · '+m.toFixed(1).replace('.',',')+' m/s²'+(p===e.acceleration?'':' con gravedad');
    dom.style.setProperty('--nivel',Math.min(100,m*4)+'%')
  }
  async function sensor(){
    if(contando){parar();return}
    if(!window.DeviceMotionEvent||!window.isSecureContext)return toast('Se necesita un sensor compatible y una conexión segura.');
    try{
      if(typeof DeviceMotionEvent.requestPermission==='function'&&await DeviceMotionEvent.requestPermission()!=='granted')return toast('Sin permiso de movimiento.');
      contando=true;window.addEventListener('devicemotion',mov);$('#dmedidor').textContent='Esperando lecturas…';
      expira=setTimeout(parar,20000)
    }catch{parar();toast('No fue posible iniciar el sensor.')}
  }
  function programarAviso(){
    clearTimeout(intervalo);intervalo=0;
    const hora=S?.kage?.hora;
    if(typeof hora!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(hora))return;
    const [h,m]=hora.split(':').map(Number),ahora=new Date(),proxima=new Date(ahora);
    proxima.setHours(h,m,0,0);
    if(proxima<=ahora){recordar();proxima.setDate(proxima.getDate()+1)}
    intervalo=setTimeout(programarAviso,Math.max(500,proxima.getTime()-Date.now()+100))
  }
  function montar(){
    document.body.classList.toggle('fluido14',Movil.perfil()==='fluido');
    document.body.classList.toggle('zurda14',!!S.kage.izquierda);
    document.body.classList.toggle('guantes',!!S.kage.guantes);
    document.body.classList.toggle('ahorro',!!S.kage.ahorro);
    if(UI.vista!=='ajustes')parar();
    programarAviso()
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)parar();else programarAviso()});
  function panel(){
    const fotos=copias();
    return `<section class="card"><h3>Uso en el teléfono</h3>${Movil.panel()}
    ${[['guantes','Botones grandes'],['izquierda','Controles para la mano izquierda'],['segundoPlano','Reloj en segundo plano']].map(([k,t])=>`<div class="kline"><b>${t}</b><button class="btn ghost sm" data-act="dinterruptor" data-k="${k}" aria-pressed="${!!S.kage[k]}">${S.kage[k]?'Activo':'Inactivo'}</button></div>`).join('')}
    <p class="mut sm">Por defecto, al ocultar la app se pausan los intervalos de entrenamiento y el cronómetro de fuerza. Si activas el segundo plano, el tiempo transcurrido puede contar aunque cambies de aplicación. Los descansos mantienen su hora de fin.</p>
    <details><summary>Recordatorio local${S.kage.hora?' · '+esc(S.kage.hora):''}</summary>
    <p class="mut sm">Se revisa con la aplicación abierta o al volver a ella. Si el navegador no admite notificaciones, verás el aviso en pantalla.</p>
    <input id="dhora" aria-label="Hora del recordatorio" class="inp" type="time" value="${esc(S.kage.hora||'17:00')}"><div class="grid2" style="margin-top:8px"><button class="btn sm" data-act="drecordar">Activar</button><button class="btn sm ghost" data-act="dnoaviso">Desactivar</button></div></details>
    <details><summary>Sensor de movimiento</summary><p class="mut sm">Prueba de acelerómetro durante 20 segundos. Las lecturas solo aparecen aquí y no se guardan.</p><div id="dmedidor">Sin lectura</div><button class="btn ghost full" data-act="dsensor">Iniciar o detener</button></details></section>
    <section class="card"><h3>Copias automáticas locales</h3><p class="mut sm">Se rotan tres espacios en este navegador. Se copia el historial al primer guardado del día con datos. Si borras el almacenamiento, también se borran las copias. Exporta JSON para conservarlas fuera.</p>
    ${errorCopia?'<p role="alert">No cabe otra copia. Exporta tu historial.</p>':''}
    <div class="grid2"><button class="btn sm ghost" data-act="dinterruptor" data-k="sinCopias">${S.kage.sinCopias?'Activar':'Desactivar'}</button><button class="btn sm ghost" data-act="dcopiar" ${S.kage.sinCopias?'disabled':''}>Copiar ahora</button></div>
    ${fotos.map((c,i)=>`<div class="kline"><span>${esc(c.dia)}<small>${c.datos.sesiones.length} misiones · ${c.datos.extras.length} extras</small></span><button class="btn ghost sm" data-act="dvolver" data-id="${i}">Restaurar</button></div>`).join('')}</section>`
  }
  const acciones={dsensor:sensor,drecordar:programar,dnoaviso:()=>{delete S.kage.hora;guardar();render()},dinterruptor:d=>{S.kage[d.k]=!S.kage[d.k];guardar();render()},
    dcopiar:()=>{const r=respaldo(true);render();toast(r?'Historial copiado':errorCopia?'Memoria insuficiente':'Aún no hay registros')},
    dvolver:d=>{const c=copias()[+d.id];if(!c)return;confirmar('¿Reemplazar los datos actuales por la copia del '+c.dia+'? Antes de continuar, exporta los cambios que quieras conservar.',()=>{try{Kage.restaurar(Kage.leerCopia(JSON.stringify(c)))}catch{toast('Copia inválida.')}})}
  };
  return {panel,montar,respaldo,limpiar,acciones,copias}
})();
