'use strict';
// Ejecutar con Node 20+. No usa el navegador, datos personales ni servicios externos.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
process.chdir(__dirname);
const read=f=>fs.readFileSync(f,'utf8');
const elms=new Map(),noop=()=>{};
let traces=0;
const ctx=new Proxy({lineTo(x,y){assert.ok(Number.isFinite(x)&&Number.isFinite(y));traces++}},{get:(o,k)=>o[k]||noop});
const el=()=>({dataset:{},addEventListener:noop,innerHTML:'',classList:{add:noop,remove:noop,toggle:noop,contains:()=>false},hidden:false,
querySelectorAll:()=>[],querySelector:()=>null,style:{setProperty:noop},scrollIntoView:noop,remove:noop,insertAdjacentHTML:noop,appendChild:noop,setAttribute:noop,
getContext:()=>ctx,clientWidth:280,clientHeight:320,getBoundingClientRect:()=>({top:20,bottom:340}),isConnected:true});
const query=s=>{if(!elms.has(s))elms.set(s,el());return elms.get(s)};
const document={querySelector:query,createElement:el,querySelectorAll:s=>s==='canvas[data-model]'?['hero','entero'].map(model=>({...el(),dataset:{model}})):[],body:el(),documentElement:el(),addEventListener:noop};
let db=new Map(),fallo=false;
const mundo={console,document,URL,innerWidth:390,btoa,atob,setTimeout:noop,clearTimeout:noop,setInterval:noop,clearInterval:noop,navigator:{},location:{protocol:'file:'},innerHeight:900,
  localStorage:{getItem:k=>db.get(k)??null,removeItem(k){db.delete(k)},setItem(k,s){if(fallo)throw Error('cuota');db.set(k,s)}},addEventListener:noop,matchMedia:()=>({matches:false}),
  requestAnimationFrame:()=>1,cancelAnimationFrame:noop,performance,Audio:class{addEventListener(){} pause(){}},scrollTo:noop,assert};
mundo.window=mundo;
const entradas13={};
document.addEventListener=(k,fn)=>{if(['pointerdown','keydown','visibilitychange'].includes(k))(entradas13[k]??=[]).push(fn)};
const c=vm.createContext(mundo),run=(s,f='pruebas')=>vm.runInContext(s,c,{filename:f});
if(process.argv[2]){for(const [,txt] of read(process.argv[2]).matchAll(/<script>([\s\S]*?)<\/script>/g))run(txt,'portable')}else for(const [,f] of read('index.html').matchAll(/<script src="(.*?)"/g))run(read(f),f);
assert.match(query('#app').innerHTML,/Entrenamiento a medida/);
assert.ok(traces>1000);
console.log('Inicio y geometría 3D correctos');
run(`
assert.equal(P().dias.length,6);
const viejo=estadoNuevo();viejo.ajustes={ytKey:'clave-local'};viejo.rango.actual='genin';
S=Kage.validar(viejo);
assert.equal(S.rango.actual,'genin');assert.equal(P().dias.length,6);
assert.equal(Kage.validar(clone(S)).programa.dias.length,6);
assert.equal(Kage.copia().ajustes.ytKey,undefined);
assert.equal(Kage.leerCopia(JSON.stringify({app:'shinobi',datos:Kage.copia()})).ajustes.ytKey,'clave-local');
assert.throws(()=>Kage.leerCopia('{}'));
assert.equal(guardar(),true);cargar();assert.equal(Kage.bloqueado,false);
console.log('Migración, respaldo y restauración de datos correctos');
for (const v of ['hoy','catalogo','perfil','progreso','historial','ajustes','plan']){UI.vista=v;render();assert.ok($('#app').innerHTML.length>20,v)}
for(const v of ['constancia','fuerza','saco','cuerpo']){UI.vprog=v;assert.ok(vProgreso().length>100)}
for(const d of P().dias)for(const lluvia of [false,true]){
  UI.lluvia=lluvia;UI.diaSel=d.id;
  const vista=vHoy(),s=crearSesion(d.id,lluvia);
  for(const e of s.fuerza)assert.ok(vista.includes(esc(e.nombre)),e.nombre);
  assert.equal(xpSesion(s).total,0);S.activa=s;UI.vista='sesion';
  for(const [p] of PASOS){if(p==='abs'&&!s.abs)continue;s.paso=p;render()}
  terminarSesion();assert.ok(S.activa);assert.equal(S.sesiones.length,0);
}
for(const r of P().rutinas_extra){S.activa=crearSesion(null,false,r.id);assert.equal(xpSesion(S.activa).total,0);modalExtra(r.id)}
S.activa=null;
console.log('Seis misiones con y sin lluvia, siete extras, vistas y bloqueo de XP correctos');
for(const min of [12,16,20])for(const impacto of ['alto','bajo'])for(const saco of [true,false])for(const mancuernas of [true,false]){
  UI.cardioOpts={min,impacto,saco,mancuernas};const r=generarCardio();assert.equal(estCardio(r,false).seg,min*60);
}
for(const min of [20,30,45,60])for(const foco of ['general','core','piernas','movilidad'])for(const energia of ['normal','alta','suave'])for(const equipo of ['libre','barra','pesas']){
  const p=Guiadas.generar({min,foco,energia,equipo});
  assert.equal(p.segs.reduce((a,b)=>a+b.dur,0),min*60);for(const k of p.lista)assert.ok(Fig.spec(k),k)
}
console.log('24 variantes de cardio y 144 configuraciones guiadas correctas');
S.activa=crearSesion('piernas',false);S.activa.peso=65;
S.activa.fuerza[0].series[0].hecha=true;S.activa.fuerza[0].series[0].valor=8;
`);
fallo=true;
run(`terminarSesion();assert.equal(S.sesiones.length,0);assert.ok(S.activa);assert.ok(!$('#avisoK').hidden);`);
fallo=false;
run(`terminarSesion();assert.equal(S.sesiones.length,1);assert.equal(S.activa,null);
assert.equal(xpDe(S.sesiones[0]),102);
const s1=S.sesiones[0];assert.ok(s1.kcal.total>0);s1.fuerza[0].series[0].hecha=false;Kage.recalcular();
assert.equal(xpDe(s1),0);assert.equal(s1.kcal.total,0);
s1.fuerza[0].series[0].hecha=true;Kage.recalcular();
assert.ok(Kage.perfil().includes('Sentadilla libre'));assert.ok(Kage.informe().includes('Sentadilla libre'));
assert.equal(guardar(),true);cargar();assert.equal(S.sesiones.length,1);assert.ok(!Kage.bloqueado);
assert.match(Kage.perfil(),/Caminos del shinobi/);
assert.match(Kage.informe(),/en sesiones/);
console.log('Cuota llena, reintento, edición, atribución muscular y recarga correctos');
ACT.kplan();ACT.kstart();assert.ok(Timer.sq);assert.ok(S.kage.temporizador);
Guiadas.orden('pausa');assert.ok(Timer.sq.pausado);Guiadas.orden('continuar');assert.ok(!Timer.sq.pausado);
for(let i=0;i<11;i++){Timer.sq.t0-=Timer.sq.seg.dur*1000;Timer.sq.tick()}
Timer.sq.terminar(false);assert.equal(S.extras.at(-1).tipo,'guiada');assert.equal(S.extras.at(-1).completo,false);Timer.salir();
ACT.kplan();ACT.kstart();Timer.sq.t0-=5000;Timer.sq.tick();guardar();Ticker.del(Timer.sq.f);Timer.sq=null;Timer.cfg=null;cargar();ACT.kseguir();assert.ok(Timer.sq.seg.dur<26&&Timer.sq.seg.dur>24);
while(!Timer.sq.fin)Timer.sq.saltar();assert.equal(S.extras.length,1);Timer.salir();
ACT.kplan();ACT.kstart();Timer.sq.t0-=1201000;Timer.sq.tick();assert.equal(S.extras.length,2);assert.equal(S.extras.at(-1).completo,true);Timer.salir();
assert.ok(vHistorial().includes('Finalizada'));
console.log('Pausas, recuperación, finalización y saltos sin XP correctos');
`);
const sw=read('sw.js');for(const asset of JSON.parse(sw.match(/ARCHIVOS=(\[[\s\S]*?\]);/)[1]))assert.ok(fs.existsSync(asset),asset);
console.log('Recursos de instalación presentes.');
run(`
const modelos=[...Object.keys(Fig.LIB),'combo:1-2','sombra:1-2'];
for(const key of modelos){
  for(const t of [0,.32,.95,1.3,2.2,3.6,4.7]) {
    const rig=Movimiento.rig(key,t);
    const coords=[rig.chest,rig.hip,rig.head,...Object.values(rig.limbs).flatMap(x=>Object.values(x).filter(Array.isArray))].flat();
    assert.ok(coords.every(Number.isFinite),key)
  }
  Shinobi.pose(key);
}
console.log(modelos.length,'modelos con geometría finita, 7 instantes por movimiento');
const todos=P().dias.flatMap(d=>d.fuerza).concat(P().rutinas_extra.flatMap(e=>e.fuerza),Object.values(P().variantes).flat().map(resolverRef).filter(Boolean));
const sinFigura=todos.filter(e=>!figDe(e)).map(e=>[e.id,e.nombre]);
assert.deepEqual(sinFigura,[]);console.log('Fichas de fuerza con modelo',todos.length);
const stRango=S.rango.actual;
const escenas=new Set(RANGOS().map(r=>{S.rango.actual=r.id;return Shinobi.escenario()}));S.rango.actual=stRango;
assert.equal(escenas.size,6);
assert.ok(Dispositivo.copias().length>0);assert.ok(!Dispositivo.copias()[0].datos.ajustes.ytKey);
const oldS=clone(S);S=normalizar(estadoNuevo());S.ajustes.voz.activa=false;S.ajustes.sonido=false;S.ajustes.desahogo.animo=false;
S.kage.plan=Array(7).fill('general');
S.kage.sensaciones={fecha:isoLocal(),sueno:'poco',energia:'alta'};
assert.equal(Entrenador.sugerir().foco,'movilidad');S.kage.sensaciones.dolor=true;assert.equal(Entrenador.sugerir().foco,'libre');
S.kage.equipo={barra:false,pesas:false,saco:false};S.activa=crearSesion('lunes',false);
const alt=Entrenador.alternativas(S.activa.fuerza[0]);assert.ok(alt.length);assert.ok(alt.every(x=>!x.v.requiere_barra&&x.v.carga!=='mancuerna'));
const nuevo=alt[0].v.id;Entrenador.sustituir(0,0);assert.equal(S.activa.fuerza[0].ejId,nuevo);
assert.ok(Evolucion.panel().includes('Árbol de habilidades'));ACT.dsemana();ACT.dregistro();
console.log('Plan semanal, descanso, filtros de equipo, cambio de ejercicio y copias correctos');
const sombra=()=>{
  const sq=Timer.sq;Ticker.del(sq.f);Timer.sq=null;Timer.cfg=null;
  cargar();assert.ok(!Kage.bloqueado,'error de lectura');
};
function reanudar(tipo,abrir){
  abrir();let sq=Timer.sq;assert.ok(sq,tipo);
  sq.t0-=sq.seg.dur*1000+1000;sq.tick();assert.equal(sq.i,1);
  if(tipo!=='desahogo'&&tipo!=='abs'){sq.t0-=sq.seg.dur*1000; sq.tick()}
  sq.t0-=2200;sq.tick();sq.pausar();Continuidad.foto(sq,true);
  let index=sq.i,elapsed=sq.el(),prev=S.extras.length;
  assert.equal(S.kage.reloj.tipo,tipo);assert.equal(S.kage.reloj.i,index);
  sombra();assert.ok(Continuidad.panel().includes('dreanudar'));if(S.activa)assert.ok(vSesion().includes('dreanudar'));
  ACT.dreanudar();sq=Timer.sq;assert.equal(sq.i,index);assert.ok(Math.abs(sq.el()-elapsed)<1,tipo);
  assert.equal(S.extras.length,prev);
  sq.terminar(false);Timer.salir();assert.ok(!S.kage.reloj);assert.ok(S.extras.length<=prev+1);
  console.log('Reanudado',tipo,'en segmento',index+1);
}
S.activa=null;reanudar('cardio',()=>timerCardio(P().cardio.rutinas[0],false,null));
reanudar('dojo',()=>timerDojo(DOJO[0],'sombra',true));
reanudar('dojo',()=>timerDojo(COMBATE[0],'sombra',false));
reanudar('desahogo',()=>flujoDesahogo(false));
S.activa=crearSesion('lunes',false);S.activa.saco.llamados={};reanudar('saco',()=>timerSaco(S.activa));assert.equal(S.activa.saco.asaltosHechos,1);
reanudar('abs',()=>timerAbs(S.activa));
S.activa=crearSesion('sabado',false);reanudar('emom',()=>timerEmom(S.activa));assert.equal(S.activa.emom.minutos,1);
Dock.crono(0,0);Dock.ini-=9500;Continuidad.crono(true);Ticker.del(Dock.f);Dock.modo=null;cargar();ACT.drecrono();assert.ok(Date.now()-Dock.ini>=9450);Dock.cerrar();
S=oldS;UI.vista='perfil';render();assert.ok(Evolucion.estado().pistas.length===6);
for(const n of [1,3,12]){
 const bal=Informes.periodo(n);assert.equal(bal.serie.length,n);assert.ok(Informes.records(bal.historico).length);
 const blob=Informes.pdf(bal);const txt=String.fromCharCode(...blob);assert.ok(txt.startsWith('%PDF'));assert.ok(txt.endsWith('%%EOF\\n'));
 const xref=+txt.split('startxref\\n')[1].split('\\n')[0];assert.ok(txt.slice(xref).startsWith('xref'));
 const lines=txt.slice(xref).split('\\n');for(let i=1;i<+lines[1].split(' ')[1];i++){assert.ok(txt.slice(+lines[i+2].slice(0,10)).startsWith(i+' 0 obj'))}
}
console.log('Informes de 1, 3 y 12 meses, offsets PDF y marcas verificados');
`);

