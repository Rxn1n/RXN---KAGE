'use strict';
const DojoV3=(()=>{
  function preparar(){
    const eq=Entrenador.equipo();
    UI.lluvia=!eq.saco;
    UI.cardioOpts.saco=!!eq.saco;UI.cardioOpts.mancuernas=!!eq.pesas;UI.cardioGen=null;
    if(S.kage.reloj&&S.kage.reloj.sesion&&S.kage.reloj.sesion!==S.activa?.id)delete S.kage.reloj;
    if(S.kage.crono?.id!==S.activa?.id)delete S.kage.crono;
  }
  const hecho=ACT['tm-hecho'];
  ACT['tm-hecho']=()=>{if(Timer.sq)Timer.sq.confirmada=true;hecho()};
  const pose=Shinobi.pose;
  Shinobi.pose=k=>{if(Fig.spec(k))Evolucion.visitar(k);pose(k)};
  document.addEventListener('click',e=>{
    const fig=e.target.closest('svg.fig[data-fig]');
    if(!fig||fig.closest('button,label,#modal,#timer,[data-act]'))return;
    Movimiento.abrir(fig.dataset.fig)
  });
  const volver=ACT['tm-salir'];ACT['tm-salir']=()=>{const victoria=Timer.sq?.fin&&Timer.cfg?.premio;volver();if(victoria)Evolucion.victoria({xp:{total:victoria}})};
  return {preparar,aspecto:Evolucion.aspecto}
})();
