'use strict';
const Guiadas=(()=>{
  const grupos={
    min:{20:'20 min',30:'30 min',45:'45 min',60:'60 min'},
    foco:{general:'Cuerpo completo',piernas:'Piernas',core:'Core',movilidad:'Movilidad'},
    equipo:{libre:'Sin material',pesas:'Mancuernas',barra:'Barra'},
    energia:{suave:'Baja',normal:'Normal',alta:'Alta',pausa:'Molestias'}
  };
  const base={min:'20',foco:'general',equipo:'libre',energia:'normal'};
  let op=null,plan=null;
  const nombres={
    movilidad_brazos:'Círculos de brazos',marcha_alta:'Marcha en el sitio',sentadilla:'Sentadilla',talones:'Elevación de talones',
    dead_bug:'Dead bug',bird_dog:'Bird dog',silla:'Sentadilla isométrica',balanceo_munecas:'Balanceo de muñecas',
    retracciones_escapulares:'Retracción escapular',ytw_pie:'Movilidad Y-T-W',toques_hombro:'Toques de hombro en plancha',
    curl_martillo:'Curl martillo',remo_inclinado_bilateral:'Remo con mancuernas',encogimientos_escap:'Retracción en barra',
    plancha_lateral:'Plancha lateral alternada',bicicleta:'Bicicleta lenta',plank_rkc:'Plancha corta'
  };
  function generar(o){
    const min=+o.min;
    const especiales={pesas:['curl_martillo','remo_inclinado_bilateral'],barra:['encogimientos_escap'],libre:[]};
    const porFoco={general:['sentadilla','bird_dog','talones','dead_bug','toques_hombro','marcha_alta'],piernas:['sentadilla','talones','marcha_alta','silla'],core:['bird_dog','dead_bug','bicicleta','plancha_lateral'],movilidad:['movilidad_brazos','balanceo_munecas','marcha_alta','ytw_pie']};
    const reciente=S.extras.filter(x=>x.tipo==='guiada'&&x.foco===o.foco).slice(-2);
    const parcial=reciente.length&&reciente.at(-1).completo===false;
    const descarga=esDescarga(semanaCiclo().semana),ligero=descarga||parcial||o.energia==='suave'||o.foco==='movilidad';
    const trabajo=ligero?20:o.energia==='alta'&&reciente.length===2&&reciente.every(x=>x.completo)?35:30;
    const motivo=descarga?'Semana de descarga':parcial?'Tu última sesión quedó parcial':ligero?'Ritmo suave':trabajo===35?'Completaste dos sesiones con este enfoque':'Ritmo base';
    const lista=[...porFoco[o.foco]];
    if(o.foco==='general'&&!ligero)lista.splice(1,0,...especiales[o.equipo]);
    if(ligero)for(let i=0;i<lista.length;i++)if(['silla','toques_hombro','plancha_lateral'].includes(lista[i]))lista[i]='movilidad_brazos';
    const segs=[],cal=['marcha_alta','movilidad_brazos','marcha_alta','ytw_pie','marcha_alta'];
    for(let i=0;i<min;i++){
      const inicio=i<5,fin=i>=min-3,fig=inicio?cal[i]:fin?['marcha_alta','movilidad_brazos','marcha_alta'][i-min+3]:lista[(i-5)%lista.length];
      const dur=inicio||fin?30:['silla','encogimientos_escap','plancha_lateral'].includes(fig)?Math.min(20,trabajo):trabajo;
      segs.push({tipo:'work',etq:inicio?'Calentamiento':fin?'Vuelta a la calma':'Movimiento',combo:nombres[fig],fig,dur,ronda:i+1,total:min,cardio:1,principal:!inicio&&!fin,info:'A tu ritmo · pausa cuando lo necesites'});
      segs.push({tipo:'rest',etq:'Descanso',dur:60-dur,ronda:i+1,total:min,info:'Respira con calma'});
    }
    segs.forEach((s,i)=>{if(s.tipo==='rest'&&segs[i+1])s.info='Sigue · '+segs[i+1].combo});
    return {id:uid('g'),nombre:grupos.foco[o.foco],foco:o.foco,min,trabajo,motivo,lista,segs,i:0,transcurrido:0,segundos:0,hechos:{},saltos:0};
  }
  function editor(){
    if(S.kage.temporizador)return continuar();
    op??={...base,...S.kage.opciones};
    if(!Entrenador.equipo()[op.equipo])op.equipo='libre';
    plan=generar(op);
    const opciones=(key,title)=>`<div class="kfield"><b>${title}</b><div class="kopts">${Object.entries(grupos[key]).filter(([k])=>key!=='equipo'||k==='libre'||Entrenador.equipo()[k]).map(([k,t])=>`<button aria-pressed="${op[key]===k}" data-act="kop" data-k="${key}" data-id="${k}">${t}</button>`).join('')}</div></div>`;
    modal(`<div class="row sb"><h2>A tu medida</h2><button class="btn ghost sm" data-act="cerrar-modal">Cerrar</button></div>
      ${opciones('min','Tiempo disponible')}${opciones('foco','Enfoque')}${opciones('energia','¿Cómo te sientes?')}
      ${op.energia==='pausa'?'<div class="card">Deja la sesión para otro momento. Puedes marcar un descanso en Hoy.</div>':`
      ${op.foco==='general'&&plan.trabajo>20?opciones('equipo','Equipo disponible'):''}
      <div class="kpreview"><b>${plan.motivo} · ${plan.min} min</b><p>5 min de calentamiento, ${plan.min-8} min de bloques y 3 min de vuelta a la calma. Hasta ${plan.trabajo} s de movimiento por minuto. Descansa el resto.</p>
      ${plan.lista.map(k=>`<div class="kline">${nombres[k]}</div>`).join('')}</div>
      <button class="btn full" data-act="kstart" ${S.activa?'disabled':''}>Empezar sesión guiada</button>${S.activa?'<p>Termina antes la misión abierta.</p>':''}`}`)
  }
  function pendiente(){const p=S.kage.temporizador;return !p?'':`<div class="card"><h3>${esc(p.nombre)} · sesión pendiente</h3><p class="sm">Minuto ${Math.floor(p.i/2)+1} de ${p.min}. Retoma desde la última pausa.</p><div class="grid2"><button class="btn" data-act="kseguir">Continuar</button><button class="btn ghost" data-act="kcancelar">Descartar</button></div></div>`}
  function mensaje(s,p){
    if(s.tipo==='rest')return S.kage.coach==='tactico'?s.info:'Descanso';
    if(S.kage.coach==='tactico')return s.combo+', '+Math.ceil(s.dur)+' segundos';
    if(S.kage.coach==='guerrero')return 'Vamos. '+s.combo;
    const frases=['A tu ritmo.','Mantén el control.','Respira sin prisa.','Cuida la postura.'];
    return s.combo+(s.ronda%3===1?'. '+frases[Math.floor(s.ronda/3)%frases.length]:'');
  }
  function continuar(){
    if(S.activa)return toast('Termina la misión activa primero.');if(S.kage.temporizador?.atleta&&Entrenador.hoy()?.dolor)return toast('Has registrado molestias. Deja la sesión para otro día.');
    const p=S.kage.temporizador;if(!p)return;
    cerrarModal();const baseIndex=p.i,anterior=p.transcurrido;
    const segs=clone(p.segs.slice(p.i));segs[0].dur=Math.max(.1,segs[0].dur-anterior);
    let ultimo=-1;
    Timer.abrir({titulo:p.nombre, segs, baseIndex,cantidad:p.segs.length, hooks:{
      seg(s,sq){sq.guardarTiempo=()=>{p.transcurrido=Math.min(p.segs[p.i].dur,Math.max(0,sq.el()+(sq.i?0:anterior)));guardar()};p.i=baseIndex+sq.i;p.transcurrido=sq.i?0:anterior;guardar();if(!sq.atrasado&&!s.ordenes)Voz.decir(mensaje(s,p),{prio:2})},
      tick(s,t,r,sq){if(s.ordenes)Atleta.senal(s,t+(sq.i?0:anterior),sq);const sec=Math.floor(t);p.transcurrido=Math.min(p.segs[p.i].dur,t+(sq.i?0:anterior));if(sec!==ultimo&&sec%5===0){ultimo=sec;guardar()}},
      sec(s,r){if(r===3)Sonido.pip(false)},
      finSeg(s,t,auto,sq){
        const efectivo=Math.min(t,s.dur)+(sq.i?0:anterior);
        p.segundos+=efectivo;
        if(s.tipo==='work'){
          if(s.principal&&efectivo>=p.segs[p.i].dur*.8)p.hechos[s.fig]=(p.hechos[s.fig]||0)+1;
          if(!auto&&efectivo<p.segs[p.i].dur*.8)p.saltos++;
        }
      },
      fin(completo){
        const ejercicios=Object.entries(p.hechos).map(([fig,bloques])=>({fig,nombre:nombres[fig]||Atleta.ejercicios[fig]?.[0]||Movimiento.name(fig),bloques}));
        const n=ejercicios.reduce((a,b)=>a+b.bloques,0),xp=n?Math.min(150,10+n*3):0;
        if(n&&p.atleta)Timer.cfg.alSalir=()=>Atleta.revisar(p.id);if(n&&completo&&!p.saltos)Timer.cfg.premio=xp;if(n)S.extras.push({id:p.id,fecha:isoLocal(),ts:Date.now(),tipo:'guiada',foco:p.foco,nivel:p.nivel,nombre:p.nombre,segundos:Math.round(p.segundos),ejercicios,xp,completo:!!completo&&!p.saltos});
        delete S.kage.temporizador;
        Timer.cfg.finTxt=guardar()?(n?`${n} bloques · +${xp} XP`:'Sin bloques principales completados'):'No guardado. Exporta tu historial.';
      }
    }})
  }
  function orden(t){
    t=t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');const sq=Timer.sq;
    if(sq&&!sq.fin){
      if(/pausa|parar/.test(t)&&!sq.pausado||/continua|reanuda|seguir/.test(t)&&sq.pausado){ACT['tm-pausa']();return}
      if(/siguiente/.test(t)){sq.saltar();return}
      if(/hecho|listo/.test(t)&&sq.seg.dur==null&&!sq.pausado){ACT['tm-hecho']();return}
      if(/tiempo|cuanto/.test(t)){const r=sq.seg.dur==null?sq.el():sq.seg.dur-sq.el();Voz.decir(Math.ceil(r)+' segundos',{prio:2});return}
    }else if(S.activa?.paso==='fuerza'&&/registr|anota/.test(t)){
      const letras='cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis diecisiete dieciocho diecinueve veinte'.split(' ');
      const n=Number(t.match(/\b\d+\b/)?.[0])||letras.findIndex(x=>t.split(/\W+/).includes(x));
      const i=S.activa.fuerza.findIndex(e=>e.series.some(x=>!x.hecha)),e=S.activa.fuerza[i];
      if(e&&n>0&&n<=300){const j=e.series.findIndex(x=>!x.hecha);confirmar(`¿Anotar ${n} ${e.medida} en ${e.nombre}, serie ${j+1}?`,()=>{e.series[j].valor=n;ACT.serie({e:i,s:j})});return}
    }
    toast('No reconocí una orden disponible.')
  }
  function escuchar(){
    const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R)return;
    try{const rec=new R();rec.lang='es-EC';rec.continuous=false;rec.onresult=e=>orden(e.results[0][0].transcript);rec.onerror=()=>toast('Micrófono no disponible. Usa los controles de pantalla.');rec.start();toast('Escuchando una orden…')}
    catch{toast('No se pudo activar el micrófono.')}
  }
  window.addEventListener('pagehide',()=>{if(S?.kage.temporizador&&Timer.sq)Timer.sq.guardarTiempo?.()});
  function preparar(s){op={...base,...S.kage.opciones,...(s.foco==='movilidad'&&Semana.activo()?{min:'20'}:{}),foco:s.foco,energia:s.energia||'normal'};editor()}
  return {preparar,generar,pendiente,orden,acciones:{
    kplan:editor,kop:d=>{op[d.k]=d.id;editor()},kstart:()=>{if(!plan||S.activa||op.energia==='pausa')return;S.kage.opciones={...op};S.kage.temporizador=plan;continuar()},
    kseguir:continuar,kcancelar:()=>confirmar('¿Descartar esta sesión guiada?',()=>{delete S.kage.temporizador;guardar();render()}),
    kvoz:()=>{if(!S.kage.vozInfo)confirmar('Tu navegador puede enviar la voz a su servicio de reconocimiento. ¿Activar el micrófono para una orden?',()=>{S.kage.vozInfo=true;guardar();escuchar()});else escuchar()}
  }}
})();