run(`
S=normalizar(estadoNuevo());S.ajustes.voz.activa=false;S.ajustes.sonido=false;UI.vista='ajustes';render();guardar();
assert.ok($('#app').innerHTML.includes('Prueba del dispositivo'));
const antesQA=JSON.stringify(S),originalQA=localStorage.getItem(LS_KEY);
assert.equal(PruebaMovil.escritura(),true);
ACT.qaInicio();assert.ok(Timer.cfg.ensayo);
const q1=Timer.sq;
q1.t0-=7200;q1.tick();assert.equal(q1.i,1);
ACT['tm-pausa']();assert.ok(q1.pausado);const punto=q1.el();
q1.pIni+=0;q1.tick();assert.equal(q1.el(),punto);
ACT['tm-pausa']();assert.ok(!q1.pausado);
ACT['tm-cerrar']();assert.ok(q1.pausado);cerrarModal();assert.ok(!q1.pausado);
ACT['tm-pausa']();ACT['tm-cerrar']();cerrarModal();assert.ok(q1.pausado);ACT['tm-pausa']();
window.innerWidth=852;window.innerHeight=393;ACT.dmini();
PruebaMovil.alSalir();assert.ok(q1.pausado);let pausaQA=PruebaMovil.leer();assert.equal(pausaQA.i,1);
assert.ok(pausaQA.vertical&&pausaQA.horizontal&&pausaQA.mini);
Ticker.del(q1.f);Timer.sq=null;Timer.cfg=null;cargar();render();
assert.ok($('#app').innerHTML.includes('qaSeguir'));ACT.qaSeguir();
const q2=Timer.sq;assert.equal(q2.i,1);assert.ok(Math.abs(q2.el()-pausaQA.el)<.35);
q2.t0-=19000;q2.tick();assert.ok(q2.fin);assert.equal(PruebaMovil.leer(),null);ACT['tm-salir']();
const salidaQA=PruebaMovil.resultado();assert.ok(salidaQA.recuperado&&salidaQA.completo&&salidaQA.continuo);
assert.equal(JSON.stringify(S),antesQA);assert.equal(localStorage.getItem(LS_KEY),originalQA);
ACT.qaInicio();ACT['tm-cerrar']();$('#mOk').onclick();assert.equal(Timer.sq,null);assert.equal(PruebaMovil.leer(),null);assert.equal(PruebaMovil.resultado().completo,false);
S.activa=crearSesion('lunes',false);ACT.qaInicio();assert.equal(Timer.sq,null);
S.activa=null;ACT.kplan();ACT.kstart();const guiaQA=Timer.sq;
guiaQA.t0-=2500;PruebaMovil.alSalir();assert.ok(guiaQA.pausado);
assert.ok(JSON.parse(localStorage.getItem(LS_KEY)).kage.temporizador.transcurrido>=2.49);
const segQA=guiaQA.el();guiaQA.pIni-=15000;guiaQA.t0-=15000;guiaQA.tick();assert.ok(Math.abs(guiaQA.el()-segQA)<.05);assert.equal(guiaQA.i,0);guiaQA.terminar(false);Timer.salir();
S.kage.segundoPlano=true;timerCardio(P().cardio.rutinas[0],false,null);PruebaMovil.alSalir();assert.equal(Timer.sq.pausado,false);Timer.sq.terminar(false);Timer.salir();S.kage.segundoPlano=false;
S.activa=crearSesion('lunes',false);S.activa.paso='fuerza';UI.vista='sesion';Dock.crono(0,0);Dock.ini-=5500;PruebaMovil.alSalir();assert.equal(Dock.modo,null);assert.ok(S.kage.crono.segs>=5.5);assert.ok(Continuidad.panel().includes('drecrono'));ACT.drecrono();Dock.cerrar();
console.log('Ensayo móvil, giro simulado, pausa, cancelación, segundo plano y recuperación sin cambios en historial ni XP correctos');
`);
run(`
S=normalizar(estadoNuevo());S.ajustes.voz.activa=false;S.ajustes.sonido=false;S.kage.plan=Array(7).fill('piernas');UI.vista='hoy';render();
assert.match($('#app').innerHTML,/Preparar rutina/);
S.kage.sensaciones={fecha:isoLocal(),dolor:true};render();
assert.ok(!$('#app').innerHTML.includes('Preparar rutina'));
assert.ok($('#app').innerHTML.includes('Registrar descanso'));
delete S.kage.sensaciones;
S.activa=crearSesion('piernas',false);S.activa.paso='fuerza';UI.vista='sesion';render();
const fichas=()=>($('#app').innerHTML.match(/data-ficha=/g)||[]).length;
assert.equal(fichas(),3);ACT.vmodo({i:'1'});assert.equal(fichas(),1);
ACT.velegir({i:'2'});assert.equal(Interfaz.indice(S.activa),2);assert.ok($('#app').innerHTML.includes('Sentadilla isométrica'));
ACT.nav({v:'perfil'});ACT.nav({v:'hoy'});assert.equal(UI.vista,'sesion');assert.equal(fichas(),1);
cargar();render();assert.equal(Interfaz.indice(S.activa),2);assert.equal(fichas(),1);
ACT.velegir({i:'4'});assert.equal(Interfaz.indice(S.activa),2);
ACT.vmodo({i:'0'});assert.equal(fichas(),3);S.activa=null;
ACT.qaInicio();assert.equal($('#vtramo').textContent,'1 / 3');assert.match($('#vproximo').textContent,/Pausa y continúa/);
ACT['tm-pausa']();assert.equal($('#vpausa').textContent,'En pausa');
ACT['tm-pausa']();assert.equal($('#vpausa').textContent,'');
ACT['tm-saltar']();assert.equal($('#vtramo').textContent,'2 / 3');Timer.sq.terminar(false);Timer.salir();
S.kage.plan=Array(7).fill('general');ACT.kplan();ACT.kstart();
const g5=Timer.sq;g5.t0-=61000;g5.tick();assert.equal(g5.i,2);
const texto5=$('#vtramo').textContent;assert.ok(texto5.startsWith('3 /'));
ACT['tm-pausa']();sombra();ACT.kseguir();assert.equal($('#vtramo').textContent,texto5);
Timer.sq.terminar(false);Timer.salir();
console.log('Hoy, fuerza uno a uno, navegación, guardado del ejercicio, pausa y número real de bloque verificados');
`);
// Se simula un visor que entra y sale del área visible, con fotogramas deterministas.
{
 const callbacks=new Map(),observaciones=new Map(),lienzo=el(),figura=el();
 let serial=0,cubierto=false;
 lienzo.dataset.model='hero';figura.dataset.fig='sentadilla';
 class IO{
   constructor(fn){this.fn=fn}
   observe(target){observaciones.set(target,this)}
   unobserve(target){observaciones.delete(target)}
   disconnect(){for(const [elemento,valor] of observaciones)if(valor===this)this.unobserve(elemento)}
 }
 const ver=(target,isIntersecting)=>observaciones.get(target).fn([{target,isIntersecting}]);
 const paso=t=>{const frames=[...callbacks.values()];callbacks.clear();for(const f of frames)f(t)};
 const entorno={...mundo,window:null,IntersectionObserver:IO,
    document:{...document,addEventListener:noop,querySelectorAll:k=>k==='canvas[data-model]'?[lienzo]:[],
      querySelector:k=>k==='#modal:not(.hidden)'&&cubierto?{id:'modal'}:query(k)},
    localStorage:{getItem:()=>null,setItem:noop,removeItem:noop},
    requestAnimationFrame:fn=>{callbacks.set(++serial,fn);return serial},
    cancelAnimationFrame:id=>callbacks.delete(id)
 };
 entorno.window=entorno;const sim=vm.createContext(entorno);
 const ejecutar=s=>vm.runInContext(s,sim);
 if(process.argv[2]){for(const [,txt] of read(process.argv[2]).matchAll(/<script>([\s\S]*?)<\/script>/g))ejecutar(txt)}
 else for(const [,f] of read('index.html').matchAll(/<script src="(.*?)"/g))ejecutar(read(f));
 const svg=ejecutar('Fig');svg.montar({querySelectorAll:()=>[figura]});
 const antes=traces;paso(1000);assert.equal(traces,antes);assert.equal(figura.innerHTML,'');
 ver(lienzo,true);ver(figura,true);paso(1120);assert.ok(traces>antes);assert.ok(figura.innerHTML.length>50);
 const visibles=traces;ver(figura,false);ver(lienzo,false);paso(1240);
 assert.equal(traces,visibles);assert.equal(callbacks.size,0);
 cubierto=true;ver(lienzo,true);ver(figura,true);paso(1360);assert.equal(traces,visibles);assert.equal(callbacks.size,0);
 cubierto=false;ejecutar('Shinobi.reactivar();Fig.despertar()');paso(1480);assert.ok(traces>visibles);
 figura.isConnected=false;svg.limpiar();assert.ok(!observaciones.has(figura));
 ejecutar('S.kage.ahorro=true;Shinobi.montar()');ver(lienzo,true);paso(1600);assert.equal(callbacks.size,0);
 console.log('Visibilidad de figuras 2D y 3D, diálogo, reactivación y ahorro de batería verificados en simulación');
}

