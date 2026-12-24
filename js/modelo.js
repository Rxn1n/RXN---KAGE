'use strict';
// Modelo articulado en coordenadas 3D. Proyección ortográfica y ordenación por profundidad.
const Shinobi=(()=>{
  const TAU=Math.PI*2, sin=Math.sin,cos=Math.cos;
  const aros=new Map(),latitudes={};
  for(const n of [5,7])latitudes[n]=Array.from({length:n+1},(_,i)=>{const a=Math.PI*(i/n-.5);return [sin(a),cos(a)]});
  function circulo(n){
    if(!aros.has(n))aros.set(n,Array.from({length:n},(_,i)=>[cos(TAU*i/n),sin(TAU*i/n)]));
    return aros.get(n)
  }
  const plus=(a,b)=>a.map((v,i)=>v+b[i]), times=(a,t)=>a.map(v=>v*t);
  const sub=(a,b)=>plus(a,times(b,-1)),mix=(a,b,t)=>plus(a,times(sub(b,a),t));
  const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x],unit=v=>times(v,1/(Math.hypot(...v)||1));
  let angle=1.2, speed=1, exercise='sentadilla', frame=0, still=false, elapsed=0;
  const tonos=['#ff6335','#82d9cb','#ffb941','#b2a2ff'];
  const color=()=>tonos[S.kage.color]||tonos[0];
  const escenario=()=>`<svg class="paisaje" viewBox="0 0 420 235" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#13161d"/><stop offset="1" stop-color="#393331"/></linearGradient>
    <linearGradient id="sol" x2="0" y2="1"><stop stop-color="#ffae67"/><stop offset=".6" stop-color="${color()}"/><stop offset="1" stop-color="#9c2a19"/></linearGradient></defs>
    <path fill="url(#sky)" d="M0 0H420V235H0Z"/><circle cx="309" cy="118" r="97" fill="none" stroke="#ce906b" opacity=".26"/><circle cx="309" cy="118" r="88" fill="url(#sol)"/><g stroke="#ffc7a0" fill="none" opacity=".45"><circle cx="309" cy="118" r="101" stroke-dasharray="1 6.93" stroke-width="4"/><path d="M206 118h18m170 0h18M309 13v18M309 206v16"/></g>
    <path fill="#191a1e" opacity=".6" d="M85 100l196-7-24 5zM350 65l70-6v7zM375 71l45-2v3zM150 86l93-1-11 3z"/>
    <path fill="#493936" d="M0 104L76 89 98 106 127 91 184 134 222 111 270 145 323 118 345 131 400 91 420 99V235H0Z"/>
    <path fill="#27282b" d="M0 115L128 139 181 112 199 134 209 131 256 164 301 163 364 144 420 116V235H0Z"/>
    <g fill="#16191f"><path d="M195 101v-19l2 19q7 8 17 8l-9 4v6q5 4 12 4l-11 4v6q5 4 14 5l-13 4v14h-24v-14l-12-4q10-1 14-5v-6l-10-4q7 0 11-4v-6l-9-4q10 0 18-8"/>
    <path d="M0 120l104 9 62 19 40-4 47 26 42 6 125-30v89H0Z"/>
    ${Array.from({length:33},(_,i)=>{let x=145+i*9,y=151+26*sin(i*.11),h=8+18*Math.abs(sin(i*8));return `<path transform="translate(${x} ${y}) scale(${h/25})" d="M0-25L-5-11H-3L-8-4H-4L-9 2H9L4-4H8L3-11H5Z"/>`}).join('')}</g>
    <g stroke="#191920" fill="none" stroke-width="1.5"><path d="M221 61l6 2 4-4m-23 12l5 2 4-4m30-21l4 2 5-4"/></g>
    ${Evolucion.paisaje()}</svg>`;
  function paint(c,now) {
    const hero=c.dataset.model==='hero', w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;
    const ctx=c.getContext('2d'),dpi=Movil.densidad(w,h);
    if(c.width!==Math.round(w*dpi)||c.height!==Math.round(h*dpi)){c.width=Math.round(w*dpi);c.height=Math.round(h*dpi)}
    ctx.setTransform(dpi,0,0,dpi,0,0);ctx.clearRect(0,0,w,h);
    const demo=c.dataset.demo, clave=demo||exercise;
    const t=demo?(c.dataset.reloj3d&&now?Timer.sq?.el()||0:now*.001):hero?now*.001:elapsed;
    const ang=demo?((Fig.spec(clave)?.v==='frente'?-.16:1.1)+Number(c.dataset.giro||0)*Math.PI/2):hero?-.46+.04*sin(t*.85):angle;
    const rig=hero?null:Movimiento.rig(clave,t);
    const pose=hero?'reposo':clave,r=(1-cos(t*1.52))*.5, q=pose==='sentadilla'?r:pose==='silla'?.85:0, rise=pose==='talones'?r*6:0;
    const dark='#162032',ink='#080d16',blue='#2c3d54',steel='#526981',fire=color(),bright='#ffd3a5';
    const scale=rig?Math.min((h-12)/(rig.height+20),(w-12)/Math.max(clave==='saltar_cuerda'?216:112,rig.width+16)):Math.min(h/90,w/87),center=rig?[w/2,(h-rig.height*scale)/2-2*scale]:[w*.5,h*.09],faces=[];
    // Proyección ortográfica. Cada aro se transforma una vez y se comparte entre las caras.
    const ca=cos(ang),sa=sin(ang);
    const view=([x,y,z])=>[x*ca+z*sa,y+z*.018,z*ca-x*sa];
    const project=([x,y])=>[center[0]+x*scale,center[1]+(y-(hero?2:-3))*scale];
    function face(points,fill,depth=0,stroke,sw=.45){
      let suma=0;
      const pp=points.map(p=>{const v=view(p);suma+=v[2];return project(v)});
      faces.push({z:suma/pp.length+depth,pp,fill,stroke,sw})
    }
    function tube(a,b,ra,rb,palette,depth=0,ratio=1,n=12) {
      const axis=unit(sub(b,a)),u=unit(cross(axis,Math.abs(axis[2])>.95?[0,1,0]:[0,0,1])),v=unit(cross(u,axis));
      const A=[],B=[],luz=[],anillo=circulo(n);
      for(let i=0;i<n;i++){
        const [c,s]=anillo[i],q=s*ratio;
        const x=u[0]*c+v[0]*q,y=u[1]*c+v[1]*q,z=u[2]*c+v[2]*q;
        A.push([a[0]+x*ra,a[1]+y*ra,a[2]+z*ra]);
        B.push([b[0]+x*rb,b[1]+y*rb,b[2]+z*rb]);
        luz.push(-.46*(x*ca+z*sa)-.72*(y+z*.018)+.49*(z*ca-x*sa))
      }
      for(let i=0;i<n;i++){const j=(i+1)%n,light=(luz[i]+luz[j])*.5;
        face([A[i],A[j],B[j],B[i]],palette[light>.36?2:light>-.22?1:0],depth)
      }
      face(A,palette[1],depth-.1);face(B,palette[0],depth-.1)
    }
    function orb(o,rx,ry,rz,pal,dep=0) {
      // Elipsoide cerrado, sin tapas interiores. Omite los polígonos del reverso.
      let anterior;
      const fino=hero||scale*rx>12||Movil.perfil()==='fluido',n=fino?12:10;
      const anillo=circulo(n),perfiles=fino?latitudes[7]:latitudes[5];
      for(const [altura,radio] of perfiles){
        const aro=anillo.map(([x,z])=>{
          const dx=rx*radio*x,dz=-rz*radio*z;
          const p=view([o[0]+dx,o[1]+ry*altura,o[2]+dz]);
          return {xy:project(p),z:p[2],frente:-x*sa/rx-z*ca/rz,
            luz:-.46*(x*ca-z*sa)-.72*(-z*.018)+.49*(-z*ca-x*sa)}
        });
        if(anterior)for(let i=0;i<n;i++){
          const j=(i+1)%n,a=anterior[i],b=anterior[j],c=aro[j],d=aro[i];
          if(a.frente<0&&b.frente<0)continue;
          const intensidad=(a.luz+b.luz)*.5;
          faces.push({z:(a.z+b.z+c.z+d.z)/4+dep,pp:[a.xy.slice(),b.xy.slice(),c.xy.slice(),d.xy.slice()],fill:pal[intensidad>.36?2:intensidad>-.22?1:0],sw:.45})
        }
        anterior=aro
      }
    }

    const cloth=[ink,dark,blue], armor=[dark,blue,steel],red=['#6c211e',fire,fire];
    const hip=rig?.hip||[0,99+q*29-rise,-q*24],chest=rig?.chest||plus(hip,[0,-49+q*7+.65*sin(t*2),q*22]),head=rig?.head||plus(chest,[0,-31+q*2,3+q*5]);
    const H=rig?.H||((x,y,z)=>plus(head,[x,y,z])),C=rig?.C||((x,y,z)=>plus(chest,[x,y,z]));
    const traje=DojoV3.aspecto(),tela=traje.armadura===1?['#122e34','#214049','#3c6671']:traje.armadura===2?['#352327','#552e32','#8e5035']:armor;
    const calor=(base,...ids)=>{const n=Math.max(...ids.map(id=>rig?.marks[id]||0));return !n||hero||S.kage.resaltar===false?base:n===2?['#ae3a18',fire,'#ffbc69']:['#512d24','#81402c','#b9653b']};
    if(!hero){
      const pr=rig.props;
      if(pr.suelo!==false){
        const floor=center[1]+(rig.ground+3)*scale;
        const sombra=(x,y,rx,ry,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fill()};
        sombra(w/2,floor,Math.min(w*.39,rig.width*.37*scale),5*scale,'#05091575');
        for(const side of [-1,1]){
          const l=rig.limbs[side],p=project(view(mix(l.foot,l.toe,.5)));
          if(Math.abs(floor-p[1])<17*scale)sombra(p[0],floor,12*scale,2.4*scale,'#020612ab')
        }
      }

      if(pr.barra||pr.barraF){const [x,y,z]=mix(rig.limbs[-1].hand,rig.limbs[1].hand,.5);tube([-46,y,z],[46,y,z],1.75,1.75,['#707988','#abb7c5','#e7ebef'])}
      if(pr.saco&&Math.abs(sin(ang))>.44){
        const z=rig.bag?.z??rig.xyz([123,0])[2],mov=rig.bag?.desplazamiento||0;
        const a=[0,rig.xyz([0,8])[1],z],b=[0,rig.xyz([0,69])[1],z+mov],r=rig.bag?16:18;
        const borde=['#141824','#283142','#45556a'],piel=['#631f21','#a0372e','#de6745'];
        for(const lado of [-1,1])tube([lado*3,a[1]-16,z],[lado*9,a[1],z],1.15,1.25,armor);
        tube(a,b,r,r,piel,0,1,18);
        for(const t of [0,.1,.84,.96])tube(mix(a,b,t),mix(a,b,t+.04),r+.6,r+.6,borde,1);
        tube(mix(a,b,.28),mix(a,b,.31),r+.5,r+.5,['#985238','#ff9b64','#ffd5a6'],.6)
      }

      if(pr.pared!=null&&Math.abs(sin(ang))>.44){const z=rig.xyz([pr.pared,0])[2];face([[-33,10,z],[33,10,z],[33,rig.ground,z],[-33,rig.ground,z]],'#818b9c44',-60)}
      for(const sign of [-1,1]){
        const {root,knee,foot,toe}=rig.limbs[sign];
        tube(root,knee,10,7,calor(cloth,'cuadriceps','isquios'));tube(knee,foot,7,4.5,calor(armor,'gemelos'));
        orb(knee,7.5,7.5,7.6,tela);orb(root,9,8,9,tela);
        for(const f of [.46,.61,.76])tube(mix(knee,foot,f),mix(knee,foot,f+.065),7-f*2,7-f*2,cloth,1);
        orb(foot,5,5,5,cloth);tube(foot,toe,5,4,cloth);orb(toe,4.2,4.1,4.1,tela);tube(mix(root,knee,.21),mix(root,knee,.26),10,10,red,1);
      }
    }
    tube(chest,hip,20,14,cloth,0,.72);orb(hip,15,8,12,cloth);
    tube(mix(chest,hip,.84),hip,16,17,tela,1,.79);tube(mix(chest,hip,.83),mix(chest,hip,.9),16.5,16.5,red,1,.81);
    for(let j=0;j<4;j++)tube(mix(chest,hip,.13+j*.16),mix(chest,hip,.28+j*.16),21-j*1.6,20-j*1.6,j<2?calor(tela,cos(ang)>0?"pecho":"dorsal","espalda","trapecio"):calor(tela,"abdomen","oblicuos","lumbar"),1,.7);
    for(const sign of [-1,1]){
      const saludo=c.dataset.saludo?(now?Math.min(1,Math.max(0,(now-Number(c.dataset.inicio))/700)):1):0;
      const arco=saludo*saludo*(3-2*saludo);
      const guardia=hero&&traje.postura===1&&!c.dataset.saludo;
      const vaiven=sin(t*2.05+sign*.35);
      const poseGuardia=guardia?{sh:C(sign*22,1,0),el:C(sign*25,21+vaiven,16),hand:C(sign*17,-7+vaiven,26+sign*3)}:null;
      const {sh,el,hand,db}=rig?.limbs[sign]||poseGuardia||{sh:C(sign*22,1,0),el:C(sign*(34-5*arco),28-5*arco,5+14*arco),hand:C(sign*(14-10*arco),52-45*arco,12+17*arco)};
      tube(sh,el,8,6,calor(cloth,'biceps','triceps'));orb(el,6,6,6,cloth);
      tube(el,hand,6.7,4.3,calor(tela,'antebrazo'));
      if(guardia||rig?.bag){
        const cuero=traje.guantes===2?['#175347','#288979','#66bfaf']:traje.guantes===1?['#87361e','#d55a2c','#ff9155']:['#191e2a','#37445a','#58677f'];
        const p=mix(el,hand,.69);
        tube(mix(el,hand,.5),p,6.5,7.7,cuero);
        tube(mix(el,hand,.55),mix(el,hand,.6),7.1,7.4,armor,1);
        orb(hand,8.5,9.6,8.8,cuero,1);tube(mix(el,hand,.63),mix(el,hand,.69),7.9,8,red,2);
        orb(plus(hand,[-sign*6,2,3]),3.6,5,4,cuero,2);
      }else orb(hand,5,5,5,cloth);
      if(!guardia&&!rig?.bag)for(let i=0;i<3;i++)tube(mix(el,hand,.48+i*.14),mix(el,hand,.53+i*.14),6.1-i*.4,6.1-i*.4,i===2?red:cloth,1);
      if(db){const eje=[1,0,0];tube(plus(hand,times(eje,-10)),plus(hand,times(eje,10)),1.7,1.7,armor);for(const f of [-1,1])tube(plus(hand,times(eje,6*f)),plus(hand,times(eje,10*f)),6,6,armor)}
      orb(sh,9,9,9,calor(tela,'deltoide'));
      const p=mix(sh,el,.28);
      tube(sh,p,9.5,10.2,calor(tela,'deltoide'),2);tube(p,mix(sh,el,.34),10.3,10,traje.armadura?red:armor,2.5);
    }
// La cabeza, la tela y el emblema comparten el mismo marco y la misma escala.
    const k=hero?1:.68;
    const local=(x,y,z)=>H(x*k,y*k,z*k);
    const malla=(niveles,pal,pos=local,n=20)=>{
      let previo;
      for(const [y,rx,rz] of niveles){
        const aro=Array.from({length:n},(_,j)=>pos(rx*sin(TAU*j/n),y,rz*cos(TAU*j/n)));
        if(previo)for(let j=0;j<n;j++){
          const l=(j+1)%n,lum=cos(TAU*(j+.5)/n+ang+.85);
          face([previo[j],previo[l],aro[l],aro[j]],pal[lum>.56?2:lum>-.23?1:0],0,null,.42)
        }
        previo=aro
      }
    };
    const casco=['#0a101b','#202e41','#425772'],venda=['#611f26',fire,fire];
    malla([[-20,.1,.1],[-19,6,6],[-16,11,11],[-11,15,13.4],[-5,16.4,15.1],[3,16,15.2],[11,13.7,13.3],[17,9,11],[19,.1,.1]],casco);
    malla([[-10,15.8,14.5],[-7,17.1,15.6],[-3,17.3,16.2]],venda);
    const placa=(pts,col,d=.35)=>face(pts.map(a=>local(...a)),col,d);
    const frente=local(0,0,1),mirada=view(sub(frente,head))[2]/k;
    if(mirada>-.12){
      for(const b of [-1,1]){
        const mitad=(pts,col,d)=>placa(pts.map(([x,y,z])=>[b*x,y,z]),col,d);
        mitad([[0,-10,15],[9,-10,12.3],[10,-4,13.6],[0,-3.8,16.7]],'#53647a',.75);
        mitad([[0,-9.3,15.7],[8,-9.3,13.3],[8,-4.8,14.8],[0,-4.5,17]],'#202a3a',1);
        mitad([[0,-2.5,16.2],[13,-3,9.9],[11.6,4.8,11.8],[0,6.5,16]],'#06090f',.8);
        mitad([[1.6,1.2,16.3],[11,-.6,12.5],[8.4,2.7,14.1],[4.2,3,16]],'#ffe1af',1.2);
        mitad([[5,1,16.4],[7.5,.6,15.7],[6,3,16.5]],fire,1.6);
        const mask=traje.mascara===1?['#4b5f75','#8798ab']:traje.mascara===2?['#942d28',fire]:['#151d29','#2a364b'];
        mitad([[0,4.2,17.1],[12,5.2,11.2],[9,14,10],[0,17,11]],mask[b===1?1:0],1.2);
        mitad([[0,4.2,17.9],[12,5.1,11.5],[9,6.9,13],[0,6.5,17.3]],traje.mascara===1?'#bdd5db':'#415069',1.45);
      }
      placa([[-2.5,-6.9,17.3],[0,-9.3,17.2],[2.5,-6.9,17.3],[0,-4.6,17.9]],bright,1.6);
    }
    // El cuello se une al peto. Los extremos de la cinta quedan detrás.
    tube(mix(head,chest,.39),mix(head,chest,1.09),10*k,15*k,cloth,0,.92);
    malla([[-12,14,13],[-9,17.4,15],[-5,18,16],[4,20,15]],tela,C);
    malla([[-10.6,16,14.4],[-8.4,18,16]],red,C);
    for(const b of [-1,1]){
      const puntos=[[0,-5,16.6],[b*17,-9,7.8],[b*19,-4,8.7],[0,4,17]];
      face(puntos.map(a=>C(...a)),b<0?'#374457':'#242e40',.8)
    }
        // Costuras del peto y emblema sobre la armadura del personaje.
    if(hero){
      for(const b of [-1,1]){
        const detalle=(pts,col,z)=>face(pts.map(([x,y,d])=>C(b*x,y,d)),col,z);
        detalle([[1,5,16],[17,-2,10],[19,3,10],[6,10,16]],'#55647a',2);
        detalle([[1,7,16],[19,0,11],[17,9,12],[4,14,16]],'#1e293b',2.4);
        detalle([[8,10,16],[17,5,13],[17,7,13],[8,12,16]],fire,3);
        detalle([[0,6,18],[5,10,17],[0,15,18]],'#0c1621',3.4);
        detalle([[0,7.5,19],[2.9,10,18],[0,13.2,19]],bright,4);
        for(let j=0;j<3;j++)detalle([[4,20+j*6,15],[16-j,15+j*6,10],[15-j,19+j*6,10],[4,24+j*6,15]],j%2?tela[0]:tela[1],1.5);
      }
    }

    if(hero){
      for(const f of [0,1]){
        const d=f?1:-1,v=sin(2*t+f);
        placa([[8,-8,-11],[19,-6,-16],[30,1+d*5+v,-21],[42,6+d*10+3*v,-22],[32,7+d*5+v,-22],[17,-1,-15],[9,-3,-11]],f?'#9f3829':fire,-12)
      }
      const galones=typeof Rendimiento==='undefined'?0:Rendimiento.insignias();
      for(let i=0;i<galones;i++){
        const x=-11+4.6*i;
        face([[x,15,15.3],[x+1.5,12,15.3],[x+3,15,15.3],[x+1.5,18,15.3]].map(p=>C(...p)),bright,3)
      }
    }

    if(!hero&&clave==='saltar_cuerda'){
      const punto=rig.rope;
      let p=punto(0);
      for(let j=1;j<=32;j++){
        const a=punto(j/32);
        tube(p,a,1,1,['#d87a35','#ffb961','#fff2cd'],0,1,4);p=a
      }
    }
    // Margen final para giros, accesorios y extremidades extendidas.
    if(rig){
      let left=w,right=0,top=h,bottom=0;
      for(const f of faces)for(const [x,y] of f.pp){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y)}
      const margen=Math.min(6,Math.min(w,h)*.04),zoom=Math.min(1,(w-2*margen)/(right-left),(h-2*margen)/(bottom-top));
      const dx=Math.max(margen-left*zoom,Math.min(w-right*zoom-margen,w*(1-zoom)/2));
      const dy=Math.max(margen-top*zoom,Math.min(h-bottom*zoom-margen,h*(1-zoom)/2));
      if(zoom<1||dx||dy)for(const f of faces)for(const p of f.pp){p[0]=p[0]*zoom+dx;p[1]=p[1]*zoom+dy}
    }
    faces.sort((a,b)=>a.z-b.z);
    for(const {pp,fill,stroke,sw} of faces){ctx.beginPath();for(const [x,y] of pp)ctx.lineTo(x,y);ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke||fill;ctx.lineWidth=sw;ctx.stroke()}
  }
