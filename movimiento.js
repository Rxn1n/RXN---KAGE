'use strict';
// Cinemática compartida con las fichas 2D. El plano de cada extremidad se
// separa en profundidad y el tronco conserva su propio sistema de referencia.
const Movimiento=(()=>{
  const plus=(a,b)=>a.map((x,i)=>x+b[i]),mul=(a,k)=>a.map(x=>x*k);
  function rig(key,seconds){
    const sp=Fig.spec(key);if(!sp)return null;
    const pose=Fig.poseEn(sp,seconds*1000),g=Fig.geo(pose,sp),[a,b,w,h]=Fig.caja(sp).split(' ').map(Number);
    const center=a+w/2,fr=g.fr, scale=2;
    const xyz=([x,y],offset=0,z=0)=>fr?[(x-center)*scale,(y-b)*scale,z]:[offset,(y-b)*scale,(x-center)*scale];
    const hip=xyz(g.hip),chest=xyz(g.sh),head=xyz(g.hd);
    const up=fr?[g.u[0],g.u[1],0]:[0,g.u[1],g.u[0]];
    const right=fr?[-up[1],up[0],0]:[g.dirF,0,0],forward=fr?[0,0,1]:[0,g.f[1],g.f[0]];
    const local=o=>(x,y,z)=>plus(o,plus(mul(right,x),plus(mul(up,-y),mul(forward,z))));
    const limbs={};
    for(const [sign,id] of [[1,'N'],[-1,'F']]){
      const q=sign*g.dirF;
      const pt=(n,d,z=0)=>xyz(g[n+id],q*d,z);
      limbs[sign]={root:pt('hp',9),knee:pt('kn',10,3),foot:pt('an',11),toe:pt('toe',11,9),
        sh:pt('sh',17),el:pt('el',19,-2),hand:pt('ha',18,2),db:sp.db?.includes(id.toLowerCase())};
    }
    if(key==='dominadas_pronadas')for(const sign of [-1,1]){
      const l=limbs[sign],dest=xyz([84,9.5],sign*20);
      Object.assign(l,Biomecanica.brazo(l.sh,dest,[sign*.35,1,-.55]))
    }
    const bag=Biomecanica.guantes(key,pose,limbs,xyz,chest);
    const rope=key==='saltar_cuerda'?Biomecanica.cuerda(limbs,seconds,xyz([80,101])[1]):null;
    const muscles=Fig.musculos(key,sp),marks={};
    for(const k of muscles.s)marks[k]=1;for(const k of muscles.p)marks[k]=2;
    return {hip,chest,head,limbs,bag,rope,H:local(head),C:local(chest),height:h*scale,width:w*scale,ground:xyz([80,101])[1],props:sp.p||{},xyz,marks};
  }
  const name=k=>({
    flexion_pared:'Flexión en pared',impulso:'Subida rápida',paso_lateral:'Pasos laterales',bisagra:'Bisagra de cadera',silla:'Sentadilla isométrica',talones:'Elevación de talones',plank_rkc:'Plancha RKC',ytw_pie:'Y-T-W de pie',dead_bug:'Dead bug',bird_dog:'Bird dog',flexiones_pike:'Flexiones pike',
    colgado_activo:'Colgado activo',lsit_suelo:'L-sit en el suelo',balanceo_munecas:'Balanceo de muñecas',curl_muneca:'Curl de muñeca',encogimientos_escap:'Retracciones escapulares',plancha_punos:'Plancha sobre puños', 'combo:1-2':'Saco · Jab y cross','sombra:1-2':'Sombra · Jab y cross'
  }[k]||k.replaceAll('_',' ').replace(/^./,s=>s.toUpperCase()));
  function selector(key){
    const keys=[...new Set([...Object.keys(Fig.LIB),'combo:1-2','sombra:1-2',key])].sort((a,b)=>name(a).localeCompare(name(b),'es'));
    const {p,s}=Fig.musculos(key,Fig.spec(key));
    return `<select class="inp" aria-label="Movimiento del modelo" data-movimiento>${keys.map(k=>`<option value="${esc(k)}" ${k===key?'selected':''}>${esc(name(k))}</option>`).join('')}</select>
    <div class="guia-muscular"><b>${p.map(k=>Fig.NOMBRES[k]).filter(Boolean).join(' · ')||'Demostración'}</b>${s.length?' <span>Apoyo · '+s.map(k=>Fig.NOMBRES[k]).filter(Boolean).join(' · ')+'</span>':''}</div>`
  }
  function abrir(id){
    if(!Fig.spec(id))return;
    modal(`<button class="btn ghost sm" data-act="cerrar-modal">Cerrar</button>${Shinobi.visor()}`);
    Shinobi.pose(id)
  }
  document.addEventListener('change',e=>{if(e.target.hasAttribute('data-movimiento'))Shinobi.pose(e.target.value)});
  return {rig,selector,abrir,name}
})();