run(`
S=normalizar(estadoNuevo());S.ajustes.voz.activa=false;S.ajustes.sonido=false;UI.vista='hoy';
for(const k of Object.keys(Atleta.nombres)){
 const p=Atleta.crear(k);
 assert.equal(p.segs.length,40);
 assert.equal(p.segs.reduce((a,b)=>a+b.dur,0),1200);
 assert.equal(p.segs.filter(x=>x.principal).length,12);
 for(const s of p.segs)if(s.tipo==='work')assert.ok(Fig.spec(s.fig),s.fig)
}
const planAnt=Entrenador.plan().slice();ACT.aplan();assert.ok(Atleta.activo());assert.equal(Entrenador.plan().filter(Atleta.es).length,4);
assert.ok(Kage.validar(clone(S)));ACT.aplan();assert.deepEqual(Entrenador.plan(),planAnt);
S.kage.plan=Array(7).fill('atBox');S.kage.sensaciones={fecha:isoLocal(),dolor:true};
assert.equal(Entrenador.sugerir().foco,'libre');ACT.ainiciar({k:'atBox'});assert.ok(!Timer.sq);
S.kage.sensaciones={fecha:isoLocal(),fatiga:'alta'};assert.equal(Entrenador.sugerir().foco,'movilidad');
delete S.kage.sensaciones;
ACT.dguiada();ACT.ainiciar({k:'atBox'});assert.ok(Timer.sq);
const a6=Timer.sq;a6.t0-=361100;a6.tick();assert.equal(a6.i,12);assert.ok(['← Izquierda','→ Derecha','● Centro'].includes($('#tmCombo').textContent));
const token6=$('#tmCombo').textContent;ACT['tm-pausa']();sombra();ACT.kseguir();assert.equal($('#tmCombo').textContent,token6);
Timer.sq.t0-=1200000;Timer.sq.tick();assert.ok(Timer.sq.fin);Timer.salir();
assert.equal(S.extras.length,1);assert.ok(S.extras[0].completo);assert.equal(S.extras[0].foco,'atBox');assert.ok(S.extras[0].ejercicios.every(e=>e.nombre));
ACT.avalorar({id:S.extras[0].id,k:'dificil'});assert.equal(Atleta.evaluar('atBox').nivel,0);
const reg6=(k,fecha,valor,grupo='A')=>({k,fecha,valor,grupo});S.kage.marcas=[reg6('velocidad','2025-02-01',2.4),reg6('velocidad','2025-03-01',2.3),reg6('velocidad','2025-04-01',3.1,'B'),reg6('salto','2025-02-01',150),reg6('salto','2025-03-01',154)];
assert.equal(Rendimiento.resumen('velocidad').cambio,-.1);assert.ok(Rendimiento.resumen('velocidad').mejor&&Rendimiento.resumen('salto').mejor);
assert.equal(Rendimiento.resumen('velocidad','B').par,false);assert.equal(Rendimiento.insignias(),2);
assert.ok(!Rendimiento.valida(reg6('reaccion','2025-01-01',11)));assert.ok(Rendimiento.valida(reg6('reaccion','2025-01-01',0)));
assert.equal(Kage.validar(Kage.copia()).kage.marcas.length,5);guardar();cargar();assert.equal(Rendimiento.insignias(),2);
ACT.amarcas();assert.ok($('#app').innerHTML.includes('Tus marcas'));ACT.rabrir({k:'reaccion'});$('#rvalor').value='7';$('#rfecha').value='2025-05-01';ACT.rguardar({k:'reaccion'});assert.equal(Rendimiento.resumen('reaccion').b.valor,7);
ACT.vcalor();assert.equal(S.kage.resaltar,false);ACT.vcalor();assert.equal(S.kage.resaltar,true);
console.log('Cuatro rutinas, recuperación de señales, ajuste por sensaciones y comparaciones por protocolo correctos');
`);

run(`
{
 S=normalizar(estadoNuevo());S.ajustes.voz.activa=false;S.ajustes.sonido=false;UI.vista='sesion';
 for(const modo of ['boxeo','cuerda','mixto'])for(const min of [4,6,8])for(const activo of [20,30]){
   const r=Cierre.crear({modo,min,activo});
   assert.equal(estCardio(r,false).seg,min*60);
   const segs=segsCardio(r,true).slice(1);assert.equal(segs.length,min*2);
   for(let j=0;j<min;j++){
     const w=segs[2*j],p=segs[2*j+1];
     assert.equal(w.tipo,'work');assert.ok(Fig.spec(w.fig));assert.equal(w.ronda,j+1);
     assert.equal(w.fig,modo==='cuerda'||modo==='mixto'&&j%2?'saltar_cuerda':'sombra:1-2');
     assert.equal(w.dur,activo);assert.equal(w.dur+p.dur,60);assert.equal(p.tipo,'rest');
   }
 }
 S.activa=crearSesion(P().dias[0].id,false);S.activa.paso='saco';const sId=S.activa.id;
 assert.ok(vSesion().includes('saco-start'));assert.deepEqual(PASOS.map(p=>p[0]),['cal','fuerza','saco','cuerda','abs','resumen']);
 for(const d of P().dias)assert.ok(crearSesion(d.id,false).abs);
 ACT.cfver({k:'mixto'});ACT.cfop({k:'min',v:'4'});ACT.cfop({k:'activo',v:'20'});
 ACT.cfstart();let reloj=Timer.sq;assert.ok(reloj);assert.equal(Timer.cfg.sesion,sId);
 reloj.t0-=(reloj.seg.dur+61)*1000;reloj.tick();assert.equal(reloj.seg.fig,'saltar_cuerda');reloj.pausar();Continuidad.foto(reloj,true);
 sombra();ACT.dreanudar();reloj=Timer.sq;assert.equal(reloj.seg.fig,'saltar_cuerda');assert.equal(S.kage.cardioFinal.min,4);
 reloj.t0-=400000;reloj.tick();assert.ok(reloj.fin);Timer.salir();
 assert.equal(S.extras.length,1);const x=S.extras[0];assert.equal(x.sesionId,sId);assert.equal(x.activo,80);assert.equal(x.segundos,240);
 assert.ok(x.completo);assert.equal(x.hechos,4);assert.equal(x.ejercicios.length,4);
 assert.equal(x.cuerdaS,40);assert.ok(vHistorial().includes('Cuerda '+fmt(40)));
 assert.equal(S.activa.saco.asaltosHechos,0);assert.ok(!pasoHecho(S.activa,'saco'));assert.ok(pResumen(S.activa).includes('Boxeo + cuerda'));assert.ok(!pResumen(S.activa).includes('cardio-elegir'));
 S.activa.inicio=Date.now()-1800000;S.activa.fin=Date.now();
 assert.ok(Avance.mes(isoLocal().slice(0,7),[S.activa,x]).includes(fmtDur(1800000)));
 S.activa.saco.asaltosHechos=3;S.sesiones.push(S.activa);S.activa=null;assert.equal(cardiosSemana(claveSemana()).length,1);
 S.extras=[];assert.equal(cardiosSemana(claveSemana()).length,1);
 assert.ok(Cierre.panel(S.sesiones[0]).includes('Preparar cuerda'));
 S.kage.sensaciones={fecha:isoLocal(),dolor:true};ACT.cfver({k:'cuerda'});ACT.cfstart();assert.ok(!Timer.sq);
 delete S.kage.sensaciones;ACT.cfver({k:'cuerda'});ACT.cfstart();assert.ok(Timer.sq);
 const q=Timer.sq;q.t0-=(q.seg.dur+62)*1000;q.tick();q.terminar(false);Timer.salir();
 assert.equal(S.extras.length,1);assert.ok(!S.extras[0].completo);assert.equal(S.extras[0].sesionId,null);assert.equal(S.extras[0].rutinaId,'cierre-cuerda');
 S.extras=[{tipo:'guiada',foco:'atBase',completo:true,fecha:isoLocal()}];assert.ok(Cierre.trasGuiada());S.extras[0].revision='dificil';assert.ok(!Cierre.trasGuiada());
 for(const lluvia of [false,true]){
   S=normalizar(estadoNuevo());S.ajustes.voz.activa=false;S.ajustes.sonido=false;UI.vista='sesion';
   S.activa=crearSesion('lunes',lluvia);const s=S.activa;s.saco.asaltosPlan=1;s.saco.asaltoS=60;
   ACT.paso({p:'fuerza'});assert.ok(vSesion().includes('Siguiente: Boxeo'));
   ACT.paso({p:'saco'});assert.ok(vSesion().includes('Siguiente: Cuerda'));
   ACT['saco-start']();Timer.sq.t0-=200000;Timer.sq.tick();assert.ok(Timer.sq.fin);
   assert.ok($('.tm-ctl').innerHTML.includes('Ir a Cuerda'));ACT.cfpaso();assert.equal(s.paso,'cuerda');assert.ok(!Timer.sq);
   assert.ok(vSesion().includes('Siguiente: Abdominales'));
   ACT.cfver({k:'cuerda'});ACT.cfstart();assert.equal(Timer.cfg.param.r.cierre,'cuerda');
   Timer.sq.t0-=640000;Timer.sq.tick();assert.ok($('.tm-ctl').innerHTML.includes('Ir a Abdominales'));ACT.cfpaso();
   assert.equal(s.paso,'abs');assert.ok(!Timer.sq);assert.ok(pasoHecho(s,'cuerda'));assert.ok(pasoHecho(s,'saco'));
   assert.equal(s.saco.asaltosHechos,1);assert.equal(S.extras.length,1);assert.ok(vSesion().includes('abs-start'));
   assert.ok(pResumen(s).includes('Boxeo · 1'));assert.ok(pResumen(s).includes('Saltar la cuerda'));
   s.abs.rondasPlan=1;s.abs.rutina.ejercicios=[{nombre:'Plancha',medida:'s',objetivo:10}];
   ACT['abs-start']();Timer.sq.t0-=90000;Timer.sq.tick();assert.ok($('.tm-ctl').innerHTML.includes('Ir a Resumen'));ACT.cfpaso();
   assert.equal(s.paso,'resumen');assert.ok(pasoHecho(s,'abs'));assert.ok(!Timer.sq)
 }
 console.log('18 configuraciones de cardio, vuelta de la pausa, cuerda real, resumen, parciales y minutos sin duplicar verificados');
}
`);