// Cada montaje desconecta los lienzos de la vista anterior.
  let observador=null,redimension=null,despertar=null;
  function montar(){
    cancelAnimationFrame(frame);frame=0;observador?.disconnect();redimension?.disconnect();despertar=null;
    const lienzos=Array.from(document.querySelectorAll('canvas[data-model]'));
    if(!lienzos.length)return;
    const usaIO=typeof IntersectionObserver!=='undefined',visibles=new Set(usaIO?[]:lienzos),ultimo=new Map(),inicio=new Map(),forzar=new Set(lienzos);
    let previo=0;
    const activo=()=>!Movil.quieto();
    function programar(){
      if(!frame&&!document.hidden&&visibles.size)frame=requestAnimationFrame(tick)
    }
    function tick(now){
      frame=0;if(document.hidden)return;
      let continuar=false,avanzar=false;
      const motion=activo(),tapa=document.querySelector('#timer:not(.hidden):not(.dmini)')?.id==='timer',dialogo=document.querySelector('#modal:not(.hidden)')?.id==='modal';
      for(const c of visibles){
        if(!c.isConnected){visibles.delete(c);continue}
        const reloj=c.dataset.reloj3d;
        if((tapa&&!dialogo&&!reloj)||(dialogo&&!c.closest?.('#modal'))||(reloj&&(!tapa||Timer.sq?.fin)))continue;
        const hero=c.dataset.model==='hero';
        if(hero&&!inicio.has(c))inicio.set(c,now);
        const reposo=hero&&Movil.perfil()!=='fluido'&&now-inicio.get(c)>=(c.dataset.saludo?850:4000);
        const anima=motion&&!reposo&&(hero||(c.dataset.demo?!reloj||!Timer.sq?.pausado:!still));
        continuar||=anima;
        const intervalo=hero?(c.dataset.saludo?32:80):32;
        if(!forzar.has(c)&&(!anima||now-(ultimo.get(c)||0)<intervalo))continue;
        if(!hero&&!c.dataset.demo&&anima&&!avanzar){if(previo)elapsed+=Math.min(.12,(now-previo)/1000)*speed;previo=now;avanzar=true}
        paint(c,anima||reloj&&motion?now:reposo&&motion?inicio.get(c)+4000:0);if(!hero&&!c.dataset.demo)actualizarLinea(c);ultimo.set(c,now);forzar.delete(c);
      }
      if(continuar)programar()
    }
    despertar=()=>{previo=0;for(const c of visibles)forzar.add(c);programar()};
    if(usaIO)observador=new IntersectionObserver(eventos=>{
      for(const e of eventos){if(!e.isIntersecting){visibles.delete(e.target);inicio.delete(e.target)}else{visibles.add(e.target);forzar.add(e.target)}}
      previo=0;programar()
    });
    if(typeof ResizeObserver!=='undefined')redimension=new ResizeObserver(eventos=>{for(const e of eventos)forzar.add(e.target);programar()});
    for(const c of lienzos){
      observador?.observe(c);redimension?.observe(c);
      if(c.dataset.model==='hero'||c.dataset.demo)continue;
      let x=null;
      c.onpointerdown=e=>{x=e.clientX;c.setPointerCapture?.(e.pointerId)};
      c.onpointermove=e=>{if(x===null)return;angle+=(e.clientX-x)*.018;x=e.clientX;forzar.add(c);programar()};
      c.onpointerup=c.onpointercancel=c.onlostpointercapture=()=>x=null;
    }
    if(!usaIO)tick(performance.now());
  }
  document.addEventListener('visibilitychange',()=>despertar?.());
  window.addEventListener('resize',()=>despertar?.());

  const duracion=()=>Math.max(.001,Fig.spec(exercise).f.reduce((a,v)=>a+v.d+(v.h||0),0)/1000);
  const porcentaje=()=>Math.round(1000*((elapsed/duracion())%1));
  function actualizarLinea(c){
    const cont=c.closest?.('.visor');if(!cont)return;
    const e=cont.querySelector('[data-fase12]'),out=cont.querySelector('output');
    const valor=porcentaje();
    if(e&&document.activeElement!==e)e.value=valor;
    if(out)out.textContent=Math.round(valor/10)+' %'
  }
  function fase(v){
    if(!Number.isFinite(v))return;
    elapsed=duracion()*Math.max(0,Math.min(999,v))/1000;still=true;
    const caja=document.querySelector('#modal .visor')||document.querySelector('.visor');
    const play=caja?.querySelector?.('[data-act="kcam"][data-id="4"]');
    if(play)play.textContent='Reproducir';
    despertar?.()
  }
  const paso=d=>fase((porcentaje()+Math.sign(d)*50+1000)%1000);
  function luz(){S.kage.resaltar=S.kage.resaltar===false;guardar();update()}
  document.addEventListener('input',e=>{if(e.target?.hasAttribute?.('data-fase12'))fase(+e.target.value)});
  function visor(){
    const fijo=Movil.quieto();
    const resalta=S.kage.resaltar!==false;
    return `<div class="visor">
      <div class="row sb"><h3>Movimiento 3D</h3><button class="klink" data-act="k12luz" aria-pressed="${resalta}">${resalta?'Ocultar músculos':'Ver músculos'}</button></div>
      <div class="escena12"><canvas data-model="entero" aria-label="Demostración en 3D. Arrastra para girar."></canvas>
      <span>Arrastra para girar</span><output aria-live="off">${Math.round(porcentaje()/10)} %</output></div>
      <div class="scrub12"><button data-act="k12paso" data-id="-1" aria-label="Retroceder un paso">‹</button>
      <input type="range" min="0" max="999" step="1" value="${porcentaje()}" data-fase12 aria-label="Posición del movimiento">
      <button data-act="k12paso" data-id="1" aria-label="Avanzar un paso">›</button></div>
      <div class="kopts cam12">${['Frente','Perfil','Espalda',speed===1?'× 0,5':'× 1',still?'Reproducir':'Pausa'].map((v,i)=>`<button data-act="kcam" data-id="${i}" ${fijo&&i>2?'disabled':''}>${v}</button>`).join('')}</div>
      ${fijo?'<small class="mut">Animación desactivada. Usa la barra o las flechas para explorar el movimiento.</small>':''}
      <div class="atajos12">${[['sombra:1-2','Sombra'],['combo:1-2','Saco'],['sentadilla','Sentadilla'],['saltar_cuerda','Cuerda'],['dominadas_pronadas','Barra'],['remo_inclinado_bilateral','Remo']].map(([id,t])=>`<button data-act="kpose" data-id="${id}" aria-pressed="${exercise===id}">${t}</button>`).join('')}</div>
      ${Movimiento.selector(exercise)}
      ${resalta?'<div class="ley12"><span>Principal</span><span>Apoyo</span></div>':''}</div>`
  }

  function update(){const el=document.querySelector('#modal .visor')||document.querySelector('.visor');if(el)el.outerHTML=visor();montar()}
  return {paso,luz,refrescar:update,reactivar:()=>despertar?.(),escenario,montar,visor,color,tonos,pose(id){if(!Fig.spec(id))return;exercise=id;angle=Fig.spec(id).v==="frente"?-.2:1.2;elapsed=0;still=false;update()},cam(i){if(i<3)angle=[0,Math.PI/2,Math.PI][i];else if(i===3)speed=speed===1?.5:1;else still=!still;update()}};
})();
