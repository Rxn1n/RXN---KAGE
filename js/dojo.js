'use strict';

/* =========================================================
   DOJO: aprender a pelear y a defenderte (saco o sombra)
   + rutinas de combate para los días sin fuerza.
   Códigos extra: B bloqueo · PA parada · CH chequeo de patada ·
   VA valla (manos abiertas) · PL golpe de palma · SA salida
   ========================================================= */
const DOJO_MODULOS = [
  ['base', '1 · Fundamentos'], ['def', '2 · Defensa'], ['contra', '3 · Contraataque'], ['mt', '4 · Muay Thai'], ['dp', '5 · Defensa personal']
];
const DOJO = [
  { id: 'guardia', mod: 'base', emoji: '🧍', nombre: 'Guardia y postura', obj: 'Una base estable desde la que puedes golpear y defenderte.',
    puntos: ['Pies a la anchura de los hombros, el izquierdo adelante y el talón trasero un poco levantado.', 'Rodillas flexionadas y el peso repartido entre las dos piernas.', 'Mano izquierda a la altura de los ojos; la derecha pegada a la mejilla.', 'Codos cerca del cuerpo para cubrir las costillas.', 'Barbilla abajo: mira por encima de los guantes.'],
    errores: ['Pies en línea: pierdes el equilibrio al golpear.', 'Bajar la mano que no golpea.', 'Piernas rígidas y talones clavados.'],
    drill: { rondas: 3, trabajo_s: 90, descanso_s: 30, combos: ['B', '1', '1-1', 'B', '1-2', 'P'], cues: ['Barbilla abajo', 'Codos pegados', 'Mano derecha en la mejilla', 'Rodillas flexionadas', 'Respira'] } },
  { id: 'pies', mod: 'base', emoji: '👣', nombre: 'Desplazamientos', obj: 'Moverte sin perder la guardia ni el equilibrio.',
    puntos: ['Paso y arrastre: se mueve primero el pie del lado hacia donde vas y el otro lo sigue.', 'Nunca cruces los pies.', 'Pasos cortos: siempre listo para golpear o salir.', 'Pivote: gira sobre la punta del pie adelantado para cambiar de ángulo.', 'Entra con el jab y sal con un paso atrás.'],
    errores: ['Saltar en lugar de deslizar.', 'Cruzar los pies al ir de lado.', 'Pasos tan largos que te desarman la guardia.'],
    drill: { mov: [['Adelante y atrás en guardia, paso y arrastre', 45], ['De lado a lado sin cruzar los pies', 45]], rondas: 3, trabajo_s: 90, descanso_s: 30, combos: ['1', '1-SA', 'P', '1-2-SA', 'P-1', '1-1-P'], cues: ['Paso y arrastre', 'No cruces los pies', 'Pivota', 'Pasos cortos', 'Golpea y sal'] } },
  { id: 'rectos', mod: 'base', emoji: '🎯', nombre: 'Jab y cross', obj: 'Los golpes más rápidos y seguros: abren todo lo demás.',
    puntos: ['Jab: extiende el brazo girando el puño y vuelve por el mismo camino.', 'El hombro del jab sube para proteger la barbilla.', 'Cross: gira la cadera y el pie trasero; el peso pasa adelante.', 'Exhala con fuerza en cada golpe.', 'La mano que no golpea se queda en la cara.'],
    errores: ['Bajar la mano contraria al golpear.', 'Abrir el codo hacia fuera.', 'Quedarte con el brazo estirado.'],
    drill: { rondas: 3, trabajo_s: 120, descanso_s: 45, combos: ['1', '2', '1-2', '1-1-2', '1-2-1', '2b-2', '1-2-1-2'], cues: ['Gira el puño', 'Vuelve a la guardia', 'Gira la cadera en el cross', 'Exhala', 'Barbilla abajo'] } },
  { id: 'curvos', mod: 'base', emoji: '🪝', nombre: 'Ganchos y uppercuts', obj: 'Golpes de corta distancia que entran por los lados y por debajo.',
    puntos: ['Gancho: codo a unos 90°, gira la cadera y el pie del mismo lado.', 'Golpea con los nudillos, no con la muñeca doblada.', 'Uppercut: baja un poco con las piernas y sube con la cadera.', 'Al cuerpo: dobla las rodillas, no la cintura.', 'Después de cada golpe, vuelve a tu guardia.'],
    errores: ['Abrir el gancho como un swing.', 'Tirar el brazo atrás antes del uppercut (se ve venir).', 'Inclinarte hacia delante para golpear al cuerpo.'],
    drill: { rondas: 3, trabajo_s: 120, descanso_s: 45, combos: ['3', '1-3', '2-3', '5-2', '1-2-3', '3b-3', '6-3-2'], cues: ['Codo a 90 grados', 'Gira el pie', 'Sube con las piernas', 'Dobla las rodillas, no la cintura'] } },
  { id: 'bloqueos', mod: 'def', emoji: '🛡️', nombre: 'Bloqueos y paradas', obj: 'Detener o desviar golpes sin perder la posición.',
    puntos: ['Cubrirte: guantes en las sienes y codos juntos; absorbe con los antebrazos.', 'Parada: con la mano derecha desvía el jab hacia abajo con un movimiento corto.', 'Contra ganchos: levanta el codo pegado a la cabeza.', 'No cierres los ojos.', 'Bloquea y responde enseguida.'],
    errores: ['Movimientos amplios que abren huecos.', 'Cerrar los ojos o girar la cara.', 'Quedarte solo cubriéndote sin responder.'],
    drill: { rondas: 3, trabajo_s: 90, descanso_s: 30, combos: ['B', 'PA-1', 'B-2', 'PA-2', 'B-3-2', 'PA-1-2'], cues: ['Ojos abiertos', 'Movimientos cortos', 'Bloquea y responde', 'Codos al cuerpo'], nota: 'Imagina el golpe que llega. Para practicar bloqueos de verdad, hace falta un compañero que lance despacio.' } },
  { id: 'esquivas', mod: 'def', emoji: '🌀', nombre: 'Esquivas y rodadas', obj: 'Que el golpe no te toque y quedar listo para contraatacar.',
    puntos: ['Esquiva: gira el torso y saca la cabeza de la línea del golpe unos centímetros.', 'Rodada: dobla las rodillas y pasa por debajo del gancho dibujando una U.', 'Manos arriba durante todo el movimiento.', 'Mira al frente, no al suelo.', 'Sal de la esquiva con un golpe.'],
    errores: ['Esquivar demasiado lejos (pierdes la posición).', 'Bajar las manos al moverte.', 'Agacharte doblando la espalda.'],
    drill: { rondas: 3, trabajo_s: 120, descanso_s: 45, combos: ['S', 'R', 'S-2', 'R-3', '1-2-S', '1-2-R-2', 'S-S-2-3'], cues: ['Mueve la cabeza', 'Dobla las rodillas', 'Manos arriba', 'Esquiva y castiga'] } },
  { id: 'angulos', mod: 'def', emoji: '📐', nombre: 'Salidas en ángulo', obj: 'No quedarte en la línea de ataque después de combinar.',
    puntos: ['Después de combinar, sal en ángulo, no en línea recta hacia atrás.', 'Pivota sobre el pie adelantado para quedar al costado.', 'El paso lateral hacia tu izquierda te aleja de la mano fuerte del rival.', 'Golpea, sal y vuelve a entrar.'],
    errores: ['Retroceder siempre en línea recta.', 'Quedarte quieto admirando el golpe.'],
    drill: { rondas: 3, trabajo_s: 120, descanso_s: 45, combos: ['1-2-P', '1-2-SA', '3-P', '1-P-1', '2-3-P', '1-2-3-SA'], cues: ['Golpea y sal', 'Cambia de ángulo', 'Pivota', 'No te quedes en línea'] } },
  { id: 'def_patadas', mod: 'def', emoji: '🦵', nombre: 'Defensa contra patadas', obj: 'Recibir la patada con la espinilla o frenarla antes de que llegue.',
    puntos: ['Chequeo: levanta la rodilla adelantada y gira la espinilla hacia fuera.', 'Contra la patada alta: brazo pegado a la cabeza.', 'Teep para frenar al que entra.', 'Vuelve rápido a la guardia y contraataca.'],
    errores: ['Levantar la pierna sin girarla (recibes en la rodilla).', 'Inclinarte hacia atrás y perder la base.'],
    drill: { rondas: 3, trabajo_s: 90, descanso_s: 30, combos: ['CH', 'CH-2', 'TE', 'CH-1-2', 'B-PD', 'TE-1-2'], cues: ['Gira la espinilla', 'Guardia alta', 'Chequea y responde', 'Vuelve a tu base'], nota: 'Los chequeos se practican en sombra o lento. Patea el saco solo si está bien anclado.' } },
  { id: 'contras', mod: 'contra', emoji: '⚡', nombre: 'Defender y responder', obj: 'Convertir cada defensa en un ataque.',
    puntos: ['La mejor contra sale mientras el rival recoge su golpe.', 'La esquiva carga la cadera: el golpe sale de ese mismo movimiento.', 'Combinaciones cortas de 2 o 3 golpes.', 'Contraataca y sal: no te quedes en el sitio.'],
    errores: ['Esperar demasiado para responder.', 'Responder con combinaciones largas y quedarte expuesto.'],
    drill: { rondas: 4, trabajo_s: 120, descanso_s: 45, combos: ['S-2', 'PA-2', 'R-3-2', 'B-3-2', 'S-2-3', 'PA-1-2-3'], cues: ['Respuesta inmediata', 'Paciencia', 'Lee el golpe', 'Contra y sal'] } },
  { id: 'distancia', mod: 'contra', emoji: '📏', nombre: 'Control de la distancia', obj: 'Mantener al rival donde a ti te conviene.',
    puntos: ['El jab mide la distancia y frena al que entra.', 'El teep empuja y aleja.', 'Cuando estás fuera de su alcance, no estás en peligro.', 'Entra con combinación y vuelve a salir.'],
    errores: ['Quedarte a media distancia sin golpear.', 'Entrar sin tapar el camino con el jab.'],
    drill: { rondas: 3, trabajo_s: 120, descanso_s: 45, combos: ['1', '1-1', 'TE', '1-TE', '1-2-SA', 'TE-1-2'], cues: ['Usa el jab', 'Mantén la distancia', 'Teep para controlar', 'Entra y sal'] } },
  { id: 'patada', mod: 'mt', emoji: '🦶', nombre: 'Patada circular', obj: 'La patada básica del Muay Thai, potente y segura.',
    puntos: ['Pivota sobre la punta del pie de apoyo: el talón apunta al objetivo.', 'Gira la cadera y golpea con la espinilla, no con el pie.', 'El brazo del mismo lado baja de contrapeso; el otro protege la cara.', 'Vuelve a la guardia por el mismo camino.'],
    errores: ['Patear con el empeine (te lesionas).', 'No girar el pie de apoyo.', 'Bajar las dos manos.'],
    drill: { rondas: 3, trabajo_s: 120, descanso_s: 45, combos: ['PD', '1-PD', '1-2-PD', 'LD', '2-LD', '3-2-PD'], cues: ['Gira la cadera', 'Patea con la espinilla', 'Guardia alta al patear', 'Vuelve a tu guardia'], nota: 'Empieza suave para acondicionar la espinilla. Patea el saco solo si está bien anclado.' } },
  { id: 'clinch', mod: 'mt', emoji: '🐘', nombre: 'Rodillas y codos', obj: 'Las armas de la distancia más corta.',
    puntos: ['Rodilla: empuja la cadera hacia delante con la punta del pie hacia abajo.', 'Si sujetas, tira de las manos hacia ti mientras sube la rodilla.', 'Codo: golpea con la punta en un arco corto y horizontal.', 'La mano libre siempre cubre la cara.'],
    errores: ['Levantar la rodilla sin empujar la cadera.', 'Abrir el codo como un gancho largo.'],
    drill: { rondas: 3, trabajo_s: 90, descanso_s: 30, combos: ['RD', 'RI', 'RD-RI', 'CD', 'CI-CD', '1-2-CD', 'RD-RD-RI'], cues: ['Cadera adelante', 'Rodillas al centro', 'Codo corto', 'Mano libre en la cara'] } },
  { id: 'valla', mod: 'dp', emoji: '✋', nombre: 'La valla y la distancia', obj: 'Evitar la pelea y, si no queda otra, estar preparado.',
    puntos: ['Lo primero siempre es evitar: aléjate, busca gente y pide ayuda.', 'Si alguien se acerca agresivo: manos abiertas arriba, a la altura del pecho. Parece calma, pero te protege.', 'Di en voz alta y firme: «¡Atrás!».', 'Mantén un brazo de distancia con los pies en guardia.', 'Si te ataca: golpe rápido y escapa. No te quedes a pelear.'],
    errores: ['Cerrar los puños y provocar más.', 'Dejar que se acerque a menos de un brazo.', 'Quedarte después de golpear.'],
    drill: { mov: [['Valla: manos abiertas, pies en guardia, mantén la distancia', 45]], rondas: 3, trabajo_s: 90, descanso_s: 30, combos: ['VA', 'VA-PL', 'VA-PL-SA', 'VA-1-2-SA', 'VA-SA'], cues: ['¡Atrás!', 'Distancia', 'Manos abiertas', 'Golpea y escapa'] } },
  { id: 'corta', mod: 'dp', emoji: '💥', nombre: 'Palma, codo y rodilla', obj: 'Golpes simples y eficaces a muy corta distancia.',
    puntos: ['Palma: mano abierta y dedos hacia atrás; golpea con la base de la mano.', 'Si está muy cerca, usa el codo.', 'Si te sujeta, rodilla al cuerpo.', 'Termina siempre buscando la salida.'],
    errores: ['Golpear con el puño cerrado sin vendas (te rompes la mano).', 'Quedarte a intercambiar golpes.'],
    drill: { rondas: 3, trabajo_s: 90, descanso_s: 30, combos: ['PL', 'PL-CD', 'PL-RD', 'VA-PL-CD-SA', 'PL-PL-RD-SA'], cues: ['Base de la mano', 'Corto y rápido', 'Rodilla si te sujeta', 'Busca la salida'] } },
  { id: 'escape', mod: 'dp', emoji: '🏃', nombre: 'Romper el contacto y escapar', obj: 'Crear espacio y salir corriendo hacia un lugar seguro.',
    puntos: ['Si te empujan: base ancha, rodillas flexionadas y centro bajo.', 'Si te agarran la muñeca: gira hacia el pulgar (el punto débil del agarre) y tira con fuerza.', 'Crea espacio con un empujón o una palma y corre hacia la gente o la luz.', 'Los agarres se practican con un compañero o en una clase con instructor.'],
    errores: ['Forcejear contra la fuerza del agarre.', 'Correr hacia un lugar aislado.'],
    drill: { mov: [['Base ante un empujón: baja la cadera y recupera la guardia', 40], ['Giro de muñeca hacia el pulgar, despacio, ambos lados', 40]], rondas: 3, trabajo_s: 60, descanso_s: 30, combos: ['SA', 'PL-SA', 'VA-PL-SA', 'B-PL-SA'], cues: ['Crea espacio', '¡Sal!', 'Base baja', 'Corre hacia la gente'], sprint: 3 } }
];
const DOJO_NOTA = 'La mejor defensa personal es evitar el conflicto y escapar. Esto entrena reflejos, golpes y desplazamientos en solitario; para agarres, derribos o situaciones con armas, busca una clase con instructor.';