run(`
{
 const nuevo=()=>{S=normalizar(estadoNuevo());S.ajustes.voz.activa=false;S.ajustes.sonido=false;UI.vista='hoy';S.ajustes.inicioCiclo=isoLocal(lunesDe(new Date()))};
 nuevo();
 const semana=Entrenador.plan(),idx=(new Date().getDay()+6)%7;
 assert.equal(semana.length,7);assert.equal(semana.filter(Semana.es).length,3);assert.equal(semana.filter(x=>x==='libre').length,2);
 assert.ok(semana.every((x,i)=>!Semana.es(x)||!Semana.es(semana[(i+1)%7])));
 for(const k of Object.keys(Semana.nombres))for(let f=1;f<=4;f++)for(let m=0;m<16;m++){
   const op={saco:!!(m&1),barra:!!(m&2),pesas:!!(m&4),cuerda:!!(m&8)};
   const s=Semana.crear(k,op,f);assert.equal(s.saco.modo,op.saco?'saco':'sombra');assert.equal(s.material.cuerda,op.cuerda);
   assert.equal(s.fuerza.some(e=>e.fig==='dominadas_pronadas'),op.barra);
   assert.ok(s.fuerza.every(e=>e.carga!=='peso_corporal_lastrable'&&Fig.spec(figDe(e))&&(!usaKg(e.carga)||op.pesas)));
   assert.ok(s.fuerza.every(e=>e.series.length===(f===4?1:2)));
   assert.equal(s.abs.rondasPlan,f===4?1:2);
   assert.ok(s.abs.rutina.ejercicios.every(e=>Fig.spec(Fig.clave(null,e.nombre))));
   assert.equal(s.cuerdaMin,f===4?4:6);
 }
 for(const k of semana){S.kage.plan=semana.slice();S.kage.plan[idx]=k;render();assert.equal(Entrenador.sugerir().foco,k);ACT.s8ver();ACT.s8dia({i:idx});cerrarModal()}
 S.kage.plan=Array(7).fill('general');ACT.s8activar();assert.deepEqual(S.kage.plan,semana);
 assert.ok(Kage.validar(clone(S)));ACT.s8volver();assert.equal(Entrenador.plan()[0],'general');
 for(const salto of [false,true]){
   nuevo();S.kage.plan=semana.slice();S.kage.plan[idx]='casaA';S.kage.sensaciones={fecha:isoLocal(),dolor:true};ACT.dguiada();ACT.s8inicio({k:'casaA'});assert.ok(!S.activa);
   S.kage.sensaciones={fecha:isoLocal(),fatiga:'alta'};assert.equal(Entrenador.sugerir().foco,'movilidad');delete S.kage.sensaciones;
   ACT.dguiada();for(const k of ['barra','saco',...salto?[]:['cuerda']])ACT.s8op({id:'casaA',k});
   ACT.s8inicio({k:'casaA'});assert.ok(S.activa.material.barra);assert.equal(S.activa.material.cuerda,salto);
   assert.equal(S.activa.saco.modo,'saco');if(!salto)ACT.s8sombra();
   for(const [p] of PASOS){ACT.paso({p});assert.ok(!$('#app').innerHTML.includes('undefined'))}
   for(const e of S.activa.fuerza)for(const x of e.series){x.valor=e.rango[0];x.hecha=true}
   ACT.paso({p:'saco'});ACT['saco-start']();Timer.sq.t0-=800000;Timer.sq.tick();ACT.cfpaso();
   assert.equal(S.activa.paso,'cuerda');ACT.cfver({k:'cuerda'});ACT.cfstart();assert.equal(Timer.cfg.param.r.sinSalto,!salto);
   let t=Timer.sq;t.t0-=71000;t.tick();t.pausar();Continuidad.foto(t,true);sombra();ACT.dreanudar();
   assert.equal(Timer.sq.seg.fig,salto?'saltar_cuerda':'paso_lateral');
   Timer.sq.t0-=640000;Timer.sq.tick();ACT.cfpaso();
   assert.equal(S.activa.paso,'abs');assert.equal(S.extras[0].cuerdaS,salto?120:0);assert.ok(pasoHecho(S.activa,'saco'));assert.ok(pasoHecho(S.activa,'cuerda'));
   S.activa.abs.rondasHechas=2;ACT.paso({p:'resumen'});ACT.s8esfuerzo({k:'control'});ACT.terminar();
   assert.equal(S.sesiones.length,1);assert.ok(!S.activa);assert.equal(Entrenador.sugerir().foco,'libre');
   assert.ok(Semana.criterio('casaA',2).avance);
   assert.equal(statsSesion(Semana.crear('casaA',undefined,2)).total,13);
   assert.equal(Semana.crear('casaA',undefined,3).fuerza[0].fig,'impulso');
   assert.equal(Semana.crear('casaA',undefined,4).fuerza.length,6);
   assert.equal(Semana.balance().split('class="sem-dato"').length,11);assert.ok(Kage.validar(Kage.copia()));
   const ayer=new Date();ayer.setDate(ayer.getDate()-1);S.sesiones[0].fecha=isoLocal(ayer);S.extras[0].fecha=isoLocal(ayer);
   assert.equal(Entrenador.sugerir().foco,'movilidad');S.sesiones[0].esfuerzo='dificil';assert.ok(Semana.criterio('casaA',2).leve);
   ACT.dobjeto({k:'postura',i:'1'});assert.equal(Evolucion.aspecto().postura,1);
 }
 nuevo();render();console.log('Semana completa, 192 combinaciones, pausas, equipo, cambios de fase, perfil e historial correctos');
}
`);

run(`
{
 const iniciar=()=>{
   S=normalizar(estadoNuevo());S.ajustes.voz.activa=false;S.ajustes.sonido=false;S.ajustes.inicioCiclo=isoLocal(lunesDe(new Date()));
   S.activa=Semana.crear('casaA');UI.vista='sesion';render();assert.ok(vSesion().includes('KAGE Coach'));
   ACT.r9modo();assert.ok(vSesion().includes('id="r9"'));assert.equal(statsSesion(S.activa).hechas,0)
 };
 const hastaFin=()=>{Timer.sq.t0-=995000;Timer.sq.tick();assert.ok(Timer.sq.fin)};
 iniciar();ACT.r9cal();assert.equal(Timer.cfg.tipo,'precal');assert.ok($('#r9anim').innerHTML.includes('marcha_alta'));
 Timer.sq.t0-=182000;Timer.sq.tick();assert.equal(Timer.sq.i,1);ACT['tm-pausa']();sombra();ACT.dreanudar();
 assert.equal(Timer.sq.i,1);hastaFin();assert.equal(Timer.cfg.calHechos.length,5);
 assert.ok(S.activa.cal.every(c=>!c.hecho));ACT.r9confirmar();assert.ok(pasoHecho(S.activa,'cal'));
 ACT.r9carga({k:'cal',v:'control'});ACT.r9paso();assert.equal(S.activa.paso,'fuerza');
 const primero=Rincon.actual(S.activa);ACT.r9aj({d:1});assert.equal(primero.x.valor,9);ACT.r9serie({e:0,s:0});
 assert.equal(Dock.modo,'desc');assert.ok(vSesion().includes('r9reloj'));ACT.r9serie({e:0,s:0});assert.equal(statsSesion(S.activa).hechas,1);
 ACT.r9cerrar();assert.equal(Rincon.actual(S.activa).j,1);
 for(let n=0;n<20&&Rincon.actual(S.activa);n++){const {i,j}=Rincon.actual(S.activa);ACT.r9serie({e:i,s:j});if(Dock.modo)ACT.r9cerrar()}
 assert.ok(pasoHecho(S.activa,'fuerza'));assert.equal(statsSesion(S.activa).hechas,12);
 ACT.r9carga({k:'fuerza',v:'dificil'});assert.equal(S.activa.esfuerzo,'dificil');assert.equal(S.activa.saco.modo,'sombra');
 assert.equal(S.activa.saco.asaltosPlan,2);assert.equal(S.activa.abs.rondasPlan,1);assert.equal(S.activa.material.cuerda,false);
 ACT.r9paso();ACT['saco-start']();hastaFin();assert.ok($('#r9fin').innerHTML.includes('r9carga'));ACT.r9carga({k:'saco',v:'normal'});
 ACT.cfpaso();assert.equal(S.activa.paso,'cuerda');ACT.cfver({k:'cuerda'});ACT.cfstart();
 assert.equal(Timer.cfg.param.r.sinSalto,true);hastaFin();ACT.r9carga({k:'cuerda',v:'control'});ACT.cfpaso();
 assert.equal(S.activa.paso,'abs');ACT['abs-start']();let intentos=0;
 while(!Timer.sq.fin&&intentos++<48){const q=Timer.sq;if(q.seg.dur==null)ACT['tm-hecho']();else{q.t0-=q.seg.dur*1000+20;q.tick()}}
 assert.ok(Timer.sq.fin);assert.equal(S.activa.abs.rondasHechas,1);
 ACT.r9carga({k:'abs',v:'normal'});ACT.cfpaso();assert.equal(S.activa.paso,'resumen');
 assert.ok(Rincon.progreso(S.activa).includes('100%'));assert.equal(Object.keys(S.activa.cargas).length,5);ACT.terminar();
 assert.equal(S.sesiones.length,1);assert.equal(S.extras.length,1);assert.ok(vDetalle().includes('Esfuerzo por bloque'));assert.ok(Kage.validar(Kage.copia()));
 assert.ok(Semana.criterio('casaA',2).leve);
 iniciar();ACT.r9cal();ACT['tm-saltar']();hastaFin();ACT.r9confirmar();
 assert.ok(!S.activa.cal[0].hecho);assert.equal(S.activa.cal.filter(c=>c.hecho).length,4);
 ACT.r9carga({k:'cal',v:'dificil'});assert.equal(statsSesion(S.activa).total,6);assert.equal(statsSesion(S.activa).hechas,0);
 guardar();cargar();assert.equal(S.activa.cargas.cal,'dificil');assert.ok(S.activa.inmersivo);
 ACT.r9modo();assert.ok(!S.activa.inmersivo);assert.ok(!vSesion().includes('id="r9"'));
 iniciar();ACT.paso({p:'fuerza'});ACT.r9serie({e:0,s:0});ACT.r9cerrar();ACT.paso({p:'saco'});ACT['saco-start']();hastaFin();
 ACT.r9carga({k:'saco',v:'dificil'});assert.equal(S.activa.saco.asaltosHechos,3);assert.equal(S.activa.saco.asaltosPlan,3);
 assert.equal(S.activa.cuerdaMin,4);assert.equal(S.activa.abs.rondasPlan,1);ACT.cfpaso();
 assert.equal(statsSesion(S.activa).hechas,1);assert.equal(S.activa.paso,'cuerda');
 const ejemplo=S.activa.fuerza[1];
 for(let i=1;i<=3;i++){
   const f=clone(ejemplo);Object.assign(f.series[0],{valor:11-i,kg:2,hecha:true});
   S.sesiones.push({fecha:'2026-01-0'+i,fuerza:[f]})
 }
 assert.ok(Rincon.tendencia(ejemplo).includes('Dos descensos'));S.sesiones[2].fuerza[0].series[0].kg=3;assert.equal(Rincon.tendencia(ejemplo),'');
 S=normalizar(estadoNuevo());UI.vista='hoy';render();
 console.log('KAGE Coach · misión completa, 5 valoraciones, recuperación, intervalos omitidos, fatiga y comparación de cargas correctas')
}
`);

