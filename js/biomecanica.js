'use strict';
// Las posiciones se expresan en las mismas unidades que Fig.geo.
const Biomecanica=(()=>{
  const pi=Math.PI,lim=(x,a,b)=>Math.max(a,Math.min(b,x));
  const fijos={sentadilla:[80,78],bisagra:[80,78],impulso:[80,78],flexion_pared:[65,65],
    remo_inclinado_bilateral:[69,63],press_unilateral:[80,76]};
  function apoyos(k,p){
    if(!k)return p;
    if(rectos(k))return {...p,c:[p.c[0],Math.max(62,p.c[1])]};
    if(k==='dominadas_pronadas'){
      // La cabeza se mantiene detrás de la barra y los dos agarres comparten eje.
      const z=lim((64-p.c[1])/22,0,1),retroceso=2+3*z;
      return {...p,c:[p.c[0]-retroceso,p.c[1]-2*z],mn:[84,9.5],mf:[84,9.5],
        pn:[p.pn[0]-retroceso,p.pn[1]-2*z],pf:[p.pf[0]-retroceso,p.pf[1]-2*z]}
    }
    if(k==='talones'){
      // El metatarso queda fijo. El tobillo traza un arco de radio constante.
      const u=lim((60-p.c[1])/7,0,1),a=u*.83,subida=6*Math.sin(a),avance=6*(1-Math.cos(a));
      const pie=x=>[x+avance,99-subida];
      return {...p,c:[78+avance,60-subida],pn:pie(80),pf:pie(76),
        mn:[80+avance,61-subida],mf:[76+avance,61-subida]}
    }
    if(k==='saltar_cuerda'){
      const u=lim((60-p.c[1])/4,0,1),y=99-4*u;
      return {...p,pn:[79,y],pf:[77,y],mn:[87,y-44+2*u],mf:[85,y-44+2*u]}
    }
    if(!Object.hasOwn(fijos,k))return p;
    const [a,b]=fijos[k],c=[p.c[0],Math.max(p.c[1],99-Math.sqrt(39.37**2-Math.max(Math.abs(a-p.c[0]),Math.abs(b-p.c[0]))**2))];
    return {...p,c,pn:[a,99],pf:[b,99]}
  }
  function punta(k,id,an){
    if(k==='talones')return [id==='N'?86:82,99];
    return Object.hasOwn(fijos,k)||k==='saltar_cuerda'||rectos(k)?[an[0]+6,an[1]]:null
  }
  const rectos=k=>/^(combo|sombra):[12](-[12])*$/.test(k);
  // Dos segmentos de longitud fija en el plano definido por la dirección de flexión.
  function brazo(inicio,fin,polo){
    const delta=fin.map((x,i)=>x-inicio[i]),l=Math.hypot(...delta)||1;
    const u=delta.map(x=>x/l),d=lim(l,1.2,56.85),a=(29**2-28**2+d*d)/(2*d);
    const dot=polo.reduce((s,x,i)=>s+x*u[i],0),v=polo.map((x,i)=>x-u[i]*dot);
    const radio=Math.sqrt(Math.max(0,29**2-a*a))/(Math.hypot(...v)||1);
    return {el:inicio.map((x,i)=>x+a*u[i]+v[i]*radio),hand:inicio.map((x,i)=>x+d*u[i])}
  }
  function guantes(clave,pose,limbs,xyz,chest){
    if(!rectos(clave))return null;
    const u=lim(pose.fo||0,0,1),lado=pose.g==='n'?1:-1;
    const yaw=lado*u*.58;
    for(const sign of [-1,1]){
      const l=limbs[sign],t=sign===lado?u:0;
      const sh=[sign*17*Math.cos(yaw),chest[1]-1.5*t,chest[2]+sign*17*Math.sin(yaw)];
      const mano=xyz([pose[sign>0?'mn':'mf'][0],pose[sign>0?'mn':'mf'][1]],sign*(14-7*t));
      mano[2]=Math.min(mano[2],xyz([98,0])[2]);
      Object.assign(l,{sh},brazo(sh,mano,[sign*.26,1,-.33]));
    }
    // El saco permanece quieto en guardia y cede ligeramente al contacto.
    const z=xyz([108,0])[2],punta=Math.max(limbs[1].hand[2],limbs[-1].hand[2]);
    return {z,desplazamiento:lim(punta+22-z,0,3)}
  }
  function cuerda(limbs,t,ground){
    const fase=2*pi*t/.48;
    for(const sign of [-1,1]){
      const l=limbs[sign],p=[sign*27,l.sh[1]+44-2*Math.cos(fase),l.sh[2]+16+2*Math.sin(fase)];
      Object.assign(l,brazo(l.sh,p,[sign*.15,1,-1]))
    }
    const a=limbs[-1].hand,b=limbs[1].hand;
    const r=ground-1-(a[1]+b[1])/2;
    return u=>{
      if(u<=0)return a;if(u>=1)return b;
      const q=Math.sin(pi*u),arco=q*(r+4*(1+Math.cos(fase)));
      return [a[0]+(b[0]-a[0])*u-13*Math.sin(2*pi*u),
        a[1]+(b[1]-a[1])*u-arco*Math.cos(fase),
        a[2]+(b[2]-a[2])*u+arco*Math.sin(fase)-11*q]
    }
  }
  return {apoyos,punta,guantes,cuerda,rectos,brazo}
})();
