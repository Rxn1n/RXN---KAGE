'use strict';
const Rendimiento=(()=>{
  const pruebas={
    velocidad:['Aceleración · 10 m','s',-1,'Tiempo desde salida quieta. Usa el mismo método de cronometraje y deja espacio para frenar.',.5,60],
    cambio:['Cambio de dirección · 4 × 10 m','s',-1,'Cuatro tramos de 10 m. Repite las mismas marcas, giros, superficie y método.',3,300],
    salto:['Salto horizontal','cm',1,'Desde parado y sin carrera. Mide desde la línea hasta el talón más cercano. Es un indicador de explosividad de piernas, no de potencia de golpeo.',1,500],
    reaccion:['Respuesta a señales','/10',1,'Un observador muestra diez señales al azar de izquierda, centro o derecha, una cada cuatro segundos. Cuenta respuestas correctas con equilibrio. Mide aciertos, no milisegundos.',0,10],
    fondo:['Recorrido de 6 minutos','m',1,'Distancia en el mismo circuito llano a un esfuerzo sostenible y comparable. Usa el mismo ritmo percibido y condiciones. No calcula el VO₂ máx.',1,3000]
  };
  const ids=Object.keys(pruebas),lista=()=>S.kage.marcas||[];
  const texto=(k,n)=>Number(n.toFixed(2)).toLocaleString('es-ES')+(k==='reaccion'?'':' ')+pruebas[k][1];
  function valida(x){
    if(!x||!ids.includes(x.k)||!['A','B'].includes(x.grupo)||!Number.isFinite(x.valor)||!/^\d{4}-\d{2}-\d{2}$/.test(x.fecha))return false;
    const p=pruebas[x.k],d=parseISO(x.fecha);
    return Number.isFinite(d.getTime())&&isoLocal(d)===x.fecha&&x.valor>=p[4]&&x.valor<=p[5]&&(x.k!=='reaccion'||Number.isInteger(x.valor))
  }
  function resumen(k,grupo='A',datos=lista()){
    const l=datos.filter(x=>x.k===k&&x.grupo===grupo).sort((a,b)=>a.fecha.localeCompare(b.fecha));
    const a=l[0],b=l.at(-1),par=l.length>1&&a.fecha!==b.fecha;
    const cambio=par?Math.round((b.valor-a.valor)*100)/100:null;
    return {l,a,b,par,cambio,mejor:par&&cambio*pruebas[k][2]>0}
  }
  let cache=null,cuenta=0;
  function insignias(){
    const datos=S.kage.marcas;
    if(!datos)return 0;
    if(cache!==datos){cuenta=ids.filter(k=>['A','B'].some(g=>resumen(k,g).par)).length;cache=datos}
    return cuenta
  }
  function fila(k,g){
    const {l,a,b,par,cambio,mejor}=resumen(k,g);
    const diferencia=k==='reaccion'?Math.abs(cambio)+' aciertos':texto(k,Math.abs(cambio));
    const msg=!b?'Sin registro':!par?'Primera marca':cambio===0?'Sin cambio':(mejor?'Favorable':'Desfavorable')+' · '+diferencia;
    return `<div class="r6fila"><div><b>${pruebas[k][0]}</b><small>${b?fechaCorta(b.fecha)+' · ':''}${msg}</small></div>
      <button class="btn ghost sm" data-act="rabrir" data-k="${k}">${b?texto(k,b.valor):'Registrar'}</button></div>`
  }
  function cobertura(){
    const inicio=new Date();inicio.setDate(inicio.getDate()-27);
    const desde=isoLocal(inicio),hasta=isoLocal();
    const datos=S.extras.filter(s=>s.tipo==='guiada'&&Atleta.es(s.foco)&&s.fecha>=desde&&s.fecha<=hasta);
    if(!datos.length)return '<p class="mut sm">El seguimiento de las rutinas guiadas de 20 min aparecerá cuando las uses.</p>';
    const terminadas=datos.filter(s=>s.completo),pendientes=[];
    const filas=Object.entries(Atleta.nombres).map(([id,t])=>{
      const todas=datos.filter(x=>x.foco===id).length,fin=terminadas.filter(x=>x.foco===id).length;
      if(!fin)pendientes.push(t);
      return `<div class="kline sm"><span>${t}</span><b>${fin} / ${todas}</b></div>`
    }).join('');
    return `<details><summary>Últimos 28 días · ${terminadas.length} de ${datos.length} sesiones completas</summary><p class="mut sm">Completas / registradas del plan de boxeo</p>${filas}<p class="mut sm">${pendientes.length?'Sin sesiones completas en '+pendientes.join(', ')+'.':'Has completado al menos una sesión de cada enfoque.'} El registro no incluye entrenamientos externos. Revisa la distribución con tu entrenador antes de cambiar tu semana.</p></details>`
  }
  function panel(){
    const g=UI.protocolo==='B'?'B':'A',r=ids.map(k=>resumen(k,g)),n=r.filter(x=>x.par).length;
    const ult=S.extras.filter(s=>Atleta.es(s.foco)).at(-1);
    return `<section id="rendimiento" class="card">
      <div class="kicker">Evaluación física</div><h2>Tus marcas</h2>${cobertura()}
      <p class="sm mut">Compara la primera y la última fecha de cada prueba. En tiempos, bajar es favorable. En distancias y aciertos, subir es favorable.</p>
      <div class="kopts">${['A','B'].map(x=>`<button data-act="rgrupo" data-g="${x}" aria-pressed="${x===g}">Protocolo ${x}</button>`).join('')}</div>
      <p class="sm">${n?`${r.filter(x=>x.mejor).length} de ${n} pruebas comparables con cambio favorable.`:'Faltan dos fechas comparables para evaluar cambios.'}</p>
      ${ids.map(k=>fila(k,g)).join('')}
      <p class="mut xs">Usa A para las condiciones iniciales y B si cambias de método. Una diferencia pequeña puede deberse al cronometraje. El resultado no acredita nivel competitivo ni demuestra qué causó el cambio.</p>
      ${ult?`<div class="r6coach"><b>${esc(ult.nombre)}</b><p class="sm">${Atleta.evaluar(ult.foco).razon}</p><button class="klink" data-act="arevisar" data-id="${esc(ult.id)}">Revisar sensaciones →</button></div>`:''}
      <button class="btn full ghost" data-act="aver">Ver plan de boxeo y preparación física</button>
      </section>`
  }
  const grupo=()=>UI.protocolo==='B'?'B':'A';
  function ficha(k){
    if(!ids.includes(k))return;
    const p=pruebas[k],g=grupo(),l=resumen(k,g).l,t=l.find(x=>x.fecha===isoLocal());
    modal(`<div class="row sb"><span class="kicker">Protocolo ${g}</span><button class="btn ghost sm" data-act="cerrar-modal">Cerrar</button></div>
      <h2>${p[0]}</h2><p class="sm">${p[3]}</p>
      <p class="mut sm">Registra una prueba supervisada por tu entrenador, tras calentar y sin molestias. Repite en condiciones similares, por ejemplo cada cuatro semanas.</p>
      <label class="f">Fecha<input id="rfecha" type="date" class="inp" value="${isoLocal()}" max="${isoLocal()}"></label>
      <label class="f">Marca (${p[1]})<input class="inp" inputmode="decimal" id="rvalor" value="${t?.valor??''}" placeholder="${k==='reaccion'?'0 a 10':'Resultado'}"></label>
      <button class="btn full" style="margin:12px 0" data-act="rguardar" data-k="${k}">Guardar marca</button>
      ${l.reverse().map(x=>`<div class="r6fila"><span>${x.fecha} · <b>${texto(k,x.valor)}</b></span><button class="klink" data-act="rborrar" data-k="${k}" data-fecha="${x.fecha}">Borrar</button></div>`).join('')}`)
  }
  function refrescar(){
    const el=$('#rendimiento');if(el)el.outerHTML=panel();
    const balance=$('#balance28');if(balance)balance.innerHTML=Semana.balance();
    Laboratorio.actualizar()
  }
  function escribir(datos){
    const anterior=lista();S.kage.marcas=datos;
    if(!guardar()){S.kage.marcas=anterior;return false}
    cerrarModal();refrescar();return true
  }
  function guardarMarca(k){
    const s=$('#rvalor').value.trim().replace(',','.'),fecha=$('#rfecha').value;
    const x={k,grupo:grupo(),valor:Number(s),fecha};
    if(!/^\d+(\.\d{1,2})?$/.test(s)||!valida(x)||fecha>isoLocal())return toast('Revisa la fecha, la unidad y el valor de la prueba.');
    const otros=lista().filter(y=>y.k!==k||y.fecha!==fecha||y.grupo!==x.grupo);
    const ok=()=>{if(escribir([...otros,x]))toast('Marca guardada')};
    if(otros.length!==lista().length)confirmar('¿Sustituir la marca de esa fecha y protocolo?',ok);else ok()
  }
  const acciones={rgrupo:d=>{UI.protocolo=d.g;refrescar()},rabrir:d=>ficha(d.k),rguardar:d=>guardarMarca(d.k),
    rborrar:d=>{const g=grupo();confirmar('¿Eliminar esta marca física?',()=>escribir(lista().filter(y=>y.k!==d.k||y.fecha!==d.fecha||y.grupo!==g)))},
    vcalor:()=>{S.kage.resaltar=S.kage.resaltar===false;guardar();Shinobi.refrescar()}};
  return {acciones,panel,pruebas,resumen,insignias,valida}
})();