run(`{
  S=normalizar(estadoNuevo());UI.vista='progreso';render();
  assert.ok(vProgreso().includes('Laboratorio de rendimiento'));
  const fecha=n=>{const d=new Date();d.setDate(d.getDate()+n);return isoLocal(d)};
  function registrar(n,kg,v,id,descarga=false){
    const s=Semana.crear('casaA',{barra:false,pesas:true,cuerda:true,saco:false},1);
    const e=s.fuerza[0];e.ejId='ej-lab';e.carga='mancuerna';e.nombre='<Press>';
    Object.assign(e.series[0],{hecha:true,kg,valor:v});
    Object.assign(s,{id,fecha:fecha(n),descarga,cargas:{fuerza:'normal',cuerda:'dificil'}});
    S.sesiones.push(s);return s
  }
  registrar(-14,4,13,'fuera');registrar(-13,4,14,'anterior1');registrar(-7,4,10,'anterior2');
  registrar(-6,4,8,'inicio');registrar(-6,4,6,'igual');registrar(-4,5,7,'cambio');
  registrar(-3,4,16,'descarga',true);registrar(-2,null,14,'sin-peso');
  const hoy=registrar(0,4,10,'fin');registrar(1,4,22,'futuro');
  hoy.saco.asaltosHechos=2;hoy.saco.asaltoS=120;hoy.saco.modo='saco';hoy.abs.rondasHechas=1;
  hoy.cargas.saco='dificil';hoy.aligerada='Cuerda';hoy.cargas.cal='normal';
  const extra=(id,activo,cuerdaS,sesionId=null)=>({id:uid('c'),tipo:'cardio',fecha:fecha(0),rutinaId:'cierre-'+id,activo,cuerdaS,sesionId,segundos:activo+45});
  S.extras=[extra('cuerda',100,100,'fin'),extra('cuerda',20,20,'fin'),extra('mixto',70,30),extra('cuerda',80,0,'inicio'),extra('boxeo',50,0),extra('mixto',60,undefined)];
  const [a,b]=Laboratorio.datos(7);
  assert.equal(a.total.series,6);assert.equal(b.total.series,2);
  assert.equal(a.total.box,330);assert.equal(a.total.sombra,90);assert.equal(a.total.cuerda,150);assert.equal(a.total.pasos,80);assert.equal(a.total.abs,1);
  assert.equal(a.sinSeparar,1);assert.equal(a.ajustes,1);assert.equal(a.activos,5);
  assert.equal(a.cargas.cal.total,0);assert.equal(a.cargas.cuerda.dificil,1);assert.equal(a.cargas.pasos.total,1);
  assert.equal(a.cargas.saco.dificil,1);assert.equal(a.cargas.abs.total,1);assert.equal(a.cargas.abs.normal,0);
  assert.equal(a.fuerza.length,2);assert.equal(a.fuerza[0].puntos.length,2);assert.equal(a.fuerza[0].puntos[0].v,8);assert.equal(a.fuerza[0].puntos[1].v,10);
  const [c,d]=Laboratorio.datos(7,'2024-03-02');assert.equal(c.inicio,'2024-02-25');assert.equal(d.fin,'2024-02-24');
  assert.equal(Laboratorio.datos(28,'2026-01-01')[0].inicio,'2025-12-05');
  S.kage.marcas=[{k:'velocidad',valor:3,grupo:'A',fecha:fecha(-2)},{k:'velocidad',valor:2.8,grupo:'A',fecha:fecha(0)},{k:'velocidad',valor:2.1,grupo:'B',fecha:fecha(0)}];
  const copia=JSON.stringify(S);
  for(const n of [84,28,7]){
    ACT.l10dias({k:String(n)});
    const p=Laboratorio.datos(n)[0];
    for(const k of ['box','cuerda','pasos','series','abs']){
      ACT.l10dato({k});assert.equal(Laboratorio.columnas(p,k).reduce((sum,x)=>sum+x.v,0),p.total[k]);
      assert.ok(!/NaN|undefined|Infinity/.test(Laboratorio.panel()))
    }
  }
  ACT.l10vista({k:'fuerza'});assert.ok(Laboratorio.panel().includes('+2 reps'));assert.ok(Laboratorio.panel().includes('&lt;Press&gt;'));
  Laboratorio.elegir({id:'l10ej',value:'1'});assert.ok(Laboratorio.panel().includes('Primera fecha'));
  ACT.l10vista({k:'esfuerzo'});assert.ok(Laboratorio.panel().includes('1 exigentes'));
  ACT.l10vista({k:'pruebas'});ACT.rgrupo({g:'A'});Laboratorio.elegir({id:'l10test',value:'velocidad'});
  assert.ok(Laboratorio.panel().includes('-0,2 s · Cambio favorable'));
  ACT.rgrupo({g:'B'});assert.ok(Laboratorio.panel().includes('Primera fecha'));assert.ok($('#balance28').innerHTML.includes('Protocolo B'));
  assert.equal(JSON.stringify(S),copia);
  ACT.rgrupo({g:'A'});ACT.l10vista({k:'actividad'});S=normalizar(estadoNuevo());UI.vista='hoy';render();
  console.log('KAGE LAB · fechas, carga, protocolos, esfuerzos, parciales, pasos, cierres mixtos y conservación del historial correctos')
}`);


run(`{
 S=normalizar(estadoNuevo());UI.vista='hoy';render();assert.ok($('#app').innerHTML.includes('Mi ciclo'));
 const fecha=n=>{const d=new Date();d.setDate(d.getDate()+n);return isoLocal(d)};
 const idx=(new Date().getDay()+6)%7;
 S.kage.plan=Semana.base.slice();S.kage.plan[idx]='casaA';
 S.ajustes.inicioCiclo=isoLocal(lunesDe(parseISO(fecha(-7))));
 const ciclo=Ciclo.periodo();assert.equal(ciclo.semana,2);
 assert.equal(Ciclo.periodo(ciclo.fin).semana,4);
 assert.equal(Ciclo.periodo(fecha(21)).semana,1);assert.equal(Ciclo.periodo(fecha(21)).indice,2);
 assert.equal(Ciclo.periodo(fecha(21)).inicio,isoLocal(lunesDe(parseISO(fecha(21)))));
 const plan=S.kage.plan.slice();ACT.c11ver();assert.ok($('#modal').innerHTML.includes('Elige tu objetivo'));
 const elegir=(clave,ritmo)=>{
   $('input[name="c11clave"]:checked').value=clave;$('input[name="c11ritmo"]:checked').value=ritmo;ACT.c11guardar()
 };
 elegir('boxeo','base');assert.ok($('#modal').innerHTML.includes('Plan de cuatro semanas'));assert.deepEqual(S.kage.plan,plan);
 assert.equal(S.kage.objetivo.clave,'boxeo');cerrarModal();
 const anterior=Semana.crear('casaA',undefined,1);
 anterior.fecha=fecha(-4);anterior.esfuerzo='control';anterior.saco.asaltosHechos=1;
 for(const e of anterior.fuerza)for(const x of e.series){x.hecha=true;x.valor=5}
 anterior.enfoque.nota='practica';S.sesiones.push(anterior);
 assert.equal(Semana.criterio('casaA').enfoque.pauta,1);assert.ok(!Semana.criterio('casaA').avance);
 anterior.enfoque.nota='control';assert.ok(!Semana.criterio('casaA').avance);
 elegir('boxeo','adaptar');cerrarModal();assert.ok(!Semana.criterio('casaA').avance);
 const bien={fecha:isoLocal(),dolor:false,sueno:'bien',fatiga:'normal',energia:'normal'};
 S.kage.sensaciones={...bien};assert.ok(Semana.criterio('casaA').avance);
 for(const senal of [{sueno:'poco'},{fatiga:'alta'},{energia:'suave'},{dolor:true}]){
   S.kage.sensaciones={...bien,...senal};assert.ok(!Semana.criterio('casaA').avance);
   assert.equal(Entrenador.sugerir().foco,senal.dolor?'libre':'movilidad')
 }
 S.kage.sensaciones=bien;S.kage.plan[idx]='libre';assert.equal(Entrenador.sugerir().foco,'libre');S.kage.plan[idx]='casaA';
 const a=Semana.crear('casaB'),b=Semana.crear('casaC');
 for(const x of [a,b]){x.fecha=fecha(-2);x.saco.asaltosHechos=1;x.cargas={saco:'dificil'};S.sesiones.push(x)}
 assert.ok(!Semana.criterio('casaA').leve);
 b.fecha=fecha(-5);assert.ok(Semana.criterio('casaA').leve);assert.equal(Semana.criterio('casaA').enfoque.pauta,4);
 assert.equal(statsSesion(Semana.crear('casaA')).total,6);
 b.fecha=fecha(-8);assert.ok(!Semana.criterio('casaA').leve);S.sesiones.splice(1);
 ACT.dguiada();assert.ok($('#modal').innerHTML.includes('Boxeo técnico'));ACT.s8inicio({k:'casaA'});assert.ok(S.activa);
 const s=S.activa;assert.equal(s.enfoque.pauta,2);assert.equal(Ciclo.cierre(s),'');
 ACT.paso({p:'saco'});assert.ok(vSesion().includes('Recupera la guardia'));
 ACT.r9modo();assert.ok(vSesion().includes('Recupera la guardia'));ACT.r9modo();
 s.saco.asaltosHechos=1;ACT.paso({p:'resumen'});assert.ok(vSesion().includes('¿Cómo te salió'));
 ACT.c11nota({k:'control'});assert.equal(s.enfoque.nota,'control');ACT.c11nota({k:'control'});assert.ok(!s.enfoque.nota);
 ACT.c11nota({k:'practica'});guardar();cargar();assert.equal(S.activa.enfoque.nota,'practica');
 elegir('pies','base');cerrarModal();assert.equal(S.activa.enfoque.clave,'boxeo');ACT.terminar();
 assert.equal(S.sesiones.length,2);assert.ok(Ciclo.historial(S.sesiones.at(-1)).includes('En práctica'));
 const r=Ciclo.resumen('boxeo',ciclo.inicio,ciclo.fin);assert.equal(r.v,2);assert.equal(r.control,1);
 assert.equal(Ciclo.resumen('pies',ciclo.inicio,ciclo.fin).v,0);assert.ok(vProgreso().includes('Agilidad y ritmo'));
 for(const [clave,paso] of [['boxeo','saco'],['pies','cuerda'],['fuerza','fuerza'],['tronco','abs']]){
   S.kage.objetivo={clave,ritmo:'base'};
   for(let f=1;f<=4;f++){
     const m=Semana.crear('casaB',undefined,f);assert.ok(Ciclo.pauta(m,paso));assert.equal(Ciclo.pauta(m,'cal'),'');
     assert.equal(m.descarga,f===4);assert.equal(Ciclo.cierre(m),'');
     Ciclo.aligerar(m,bloque=>bloque===paso);assert.equal(m.enfoque.pauta,4)
   }
 }
 const copia=Kage.copia();assert.ok(Kage.validar(copia));copia.kage.objetivo.clave='no-existe';assert.throws(()=>Kage.validar(copia));
 const invalida=Kage.copia();invalida.sesiones[0].enfoque.pauta=5;assert.throws(()=>Kage.validar(invalida));
 ACT.c11quitar();assert.equal(S.kage.objetivo,undefined);assert.equal(S.sesiones.length,2);
 assert.ok(!Semana.crear('casaA').enfoque);
 S=normalizar(estadoNuevo());UI.vista='hoy';render();
 console.log('Mi ciclo · 4 prioridades, 4 fases, repetición, descansos, fatiga, cambio de objetivo, copia y valoraciones correctos')
}`);


