'use strict';
const Evolucion=(()=>{
  const registros=()=>[...S.sesiones,...S.extras].filter(x=>x.fuerza?Kage.trabajo(x):x.segundos>0);
  const nivel=()=>Math.max(0,RANGOS().findIndex(x=>x.id===S.rango.actual));
  const fondos=['Patio del alba','Bosque de cedros','Puerto lunar','Templo de ceniza','Cumbre de jade','Santuario del Kage'];
  function estado(){
    const todo=registros(),dias=new Set(todo.map(x=>x.fecha)).size,mes=isoLocal().slice(0,7);
    const clases=new Set(todo.filter(x=>x.fecha.startsWith(mes)).map(x=>x.diaId||x.foco||x.tipo));
    const tecnico=todo.filter(x=>x.tipo==='dojo'&&x.completo).length;
    const estudio=S.kage.estudio||{};
    const descanso=new Set(S.kage.descansos).size;
    const pistas=[
      {id:'a',rama:'Control',nombre:'Fundamentos',valor:dias,meta:1,pista:'Día con actividad',premio:'Máscara de acero'},
      {id:'b',rama:'Control',nombre:'Versatilidad',padre:'a',valor:new Set(todo.map(x=>x.diaId||x.foco||x.tipo)).size,meta:3,pista:'Enfoques diferentes',premio:'Armadura de jade'},
      {id:'c',rama:'Técnica',nombre:'Observación',valor:Object.keys(estudio).length,meta:3,pista:'Fichas 3D consultadas',premio:'Máscara de fuego'},
      {id:'d',rama:'Técnica',nombre:'Aprendiz',padre:'c',valor:tecnico,meta:1,pista:'Lección del dojo completada',premio:'Armadura de cobre'},
      {id:'e',rama:'Equilibrio',nombre:'Pausa consciente',valor:descanso,meta:1,pista:'Descanso registrado',premio:'Título · Serenidad'},
      {id:'f',rama:'Equilibrio',nombre:'Ritmo propio',padre:'e',valor:dias,meta:4,pista:'Días de actividad, sin racha',premio:'Título · Constancia'}
    ];
    const ok={};for(const p of pistas)ok[p.id]=(!p.padre||ok[p.padre])&&p.valor>=p.meta;
    const mesListo=clases.size>=3&&S.kage.descansos.some(x=>x.startsWith(mes));
    return {pistas,ok,mesListo,clases:clases.size,descansoMes:S.kage.descansos.some(x=>x.startsWith(mes)),
      secretos:[[todo.some(s=>s.lluvia),'Bajo la lluvia'],[Object.keys(estudio).length>=6,'El observador'],[S.kage.descansos.length>0&&tecnico>0,'Calma y técnica']]}
  }
  const inventario=[['mascara','Máscara',['Obsidiana','Acero','Fuego'],['','a','c']],['armadura','Armadura',['Grafito','Jade','Cobre'],['','b','d']],['titulo','Título',['Shinobi','Serenidad','Constancia','Explorador'],['','e','f','m']],['postura','Postura',['Reposo','Guardia'],['','']],['guantes','Guantes en guardia',['Grafito','Ámbar','Jade'],['','a','b']]];
  function aspecto(){
    const e=S.kage.estilo||{};
    return {postura:e.postura||0,guantes:e.guantes||0,mascara:e.mascara||0,armadura:e.armadura||0,titulo:inventario[2][2][e.titulo]||'Shinobi'}
  }
  function panel(){
    const e=estado(),m=MESES[new Date().getMonth()];
    const disponible=id=>!id||e.ok[id]||id==='m'&&(e.mesListo||S.kage.explorador);
    return `<section class="card dperfil"><div class="row sb"><div><div class="kicker">Tu identidad</div><h2>${esc(S.ajustes.voz.apodo||'Shinobi')}</h2></div><button class="btn ghost sm" data-act="didentidad">Editar</button></div>
    <p class="mut sm">${fondos[nivel()]} · El paisaje evoluciona con tu rango.</p>
    ${inventario.map(([k,n,items,ids])=>`<div class="kfield"><b>${n}</b><div class="kopts">${items.map((t,i)=>`<button aria-pressed="${(S.kage.estilo?.[k]||0)===i}" data-act="dobjeto" data-k="${k}" data-i="${i}" ${disponible(ids[i])?'':'disabled'}>${disponible(ids[i])?'':'◇ '}${t}</button>`).join('')}</div></div>`).join('')}
    <button class="btn full ghost" data-act="dtarjeta">Crear tarjeta de progreso</button></section>
    <section class="card dmensual"><div class="kicker">Misión de ${m}</div><h2>Las tres sendas</h2><p>Explora tres tipos de actividad y reserva un día de descanso este mes.</p><div class="row sb sm"><b>${Math.min(3,e.clases)} / 3 enfoques</b><b>${e.descansoMes?'✓':'○'} Descanso</b></div>
    <p class="sm">${e.mesListo?'Completada · Título Explorador desbloqueado':'Recompensa · Título Explorador'}</p></section>
    <div class="card"><h2>Árbol de habilidades</h2><p class="mut sm">Cada rama abre un segundo objetivo y desbloquea objetos al cumplirlo.</p>
    ${e.pistas.map(p=>`${p.padre?'':'<h3 class="drama">'+p.rama+'</h3>'}<div class="dnodo ${e.ok[p.id]?'logrado':''}"><span>${e.ok[p.id]?'✓':p.padre&&!e.ok[p.padre]?'◇':'○'}</span><div><b>${p.nombre}</b><small>${p.pista} · ${Math.min(p.meta,p.valor)}/${p.meta}</small><small>${p.premio}</small></div></div>`).join('')}
    <details><summary>Logros secretos · ${e.secretos.filter(x=>x[0]).length}/3</summary>${e.secretos.map(([ok,t])=>`<p>${ok?'✦ '+t:'◇ Por descubrir'}</p>`).join('')}</details></div>`
  }
  function paisaje(){
    const n=nivel();
    const cedros=Array.from({length:17},(_,i)=>`<path transform="translate(${144+i*17} ${183+15*Math.cos(i)}) scale(${.45+.65*Math.abs(Math.cos(i*7))})" d="M0-88L-10-53H-6L-16-27H-10L-21-5H-2V7H2V-5H21L10-27H16L6-53H10Z"/>`).join('');
    const torii='<path d="M147 67Q198 80 249 67L244 77Q198 87 152 77ZM155 92H242V98H155ZM167 78H175L170 174H158ZM219 78H227L236 174H224ZM193 77H203V97H193Z"/>';
    const escena=[
      '',
      cedros,
      '<circle cx="310" cy="105" r="86" fill="#ccd9ff"/><path fill="#222a3b" d="M125 163H420V235H125Z"/><path stroke="#b6dbff" opacity=".4" d="M171 182h66m-70 9h25m184-23h40m-66 10h48m-146 28h73"/><path d="M178 154l6 7h46l8-7ZM204 149V98l-22 51ZM208 149v-33l18 33Z"/>',
      torii+'<path fill="#ffad63" d="M176 103h9v17h-9zM210 103h9v17h-9z"/>',
      '<path fill="#224248" d="M65 180L188 51 222 81 242 67 376 174Z"/><path fill="#abcac7" d="M145 97L188 51 222 81 242 67 263 84 244 78 216 96 197 75 187 92 179 80Z"/>'+cedros,
      '<circle cx="300" cy="117" r="108" fill="none" stroke="#ffe19a" stroke-width="2"/>'+torii+'<g transform="translate(300 20) scale(.5)">'+torii+'</g><path fill="#ffa747" d="M156 97h5v34h-5zM233 97h5v34h-5zM377 67h3v19h-3z"/>'
    ];
    return `<g fill="#131820">${escena[n]||''}</g>`
  }
  function ambiente(){
    const n=nivel();
    return `<div class="dambiente dnivel${n}" aria-hidden="true">${Array.from({length:6+2*n},(_,i)=>`<i style="left:${(i*37+21)%100}%;top:${(i*23+13)%90}%;animation-delay:-${i*.83}s"></i>`).join('')}</div>`
  }
  function victoria(s){
    if(!s)return;const layer=$('#dvictoria');if(!layer)return;
    layer.innerHTML=`<div class="dmedalla"><canvas data-model="hero" data-saludo="1" aria-hidden="true"></canvas><small>Misión guardada</small><b>+${s.xp.total} XP</b></div>`;
    layer.hidden=false;const c=layer.querySelector('canvas');if(c){c.dataset.inicio=performance.now();Shinobi.montar()}clearTimeout(victoria.t);victoria.t=setTimeout(()=>{layer.hidden=true;layer.innerHTML=''},2100)
  }
  function visitar(k){if(!Fig.spec(k))return;S.kage.estudio??={};if(!S.kage.estudio[k]){S.kage.estudio[k]=1;guardar()}}
  function tarjeta(){
    const cv=document.createElement('canvas');cv.width=1080;cv.height=1350;const ctx=cv.getContext('2d');
    const grad=ctx.createLinearGradient(0,0,0,1350);grad.addColorStop(0,'#242632');grad.addColorStop(1,'#080b10');ctx.fillStyle=grad;ctx.fillRect(0,0,1080,1350);
    const color=Shinobi.color();ctx.fillStyle=color;ctx.beginPath();ctx.arc(816,310,232,0,Math.PI*2);ctx.fill();
    function label(t,x,y,fs,col='#f8f6ee'){ctx.fillStyle=col;ctx.font='800 '+fs+'px system-ui';ctx.fillText(t,x,y,930)}
    label('RXN   KAGE     /     03',75,102,36,color);label('影',695,392,230,'#14171e');
    label(aspecto().titulo.toUpperCase(),75,535,36,color);label(S.ajustes.voz.apodo||'Shinobi',70,650,94);
    label(rangoActual().nombre,75,724,46);ctx.fillStyle='#4b5057';ctx.fillRect(75,791,930,2);
    const regs=registros();[['Experiencia',fmtNum(xpTotal())+' XP'],['Días activos',new Set(regs.map(x=>x.fecha)).size],['Actividades',regs.length]].forEach(([k,v],i)=>{label(k,75,901+i*118,41,'#b7bcc5');ctx.textAlign='right';label(String(v),1000,901+i*118,57);ctx.textAlign='left'});
    label('CONSTANCIA  /  TÉCNICA  /  EQUILIBRIO',75,1270,28,color);
    const data=cv.toDataURL('image/png');
    modal(`<div class="row sb"><h2>Tarjeta personal</h2><button class="btn ghost sm" data-act="cerrar-modal">Cerrar</button></div><img style="display:block;max-height:54vh;max-width:100%;margin:10px auto" src="${data}" alt="Tarjeta con tu alias, rango y actividad"><a class="btn full" download="Mi-Kage.png" href="${data}">Guardar imagen</a>`)
  }
  function actualizar(){if(S.kage.explorador||!estado().mesListo)return;S.kage.explorador=true;guardar()}
  const acciones={
    didentidad:()=>modal(`<h2>Nombre del shinobi</h2><input id="dalias" maxlength="20" class="inp" value="${esc(S.ajustes.voz.apodo)}" placeholder="Tu alias"><div class="grid2" style="margin-top:12px"><button data-act="cerrar-modal" class="btn ghost">Cancelar</button><button class="btn" data-act="dalias">Guardar</button></div>`),
    dalias:()=>{S.ajustes.voz.apodo=$('#dalias').value.trim().replace(/[<>]/g,'').slice(0,20);guardar();cerrarModal();render()},
    dobjeto:d=>{S.kage.estilo??={};S.kage.estilo[d.k]=+d.i;guardar();render()},
    dtarjeta:tarjeta
  };
  return {acciones,aspecto,actualizar,paisaje,ambiente,panel,victoria,visitar,estado,nivel}
})();
