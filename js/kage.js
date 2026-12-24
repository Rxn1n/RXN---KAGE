'use strict';
const Kage=(()=>{
  const rutas={
    hoy:'M3 10 12 3l9 7v10h-6v-6H9v6H3z',catalogo:'M2 9v6m3-9v12M5 12h14M19 6v12m3-9v6',
    perfil:'M12 2 3 6v6q0 6 9 10 9-4 9-10V6z M8 10l4 3 4-3',progreso:'M4 20V10m8 10V4m8 16v-7',
    ajustes:'M4 6h8m4 0h4M4 12h2m4 0h10M4 18h10m4 0h2M12 4v4M8 10v4m8 4v2m0-4v2',
    flecha:'M3 12h17m-7-7 7 7-7 7',voz:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0zM5 10v2a7 7 0 0 0 14 0v-2m-7 9v3',
    tiempo:'M12 7v5l4 2M12 2a10 10 0 1 0 .01 0Z',
    dojo:'M3 5q9 3 18 0M5 10h14M8 7l-1 14m9-14 1 14M12 7v3',cardio:'M2 13h5l3-9 4 16 3-10 2 3h3',
    historial:'M4 10a8 8 0 1 1 1 7M3 5v6h6m3-4v6l4 2',mapa:'M9 4a3 3 0 1 0 6 0 3 3 0 1 0-6 0M2 8l7 2v5l-2 7m15-14-7 2v5l2 7',
    play:'M6 3v18l14-9z',luna:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z',check:'m4 12 5 5L20 6'
  };
  const icon=(id,size=21)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${rutas[id]}"/></svg>`;
  const nav=(v,t)=>`<button class="klink" data-act="nav" data-v="${v}">${t} ${icon('flecha',17)}</button>`;
  const diaN=n=>{const d=new Date();d.setDate(d.getDate()+n);return isoLocal(d)};
  const todas=()=>[...S.sesiones,...S.extras],desde=n=>todas().filter(s=>s.fecha>=diaN(1-n)&&s.fecha<=diaN(0));
  const trabajo=s=>s.fuerza.some(e=>e.series.some(x=>x.hecha&&x.valor>0))||!!(s.saco?.asaltosHechos||s.saco?.desahogoS||s.abs?.rondasHechas||s.emom?.hecho);
  function migrar(st) {
    st.kage={color:0,coach:'sensei',oled:false,descansos:[],...st.kage};
    const dias=st.programa.dias;
    if(!dias.some(x=>x.id==='piernas')&&!st.kage.conPiernas){
      const ejer=(id,nombre,medida,rango,notas)=>({id,nombre,series:2,medida,rango,descanso_s:60,carga:'peso_corporal',fig:id,notas});
      dias.push({id:'piernas',nombre:'Piernas',mision:6,enfoque:'Control y equilibrio',saco_ref:dias[0].saco_ref,abdomen_ref:dias[0].abdomen_ref,
        fuerza:[ejer('sentadilla','Sentadilla libre','reps',[6,10],'Mantén los pies apoyados y usa un recorrido cómodo.'),
          ejer('talones','Elevación de talones','reps',[8,12],'Usa un apoyo estable si lo necesitas.'),
          ejer('silla','Sentadilla isométrica','s',[10,20],'Mantén una posición cómoda, sin contener la respiración.')]});
    }
    st.kage.conPiernas=true;return st;
  }
  function validar(data,importando=false){
    if(!data||data.v!==1||!Array.isArray(data.sesiones))throw Error('Formato de copia desconocido');
    const check=(v,k='')=>{
      if(v&&typeof v==='object'){
        for(const key of Object.keys(v)){
          if(['constructor','prototype','__proto__'].includes(key))throw Error('Clave inválida');
          check(v[key],key)
        }
      }else if(typeof v==='string'&&/[<>]/.test(v)&&!['notas','nota','desc','descripcion','subir_si'].includes(k))throw Error('Contenido inválido');
    };
    check(data);
    if(importando)Integridad.validar(data);
    const st=normalizar(data);
    
    for(const plan of [st.kage.plan,st.kage.planGuardado,st.kage.antesCasa]){
      if(plan&&(!Array.isArray(plan)||plan.length!==7||!plan.every(f=>typeof f==='string'&&(Atleta.es(f)||Semana.es(f)||['libre','movilidad','general','piernas','core'].includes(f)))))throw Error('Semana inválida')
    }
    if(st.kage.reflejos!=null){
      const registros=st.kage.reflejos;
      if(!Array.isArray(registros)||!registros.every(Reflejos.valida)||new Set(registros.map(x=>x.id)).size!==registros.length)throw Error('Ronda de reacción inválida')
    }
    if(st.kage.objetivo!=null&&!Ciclo.valida(st.kage.objetivo))throw Error('Objetivo inválido');
    if(st.kage.marcas!=null&&(!Array.isArray(st.kage.marcas)||!st.kage.marcas.every(Rendimiento.valida)))throw Error('Marca inválida');
    if(st.extras.some(x=>!x||typeof x.fecha!=='string'||(x.ejercicios&&!Array.isArray(x.ejercicios))||(x.movimientos&&!Array.isArray(x.movimientos))))throw Error('Actividad incompleta');
    if(!Array.isArray(st.programa.dias)||!st.programa.dias.length||!st.programa.dias.every(d=>Array.isArray(d.fuerza))||!Array.isArray(st.kage.descansos))throw Error('Plan incompleto');
    for(const s of [...st.sesiones,...(st.activa?[st.activa]:[])]){
      if(!s||!s.saco||!Array.isArray(s.cal)||!Array.isArray(s.fuerza)||!s.fuerza.every(e=>Array.isArray(e.series))||typeof s.fecha!=='string')throw Error('Misión incompleta');
      if(s.enfoque!=null&&!Ciclo.validaFicha(s.enfoque))throw Error('Pauta inválida');
    }
    return st
  }
  function persistir(st,forzar=false){
    const el=$('#avisoK');try{
      if(Kage.bloqueado&&!forzar)throw Error('lectura');
      if(!Integridad.escribir(st))return false; el.hidden=true;if(st===S&&!forzar)Dispositivo.respaldo();return true;
    }catch(e){
      el.hidden=false;el.innerHTML=`${Kage.bloqueado?'No se pudo leer el historial. El original sigue intacto.':'Cambios sin guardar. Libera espacio o exporta una copia antes de cerrar.'} <button data-act="${Kage.bloqueado?'krescate':'exportar'}">Descargar copia</button>`;return false
    }
  }
  function copia(){
    const d=clone(S);delete d.ajustes.ytKey;delete d.kage.descanso;delete d.kage.temporizador;delete d.kage.crono;delete d.kage.reloj;delete d.kage.sensaciones;return d;
  }
  function leerCopia(text){
    const o=JSON.parse(text);if(!['rxn-kage','shinobi'].includes(o.app))throw Error('Aplicación incorrecta');
    const d=validar(o.datos,true);d.ajustes.ytKey=S.ajustes.ytKey||'';return d
  }
  function restaurar(d){
    const anterior=S;
    try{
      S=d;inicio();vHistorial();S=anterior;
      if(!persistir(d,true))return false;
      S=d;DojoV3.preparar();Kage.bloqueado=false;UI.vista='hoy';UI.diaSel=UI.progEj=UI.detalle=null;UI.vprog='fuerza';
      Dock.modo=null;Dock.cerrar();cerrarModal();render();toast('Copia restaurada');return true;
    }catch(e){S=anterior;toast('No se pudo procesar la copia. Revisa su contenido.');return false}
  }
  function recalcular(t=0){
    for(const s of S.sesiones)if(s.inicio>=t){s.nRecords=recordsSesion(s).length;s.xp=xpSesion(s);s.kcal=calorias(s,s.kcal?.kg)}
  }
  function descanso(d){
    if(!S.activa)return;
    S.kage.descanso=d?{id:S.activa.id,fin:d.fin,sig:d.sig}:null;guardar()
  }
  function recuperarDescanso(){
    const d=S.kage.descanso;if(d&&d.id===S.activa?.id&&d.fin>Date.now())Dock.descanso((d.fin-Date.now())/1000,d.sig)
  }
  function semana(){
    const lun=lunesDe(new Date()),fechas=new Set(desde(7).map(x=>x.fecha));
    return `<div class="ksemana">${Array.from({length:7},(_,i)=>{const d=new Date(lun);d.setDate(d.getDate()+i);const key=isoLocal(d),done=fechas.has(key),libre=S.kage.descansos.includes(key);
      return `<button data-act="kdia" data-id="${key}" aria-label="${fechaLarga(key)}${done?', actividad':libre?', descanso':''}" ${key===isoLocal()?'aria-current="date"':''} class="${done?'kd':libre?'kr':''} ${key===isoLocal()?'actual':''}">${'LMXJVSD'[i]}<b>${done?icon('check',16):libre?icon('luna',15):d.getDate()}</b></button>`}).join('')}</div>`
  }
  function portada(){
    const r=rangoActual(),e=examenEstado(),pc=e.sig?Math.min(100,Math.max(0,100*(e.xp-r.xp)/(e.sig.xp-r.xp))):100;
    return `<section class="khero">${Shinobi.escenario()}${Evolucion.ambiente()}<canvas data-model="hero" aria-hidden="true"></canvas><div class="kheroText">
    <div class="kicker">Rango ${pad(RANGOS().indexOf(r)+1)} <i></i> ${esc(S.ajustes.voz.apodo||Evolucion.aspecto().titulo)}</div>
    <h1>${esc(r.nombre.replace(' de la academia',''))}</h1>
    <b>${fmtNum(e.xp)} XP</b> <small>${e.sig?'/ '+fmtNum(e.sig.xp):'· Kage'}</small>
    <div class="barra"><i style="width:${pc}%"></i></div>
    <button data-act="nav" data-v="perfil">${e.sig?'Siguiente · '+esc(e.sig.nombre):'Ver atributos'} ${icon('flecha',15)}</button>
    </div></section>`
  }
  function accesos(){
    return `<div class="kquick">${[['dojo','Dojo','kdojo'],['cardio','Cardio','cardio-elegir'],['mapa','Músculos','kmap'],['historial','Historial','nav']].map(([i,t,a])=>`<button data-act="${a}" data-v="historial">${icon(i,24)}${t}</button>`).join('')}</div>`
  }
  function inicio(){
    const m=misionRecomendada(),d=new Date();let texto='';
    texto+='<div data-rc-aviso>'+Edicion.aviso()+'</div>';
    if(S.sesiones.length>=2&&(!S.ajustes.ultimaCopia||diasEntre(new Date(S.ajustes.ultimaCopia),d)>=S.ajustes.recordatorioDias))texto+='<div class="banner">Protege tu historial <button class="btn sm" data-act="exportar">Crear copia</button></div>';
    return Interfaz.portada({cabecera:portada(),semana:semana(),accesos:accesos(),icon,nav,avisos:texto,m})
  }
  function actividad(n=7){
    const series={},detalle={};
    for(const s of desde(n)){
      for(const e of Informes.ejercicios(s)){
        const k=figDe(e),gr=Fig.musculos(k,Fig.spec(k)),num=e.series?e.series.filter(x=>x.hecha&&x.valor>0).length:e.bloques;
        if(!num)continue;
        for(const id of new Set([...gr.p,...gr.s])){
          series[id]=(series[id]||0)+num;(detalle[id]??=[]).push({nombre:e.nombre,n:num,fecha:s.fecha,sec:!gr.p.includes(id)})
        }
      }
    }return {series,detalle}
  }
  function mapa(){
    const n=UI.diasMapa||7,{series,detalle}=actividad(n),id=UI.musc||Object.keys(series).sort((a,b)=>series[b]-series[a])[0]||'pecho';
    return `<section class="card kcarga" id="kcarga"><div class="row sb"><h2>Actividad muscular</h2><div class="kopts">${[7,28].map(i=>`<button data-act="kdias" data-id="${i}" aria-pressed="${i===n}">${i} d</button>`).join('')}</div></div>
    <p class="mut sm">Series, rondas y bloques registrados en los últimos ${n} días. Incluye músculos de apoyo.</p>
    ${Fig.mapa(null,series,id)}<div class="kleyenda">${['0','1–3','4–6','7–9','10+'].map((s,i)=>`<span><i class="nivel${i}"></i>${s}</span>`).join('')}</div>
    <select class="inp" aria-label="Grupo muscular" id="kmGrupo">${Object.entries(Fig.NOMBRES).map(([k,v])=>`<option value="${k}" ${id===k?'selected':''}>${v} · ${series[k]||0}</option>`).join('')}</select>
    ${(detalle[id]||[]).sort((a,b)=>b.fecha.localeCompare(a.fecha)).map(x=>`<div class="kline sm"><span>${esc(x.nombre)}${x.sec?' · apoyo':''}<small>${fechaCorta(x.fecha)}</small></span><b>×${x.n}</b></div>`).join('')||'<p class="mut sm">Aún no hay actividad registrada para este grupo.</p>'}
    <small class="mut">El color indica frecuencia registrada. En saco y registros antiguos se aproxima el grupo a partir de la rutina o del primer combo. No mide fatiga ni recuperación.</small></section>`
  }
  function atributos(){
    const l=desde(28),dias=new Set(l.map(s=>s.fecha)),sets=l.flatMap(x=>x.fuerza||[]),n=fn=>l.filter(fn).length;
    const v=[sets.reduce((t,e)=>t+e.series.filter(x=>x.hecha).length,0),n(s=>s.tipo==='cardio'||s.tipo==='guiada'||s.saco?.asaltosHechos&&!Cierre.registros(s).length),sets.filter(x=>x.medida==='s'&&x.series.some(y=>y.hecha)).length,n(x=>x.extraId==='movilidad'||x.foco==='movilidad'),n(x=>x.tipo==='dojo'||x.tipo==='combate'||x.saco?.asaltosHechos),dias.size];
    const labels=['Fuerza','Resistencia','Control','Movilidad','Técnica','Constancia'],ref=[40,6,8,4,6,12],units=['series','sesiones','isométricos','sesiones','prácticas','días'];
    const pt=(i,f)=>[155+Math.sin(Math.PI*i/3)*86*f,111-Math.cos(Math.PI*i/3)*86*f];
    const hex=f=>v.map((x,i)=>pt(i,typeof f==='number'?f:Math.min(1,x/ref[i])).join(',')).join(' ');
    return `<div class="card kradar"><h2>Actividad por área</h2><span class="mut sm">Actividad de los últimos 28 días</span>
      <svg viewBox="0 0 310 224" aria-label="Radar de actividad"><g fill="none" stroke="#353944">${[.25,.5,.75,1].map(f=>`<polygon points="${hex(f)}"/>`).join('')}${v.map((x,i)=>`<path d="M155 111L${pt(i,1)}"/>`).join('')}</g>
      <polygon points="${hex()}" fill="var(--or)" fill-opacity=".24" stroke="var(--or)" stroke-width="2"/>
      ${v.map((x,i)=>`<circle cx="${pt(i,Math.min(1,x/ref[i]))[0]}" cy="${pt(i,Math.min(1,x/ref[i]))[1]}" r="3" fill="var(--or)"/><text x="${pt(i,1.39)[0]}" y="${pt(i,1.16)[1]+4}" text-anchor="middle" fill="currentColor" font-size="11">${labels[i]}</text>`).join('')}</svg>
      <details><summary>Cómo se calcula</summary>${v.map((x,i)=>`<div class="kline sm">${labels[i]}<b>${x} / ${ref[i]} ${units[i]}</b></div>`).join('')}<p class="mut xs">Los denominadores solo fijan la escala visual. Son registros de actividad, no pruebas de capacidad física.</p></details></div>`
  }
  function perfil(){
    const dias=new Set(todas().map(x=>x.fecha)).size;
    return portada()+`<div class="kline sm"><span>Emblemas de seguimiento · ${Rendimiento.insignias()}/5<small>Una marca dorada por cada prueba con dos fechas comparables.</small></span><button class="klink" data-act="amarcas">Tus marcas →</button></div>`+Evolucion.panel()+`<div class="kline"><b>Color de la bandana</b><div class="kcolores">${Shinobi.tonos.map((t,i)=>`<button style="background:${t}" aria-label="${['Fuego','Jade','Oro','Violeta'][i]}" data-act="kcolor" data-id="${i}" aria-pressed="${i===S.kage.color}">${i===S.kage.color?icon('check',16):''}</button>`).join('')}</div></div>`+atributos()+Avance.caminos()+`<section class="card"><h2>Logros</h2>${[['Primer paso','Registra una actividad',dias>0],['Equilibrio','Registra un día de descanso',S.kage.descansos.length>0],['Raíces','Completa una sesión de piernas',S.sesiones.some(x=>x.diaId==='piernas')],['Constancia','Registra actividad en 7 días distintos',dias>=7],['Aprendiz','Termina una lección',S.extras.some(x=>x.tipo==='dojo'&&x.completo)]].map(([n,l,ok])=>`<div class="kline"><span><b>${n}</b><small>${l}</small></span><span class="${ok?'klink':'mut'}">${ok?icon('check'):'○'}</span></div>`).join('')}</section>`+Shinobi.visor()+tarjetaRango()+mapa()
  }
  function informe(){
    const hoy=new Date(),mes=new Date(hoy.getFullYear(),hoy.getMonth()+(UI.mesK||0),1),inicio=isoLocal(mes).slice(0,7),n=new Date(mes.getFullYear(),mes.getMonth()+1,0).getDate();
    const lista=todas().filter(x=>x.fecha.startsWith(inicio)),dias=new Set(lista.map(x=>x.fecha)),xp=lista.reduce((t,x)=>t+(x.fuerza?xpDe(x):x.xp||0),0);
    const previo=new Date(mes.getFullYear(),mes.getMonth()-1,1),anteriores=todas().filter(x=>x.fecha.startsWith(isoLocal(previo).slice(0,7))).length;
    return `<div class="row sb khead"><h1>Progreso</h1>${nav('historial','Historial')}</div>${Ciclo.progreso()}${Laboratorio.panel()}<div id="balance28">${Semana.balance()}</div>${Rendimiento.panel()}<section class="card kmes">
    <div class="row sb"><button aria-label="Mes anterior" data-act="kmes" data-id="-1">‹</button><h2>${MESES[mes.getMonth()]} ${mes.getFullYear()}</h2><button aria-label="Mes siguiente" data-act="kmes" data-id="1" ${UI.mesK?'':'disabled'}>›</button></div>
    <div class="kgrid">${[...'LMXJVSD'].map(x=>'<small>'+x+'</small>').join('')}${'<i></i>'.repeat((mes.getDay()+6)%7)}${Array.from({length:n},(_,i)=>{const k=inicio+'-'+pad(i+1);return `<button class="${dias.has(k)?'kd':S.kage.descansos.includes(k)?'kr':''} ${k===isoLocal()?'actual':''}" data-act="kdia" data-id="${k}">${i+1}</button>`}).join('')}</div>
    <div class="kline">${[['Días activos',dias.size],['Actividades',lista.length],['XP de actividad',xp]].map(([k,v])=>`<span><b>${v}</b><small>${k}</small></span>`).join('')}</div>${Avance.mes(inicio,lista)}<p class="mut sm">${anteriores} actividades en ${MESES[previo.getMonth()]}. El naranja marca actividad y el azul, descanso.</p><button class="btn full ghost" data-act="kimprimir">Imprimir informe mensual</button></section>`+Informes.ver()+mapa()
  }
  function ajustes(){
    return Edicion.panel()+PruebaMovil.panel()+Dispositivo.panel()+`<div class="card"><h3>Experiencia</h3>
    <div class="set-line"><label for="kcoach">Entrenador</label><select id="kcoach" class="inp" style="width:auto">${[['sensei','Sensei'],['guerrero','Guerrero'],['tactico','Estratega'],['silencio','Silencioso']].map(([k,t])=>`<option value="${k}" ${S.kage.coach===k?'selected':''}>${t}</option>`).join('')}</select></div>
    <p class="mut sm">El estilo adapta las frases de las sesiones guiadas. El modo silencioso desactiva la voz en toda la app.</p><button class="btn ghost full" data-act="koled">Fondo AMOLED · ${S.kage.oled?'Sí':'No'}</button>
    <details><summary>Control por voz y privacidad</summary><p class="sm">Pulsa el micrófono para una orden. Di «registrar ocho repeticiones», «tiempo restante», «pausa», «continuar» o «siguiente ejercicio». El reconocimiento depende del navegador y puede usar servicios en línea. La música y las grabaciones quedan fuera de las copias.</p></details>
    </div>`;
  }
  function micro(){return (window.SpeechRecognition||window.webkitSpeechRecognition)?`<button class="kmic" data-act="kvoz" aria-label="Dar una orden por voz">${icon('voz',18)}</button>`:''}
  function controles(s){return (s.paso==='fuerza'&&micro())?`<div class="kline sm">Control por voz ${micro()}</div>`:''}
  function demo(e){const k=figDe(e);return k&&Fig.spec(k)?`<button class="btn sm ghost full" data-act="k3d" data-id="${esc(k)}">Ver movimiento en 3D</button>`:''}
  function iniciar(){
    $('#nav').innerHTML=Object.entries({hoy:'Hoy',catalogo:'Entrenar',perfil:'Shinobi',progreso:'Progreso',ajustes:'Ajustes'}).map(([v,t])=>`<button data-act="nav" data-v="${v}">${icon(v)}<b ${v==='hoy'?'id="navHoyTxt"':''}>${t}</b></button>`).join('');
    $('#btnMusica').innerHTML='<svg width="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 17V6l11-2v12M9 9l11-2"/><ellipse cx="6" cy="18" rx="3" ry="2.5"/><ellipse cx="17" cy="16" rx="3" ry="2.5"/></svg>';
    Object.assign(ACT,{
      kver:d=>{UI.diaSel=d.id;ACT.nav({v:'catalogo'});document.querySelector('.mis.on')?.scrollIntoView({block:'center'})},
      kdojo:()=>{ACT.nav({v:'catalogo'});ACT['ir-dojo']()},
      kcolor:d=>{S.kage.color=+d.id;guardar();render()},
      koled:()=>{S.kage.oled=!S.kage.oled;guardar();render()},
      kdescanso:()=>{const k=isoLocal(),a=new Set(S.kage.descansos);if(a.has(k))a.delete(k);else a.add(k);S.kage.descansos=[...a];guardar();render()},
      kdia:d=>{const lista=todas().filter(x=>x.fecha===d.id);modal(`<div class="row sb"><h2>${fechaLarga(d.id)}</h2><button data-act="cerrar-modal" class="btn ghost sm">Cerrar</button></div>${lista.map(x=>`<div class="kline">${esc(x.nombreDia||x.nombre||'Desahogo')}${x.fuerza?`<button class="klink" data-act="kdetalle" data-id="${esc(x.id)}">Ver detalle</button>`:fmt(x.segundos||0)}</div>`).join('')}${S.kage.descansos.includes(d.id)?'<p>Día de descanso</p>':!lista.length?'<p>Sin registros</p>':''}`)},
      kdetalle:d=>{cerrarModal();ACT.detalle(d)},
      kmes:d=>{UI.mesK=Math.min(0,(UI.mesK||0)+Number(d.id));render()},
      kmap:()=>{ACT.nav({v:'progreso'});$('#kcarga').scrollIntoView({block:'start'})},
      kmusculo:d=>{UI.musc=d.id;$('#kcarga').outerHTML=mapa()},
      kdias:d=>{UI.diasMapa=+d.id;$('#kcarga').outerHTML=mapa()},
      k3d:d=>Movimiento.abrir(d.id),
      kpose:d=>Shinobi.pose(d.id),kcam:d=>Shinobi.cam(+d.id),k12paso:d=>Shinobi.paso(+d.id),k12luz:()=>Shinobi.luz(),kimprimir:()=>window.print(),
      krescate:()=>{try{compartirArchivo('rescate-kage.json',localStorage.getItem(LS_KEY)||'','application/json')}catch{toast('El navegador no permite leer los datos.')}},
      ...Guiadas.acciones,...Entrenador.acciones,...Evolucion.acciones,...Informes.acciones,...Dispositivo.acciones,...PruebaMovil.acciones,...Continuidad.acciones,...Interfaz.acciones,...Atleta.acciones,...Rendimiento.acciones,...Cierre.acciones,...Semana.acciones,...Rincon.acciones,...Laboratorio.acciones,...Ciclo.acciones,...Reflejos.acciones,...Movil.acciones,...Integridad.acciones
    });
    Continuidad.guardas();document.addEventListener('change',e=>{
      if(e.target.id==='kmGrupo')ACT.kmusculo({id:e.target.value});
      if(e.target.id==='kcoach'){S.kage.coach=e.target.value; S.ajustes.voz.persona=({sensei:'sensei',guerrero:'guerrero',tactico:'neutral'})[e.target.value]||'original';if(e.target.value==='silencio')window.speechSynthesis?.cancel();guardar()}
    });
  }
  function montar(app){
    document.body.classList.toggle('oled',!!S.kage.oled);document.body.dataset.pagina=UI.vista;Dispositivo.montar();Shinobi.montar();Interfaz.montar();Evolucion.actualizar();
    if(Kage.bloqueado)persistir(S);
    Edicion.montar();
  }
  function historia(x){return `<div class="hist"><div><b>${fechaCorta(x.fecha)} · ${esc(x.nombre)}</b><div class="mut sm">${fmt(x.segundos)} · ${x.completo?'Finalizada':'Parcial'} · +${x.xp} XP</div>${Atleta.es(x.foco)?`<button class="klink" data-act="arevisar" data-id="${esc(x.id)}">Valorar sesión</button>`:''}</div><button class="btn sm ghost" data-act="borrar-extra" data-id="${esc(x.id)}">Borrar</button></div>`}
  return {migrar,validar,persistir,copia,leerCopia,restaurar,trabajo,recalcular,descanso,recuperarDescanso,inicio,accesos,perfil,informe,ajustes,controles,demo,micro,historia,iniciar,montar,icon,bloqueado:false};
})();
