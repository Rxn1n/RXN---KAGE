'use strict';
const Informes=(()=>{
  const at=['Fuerza','Resistencia','Control','Movilidad','Técnica','Constancia'];
  const lista=()=>[...S.sesiones,...S.extras].filter(x=>x.fuerza?Kage.trabajo(x):x.segundos>0);
  function resumen(data){
    const ss=data.flatMap(s=>s.fuerza||[]),sets=ss.flatMap(e=>e.series.map(x=>({...x,medida:e.medida}))).filter(x=>x.hecha&&x.valor>0);
    const kg=sets.filter(x=>x.medida!=='s').reduce((a,x)=>a+(x.kg||0)*x.valor,0);
    const ids=new Set(data.filter(s=>s.fuerza).map(s=>s.id));
    const seg=data.reduce((a,s)=>a+(s.fuerza?statsSesion(s).dur/1000:ids.has(s.sesionId)?0:s.segundos||0),0);
    const cnt=f=>data.filter(f).length;
    const v=[sets.length,cnt(x=>x.tipo==='cardio'||x.tipo==='guiada'||x.saco?.asaltosHechos&&!Cierre.registros(x).length),ss.filter(e=>e.medida==='s'&&e.series.some(x=>x.hecha)).length,cnt(x=>x.extraId==='movilidad'||x.foco==='movilidad'),cnt(x=>x.tipo==='dojo'||x.tipo==='combate'||x.saco?.asaltosHechos),new Set(data.map(s=>s.fecha)).size];
    return {v,kg:Math.round(kg*10)/10,min:Math.round(seg/60),n:data.length,xp:data.reduce((a,s)=>a+(s.fuerza?xpDe(s):s.xp||0),0)}
  }
  function periodo(n=UI.periodo||3,off=UI.desfase||0){
    const d=new Date(),inicio=new Date(d.getFullYear(),Math.floor(d.getMonth()/n)*n+off*n,1),all=lista();
    const mes=i=>isoLocal(new Date(inicio.getFullYear(),inicio.getMonth()+i,1)).slice(0,7);
    const dentro=i=>all.filter(s=>s.fecha.slice(0,7)>=mes(i)&&s.fecha.slice(0,7)<mes(i+n));
    const a=dentro(0),b=dentro(-n);
    const serie=Array.from({length:n},(_,i)=>{const m=mes(i);return {m,...resumen(a.filter(s=>s.fecha.startsWith(m)))}});
    const titulo=(n===1?MESES[inicio.getMonth()]:n===3?'Trimestre '+(1+inicio.getMonth()/3):'Año')+' '+inicio.getFullYear();
    return {n,serie,titulo,a:resumen(a),b:resumen(b),historico:a}
  }
  function records(datos){
    const dict=new Map();
    for(const s of datos)for(const e of s.fuerza||[])for(const x of e.series){
      if(!x.hecha||!(x.valor>0))continue;
      const id=e.ejId+'|'+e.medida, kg=x.kg||0,reg=dict.get(id);
      if(!reg||kg>reg.kg||kg===reg.kg&&x.valor>reg.valor)
        dict.set(id,{nombre:e.nombre,fecha:s.fecha,kg,valor:x.valor,txt:x.valor+(e.medida==='s'?' s':' reps')+(kg?' · '+fmtKg(kg):'')})
    }
    return [...dict.values()].sort((a,b)=>a.nombre.localeCompare(b.nombre,'es'))
  }
  function ver(){
    const p=periodo(),j=UI.atributo||0,vals=p.serie.map(s=>j===6?s.kg:s.v[j]),max=Math.max(1,...vals);
    const filas=records(p.historico);
    return `<section class="card dperiodo"><div class="row sb"><h2>Balance</h2><button class="klink" data-act="dpdf">Guardar PDF ↓</button></div>
    <div class="kopts">${[[1,'Mes'],[3,'Trimestre'],[12,'Año']].map(([n,v])=>`<button aria-pressed="${p.n===n}" data-act="dperiodo" data-id="${n}">${v}</button>`).join('')}</div>
    <div class="row sb dfechas"><button class="btn ghost sm" aria-label="Periodo anterior" data-act="doffset" data-id="-1">‹</button><b>${p.titulo}</b><button class="btn ghost sm" aria-label="Periodo siguiente" data-act="doffset" data-id="1" ${UI.desfase?'':'disabled'}>›</button></div>
    <div class="dmetricas">${[['Actividades',p.a.n,p.b.n],['Minutos',p.a.min,p.b.min],['Series',p.a.v[0],p.b.v[0]],['XP de actividad',p.a.xp,p.b.xp]].map(([k,v,u])=>`<div><small>${k}</small><b>${v}</b><small>Antes · ${u}</small></div>`).join('')}</div>
    <p class="mut xs">Comparación con el periodo anterior completo. Los minutos de cardio vinculado a una misión se cuentan una sola vez.</p>
    <select class="inp" aria-label="Serie del gráfico" id="dgraf">${[...at,'Volumen externo'].map((t,i)=>`<option value="${i}" ${i===j?'selected':''}>${t}</option>`).join('')}</select>
    <div class="dgraf">${p.serie.map((s,i)=>`<div><small>${vals[i]}</small><i style="height:${Math.max(2,vals[i]/max*95)}px"></i><small>${MESES[+s.m.slice(-2)-1].slice(0,p.n===12?1:3)}</small></div>`).join('')}</div>
    <p class="mut xs">${['Series de fuerza','Sesiones guiadas o cardio','Ejercicios isométricos registrados','Sesiones de movilidad','Sesiones de técnica','Días activos','Repeticiones por kg registrados. Excluye el peso corporal y los isométricos.'][j]}</p>
    <details><summary>Mejores marcas del periodo · ${filas.length}</summary><p class="mut xs">Primero se compara el peso registrado, después las repeticiones o segundos.</p>${filas.map(r=>`<div class="kline sm"><span>${esc(r.nombre)}<small>${fechaCorta(r.fecha)}</small></span><b>${r.txt}</b></div>`).join('')||'Sin registros en este periodo.'}</details></section>`
  }
  // Escritura PDF 1.4 sin red, fuentes base con codificación WinAnsi y páginas A4.
  function pdf(p){
    const paginas=[],fecha=new Date().toLocaleDateString('es-EC');
    const color='0.11 0.13 0.17',acento='0.78 0.25 0.09',gris='0.32 0.36 0.4';
    const safe=t=>String(t).normalize('NFC').replace(/[^\x20-\x7e\xa0-\xff]/g,' ').replace(/([\\()])/g,'\\$1');
    let y=0,stream='';
    const rect=(x,y,w,h,c)=>stream+=`${c} rg ${x} ${842-y-h} ${w} ${h} re f\n`;
    const txt=(x,y,s,size=11,c=color,b=false)=>stream+=`BT /F${b?2:1} ${size} Tf ${c} rg ${x} ${842-y} Td (${safe(s)}) Tj ET\n`;
    const inicio=()=>{
      stream='';rect(0,0,595,108,color);rect(0,106,595,4,'1 0.40 0.17');
      txt(40,36,'RXN KAGE     /     INFORME DE ACTIVIDAD',11,'1 0.55 0.30',true);
      txt(40,81,p.titulo,27,'1 1 1',true);txt(355,78,(S.ajustes.voz.apodo||'Shinobi').slice(0,20),14,'1 1 1',true);
      txt(40,816,'RXN KAGE    /    '+fecha+'    /    Datos del dispositivo',9,gris);txt(515,816,'Pág. '+(paginas.length+1),9,gris);y=146
    };
    const espacio=h=>{if(y+h>785){paginas.push(stream);inicio()}};
    function titulo(t){espacio(65);txt(40,y,t,16,color,true);y+=25}
    function fila(arr,x,b=false){
      espacio(22);if(b)rect(38,y-14,518,20,'0.94 0.94 0.95');
      arr.forEach((t,i)=>txt(x[i],y,t,10,b?gris:color,b));y+=22
    }
    inicio();titulo('Resumen   /   '+rangoActual().nombre);
    const x=[44,242,369,483];
    fila(['Indicador','Periodo','Previo','Cambio'],x,true);
    for(const [nome,a,b] of [['Actividades',p.a.n,p.b.n],['Minutos',p.a.min,p.b.min],['Series',p.a.v[0],p.b.v[0]],['Volumen externo (kg)',p.a.kg,p.b.kg],['XP de actividad',p.a.xp,p.b.xp]])fila([nome,a,b,Math.round((a-b)*10)/10],x);
    y+=13;titulo('Evolución por mes');
    const xs=[44,126,193,257,323,393,461,515];
    fila(['Mes','Días','Series','Resist.','Control','Movil.','Técn.','Min.'],xs,true);
    for(const s of p.serie)fila([s.m,s.v[5],...s.v.slice(0,5),s.min],xs);
    y+=7;txt(40,y,'Resistencia incluye cardio y sesiones guiadas. Control cuenta ejercicios isométricos.',9,gris);y+=15;
    txt(40,y,'El volumen suma kg registrados por repetición. Los XP excluyen los bonos semanales.',9,gris);y+=32;
    titulo('Marcas del periodo');const rs=records(p.historico);if(!rs.length)txt(40,y,'Sin series registradas.',11,gris);
    const encabezado=()=>fila(['Ejercicio','Marca','Fecha'],[44,335,476],true);
    if(rs.length)encabezado();
    for(const r of rs){if(y+24>785){espacio(45);titulo('Marcas del periodo');encabezado()}fila([r.nombre.slice(0,48),r.txt,r.fecha],[44,335,476])}
    paginas.push(stream);
    const obj=['','<< /Type /Catalog /Pages 2 0 R >>',`<< /Type /Pages /Count ${paginas.length} /Kids [${paginas.map((_,i)=>(5+2*i)+' 0 R').join(' ')}] >>`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'];
    paginas.forEach((t,i)=>{obj.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${6+i*2} 0 R >>`,`<< /Length ${t.length} >>\nstream\n${t}endstream`)});
    let out='%PDF-1.4\n',offsets=['0000000000 65535 f \n'];for(let i=1;i<obj.length;i++){offsets.push(String(out.length).padStart(10,'0')+' 00000 n \n');out+=i+' 0 obj\n'+obj[i]+'\nendobj\n'}
    out+=`xref\n0 ${obj.length}\n${offsets.join('')}trailer\n<< /Size ${obj.length} /Root 1 0 R >>\nstartxref\n${out.length}\n%%EOF\n`;
    return Uint8Array.from(out,x=>x.charCodeAt(0))
  }
  function refresh(){const el=$('.dperiodo');if(el)el.outerHTML=ver()}
  document.addEventListener('change',e=>{if(e.target.id==='dgraf'){UI.atributo=+e.target.value;refresh()}});
  const acciones={dperiodo:d=>{UI.periodo=+d.id;UI.desfase=0;refresh()},doffset:d=>{UI.desfase=Math.min(0,(UI.desfase||0)+Number(d.id));refresh()},dpdf:()=>{const p=periodo();compartirArchivo('RXN-KAGE-'+p.serie[0].m+'-'+p.n+'m.pdf',pdf(p),'application/pdf')}};
  function ejercicios(s){
    const l=[...(s.fuerza||s.ejercicios||[])];
    const sc=s.saco;
    if(sc?.asaltosHechos||s.asaltos){const c=sc?.combos?.[0]||s.combos?.[0]||'1-2';l.push({fig:'combo:'+c,nombre:sc?.nombre||s.nombre||'Saco',bloques:sc?.asaltosHechos||s.asaltos})}
    if(s.tipo==='combate'||s.tipo==='dojo')l.push(...(s.movimientos||[]).filter(x=>!x.fig.startsWith('combo:')&&!x.fig.startsWith('sombra:')));
    if(s.tipo==='cardio'&&!l.length&&s.hechos>0){
      const r=s.rutinaId!=='sorpresa'&&cardioRutina(s.rutinaId);if(r){
        const blocks=segsCardio(r,s.lluvia).filter(x=>x.fig&&x.tipo!=='rest'&&x.tipo!=='prep').slice(0,s.hechos);
        l.push(...blocks.map(x=>({fig:x.fig,nombre:x.ej||x.combo||s.nombre,bloques:1})))
      }
    }
    if(s.abs?.rondasHechas)for(const e of rutinaAbs(s)?.ejercicios||[])l.push({nombre:e.nombre,fig:Fig.clave(e.id,e.nombre),bloques:s.abs.rondasHechas});
    return l
  }
  return {acciones,ver,periodo,records,pdf,ejercicios}
})();
