'use strict';
// Medición local de respuestas visuales. La práctica no escribe en el historial.
const Reflejos=(()=>{
  const modos={
    simple:{nombre:'Señal',n:1,regla:'Espera a que aparezca AHORA y pulsa el círculo.',teclas:'Barra espaciadora'},
    direccion:{nombre:'Dirección',n:3,regla:'Elige la zona indicada por la flecha. El punto corresponde al centro.',teclas:'← izquierda · ↑ centro · → derecha'},
    precision:{nombre:'Precisión',n:9,regla:'Pulsa la casilla que se ilumine en la cuadrícula.',teclas:'Números del 1 al 9 como aparecen en pantalla'}
  };
  const entradas={touch:'Pantalla',mouse:'Ratón',key:'Teclado'};
  const zonas=['Izquierda','Centro','Derecha'],simbolos=['←','●','→'];
  const duracion=2000;
  const metodo=()=>Object.hasOwn(entradas,UI.r13Entrada)?UI.r13Entrada:navigator.maxTouchPoints?'touch':'mouse';
  const modo=()=>Object.hasOwn(modos,UI.r13Modo)?UI.r13Modo:'direccion';
  const lista=()=>S.kage.reflejos||[];
  const fecha=f=>typeof f==='string'&&/^\d{4}-\d\d-\d\d$/.test(f)&&isoLocal(parseISO(f))===f;
  const valido=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
  function valida(x){
    if(!x||x.v!==1||typeof x.id!=='string'||!/^rf_[a-z0-9]{3,20}$/.test(x.id)||!fecha(x.fecha)||!valido(modos,x.modo)||!valido(entradas,x.entrada)||!Array.isArray(x.intentos)||x.intentos.length!==10)return false;
    const zona=i=>Number.isInteger(i)&&i>=0&&i<modos[x.modo].n;
    return x.intentos.every(i=>i&&(
      i.tipo==='antes'?i.obj===null&&zona(i.zona)&&i.ms===null:
      i.tipo==='tarde'?zona(i.obj)&&i.zona===null&&i.ms===null:
      zona(i.obj)&&zona(i.zona)&&i.tipo===(i.obj===i.zona?'bien':'error')&&Number.isInteger(i.ms)&&i.ms>=0&&i.ms<=duracion))
  }
  function resumen(int){
    const tiempos=int.filter(i=>i.tipo==='bien').map(i=>i.ms).sort((a,b)=>a-b);
    const n=tiempos.length,contar=k=>int.filter(i=>i.tipo===k).length;
    return {n,total:int.length,mediana:n?Math.round((tiempos[(n-1)>>1]+tiempos[n>>1])/2):null,
      precision:int.length?Math.round(100*n/int.length):null,antes:contar('antes'),errores:contar('error'),tarde:contar('tarde')}
  }
  function clasificar(obj,zona,transcurrido){
    if(obj===null)return {tipo:'antes',obj:null,zona,ms:null};
    if(transcurrido>=duracion)return {tipo:'tarde',obj,zona:null,ms:null};
    return {tipo:obj===zona?'bien':'error',obj,zona,ms:Math.max(0,Math.round(transcurrido))}
  }
  function tecla(m,k){
    if(m==='simple')return k===' '?0:-1;
    if(m==='direccion')return ['ArrowLeft','ArrowUp','ArrowRight'].indexOf(k);
    return /^[1-9]$/.test(k)?Number(k)-1:-1
  }
  const tiempo=r=>r.mediana==null?'—':r.mediana+' ms';
  const filtros=(campo,op,valor,donde)=>`<div class="lab-op">${Object.entries(op).map(([id,t])=>`<button data-act="r13filtro" data-c="${campo}" data-k="${id}" data-v="${donde}" aria-pressed="${id===valor}">${t.nombre||t}</button>`).join('')}</div>`;
  const opciones=d=>filtros('modo',modos,modo(),d)+filtros('entrada',entradas,metodo(),d);
  const libre=()=>!S.activa&&!Timer.sq&&!Dock.modo&&!S.kage.reloj&&!S.kage.temporizador&&!S.kage.crono;
  const aviso='Los tiempos son aproximados e incluyen la latencia del dispositivo. Compara en la misma pantalla y con el mismo método.';
  const rotulo=(m,j)=>j==null?'—':m==='simple'?'Círculo':m==='direccion'?zonas[j]:'Casilla '+(j+1);
  const nombres={bien:'Acierto',error:'Zona incorrecta',antes:'Anticipación',tarde:'Sin respuesta'};
  const superior=t=>`<div class="row sb"><span class="kicker">${t}</span><button class="btn sm ghost" data-act="cerrar-modal">Cerrar</button></div>`;
  const cifras=r=>`<div class="rf-datos"><b>${tiempo(r)}<small>Mediana de aciertos</small></b><b>${r.precision==null?'—':r.precision+' %'}<small>Precisión · ${r.n}/${r.total}</small></b></div>`;
  const fallos=r=>`<p class="sm mut">Anticipaciones · ${r.antes}　Errores · ${r.errores}　Sin respuesta · ${r.tarde}</p>`;
  function desglose(x){
    return `<details><summary>Ver intento por intento</summary>${x.intentos.map((i,j)=>`<div class="lab-fila"><span>${j+1}. ${nombres[i.tipo]}<small>Señal · ${rotulo(x.modo,i.obj)}　Respuesta · ${rotulo(x.modo,i.zona)}</small></span><b>${i.ms==null?'—':i.ms+' ms'}</b></div>`).join('')}</details>`
  }
  function enlace(){
    return `<button class="vopcion" data-act="r13abrir"><b class="vnumero rf-icon" aria-hidden="true">◎</b><span><b>Reacción y coordinación</b><small>Señales aleatorias · 3 ejercicios</small></span>${Kage.icon('flecha',17)}</button>`
  }
  function abrir(){
    if(juego)return;
    const m=modos[modo()];
    modal(`<div class="rf13">${superior('Reacción y coordinación')}<h2>Responde a la señal</h2>
      ${opciones('menu')}
      <div class="rf-regla"><strong>${m.regla}</strong><p>${metodo()==='key'?m.teclas:metodo()==='touch'?'Toca con un dedo.':'Usa el botón izquierdo.'} Espera cada señal sin mantener pulsado.</p></div>
      <p class="sm">Cada intento dura hasta 2 s desde la señal. Adelantarte, elegir otra zona o no responder cuenta como fallo.</p>
      ${libre()?'<button class="btn full" data-act="r13iniciar" data-n="10">Empezar · 10 intentos</button><button class="btn full ghost" data-act="r13iniciar" data-n="3">Practicar 3 sin guardar</button>':'<p>Termina la misión o cierra el reloj activo para empezar.</p>'}
      <p class="xs mut">${aviso} Siéntate y usa las manos sin guantes. Es una prueba de pantalla. No mide tu rendimiento en combate.</p></div>`)
  }

  // Una sola ronda en memoria. Cada transición cancela las tareas del estado anterior.
  let juego=null,reloj=0,cuadro=0,version=0;
  function limpiar(){
    clearTimeout(reloj);cancelAnimationFrame(cuadro);reloj=cuadro=0;version++
  }
  function salir(){if(!juego)return;limpiar();juego=null;document.body.classList.remove('rf-activo')}
  function luego(fn,ms){
    const v=version;reloj=setTimeout(()=>{if(juego&&v===version)fn()},ms)
  }
  function iniciar(n){
    if(juego||!libre()||![3,10].includes(n))return;
    const m=modo(),entrada=metodo(),op=modos[m];
    juego={m,entrada,n,intentos:[],fase:'inicio',obj:null,inicio:0};
    document.body.classList.add('rf-activo');
    modal(`<div id="rf-pista" data-m="${m}" tabindex="-1">
      <div class="row sb rf-top"><button class="btn sm ghost" data-act="cerrar-modal">Salir</button><b id="rf-num"></b><button class="btn sm ghost" data-act="r13pausa" id="rf-pausa">Pausa</button></div>
      <div class="rf-senal"><span class="kicker">${op.nombre} · ${entradas[entrada]}</span><strong id="rf-orden" role="status"></strong><span id="rf-ayuda"></span></div>
      <div id="rf-zonas">${Array.from({length:op.n},(_,j)=>`<button id="rf-z${j}" aria-label="${rotulo(m,j)}" data-rf="${j}">${m==='simple'?'◎':m==='direccion'?simbolos[j]:j+1}</button>`).join('')}</div>
      <div class="rf-puntos">${Array.from({length:n},(_,i)=>`<i id="rf-i${i}"></i>`).join('')}</div>
    </div>`);
    $('#rf-pista').focus?.({preventScroll:true});esperar()
  }
  function pintar(fase,txt,nota){
    const j=juego;j.fase=fase;
    $('#rf-pista').dataset.fase=fase;
    $('#rf-num').textContent=(j.n===3?'Práctica · ':'')+Math.min(j.n,j.intentos.length+1)+' / '+j.n;
    $('#rf-orden').textContent=txt;$('#rf-ayuda').textContent=nota;
    for(let i=0;i<modos[j.m].n;i++)$('#rf-z'+i).classList.toggle('rf-objetivo',fase==='senal'&&i===j.obj&&j.m!=='direccion')
  }
  function esperar(){
    limpiar();
    const j=juego;j.obj=null;
    pintar('espera','Espera',j.entrada==='key'?modos[j.m].teclas:'Todavía no pulses');
    luego(()=>{
      const v=version;
      cuadro=requestAnimationFrame(()=>{
        if(!juego||v!==version)return;
        if(document.hidden)return pausar();
        j.obj=Math.floor(Math.random()*modos[j.m].n);
        pintar('senal',j.m==='direccion'?simbolos[j.obj]:j.m==='simple'?'AHORA':'Busca la casilla',j.m==='direccion'?zonas[j.obj]:j.m==='precision'?'Casilla '+(j.obj+1):j.entrada==='key'?'Espacio':'Pulsa el círculo');
        j.inicio=performance.now();
        luego(()=>registrar(clasificar(j.obj,null,duracion)),duracion)
      })
    },900+Math.floor(Math.random()*1501))
  }
  function responder(zona,entrada,instante){
    const j=juego;
    if(!j||!['espera','senal'].includes(j.fase)||!Number.isInteger(zona)||zona<0||zona>=modos[j.m].n)return;
    if(document.hidden)return pausar();
    if(entrada!==j.entrada)return pausar('Seleccionaste '+entradas[j.entrada]+'. Usa ese método o sal para cambiarlo.');
    // En navegadores con origen de tiempo compartido, conserva el instante del evento
    // aunque la cola de la interfaz haya retrasado su entrega.
    const ahora=performance.now();
    const marca=Number.isFinite(instante)&&instante>0&&instante<=ahora?instante:ahora;
    registrar(clasificar(marca<j.inicio?null:j.obj,zona,marca-j.inicio))
  }
  function registrar(i){
    const j=juego;limpiar();
    const pos=j.intentos.length;j.intentos.push(i);
    $('#rf-i'+pos).dataset.r=i.tipo;
    pintar('resultado',i.tipo==='bien'?i.ms+' ms':nombres[i.tipo],i.tipo==='bien'?'Acierto':i.tipo==='antes'?'Espera la señal':rotulo(j.m,i.obj));
    $('#rf-num').textContent=(pos+1)+' / '+j.n;
    $('#rf-pausa').disabled=j.intentos.length===j.n;
    luego(j.intentos.length===j.n?finalizar:esperar,800)
  }
  function pausar(mensaje){
    if(!juego||['pausa','fin'].includes(juego.fase)||juego.n===juego.intentos.length)return;
    limpiar();pintar('pausa','Pausa',mensaje||'El intento pendiente volverá a empezar.');
    $('#rf-pausa').textContent='Continuar'
  }
  function continuar(){
    if(!juego)return;
    if(juego.fase!=='pausa')return pausar();
    if(document.hidden)return;
    $('#rf-pausa').textContent='Pausa';$('#rf-pista').focus?.({preventScroll:true});esperar()
  }
  function finalizar(){
    limpiar();const j=juego;
    j.fase='fin';document.body.classList.remove('rf-activo');
    j.registro={id:uid('rf'),fecha:isoLocal(),v:1,modo:j.m,entrada:j.entrada,intentos:j.intentos};
    const r=resumen(j.intentos);
    modal(`<div class="rf13">${superior(j.n===3?'Práctica · Sin guardar':'Ronda completada')}<h2>${modos[j.m].nombre} · ${entradas[j.entrada]}</h2>
      ${cifras(r)}${fallos(r)}${desglose(j.registro)}
      <p class="mut sm">${!r.n?'Sin aciertos no hay un tiempo que comparar.':r.n<5?'Hay pocos aciertos. Revisa primero la precisión.':'La mediana usa solo las respuestas correctas.'}</p>
      ${j.n===10?'<button class="btn full" data-act="r13guardar">Guardar en KAGE LAB</button><p id="rf-aviso" role="status"></p>':''}
      <button class="btn ghost full" data-act="r13volver">${j.n===10?'Volver sin guardar':'Elegir ejercicio'}</button></div>`)
  }
  function escribir(datos){
    const previo=S.kage.reflejos;S.kage.reflejos=datos;
    if(guardar())return true;
    if(previo)S.kage.reflejos=previo;else delete S.kage.reflejos;
    return false
  }
  function guardarRonda(){
    const j=juego,x=j?.registro;
    if(j?.fase!=='fin'||j.n!==10||!valida(x)||lista().some(y=>y.id===x.id))return;
    if(!escribir([...lista(),x])){$('#rf-aviso').textContent='No se guardó. Revisa el almacenamiento y vuelve a intentarlo.';return}
    cerrarModal();UI.labVista='reflejos';ACT.nav({v:'progreso'});$('#lab10')?.scrollIntoView?.({block:'start'});toast('Ronda guardada')
  }
  function filtrar(d){
    if(juego)return;
    if(d.c==='modo'&&valido(modos,d.k))UI.r13Modo=d.k;
    else if(d.c==='entrada'&&valido(entradas,d.k))UI.r13Entrada=d.k;
    else return;
    if(d.v==='menu')abrir();else Laboratorio.actualizar()
  }
  function comparar(a,b){
    const f=lista().filter(x=>x.modo===modo()&&x.entrada===metodo());
    const actuales=f.filter(x=>a.dentro(x.fecha)),anteriores=f.filter(x=>b.dentro(x.fecha));
    const r=resumen(actuales.flatMap(x=>x.intentos)),q=resumen(anteriores.flatMap(x=>x.intentos));
    const dif=r.n>=5&&q.n>=5?r.mediana-q.mediana:null;
    const puntos=r.total&&q.total?r.precision-q.precision:null;
    return {actuales,r,q,dif,puntos}
  }
  function grafica(serie){
    const pts=serie.filter(x=>x.mediana!=null);
    if(pts.length<2)return '';
    const max=Math.max(1,...pts.map(x=>x.mediana)),ini=parseISO(pts[0].f);
    const n=Math.max(1,diasEntre(ini,parseISO(pts.at(-1).f)));
    const xy=pts.map(x=>[8+284*diasEntre(ini,parseISO(x.f))/n,85-73*x.mediana/max]);
    const fechaCorta=f=>f.slice(8)+'/'+f.slice(5,7);
    return `<div class="rf-grafica"><p class="sm">Mediana diaria de aciertos · ms</p>
      <svg viewBox="0 0 300 91" role="img" aria-label="Tiempos de respuesta de ${pts.length} días. Valores en resultados por día.">
      <path d="M0 12H300 M0 48H300 M0 85H300" stroke="var(--line)" stroke-dasharray="4 3"/>
      <polyline points="${xy.map(p=>p.join(',')).join(' ')}" fill="none" stroke="var(--te)" stroke-width="2.3"/>
      ${xy.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="3.2" fill="var(--te)"><title>${pts[i].f} · ${tiempo(pts[i])}</title></circle>`).join('')}</svg>
      <div class="lab-eje"><span>${fechaCorta(pts[0].f)} · ${tiempo(pts[0])}</span><span>${fechaCorta(pts.at(-1).f)} · ${tiempo(pts.at(-1))}</span></div></div>`
  }
  function panel(a,b){
    const {actuales,r,q,dif,puntos}=comparar(a,b),signo=n=>(n>0?'+':'')+n;
    const dias=new Map();
    for(const x of actuales){if(!dias.has(x.fecha))dias.set(x.fecha,[]);dias.get(x.fecha).push(...x.intentos)}
    const serie=[...dias].sort(([x],[y])=>x.localeCompare(y)).map(([f,int])=>({f,...resumen(int)}));
    return `<div class="rf13"><h3>Reacción en pantalla</h3>${opciones('lab')}
      ${actuales.length?cifras(r)+fallos(r):'<p class="lab-lectura">Sin rondas guardadas para esta selección.</p>'}
      ${grafica(serie)}
      ${q.total?`<p class="sm">Periodo anterior · ${tiempo(q)} · ${q.precision} %</p>`:''}
      ${puntos!=null?`<p class="lab-lectura">${dif==null?'La comparación de tiempo requiere 5 aciertos por periodo':signo(dif)+' ms'} · ${signo(puntos)} puntos de precisión</p>`:''}
      ${serie.length?`<details><summary>Resultados por día · ${serie.length}</summary>${serie.reverse().map(p=>`<div class="lab-fila"><span>${p.f}<small>${p.n} de ${p.total} correctas</small></span><b>${tiempo(p)}<small>${p.precision} %</small></b></div>`).join('')}</details>`:''}
      <button class="btn full" data-act="r13abrir">Abrir ejercicios de reacción</button>
      <p class="xs mut">${aviso} Un tiempo menor indica una respuesta más rápida. Revisa también los aciertos. La prueba con observador se registra aparte en Pruebas.</p>
      ${actuales.length?`<details><summary>Rondas guardadas · ${actuales.length}</summary>${actuales.reverse().map(x=>{const p=resumen(x.intentos);return `<div class="rf-ronda"><b>${x.fecha} · ${tiempo(p)} · ${p.precision} %</b>${desglose(x)}<button class="klink" data-act="r13borrar" data-id="${x.id}">Borrar ronda</button></div>`}).join('')}</details>`:''}</div>`
  }
  document.addEventListener('pointerdown',e=>{
    const b=e.target.closest?.('[data-rf]');
    if(!b||!juego||e.button!==0||e.isPrimary===false)return;
    e.preventDefault();responder(+b.dataset.rf,e.pointerType==='touch'?'touch':e.pointerType==='mouse'?'mouse':'otro',e.timeStamp)
  },{passive:false});
  document.addEventListener('keydown',e=>{
    if(!juego||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
    if(e.key==='Escape'){e.preventDefault();cerrarModal();return}
    if(juego.fase==='fin'||juego.fase==='pausa')return;
    const pos=tecla(juego.m,e.key);
    if(pos<0||e.key===' '&&e.target?.closest?.('[data-act]'))return;
    e.preventDefault();responder(pos,'key',e.timeStamp)
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pausar()});
  window.addEventListener('blur',()=>pausar());
  window.addEventListener('pagehide',()=>pausar());
  const acciones={r13abrir:abrir,r13iniciar:d=>iniciar(+d.n),r13pausa:continuar,r13volver:()=>{salir();abrir()},r13guardar:guardarRonda,r13filtro:filtrar,
    r13borrar:d=>{if(!juego&&lista().some(x=>x.id===d.id))confirmar('¿Borrar esta ronda y sus diez intentos?',()=>{
      if(escribir(lista().filter(x=>x.id!==d.id)))Laboratorio.actualizar()
    },{peligro:true,ok:'Borrar'})}};
  return {acciones,panel,enlace,valida,comparar,resumen,clasificar,tecla,salir}
})();