// Rutinas de combate completas: en lugar de la misión de fuerza
const COMBATE = [
  { id: 'boxeo', emoji: '🥊', nombre: 'Boxeo completo', desc: 'Técnica, potencia y condición física, como una clase de boxeo.',
    bloques: [
      { mov: 'Movilidad de hombros, cuello y cadera', s: 120 }, { titulo: 'Sombra suave', rondas: 1, trabajo_s: 180, descanso_s: 30, combos: ['1', '1-2', '1-1-2', '3', '1-2-3'], suave: 1 },
      { titulo: 'Técnica', rondas: 3, trabajo_s: 180, descanso_s: 60, combos: ['1-2', '1-2-3', '1-1-2', '2-3-2', '1-2-S-2', '1-6-3-2', '3b-3'] },
      { titulo: 'Potencia', rondas: 3, trabajo_s: 120, descanso_s: 45, combos: ['2-3-2', '1-2-3-2', '3-2-3', '5-2-3', '1-2-5-2'], raf: { cada_s: 30, trabajo_s: 10, combo: '1-2-1-2', txt: 'Rectos a tope' } },
      { circuito: [['Sprawls', 30], ['Golpes rápidos al frente', 30], ['Escaladores', 30]], rondas: 2, descanso_s: 15 },
      { mov: 'Respiración y estiramiento', s: 120, calma: 1 }] },
  { id: 'muaythai', emoji: '🦵', nombre: 'Muay Thai', desc: 'Las 8 armas: puños, codos, rodillas y patadas.',
    bloques: [
      { mov: 'Movilidad de cadera y tobillos', s: 120 }, { titulo: 'Sombra con teep', rondas: 1, trabajo_s: 180, descanso_s: 30, combos: ['1', 'TE', '1-2', 'TE-1', 'CH'], suave: 1 },
      { titulo: 'Puños y patadas', rondas: 3, trabajo_s: 180, descanso_s: 60, combos: ['1-2-PD', '1-PD', '2-LD', 'TE-1-2', '3-2-PD', '1-2-3-LD'] },
      { titulo: 'Rodillas y codos', rondas: 2, trabajo_s: 120, descanso_s: 45, combos: ['RD', 'RD-RI', 'CD', '1-2-CD', 'CI-CD', '1-2-RD'], raf: { cada_s: 30, trabajo_s: 10, combo: 'RD-RI-RD-RI', txt: 'Rodillas rápidas' } },
      { titulo: 'Defensa y contra', rondas: 2, trabajo_s: 120, descanso_s: 45, combos: ['CH-2', 'CH-PD', 'B-PD', 'TE-1-2', 'CH-1-2'] },
      { mov: 'Estiramiento de cadera y piernas', s: 120, calma: 1 }], nota: 'Patea con la espinilla y empieza suave. Patadas y rodillas al saco solo si está bien anclado.' },
  { id: 'defensa', emoji: '🛡️', nombre: 'Defensa y contraataque', desc: 'Bloquea, esquiva, sal en ángulo y responde.',
    bloques: [
      { mov: 'Movilidad y desplazamientos sueltos', s: 120 }, { titulo: 'Esquivas en sombra', rondas: 1, trabajo_s: 120, descanso_s: 30, combos: ['S', 'R', 'S-S', 'R-R', 'B'], suave: 1 },
      { titulo: 'Bloquea y responde', rondas: 2, trabajo_s: 150, descanso_s: 45, combos: ['B-2', 'PA-2', 'B-3-2', 'PA-1-2', 'B-1-2-SA'] },
      { titulo: 'Esquiva y castiga', rondas: 2, trabajo_s: 150, descanso_s: 45, combos: ['S-2', 'R-3-2', 'S-2-3', '1-2-R-2', 'S-S-2-3'] },
      { titulo: 'Combina y sal', rondas: 2, trabajo_s: 150, descanso_s: 45, combos: ['1-2-P', '1-2-3-SA', '2-3-P', '1-P-1-2', 'S-2-P'] },
      { mov: 'Respiración y estiramiento', s: 120, calma: 1 }] },
  { id: 'sombra', emoji: '🌧️', nombre: 'Sombra total', desc: 'Sin saco ni barra: perfecta para días de lluvia.', sombra: 1,
    bloques: [
      { mov: 'Movilidad de hombros, cuello y cadera', s: 120 }, { titulo: 'Pies y jab', rondas: 2, trabajo_s: 120, descanso_s: 30, combos: ['1', '1-SA', 'P', '1-1-P', '1-2-SA'] },
      { titulo: 'Combinaciones', rondas: 3, trabajo_s: 180, descanso_s: 45, combos: ['1-2-3', '1-2-S-2', '3-2-3', '1-6-3-2', 'S-2-3', '1-2-PD'], raf: { cada_s: 45, trabajo_s: 15, combo: '1-2-1-2', txt: 'Ráfaga en sombra' } },
      { titulo: 'Defensa', rondas: 2, trabajo_s: 120, descanso_s: 30, combos: ['B-2', 'PA-2', 'R-3-2', 'CH-2', 'S-2-P'] },
      { circuito: [['Sprawls', 20], ['Sombra a tope', 40]], rondas: 3, descanso_s: 20 },
      { mov: 'Respiración y estiramiento', s: 120, calma: 1 }] },
  { id: 'calle', emoji: '🥷', nombre: 'Defensa personal', desc: 'Valla, golpes cortos, escapes y sprints. Corto e intenso.',
    bloques: [
      { mov: 'Movilidad general y saltos suaves', s: 120 }, { titulo: 'Valla y distancia', rondas: 2, trabajo_s: 90, descanso_s: 30, combos: ['VA', 'VA-PL', 'VA-SA', 'VA-1-2-SA'] },
      { titulo: 'Golpes cortos', rondas: 3, trabajo_s: 90, descanso_s: 30, combos: ['PL', 'PL-CD', 'PL-RD', 'PL-PL-RD-SA', 'VA-PL-CD-SA'], raf: { cada_s: 30, trabajo_s: 10, combo: 'PL-PL-PL', txt: 'Palmas rápidas' } },
      { titulo: 'Escapar', rondas: 2, trabajo_s: 90, descanso_s: 30, combos: ['SA', 'B-PL-SA', 'VA-PL-SA', 'PA-2-SA'] },
      { circuito: [['Sprint de escape en el sitio', 20], ['Sprawls', 20]], rondas: 3, descanso_s: 20 },
      { mov: 'Respiración: baja las pulsaciones', s: 90, calma: 1 }], nota: DOJO_NOTA }
];

