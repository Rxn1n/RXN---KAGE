'use strict';
/* =========================================================
   10. SESIÓN: crear, avanzar, cerrar
   ========================================================= */
const sacoVacio = () => ({ bloqueId: null, nombre: '', estilo: null, combosLista: [], modo: 'saco', asaltosPlan: 0, asaltoS: 0, descansoS: 0, asaltosHechos: 0, terminado: true, rpe: null, combos: [], llamados: {}, desahogoS: 0, animoAntes: null, animoDespues: null, notas: '' });
function crearSesion(diaId, lluvia, extraId) {
  const { semana, ciclo } = semanaCiclo(), extra = extraId ? (P().rutinas_extra || []).find(x => x.id === extraId) : null;
  const dia = extra ? null : diaPorId(diaId), desc = !extra && esDescarga(semana), id = uid('ses');
  const fuente = extra ? extra.fuerza : ejerciciosDelDia(dia);
  const fuerza = fuente.map(e0 => {
    const e = resolverEj(e0, lluvia), n = desc ? reducir(e.series) : e.series, kg = usaKg(e.carga) ? ultimoKg(e.id) : null;
    return {
      ejId: e.id, baseId: e0.baseId || e0.id, nombre: e.nombre, bloque: e.bloque || null, medida: e.medida, rango: e.rango, porLado: !!e.por_lado,
      descanso: e.descanso_s, tempo: e.tempo || null, carga: e.carga || 'peso_corporal', notas: e.notas || '', habilidad: !!e.habilidad,
      sustituyeA: e.sustituyeA || null, variante: e.variante_siguiente || null, fig: e.fig || e0.fig || null, esVariante: !!e0.esVariante,
      series: Array.from({ length: n }, (_, i) => ({ n: i + 1, valor: null, kg, rir: null, hecha: false }))
    };
  });
  if (extra) {
    return {
      id, tipo: 'extra', extraId: extra.id, fecha: isoLocal(), diaId: 'extra:' + extra.id, nombreDia: extra.emoji + ' ' + extra.nombre, mision: 'E', semana, ciclo, descarga: false, lluvia,
      inicio: Date.now(), fin: null, paso: 'cal', cal: [{ id: 'movilidad_brazos', nombre: 'Movilidad de muñecas, codos y hombros', det: '3 min', hecho: false }],
      fuerza, emom: null, saco: sacoVacio(), abs: null, peso: null, notas: ''
    };
  }
  const cal = P().calentamiento.items.map(it => {
    let r = it;
    if (lluvia && it.requiere_barra && P().sustitutos_lluvia[it.sustituto_lluvia]) { const s = P().sustitutos_lluvia[it.sustituto_lluvia]; r = { id: it.sustituto_lluvia, nombre: s.nombre, series: s.series, medida: s.medida, objetivo: s.rango[1] }; }
    const det = r.series ? r.series + ' × ' + (r.objetivo ?? '') + (r.medida === 's' ? ' s' : '') : (r.medida === 's' && r.objetivo ? fmt(r.objetivo) : '');
    return { id: r.id, nombre: r.nombre, det: r.medida === 'libre' ? '' : det, hecho: false };
  });
  const em = emomDe(dia, lluvia), b = P().saco.bloques[dia.saco_ref] || { asaltos: 3, asalto_s: 180, descanso_s: 60 }, abBase = P().abdomen.rutinas[dia.abdomen_ref];
  const estilo = estiloSesion(S.sesiones.filter(x => x.tipo !== 'extra').length);
  let abs = null;
  if (abBase) {
    const gen = S.ajustes.variar.frecuencia !== 'nunca' && dia.id !== 'sabado' && (P().abdomen.pool || []).length;
    const rut = gen ? generarAbs(id, abBase.rondas) : clone(abBase);
    abs = { rutinaId: dia.abdomen_ref, rutina: rut, nombre: rut.nombre, rondasPlan: desc ? reducir(rut.rondas) : rut.rondas, rondasHechas: 0, giro: 0 };
  }
  return {
    id, fecha: isoLocal(), diaId, nombreDia: dia.nombre, mision: dia.mision, semana, ciclo, descarga: desc, lluvia,
    inicio: Date.now(), fin: null, paso: 'cal', cal, fuerza,
    emom: em ? { id: em.id, nombre: em.nombre, hecho: false, minutos: 0 } : null,
    saco: { bloqueId: dia.saco_ref, nombre: b.nombre, estilo, combosLista: estilo === 'bloque' ? (b.combos || []).slice() : generarCombos(estilo, id), giro: 0, modo: lluvia ? 'sombra' : 'saco', asaltosPlan: desc ? reducir(b.asaltos) : b.asaltos, asaltoS: b.asalto_s, descansoS: b.descanso_s, asaltosHechos: 0, terminado: false, rpe: null, combos: [], llamados: {}, desahogoS: 0, animoAntes: null, animoDespues: null, notas: '' },
    abs, peso: null, notas: ''
  };
}

