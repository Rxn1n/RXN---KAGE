'use strict';
// Objetivo opcional para Semana en casa. Las decisiones son locales y se explican al mostrar la misión.
const Ciclo=(()=>{
  const opciones={
    boxeo:{titulo:'Boxeo técnico',bloque:'saco',meta:'Conservar el equilibrio al volver a la guardia.',pasos:[
      'Relaja los hombros y vuelve a la guardia sin perder la postura.',
      'Recupera la guardia entre movimientos sin contener la respiración.',
      'Alterna momentos de pausa y movimiento sin perder el equilibrio.',
      'Baja el ritmo y comprueba que vuelves a una posición cómoda.']},
    fuerza:{titulo:'Fuerza y control',bloque:'fuerza',meta:'Mantener la misma técnica de la primera a la última repetición.',pasos:[
      'Elige un recorrido cómodo y repítelo sin balanceos.',
      'Controla la bajada y mantén una respiración fluida.',
      'Compara la postura de la primera repetición con la última.',
      'Usa la versión sencilla y repasa el recorrido con calma.']},
    pies:{titulo:'Agilidad y ritmo',bloque:'cuerda',meta:'Sostener un ritmo regular con apoyos suaves.',pasos:[
      'Encuentra un ritmo cómodo con apoyos cortos y suaves.',
      'Conserva el mismo ritmo al reanudar cada intervalo.',
      'Mantén los apoyos suaves al cambiar de ritmo. Puedes hacer pasos sin salto.',
      'Usa apoyos suaves a un ritmo cómodo. Puedes hacer pasos sin salto.']},
    tronco:{titulo:'Estabilidad',bloque:'abs',meta:'Controlar el tronco mientras respiras con naturalidad.',pasos:[
      'Busca una postura cómoda y respira sin forzar.',
      'Mantén el tronco estable mientras mueves las extremidades.',
      'Cambia de lado despacio y conserva el equilibrio.',
      'Acorta el recorrido y comprueba que respiras con comodidad.']}
  };
  const ritmos={base:'Mantener la base',adaptar:'Progresión gradual'};
  const notas={control:'Con control',practica:'En práctica'};
  const valida=p=>!!p&&typeof p==='object'&&typeof p.clave==='string'&&Object.hasOwn(opciones,p.clave)&&typeof p.ritmo==='string'&&Object.hasOwn(ritmos,p.ritmo);
  const objetivo=()=>valida(S.kage.objetivo)?S.kage.objetivo:null;
  const validaFicha=p=>valida(p)&&Number.isInteger(p.semana)&&p.semana>=1&&p.semana<=4&&Number.isInteger(p.pauta)&&p.pauta>=1&&p.pauta<=4&&(p.nota==null||typeof p.nota==='string'&&Object.hasOwn(notas,p.nota));
  const sumar=(f,n)=>{const d=parseISO(f);d.setDate(d.getDate()+n);return isoLocal(d)};
  function periodo(hoy=isoLocal()){
    const base=isoLocal(lunesDe(parseISO(S.ajustes.inicioCiclo)));
    const dias=Math.max(0,diasEntre(parseISO(base),parseISO(hoy))),indice=Math.floor(dias/28);
    const inicio=sumar(base,28*indice);
    return {inicio,fin:sumar(inicio,27),indice:indice+1,semana:1+Math.floor((dias%28)/7)}
  }
  function trabajado(s){
    if(!validaFicha(s.enfoque))return false;
    switch(opciones[s.enfoque.clave].bloque){
      case 'saco':return s.saco.asaltosHechos>0;
      case 'abs':return s.abs?.rondasHechas>0;
      case 'cuerda':return Cierre.registros(s).some(x=>x.rutinaId==='cierre-cuerda'&&x.activo>0);
      case 'fuerza':return s.fuerza.some(e=>e.series.some(x=>x.hecha&&x.valor>0))
    }
  }
  function resumen(clave,inicio,fin){
    const lista=S.sesiones.filter(s=>s.casa&&s.fecha>=inicio&&s.fecha<=fin&&s.fecha<=isoLocal()&&s.enfoque?.clave===clave&&trabajado(s)).sort((a,b)=>a.fecha.localeCompare(b.fecha));
    const valoradas=lista.filter(s=>s.enfoque.nota);
    return {n:lista.length,v:valoradas.length,control:valoradas.filter(s=>s.enfoque.nota==='control').length,ultima:valoradas.at(-1)}
  }
  function senales(){
    const hoy=isoLocal(),desde=sumar(hoy,-7);
    const dias=new Set(S.sesiones.filter(s=>s.casa&&s.fecha>=desde&&s.fecha<hoy&&Rincon.exigente(s)).map(s=>s.fecha));
    return dias.size
  }
  function ajustar(base){
    const p=objetivo();
    if(!p||!Semana.activo())return base;
    const {inicio,fin}=periodo(),ultima=resumen(p.clave,inicio,fin).ultima?.enfoque;
    const repetir=ultima?.nota==='practica'&&ultima.pauta<base.f;
    const leve=base.leve||senales()>=2;
    const h=Entrenador.hoy();
    const listo=h&&!h.dolor&&h.sueno==='bien'&&h.fatiga==='normal'&&['normal','alta'].includes(h.energia);
    const avance=!!(base.avance&&!leve&&p.ritmo==='adaptar'&&listo&&ultima?.nota==='control');
    let razon=base.razon;
    if(!base.leve&&leve)razon='Marcaste bloques exigentes en dos o más días de la última semana. Hoy se reduce el volumen.';
    else if(!leve&&base.avance&&!avance)razon=p.ritmo==='base'?'Elegiste mantener la base. Hoy se conservan dos series por ejercicio.':
      !listo?'Revisa cómo estás hoy antes de avanzar. Se conserva la sesión base.':'Mantén la sesión base hasta valorar tu objetivo con control.';
    const pauta=leve?4:repetir?ultima.pauta:base.f;
    return {...base,leve,avance,razon,enfoque:{clave:p.clave,ritmo:p.ritmo,semana:base.f,pauta}}
  }
  function pauta(s,k){
    const p=s.enfoque;if(!validaFicha(p))return '';
    const o=opciones[p.clave];if(k&&k!==o.bloque)return '';
    return o.pasos[p.pauta-1]
  }
  function indicacion(s,k){
    const txt=pauta(s,k);if(!txt)return '';
    const p=s.enfoque,o=opciones[p.clave];
    const etiqueta=p.pauta===4?'Recuperación':p.pauta<p.semana?'Repite la pauta':'Objetivo';
    return `<div class="c11-guia"><b>${etiqueta} · ${o.titulo}</b>${txt}</div>`
  }
  function cierre(s){
    if(!trabajado(s))return '';
    const p=s.enfoque;
    return `<section class="card"><div class="kicker">Mi ciclo · Semana ${p.semana}</div><h3>¿Cómo te salió la pauta?</h3>${indicacion(s)}
      <div class="kopts">${Object.entries(notas).map(([k,t])=>`<button data-act="c11nota" data-k="${k}" aria-pressed="${p.nota===k}">${t}</button>`).join('')}</div>
      <p class="sm mut">Opcional. Toca de nuevo para borrar tu respuesta. La valoración técnica es independiente del esfuerzo.</p></section>`
  }
  function historial(s){
    if(!validaFicha(s.enfoque))return '';
    return `<section class="card"><div class="kicker">Mi ciclo · Semana ${s.enfoque.semana}</div>${indicacion(s)}<p class="sm">${trabajado(s)?notas[s.enfoque.nota]||'Sin valoración':'Bloque pendiente'}</p></section>`
  }
  const breve=f=>f.slice(8)+'/'+f.slice(5,7);
  function enlace(icon){
    const p=objetivo(),c=periodo();
    return `<button class="vopcion" data-act="c11ver"><b class="vnumero">S${c.semana}</b><span><b>Mi ciclo</b><small>${p?opciones[p.clave].titulo+' · '+(Semana.activo()?Semana.fases[c.semana-1]:'En pausa'):'Elegir un objetivo para 4 semanas'}</small></span>${icon('flecha',17)}</button>`
  }
  const fin='<button class="btn ghost sm" data-act="cerrar-modal">Cerrar</button>';
  function detalle(p,c){
    const r=resumen(p.clave,c.inicio,c.fin),ant=resumen(p.clave,sumar(c.inicio,-28),sumar(c.inicio,-1));
    const referencia=r.v?`${r.control} de ${r.v} valoraciones con control`:'Sin valoraciones todavía';
    const consejo=r.ultima?.enfoque.nota==='practica'?'La última pauta sigue en práctica. Puedes repetirla en este ciclo, salvo en recuperación.':
      r.v?'Marcaste la última pauta con control. El descanso y el esfuerzo siguen teniendo prioridad.':'Valora la pauta en el resumen cuando hayas trabajado ese bloque.';
    return `<div class="c11-dato"><strong>${referencia}</strong><small>${r.n} misiones con el bloque realizado · ${r.n-r.v} sin valorar</small>
      ${ant.v?`<small>Ciclo anterior · ${ant.control} de ${ant.v} con control</small>`:''}
      <p class="sm">${consejo}</p></div>`
  }
  function progreso(){
    const p=objetivo(),c=periodo();
    if(!p)return '';
    return `<section class="card c11"><div class="row sb"><span class="kicker">Ciclo ${c.indice} · Semana ${c.semana}</span><button class="klink" data-act="c11ver">Mi ciclo →</button></div>
      <h2>${opciones[p.clave].titulo}</h2>${detalle(p,c)}</section>`
  }
  function ver(){
    const p=objetivo(),c=periodo();
    if(!p)return editar();
    const o=opciones[p.clave],h=Entrenador.sugerir(),activo=Semana.activo();
    const motivo=!activo?'El objetivo está en pausa. Se aplica a las misiones de Semana en casa.':S.activa?'La misión que empezaste conserva su configuración.':h.motivo;
    const hoy=activo&&!S.activa&&Semana.es(h.foco)?Semana.criterio(h.foco).enfoque:null;
    const guia=hoy?pauta({enfoque:hoy}):'';
    modal(`<div class="c11"><div class="row sb"><span class="kicker">Mi ciclo · ${breve(c.inicio)} – ${breve(c.fin)}</span>${fin}</div>
      <h2>${o.titulo}</h2><p>${o.meta}</p><div class="c11-guia"><b>Hoy · ${ritmos[p.ritmo]}</b>${esc(motivo)}
      ${guia?'<p><b>'+(hoy.pauta===4?'Pauta suave':hoy.pauta<c.semana?'Pauta para repetir':'Pauta de hoy')+'</b>'+guia+'</p>':''}</div>
      <div class="row sb"><button class="klink" data-act="c11editar">Cambiar objetivo</button><button class="klink" data-act="s8ver">Ver semana</button></div>
      <h3>Plan de cuatro semanas</h3>
      ${o.pasos.map((paso,i)=>{
        const inicio=sumar(c.inicio,i*7),fin=sumar(inicio,6),r=resumen(p.clave,inicio,fin);
        return `<div class="c11-fase" ${c.semana===i+1?'aria-current="step"':''}><b>${i+1}</b><div><strong>${Semana.fases[i]} · ${breve(inicio)} – ${breve(fin)}</strong><p>${paso}</p><small>${r.v?r.control+' de '+r.v+' con control':c.semana===i+1?'Esta semana':c.semana>i+1?'Sin valoraciones':'Próximamente'}</small></div></div>`
      }).join('')}
      <p class="mut sm">Las pautas pueden repetirse o suavizarse según tus registros. Al cerrar el ciclo se conserva el objetivo y empieza otra semana de adaptación. Los días libres se mantienen.</p>
      ${detalle(p,c)}<button class="btn full ghost" data-act="c11editar">Editar objetivo y ritmo</button></div>`)
  }
  function editar(){
    const p=objetivo()||{clave:'boxeo',ritmo:'base'};
    modal(`<div class="c11"><div class="row sb"><span class="kicker">Mi ciclo · Semana en casa</span>${fin}</div>
      <h2>Elige tu objetivo</h2><p class="mut sm">Elige una pauta técnica para tus próximas misiones. Puedes cambiarla sin reiniciar el ciclo.</p>
      <fieldset class="c11-eleccion"><legend>Prioridad</legend>${Object.entries(opciones).map(([k,o])=>`<label><input type="radio" name="c11clave" value="${k}" ${p.clave===k?'checked':''}><span><b>${o.titulo}</b>${o.meta}</span></label>`).join('')}</fieldset>
      <fieldset class="c11-eleccion"><legend>Ritmo de progresión</legend>${Object.entries(ritmos).map(([k,t])=>`<label><input type="radio" name="c11ritmo" value="${k}" ${p.ritmo===k?'checked':''}><span><b>${t}</b>${k==='base'?'Mantiene la rutina base y respeta las descargas.':'Permite la progresión del plan si registraste cómo estás hoy, la última pauta valorada salió con control y la fuerza anterior fue cómoda.'}</span></label>`).join('')}</fieldset>
      <p class="mut sm">${Semana.activo()?'Tu semana y el equipo se conservan.':'Tu semana actual se conserva. Activa Semana en casa para usar las pautas.'} La app no aumenta los kilos ni añade días.</p>
      <button class="btn full" data-act="c11guardar">Guardar objetivo</button>
      ${objetivo()?'<button class="btn full ghost sem-volver" data-act="c11quitar">Volver al plan sin objetivo</button>':''}</div>`)
  }
  function cambiar(p){
    const anterior=S.kage.objetivo;
    if(p&&!valida(p))return toast('Selecciona un objetivo y un ritmo.');
    if(p)S.kage.objetivo=p;else delete S.kage.objetivo;
    if(!guardar()){if(anterior)S.kage.objetivo=anterior;else delete S.kage.objetivo;return}
    cerrarModal();render();if(p)ver();else toast('Se conserva tu historial.')
  }
  const acciones={c11ver:ver,c11editar:editar,c11quitar:()=>cambiar(null),
    c11guardar:()=>cambiar({clave:$('input[name="c11clave"]:checked')?.value,ritmo:$('input[name="c11ritmo"]:checked')?.value}),
    c11nota:d=>{
      const s=S.activa;if(!s||s.paso!=='resumen'||!trabajado(s)||!Object.hasOwn(notas,d.k))return;
      const p=s.enfoque,antes=p.nota;
      if(antes===d.k)delete p.nota;else p.nota=d.k;
      if(!guardar()){if(antes)p.nota=antes;else delete p.nota;return}
      render()
    }};
  function aligerar(s,futuro){
    if(validaFicha(s.enfoque)&&futuro(opciones[s.enfoque.clave].bloque))s.enfoque.pauta=4
  }
  return {valida,validaFicha,periodo,resumen,ajustar,pauta,indicacion,cierre,historial,enlace,progreso,acciones,aligerar}
})();
