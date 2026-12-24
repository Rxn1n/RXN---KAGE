'use strict';
// El calendario decide la propuesta. Cada misión conserva una copia de su configuración.
const Semana=(()=>{
  const base=['casaA','movilidad','casaB','libre','casaC','atPies','libre'];
  const nombres={casaA:'Fuerza y postura',casaB:'Piernas y equilibrio',casaC:'Fuerza y coordinación'};
  const fases=['Adaptación','Desarrollo','Rapidez y control','Recuperación'];
  const es=k=>Object.hasOwn(nombres,k);
  const activo=()=>Entrenador.plan().some(es);
  const fase=(d=new Date())=>1+Math.floor(Math.max(0,diasEntre(lunesDe(parseISO(S.ajustes.inicioCiclo)),d))/7)%4;
  const fecha=i=>{const d=lunesDe(new Date());d.setDate(d.getDate()+i);return isoLocal(d)};
  const ayer=()=>{const d=new Date();d.setDate(d.getDate()-1);return isoLocal(d)};
  const fuerzaHecha=s=>s.fuerza?.some(e=>e.series.some(a=>a.hecha));
  const ultimo=k=>S.sesiones.filter(x=>x.casa===k&&x.fecha<=isoLocal()&&fuerzaHecha(x)).sort((a,b)=>a.fecha.localeCompare(b.fecha)).at(-1);
  function ajustar(k){
    if(!activo())return null;
    const reciente=S.sesiones.filter(s=>s.fecha===ayer()&&fuerzaHecha(s));
    if(es(k)&&(reciente.length||S.extras.some(s=>s.fecha===ayer()&&['general','piernas','atBase'].includes(s.foco))))
      return {foco:'movilidad',energia:'suave',motivo:'Ayer registraste fuerza. Hoy puedes hacer movilidad suave o descansar.'};
    if(k==='atPies'&&(fase()===4||reciente.some(s=>s.esfuerzo==='dificil'||Rincon.exigente(s))))
      return {foco:'movilidad',energia:'suave',motivo:'Esta semana conviene priorizar la recuperación. Puedes descansar.'};
    if(es(k))return {foco:k,motivo:criterio(k).razon};
    return null
  }
  function criterio(k,f=fase()){
    const u=ultimo(k),prev=u&&diasEntre(parseISO(u.fecha),new Date())<=14?u:null;
    const leve=f===4||prev&&(Rincon.exigente(prev)||prev.esfuerzo==='dificil'||!pasoHecho(prev,'fuerza'));
    const avance=!leve&&f>1&&prev?.esfuerzo==='control'&&pasoHecho(prev,'fuerza')&&!prev.descarga;
    const razon=f===4?'Semana de recuperación. Menos series, asaltos cortos y más pausa.':leve?'En la misión anterior quedó fuerza pendiente o marcaste un bloque exigente. Hoy se reduce el volumen.':
      avance&&f===3?'Tras tu sesión con control, practica una subida ágil sin salto, antes del trabajo más lento.':
      avance?'Tras tu sesión con control, se propone una serie adicional de piernas. Mantén la carga.':
      'Dos series por ejercicio. Practica con control y termina antes de perder la técnica.';
    return Ciclo.ajustar({f,leve:!!leve,avance:!!avance,razon})
  }
  const opciones=()=>({barra:false,saco:false,pesas:!!Entrenador.equipo().pesas,cuerda:S.kage.cuerdaReal!==false});
  function crear(k,o=opciones(),f=fase()){
    if(!es(k))throw Error('Día sin misión');
    const eq=Entrenador.equipo(),barra=!!(o.barra&&eq.barra),pesas=!!(o.pesas&&eq.pesas),saco=!!(o.saco&&eq.saco);
    const {leve,avance,razon,enfoque}=criterio(k,f),n=leve?1:2;
    function ficha(fig,nombre,rango,notas,op={}){
      const carga=op.peso?'mancuerna':'peso_corporal',ejId=op.id||fig;
      return {ejId,baseId:ejId,fig,nombre,rango,notas,medida:op.seg?'s':'reps',porLado:!!op.lado,descanso:op.pausa||90,carga,tempo:null,habilidad:false,
        series:Array.from({length:op.n||n},(_,i)=>({n:i+1,valor:null,kg:null,rir:null,hecha:false}))}
    }
    const sent=ficha('sentadilla','Sentadilla sin carga',[8,10],'Recorrido cómodo, pies apoyados y rodillas alineadas.',{n:avance&&f===2?3:n});
    const bis=ficha('bisagra','Bisagra de cadera',[8,10],'Cadera hacia atrás y tronco estable. Practica sin carga.');
    const emp=ficha('flexion_pared','Flexión en pared',[8,12],'Usa una pared firme. Controla la vuelta.');
    const traccion=barra?ficha('dominadas_pronadas','Dominadas estrictas',[1,3],'Solo si ya las dominas con margen. Sin lastre ni balanceos. Baja con control.',{pausa:120,id:'casa_dominada'}):
      pesas?ficha('remo_inclinado_bilateral','Remo con mancuernas',[8,10],'Usa carga ligera y mantén la espalda estable.',{peso:true}):
      ficha('ytw_pie','Control de hombros en Y, T y W',[5,8],'Recorrido cómodo sin pesas.');
    const hombros=pesas?ficha('press_unilateral','Press con mancuerna ligera',[6,8],'Una mano a la vez. No arquees la espalda.',{peso:true,lado:true}):
      ficha('retracciones_escapulares_pie','Retracciones de pie',[8,10],'Relaja el cuello y mueve suavemente los hombros.');
    const talones=ficha('talones','Elevación de talones',[10,12],'Usa apoyo estable y baja con control.',{pausa:60});
    const equilibrio=ficha('marcha_alta','Marcha con pausa',[5,6],'Pausa un instante en cada apoyo. Usa una pared si lo necesitas.',{id:'casa_equilibrio',lado:true,pausa:60});
    const lateral=ficha('paso_lateral','Pasos laterales',[5,8],'Pasos cortos. Frena con equilibrio.',{lado:true,pausa:60});
    const rapido=ficha('impulso','Subida ágil sin salto',[3,4],'Sube con agilidad sin despegar los pies. Para si pierdes control.',{n:1});
    const fuerza={casaA:[sent,traccion,bis,emp,hombros,talones],casaB:[equilibrio,sent,emp,bis,traccion,talones],casaC:[lateral,bis,traccion,sent,emp,hombros]}[k];
    if(avance&&f===3)fuerza.unshift(rapido);
    const cal=[['marcha_alta','Marcha cómoda','3 min'],['movilidad_brazos','Movilidad de hombros','2 min'],['paso_lateral','Desplazamientos suaves','2 min'],['bisagra','Ensayo de bisagra','1 min'],['sentadilla','Ensayo de sentadilla con pausas','2 min']].map(([id,nombre,det])=>({id,nombre,det,hecho:false}));
    const absEj={casaA:[['Dead bug',5],['Bird dog',5],['Plancha lateral',12,'s']],casaB:[['Bird dog',5],['Dead bug',6],['Plancha lateral',10,'s']],casaC:[['Plancha lateral',12,'s'],['Dead bug',5],['Bird dog',5]]};
    const rutina={nombre:'Estabilidad del tronco',rondas:n,ejercicios:absEj[k].map(([nombre,objetivo,medida='reps'])=>({nombre,medida,objetivo,por_lado:true}))};
    const sacoDatos={...sacoVacio(),nombre:'Boxeo técnico',bloqueId:'casa',estilo:'tecnico',modo:saco?'saco':'sombra',combosLista:['1','1-2'],giro:0,asaltosPlan:leve?2:3,asaltoS:leve?60:120,descansoS:60,terminado:false};
    return {...(enfoque?{enfoque}:{}),id:uid('casa'),fecha:isoLocal(),inicio:Date.now(),fin:null,casa:k,diaId:k,nombreDia:nombres[k],mision:k.slice(-1),semana:f,ciclo:semanaCiclo().ciclo,
      paso:'cal',cal,fuerza,saco:sacoDatos,abs:{rutinaId:k,rutina,nombre:rutina.nombre,rondasPlan:n,rondasHechas:0,giro:0},emom:null,notas:'',peso:null,descarga:leve,lluvia:false,
      material:{barra,pesas,saco,cuerda:!!o.cuerda},cuerdaMin:leve?4:6,razon}
  }
  function tiempos(s){
    const sc=s.saco,r=s.abs.rutina,ab=r.ejercicios.reduce((a,e)=>a+2*e.objetivo*(e.medida==='s'?1:3),0);
    const calc=j=>s.fuerza.reduce((a,e)=>a+e.series.length*(e.descanso+e.rango[j]*3*(e.porLado?2:1)),0)-s.fuerza.at(-1).descanso;
    const otros=600+sc.asaltosPlan*sc.asaltoS+(sc.asaltosPlan-1)*sc.descansoS+s.cuerdaMin*60+(ab+40)*r.rondas+(r.rondas-1)*60;
    return [Math.floor((otros+calc(0))/60),Math.ceil((otros+calc(1))/60)]
  }
  const dur=s=>tiempos(s).join('–')+' min';
  const cerrar='<button class="btn sm ghost" data-act="cerrar-modal">Cerrar</button>';
  const etiqueta=k=>nombres[k]||Atleta.nombres[k]||({movilidad:'Movilidad suave',general:'Cuerpo completo',piernas:'Piernas',core:'Tronco',libre:'Descanso'})[k];
  const detalle=k=>es(k)?dur(crear(k)):k==='libre'?'Libre':Atleta.es(k)||k==='movilidad'?'20 min':'Ajustable';
  const libre=()=>!S.activa&&!Timer.sq&&!S.kage.reloj&&!S.kage.temporizador&&!S.kage.crono;
  let revision=null;
  function ver(){
    const f=fase(),plan=activo()?Entrenador.plan():base;
    modal(`<div class="row sb"><span class="kicker">Preparación en casa</span>${cerrar}</div><h2>Tu semana</h2>
      <div class="sem-fase"><b>Semana ${f} de 4 · ${fases[f-1]}</b><div class="sem-fases">${fases.map((n,i)=>`<i class="${i+1===f?'actual':''}"></i>`).join('')}</div><small>${fases.join(' → ')}</small></div>
      <button class="klink" data-act="c11ver">Mi ciclo · Objetivo y ritmo →</button><div class="sem-tab">${plan.map((k,i)=>`<button class="${fecha(i)===isoLocal()?'hoy':''}" data-act="s8dia" data-i="${i}"><span>${DIAS[(i+1)%7].slice(0,3)} ${parseISO(fecha(i)).getDate()}</span><b>${etiqueta(k)}</b><small>${detalle(k)} ›</small></button>`).join('')}</div>
      <p class="mut sm">Hoy puede cambiar según tu descanso y tu historial. En los días de fuerza, el boxeo va antes de la cuerda y los abdominales. Si pierdes una sesión, continúa con el día que toca. Cuenta también el entrenamiento del club.</p>
      ${!activo()?'<button class="btn full" data-act="s8activar">Usar semana en casa</button>':'<button class="btn ghost full" data-act="dsemana">Editar días y equipo</button>'}
      ${activo()&&S.kage.antesCasa?'<button class="btn ghost full sem-volver" data-act="s8volver">Recuperar semana anterior</button>':''}`)
  }
  function dia(i){
    if(!Number.isInteger(i)||i<0||i>6)return;
    const k=(activo()?Entrenador.plan():base)[i],iniciar=activo()&&fecha(i)===isoLocal()&&Entrenador.sugerir().foco===k&&libre()&&k!=='libre';
    if(es(k)){revision=opciones();return previa(k,!iniciar)}
    modal(`<div class="row sb"><span class="kicker">${fechaCorta(fecha(i))}</span>${cerrar}</div><h2>${etiqueta(k)}</h2>
    <p>${k==='libre'?'Día sin entrenamiento programado.':k==='atPies'?'20 min de coordinación, respuesta a señales y pasos cortos con pausas.':'Rutina guiada. Ajusta el tiempo y trabaja a un ritmo cómodo.'}</p>
    ${iniciar?'<button class="btn full" data-act="dguiada">Preparar rutina</button>':''}<button class="btn ghost full sem-volver" data-act="s8ver">Volver a la semana</button>`)
  }
  function previa(k,lectura=false){
    if(!es(k))return;
    const s=crear(k,revision),sc=s.saco,eq=Entrenador.equipo();
    const check=(key,txt)=>`<button class="sem-check" data-act="s8op" data-k="${key}" data-id="${k}" aria-pressed="${s.material[key]}"><i>${s.material[key]?'✓':'+'}</i><span>${txt}</span></button>`;
    modal(`<div class="row sb"><span class="kicker">${lectura?'Vista previa':'Sesión de hoy'} · ${dur(s)}</span>${cerrar}</div>
      <h2>${s.nombreDia}</h2><p class="sm">${s.razon}</p>${Ciclo.indicacion(s)}
      ${lectura?'':`<h3>Material de hoy</h3><div class="sem-equipo">
      ${eq.pesas?check('pesas','Mancuernas ligeras con técnica supervisada'):''}
      ${eq.barra?check('barra','Un adulto comprobó el montaje de la barra y domino las dominadas sin balanceos ni lastre.'):''}
      ${eq.saco?check('saco','Saco con supervisión, vendas y guantes. Solo técnica suave y sin contacto con personas.'):''}
      ${check('cuerda','Tengo cuerda y espacio despejado. Sin ella haré pasos sin salto.')}</div>`}
      <div class="sem-res"><b>01 · Calentamiento</b><span>10 min</span><b>02 · Fuerza</b><span>${statsSesion(s).total} series</span></div>
      ${s.fuerza.map(e=>`<div class="kline sm"><span>${e.nombre}</span><b>${e.series.length} × ${rangoTxt(e.rango,e.medida)}${e.porLado?' / lado':''}</b></div>`).join('')}
      <div class="sem-res"><b>03 · Boxeo en ${sc.modo}</b><span>${sc.asaltosPlan} × ${fmt(sc.asaltoS)}</span><b>04 · ${s.material.cuerda?'Cuerda':'Pasos sin salto'}</b><span>${s.cuerdaMin} min</span><b>05 · Abdomen</b><span>${s.abs.rondasPlan} vuelta${s.abs.rondasPlan>1?'s':''}</span></div>
      <p class="mut xs">Duración estimada con descansos. Tómate tiempo para cambiar de bloque. Si hay dolor o mareo, detente y avisa a un adulto de confianza.</p>
      ${lectura?'':`<button class="btn full" data-act="s8inicio" data-k="${k}">Empezar misión</button>`}
      <button class="btn ghost full sem-volver" data-act="s8ver">Ver semana</button>`)
  }
  function iniciar(k){
    if(!revision||!libre()||!es(k)||Entrenador.sugerir().foco!==k)return toast('Revisa la propuesta de hoy.');
    const s=crear(k,revision);S.activa=s;
    if(!guardar()){S.activa=null;return}
    revision=null;cerrarModal();UI.vista='sesion';Wake.on();window.scrollTo(0,0);render()
  }
  function valorar(s){
    return `<section class="card"><h3>¿Cómo terminó la fuerza?</h3><p class="sm mut">La próxima sesión de este tipo tendrá en cuenta tu respuesta.</p><div class="kopts">${Object.entries({control:'Con control',normal:'Normal',dificil:'Exigente'}).map(([k,t])=>`<button data-act="s8esfuerzo" data-k="${k}" aria-pressed="${s.esfuerzo===k}">${t}</button>`).join('')}</div></section>`
  }
function cinta(k){
    const f=fase();
    return `<div class="sem-info"><span>S${f} · ${fases[f-1]}</span><b>${dur(crear(k))} aprox.</b></div><div class="sem-orden">Fuerza → Boxeo → Cuerda → Abdomen</div>`
  }
  function enlace(icon){
    return `<button class="vopcion" data-act="s8ver"><span class="vnumero">${icon('tiempo',21)}</span><span><b>Semana en casa</b><small>${activo()?'Ver los 7 días y el ciclo':'Probar el nuevo plan de 7 días'}</small></span>${icon('flecha',17)}</button>
    ${activo()?`<details class="sem-otros"><summary>Otras rutinas</summary><button class="klink" data-act="kplan">Entrenamiento a medida</button><button class="klink" data-act="aver">Plan guiado de 20 min</button></details>`:''}`
  }
  function boxeo(s){
    const sc=s.saco;
    return `<section class="card"><span class="kicker">Cardio · 1 de 2</span><h2>Boxeo en ${sc.modo}</h2>
      <p class="sm">${sc.asaltosPlan} asaltos de ${fmt(sc.asaltoS)} · ${fmt(sc.descansoS)} de pausa entre asaltos.</p>
      <p class="mut sm">${sc.modo==='saco'?'Con supervisión y protección. Si falta alguna, cambia a sombra.':'Sombra sin pesas ni contacto.'} Mantén un ritmo cómodo. Detente si pierdes el control.</p>
      ${sc.modo==='saco'&&!sc.asaltosHechos?'<button class="klink sem-volver" data-act="s8sombra">Cambiar a sombra</button>':''}
      ${sc.terminado?'<p>Asaltos completos.</p>':'<button class="btn full" data-act="saco-start">'+(sc.asaltosHechos?'Reiniciar asaltos':'Empezar asaltos')+'</button>'}
      <div class="set-line"><label>Asaltos hechos</label>${stepper('saco-adj',sc.asaltosHechos+'/'+sc.asaltosPlan,'data-k="asaltosHechos"')}</div>
      <div class="mut sm">Esfuerzo percibido · 1 muy fácil, 10 máximo</div><div class="rpe">${Array.from({length:10},(_,i)=>`<button class="${sc.rpe===i+1?'on':''}" data-act="rpe" data-n="${i+1}">${i+1}</button>`).join('')}</div></section>`
  }
  function balance(){
    const d=new Date();d.setDate(d.getDate()-27);const inicio=isoLocal(d),fin=isoLocal();
    const datos=[...S.sesiones,...S.extras].filter(x=>x.fecha>=inicio&&x.fecha<=fin);
    const dias=fn=>new Set(datos.filter(fn).map(x=>x.fecha)).size;
    const trabajo=(s,re)=>s.fuerza?.some(e=>re.test(e.fig||e.ejId)&&e.series.some(x=>x.hecha))||s.ejercicios?.some(e=>re.test(e.fig)&&e.bloques>0);
    const consultas=[
      ['Fuerza','Series de fuerza',fuerzaHecha],
      ['Potencia','Subidas rápidas',x=>trabajo(x,/^impulso$/),'salto'],
      ['Velocidad','Ritmo de pies',x=>trabajo(x,/boxer_skip|rodillas_altas/),'velocidad'],
      ['Agilidad','Pasos laterales',x=>trabajo(x,/paso_lateral/),'cambio'],
      ['Resistencia','Cardio o asaltos',x=>x.saco?.asaltosHechos||x.tipo==='cardio'&&x.activo>0||x.foco==='atFondo','fondo'],
      ['Coordinación','Boxeo o cuerda',x=>x.saco?.asaltosHechos||trabajo(x,/sombra|saltar_cuerda|combo:/)],
      ['Movilidad','Trabajo de movilidad',x=>x.foco==='movilidad'||x.extraId==='movilidad'],
      ['Reacción','Sesión de señales completa',x=>['atPies','atBox'].includes(x.foco)&&x.completo,'reaccion'],
      ['Equilibrio','Marcha con pausa',x=>x.fuerza?.some(e=>e.ejId==='casa_equilibrio'&&e.series.some(y=>y.hecha))],
      ['Estabilidad','Trabajo de tronco',x=>x.abs?.rondasHechas||trabajo(x,/bird_dog|dead_bug|plancha_lateral/)]
    ];
    const grupo=UI.protocolo==='B'?'B':'A';
    const serie=consultas.map(([t,metodo,fn,id])=>{
      const n=dias(fn),r=id&&Rendimiento.resumen(id,grupo,(S.kage.marcas||[]).filter(x=>x.fecha>=inicio&&x.fecha<=fin));
      const delta=r?.par?` · ${r.cambio>0?'+':''}${r.cambio} ${Rendimiento.pruebas[id][1]}`:'';
      return {n,t,metodo,delta}
    });
    const max=Math.max(1,...serie.map(x=>x.n)),faltan=serie.filter(x=>!x.n).map(x=>x.t.toLowerCase());
    const min=datos.reduce((a,x)=>a+(x.saco?.asaltosHechos||0)*(x.saco?.asaltoS||0)+(x.tipo==='cardio'?x.activo||0:0),0);
    return `<section class="card sem-balance"><span class="kicker">Últimos 28 días · Protocolo ${grupo}</span><h2>Preparación atlética</h2>
    <div class="sem-totales"><b>${dias(fuerzaHecha)}<small>días de fuerza</small></b><b>${Math.round(min/60)} min<small>asaltos y cardio activo</small></b></div>
    <p class="sm mut">Días con actividad registrada por área. Una sesión puede trabajar varias. Las barras se comparan con tu área más frecuente.</p>
    ${serie.map(({t,metodo,n,delta})=>`<div class="sem-dato"><span><b>${t}</b><small>${metodo}${delta}</small></span><i><em style="width:${100*n/max}%"></em></i><b>${n}</b></div>`).join('')}
    <p class="sm">${!datos.length?'Tus sesiones aparecerán aquí cuando las guardes.':faltan.length?'Sin actividad identificada en '+faltan.join(', ')+'.':'Hay actividad en las diez áreas.'}</p>
    <small class="mut">Las barras indican práctica. Solo las cifras con unidades junto a un ejercicio comparan marcas de dos fechas en este periodo. Las marcas históricas aparecen abajo.</small></section>`
  }

  const acciones={s8sombra:()=>{if(!S.activa?.casa||Timer.sq||S.kage.reloj||S.activa.saco.asaltosHechos)return;S.activa.saco.modo='sombra';S.activa.material.saco=false;guardar();render()},s8ver:ver,s8dia:d=>dia(+d.i),s8inicio:d=>iniciar(d.k),
    s8op:d=>{if(!revision||!['barra','saco','pesas','cuerda'].includes(d.k)||!es(d.id))return;revision[d.k]=!revision[d.k];previa(d.id)},
    s8esfuerzo:d=>{if(S.activa?.casa&&['control','normal','dificil'].includes(d.k)){S.activa.esfuerzo=d.k;if(S.activa.cargas)S.activa.cargas.fuerza=d.k;guardar();render()}},
    s8activar:()=>{if(activo())return;S.kage.antesCasa=Entrenador.plan().slice();S.kage.plan=base.slice();guardar();cerrarModal();render()},
    s8volver:()=>{if(!S.kage.antesCasa)return;S.kage.plan=S.kage.antesCasa;delete S.kage.antesCasa;guardar();cerrarModal();render()}
  };
  function abrir(k){revision=opciones();previa(k)}
  return {balance,cinta,enlace,boxeo,base,nombres,es,activo,ajustar,crear,fase,fases,criterio,dur,acciones,abrir,valorar}
})();
