'use strict';
// El modo inmersivo proyecta la misma misión. Las series se anotan solo al confirmarlas.
const Rincon=(()=>{
  const notas={
    sentadilla:['Mantén todo el pie apoyado y baja con control.','Levantar los talones o dejar que las rodillas se junten.'],
    flexion_pared:['Mantén hombros y caderas alineados.','Arquear la zona lumbar.'],
    bisagra:['Lleva la cadera atrás y deja las rodillas flexibles.','Redondear la espalda para bajar más.'],
    remo_inclinado_bilateral:['Mantén estable el tronco y controla la bajada.','Usar impulso o encoger el cuello.'],
    press_unilateral:['Trabaja un lado cada vez con carga ligera.','Inclinar el tronco para levantar el peso.'],
    dominadas_pronadas:['Solo si dominas el gesto y el montaje está verificado. Sin lastre.','Balancearte o dejarte caer.'],
    ytw_pie:['Mueve lentamente los brazos sin peso.','Elevar los hombros hacia las orejas.'],
    retracciones_escapulares_pie:['Relaja el cuello y mueve los hombros suavemente.','Sacar las costillas o forzar el recorrido.'],
    talones:['Usa un apoyo estable. Baja despacio.','Rebotar en cada repetición.'],
    paso_lateral:['Pasos cortos y frenada estable.','Cruzar los pies al desplazarte.'],
    impulso:['Sube con agilidad y conserva el apoyo.','Saltar o perder la alineación.'],
    marcha_alta:['Pausa breve en cada apoyo. Usa la pared si la necesitas.','Inclinarte hacia atrás.'],
    movilidad_brazos:['Haz círculos cómodos, sin forzar.','Tensar el cuello.'],
    bird_dog:['Alarga brazo y pierna opuestos sin girar la pelvis.','Elevar demasiado la pierna.'],
    dead_bug:['Alterna brazo y pierna opuestos con control.','Arquear la espalda.'],
    plancha_lateral:['Mantén la cadera alineada y respira.','Hundirte sobre el hombro.'],
    saltar_cuerda:['Saltos bajos y aterrizaje suave.','Buscar altura o acelerar al perder el ritmo.']
  };
  const etapas=s=>PASOS.filter(([k])=>k!=='resumen'&&(k!=='abs'||s.abs)&&(s.tipo!=='extra'||['cal','fuerza','cuerda'].includes(k)));
  const nombre=(s,k)=>k==='cuerda'&&s.material?.cuerda===false?'Pasos':PASOS.find(([p])=>p===k)?.[1]||'Resumen';
  const siguiente=s=>etapas(s)[etapas(s).findIndex(([k])=>k===s.paso)+1]?.[0]||'resumen';
  const hecho=(s,k)=>k==='cal'?s.cal.some(c=>c.hecho):k==='fuerza'?statsSesion(s).hechas>0:k==='saco'?s.saco.asaltosHechos>0:k==='cuerda'?Cierre.registros(s).some(x=>x.rutinaId==='cierre-cuerda'&&x.activo>0):k==='abs'?s.abs?.rondasHechas>0:false;
  const bloques=s=>etapas(s).map(([k])=>{const st=statsSesion(s);
    const n=k==='fuerza'?st.hechas/(st.total||1):k==='cal'?s.cal.filter(c=>c.hecho).length/(s.cal.length||1):k==='saco'?s.saco.asaltosHechos/(s.saco.asaltosPlan||1):k==='abs'?s.abs.rondasHechas/(s.abs.rondasPlan||1):+pasoHecho(s,k);
    return [k,Math.min(1,Math.max(0,n))]
  });
  function progreso(s){
    const lista=bloques(s),n=Math.round(100*lista.reduce((a,x)=>a+x[1],0)/lista.length);
    return `<div class="r9-progreso" aria-label="Progreso de la misión"><div>${lista.map(([k,v])=>`<span class="${s.paso===k?'actual':''}"><i><em style="width:${v*100}%"></em></i>${nombre(s,k)}</span>`).join('')}</div><b>${n}%</b></div>`
  }
  const aplica=s=>s?.inmersivo&&UI.vista==='sesion';
  const entrar=s=>`<button class="r9-abrir" data-act="r9modo" aria-pressed="${!!s.inmersivo}"><span>◉ &nbsp; KAGE Coach</span><b>${s.inmersivo?'Salir del modo inmersivo':'Modo inmersivo →'}</b></button>`;
  const nivel=(s,k)=>s.cargas?.[k]||(k==='fuerza'?s.esfuerzo:null);
  const estados={control:'Con control',normal:'Normal',dificil:'Exigente'};
  function valorar(s,k){
    if(!hecho(s,k))return '';
    return `<section class="r9-carga"><b>${nombre(s,k)} · ¿Cómo te fue?</b><div>${Object.entries(estados).map(([v,t])=>`<button aria-pressed="${nivel(s,k)===v}" data-act="r9carga" data-k="${k}" data-v="${v}">${t}</button>`).join('')}</div></section>`
  }
  function historial(s){
    const lineas=etapas(s).filter(([k])=>Object.hasOwn(estados,nivel(s,k))&&hecho(s,k)).map(([k])=>`<div class="kline sm">${nombre(s,k)}<b>${estados[nivel(s,k)]}</b></div>`);
    return lineas.length?`<section class="card"><h3>Esfuerzo por bloque</h3>${lineas.join('')}${s.aligerada?'<p class="mut sm">Se ajustaron los bloques que quedaban.</p>':''}</section>`:''
  }
  function resumen(s){
    const html=etapas(s).map(([k])=>valorar(s,k)).join('');
    return html?`<section class="card"><h3>Esfuerzo por bloque</h3>${html}<p class="mut xs">El progreso reparte el 100 % entre los bloques previstos. Puedes guardar una sesión parcial.</p></section>`:''
  }
  function exigente(s){return !!s&&etapas(s).some(([k])=>hecho(s,k)&&nivel(s,k)==='dificil')}
  function ajustar(s,k){
    if(!s.casa||!hecho(s,k)||s.paso==='resumen'||s.aligerada||S.kage.reloj)return;
    const pos=etapas(s).findIndex(([p])=>p===k),futuro=p=>etapas(s).findIndex(([x])=>x===p)>pos&&!hecho(s,p);
    const cambios=[];
    if(futuro('fuerza')&&!s.fuerza.some(e=>e.series.some(x=>x.valor!=null||x.kg!=null||x.rir!=null))){
      s.fuerza=s.fuerza.filter(e=>e.fig!=='impulso');
      for(const e of s.fuerza)e.series=e.series.slice(0,1);
      cambios.push('una serie por ejercicio')
    }
    if(futuro('saco')){s.saco.asaltosPlan=Math.min(2,s.saco.asaltosPlan);s.saco.asaltoS=Math.min(60,s.saco.asaltoS);s.saco.modo='sombra';cambios.push('sombra suave')}
    if(futuro('cuerda')){s.material.cuerda=false;s.cuerdaMin=4;cambios.push('pasos sin salto')}
    if(futuro('abs')){s.abs.rondasPlan=1;cambios.push('una vuelta de abdomen')}
    if(cambios.length){Ciclo.aligerar(s,futuro);s.aligerada=cambios.join(' · ');s.descarga=true}
  }
  function aviso(s){
    return s.aligerada?`<div class="r9-aviso" role="status"><b>Ritmo reducido</b> · ${esc(s.aligerada)}. Puedes terminar aquí. Si hay dolor o mareo, detente y avisa a un adulto.</div>`:''
  }
  function tendencia(e){
    const datos=historialEj(e.ejId).filter(x=>!x.descarga&&x.medida===e.medida).slice(-3);
    if(datos.length<3||new Set(datos.map(x=>x.fecha)).size!==3)return '';
    const a=datos.map(x=>mejorSerie(x.series));
    if(usaKg(e.carga)&&a.some(x=>x.kg==null))return '';
    if(!a.every(x=>x.kg===a[0].kg))return '';
    const [x,y,z]=a.map(p=>p.valor),texto=x>y&&y>z?'Dos descensos seguidos. Considera reducir la sesión.':x<y&&y<z?'Dos mejoras seguidas. Mantén el control sin subir el peso automáticamente.':'Mantén un ritmo cómodo.';
    return `<div class="r9-tend">Últimas marcas · ${x} → ${y} → ${z} ${e.medida==='s'?'s':'reps'}${a[0].kg!=null?' · '+fmtKg(a[0].kg):''}<br>${texto}</div>`
  }
  function actual(s){
    const i=s.fuerza.findIndex(e=>e.series.some(x=>!x.hecha));if(i<0)return null;
    const e=s.fuerza[i],j=e.series.findIndex(x=>!x.hecha),x=e.series[j],v=x.valor??sugeridoSerie(e,j);
    return {i,j,e,x,v}
  }
  function regla(fig,e){
    const p=notas[fig]||[e?.notas||'Muévete con control y respira con normalidad.','Forzar el recorrido si pierdes el control.'];
    return `<p class="r9-pauta">${esc(p[0])}</p><p class="r9-error"><b>Evita</b> · ${esc(p[1])}</p>`
  }
  const lienzo=(fig,t)=>fig&&Fig.spec(fig)?`<canvas data-model="coach" data-demo="${esc(fig)}" aria-label="Demostración de ${esc(t)}"></canvas>`:'';
  function editar(e,x,v){
    return `<div class="r9-reps"><button data-act="r9aj" data-d="-1" aria-label="Restar uno">−</button><b>${v} ${e.medida==='s'?'s':'reps'}${e.porLado?' / lado':''}</b><button data-act="r9aj" data-d="1" aria-label="Sumar uno">+</button></div>${usaKg(e.carga)?`<label class="r9-kg">Carga opcional (kg)<input type="number" inputmode="decimal" min="0" step="any" data-r9kg value="${esc(String(x.kg??''))}" placeholder="—"></label>`:''}`
  }
  const boton=(a,t,attrs='',tipo='')=>`<button class="btn ${tipo}" data-act="${a}" ${attrs}>${t}</button>`;
  function ficha(s){
    const k=s.paso,fin=pasoHecho(s,k),prox=siguiente(s),msg='Ir a '+nombre(s,prox),ir=boton('r9paso',msg);
    let fig='',texto='',accion='',abajo='',titulo='',estado=nombre(s,k),leyenda='';
    if(k==='fuerza'&&!fin){
      const ref=actual(s);if(!ref)return '';
      const {i,j,e,x,v}=ref;fig=figDe(e);titulo=e.nombre;
      const pausa=Dock.modo==='desc'&&Dock.fin>Date.now(),crono=Dock.modo==='crono';
      const sig=j+1<e.series.length?'Serie '+(j+2)+' de '+e.series.length:s.fuerza.slice(i+1).find(q=>q.series.some(y=>!y.hecha))?.nombre||nombre(s,prox);
      estado=`Ejercicio ${i+1}/${s.fuerza.length} · Serie ${j+1}/${e.series.length}`;
      texto=regla(fig,e)+tendencia(e);
      leyenda=`Después · ${esc(sig)}`;
      if(pausa||crono){
        estado=pausa?'Descanso · Luego, '+estado:'Cronómetro de la serie';
        texto=`<div id="r9reloj">${pausa?fmt(Math.ceil((Dock.fin-Date.now())/1000)):fmt((Date.now()-Dock.ini)/1000)}</div>`+regla(fig,e);
        accion=(pausa?boton('dock-adj','+15 s','data-d="15"','ghost'):'')+boton('r9cerrar',pausa?'Listo para seguir':'Parar y revisar')
      }else{
        texto+=editar(e,x,v);
        accion=Kage.micro()+(e.medida==='s'?boton('crono','Crono',`data-e="${i}" data-s="${j}"`,'ghost'):'')+boton('r9serie','Registrar serie',`data-e="${i}" data-s="${j}"`);
      }
    }else if(fin){
      titulo='Bloque completado';fig=k==='fuerza'?figDe(s.fuerza.at(-1)):k==='saco'?'sombra:1-2':k==='abs'?'bird_dog':k==='cal'?'marcha_alta':s.material?.cuerda===false?'paso_lateral':'saltar_cuerda';
      texto=valorar(s,k);accion=ir;leyenda='Continúa cuando estés listo.';
    }else if(k==='cal'){
      const c=s.cal.find(x=>!x.hecho);titulo=c.nombre;fig=c.id;estado='Calentamiento · 10 min';texto=regla(fig);
      accion=boton('r9cal','Guiar calentamiento');leyenda='Los movimientos cambian solos. Confirma al final.';
    }else if(k==='saco'){
      const sc=s.saco;titulo='Boxeo en '+sc.modo;fig=sc.modo==='sombra'?'sombra:1-2':'combo:1-2';
      texto=`<h3>${sc.asaltosPlan} × ${fmt(sc.asaltoS)} · ${fmt(sc.descansoS)} de pausa</h3><p class="r9-pauta">Ritmo cómodo. ${sc.modo==='saco'?'Usa protección y supervisión.':'Sombra sin pesas ni contacto.'}</p><p class="r9-error">Evita acelerar si pierdes el equilibrio.</p>`;
      accion=(sc.modo==='saco'&&!sc.asaltosHechos?boton('s8sombra','Sombra','','ghost'):'')+boton('saco-start',sc.asaltosHechos?'Reiniciar asaltos':'Empezar asaltos');
    }else if(k==='cuerda'){
      const pasos=s.material?.cuerda===false;fig=pasos?'paso_lateral':'saltar_cuerda';titulo=pasos?'Pasos sin salto':'Salto de cuerda';
      texto=`<h3>${s.cuerdaMin||6} min con pausas</h3>`+regla(fig);accion=boton('cfver','Preparar intervalos','data-k="cuerda"')
    }else if(k==='abs'){
      const ab=rutinaAbs(s);fig=Fig.clave(null,ab.ejercicios[0].nombre);titulo=ab.nombre;
      texto=`<p class="r9-pauta">${s.abs.rondasPlan} vuelta(s) · ${ab.ejercicios.map(e=>esc(e.nombre)).join(' · ')}</p>`+regla(fig);
      accion=boton('abs-start',s.abs.rondasHechas?'Reiniciar abdomen':'Empezar abdomen')
    }
    if(!leyenda)leyenda='Después · '+nombre(s,prox);
    abajo=`<div class="r9-pie"><span>${leyenda}</span>${!fin?boton('r9omitir','Omitir bloque','','ghost'):''}${boton('r9fin','Terminar','','ghost')}</div>`;
    return `<div id="r9" class="${Dock.modo==='desc'?'enPausa':''}">
      <div class="r9-top"><b>KAGE <em>COACH</em></b><span data-reloj></span>${boton('r9modo','Vista normal','','ghost')}</div>
      ${progreso(s)}
      <div class="r9-centro"><div class="r9-fig"><span class="rotulo12">${Dock.modo==="desc"?"A continuación":"Movimiento 3D"}</span>${lienzo(fig,titulo)}<button data-act="r9giro" aria-label="Cambiar ángulo de la demostración">Girar ↻</button></div>
      <div class="r9-datos"><strong>${esc(estado)}</strong><h2>${esc(titulo)}</h2>${texto}${!fin?Ciclo.indicacion(s,k):""}${aviso(s)}<div class="r9-acciones">${accion}</div></div></div>
      ${abajo}</div>`
  }
  function vista(s){
    if(!aplica(s)||s.paso==='resumen'||S.kage.reloj||S.kage.crono&&Dock.modo!=='crono'||Timer.sq||!s.casa&&s.paso!=='fuerza')return '';
    return ficha(s)
  }
  function vigilar(){
    const el=$('#r9reloj');if(!el||!aplica(S.activa)||Timer.sq)return;
    const t=Dock.modo==='desc'?(Dock.fin<=Date.now()?'Listo':fmt(Math.ceil((Dock.fin-Date.now())/1000))):Dock.modo==='crono'?fmt((Date.now()-Dock.ini)/1000):null;
    if(t!=null&&el.textContent!==t)el.textContent=t
  }
  function guiar(s){
    if(!s?.casa||Timer.sq)return;
    const prev=Continuidad.memoria(),hechos=prev.hechos||[];
    const segs=s.cal.map((c,i)=>({tipo:'work',dur:[180,120,120,60,120][i],etq:'Calentamiento',fig:c.id,combo:c.nombre,ronda:i+1,total:5,indice:i,cardio:1})).filter(x=>!s.cal[x.indice].hecho);
    if(!segs.length)return;
    Timer.abrir({tipo:'precal',sesion:s.id,titulo:'Preparación · KAGE',segs,estado:()=>({hechos}),hooks:{
      finSeg:(x,t,auto)=>{if(auto&&t>=x.dur&&!hechos.includes(x.indice))hechos.push(x.indice)},
      fin:()=>{Timer.cfg.calHechos=hechos;Timer.cfg.finTxt=hechos.length?'Confirma solo si completaste los movimientos.':'Ningún intervalo completo.'}
    }})
  }
  const pasoTimer=cfg=>({saco:'saco',abs:'abs',precal:'cal',cardio:cfg?.param?.r?.cierre==='cuerda'?'cuerda':null})[cfg?.tipo];
  function panelTimer(cfg){
    const s=S.activa,k=pasoTimer(cfg);
    if(!aplica(s)||cfg.sesion!==s.id||!k)return '';
    if(k==='cal')return cfg.calHechos?.length?boton('r9confirmar','Confirmar '+cfg.calHechos.length+' movimientos'):'';
    return valorar(s,k)+aviso(s)
  }
  function bloque(seg,sq){
    const s=S.activa,t=$('#timer');
    const on=!!(s?.inmersivo&&s.casa&&Timer.cfg.sesion===s.id&&pasoTimer(Timer.cfg));
    t.classList.toggle('r9timer',on);
    if(!on)return;
    const prox=sq.segs.slice(sq.i+1).find(x=>!['prep','rest'].includes(x.tipo)),espera=['rest','prep'].includes(seg.tipo),item=espera?prox:seg;
    const fig=item?.fig||seg.fig||'',txt=item?.ej||item?.combo||item?.etq||'';
    const lugar=$('#r9anim'),guia=$('#r9guia');
    lugar.innerHTML=lienzo(fig,txt).replace('data-demo=', 'data-reloj3d="1" data-demo=');
    const p=notas[fig]||(/^(combo|sombra):/.test(fig)?['Ritmo cómodo. Mantén el equilibrio.','Acelerar si pierdes el control.']:null);
    guia.textContent=p?(espera?p[0]:'Evita · '+p[1]):'';
    $('#r9avance').innerHTML=progreso(s);
    const proximo=prox?(prox.ej||prox.combo||prox.etq):nombre(s,siguiente(s));
    $('#vproximo').textContent=(espera&&prox?'Ahora prepara · ':'Después · ')+proximo;
    if(lugar.innerHTML)Shinobi.montar()
  }
  function guardarCarga(d){
    const s=S.activa,k=d.k;
    if(!s||!etapas(s).some(([p])=>p===k)||!Object.hasOwn(estados,d.v)||!hecho(s,k)||Timer.sq&&!Timer.sq.fin||S.kage.reloj)return;
    s.cargas??={};s.cargas[k]=d.v;if(k==='fuerza')s.esfuerzo=d.v;
    if(d.v==='dificil')ajustar(s,k);
    guardar();
    if(Timer.sq?.fin){$('#r9fin').innerHTML=panelTimer(Timer.cfg);$('.tm-ctl').innerHTML=Cierre.botones(Timer.cfg,Timer.cfg.finCompleto)}
    else render()
  }
  function mover(k){if(Timer.sq||Dock.modo==='crono')return; if(Dock.modo==='desc')Dock.cerrar();ACT.paso({p:k})}
  const acciones={
    r9modo:()=>{const s=S.activa;if(!s||Timer.sq)return;s.inmersivo=!s.inmersivo;guardar();render();window.scrollTo(0,0)},
    r9giro:()=>{const c=$('#r9 canvas');if(c){c.dataset.giro=String(((+c.dataset.giro||0)+1)%4);Shinobi.reactivar()}},
    r9cal:()=>guiar(S.activa),
    r9confirmar:()=>{const s=S.activa,c=Timer.cfg;if(!Timer.sq?.fin||!s||c?.sesion!==s.id||!c.calHechos?.length)return;
      c.calHechos.forEach(i=>s.cal[i].hecho=true);guardar();Timer.salir()},
    r9aj:d=>{const a=actual(S.activa);if(!a||Dock.modo||Timer.sq)return;
      a.x.valor=Math.min(999,Math.max(1,a.v+(+d.d>0?1:-1)));guardar();render()},
    r9serie:d=>{const a=actual(S.activa);if(!a||Timer.sq||Dock.modo||a.i!==+d.e||a.j!==+d.s)return;ACT.serie(d)},
    r9cerrar:()=>{Dock.cerrar();render()},
    r9paso:()=>mover(siguiente(S.activa)),
    r9omitir:()=>confirmar('¿Pasar al siguiente bloque? Se conservan tus registros.',()=>mover(siguiente(S.activa)),{ok:'Continuar'}),
    r9fin:()=>{if(Timer.sq)return ACT.vpantalla();if(Dock.modo==='crono')return toast('Para el cronómetro primero.');if(!Kage.trabajo(S.activa)){S.activa.inmersivo=false;guardar();render();return toast('Vuelve a la vista normal para revisar o descartar la misión.')}mover('resumen')},
    r9carga:guardarCarga
  };
  document.addEventListener('change',ev=>{
    if(!ev.target.hasAttribute('data-r9kg')||!aplica(S.activa))return;
    const a=actual(S.activa);if(!a)return;
    const kg=num(ev.target.value);a.x.kg=Number.isFinite(kg)&&kg>0?kg:null;ev.target.value=a.x.kg??'';guardar()
  });
  // Atajos de teclado sin escucha de micrófono en segundo plano.
  document.addEventListener('keydown',e=>{
    if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||!aplica(S.activa)||!$('#modal').classList.contains('hidden')||e.target.closest?.('input,textarea,select,button,[contenteditable]'))return;
    const sq=Timer.sq;
    if(sq){
      if(e.code==='Space'&&!sq.fin){e.preventDefault();ACT['tm-pausa']()}
      if(e.code==='Enter'&&!sq.pausado&&!sq.fin&&sq.seg?.dur==null){e.preventDefault();ACT['tm-hecho']()}
    }else if($('#r9')&&S.activa.paso==='fuerza'){
      const a=actual(S.activa);if(!a||Dock.modo)return;
      if(e.code==='Enter'){e.preventDefault();acciones.r9serie({e:a.i,s:a.j})}
      if(['ArrowDown','ArrowUp'].includes(e.code)){e.preventDefault();acciones.r9aj({d:e.code==='ArrowUp'?1:-1})}
    }
  });
  return {acciones,vista,entrar,progreso,guiar,exigente,tendencia,vigilar,bloque,panelTimer,resumen,historial,aviso,aplica,actual,valorar}
})();
