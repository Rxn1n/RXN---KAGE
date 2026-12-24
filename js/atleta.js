'use strict';
// Cuatro sesiones opcionales. Cada minuto contiene un intervalo y una recuperación.
const Atleta=(()=>{
  const cuadro=(c,t,mn,mf,pn,pf,d=850,h=180,otros={})=>({p:{c,t,mn,mf,pn,pf,e:[-1,-1],k:[1,1],...otros},d,h});
  const alto=()=>cuadro([79,60],90,[85,58],[80,59],[82,99],[76,99]);
  const lado=(x,a,b)=>cuadro([x,62],90,[x+12,42],[x-12,42],[a,99],[b,99],470,120,{e:[-1,1],k:[1,-1]});
  const pared=(x,y,t)=>cuadro([x,y],t,[108,37],[108,38],[65,99],[65,99],1150,230);
  Fig.LIB.flexion_pared={p:{pared:109},mus:'pecho,triceps|deltoide,abdomen',f:[pared(74,60,76),pared(82,63,65)]};
  Fig.LIB.bisagra={mus:'gluteos,isquios|abdomen,lumbar',f:[alto(),cuadro([67,65],42,[94,75],[92,74],[81,99],[76,99],1050,350,{h:6})]};
  Fig.LIB.paso_lateral={v:'frente',mus:'gluteos,cuadriceps|gemelos,abdomen',f:[lado(71,82,60),lado(80,96,60),lado(89,100,78),lado(80,100,64)]};
  Fig.LIB.impulso={mus:'cuadriceps,gluteos,gemelos|abdomen',f:[cuadro([75,70],68,[105,54],[103,54],[82,99],[76,99],1100,300),cuadro([79,59],90,[86,58],[80,58],[82,98],[76,98],480,1200)]};
  const nombres={
    atBase:'Fuerza y control',atBox:'Boxeo y reacción',atPies:'Rapidez e impulso',atFondo:'Base aeróbica'
  };
  const semana=['atBase','atBox','libre','atPies','libre','atFondo','libre'];
  const ejercicios={
    marcha_alta:['Marcha cómoda','Mantén un ritmo que te permita hablar.'],
    movilidad_brazos:['Movilidad de hombros','Círculos cómodos y sin forzar.'],
    sentadilla:['Sentadilla','Baja hasta donde controles la postura.'],
    flexion_pared:['Flexión en pared','Manos a la altura del pecho sobre una pared firme. Mantén el cuerpo alineado.'],
    bisagra:['Bisagra de cadera','Cadera hacia atrás, espalda neutra, sin carga.'],
    paso_lateral:['Pasos laterales','Pasos cortos entre dos marcas de cinta. Frena con control.'],
    impulso:['Subida rápida','Desde media sentadilla, sube con intención rápida sin saltar. Vuelve con calma.'],
    bird_dog:['Bird dog','Alterna los lados sin girar el tronco.'],
    dead_bug:['Dead bug','Alterna brazo y pierna sin arquear la espalda.'],
    ytw_pie:['Control de hombros','Dibuja una Y, una T y una W sin peso.'],
    remo_inclinado_bilateral:['Remo suave','Solo si dominas el gesto y con carga ligera supervisada.'],
    talones:['Talones','Usa un apoyo estable si lo necesitas.'],
    sombra_desplazamiento:['Sombra técnica','Practica el ritmo en el aire, sin impacto ni pesas.'],
    'sombra:1-2':['Coordinación en sombra','Sombra suave. Mantén el equilibrio y vuelve a la postura inicial.'],
    reaccion:['Señal al azar','Un paso corto hacia el lado indicado. Regresa al centro sin cruzar los pies.'],
    boxer_skip:['Ritmo de pies','Alterna apoyos suaves, sin buscar altura.'],
    rebote:['Cambios de ritmo','Mantén los apoyos suaves. Puedes marchar en su lugar.']
  };
  const bloques={
    atBase:['sentadilla','flexion_pared','bisagra','ytw_pie','talones','dead_bug'],
    atBox:['paso_lateral','reaccion','sombra_desplazamiento','sombra:1-2','reaccion','marcha_alta'],
    atPies:['paso_lateral','impulso','reaccion','boxer_skip','bisagra','marcha_alta'],
    atFondo:['marcha_alta','paso_lateral','marcha_alta','sombra_desplazamiento','marcha_alta','rebote']
  };
  const es=k=>Object.hasOwn(nombres,k);
  const activo=()=>S.kage.plan?.includes('atBox')&&!Semana.activo();
  function evaluar(k){
    const ult=S.extras.filter(x=>x.tipo==='guiada'&&x.foco===k).slice(-2);
    const semanaSuave=esDescarga(semanaCiclo().semana),u=ult.at(-1);
    const facil=semanaSuave||u&&(!u.completo||u.revision==='dificil');
    const avanzar=ult.length===2&&ult.every(x=>x.completo&&x.revision==='control')&&new Set(ult.map(x=>x.fecha)).size===2;
    const nivel=facil?0:avanzar?2:1;
    const razon=semanaSuave?'Semana de descarga.':facil?'Tu última sesión de este tipo quedó parcial o la marcaste exigente.':avanzar?'Completaste dos sesiones con control en días distintos.':'Mantén el ritmo base hasta registrar dos sesiones con control.';
    return {nivel,razon}
  }
  function crear(k){
    if(!es(k))throw Error('Enfoque desconocido');
    const {nivel,razon}=evaluar(k),principal=bloques[k].slice();
    if(k==='atBase'&&Entrenador.equipo().pesas)principal[3]='remo_inclinado_bilateral';
    const tiempo=k==='atFondo'?[30,40,45][nivel]:[15,20,25][nivel];
    const secuencia=['marcha_alta','movilidad_brazos','marcha_alta','paso_lateral','bisagra',...principal,...principal,'marcha_alta','movilidad_brazos','marcha_alta'];
    const segs=[];
    secuencia.forEach((id,i)=>{
      const activo=i>=5&&i<17,reaccion=id==='reaccion',fig=reaccion?'paso_lateral':id;
      const dur=!activo?30:reaccion?12:['boxer_skip','impulso'].includes(id)?[6,8,8][nivel]:tiempo;
      const [combo,info]=ejercicios[id];
      const ordenes=reaccion?Array.from({length:3},()=>['Izquierda','Centro','Derecha'][Math.floor(Math.random()*3)]):null;
      segs.push({tipo:'work',etq:i<5?'Calentamiento':i>=17?'Vuelta a la calma':reaccion?'Mira la señal':nombres[k],fig,combo,info,dur,ordenes,ronda:i+1,total:20,cardio:1,principal:activo});
      segs.push({tipo:'rest',etq:'Descanso',dur:60-dur,ronda:i+1,total:20,info:'Recupera la respiración.'})
    });
    return {id:uid('g'),nombre:nombres[k],foco:k,atleta:true,nivel,motivo:razon,min:20,trabajo:tiempo,lista:principal,segs,i:0,transcurrido:0,segundos:0,hechos:{},saltos:0}
  }
  function mostrar(k){
    const p=crear(k);
    modal(`<div class="row sb"><span class="kicker">Sin contacto · 20 min</span><button class="btn ghost sm" data-act="cerrar-modal">Cerrar</button></div>
      <h2>${p.nombre}</h2><p class="sm">${p.motivo} ${['Menor duración de trabajo','Ritmo base','Progresión moderada'][p.nivel]}.</p>
      <p class="mut sm">5 min de preparación, 2 vueltas de 6 min y 3 min de vuelta a la calma. Cada minuto incluye la recuperación. Puedes parar antes.</p>
      ${p.lista.map((id,i)=>`<div class="kline sm"><span><b>${ejercicios[id][0]}</b><small>${ejercicios[id][1]}</small></span><b>${p.segs[10+i*2].dur} s</b></div>`).join('')}
      <p class="sm">Usa un espacio despejado y una superficie estable. Coloca la pantalla a la vista, nunca en la mano. Para «Centro» quédate en tu sitio. Detente con dolor, mareo o pérdida de control.</p>
      ${Entrenador.sugerir().foco===k&&!S.activa&&!Timer.sq&&!S.kage.temporizador&&!S.kage.reloj?`<button class="btn full" data-act="ainiciar" data-k="${k}">Empezar sesión</button>`:'<p class="mut sm">Vista previa. La sesión se habilita cuando corresponde al plan de hoy y a tu estado.</p>'}
      <button class="btn ghost full" data-act="aver" style="margin-top:8px">Ver semana tipo</button>`)
  }
  function iniciar(k){
    const d=Entrenador.sugerir();
    if(!es(k)||d.foco!==k||S.activa||Timer.sq||S.kage.reloj||S.kage.temporizador)return toast('Revisa el plan de hoy antes de empezar.');
    S.kage.temporizador=crear(k);if(!guardar()){delete S.kage.temporizador;return}
    ACT.kseguir()
  }
  function senal(s,t,sq){
    if(!s.ordenes)return;
    const j=Math.min(2,Math.floor(t/4)),texto=s.ordenes[j];
    if(sq.senal===s&&sq.indiceSenal===j)return;
    sq.senal=s;sq.indiceSenal=j;
    $('#tmFig').classList.add('hidden');$('#timer').classList.remove('con-fig');
    $('#tmCombo').textContent=({Izquierda:'← ',Derecha:'→ ',Centro:'● '})[texto]+texto;
    $('#tmInfo').textContent='Señal '+(j+1)+' de 3 · Centro significa quedarse quieto.';
    if(!sq.atrasado)Voz.decir(texto,{prio:2})
  }
  function revisar(id){
    const x=S.extras.find(y=>y.id===id&&es(y.foco));if(!x)return;
    modal(`<div class="row sb"><h2>${esc(x.nombre)}</h2><button class="btn sm ghost" data-act="cerrar-modal">Cerrar</button></div>
      <p>¿Cómo se sintió la sesión?</p><p class="mut sm">Tu respuesta ajusta la próxima sesión del mismo tipo. No cambia tus XP.</p>
      ${Object.entries({control:'Cómoda y con buena técnica',normal:'Normal, mantendría el ritmo',dificil:'Exigente o perdí la técnica'}).map(([k,t])=>`<button class="btn ghost full" style="margin-top:7px" aria-pressed="${x.revision===k}" data-act="avalorar" data-id="${esc(id)}" data-k="${k}">${t}</button>`).join('')}`)
  }
  function ver(){
    modal(`<div class="row sb"><span class="kicker">Plan semanal · 4 sesiones</span><button class="btn ghost sm" data-act="cerrar-modal">Cerrar</button></div>
      <h2>Boxeo y preparación física</h2><p class="sm">Trabajo en sombra, fuerza general, coordinación, reacción y base aeróbica. Cuatro sesiones de 20 min. Este plan sustituye la propuesta semanal. Cuenta también el tiempo de entrenamiento del club.</p>
      ${semana.map((k,i)=>`<div class="kline sm"><b>${DIAS[(i+1)%7]}</b>${es(k)?`<button class="klink" data-act="aprevia" data-k="${k}">${nombres[k]} →</button>`:'<span>Descanso</span>'}</div>`).join('')}
      <p class="sm mut">La progresión depende de tu registro de técnica y esfuerzo. Los intervalos rápidos siguen siendo breves. Si registras molestias se recomienda descanso.</p>
      <details><summary>Seguridad personal</summary><p class="sm">Reconoce salidas y zonas concurridas. Ante una amenaza, aléjate, pide ayuda y busca a un adulto de confianza. Ensaya con tu entrenador cómo pedir espacio y llegar a un lugar seguro. Sin armas, contacto ni golpes a la cabeza.</p></details>
      <button class="btn full" data-act="aplan">${S.kage.planGuardado?'Recuperar semana anterior':'Usar esta semana'}</button><button class="btn full ghost" style="margin-top:10px" data-act="amarcas">Ver rendimiento</button>`)
  }
  const acciones={aver:ver,aprevia:d=>mostrar(d.k),ainiciar:d=>iniciar(d.k),arevisar:d=>revisar(d.id),
    avalorar:d=>{const x=S.extras.find(y=>y.id===d.id&&es(y.foco));if(!x||!['control','normal','dificil'].includes(d.k))return;
      x.revision=d.k;const ok=guardar();cerrarModal();render();if(ok)toast(evaluar(x.foco).razon,5000)},
    aplan:()=>{if(S.kage.planGuardado){S.kage.plan=S.kage.planGuardado;delete S.kage.planGuardado}else{S.kage.planGuardado=Entrenador.plan().slice();S.kage.plan=semana.slice()}
      const ok=guardar();cerrarModal();render();if(ok)toast('Semana actualizada. Puedes editar cada día.')},
    amarcas:()=>{cerrarModal();ACT.nav({v:'progreso'});$('#rendimiento').scrollIntoView({block:'start'})}
  };
  return {acciones,es,nombres,ejercicios,crear,evaluar,mostrar,senal,revisar,activo}
})();