const PASOS = [['cal', 'Calentamiento'], ['fuerza', 'Fuerza'], ['saco', 'Boxeo'], ['cuerda', 'Cuerda'], ['abs', 'Abdominales'], ['resumen', 'Resumen']];
function pasoHecho(s, p) {
  if (p === 'cal') return s.cal.every(x => x.hecho);
  if (p === 'fuerza') return s.fuerza.every(e => e.series.every(x => x.hecha));
  if (p === 'saco') return s.saco.terminado; if(p==='cuerda')return Cierre.realizado(s);
  if (p === 'abs') return !!s.abs && s.abs.rondasHechas >= s.abs.rondasPlan;
  return false;
}
function siguienteSerie(s) {
  for (const e of s.fuerza) for (const x of e.series) if (!x.hecha) return e.nombre + ' · serie ' + x.n;
  return 'Fuerza completada → boxeo';
}
function statsSesion(s) {
  let hechas = 0, total = 0, reps = 0, seg = 0;
  for (const e of s.fuerza) for (const x of e.series) { total++; if (x.hecha) { hechas++; if (e.medida === 's') seg += x.valor || 0; else reps += x.valor || 0; } }
  const sacoMin = (s.saco.asaltosHechos * s.saco.asaltoS + (s.saco.desahogoS || 0)) / 60;
  return { hechas, total, reps, seg, sacoMin, dur: (s.fin || Date.now()) - s.inicio };
}
/* ---------- Calorías (estimación) ----------
   kcal = MET × peso (kg) × horas, calculado bloque por bloque.
   MET del Compendio de Actividades Físicas 2024 (Herrmann, Ainsworth et al.):
   calistenia intensa 7,5 · moderada 3,8 · ligera (planchas, abdominales) 2,8 ·
   entrenamiento con pesas, varios ejercicios 3,5 · circuito intenso 8,0 ·
   saco: general 5,8 · 60 golpes/min 7,0 · 120 golpes/min 8,5 · de pie en reposo 1,3. */