run(`{
  S=normalizar(estadoNuevo());UI.vista='hoy';render();
  assert.ok($('#app').innerHTML.includes('Estudio 3D'));
  const dist=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
  for(const key of ['sentadilla','bisagra','talones','flexion_pared','impulso','remo_inclinado_bilateral','press_unilateral','combo:1-2','dominadas_pronadas']){
    const ref=Movimiento.rig(key,0);
    for(let i=0;i<=70;i++){
      const r=Movimiento.rig(key,i/15);
      for(const sign of [-1,1]){
        const l=r.limbs[sign],fijo=key==='dominadas_pronadas'?'hand':'toe';
        assert.ok(dist(l[fijo],ref.limbs[sign][fijo])<1e-5,key+' desliza el apoyo');
        if(r.bag||key==='dominadas_pronadas'){
          assert.ok(Math.abs(dist(l.sh,l.el)-29)<.001);assert.ok(Math.abs(dist(l.el,l.hand)-28)<.001)
        }
      }
      if(key==='dominadas_pronadas')assert.ok(dist(r.head,[0,r.limbs[1].hand[1],r.limbs[1].hand[2]])>14)
    }
  }
  const salto=Movimiento.rig('saltar_cuerda',.24);
  assert.ok(salto.rope(.5)[1]>salto.limbs[1].toe[1]+5&&salto.rope(.5)[1]<=salto.ground);
  for(let j=0;j<=48;j++){
    const r=Movimiento.rig('saltar_cuerda',j/100);
    for(const s of [-1,1])assert.ok(dist(r.rope(s===1?1:0),r.limbs[s].hand)<.0001);
    for(let i=0;i<=30;i++)assert.ok(r.rope(i/30)[1]<=r.ground+.1)
  }
  for(const [t,sign] of [[.72,-1],[1.18,1]]){
    const r=Movimiento.rig('combo:1-2',t);
    assert.ok(r.bag.desplazamiento>0);assert.ok(Math.abs(r.bag.z-r.limbs[sign].hand[2]-20)<1);
    assert.equal(Movimiento.rig('combo:1-2',0).bag.desplazamiento,0)
  }
  const estado=JSON.stringify(S);
  ACT.k3d({id:'sombra:1-2'});assert.ok($('#modal').innerHTML.includes('data-fase12'));
  for(const id of ['sombra:1-2','combo:1-2','sentadilla','saltar_cuerda','dominadas_pronadas','remo_inclinado_bilateral']){
    ACT.kpose({id});ACT.k12paso({id:1});assert.ok(Shinobi.visor().includes('5 %'));
    ACT.kcam({id:2});assert.ok(Shinobi.visor().includes('5 %'));ACT.k12paso({id:-1});assert.ok(Shinobi.visor().includes('0 %'))
  }
  S.kage.ahorro=true;ACT.k12paso({id:1});assert.ok(Shinobi.visor().includes('5 %'));assert.ok(Shinobi.visor().includes('Animación desactivada'));delete S.kage.ahorro;
  cerrarModal();
  const esperado=JSON.parse(estado);esperado.kage.estudio=Object.fromEntries(['sombra:1-2','combo:1-2','sentadilla','saltar_cuerda','dominadas_pronadas','remo_inclinado_bilateral'].map(k=>[k,1]));
  assert.equal(JSON.stringify(S),JSON.stringify(esperado));
  ACT.k12luz();assert.equal(S.kage.resaltar,false);ACT.k12luz();assert.equal(S.kage.resaltar,true);
  console.log('Estudio 3D · apoyos, articulaciones, agarres, cuerda, saco, avance manual, cámara, ahorro e historial correctos')
}`);

{
 const save={};for(const k of ['performance','setTimeout','clearTimeout','requestAnimationFrame','cancelAnimationFrame'])save[k]=mundo[k];
 const pendientes=new Map(),frames=new Map();
 let ahora=0,id=1;
 mundo.performance={now:()=>ahora};
 mundo.setTimeout=(f,d)=>{pendientes.set(++id,{f,d});return id};
 mundo.clearTimeout=k=>pendientes.delete(k);
 mundo.requestAnimationFrame=f=>{frames.set(++id,f);return id};
 mundo.cancelAnimationFrame=k=>frames.delete(k);
 const tomar=(a,b=a)=>{
   const p=[...pendientes].find(([,item])=>item.d>=a&&item.d<=b);
   assert.ok(p,'espera '+a+' en '+[...pendientes.values()].map(x=>x.d));
   pendientes.delete(p[0]);ahora+=p[1].d;return p[1].f
 };
 const ejecutar=(a,b)=>tomar(a,b)();
 function mostrar(){
   ejecutar(900,2400);const p=[...frames].at(-1);assert.ok(p);frames.delete(p[0]);p[1](ahora);
   assert.equal(query('#rf-pista').dataset.fase,'senal')
 }
 const key=(k,repeat=false)=>entradas13.keydown.at(-1)({key:k,target:{},repeat,preventDefault:noop});
 const toque=(i,pointerType='touch')=>entradas13.pointerdown.at(-1)({target:{closest:()=>({dataset:{rf:String(i)}})},button:0,pointerType,preventDefault:noop});
 const abrir=(m,e,n)=>{pendientes.clear();frames.clear();run("ACT.r13abrir();ACT.r13filtro({v:'menu',c:'modo',k:'"+m+"'});ACT.r13filtro({v:'menu',c:'entrada',k:'"+e+"'});ACT.r13iniciar({n:"+n+"})");assert.equal(query('#rf-pista').dataset.fase,'espera')};
 run(`{
   S=normalizar(estadoNuevo());UI.vista='hoy';Dock.cerrar();render();assert.ok($('#app').innerHTML.includes('Reacción y coordinación'));
   const f=Reflejos;assert.equal(f.clasificar(1,1,2000).tipo,'tarde');assert.equal(f.clasificar(null,1,0).tipo,'antes');
   assert.equal(f.tecla('precision','0'),-1);assert.equal(f.tecla('precision','9'),8);
   assert.equal(f.resumen([]).mediana,null);assert.equal(f.resumen([f.clasificar(0,0,410),f.clasificar(0,0,240)]).mediana,325);
   assert.ok(Laboratorio.panel().includes('Reacción'));
 }`);
 const antes=run('JSON.stringify(S)');
 abrir('precision','touch',3);
 const obsoleto=tomar(900,2400);run('ACT.r13pausa()');obsoleto();
 assert.equal(query('#rf-pista').dataset.fase,'pausa');
 run('ACT.r13pausa()');mostrar();document.hidden=true;entradas13.visibilitychange.forEach(fn=>fn());document.hidden=false;
 assert.equal(query('#rf-pista').dataset.fase,'pausa');run('ACT.r13pausa()');
 for(let i=0;i<3;i++){mostrar();ahora+=300;toque(Number(query('#rf-ayuda').textContent.split(' ')[1])-1);toque(0);ejecutar(800)}
 assert.ok(query('#modal').innerHTML.includes('3/3'));run('ACT.r13guardar();cerrarModal()');assert.equal(run('JSON.stringify(S)'),antes);
 abrir('simple','mouse',10);mostrar();toque(0);assert.equal(query('#rf-pista').dataset.fase,'pausa');run('ACT.r13pausa()');mostrar();ahora+=220;toque(0,'mouse');run('cerrarModal()');
 assert.equal(run('JSON.stringify(S)'),antes);assert.equal([...pendientes.values()].filter(x=>x.d===800).length,0);
 abrir('direccion','key',10);
 key('ArrowUp',true);assert.equal(query('#rf-pista').dataset.fase,'espera');
 key('ArrowRight');ejecutar(800);mostrar();ejecutar(2000);ejecutar(800);
 for(let i=0;i<8;i++){
   mostrar();const a=['←','●','→'].indexOf(query('#rf-orden').textContent);assert.ok(a>=0);
   ahora+=200+50*i;key(['ArrowLeft','ArrowUp','ArrowRight'][(a+(i===0?1:0))%3]);ejecutar(800)
 }
 assert.ok(query('#modal').innerHTML.includes('400 ms'));assert.ok(query('#modal').innerHTML.includes('70 %'));
 fallo=true;run('ACT.r13guardar();assert.ok(!S.kage.reflejos)');fallo=false;
 run(`{
   ACT.r13guardar();ACT.r13guardar();assert.equal(S.kage.reflejos.length,1);assert.equal(UI.labVista,'reflejos');
   const x=S.kage.reflejos[0],r=Reflejos.resumen(x.intentos);
   assert.equal(r.n,7);assert.equal(r.antes,1);assert.equal(r.errores,1);assert.equal(r.tarde,1);assert.equal(r.mediana,400);
   assert.equal(S.sesiones.length+S.extras.length,0);assert.ok(!S.kage.marcas?.length);
   guardar();cargar();assert.equal(S.kage.reflejos.length,1);assert.ok(Kage.validar(Kage.copia()));
   const bad=Kage.copia();bad.kage.reflejos[0].intentos[3].ms=-10;assert.throws(()=>Kage.validar(bad));
   const dup=Kage.copia();dup.kage.reflejos.push(x);assert.throws(()=>Kage.validar(dup));
   const [a,b]=Laboratorio.datos(7);assert.equal(Reflejos.comparar(a,b).dif,null);
   const previo=clone(x);previo.fecha=b.inicio;previo.id=uid('rf');for(const i of previo.intentos)if(i.tipo==='bien')i.ms+=100;
   S.kage.reflejos.push(previo,{...x,id:uid('rf'),entrada:'touch'},{...x,id:uid('rf'),modo:'precision'});
   const c=Reflejos.comparar(a,b);assert.equal(c.dif,-100);assert.equal(c.r.total,10);assert.equal(c.puntos,0);
   assert.ok(vProgreso().includes('Resultados por día'));assert.ok(vProgreso().includes('Reacción en pantalla'));
   ACT.r13borrar({id:x.id});$('#mOk').onclick();assert.equal(S.kage.reflejos.length,3);
   S.kage.reflejos.push(x,{...x,id:uid('rf'),fecha:a.inicio});
   assert.ok(Laboratorio.panel().includes('Mediana diaria de aciertos'));assert.ok(!Laboratorio.panel().includes('NaN'));
   S=normalizar(estadoNuevo());UI.vista='hoy';UI.labVista='actividad';render()
 }`);
 Object.assign(mundo,save);
 console.log('Reacción · tres modos, entradas, tiempos, pausas, anticipaciones, interrupción, precisión, comparación, copia, escritura fallida y borrado correctos')
}