const dojoHechas = id => S.extras.filter(x => x.tipo === 'dojo' && x.leccionId === id).length;
function dojoSiguiente() { return DOJO.find(l => !dojoHechas(l.id)) || null; }
const modoDojo = () => (UI.dojoModo || (UI.lluvia ? 'sombra' : 'saco'));
const figDojo = (c, modo) => (modo === 'sombra' ? 'sombra:' : 'combo:') + c;
// convierte una lección o rutina en segmentos de temporizador
function segsDojo(def, modo, esLeccion) {
  const segs = [{ tipo: 'prep', dur: S.ajustes.preparacion, etq: 'PREPÁRATE', info: def.nombre, met: 'reposo', fig: figDojo('1-2', modo) }];
  const bloques = esLeccion ? [
    ...((def.drill.mov || []).map(([n, s2]) => ({ mov: n, s: s2 }))),
    { titulo: 'Repaso lento', rondas: 1, trabajo_s: 60, descanso_s: 20, combos: def.drill.combos.slice(0, 3), suave: 1, lento: 1 },
    { titulo: def.nombre, rondas: def.drill.rondas, trabajo_s: def.drill.trabajo_s, descanso_s: def.drill.descanso_s, combos: def.drill.combos, cues: def.drill.cues },
    ...(def.drill.sprint ? [{ circuito: [['Sprint de escape en el sitio', 15]], rondas: def.drill.sprint, descanso_s: 20 }] : [])
  ] : def.bloques;
  bloques.forEach((b, bi) => {
    if (b.mov) segs.push({ tipo: 'work', dojo: 1, dur: b.s, etq: b.calma ? 'VUELTA A LA CALMA' : 'CALENTAMIENTO', combo: b.mov, ej: b.mov, met: b.calma ? 'ligera' : 'moderada', fig: figDojo('B', 'sombra') });
    else if (b.circuito) {
      for (let r = 1; r <= b.rondas; r++) b.circuito.forEach(([n, s2], i) => {
        segs.push({ tipo: 'work', dojo: 1, dur: s2, ronda: r, total: b.rondas, etq: 'CONDICIÓN', combo: n, ej: n, met: 'circuito', fig: Fig.clave(null, n) || 'rodillas_altas' });
        if (b.descanso_s && !(r === b.rondas && i === b.circuito.length - 1)) segs.push({ tipo: 'rest', dur: b.descanso_s, etq: 'DESCANSO', info: 'Siguiente: ' + b.circuito[(i + 1) % b.circuito.length][0], met: 'reposo' });
      });
    } else {
      for (let r = 1; r <= b.rondas; r++) {
        segs.push({ tipo: 'work', dojo: 1, asalto: 1, dur: b.trabajo_s, ronda: r, total: b.rondas, etq: (b.titulo || 'ASALTO').toUpperCase(), info: 'Asalto ' + r + ' de ' + b.rondas, combos: b.combos, cues: b.cues || [], raf: b.raf || null, lento: !!b.lento || esLeccion,
          met: b.suave || esLeccion ? 'sacoSuave' : modo === 'sombra' ? 'sacoSuave' : 'sacoMedio', fig: figDojo(b.combos[0], modo) });
        const ultimo = r === b.rondas && bi === bloques.length - 1;
        if (!ultimo && b.descanso_s) segs.push({ tipo: 'rest', dur: b.descanso_s, etq: 'DESCANSO', info: r < b.rondas ? 'Siguiente: asalto ' + (r + 1) : 'Siguiente bloque', met: 'reposo' });
      }
    }
  });
  return segs;
}
function estDojo(def, modo, esLeccion) {
  const kg = pesoPara(); let seg = 0, kc = 0;
  for (const s2 of segsDojo(def, modo, esLeccion)) { if (s2.tipo === 'prep') continue; seg += s2.dur; kc += (MET[s2.met] || MET.moderada) * (kg || 0) * s2.dur / 3600; }
  return { seg, kcal: kg ? Math.round(kc) : 0 };
}
function timerDojo(def, modo, esLeccion) {
  const A = S.ajustes, segs = segsDojo(def, modo, esLeccion), kg = pesoPara(), [rmin, rmax] = RITMOS[A.voz.ritmo] || RITMOS.normal;
  let {kcal=0,total=0,asaltos=0}=Continuidad.memoria(),prox=3,ult=null,cueEn=null,enR=false;
  const llamados = Continuidad.memoria().llamados||{};
  Timer.abrir({tipo:'dojo',param:{def,modo,esLeccion},estado:()=>({kcal,total,asaltos,llamados}),
    titulo: (def.emoji || '🥋') + ' ' + def.nombre + (modo === 'sombra' ? ' · sombra' : ''), segs, finTxt: '¡Buen trabajo!',
    hooks: {
      seg: (s2, sq) => {
        if (s2.tipo === 'work') { prox = rnd(3, 4); ult = null; cueEn = null; enR = false; }
        if (sq.atrasado) return;
        if (s2.tipo === 'prep') { Voz.decir(def.nombre + '. ' + (modo === 'sombra' ? 'En sombra.' : 'En el saco.'), { prio: 2, fijo: true }); return; }
        if (s2.tipo === 'rest') { Sonido.campana(3); vibrar([300, 150, 300]); Coach.decir('descanso'); return; }
        Sonido.campana(1); vibrar(400);
        if (s2.asalto) setTimeout(() => Voz.decir((s2.total > 1 ? 'Asalto ' + s2.ronda + '. ' : '') + s2.etq.toLowerCase(), { prio: 2 }), 700);
        else Voz.decir(s2.ej, { prio: 2, fijo: true });
      },
      sec: (s2, r, sq) => {
        if (sq.atrasado) return;
        if (s2.asalto && r === A.avisoFinal && s2.dur > A.avisoFinal + 5) { Sonido.clack(); vibrar([60, 60, 60]); Coach.decir('s10'); prox = Math.max(prox, sq.el() + 2.5); }
        if (s2.tipo !== 'work' && r <= 3 && r > 0) Sonido.pip(r === 1);
      },
      tick: (s2, el, rem) => {
        if (!s2.asalto) return;
        if (s2.raf) {
          const ahora = (el % s2.raf.cada_s) >= (s2.raf.cada_s - s2.raf.trabajo_s) && rem > 0.5;
          if (ahora && !enR) { Sonido.rafaga(); vibrar([100, 50, 100]); Coach.decir('rafaga'); $('#timer').dataset.e = 'rafaga'; Timer.combo('RÁFAGA', s2.raf.txt); Fig.poner($('#tmFig'), figDojo(s2.raf.combo, modo)); }
          if (!ahora && enR) { $('#timer').dataset.e = rem <= A.avisoFinal ? 'warn' : 'work'; Timer.combo('', ''); if (rem > 3) Coach.decir('finRafaga'); prox = el + rnd(2, 3); }
          enR = ahora; if (enR) return;
        }
        if (cueEn != null && el >= cueEn && rem > 4) { Voz.decir(uno(s2.cues.length ? s2.cues : PERSONAS.original.lineas.animo), { prio: 1 }); cueEn = null; prox = Math.max(prox, el + 1.8); return; }
        if (el >= prox && rem > 3) {
          let c; do { c = s2.combos[Math.floor(Math.random() * s2.combos.length)]; } while (s2.combos.length > 1 && c === ult);
          ult = c; Sonido.tick(); Timer.combo(c, comboNombre(c)); Fig.poner($('#tmFig'), figDojo(c, modo));
          const cm = $('#tmCombo'); cm.classList.remove('flash'); void cm.offsetWidth; cm.classList.add('flash');
          llamados[c] = (llamados[c] || 0) + 1;
          Voz.decir(comboVoz(c), { prio: 1, rate: (A.voz.velocidad || 1.1) * (s2.lento ? 1 : 1.12) });
          prox = el + rnd(rmin, rmax) * (s2.lento ? 1.35 : 1) + Math.min(2, partesCombo(c).length * 0.3);
          if (A.voz.estilo !== 'combos' && Math.random() < 0.3) cueEn = el + Math.min(rnd(2, 2.8), (prox - el) * 0.6);
        }
      },
      finSeg: (s2, el) => {
        if (s2.tipo === 'prep') return;
        const e = Math.max(0, Math.min(el, s2.dur ?? el)); total += e;
        if (kg) kcal += (MET[s2.met] || MET.moderada) * kg * e / 3600;
        if (s2.asalto && e >= s2.dur * 0.6) asaltos++;
      },
      fin: (completo) => {
        Sonido.campana(3); vibrar([400, 150, 400]); if (completo) Coach.decir('fin');
        const X = XPR(), nAs = segs.filter(x => x.asalto).length;
        const xp = esLeccion ? (asaltos>0 && total >= 120 ? 40 + Math.round(Math.min(20, total / 60) * 2) : 0) : (asaltos >= nAs * 0.8 ? (X.mision || 100) : 0) + asaltos * (X.asalto || 10);
        if (total >= 60) {
          const x = { id: uid('d'),movimientos:Timer.cfg.actividad, tipo: esLeccion ? 'dojo' : 'combate', leccionId: esLeccion ? def.id : null, rutinaId: esLeccion ? null : def.id, nombre: def.nombre, emoji: def.emoji, modo,
            fecha: isoLocal(), ts: Date.now(), segundos: Math.round(total), asaltos, kcal: kg ? Math.round(kcal) : 0, xp, completo: !!completo&&asaltos===nAs, combos: Object.keys(llamados) };
          S.extras.push(x); guardar();
          Timer.cfg.finTxt = (x.kcal ? '🔥 ≈ ' + x.kcal + ' kcal · ' : '') + '+' + xp + ' XP · ' + fmt(total) + (esLeccion && x.completo ? ' · ✓ lección practicada' : '');
          setTimeout(() => revisarRetos(), 400);
        } else Timer.cfg.finTxt = 'Muy corto para guardarlo.';
      }
    },
    alSalir: () => { if (UI.vista === 'hoy' || UI.vista === 'historial') render(); }
  });
}
function tarjetaDojo() {
  const sig = dojoSiguiente(), hechas = DOJO.filter(l => dojoHechas(l.id)).length;
  return `<div class="card" id="dojo"><div class="row sb"><h2>🥋 Dojo</h2><span class="chip">${hechas}/${DOJO.length} lecciones</span></div>
    <p class="mut sm" style="margin:0 0 10px">Aprende a pelear y a defenderte en el saco o en sombra.</p>
    <h3 style="margin:4px 0 6px">⚔️ Rutinas de combate</h3><p class="mut xs" style="margin:0 0 8px">Para los días en que no quieres hacer fuerza: una sesión completa de 30 a 40 minutos.</p>
    <div class="extras">${COMBATE.map(r => { const e = estDojo(r, r.sombra ? 'sombra' : modoDojo(), false); return `<button class="xtra" data-act="combate" data-id="${r.id}"><span class="xe">${r.emoji}</span><b>${esc(r.nombre)}</b><small>${Math.round(e.seg / 60)} min${e.kcal ? ' · ≈' + e.kcal + ' kcal' : ''}</small></button>`; }).join('')}</div>
    <h3 style="margin:14px 0 6px">📚 Lecciones</h3>
    ${sig ? `<button class="btn ghost full" data-act="leccion" data-id="${sig.id}" style="margin-bottom:8px">Siguiente: ${sig.emoji} ${esc(sig.nombre)}</button>` : '<p class="sm" style="margin:0 0 8px">✓ Practicaste todas las lecciones. Repítelas para pulir la técnica.</p>'}
    ${DOJO_MODULOS.map(([m, t]) => `<div class="mut xs" style="margin:8px 0 4px;text-transform:uppercase;letter-spacing:.06em">${t}</div><div class="extras">${DOJO.filter(l => l.mod === m).map(l => { const n = dojoHechas(l.id); return `<button class="xtra" data-act="leccion" data-id="${l.id}"><span class="xe">${l.emoji}</span><b>${esc(l.nombre)}</b><small>${n ? '✓ practicada' + (n > 1 ? ' ×' + n : '') : 'Nueva'}</small></button>`; }).join('')}</div>`).join('')}
  </div>`;
}
function selModoDojo(fijoSombra) {
  const m = fijoSombra ? 'sombra' : modoDojo();
  return fijoSombra ? '<p class="mut sm" style="margin:8px 0">🌫️ Se hace en sombra: sin saco ni barra.</p>'
    : `<div class="opts"><button class="${m === 'saco' ? 'on' : ''}" data-act="dojo-modo" data-v="saco">🥊 En el saco</button><button class="${m === 'sombra' ? 'on' : ''}" data-act="dojo-modo" data-v="sombra">🌫️ En sombra</button></div>`;
}
function modalLeccion(id) {
  const l = DOJO.find(x => x.id === id); if (!l) return;
  UI.dojoSel = { tipo: 'leccion', id }; const m = modoDojo(), e = estDojo(l, m, true), n = dojoHechas(l.id);
  modal(`<div class="row sb"><h2>${l.emoji} ${esc(l.nombre)}</h2><button class="btn sm ghost" data-act="cerrar-modal">Cerrar</button></div>
    <p class="sm" style="margin:0 0 8px">${esc(l.obj)}</p>
    ${Fig.svg(figDojo(l.drill.combos[Math.min(1, l.drill.combos.length - 1)], m), 'ej-fig')}
    <div class="chips" style="margin:6px 0 8px"><span class="chip">⏱ ${Math.round(e.seg / 60)} min</span>${e.kcal ? `<span class="chip or">🔥 ≈ ${e.kcal} kcal</span>` : ''}<span class="chip">${n ? '✓ ' + n + (n > 1 ? ' veces' : ' vez') : 'Nueva'}</span></div>
    <h3 style="margin:10px 0 4px">Puntos clave</h3><ul class="sm" style="margin:0;padding-left:18px">${l.puntos.map(p => `<li style="margin:3px 0">${esc(p)}</li>`).join('')}</ul>
    <h3 style="margin:10px 0 4px">Errores comunes</h3><ul class="sm mut" style="margin:0;padding-left:18px">${l.errores.map(p => `<li style="margin:3px 0">${esc(p)}</li>`).join('')}</ul>
    <h3 style="margin:10px 0 4px">Práctica</h3><p class="sm" style="margin:0">${(l.drill.mov || []).map(([t]) => esc(t)).join(' · ')}${l.drill.mov ? ' · ' : ''}1 asalto lento + ${l.drill.rondas} asaltos de ${fmt(l.drill.trabajo_s)}. La voz te dicta: <b>${l.drill.combos.map(c => esc(comboNombre(c))).join(' / ')}</b>.</p>
    ${l.drill.nota ? '<p class="sm" style="margin:8px 0 0;color:#FFC9A6">⚠️ ' + esc(l.drill.nota) + '</p>' : ''}
    ${l.mod === 'dp' ? '<p class="mut xs" style="margin:8px 0 0">' + esc(DOJO_NOTA) + '</p>' : ''}
    ${selModoDojo(false)}
    <button class="btn full" data-act="dojo-empezar">Practicar 🥋</button>`);
}
function modalCombate(id) {
  const r = COMBATE.find(x => x.id === id); if (!r) return;
  UI.dojoSel = { tipo: 'combate', id }; const m = r.sombra ? 'sombra' : modoDojo(), e = estDojo(r, m, false);
  const desc = b => b.mov ? '🔸 ' + esc(b.mov) + ' · ' + fmt(b.s) : b.circuito ? '🔸 Condición: ' + b.circuito.map(c => esc(c[0]) + ' ' + c[1] + ' s').join(' + ') + ' × ' + b.rondas : '🔸 <b>' + esc(b.titulo) + '</b>: ' + b.rondas + ' × ' + fmt(b.trabajo_s) + (b.raf ? ' con ráfagas' : '') + '<br><small class="mut">' + b.combos.map(c => esc(comboNombre(c))).join(' / ') + '</small>';
  modal(`<div class="row sb"><h2>${r.emoji} ${esc(r.nombre)}</h2><button class="btn sm ghost" data-act="cerrar-modal">Cerrar</button></div>
    <p class="sm" style="margin:0 0 8px">${esc(r.desc)}</p>
    <div class="chips" style="margin:0 0 8px"><span class="chip">⏱ ${Math.round(e.seg / 60)} min</span>${e.kcal ? `<span class="chip or">🔥 ≈ ${e.kcal} kcal</span>` : ''}<span class="chip">Sustituye a la fuerza</span></div>
    ${r.bloques.map(b => `<p class="sm" style="margin:6px 0">${desc(b)}</p>`).join('')}
    ${r.nota ? '<p class="sm" style="margin:8px 0 0;color:#FFC9A6">⚠️ ' + esc(r.nota) + '</p>' : ''}
    ${selModoDojo(!!r.sombra)}
    <button class="btn full" data-act="dojo-empezar">Empezar ⚔️</button>`);
}

