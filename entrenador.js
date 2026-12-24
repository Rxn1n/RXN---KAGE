'use strict';
const Entrenador=(()=>{
  const dia=n=>{const d=new Date();d.setDate(d.getDate()+n);return isoLocal(d)};
  const fecha=i=>{const d=lunesDe(new Date());d.setDate(d.getDate()+i);return isoLocal(d)};
  const plan=()=>S.kage.plan||Semana.base;
  const focos={...Semana.nombres,...Atleta.nombres,general:'Cuerpo completo',core:'Core',piernas:'Piernas',movilidad:'Movilidad',libre:'Descanso'};
  const equipo=()=>S.kage.equipo||{barra:true,pesas:true,saco:true};
  const hoy=()=>S.kage.sensaciones?.fecha===isoLocal()?S.kage.sensaciones:null;
  function sugerir(){
    const x=hoy(),k=plan()[(new Date().getDay()+6)%7],hecho=[...S.sesiones,...S.extras].some(s=>s.fecha===isoLocal());
    if(x?.dolor||S.kage.descansos.includes(dia(0))||hecho||k==='libre'||diasSeguidos()>=3)
      return {foco:'libre',motivo:x?.dolor?'Has registrado molestias. Pausa el entrenamiento.':hecho?'Ya registraste una actividad hoy.':'Hoy tienes un día de recuperación.'};
    const suave=x&&(x.sueno==='poco'||x.fatiga==='alta'||x.energia==='suave');
    if(!suave){const ajuste=Semana.ajustar(k);if(ajuste)return ajuste}
    return {foco:suave?'movilidad':k,energia:suave?'suave':x?.energia||'normal',motivo:suave?'Has indicado cansancio o poco descanso. Puedes descansar o elegir movilidad.':x?'Según tu plan y tu registro de hoy.':'Plan semanal · puedes adaptarlo a tu día.'};
  }
  const opciones=(id,l,v)=>`<select class="inp" id="${id}">${Object.entries(l).map(([k,t])=>`<option value="${k}" ${v===k?'selected':''}>${t}</option>`).join('')}</select>`;
  const cierre='<button class="btn sm ghost" data-act="cerrar-modal">Cerrar</button>';
  function ficha(){
    const s=sugerir();
    return `<div class="dplan"><div class="row sb"><span class="kicker">Plan de hoy</span><button class="klink" data-act="dsemana">Editar semana</button></div>
    <h3>${focos[s.foco]}</h3><p class="mut sm">${s.motivo}</p>
    <div class="grid2"><button class="btn ghost sm" data-act="dregistro">${hoy()?'Revisar estado':'¿Cómo estás?'}</button>
    ${s.foco==='libre'?`<button class="btn ghost sm" data-act="dreposo">${S.kage.descansos.includes(dia(0))?'Descanso anotado':'Anotar descanso'}</button>`:`<button class="btn sm" data-act="dguiada">Preparar rutina</button>`}</div></div>`
  }
  function semana(){
    const eq=equipo();
    modal(`<div class="row sb"><h2>Tu semana</h2>${cierre}</div><p class="mut sm">Distribuye las sesiones sin juntar dos días de fuerza. Reserva al menos dos días de descanso.</p>
    ${plan().map((v,i)=>`<label class="dfield"><b>${DIAS[(i+1)%7]} <small>${parseISO(fecha(i)).getDate()}</small></b>${opciones('dsem'+i,focos,v)}</label>`).join('')}
    <h3>Material disponible</h3><div class="dchecks">${Object.entries({barra:'Barra de puerta',pesas:'Mancuernas',saco:'Saco',cuerda:'Cuerda'}).map(([k,v])=>`<label><input type="checkbox" id="deq${k}" ${(k==='cuerda'?S.kage.cuerdaReal!==false:eq[k])?'checked':''}>${v}</label>`).join('')}</div>
    <p class="mut sm">La semana en casa consulta este material. La barra y el saco se confirman al preparar cada misión. Las misiones del catálogo anterior mantienen sus propios requisitos.</p>
    <button class="btn full" data-act="dguardar">Guardar semana</button>`);
  }
  function registro(){
    const x=hoy()||{};
    modal(`<div class="row sb"><h2>Antes de entrenar</h2>${cierre}</div>
    <p class="mut sm">Solo se conserva el último registro. Puedes cambiarlo en cualquier momento.</p>
    ${[['sueno','Sueño',{bien:'Descansé bien',poco:'Dormí poco'}],['energia','Energía',{normal:'Normal',suave:'Baja',alta:'Alta'}],['fatiga','Fatiga',{normal:'Ligera',alta:'Acumulada'}],['dolor','¿Molestias?',{no:'No',si:'Sí'}]].map(([k,t,o])=>`<label class="dfield">${t}${opciones('ds'+k,o,k==='dolor'?(x.dolor?'si':'no'):x[k])}</label>`).join('')}
    <button class="btn full" data-act="dslisto">Actualizar propuesta</button>`)
  }
  const apto=(e,eq=equipo())=>(eq.barra||!e.requiere_barra)&&(eq.pesas||e.carga!=='mancuerna');
  function alternativas(e){
    const pool=[...(P().variantes?.[e.baseId]||[]).map(resolverRef),...P().dias.flatMap(d=>d.fuerza)];
    if(e.sustituyeA){const orig=resolverRef(e.baseId);if(orig)pool.push(orig)}
    const grupos=v=>Fig.musculos(figDe(v),Fig.spec(figDe(v))).p;
    const m=grupos(e),vis=new Set([e.ejId]);
    return pool.filter(v=>{if(!v||vis.has(v.id)||!apto(v)||S.activa.lluvia&&v.requiere_barra)return false;vis.add(v.id);return true})
     .map(v=>({v,puntos:grupos(v).filter(k=>m.includes(k)).length})).sort((a,b)=>b.puntos-a.puntos).slice(0,12)
  }
  function cambiar(i){
    const e=S.activa.fuerza[i];if(e.series.some(x=>x.hecha))return toast('Esta ficha ya tiene series registradas.');
    const a=alternativas(e);
    modal(`<div class="row sb"><h2>Cambiar ejercicio</h2>${cierre}</div><p class="mut sm">${esc(e.nombre)} · Solo para esta sesión. Se perderán los valores que aún no hayas marcado.</p>
    ${a.map(({v,puntos},j)=>`<button class="dlista" data-act="dsustituir" data-i="${i}" data-j="${j}"><span>${esc(v.nombre)}<small>${puntos?'Comparte grupo muscular':'Otro enfoque'} · ${v.series} × ${rangoTxt(v.rango,v.medida)}</small></span>›</button>`).join('')||'No hay alternativas con el equipo indicado.'}`);
  }
  function sustituir(i,j){
    const s=S.activa,old=s.fuerza[i],e=alternativas(old)[j]?.v;
    if(!e||old.series.some(x=>x.hecha))return;
    Dock.cerrar();s.fuerza[i]={ejId:e.id,baseId:e.id,nombre:e.nombre,bloque:old.bloque,medida:e.medida,rango:e.rango,porLado:!!e.por_lado,descanso:e.descanso_s||60,tempo:e.tempo||null,carga:e.carga||'peso_corporal',notas:e.notas||'',habilidad:!!e.habilidad,fig:e.fig||null,esVariante:false,
      series:Array.from({length:s.descarga?reducir(e.series):e.series},(_,j)=>({n:j+1,valor:null,kg:null,rir:null,hecha:false}))};
    cerrarModal();guardar();render();toast('Cambio aplicado a esta sesión.')
  }
  const acciones={
    dsemana:semana,dregistro:registro,dreposo:()=>{if(!S.kage.descansos.includes(dia(0)))ACT.kdescanso()},
    dguardar:()=>{const nuevo=plan().map((_,i)=>$('#dsem'+i).value);
      if(nuevo.some(Semana.es)){
        const pesada=x=>Semana.es(x)||['atBase','piernas','general'].includes(x);
        if(nuevo.filter(x=>x==='libre').length<2||nuevo.filter(pesada).length>3||nuevo.some((x,i)=>pesada(x)&&pesada(nuevo[(i+1)%7])))return toast('Separa los días de fuerza y deja dos días libres.');
      }
      S.kage.cuerdaReal=$('#deqcuerda').checked;S.kage.plan=nuevo;S.kage.equipo=Object.fromEntries(['barra','pesas','saco'].map(k=>[k,$('#deq'+k).checked]));DojoV3.preparar();guardar();cerrarModal();render()},
    dslisto:()=>{S.kage.sensaciones={fecha:isoLocal(),sueno:$('#dssueno').value,fatiga:$('#dsfatiga').value,energia:$('#dsenergia').value,dolor:$('#dsdolor').value==='si'};guardar();cerrarModal();render()},
    dguiada:()=>{const s=sugerir();if(s.foco==='libre')return;if(Semana.es(s.foco))return Semana.abrir(s.foco);if(Atleta.es(s.foco))return Atleta.mostrar(s.foco);Guiadas.preparar(s)},
    dcambiar:d=>cambiar(+d.i),dsustituir:d=>sustituir(+d.i,+d.j)
  };
  return {acciones,plan,ficha,sugerir,equipo,hoy,alternativas,sustituir}
})();
