'use strict';
// Laboratorio de rendimiento. Todo se deriva del historial local al abrir la vista.
const Laboratorio=(()=>{
  const ventanas=[7,28,84];
  const estados=['control','normal','dificil'];
  const bloques={cal:'Calentamiento',fuerza:'Fuerza',saco:'Boxeo',cuerda:'Cuerda',pasos:'Pasos sin salto',abs:'Abdomen'};
  const vistas={actividad:'Trabajo',fuerza:'Fuerza',pruebas:'Pruebas',esfuerzo:'Esfuerzo',reflejos:'Reacción'};
  const metricas={series:'Series',box:'Boxeo',cuerda:'Cuerda',pasos:'Pasos',abs:'Abdomen'};
  const desplazar=(fin,n)=>{const d=parseISO(fin);d.setDate(d.getDate()+n);return isoLocal(d)};
  const corta=f=>f.slice(8)+'/'+f.slice(5,7);
  const tramo=(a,b)=>corta(a)+' – '+corta(b);
  const cantidad=v=>Number.isFinite(v)&&v>0?Math.round(v):0;
  const serie=x=>x?.hecha&&Number.isFinite(x.valor)&&x.valor>0;
  const valor=(k,v)=>['box','cuerda','pasos'].includes(k)?fmt(v):String(v);
  const unidad=k=>k==='series'?'series':k==='abs'?'vueltas':'min:s';
  function periodo(n,fin){
    const inicio=desplazar(fin,1-n),dias=new Map(),grupos=new Map(),cargas={};
    const dentro=f=>typeof f==='string'&&f>=inicio&&f<=fin&&/^\d{4}-\d\d-\d\d$/.test(f)&&isoLocal(parseISO(f))===f;
    const dia=f=>{
      if(!dias.has(f))dias.set(f,{series:0,box:0,cuerda:0,pasos:0,abs:0,asaltos:0,sombra:0});
      return dias.get(f)
    };
    for(const k of Object.keys(bloques))cargas[k]={total:0,control:0,normal:0,dificil:0};
    function anotar(s,k,origen=k){
      const v=s.cargas?.[origen]||(origen==='fuerza'?s.esfuerzo:null);
      cargas[k].total++;
      if(estados.includes(v))cargas[k][v]++
    }
    const vinculados=new Map();
    let sinSeparar=0,ajustes=0;
    for(const x of S.extras){
      if(x.tipo!=='cardio'||!dentro(x.fecha)||!cantidad(x.activo))continue;
      const t=cantidad(x.activo),d=dia(x.fecha);
      if(x.rutinaId==='cierre-boxeo'){d.sombra+=t;d.box+=t;continue}
      if(!['cierre-cuerda','cierre-mixto'].includes(x.rutinaId))continue;
      if(!Number.isFinite(x.cuerdaS)||x.cuerdaS<0||x.cuerdaS>t){sinSeparar++;continue}
      const real=cantidad(x.cuerdaS),resto=t-real;
      d.cuerda+=real;
      if(x.rutinaId==='cierre-mixto'){d.sombra+=resto;d.box+=resto}
      else {
        d.pasos+=resto;
        if(x.sesionId)vinculados.set(x.sesionId,real||vinculados.get(x.sesionId)==='cuerda'?'cuerda':'pasos')
      }
    }
    for(const s of S.sesiones){
      if(!dentro(s.fecha))continue;
      const d=dia(s.fecha);
      if(s.aligerada)ajustes++;
      if(s.cal?.some(x=>x.hecho))anotar(s,'cal');
      let hechas=0;
      for(const e of s.fuerza){
        for(const x of e.series){
          if(!serie(x))continue;
          hechas++;
          if(s.descarga||!e.ejId||!['s','reps'].includes(e.medida))continue;
          const kg=usaKg(e.carga)?x.kg:null;
          if(usaKg(e.carga)&&(!Number.isFinite(kg)||kg<0))continue;
          const key=JSON.stringify([e.ejId,e.medida,e.carga,kg,!!e.porLado,e.tempo||null]);
          if(!grupos.has(key))grupos.set(key,{key,titulo:String(e.nombre||e.ejId)+(kg!=null?' · '+fmtKg(kg):'')+(e.porLado?' · por lado':'')+(e.tempo?' · '+e.tempo:''),u:e.medida,fechas:new Map()});
          const grupo=grupos.get(key);
          grupo.fechas.set(s.fecha,Math.max(grupo.fechas.get(s.fecha)||0,x.valor))
        }
      }
      if(hechas){anotar(s,'fuerza');d.series+=hechas}
      const a=cantidad(s.saco?.asaltosHechos),t=a*cantidad(s.saco?.asaltoS);
      if(a){anotar(s,'saco');d.asaltos+=a;d.box+=t;if(s.saco.modo==='sombra')d.sombra+=t}
      if(vinculados.has(s.id))anotar(s,vinculados.get(s.id),'cuerda');
      if(cantidad(s.abs?.rondasHechas)){anotar(s,'abs');d.abs+=cantidad(s.abs.rondasHechas)}
    }
    const fuerza=Array.from(grupos.values(),g=>({
      ...g,puntos:[...g.fechas].sort(([a],[b])=>a.localeCompare(b)).map(([fecha,v])=>({fecha,v}))
    })).sort((a,b)=>b.puntos.length-a.puntos.length||a.titulo.localeCompare(b.titulo,'es'));
    const total={series:0,box:0,cuerda:0,pasos:0,abs:0,asaltos:0,sombra:0};
    let activos=0;
    for(const d of dias.values()){
      if(Object.values(d).some(Boolean))activos++;
      for(const k of Object.keys(total))total[k]+=d[k]
    }
    return {inicio,fin,n,dias,cargas,fuerza,total,activos,sinSeparar,ajustes,dentro}
  }
  function datos(n=28,fin=isoLocal()){
    if(!ventanas.includes(n))n=28;
    return [periodo(n,fin),periodo(n,desplazar(fin,-n))]
  }
  function columnas(p,k){
    const paso=p.n===7?1:7;
    return Array.from({length:p.n/paso},(_,i)=>{
      const a=desplazar(p.inicio,i*paso),b=desplazar(a,paso-1);
      let v=0;for(let j=0;j<paso;j++)v+=p.dias.get(desplazar(a,j))?.[k]||0;
      return {v,etq:paso===1?corta(a):tramo(a,b)}
    })
  }
  function actividad(a,b){
    const k=Object.hasOwn(metricas,UI.labDato)?UI.labDato:'series',x=columnas(a,k),y=columnas(b,k);
    const max=Math.max(1,...x.concat(y).map(p=>p.v)),v=a.total[k],prev=b.total[k];
    const desc=!prev&&!v?'Sin registros de '+metricas[k].toLowerCase()+' en ambos periodos':prev===0?'Sin registro previo de este tipo':!v?'Sin registro actual de este tipo':v===prev?'Mismo volumen':valor(k,Math.abs(v-prev))+' '+unidad(k)+(v>prev?' más':' menos');
    const detalle=k==='box'?`${a.total.asaltos} asaltos registrados · ${fmt(a.total.sombra)} en sombra identificada. Incluye asaltos por su duración registrada y cierres de boxeo sin pausas.`:
      k==='cuerda'||k==='pasos'?'Tiempo activo de los cierres. Los pasos sin salto se cuentan aparte de la cuerda real.':'Se incluyen las misiones parciales y las de recuperación.';
    return `<div class="lab-metricas">${Object.entries(metricas).map(([id,t])=>`<button data-act="l10dato" data-k="${id}" aria-pressed="${id===k}">${t}<b>${valor(id,a.total[id])}</b></button>`).join('')}</div>
      <div class="lab-ley"><span>Actual · ${valor(k,v)} ${unidad(k)}</span><span>Anterior · ${valor(k,prev)}</span></div>
      <div class="lab-barras" role="img" aria-label="${metricas[k]} por ${a.n===7?'día':'semana'}. ${desc}. Valores en el desglose.">${x.map((p,i)=>`<div><i style="height:${100*y[i].v/max}%"></i><i style="height:${100*p.v/max}%"></i></div>`).join('')}</div>
      <div class="lab-eje"><span>${corta(a.inicio)}</span>${a.n===7?'7 días':x.length+' semanas'}<span>${corta(a.fin)}</span></div>
      <p class="lab-lectura">${desc}</p><p class="sm mut">${detalle} El volumen describe cuánto hiciste.</p>
      <details><summary>Desglose por ${a.n===7?'día':'semana'} · ${unidad(k)}</summary>${x.map((p,i)=>`<div class="lab-fila"><span>${p.etq}<small>Antes · ${y[i].etq}</small></span><b>${valor(k,p.v)}<small>${valor(k,y[i].v)}</small></b></div>`).join('')}</details>
      <p class="xs mut">${a.activos} días con series, asaltos, cierres o abdomen registrados. Se excluyen las clases guiadas y el cardio sin desglose.${a.sinSeparar?' Cierres sin desglose en este periodo · '+a.sinSeparar+'.':''}</p>`
  }
  function curva(puntos,u,dir=1){
    if(!puntos.length)return '<p class="lab-lectura">Sin marcas en este periodo.</p>';
    const primero=puntos[0],ultimo=puntos.at(-1),delta=+(ultimo.v-primero.v).toFixed(2);
    const val=v=>Number(v.toFixed(2)).toLocaleString('es-ES')+(u==='/10'?'':' ')+u;
    const diferencia=u==='/10'?delta+(Math.abs(delta)===1?' acierto':' aciertos'):val(delta);
    const mensaje=puntos.length<2?'Primera fecha registrada':!delta?'Sin cambio entre ambas fechas':(delta>0?'+':'')+diferencia+(delta*dir>0?' · Cambio favorable':' · Cambio desfavorable');
    const max=Math.max(...puntos.map(x=>x.v),1),largo=Math.max(1,diasEntre(parseISO(primero.fecha),parseISO(ultimo.fecha)));
    const xy=puntos.map(p=>[puntos.length===1?150:6+288*diasEntre(parseISO(primero.fecha),parseISO(p.fecha))/largo,90-81*p.v/max]);
    return `<div class="lab-fila"><span>${puntos.length===1?'Registro':'Inicio'}<b>${val(primero.v)}</b></span>${puntos.length>1?`<span>Última fecha<b>${val(ultimo.v)}</b></span>`:''}</div>
    <svg viewBox="0 0 300 96" role="img" aria-label="${puntos.length} fechas. ${mensaje}"><path d="M0 9H300 M0 49H300 M0 90H300" stroke="var(--line)" stroke-dasharray="4 3"/>
    <polyline fill="none" stroke="var(--te)" stroke-width="2.4" points="${xy.map(a=>a.join(',')).join(' ')}"/>
    ${xy.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" fill="var(--te)"/>`).join('')}</svg>
    <div class="lab-eje">${corta(primero.fecha)}<span>${puntos.length} ${puntos.length===1?'fecha':'fechas'}</span>${corta(ultimo.fecha)}</div>
    <p class="lab-lectura">${mensaje}</p><details><summary>Ver marcas por fecha</summary>${puntos.slice().reverse().map(x=>`<div class="lab-fila"><span>${x.fecha}</span><b>${val(x.v)}</b></div>`).join('')}</details>`
  }
  function fuerza(a){
    const grupos=a.fuerza;
    if(!grupos.length)return '<p class="lab-lectura">Sin series comparables en este periodo.</p><p class="sm mut">Registra una serie con su carga cuando corresponda. Las sesiones de descarga solo cuentan en Trabajo.</p>';
    const g=grupos.find(x=>x.key===UI.labEj)||grupos[0];
    return `<label class="sm">Ejercicio y carga<select id="l10ej" class="inp">${grupos.map((x,i)=>`<option value="${i}" ${x===g?'selected':''}>${esc(x.titulo)} · ${x.puntos.length} d</option>`).join('')}</select></label>
      ${curva(g.puntos,g.u)}<p class="mut sm">Mejor serie de cada día con el mismo peso, unidad y variante. Se excluyen las descargas y las series sin carga indicada cuando se requiere. ${g.puntos.length===1?'Falta otra fecha para comparar.':''}</p>`
  }
  function pruebas(a){
    const lista=Rendimiento.pruebas,k=Object.hasOwn(lista,UI.labTest)?UI.labTest:'velocidad',g=UI.protocolo==='B'?'B':'A';
    const p=lista[k],fechas=new Map();
    for(const x of S.kage.marcas||[])if(x.grupo===g&&x.k===k&&a.dentro(x.fecha))fechas.set(x.fecha,x.valor);
    const pts=[...fechas].sort(([x],[y])=>x.localeCompare(y)).map(([fecha,v])=>({fecha,v}));
    return `<div class="lab-op">${['A','B'].map(x=>`<button data-act="rgrupo" data-g="${x}" aria-pressed="${g===x}">Protocolo ${x}</button>`).join('')}</div>
      <label class="sm">Prueba física<select id="l10test" class="inp">${Object.entries(lista).map(([id,[t]])=>`<option value="${id}" ${k===id?'selected':''}>${t}</option>`).join('')}</select></label>
      ${curva(pts,p[1],p[2])}
      <p class="mut sm">${p[2]<0?'Un tiempo menor es favorable.':'Un valor mayor es favorable.'} Compara dos fechas con el mismo método. Una variación pequeña puede deberse a la medición.</p>
      <button class="btn ghost full" data-act="rabrir" data-k="${k}">Registrar o revisar marca</button>`
  }
  function esfuerzo(a,b){
    const filas=Object.entries(bloques).map(([k,t])=>{
      const x=a.cargas[k],y=b.cargas[k],n=estados.reduce((acc,id)=>acc+x[id],0),m=estados.reduce((acc,id)=>acc+y[id],0);
      if(!x.total&&!y.total)return '';
      return `<div class="lab-carga"><div class="lab-fila"><b>${t}</b><span>${n} de ${x.total} valorados</span></div>
      ${n?`<div class="lab-pista" aria-hidden="true">${estados.map(key=>`<i style="width:${x[key]*100/n}%"></i>`).join('')}</div><small>${x.control} con control · ${x.normal} normales · ${x.dificil} exigentes</small>`:''}
      <small class="mut">Antes · ${m?y.dificil+' de '+m+' valorados como exigentes':'sin valoraciones'}</small></div>`
    }).join('');
    return `<p class="sm mut">Sensaciones registradas en KAGE Coach. Cada bloque cuenta una vez. Los bloques sin valorar quedan fuera de las barras.</p>${filas||'<p class="lab-lectura">Al guardar una misión, verás aquí el esfuerzo por bloque.</p>'}
      <p class="sm">Misiones aligeradas durante la sesión · ${a.ajustes} ahora y ${b.ajustes} antes.</p>`
  }
  function panel(){
    const n=ventanas.includes(UI.labDias)?UI.labDias:28,k=Object.hasOwn(vistas,UI.labVista)?UI.labVista:'actividad';
    const [a,b]=datos(n);
    return `<section id="lab10" class="card" aria-label="Laboratorio de rendimiento">
      <div class="kicker">KAGE LAB</div><h2>Laboratorio de rendimiento</h2>
      <div class="lab-op">${ventanas.map(d=>`<button data-act="l10dias" data-k="${d}" aria-pressed="${n===d}">${d} días</button>`).join('')}</div>
      <div class="lab-fechas">${tramo(a.inicio,a.fin)} ${['actividad','esfuerzo','reflejos'].includes(k)?' · Antes '+tramo(b.inicio,b.fin):' · Hasta hoy'}</div>
      <div class="lab-op lab-tabs">${Object.entries(vistas).map(([id,t])=>`<button data-act="l10vista" data-k="${id}" aria-pressed="${id===k}">${t}</button>`).join('')}</div>
      <div aria-live="polite">${({actividad,fuerza,esfuerzo,pruebas,reflejos:Reflejos.panel})[k](a,b)}</div></section>`
  }
  function actualizar(foco){
    const el=$('#lab10');if(!el)return;
    el.outerHTML=panel();
    if(foco)$('#lab10 '+foco)?.focus?.({preventScroll:true})
  }
  function elegir(el){
    if(el.id==='l10ej'){UI.labEj=datos(UI.labDias)[0].fuerza[+el.value]?.key;actualizar('#l10ej')}
    if(el.id==='l10test'&&Object.hasOwn(Rendimiento.pruebas,el.value)){UI.labTest=el.value;actualizar('#l10test')}
  }
  const acciones={
    l10dias:d=>{if(ventanas.includes(+d.k)){UI.labDias=+d.k;actualizar('[data-act="l10dias"][aria-pressed="true"]')}},
    l10vista:d=>{if(Object.hasOwn(vistas,d.k)){UI.labVista=d.k;actualizar('[data-act="l10vista"][aria-pressed="true"]')}},
    l10dato:d=>{if(Object.hasOwn(metricas,d.k)){UI.labDato=d.k;actualizar('[data-act="l10dato"][aria-pressed="true"]')}}
  };
  return {acciones,panel,datos,elegir,actualizar,columnas}
})();