// Pruebas aisladas de consumo de recursos y de los bloqueos asíncronos.
(async()=>{
  let reloj=0,id=0,dibujos=0,reconstrucciones=0,avisos=0;
  const tareas=new Map(),intervalos=new Map(),frames=new Map(),nodos=new Map(),eventos={};
  const solicitar=f=>{frames.set(++id,f);return id};
  const consulta=k=>{if(!nodos.has(k))nodos.set(k,el());return nodos.get(k)};
  const barra=consulta('#barDock'),contador=el(),progreso=el();
  Object.defineProperty(barra,'innerHTML',{set(v){reconstrucciones++},get(){return ''}});
  barra.querySelector=s=>s==='.big'?contador:progreso;
  const lienzo=Object.assign(el(),{clientHeight:250,clientWidth:320,dataset:{model:'hero'},getContext:()=>new Proxy({clearRect(){dibujos++}},{get:(o,k)=>o[k]||noop})});
  const etiqueta=el();
  const doc={...document,hidden:false,querySelector:consulta,body:el(),addEventListener:(k,f)=>(eventos[k]??=[]).push(f),
    querySelectorAll:s=>s==='canvas[data-model]'?[lienzo]:s==='[data-reloj]'?[etiqueta]:[]};
  const almacen=new Map(),amb={...mundo,document:doc,navigator:{maxTouchPoints:5},window:null,devicePixelRatio:3,performance:{now:()=>reloj},
    localStorage:{getItem:k=>almacen.get(k)??null,setItem:(k,v)=>almacen.set(k,v),removeItem:k=>almacen.delete(k)},
    setTimeout:(f,d)=>{tareas.set(++id,{f,d});return id},clearTimeout:k=>tareas.delete(k),
    setInterval:(f,d)=>{intervalos.set(++id,{f,d});return id},clearInterval:k=>intervalos.delete(k),
    requestAnimationFrame:solicitar,cancelAnimationFrame:k=>frames.delete(k)};
  amb.window=amb;
  const temp=vm.createContext(amb),prueba=s=>vm.runInContext(s,temp);
  if(process.argv[2]){for(const [,txt] of read(process.argv[2]).matchAll(/<script>([\s\S]*?)<\/script>/g))prueba(txt)}
  else for(const [,f] of read('index.html').matchAll(/<script src="(.*?)"/g))prueba(read(f));
  function simular(n){for(let i=0;i<n;i++){reloj+=1000/60;const lote=[...frames.values()];frames.clear();for(const f of lote)f(reloj)}}
  assert.equal(intervalos.size,0);
  simular(600);assert.ok(dibujos>15&&dibujos<=52);assert.equal(frames.size,0);assert.equal(lienzo.width,480);
  prueba("ACT.m14modo({k:'fluido'})");simular(300);assert.ok(frames.size);assert.equal(lienzo.width,640);
  prueba("ACT.m14modo({k:'ahorro'})");simular(5);assert.equal(frames.size,0);assert.equal(lienzo.width,400);
  prueba("cargar();assert.equal(Movil.perfil(),'ahorro');ACT.m14modo({k:'auto'});ACT.dinterruptor({k:'izquierda'});cargar();assert.ok(S.kage.izquierda)");
  prueba("S.kage.reflejos=[{v:1,id:uid('rf'),fecha:isoLocal(),modo:'simple',entrada:'mouse',intentos:Array.from({length:10},()=>Reflejos.clasificar(0,0,220))}];guardar();assert.equal(Dispositivo.copias()[0].datos.kage.reflejos.length,1)");
  prueba("S.activa=Semana.crear('casaA');S.activa.inicio=Date.now()-8000;Movil.reloj()");
  assert.equal(etiqueta.textContent,'0:08');const numero=tareas.size;
  prueba("Movil.reloj();Movil.reloj()");assert.equal(tareas.size,numero);
  doc.hidden=true;prueba('Movil.reloj()');assert.equal(tareas.size,numero-1);doc.hidden=false;
  prueba("const seq14=new Secuencia([{dur:60}]);seq14.start()");assert.equal(intervalos.size,1);
  prueba("seq14.pausar()");assert.equal(intervalos.size,0);
  prueba("seq14.reanudar();seq14.reanudar()");assert.equal(intervalos.size,1);
  prueba("seq14.terminar(false);seq14.reanudar()");assert.equal(intervalos.size,0);
  prueba("Dock.descanso(45,'Sentadilla');for(let i=0;i<10;i++)Dock.tick();Dock.ajustar(15);Dock.cerrar()");
  assert.equal(reconstrucciones,1);assert.equal(intervalos.size,0);
  let aceptar,liberado=0;
  amb.navigator.wakeLock={request:()=>new Promise(r=>{avisos++;aceptar=r})};
  prueba("S.ajustes.pantallaEncendida=true");
  const promesa=prueba('Wake.on()');prueba('Wake.on();Wake.off()');assert.equal(avisos,1);
  aceptar({release(){liberado++}});await promesa;assert.equal(liberado,1);
  const activa=prueba('Wake.revisar()');aceptar({release(){liberado++},addEventListener:noop});await activa;
  prueba('S.ajustes.pantallaEncendida=false;Wake.revisar()');assert.equal(liberado,2);
  console.log('Móvil · reposo, densidad, perfiles, controles, respaldos de reacción, pausa, reloj y pantalla encendida correctos')
})().catch(e=>{console.error(e);process.exitCode=1});

// Auditoría de integridad con almacenamiento simulado. Sin perfiles personales.
run(`{
 S=normalizar(estadoNuevo());UI.vista='hoy';UI.diaSel=null;UI.detalle=null;
 const s=Semana.crear('casaA');s.fin=s.inicio+12345;s.saco.asaltosHechos=1;
 S.sesiones=[s];S.extras=[{id:'card15',tipo:'cardio',nombre:'Cuerda',fecha:s.fecha,segundos:120,activo:75,sesionId:s.id}];
 const importa=d=>Kage.leerCopia(JSON.stringify({app:'rxn-kage',datos:d}));
 assert.equal(importa(Kage.copia()).sesiones.length,1);
 const antigua=Kage.copia();antigua.sesiones=[];assert.equal(importa(antigua).extras[0].sesionId,null);
 for(const dia of P().dias)for(const lluvia of [false,true]){
   const d=Kage.copia();d.activa=crearSesion(dia.id,lluvia);assert.ok(importa(d).activa)
 }
 for(const cambio of [
   d=>d.sesiones.push(clone(s)),d=>d.activa=clone(s),d=>d.extras.push(clone(d.extras[0])),
   d=>d.sesiones[0].fecha='2026-02-30',d=>d.extras={},d=>d.extras[0].activo=-1,
   d=>d.sesiones[0].saco.combos={},d=>d.sesiones[0].fuerza[0].series=[null],
   d=>d.sesiones[0].fuerza[0].series[0].kg=-10
 ]){const d=Kage.copia();cambio(d);assert.throws(()=>importa(d))}
 assert.equal(guardar(),true);
 const externo=clone(S);externo.ajustes.apodo='otra vista';
 const texto=JSON.stringify(externo);localStorage.setItem(LS_KEY,texto);
 assert.equal(guardar(),false);assert.match($('#avisoK').innerHTML,/i15copia/);
 assert.equal(Kage.restaurar(importa(Kage.copia())),false);
 assert.equal(localStorage.getItem(LS_KEY),texto);
 cargar();assert.equal(S.ajustes.apodo,'otra vista');assert.ok(guardar());
 assert.ok(Kage.restaurar(importa(Kage.copia())));cargar();assert.equal(S.extras[0].sesionId,s.id);
}`);
fallo=true;
run(`{
 const previo=JSON.stringify(S);
 ACT['borrar-sesion']({id:S.sesiones[0].id});$('#mOk').onclick();assert.equal(JSON.stringify(S),previo);
 ACT['borrar-extra']({id:'card15'});$('#mOk').onclick();assert.equal(JSON.stringify(S),previo);
 ACT['borrar-todo']();$('#mOk').onclick();$('#mOk').onclick();assert.equal(JSON.stringify(S),previo);
}`);
fallo=false;
run(`{
 ACT['borrar-sesion']({id:S.sesiones[0].id});$('#mOk').onclick();cargar();
 assert.equal(S.sesiones.length,0);assert.equal(S.extras[0].sesionId,null);assert.equal(S.extras[0].activo,75);
 S.activa=Semana.crear('casaA');S.extras[0].sesionId=S.activa.id;S.kage.descanso={id:S.activa.id};
 assert.ok(Dispositivo.respaldo(true));const foto15=Dispositivo.copias().find(c=>c.dia===isoLocal()).datos;
 assert.equal(foto15.activa,null);assert.equal(foto15.extras[0].sesionId,null);assert.equal(S.extras[0].sesionId,S.activa.id);
 ACT.descartar();$('#mOk').onclick();cargar();assert.equal(S.activa,null);assert.equal(S.extras[0].sesionId,null);assert.ok(!S.kage.descanso);
 console.log('Integridad · copias, conflictos entre pestañas, cuota, borrado y cardio independiente correctos');
 S.activa=Semana.crear('casaA');S.activa.paso='saco';timerSaco(S.activa);
 let reloj=Timer.sq;
 const avanzar=()=>{reloj.t0-=reloj.seg.dur*1000+10;reloj.tick()};
 avanzar();assert.equal(reloj.seg.tipo,'work');reloj.t0-=reloj.seg.dur*800;reloj.saltar();
 assert.equal(Timer.cfg.actividad.length,0);avanzar();avanzar();assert.equal(S.activa.saco.hechos,1);
 reloj.pausar();Continuidad.foto(reloj,true);sombra();ACT.dreanudar();reloj=Timer.sq;
 assert.equal(reloj.seg.tipo,'rest');reloj.reanudar();avanzar();avanzar();
 assert.ok(reloj.fin);assert.equal(Timer.cfg.finCompleto,false);assert.equal(S.activa.saco.asaltosHechos,2);
 assert.equal(Timer.cfg.actividad.length,2);assert.match($('#tmInfo').textContent,/2 de 3/);
 assert.equal($('#tmReloj').textContent,'2/3');
 Timer.salir();cargar();assert.equal(S.activa.saco.asaltosHechos,2);assert.ok(!S.kage.reloj);
 timerSaco(S.activa);reloj=Timer.sq;avanzar();reloj.t0-=reloj.seg.dur*950;reloj.terminar(false);
 assert.equal(S.activa.saco.asaltosHechos,0);Timer.salir();
 S=normalizar(estadoNuevo());UI.vista='hoy';guardar();render();
 console.log('Boxeo · salto al 80 %, pausa, recarga, conteo de asaltos y cierre parcial correctos');
}`);
const acciones15=new Set([...read('index.html').matchAll(/<script src="(.*?)"/g)].flatMap(([,f])=>[...read(f).matchAll(/data-act="([\w-]+)"/g)].map(m=>m[1])));
const faltantes15=[...acciones15].filter(k=>!run('typeof ACT['+JSON.stringify(k)+']==="function"'));
assert.deepEqual(faltantes15,[]);console.log('Acciones estáticas con controlador registrado',acciones15.size);

