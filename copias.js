'use strict';
/* =========================================================
   12. COPIAS DE SEGURIDAD
   ========================================================= */
async function compartirArchivo(nombre, contenido, tipo) {
  const blob = new Blob([contenido], { type: tipo });
  try {
    const file = new File([blob], nombre, { type: tipo });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: nombre }); return true; }
  } catch (e) { if (e && e.name === 'AbortError') return false; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); return true;
}
async function exportar() {
  const datos = JSON.stringify({ app: 'rxn-kage', version: APP_VERSION, exportado: new Date().toISOString(), datos: Kage.copia() }, null, 1);
  if (await compartirArchivo('rxn-kage-copia-' + isoLocal() + '.json', datos, 'application/json')) { S.ajustes.ultimaCopia = new Date().toISOString(); guardar(); render(); toast('💾 Copia exportada'); }
}
function exportarCSV() {
  const q = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  const filas = [['fecha', 'mision', 'dia', 'semana_ciclo', 'lluvia', 'kcal_sesion', 'ejercicio', 'serie', 'valor', 'medida', 'kg', 'rir', 'hecha'].join(',')];
  for (const s of S.sesiones) for (const e of s.fuerza) for (const x of e.series) filas.push([s.fecha, s.mision, q(s.nombreDia), s.semana, s.lluvia ? 1 : 0, (kcalDe(s) || {}).total ?? '', q(e.nombre), x.n, x.valor ?? '', e.medida, x.kg ?? '', x.rir ?? '', x.hecha ? 1 : 0].join(','));
  compartirArchivo('rxn-kage-series-' + isoLocal() + '.csv', '﻿' + filas.join('\n'), 'text/csv');
}
function importar(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = Kage.leerCopia(r.result);
      confirmar('¿Reemplazar los datos locales por '+d.sesiones.length+' misiones y '+d.extras.length+' actividades? Conserva antes una copia de tus datos.',()=>Kage.restaurar(d),{ok:'Reemplazar',peligro:true});


    } catch (e) { toast('Ese archivo no es una copia válida de RXN KAGE'); }
  };
  r.readAsText(file);
}

