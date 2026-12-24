'use strict';
// Estado de presentación. La sesión conserva solo el ejercicio elegido y el modo de lectura.
const Interfaz=(()=>{
  const barras=(n,total)=>`<div class="vbarra" role="progressbar" aria-label="Series completadas" aria-valuenow="${n}" aria-valuemin="0" aria-valuemax="${Math.max(total,1)}"><i style="width:${Math.min(100,100*n/Math.max(1,total))}%"></i></div>`;
  function portada({cabecera,semana,accesos,icon,nav,avisos,m}){
    const hoy=isoLocal(),s=S.activa,plan=Entrenador.sugerir(),estado=Entrenador.hoy();
    const registros=[...S.sesiones,...S.extras].filter(x=>x.fecha===hoy);
    const descanso=S.kage.descansos.includes(hoy),libre=plan.foco==='libre';
    const nombres={...Semana.nombres,...Atleta.nombres,movilidad:'Movilidad',core:'Core',piernas:'Piernas',general:'Cuerpo completo',libre:'Día de descanso'};
    const fecha=new Date(),reloj=Continuidad.panel()||Guiadas.pendiente();
    const accion=(a,t,k='')=>`<button class="btn full ${k}" data-act="${a}">${t} ${icon('flecha',18)}</button>`;
    let principal='';
    if(Timer.sq){
      principal=`<span class="kicker">Reloj activo</span><h2>${esc(Timer.cfg.titulo)}</h2><p>${Timer.sq.fin?'Revisa el resultado.':'Tienes el temporizador abierto.'}</p>${accion('vpantalla','Ver reloj')}`;
    }else if(reloj)principal=reloj;
    else if(s){
      const st=statsSesion(s);
      principal=`<span class="kicker">Misión en curso</span><h2>${esc(s.nombreDia)}</h2><p>${st.hechas} de ${st.total} series · <span data-reloj></span></p>${barras(st.hechas,st.total)}<button class="btn full" data-act="nav" data-v="sesion">Continuar ${icon('flecha')}</button>`;
    }else{
      const hecha=registros.length>0,rec=registros.at(-1);
      const titulo=hecha?'Actividad registrada':nombres[plan.foco];
      const texto=hecha?esc(rec.nombreDia||rec.nombre||'Desahogo')+' · '+registros.length+(registros.length===1?' registro':' registros'):descanso?'Tu descanso de hoy ya está registrado.':plan.motivo;
      const cta=hecha?'<button class="btn full ghost" data-act="nav" data-v="historial">Ver historial</button>':libre?accion('kdescanso',descanso?'Desmarcar descanso':'Registrar descanso','ghost'):accion('dguiada','Preparar rutina');
      principal=`<div class="row sb"><span class="kicker">${hecha?'Hoy':libre?'Recuperación':'Plan de hoy'}</span><button class="klink" data-act="dregistro">${estado?'Revisar estado':'¿Cómo estás?'}</button></div>
        <h2>${titulo}</h2>${!hecha&&Semana.es(plan.foco)?Semana.cinta(plan.foco):''}<p>${texto}</p>${cta}${Cierre.trasGuiada()}`
    }
    const siguiente=`<button class="vopcion" data-act="kver" data-id="${esc(m.id)}"><b class="vnumero">M${pad(m.mision)}</b><span><small>Fuerza → Boxeo → Cuerda → Abdomen</small><b>${esc(m.nombre)}</b></span>${icon('flecha',17)}</button>`;
    return `<div class="vhome">
      <div class="row sb kdate"><span>${DIAS[fecha.getDay()]}, ${fecha.getDate()} de ${MESES[fecha.getMonth()]}</span>${nav('progreso','Progreso')}</div>
      <div class="vperfil">${cabecera}<div class="vsem"><div class="row sb"><h2>Esta semana</h2><button class="klink" data-act="dsemana">Editar semana ${icon('flecha',15)}</button></div>${semana}</div></div>
      <section class="vhoy ${libre&&!s&&!reloj?'vlibre':''}"><div class="vprincipal">${principal}</div>
      ${!s&&!reloj&&!Timer.sq?`<div class="valternativas">${Ciclo.enlace(icon)}${Semana.enlace(icon)}${Reflejos.enlace()}<button class="vopcion" data-act="k3d" data-id="sombra:1-2"><b class="vnumero">3D</b><span><b>Estudio 3D</b><small>Explorar movimientos sin iniciar una misión</small></span>${icon("flecha",17)}</button>${Semana.activo()?'':`<button class="vopcion" data-act="aver"><span class="vnumero">${icon('dojo',21)}</span><span><b>Boxeo y preparación física</b><small>${Atleta.activo()?'Plan activo · Ver semana':'4 días · 20 min · Sin contacto'}</small></span>${icon('flecha',17)}</button><button class="vopcion" data-act="kplan"><span class="vnumero">${icon('tiempo',21)}</span><span><b>Entrenamiento a medida</b><small>Tiempo, equipo y energía</small></span>${icon('flecha',17)}</button>${siguiente}`}</div>`:''}
      </section>
      <div class="vrapido"><div class="row sb ktitle"><h2>Explorar</h2>${nav('catalogo','Todas las misiones')}</div>${accesos}
      <div class="kline">${nav('perfil','Atributos y logros')}${(!libre||registros.length)&&!s?`<button class="klink" data-act="kdescanso">${descanso?'Desmarcar descanso':'Día de descanso'} ${icon('luna',15)}</button>`:''}</div></div>
      <div class="vretos">${avisos}${tarjetaRetos()}</div>
    </div>`
  }
  function indice(s){
    const i=s.vistaEj;
    if(Number.isInteger(i)&&i>=0&&i<s.fuerza.length)return i;
    return Math.max(0,s.fuerza.findIndex(e=>e.series.some(x=>!x.hecha)))
  }
  function series(s){
    if(!s.fuerza.length)return '';
    const i=indice(s),cuenta=s.fuerza.length,st=statsSesion(s);
    const botones=`<div class="vseg" aria-label="Vista de ejercicios">${['Lista','Uno a uno'].map((nombre,j)=>`<button data-act="vmodo" data-i="${j}" aria-pressed="${!!s.uno===!!j}">${nombre}</button>`).join('')}</div>`;
    return `<section class="vseries"><div class="row sb"><b>${st.hechas} / ${st.total} series</b>${botones}</div>${barras(st.hechas,st.total)}
      ${s.uno?`<div class="vpase"><button aria-label="Ejercicio anterior" data-act="velegir" data-i="${i-1}" ${i===0?'disabled':''}>‹</button>
      <select class="inp" aria-label="Ir al ejercicio" id="velegir">${s.fuerza.map((e,j)=>`<option value="${j}" ${j===i?'selected':''}>${j+1} / ${cuenta} · ${esc(e.nombre)}${e.series.every(x=>x.hecha)?' ✓':''}</option>`).join('')}</select>
      <button aria-label="Ejercicio siguiente" data-act="velegir" data-i="${i+1}" ${i===cuenta-1?'disabled':''}>›</button></div>`:''}</section>`
  }
  function siguiente(s){
    if(!s.uno||!s.fuerza.length)return '';
    const i=indice(s),n=s.fuerza.length;
    let j=(i+1)%n;
    while(j!==i&&!s.fuerza[j].series.some(x=>!x.hecha))j=(j+1)%n;
    if(j===i)return '<button class="btn full ghost" data-act="vmodo" data-i="0">Revisar todas las series</button>';
    return `<button class="btn full ghost vsiguiente" data-act="velegir" data-i="${j}">${j<i?'Volver a':'Siguiente ejercicio'} · ${esc(s.fuerza[j].nombre)} →</button>`
  }
  function cambiar(i,uno){
    const s=S.activa;if(!s||s.paso!=='fuerza'||!s.fuerza[i])return;
    if(Dock.modo==='crono'||S.kage.crono)return toast('Termina el cronómetro antes de cambiar de ejercicio.');
    s.uno=uno;s.vistaEj=i;guardar();render();
    document.querySelector(uno?'.vseries':'[data-ficha="'+i+'"]')?.scrollIntoView({block:'start'});
  }
  function navegar(d){
    const desde=UI.vista,destino=d.v==='hoy'&&S.activa?'sesion':d.v;
    if(desde==='sesion'&&S.activa&&destino!=='sesion')pos={id:S.activa.id,paso:S.activa.paso,y:window.scrollY||0};
    UI.vista=destino;render();
    const volver=destino==='sesion'&&desde!=='sesion'&&pos?.id===S.activa?.id&&pos?.paso===S.activa?.paso;
    window.scrollTo(0,volver&&pos?pos.y:0)
  }
  let pos=null,previa='';
  function montar(){
    const v=UI.vista+(UI.vista==='sesion'?'/'+S.activa?.paso:'');
    const app=$('#app');
    if(v!==previa){previa=v;
      if(!S.kage.ahorro&&S.ajustes.animaciones!==false&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
        app.animate?.([{opacity:.76,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:170,easing:'ease-out'})
    }
    const act=document.querySelector('.steps .on');
    if(act?.parentElement){const c=act.parentElement;c.scrollLeft=act.offsetLeft-(c.clientWidth-act.offsetWidth)/2}
  }
  function tramo(sq){
    const fin=sq.fin,cfg=Timer.cfg;if(!cfg)return;
    const actual=$('#vtramo'),next=$('#vproximo'),t=$('#timer');
    const n=cfg.cantidad||sq.segs.length,i=fin?n:(cfg.baseIndex||0)+sq.i+1;
    actual.textContent=fin?'Final':i+' / '+n;
    const sig=sq.segs[sq.i+1];
    const label=sig&&(sig.ej||sig.combo||sig.etq);
    next.textContent=!fin&&label?'Después · '+label+(sig.dur?' · '+fmt(sig.dur):''):'';
    if(!fin&&sq.seg.info?.startsWith('Sigue · ')&&label)$('#tmInfo').textContent='';
    t.classList.remove('vpausa');$('#tmPausa').setAttribute('aria-pressed','false')
  }
  function pausa(){
    const sq=Timer.sq;if(!sq||sq.fin)return;
    $('#timer').classList.toggle('vpausa',sq.pausado);
    $('#tmPausa').setAttribute('aria-pressed',String(sq.pausado));
    $('#vpausa').textContent=sq.pausado?'En pausa':''
  }
  function ampliar(){
    if(!Timer.sq)return render();
    $('#timer').classList.remove('dmini');$('#dmin').textContent='Reducir';
    Fig.despertar();Shinobi.reactivar()
  }
  document.addEventListener('change',e=>{if(e.target.id==='velegir')cambiar(+e.target.value,true)});
  return {portada,series,siguiente,indice,montar,tramo,pausa,acciones:{nav:navegar,vmodo:d=>cambiar(indice(S.activa),+d.i===1),velegir:d=>cambiar(+d.i,true),vpantalla:ampliar}}
})();
