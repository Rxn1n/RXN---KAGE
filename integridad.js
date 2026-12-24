'use strict';
// La referencia es el texto leído del almacenamiento, antes de migrar el estado en memoria.
const Integridad=(()=>{
  let base;
  function leido(texto){base=texto}
  function avisar(){
    const el=$('#avisoK');
    el.hidden=false;
    el.innerHTML='El historial cambió en otra pestaña. Guarda una copia de esta vista antes de recargar. Los cambios locales están sin guardar. <button data-act="i15copia">Exportar esta vista</button> <button data-act="i15recargar">Recargar</button>';
  }
  function escribir(st){
    const texto=JSON.stringify(st);
    if(localStorage.getItem(LS_KEY)!==base){avisar();return false}
    localStorage.setItem(LS_KEY,texto);
    base=texto;
    return true
  }
  window.addEventListener('storage',e=>{
    if(e.key!==LS_KEY&&e.key!==null)return;
    try{if(localStorage.getItem(LS_KEY)!==base)avisar()}catch{/* persistir muestra el error de acceso */}
  });
  const objeto=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
  function numeros(x,claves){
    for(const k of claves)if(x[k]!=null&&(!Number.isFinite(x[k])||x[k]<0))throw Error('Valor inválido en '+k)
  }
  function registros(lista){
    const ids=new Set();
    for(const x of lista){
      if(!objeto(x)||typeof x.fecha!=='string'||!/^\d{4}-\d\d-\d\d$/.test(x.fecha)||isoLocal(parseISO(x.fecha))!==x.fecha)throw Error('Fecha inválida');
      if(x.id==null)continue; // Algunas actividades antiguas carecen de identificador.
      if((typeof x.id!=='string'&&!Number.isInteger(x.id))||!String(x.id).trim()||ids.has(String(x.id)))throw Error('Identificador inválido o repetido');
      ids.add(String(x.id))
    }
  }
  function validar(d){
    for(const k of ['extras','tests','pesos'])if(d[k]!=null&&!Array.isArray(d[k]))throw Error('Lista inválida en '+k);
    const misiones=d.activa==null?d.sesiones:[...d.sesiones,d.activa];
    registros(misiones);registros(d.extras||[]);
    const ids=new Set(misiones.filter(s=>s.id!=null).map(s=>String(s.id)));
    for(const x of d.extras||[]){
      numeros(x,['segundos','activo']);
      if(x.sesionId!=null&&!ids.has(String(x.sesionId)))x.sesionId=null
    }
    for(const s of misiones){
      if(!objeto(s.saco)||!Array.isArray(s.fuerza)||!Array.isArray(s.cal)||!s.cal.every(objeto))throw Error('Misión incompleta');
      s.saco.combos??=[];s.saco.llamados??={};
      if(!Array.isArray(s.saco.combos)||!objeto(s.saco.llamados))throw Error('Combinaciones inválidas');
      numeros(s.saco,['asaltosHechos','asaltosPlan','asaltoS','descansoS','desahogoS']);
      for(const e of s.fuerza){
        if(!objeto(e)||!Array.isArray(e.series)||!e.series.every(objeto))throw Error('Serie incompleta');
        for(const serie of e.series)numeros(serie,['valor','kg'])
      }
    }
  }
  const vinculado=(x,id)=>id!=null&&x.sesionId!=null&&String(x.sesionId)===String(id);
  function desvincular(d,id){
    if(id!=null)d.extras=d.extras.map(x=>vinculado(x,id)?{...x,sesionId:null}:x)
  }
  function borrar(tipo,id){
    const anterior=S;
    const activa=tipo==='activa',mision=tipo==='sesiones';
    if(id==null||(activa?S.activa?.id!==id:!S[tipo].some(x=>String(x.id)===String(id))))return;
    S={...anterior,kage:{...anterior.kage}};
    try{
      if(activa){S.activa=null;delete S.kage.descanso;delete S.kage.crono}
      else S[tipo]=S[tipo].filter(x=>String(x.id)!==String(id));
      if(activa||mision)desvincular(S,id);
      if(mision){S.sesiones=clone(S.sesiones);Kage.recalcular()}
      if(!guardar()){S=anterior;return}
    }catch{S=anterior;toast('No se pudo eliminar el registro.');return}
    if(activa){Dock.cerrar();Wake.revisar();UI.vista='hoy'}
    if(mision)UI.vista='historial';
    render()
  }
  function pedir(tipo,id,pregunta){
    const vinculo=['sesiones','activa'].includes(tipo)&&S.extras.some(x=>vinculado(x,id));
    confirmar(pregunta+(vinculo?' El cardio registrado se conservará como actividad independiente.':''),()=>borrar(tipo,id),{ok:tipo==='activa'?'Descartar':'Eliminar',peligro:true})
  }
  const acciones={
    descartar:()=>pedir('activa',S.activa?.id,'¿Descartar esta misión en curso?'),
    'borrar-sesion':d=>pedir('sesiones',d.id,'¿Eliminar esta misión del historial?'),
    'borrar-extra':d=>pedir('extras',d.id,'¿Eliminar este registro?'),
    'borrar-test':d=>pedir('tests',d.id,'¿Eliminar este test?'),
    i15copia:()=>compartirArchivo('rxn-kage-rescate-'+isoLocal()+'.json',JSON.stringify({app:'rxn-kage',version:APP_VERSION,exportado:new Date().toISOString(),datos:Kage.copia()}),'application/json'),
    i15recargar:()=>confirmar('Al recargar se descartarán los cambios sin guardar de esta pestaña. ¿Cargar la versión guardada?',()=>location.reload(),{ok:'Recargar'})
  };
  return {leido,escribir,validar,desvincular,acciones}
})();