const MET = { calistenia: 7.5, moderada: 3.8, ligera: 2.8, pesas: 3.5, circuito: 8.0, sacoSuave: 5.8, sacoMedio: 7.0, sacoFuerte: 8.5, reposo: 1.3 };
function pesoPara(s) {
  if (s && s.peso) return s.peso;
  if (S.pesos.length) return S.pesos[S.pesos.length - 1].kg;
  return S.ajustes.pesoBase || null;
}
function segPorRep(e) {
  const t = String(e.tempo || '').split('-').map(Number).filter(n => !isNaN(n));
  if (t.length >= 2) return Math.max(2, t.reduce((a, b) => a + b, 0));
  return e.habilidad ? 2 : 3;
}
function calorias(s, kgForzado) {
  const kg = kgForzado || pesoPara(s); if (!kg) return null;
  const k = (met, seg) => met * kg * (seg / 3600);
  const P_ = { cal: 0, fuerza: 0, emom: 0, saco: 0, abs: 0 };
  // calentamiento: 10 min de calistenia ligera, proporcional a lo marcado
  const nc = s.cal.length ? s.cal.filter(c => c.hecho).length / s.cal.length : 0;
  P_.cal = k(MET.ligera, (s.tipo==='extra'?180:600) * nc);
  // fuerza: tiempo real de trabajo de cada serie + descansos
  let nSeries = 0;
  for (const e of s.fuerza) for (const x of e.series) {
    if (!x.hecha || x.valor == null) continue; nSeries++;
    const lados = e.porLado ? 2 : 1;
    const seg = e.medida === 's' ? x.valor * lados : x.valor * segPorRep(e) * lados;
    const met = e.carga === 'mancuerna' ? MET.pesas : e.medida === 's' ? MET.moderada : MET.calistenia;
    P_.fuerza += k(met, seg) + k(MET.reposo, e.descanso || 60);
  }
  if (nSeries) { const ult = s.fuerza.filter(e => e.series.some(x => x.hecha)).pop(); P_.fuerza -= k(MET.reposo, (ult && ult.descanso) || 60); }
  // EMOM: circuito intenso
  if (s.emom && s.emom.minutos) P_.emom = k(MET.circuito, s.emom.minutos * 60);
  // saco: intensidad según el RPE que anotaste
  const sc = s.saco;
  if (sc) {
    const met = sc.rpe >= 8 ? MET.sacoFuerte : sc.rpe >= 6 ? MET.sacoMedio : MET.sacoSuave;
    P_.saco = k(met, sc.asaltosHechos * sc.asaltoS) + k(MET.reposo, Math.max(0, sc.asaltosHechos - 1) * sc.descansoS);
    if (sc.desahogoS) P_.saco += k(MET.sacoFuerte, sc.desahogoS) + k(MET.reposo, S.ajustes.desahogo.respiracion || 0);
  }
  // abdomen
  const ab = s.abs, r = rutinaAbs(s);
  if (r && ab.rondasHechas) {
    let porRonda = 0;
    for (const e of r.ejercicios) { const lados = e.por_lado ? 2 : 1; porRonda += e.medida === 's' ? k(MET.ligera, e.objetivo * lados) : k(MET.moderada, e.objetivo * 3 * lados); }
    P_.abs = ab.rondasHechas * (porRonda + k(MET.reposo, 20 * Math.max(0, r.ejercicios.length - 1))) + k(MET.reposo, 60 * Math.max(0, ab.rondasHechas - 1));
  }
  for (const key in P_) P_[key] = Math.round(P_[key]);
  return { total: Object.values(P_).reduce((a, b) => a + b, 0), partes: P_, kg };
}
const kcalDe = s => s.kcal || calorias(s);
const kcalExtra = x => x.kcal ?? (pesoPara() ? Math.round(MET.sacoFuerte * pesoPara() * x.segundos / 3600) : 0);
const fmtNum = n => Math.round(n).toLocaleString('es-EC');
function desgloseKcal(c) {
  const N = { cal: 'Calentamiento', fuerza: 'Fuerza', emom: 'EMOM', saco: 'Saco', abs: 'Abdomen' };
  return Object.entries(c.partes).filter(([, v]) => v > 0).map(([k, v]) => N[k] + ' ' + v).join(' · ');
}
const COMO_KCAL = 'Estimación con valores MET del Compendio de Actividades Físicas 2024 y tu peso: trabajo real de cada serie, descansos, asaltos según tu RPE, desahogo, abdomen y calentamiento. Puede variar ±20–30 % según tu intensidad real.';


/* =========================================================
   CARDIO: rutinas para quemar extra (sin salir a correr)
   kcal = MET × peso × horas, segmento por segmento
   (MET del Compendio de Actividades Físicas 2024).
   ========================================================= */
const CMET = k => ((P().cardio || {}).met || {})[k] || MET[k] || MET.calistenia;
const IMPACTO = { alto: 'Alto impacto · saltos', medio: 'Impacto medio', bajo: 'Bajo impacto · sin saltos' };