// Contextos independientes para cada cambio de controlador, sin afectar la sesión de la suite.
for(const escenario of ['propia','externa','arranque','activa','antes','cuota','conflicto','durante','externaActiva']){
 const memoria=new Map(),eventos={},isFile=!!process.argv[2];
 let recargas=0,pedidos=0,fallar=false;
 const worker={postMessage(t){assert.equal(t,'SKIP_WAITING');pedidos++}};
 const sw={controller:escenario==='arranque'?null:{scriptURL:'https://prueba.invalid/dojo/sw.js'},register:async()=>({addEventListener:noop}),addEventListener:(k,f)=>eventos[k]=f};
 const mundoRC={...mundo,window:null,navigator:{serviceWorker:sw},location:{protocol:'https:',reload(){recargas++}},
 localStorage:{getItem:k=>memoria.get(k)??null,setItem(k,v){if(fallar)throw Error('Cuota');memoria.set(k,v)},removeItem:k=>memoria.delete(k)},worker};
 mundoRC.window=mundoRC;const vmRC=vm.createContext(mundoRC),rc=s=>vm.runInContext(s,vmRC);
 if(isFile){for(const [,s] of read(process.argv[2]).matchAll(/<script>([\s\S]*?)<\/script>/g))rc(s)}
 else for(const [,f] of read('index.html').matchAll(/<script src="(.*?)"/g))rc(read(f));
 if(isFile)assert.ok(!eventos.controllerchange);
 assert.equal(rc('APP_VERSION'),'3.0.0');
 assert.equal(rc('LS_KEY'),'shinobi.v1');
 assert.match(rc('vAjustes()'),/<span>3\.0\.0<\/span><\/h3><b>Estable<\/b>/);
 assert.ok(read(process.argv[2]||'index.html').includes('<title>RXN KAGE · 3.0 Stable</title>'));
 assert.equal(rc('KAGE_BUILD'),read('sw.js').match(/const BUILD='([a-f0-9]+)'/)[1]);
 assert.ok(rc('vAjustes()').includes('rc-panel'));
 if(escenario==='arranque'){eventos.controllerchange?.();assert.equal(recargas,0);assert.equal(rc('Edicion.aviso()'),'');continue}
 rc("Edicion.disponible(worker);S.ajustes.apodo='prueba';guardar()");
 if(escenario==='activa'||escenario==='externaActiva')rc("S.activa=Semana.crear('casaA')");
 if(escenario==='antes')rc("S.kage.temporizador={}");
 if(escenario==='cuota')fallar=true;
 if(escenario==='conflicto')rc("localStorage.setItem(LS_KEY,'cambio externo')");
 if(!escenario.startsWith('externa'))rc('ACT.actualizar()');
 assert.equal(pedidos,['propia','durante'].includes(escenario)?1:0,escenario);
 if(escenario==='durante')rc("S.activa=Semana.crear('casaA')");
 if(escenario==='conflicto')assert.equal(rc('localStorage.getItem(LS_KEY)'),'cambio externo');
 if(['propia','externa','externaActiva','durante'].includes(escenario)){
    if(isFile)rc('Edicion.cambio()');else eventos.controllerchange();
    assert.equal(recargas,escenario==='propia'?1:0,escenario);
    if(escenario!=='propia'){
      if(escenario!=='externa'){assert.ok(rc('S.activa'));assert.ok(rc('Edicion.aviso()').includes('Termina'));rc('S.activa=null')}
      assert.match(rc('Edicion.aviso()'),/Recargar/);rc('ACT.actualizar()');assert.equal(recargas,1)
    }
    assert.equal(rc('JSON.parse(localStorage.getItem(LS_KEY)).ajustes.apodo'),'prueba');
 }
}
console.log('3.0.0 · 9 escenarios de instalación, conflicto, actualización y sesión en curso verificados');

fallo=true;assert.equal(run('PruebaMovil.escritura()'),false);fallo=false;
(async()=>{
 const scripts=[...read('index.html').matchAll(/<script src="(.*?)"/g)].map(x=>({src:x[1]}));
 const files=JSON.parse(read('sw.js').match(/ARCHIVOS=(\[[\s\S]*?\]);/)[1]);
 const base='https://prueba.invalid/kage/';
 const URLs=files.map(f=>({url:new URL(f,base).href}));
 mundo.location.protocol='https:';mundo.navigator.serviceWorker={controller:{scriptURL:base+'sw.js'}};
 mundo.document.querySelectorAll=s=>s==='script[src]'?scripts:[];
 const correcta=run("Edicion.nombreCache(navigator.serviceWorker.controller.scriptURL)");
 const claves=['rxnkage-3-ensayo'];mundo.caches={keys:async()=>claves,open:async()=>({keys:async()=>URLs})};
 assert.equal(await run('PruebaMovil.cache()'),'Sin caché de esta versión');claves.push(correcta);
 assert.equal(await run('PruebaMovil.cache()'),'Recursos presentes');URLs.pop();
 assert.equal(await run('PruebaMovil.cache()'),'Recursos incompletos');
 await run('ACT.qaVerificar()');assert.ok(query('#qaDatos').innerHTML.includes('Recursos incompletos'));
 console.log('Caché web simulada con recursos completos e incompletos y fallo de escritura correctos');
})().catch(err=>{console.error(err);process.exitCode=1});

// Simula el ciclo de vida del service worker sin red y con los recursos reales del ZIP.
(async()=>{
 const root='https://prueba.invalid/dojo/', eventos={},archivos=new Map();
 const absoluta=v=>new URL(v.url||v,root).href;
 class Archivo{constructor(r){this.url=absoluta(r)}}
 const cache={
   async addAll(items){for(const item of items){
    const path=new URL(item.url).pathname.slice('/dojo/'.length)||'index.html';
    archivos.set(item.url,fs.readFileSync(path))
   }},
   async match(r){return archivos.get(absoluta(r))}
 };
 let activada=false,clientes=false;const eliminadas=[];
 const self={registration:{scope:root},addEventListener:(k,fn)=>eventos[k]=fn,skipWaiting(){activada=true},clients:{async claim(){clientes=true}}};
 const anterior='rxnkage-3-'+encodeURIComponent(root)+':anterior';
 const caches={open:async k=>k==='rxnkage-3-aaaaaaaaaaaa'?{match:async()=>undefined}:cache,keys:async()=>[anterior,'rxnkage-3-aaaaaaaaaaaa','rxnkage-3-bbbbbbbbbbbb','rxnkage-3-'+encodeURIComponent(root+'otro/')+':anterior','otra-app'],delete:async k=>eliminadas.push(k)};
 vm.runInNewContext(read('sw.js'),{URL,Request:Archivo,caches,self,fetch(){throw Error('Se intentó salir a la red')}});
 let espera;const waitUntil=p=>espera=p;
 eventos.install({waitUntil});await espera;
 eventos.message({data:'SKIP_WAITING',waitUntil});await espera;assert.ok(activada);
 eventos.activate({waitUntil});await espera;assert.ok(clientes);assert.deepEqual(eliminadas,[anterior,'rxnkage-3-bbbbbbbbbbbb']);
 async function visitar(url,method='GET'){
   let recurso;eventos.fetch({request:{url:absoluta(url),method},respondWith:p=>recurso=p});return recurso
 }
 const lista=['./','index.html','estilos.css','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png',...Array.from(read('index.html').matchAll(/<script src="(.*?)"/g),m=>m[1])];
 for(const ruta of lista){
  const dato=await visitar(ruta);
  assert.ok(dato&&dato.equals(fs.readFileSync(ruta==='./'?'index.html':ruta)),ruta);
 }
 assert.equal(await visitar('./','POST'),undefined);assert.equal(await visitar('https://otro.invalid/'),undefined);
 assert.equal(await visitar('privado.json'),undefined);
 assert.deepEqual(await visitar('index.html?origen=prueba'),await visitar('./'));
 assert.equal(JSON.parse(read('manifest.webmanifest')).orientation,'any');
 console.log('Instalación y arranque sin red simulados con',lista.length,'rutas reales. Caché ajena conservada.');
})().catch(err=>{console.error(err);process.exitCode=1});
