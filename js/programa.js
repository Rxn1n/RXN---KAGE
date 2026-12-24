'use strict';
'use strict';
/* =========================================================
   1. DATOS DEL PROGRAMA (plan por defecto)
   Se puede editar dentro de la app: Ajustes → Editar plan.
   ========================================================= */
const PROGRAMA_DEF = {
  "id": "rxn-kage-v1",
  "nombre": "RXN KAGE: tren superior, core y saco",
  "unidades": {
    "peso": "kg",
    "tiempo": "s"
  },
  "material": {
    "barra": {
      "tipo": "puerta",
      "agarres": [
        "prono",
        "supino"
      ],
      "lastre_max_kg": null,
      "nota": "Definir el límite de lastre que soporta tu barra"
    },
    "mancuernas": {
      "max_kg": 15
    },
    "saco": true
  },
  "orden_sesion": [
    "calentamiento",
    "fuerza",
    "saco",
    "desahogo",
    "abdomen"
  ],
  "ciclo": {
    "semanas": 4,
    "semana_descarga": 4,
    "factor_volumen_descarga": 0.55,
    "tests_fin_ciclo": [
      {
        "id": "test_dominadas",
        "nombre": "Máx. dominadas estrictas",
        "medida": "reps"
      },
      {
        "id": "test_flexiones",
        "nombre": "Máx. flexiones",
        "medida": "reps"
      },
      {
        "id": "test_pike",
        "nombre": "Máx. flexiones pike",
        "medida": "reps"
      },
      {
        "id": "test_hollow",
        "nombre": "Hollow hold",
        "medida": "s"
      },
      {
        "id": "test_colgado",
        "nombre": "Colgado activo",
        "medida": "s"
      },
      {
        "id": "test_handstand",
        "nombre": "Handstand en pared",
        "medida": "s"
      },
      {
        "id": "test_lsit",
        "nombre": "L-sit en el suelo",
        "medida": "s"
      }
    ]
  },
  "reglas_progresion": {
    "rir_objetivo": [
      1,
      2
    ],
    "reps": {
      "subir_si": "todas las series llegan al máximo del rango con RIR >= 1 en 2 sesiones seguidas",
      "accion": "pasar a variante_siguiente o añadir lastre (+1 a 2,5 kg)",
      "mantener_si": "alguna serie queda por debajo del mínimo del rango",
      "bajar_si": "2 sesiones seguidas por debajo del mínimo: reducir lastre o volver a la variante anterior"
    },
    "tiempo": {
      "subir_si": "todas las series llegan al máximo del rango",
      "accion": "+2 a 5 s por semana o palanca más larga"
    },
    "mancuerna_al_tope": "Si el ejercicio ya usa 15 kg, sugerir tempo más lento (3 a 5 s de bajada) o pausa de 1 a 2 s",
    "habilidades": "En handstand y explosivos, parar antes de la fatiga; la progresión es por técnica y tiempo, no por fallo",
    "densidad": "Opcional: mismo trabajo con 10 a 15 s menos de descanso"
  },
  "calentamiento": {
    "duracion_min": 10,
    "items": [
      {
        "id": "movilidad_brazos",
        "nombre": "Círculos de brazos y muñecas + rotaciones torácicas",
        "medida": "s",
        "objetivo": 120
      },
      {
        "id": "colgado_activo_cal",
        "nombre": "Colgado activo",
        "series": 2,
        "medida": "s",
        "objetivo": 20,
        "requiere_barra": true,
        "sustituto_lluvia": "retracciones_escapulares_pie"
      },
      {
        "id": "dominadas_escapulares",
        "nombre": "Dominadas escapulares",
        "series": 2,
        "medida": "reps",
        "objetivo": 8,
        "requiere_barra": true,
        "sustituto_lluvia": "ytw_pie"
      },
      {
        "id": "flexiones_protraccion",
        "nombre": "Flexiones con protracción",
        "series": 2,
        "medida": "reps",
        "objetivo": 10
      },
      {
        "id": "serie_aproximacion",
        "nombre": "Serie ligera del primer ejercicio",
        "series": 1,
        "medida": "libre"
      }
    ]
  },
  "dias": [
    {
      "id": "lunes",
      "dia_semana": 1,
      "nombre": "Tirón A",
      "mision": 1,
      "enfoque": "Fuerza en barra",
      "fuerza": [
        {
          "id": "dominadas_pronadas",
          "nombre": "Dominadas pronadas estrictas",
          "series": 5,
          "medida": "reps",
          "rango": [
            3,
            6
          ],
          "descanso_s": 150,
          "carga": "peso_corporal_lastrable",
          "requiere_barra": true,
          "sustituto_lluvia": "remo_unilateral_lento",
          "variante_siguiente": "Lastre: mancuerna entre los pies",
          "notas": "Barbilla sobre la barra, sin balanceo. Con más de 8 reps, añade lastre.",
          "principal": true
        },
        {
          "id": "supinadas_negativa",
          "nombre": "Dominadas supinadas con negativa lenta",
          "series": 4,
          "medida": "reps",
          "rango": [
            5,
            8
          ],
          "descanso_s": 120,
          "tempo": "1-0-4",
          "carga": "peso_corporal_lastrable",
          "requiere_barra": true,
          "sustituto_lluvia": "remo_inclinado_bilateral",
          "notas": "Sube en 1 s y baja en 3 a 4 s.",
          "principal": true
        },
        {
          "id": "dominadas_arquero",
          "nombre": "Dominadas arquero o asimétricas",
          "series": 3,
          "medida": "reps",
          "rango": [
            4,
            6
          ],
          "por_lado": true,
          "descanso_s": 120,
          "carga": "peso_corporal",
          "requiere_barra": true,
          "sustituto_lluvia": "remo_unilateral_pausa",
          "variante_siguiente": "Negativa a un brazo",
          "notas": "Un brazo hace casi todo el trabajo."
        },
        {
          "id": "remo_unilateral",
          "nombre": "Remo unilateral con mancuerna, de pie",
          "series": 3,
          "medida": "reps",
          "rango": [
            10,
            12
          ],
          "por_lado": true,
          "descanso_s": 90,
          "carga": "mancuerna",
          "notas": "Mano libre en el marco o la pared. Pausa de 1 s con el codo atrás."
        },
        {
          "id": "pajaros",
          "nombre": "Pájaros con mancuernas",
          "series": 3,
          "medida": "reps",
          "rango": [
            15,
            15
          ],
          "descanso_s": 60,
          "carga": "mancuerna",
          "notas": "Carga ligera, salud del hombro."
        },
        {
          "id": "curl_supino",
          "nombre": "Curl de bíceps supino con mancuernas",
          "series": 3,
          "medida": "reps",
          "rango": [
            10,
            12
          ],
          "descanso_s": 60,
          "carga": "mancuerna",
          "notas": "Sin impulso."
        }
      ],
      "saco_ref": "saco_tecnica_jab",
      "abdomen_ref": "abs_antiextension"
    },
    {
      "id": "martes",
      "dia_semana": 2,
      "nombre": "Empuje A",
      "mision": 2,
      "enfoque": "Fuerza y handstand",
      "fuerza": [
        {
          "id": "flexiones_pike",
          "nombre": "Flexiones pike",
          "series": 5,
          "medida": "reps",
          "rango": [
            4,
            8
          ],
          "descanso_s": 150,
          "carga": "peso_corporal",
          "variante_siguiente": "Pike con pies elevados → negativa de handstand push-up",
          "notas": "Cadera alta, cabeza adelantada.",
          "principal": true
        },
        {
          "id": "pseudo_planche",
          "nombre": "Flexiones pseudo-planche",
          "series": 4,
          "medida": "reps",
          "rango": [
            6,
            10
          ],
          "descanso_s": 120,
          "carga": "peso_corporal",
          "notas": "Manos a la altura de la cadera, cuerpo inclinado hacia delante.",
          "principal": true
        },
        {
          "id": "flexiones_arquero",
          "nombre": "Flexiones arquero",
          "series": 3,
          "medida": "reps",
          "rango": [
            5,
            8
          ],
          "por_lado": true,
          "descanso_s": 120,
          "carga": "peso_corporal",
          "notas": "Cuerpo recto; el brazo de apoyo hace el trabajo."
        },
        {
          "id": "press_unilateral",
          "nombre": "Press de hombro unilateral con mancuerna, de pie",
          "series": 3,
          "medida": "reps",
          "rango": [
            8,
            10
          ],
          "por_lado": true,
          "descanso_s": 90,
          "tempo": "2-0-3",
          "carga": "mancuerna",
          "notas": "Core apretado."
        },
        {
          "id": "triceps_overhead",
          "nombre": "Extensión de tríceps sobre la cabeza, de pie",
          "series": 3,
          "medida": "reps",
          "rango": [
            12,
            12
          ],
          "descanso_s": 60,
          "carga": "mancuerna",
          "notas": "Codos fijos."
        },
        {
          "id": "handstand_pared",
          "nombre": "Parada de manos en pared",
          "series": 4,
          "medida": "s",
          "rango": [
            20,
            45
          ],
          "descanso_s": 90,
          "carga": "peso_corporal",
          "notas": "Línea hueca, empuja el suelo con los hombros.",
          "habilidad": true
        }
      ],
      "saco_ref": "saco_potencia",
      "abdomen_ref": "abs_flexion_oblicuos"
    },
    {
      "id": "jueves",
      "dia_semana": 4,
      "nombre": "Tirón B",
      "mision": 3,
      "enfoque": "Potencia controlada y volumen",
      "fuerza": [
        {
          "id": "dominadas_rapidas",
          "nombre": "Dominadas rápidas hasta el pecho",
          "series": 5,
          "medida": "reps",
          "rango": [
            3,
            3
          ],
          "descanso_s": 120,
          "carga": "peso_corporal",
          "requiere_barra": true,
          "sustituto_lluvia": "remo_explosivo",
          "notas": "Sube rápido, baja controlado. Sin kipping ni balanceo.",
          "habilidad": true,
          "principal": true
        },
        {
          "id": "dominadas_anchas",
          "nombre": "Dominadas anchas pronadas",
          "series": 4,
          "medida": "reps",
          "rango": [
            6,
            10
          ],
          "descanso_s": 120,
          "carga": "peso_corporal_lastrable",
          "requiere_barra": true,
          "sustituto_lluvia": "remo_inclinado_abierto",
          "notas": "Desde colgado muerto.",
          "principal": true
        },
        {
          "id": "typewriter",
          "nombre": "Dominadas typewriter",
          "series": 3,
          "medida": "reps",
          "rango": [
            4,
            6
          ],
          "descanso_s": 120,
          "carga": "peso_corporal",
          "requiere_barra": true,
          "sustituto_lluvia": "ytw_pie",
          "notas": "Lento y sin tirones."
        },
        {
          "id": "isometrica_90",
          "nombre": "Pausa isométrica a mitad de dominada (codos a 90°)",
          "series": 4,
          "medida": "s",
          "rango": [
            5,
            10
          ],
          "descanso_s": 120,
          "carga": "peso_corporal",
          "requiere_barra": true,
          "sustituto_lluvia": "remo_isometrico",
          "notas": "Sustituye al front lever tuck. Escápulas deprimidas."
        },
        {
          "id": "hollow_hold_j",
          "nombre": "Hollow hold en el suelo",
          "series": 3,
          "medida": "s",
          "rango": [
            20,
            40
          ],
          "descanso_s": 90,
          "carga": "peso_corporal",
          "notas": "Zona lumbar pegada al suelo."
        },
        {
          "id": "encogimientos_escap",
          "nombre": "Encogimientos escapulares colgado",
          "series": 3,
          "medida": "reps",
          "rango": [
            12,
            12
          ],
          "descanso_s": 60,
          "carga": "peso_corporal",
          "requiere_barra": true,
          "sustituto_lluvia": "encogimientos_mancuerna",
          "notas": "Solo escápulas."
        },
        {
          "id": "curl_martillo",
          "nombre": "Curl martillo con mancuerna",
          "series": 3,
          "medida": "reps",
          "rango": [
            12,
            12
          ],
          "descanso_s": 60,
          "carga": "mancuerna",
          "notas": "Codos pegados."
        }
      ],
      "saco_ref": "saco_cuerpo_cabeza",
      "abdomen_ref": "abs_antirrotacion"
    },
    {
      "id": "viernes",
      "dia_semana": 5,
      "nombre": "Empuje B",
      "mision": 4,
      "enfoque": "Hipertrofia y habilidad",
      "fuerza": [
        {
          "id": "flexiones_palmada",
          "nombre": "Flexiones explosivas con palmada",
          "series": 4,
          "medida": "reps",
          "rango": [
            4,
            6
          ],
          "descanso_s": 120,
          "carga": "peso_corporal",
          "notas": "Sin fatiga.",
          "habilidad": true,
          "principal": true
        },
        {
          "id": "flexiones_tempo",
          "nombre": "Flexiones lentas",
          "series": 4,
          "medida": "reps",
          "rango": [
            8,
            12
          ],
          "descanso_s": 90,
          "tempo": "4-1-1",
          "carga": "peso_corporal",
          "notas": "4 s abajo, 1 s pausa, 1 s arriba.",
          "principal": true
        },
        {
          "id": "pike_pausa",
          "nombre": "Pike push-up con pausa de 2 s",
          "series": 4,
          "medida": "reps",
          "rango": [
            6,
            10
          ],
          "descanso_s": 90,
          "carga": "peso_corporal",
          "notas": "Hombros sobre las manos."
        },
        {
          "id": "diamante",
          "nombre": "Flexiones diamante",
          "series": 3,
          "medida": "reps",
          "rango": [
            10,
            15
          ],
          "descanso_s": 60,
          "carga": "peso_corporal",
          "notas": "Codos cerca del torso."
        },
        {
          "id": "laterales",
          "nombre": "Elevaciones laterales con mancuernas",
          "series": 4,
          "medida": "reps",
          "rango": [
            12,
            15
          ],
          "descanso_s": 60,
          "carga": "mancuerna",
          "notas": "Sin balancear el torso."
        },
        {
          "id": "handstand_toques",
          "nombre": "Parada de manos con toques de hombro",
          "series": 3,
          "medida": "reps",
          "rango": [
            8,
            12
          ],
          "descanso_s": 90,
          "carga": "peso_corporal",
          "notas": "Cuenta toques totales.",
          "habilidad": true
        }
      ],
      "saco_ref": "saco_velocidad",
      "abdomen_ref": "abs_compresion"
    },
    {
      "id": "sabado",
      "dia_semana": 6,
      "nombre": "Core, agarre y condicionamiento",
      "mision": 5,
      "enfoque": "Isométricos, cargas y circuito",
      "fuerza": [
        {
          "id": "colgado_activo",
          "bloque": "A",
          "nombre": "Colgado activo (última serie con toalla)",
          "series": 3,
          "medida": "s",
          "rango": [
            30,
            60
          ],
          "descanso_s": 90,
          "requiere_barra": true,
          "sustituto_lluvia": "agarre_estatico_mancuernas",
          "carga": "peso_corporal",
          "notas": ""
        },
        {
          "id": "hollow_hold",
          "bloque": "A",
          "nombre": "Hollow hold",
          "series": 3,
          "medida": "s",
          "rango": [
            30,
            45
          ],
          "descanso_s": 90,
          "carga": "peso_corporal",
          "notas": ""
        },
        {
          "id": "plank_rkc",
          "bloque": "A",
          "nombre": "Plank RKC (máxima tensión)",
          "series": 3,
          "medida": "s",
          "rango": [
            20,
            30
          ],
          "descanso_s": 90,
          "carga": "peso_corporal",
          "notas": ""
        },
        {
          "id": "lsit_suelo",
          "bloque": "A",
          "nombre": "L-sit en el suelo",
          "series": 4,
          "medida": "s",
          "rango": [
            10,
            20
          ],
          "descanso_s": 90,
          "carga": "peso_corporal",
          "notas": ""
        },
        {
          "id": "plancha_lateral",
          "bloque": "A",
          "nombre": "Plancha lateral",
          "series": 3,
          "medida": "s",
          "rango": [
            30,
            30
          ],
          "por_lado": true,
          "descanso_s": 60,
          "carga": "peso_corporal",
          "notas": ""
        },
        {
          "id": "elevaciones_colgado",
          "bloque": "B",
          "nombre": "Elevaciones de rodillas o piernas colgado",
          "series": 4,
          "medida": "reps",
          "rango": [
            8,
            12
          ],
          "descanso_s": 90,
          "requiere_barra": true,
          "sustituto_lluvia": "elevaciones_tumbado",
          "notas": "Lentas, sin balanceo.",
          "carga": "peso_corporal"
        },
        {
          "id": "limpiaparabrisas_suelo",
          "bloque": "B",
          "nombre": "Limpiaparabrisas tumbado",
          "series": 3,
          "medida": "reps",
          "rango": [
            6,
            8
          ],
          "por_lado": true,
          "descanso_s": 60,
          "carga": "peso_corporal",
          "notas": ""
        },
        {
          "id": "hollow_rocks",
          "bloque": "B",
          "nombre": "Hollow rocks",
          "series": 3,
          "medida": "reps",
          "rango": [
            15,
            20
          ],
          "descanso_s": 60,
          "carga": "peso_corporal",
          "notas": ""
        },
        {
          "id": "granjero",
          "bloque": "C",
          "nombre": "Paseo del granjero",
          "series": 4,
          "medida": "s",
          "rango": [
            40,
            40
          ],
          "descanso_s": 60,
          "carga": "mancuerna",
          "notas": ""
        },
        {
          "id": "maleta",
          "bloque": "C",
          "nombre": "Paseo de maleta",
          "series": 3,
          "medida": "s",
          "rango": [
            30,
            30
          ],
          "por_lado": true,
          "descanso_s": 60,
          "carga": "mancuerna",
          "notas": ""
        },
        {
          "id": "overhead_carry",
          "bloque": "C",
          "nombre": "Paseo con mancuerna sobre la cabeza",
          "series": 3,
          "medida": "s",
          "rango": [
            30,
            30
          ],
          "por_lado": true,
          "descanso_s": 60,
          "carga": "mancuerna",
          "notas": ""
        },
        {
          "id": "curl_muneca",
          "bloque": "C",
          "nombre": "Curl de muñeca + curl inverso",
          "series": 3,
          "medida": "reps",
          "rango": [
            15,
            20
          ],
          "descanso_s": 60,
          "carga": "mancuerna",
          "notas": ""
        }
      ],
      "emom_ref": "emom_sabado",
      "saco_ref": "saco_intervalos",
      "abdomen_ref": "abs_descompresion",
      "bloques": {
        "A": "Isométricos",
        "B": "Dinámico",
        "C": "Agarre y cargas con mancuernas"
      }
    }
  ],
  "descanso": [
    {
      "dia_semana": 3,
      "nombre": "Descanso activo",
      "items": [
        "Caminata 20 a 30 min",
        "Movilidad de hombros, torácica y muñecas",
        "Colgado pasivo 2 a 3 × 30 s"
      ]
    },
    {
      "dia_semana": 0,
      "nombre": "Descanso",
      "items": [
        "Movilidad opcional"
      ]
    }
  ],
  "emoms": {
    "emom_sabado": {
      "nombre": "EMOM de cierre",
      "duracion_min": 12,
      "requiere_barra": true,
      "sustituto_lluvia": "emom_lluvia",
      "minutos": [
        {
          "patron": "impar",
          "trabajo": "5 dominadas"
        },
        {
          "patron": "par",
          "trabajo": "10 flexiones + 10 hollow rocks"
        }
      ]
    },
    "emom_lluvia": {
      "nombre": "EMOM de lluvia (sin barra)",
      "duracion_min": 12,
      "ciclo_min": 4,
      "minutos": [
        {
          "min": 1,
          "trabajo": "8 a 10 flexiones pike"
        },
        {
          "min": 2,
          "trabajo": "8 remos con mancuerna por lado, de pie, pausa 1 s"
        },
        {
          "min": 3,
          "trabajo": "12 flexiones lentas, tempo 3-0-1"
        },
        {
          "min": 4,
          "trabajo": "12 a 15 hollow rocks"
        }
      ],
      "ajuste": "Deben quedarte 15 a 20 s libres por minuto: si sobran más de 20, +2 reps; si quedan menos de 10, -2 reps"
    }
  },
  "sustitutos_lluvia": {
    "remo_unilateral_lento": {
      "nombre": "Remo unilateral con mancuerna, tempo 2-1-3",
      "series": 4,
      "medida": "reps",
      "rango": [
        10,
        12
      ],
      "por_lado": true,
      "descanso_s": 90,
      "carga": "mancuerna"
    },
    "remo_inclinado_bilateral": {
      "nombre": "Remo inclinado con dos mancuernas, de pie, bajada de 3 s",
      "series": 4,
      "medida": "reps",
      "rango": [
        10,
        12
      ],
      "descanso_s": 90,
      "carga": "mancuerna"
    },
    "remo_unilateral_pausa": {
      "nombre": "Remo unilateral con pausa de 2 s arriba",
      "series": 3,
      "medida": "reps",
      "rango": [
        8,
        10
      ],
      "por_lado": true,
      "descanso_s": 90,
      "carga": "mancuerna"
    },
    "remo_explosivo": {
      "nombre": "Remo unilateral explosivo",
      "series": 5,
      "medida": "reps",
      "rango": [
        5,
        5
      ],
      "por_lado": true,
      "descanso_s": 90,
      "carga": "mancuerna"
    },
    "remo_inclinado_abierto": {
      "nombre": "Remo inclinado con codos abiertos",
      "series": 4,
      "medida": "reps",
      "rango": [
        10,
        12
      ],
      "descanso_s": 90,
      "carga": "mancuerna"
    },
    "remo_isometrico": {
      "nombre": "Remo isométrico con mancuerna (codo a 90°)",
      "series": 4,
      "medida": "s",
      "rango": [
        20,
        30
      ],
      "por_lado": true,
      "descanso_s": 60,
      "carga": "mancuerna"
    },
    "encogimientos_mancuerna": {
      "nombre": "Encogimientos con mancuernas",
      "series": 3,
      "medida": "reps",
      "rango": [
        15,
        15
      ],
      "descanso_s": 60,
      "carga": "mancuerna"
    },
    "ytw_pie": {
      "nombre": "Y-T-W inclinado de pie, sin peso",
      "series": 3,
      "medida": "reps",
      "rango": [
        8,
        8
      ],
      "descanso_s": 60,
      "carga": "peso_corporal"
    },
    "retracciones_escapulares_pie": {
      "nombre": "Retracciones escapulares de pie",
      "series": 2,
      "medida": "reps",
      "rango": [
        12,
        12
      ],
      "descanso_s": 30,
      "carga": "peso_corporal"
    },
    "agarre_estatico_mancuernas": {
      "nombre": "Sujeción estática de mancuernas",
      "series": 3,
      "medida": "s",
      "rango": [
        30,
        60
      ],
      "descanso_s": 90,
      "carga": "mancuerna"
    },
    "elevaciones_tumbado": {
      "nombre": "Elevaciones de piernas tumbado",
      "series": 4,
      "medida": "reps",
      "rango": [
        10,
        15
      ],
      "descanso_s": 60,
      "carga": "peso_corporal"
    }
  },
  "abdomen": {
    "formato": "circuito",
    "nota": "8 a 10 min tras el saco. Descanso 15 a 20 s entre ejercicios y 60 s entre rondas.",
    "rutinas": {
      "abs_antiextension": {
        "nombre": "Anti-extensión",
        "rondas": 3,
        "ejercicios": [
          {
            "nombre": "Dead bug",
            "medida": "reps",
            "objetivo": 10,
            "por_lado": true
          },
          {
            "nombre": "Plancha con toques de hombro",
            "medida": "reps",
            "objetivo": 20
          },
          {
            "nombre": "Hollow hold",
            "medida": "s",
            "objetivo": 25
          }
        ]
      },
      "abs_flexion_oblicuos": {
        "nombre": "Flexión y oblicuos",
        "rondas": 3,
        "ejercicios": [
          {
            "nombre": "Crunch inverso",
            "medida": "reps",
            "objetivo": 12
          },
          {
            "nombre": "Bicicleta lenta",
            "medida": "reps",
            "objetivo": 20
          },
          {
            "nombre": "Plancha lateral con elevación de cadera",
            "medida": "reps",
            "objetivo": 10,
            "por_lado": true
          }
        ]
      },
      "abs_antirrotacion": {
        "nombre": "Anti-rotación",
        "rondas": 3,
        "nota": "Sin hollow: ya está en la fuerza del jueves",
        "ejercicios": [
          {
            "nombre": "Bird dog con 2 s de pausa",
            "medida": "reps",
            "objetivo": 8,
            "por_lado": true
          },
          {
            "nombre": "Plancha con alcance alterno",
            "medida": "reps",
            "objetivo": 10,
            "por_lado": true
          },
          {
            "nombre": "Plancha lateral",
            "medida": "s",
            "objetivo": 25,
            "por_lado": true
          }
        ]
      },
      "abs_compresion": {
        "nombre": "Compresión",
        "rondas": 3,
        "ejercicios": [
          {
            "nombre": "V-ups",
            "medida": "reps",
            "objetivo": 10
          },
          {
            "nombre": "Mountain climbers cruzados lentos",
            "medida": "reps",
            "objetivo": 20
          },
          {
            "nombre": "Hollow rocks",
            "medida": "reps",
            "objetivo": 15
          }
        ]
      },
      "abs_descompresion": {
        "nombre": "Descompresión (el sábado ya es día de core)",
        "rondas": 2,
        "ejercicios": [
          {
            "nombre": "Vacío abdominal",
            "medida": "s",
            "objetivo": 20
          },
          {
            "nombre": "Respiración 90/90 tumbado",
            "medida": "s",
            "objetivo": 60
          }
        ]
      }
    },
    "pool": [
      {
        "nombre": "Dead bug",
        "medida": "reps",
        "objetivo": 10,
        "por_lado": true,
        "cat": "antiext"
      },
      {
        "nombre": "Plancha con toques de hombro",
        "medida": "reps",
        "objetivo": 20,
        "cat": "antiext"
      },
      {
        "nombre": "Hollow hold",
        "medida": "s",
        "objetivo": 25,
        "cat": "antiext"
      },
      {
        "nombre": "Plancha con alcance alterno",
        "medida": "reps",
        "objetivo": 10,
        "por_lado": true,
        "cat": "antiext"
      },
      {
        "nombre": "Plank RKC",
        "medida": "s",
        "objetivo": 20,
        "cat": "antiext"
      },
      {
        "nombre": "Crunch inverso",
        "medida": "reps",
        "objetivo": 12,
        "cat": "flex"
      },
      {
        "nombre": "V-ups",
        "medida": "reps",
        "objetivo": 10,
        "cat": "flex"
      },
      {
        "nombre": "Hollow rocks",
        "medida": "reps",
        "objetivo": 15,
        "cat": "flex"
      },
      {
        "nombre": "Elevaciones de piernas tumbado",
        "medida": "reps",
        "objetivo": 12,
        "cat": "flex"
      },
      {
        "nombre": "Bicicleta lenta",
        "medida": "reps",
        "objetivo": 20,
        "cat": "rot"
      },
      {
        "nombre": "Plancha lateral",
        "medida": "s",
        "objetivo": 25,
        "por_lado": true,
        "cat": "rot"
      },
      {
        "nombre": "Plancha lateral con elevación de cadera",
        "medida": "reps",
        "objetivo": 10,
        "por_lado": true,
        "cat": "rot"
      },
      {
        "nombre": "Bird dog con 2 s de pausa",
        "medida": "reps",
        "objetivo": 8,
        "por_lado": true,
        "cat": "rot"
      },
      {
        "nombre": "Mountain climbers cruzados lentos",
        "medida": "reps",
        "objetivo": 20,
        "cat": "rot"
      }
    ]
  },
  "saco": {
    "estado": "confirmado",
    "guardia": "ortodoxa",
    "numeracion": {
      "1": "Jab",
      "2": "Directo de derecha (cross)",
      "3": "Gancho/crochet de izquierda",
      "4": "Gancho/crochet de derecha",
      "5": "Uppercut de izquierda",
      "6": "Uppercut de derecha",
      "sufijo_b": "Al cuerpo (ej. 3b)",
      "defensas": {
        "S": "Esquiva lateral (slip)",
        "R": "Rotación bajo el golpe (roll)",
        "P": "Pivote"
      }
    },
    "temporizador_defecto": {
      "aviso_final_s": 10,
      "preparacion_s": 10,
      "sonido": "campana",
      "vibracion": true,
      "voz_combos": true
    },
    "bloques": {
      "saco_tecnica_jab": {
        "nombre": "Técnica y jab",
        "asaltos": 4,
        "asalto_s": 180,
        "descanso_s": 60,
        "rpe_objetivo": 6,
        "combos": [
          "1",
          "1-1",
          "1-2",
          "1-1-2",
          "1-2-S-2",
          "1-P-1"
        ],
        "foco": "Pies y distancia, golpe y salida"
      },
      "saco_potencia": {
        "nombre": "Potencia en combinación",
        "asaltos": 4,
        "asalto_s": 180,
        "descanso_s": 60,
        "rpe_objetivo": 8,
        "combos": [
          "1-2-3",
          "1-2-3-2",
          "3-2-3",
          "1-6-3-2",
          "2-3-2",
          "1-2-5-2"
        ],
        "foco": "Rotación de cadera, 3 a 5 combos y reset"
      },
      "saco_cuerpo_cabeza": {
        "nombre": "Cuerpo y cabeza",
        "asaltos": 4,
        "asalto_s": 180,
        "descanso_s": 60,
        "rpe_objetivo": 7,
        "combos": [
          "1-2-3b-3",
          "1-2b-3",
          "2-3b-2",
          "1-3b-3-2",
          "5b-3-2",
          "1-2-R-2-3"
        ],
        "foco": "Cambiar de nivel con las piernas, no inclinando la espalda"
      },
      "saco_velocidad": {
        "nombre": "Velocidad y volumen",
        "asaltos": 5,
        "asalto_s": 120,
        "descanso_s": 60,
        "rpe_objetivo": 8,
        "combos": [
          "1-2",
          "1-2-1-2",
          "3-4-3-4",
          "5-6-5-6"
        ],
        "foco": "Ráfagas de 20 s rápidas, 40 s técnicas",
        "rafagas": {
          "trabajo_s": 20,
          "cada_s": 60
        }
      },
      "saco_intervalos": {
        "nombre": "Condicionamiento por intervalos",
        "asaltos": 6,
        "asalto_s": 120,
        "descanso_s": 45,
        "rpe_objetivo": 8,
        "combos": [
          "1-2-3-2",
          "1-2-3b-3",
          "2-3-2",
          "1-1-2"
        ],
        "foco": "Ritmo constante, ráfaga de 10 s al oír la señal",
        "rafagas": {
          "trabajo_s": 10,
          "cada_s": 30
        }
      }
    },
    "modo_lluvia": {
      "tipo": "sombra",
      "nota": "El saco está fuera: con lluvia se hace sombra (shadowboxing) con los mismos asaltos y combos."
    },
    "desahogo": {
      "nombre": "Tiempo para desahogar",
      "descripcion": "Golpeo libre, sin combos dictados. Suelta tensión con técnica.",
      "activo": true,
      "duracion_s": 180,
      "opciones_s": [
        60,
        120,
        180,
        300,
        null
      ],
      "respiracion_s": 30,
      "patron_respiracion": {
        "inhala_s": 4,
        "exhala_s": 6
      },
      "registra_animo": true,
      "escala_animo": [
        "Muy tenso",
        "Tenso",
        "Normal",
        "Bien",
        "En calma"
      ]
    }
  },
  "ajustes_defecto": {
    "peso_corporal": {
      "registrar": true,
      "preguntar_al_terminar": true
    },
    "sonido": true,
    "vibracion": true,
    "pantalla_encendida": true,
    "voz": {
      "activa": true,
      "modo": "numeros",
      "intervalo_s": [
        6,
        10
      ]
    },
    "musica": {
      "atenuar_en_avisos": true,
      "volumen": 0.8,
      "volumen_atenuado": 0.25
    },
    "recordatorio_copia_dias": 7
  },
  "estimacion_calorias": {
    "formula": "kcal = MET × peso_kg × horas, sumado bloque por bloque",
    "fuente": "2024 Adult Compendium of Physical Activities (pacompendium.com)",
    "met": {
      "calistenia_intensa_02020": 7.5,
      "calistenia_moderada_02022": 3.8,
      "calistenia_ligera_planchas_abdominales_02024": 2.8,
      "pesas_varios_ejercicios": 3.5,
      "circuito_intenso_02040": 8,
      "saco_general_15110": 5.8,
      "saco_60_golpes_min_15113": 7,
      "saco_120_golpes_min_15115": 8.5,
      "reposo_de_pie": 1.3
    },
    "reglas": {
      "fuerza": "tiempo de trabajo de cada serie hecha (reps × segundos por rep según tempo, o segundos) + descanso planificado",
      "saco": "MET según RPE anotado: ≥8 → 8,5; 6–7 → 7,0; resto → 5,8; descansos a 1,3; desahogo a 8,5",
      "abdomen": "isométricos a 2,8, repeticiones a 3,8, descansos a 1,3",
      "calentamiento": "10 min a 2,8 proporcional a lo marcado",
      "emom": "minutos completados a 8,0"
    },
    "precision": "Estimación ±20–30 %"
  },
  "version": 3,
  "variantes": {
    "dominadas_pronadas": [
      {
        "id": "dominadas_pausa",
        "nombre": "Dominadas con pausa de 2 s arriba",
        "series": 5,
        "medida": "reps",
        "rango": [
          3,
          5
        ],
        "descanso_s": 150,
        "carga": "peso_corporal_lastrable",
        "fig": "dominadas_pronadas",
        "sustituto_lluvia": "remo_unilateral_pausa",
        "notas": "Barbilla sobre la barra y aguanta 2 s.",
        "requiere_barra": true
      },
      {
        "id": "dominadas_supinadas",
        "nombre": "Dominadas supinadas estrictas",
        "series": 5,
        "medida": "reps",
        "rango": [
          4,
          7
        ],
        "descanso_s": 150,
        "carga": "peso_corporal_lastrable",
        "fig": "dominadas_pronadas",
        "sustituto_lluvia": "remo_unilateral_lento",
        "notas": "Palmas hacia ti, pecho a la barra.",
        "requiere_barra": true
      }
    ],
    "supinadas_negativa": [
      {
        "id": "negativas_pronadas",
        "nombre": "Negativas pronadas de 5 s",
        "series": 4,
        "medida": "reps",
        "rango": [
          3,
          5
        ],
        "descanso_s": 150,
        "carga": "peso_corporal",
        "fig": "supinadas_negativa",
        "tempo": "1-0-5",
        "sustituto_lluvia": "remo_inclinado_bilateral",
        "notas": "Sube con un salto o apoyo y baja en 5 s.",
        "requiere_barra": true
      },
      {
        "id": "dominadas_mixtas",
        "nombre": "Dominadas con agarre mixto",
        "series": 4,
        "medida": "reps",
        "rango": [
          4,
          6
        ],
        "descanso_s": 120,
        "carga": "peso_corporal",
        "fig": "dominadas_pronadas",
        "sustituto_lluvia": "remo_unilateral_lento",
        "notas": "Una mano prona y otra supina; cambia en cada serie.",
        "requiere_barra": true
      }
    ],
    "dominadas_arquero": [
      {
        "id": "dominadas_toalla",
        "nombre": "Dominadas con toalla",
        "series": 3,
        "medida": "reps",
        "rango": [
          3,
          6
        ],
        "descanso_s": 120,
        "carga": "peso_corporal",
        "fig": "dominadas_pronadas",
        "sustituto_lluvia": "agarre_estatico_mancuernas",
        "notas": "Pasa una toalla por la barra y agarra los extremos con una mano.",
        "requiere_barra": true
      },
      {
        "id": "typewriter_a",
        "nombre": "Dominadas typewriter",
        "series": 3,
        "medida": "reps",
        "rango": [
          3,
          5
        ],
        "descanso_s": 120,
        "carga": "peso_corporal",
        "fig": "typewriter",
        "sustituto_lluvia": "ytw_pie",
        "notas": "Lento y sin tirones.",
        "requiere_barra": true
      }
    ],
    "remo_unilateral": [
      "remo_inclinado_bilateral",
      "remo_unilateral_pausa"
    ],
    "pajaros": [
      "ytw_pie",
      "retracciones_escapulares_pie"
    ],
    "curl_supino": [
      {
        "id": "curl_pausa",
        "nombre": "Curl con pausa a 90°",
        "series": 3,
        "medida": "reps",
        "rango": [
          8,
          10
        ],
        "descanso_s": 60,
        "carga": "mancuerna",
        "fig": "curl_supino",
        "tempo": "2-2-2",
        "notas": "Aguanta 2 s con el codo a 90°."
      },
      {
        "id": "curl_martillo_a",
        "nombre": "Curl martillo",
        "series": 3,
        "medida": "reps",
        "rango": [
          10,
          12
        ],
        "descanso_s": 60,
        "carga": "mancuerna",
        "fig": "curl_martillo",
        "notas": "Codos pegados."
      }
    ],
    "flexiones_pike": [
      {
        "id": "pike_elevado",
        "nombre": "Flexiones pike con pies elevados",
        "series": 5,
        "medida": "reps",
        "rango": [
          4,
          7
        ],
        "descanso_s": 150,
        "carga": "peso_corporal",
        "fig": "flexiones_pike",
        "notas": "Pies en una silla o escalón; cadera alta."
      },
      {
        "id": "negativas_hspu",
        "nombre": "Negativas de handstand push-up en pared",
        "series": 4,
        "medida": "reps",
        "rango": [
          3,
          5
        ],
        "descanso_s": 150,
        "carga": "peso_corporal",
        "fig": "handstand_pared",
        "tempo": "5-0-1",
        "notas": "Baja en 5 s hasta un cojín; sube con apoyo."
      }
    ],
    "pseudo_planche": [
      {
        "id": "flexiones_pausa",
        "nombre": "Flexiones con pausa de 2 s abajo",
        "series": 4,
        "medida": "reps",
        "rango": [
          6,
          10
        ],
        "descanso_s": 120,
        "carga": "peso_corporal",
        "fig": "flexiones_arquero",
        "notas": "Pecho a un puño del suelo."
      },
      {
        "id": "flexiones_declinadas",
        "nombre": "Flexiones declinadas",
        "series": 4,
        "medida": "reps",
        "rango": [
          8,
          12
        ],
        "descanso_s": 120,
        "carga": "peso_corporal",
        "fig": "flexiones_arquero",
        "notas": "Pies elevados en una silla."
      }
    ],
    "flexiones_arquero": [
      {
        "id": "flexiones_hindues",
        "nombre": "Flexiones hindúes (dive bomber)",
        "series": 3,
        "medida": "reps",
        "rango": [
          6,
          10
        ],
        "descanso_s": 90,
        "carga": "peso_corporal",
        "fig": "flexiones_pike",
        "notas": "Baja en arco desde pike hasta cobra."
      },
      {
        "id": "flexiones_amplias",
        "nombre": "Flexiones con agarre amplio",
        "series": 3,
        "medida": "reps",
        "rango": [
          10,
          15
        ],
        "descanso_s": 90,
        "carga": "peso_corporal",
        "fig": "flexiones_arquero"
      }
    ],
    "press_unilateral": [
      {
        "id": "press_arnold",
        "nombre": "Press Arnold de pie",
        "series": 3,
        "medida": "reps",
        "rango": [
          8,
          10
        ],
        "descanso_s": 90,
        "carga": "mancuerna",
        "fig": "press_unilateral",
        "notas": "Gira la palma mientras subes."
      },
      {
        "id": "press_pausa",
        "nombre": "Press con pausa a mitad",
        "series": 3,
        "medida": "reps",
        "rango": [
          6,
          8
        ],
        "descanso_s": 90,
        "carga": "mancuerna",
        "fig": "press_unilateral",
        "tempo": "2-1-2"
      }
    ],
    "triceps_overhead": [
      {
        "id": "patada_triceps",
        "nombre": "Patada de tríceps inclinado",
        "series": 3,
        "medida": "reps",
        "rango": [
          12,
          15
        ],
        "descanso_s": 60,
        "carga": "mancuerna",
        "fig": "remo_unilateral",
        "notas": "Codo fijo junto al torso."
      },
      {
        "id": "diamante_lentas",
        "nombre": "Flexiones diamante lentas",
        "series": 3,
        "medida": "reps",
        "rango": [
          8,
          12
        ],
        "descanso_s": 60,
        "carga": "peso_corporal",
        "fig": "diamante",
        "tempo": "3-0-1"
      }
    ],
    "handstand_pared": [
      {
        "id": "handstand_pecho",
        "nombre": "Parada de manos mirando a la pared",
        "series": 4,
        "medida": "s",
        "rango": [
          20,
          40
        ],
        "descanso_s": 90,
        "carga": "peso_corporal",
        "fig": "handstand_pared",
        "habilidad": true,
        "notas": "Pecho hacia la pared: mejor línea."
      },
      {
        "id": "caminata_pared",
        "nombre": "Caminata de pared",
        "series": 3,
        "medida": "reps",
        "rango": [
          3,
          5
        ],
        "descanso_s": 90,
        "carga": "peso_corporal",
        "fig": "handstand_pared",
        "habilidad": true,
        "notas": "Sube caminando con los pies por la pared y baja controlado."
      }
    ],
    "dominadas_rapidas": [
      {
        "id": "dominadas_pecho",
        "nombre": "Dominadas pecho a la barra",
        "series": 5,
        "medida": "reps",
        "rango": [
          3,
          5
        ],
        "descanso_s": 120,
        "carga": "peso_corporal",
        "fig": "dominadas_rapidas",
        "sustituto_lluvia": "remo_explosivo",
        "requiere_barra": true
      },
      {
        "id": "dominadas_cluster",
        "nombre": "Dominadas en clúster (2+2+2)",
        "series": 4,
        "medida": "reps",
        "rango": [
          6,
          6
        ],
        "descanso_s": 150,
        "carga": "peso_corporal",
        "fig": "dominadas_pronadas",
        "sustituto_lluvia": "remo_unilateral_lento",
        "notas": "3 mini series de 2 con 15 s de pausa.",
        "requiere_barra": true
      }
    ],
    "dominadas_anchas": [
      {
        "id": "dominadas_cerradas",
        "nombre": "Dominadas supinas cerradas",
        "series": 4,
        "medida": "reps",
        "rango": [
          6,
          10
        ],
        "descanso_s": 120,
        "carga": "peso_corporal_lastrable",
        "fig": "dominadas_pronadas",
        "sustituto_lluvia": "remo_inclinado_bilateral",
        "requiere_barra": true
      },
      {
        "id": "dominadas_tuck",
        "nombre": "Dominadas con rodillas al pecho",
        "series": 4,
        "medida": "reps",
        "rango": [
          5,
          8
        ],
        "descanso_s": 120,
        "carga": "peso_corporal",
        "fig": "dominadas_pronadas",
        "sustituto_lluvia": "remo_inclinado_abierto",
        "notas": "Mantén las rodillas arriba: core a tope.",
        "requiere_barra": true
      }
    ],
    "typewriter": [
      {
        "id": "arquero_b",
        "nombre": "Dominadas arquero",
        "series": 3,
        "medida": "reps",
        "rango": [
          3,
          5
        ],
        "descanso_s": 120,
        "carga": "peso_corporal",
        "fig": "dominadas_arquero",
        "sustituto_lluvia": "remo_unilateral_pausa",
        "requiere_barra": true
      },
      {
        "id": "toalla_b",
        "nombre": "Dominadas con toalla",
        "series": 3,
        "medida": "reps",
        "rango": [
          3,
          6
        ],
        "descanso_s": 120,
        "carga": "peso_corporal",
        "fig": "dominadas_pronadas",
        "sustituto_lluvia": "agarre_estatico_mancuernas",
        "requiere_barra": true
      }
    ],
    "isometrica_90": [
      {
        "id": "isometrica_arriba",
        "nombre": "Isométrica arriba (barbilla sobre la barra)",
        "series": 4,
        "medida": "s",
        "rango": [
          5,
          15
        ],
        "descanso_s": 120,
        "carga": "peso_corporal",
        "fig": "isometrica_arriba",
        "sustituto_lluvia": "remo_isometrico",
        "requiere_barra": true
      },
      {
        "id": "isometrica_triple",
        "nombre": "Isométrica en 3 alturas",
        "series": 3,
        "medida": "s",
        "rango": [
          9,
          15
        ],
        "descanso_s": 120,
        "carga": "peso_corporal",
        "fig": "isometrica_90",
        "sustituto_lluvia": "remo_isometrico",
        "notas": "3–5 s arriba, a 90° y abajo.",
        "requiere_barra": true
      }
    ],
    "hollow_hold_j": [
      {
        "id": "plank_j",
        "nombre": "Plank RKC",
        "series": 3,
        "medida": "s",
        "rango": [
          20,
          30
        ],
        "descanso_s": 90,
        "carga": "peso_corporal",
        "fig": "plank_rkc"
      },
      {
        "id": "hollow_rocks_j",
        "nombre": "Hollow rocks",
        "series": 3,
        "medida": "reps",
        "rango": [
          15,
          20
        ],
        "descanso_s": 90,
        "carga": "peso_corporal",
        "fig": "hollow_rocks"
      }
    ],
    "encogimientos_escap": [
      "encogimientos_mancuerna",
      "retracciones_escapulares_pie"
    ],
    "curl_martillo": [
      {
        "id": "curl_supino_b",
        "nombre": "Curl de bíceps supino",
        "series": 3,
        "medida": "reps",
        "rango": [
          10,
          12
        ],
        "descanso_s": 60,
        "carga": "mancuerna",
        "fig": "curl_supino"
      },
      {
        "id": "curl_pausa_b",
        "nombre": "Curl con pausa a 90°",
        "series": 3,
        "medida": "reps",
        "rango": [
          8,
          10
        ],
        "descanso_s": 60,
        "carga": "mancuerna",
        "fig": "curl_supino",
        "tempo": "2-2-2"
      }
    ],
    "flexiones_palmada": [
      {
        "id": "flexiones_despegue",
        "nombre": "Flexiones explosivas (despega las manos)",
        "series": 4,
        "medida": "reps",
        "rango": [
          5,
          8
        ],
        "descanso_s": 120,
        "carga": "peso_corporal",
        "fig": "flexiones_palmada",
        "habilidad": true
      }
    ],
    "flexiones_tempo": [
      {
        "id": "flexiones_333",
        "nombre": "Flexiones 3-3-3",
        "series": 4,
        "medida": "reps",
        "rango": [
          6,
          10
        ],
        "descanso_s": 90,
        "carga": "peso_corporal",
        "fig": "flexiones_tempo",
        "tempo": "3-3-3",
        "notas": "3 s abajo, 3 s de pausa, 3 s arriba."
      },
      {
        "id": "declinadas_b",
        "nombre": "Flexiones declinadas",
        "series": 4,
        "medida": "reps",
        "rango": [
          8,
          12
        ],
        "descanso_s": 90,
        "carga": "peso_corporal",
        "fig": "flexiones_arquero"
      }
    ],
    "pike_pausa": [
      {
        "id": "pike_elevado_b",
        "nombre": "Flexiones pike con pies elevados",
        "series": 4,
        "medida": "reps",
        "rango": [
          5,
          8
        ],
        "descanso_s": 90,
        "carga": "peso_corporal",
        "fig": "flexiones_pike"
      },
      {
        "id": "hindues_b",
        "nombre": "Flexiones hindúes",
        "series": 4,
        "medida": "reps",
        "rango": [
          6,
          10
        ],
        "descanso_s": 90,
        "carga": "peso_corporal",
        "fig": "flexiones_pike"
      }
    ],
    "diamante": [
      {
        "id": "flexiones_cerradas",
        "nombre": "Flexiones con manos cerradas",
        "series": 3,
        "medida": "reps",
        "rango": [
          10,
          15
        ],
        "descanso_s": 60,
        "carga": "peso_corporal",
        "fig": "diamante"
      },
      {
        "id": "patada_triceps_b",
        "nombre": "Patada de tríceps inclinado",
        "series": 3,
        "medida": "reps",
        "rango": [
          12,
          15
        ],
        "descanso_s": 60,
        "carga": "mancuerna",
        "fig": "remo_unilateral"
      }
    ],
    "laterales": [
      {
        "id": "laterales_parciales",
        "nombre": "Elevaciones laterales parciales (rango alto)",
        "series": 4,
        "medida": "reps",
        "rango": [
          15,
          20
        ],
        "descanso_s": 60,
        "carga": "mancuerna",
        "fig": "laterales"
      },
      {
        "id": "laterales_lentas",
        "nombre": "Elevaciones laterales lentas",
        "series": 4,
        "medida": "reps",
        "rango": [
          10,
          12
        ],
        "descanso_s": 60,
        "carga": "mancuerna",
        "fig": "laterales",
        "tempo": "2-1-3"
      }
    ],
    "handstand_toques": [
      {
        "id": "handstand_b",
        "nombre": "Parada de manos en pared",
        "series": 3,
        "medida": "s",
        "rango": [
          30,
          60
        ],
        "descanso_s": 90,
        "carga": "peso_corporal",
        "fig": "handstand_pared",
        "habilidad": true
      },
      {
        "id": "caminata_b",
        "nombre": "Caminata de pared",
        "series": 3,
        "medida": "reps",
        "rango": [
          3,
          5
        ],
        "descanso_s": 90,
        "carga": "peso_corporal",
        "fig": "handstand_pared",
        "habilidad": true
      }
    ],
    "colgado_activo": [
      {
        "id": "colgado_toalla",
        "nombre": "Colgado con toalla",
        "series": 3,
        "medida": "s",
        "rango": [
          20,
          40
        ],
        "descanso_s": 90,
        "carga": "peso_corporal",
        "fig": "colgado_activo",
        "sustituto_lluvia": "agarre_estatico_mancuernas",
        "requiere_barra": true
      },
      {
        "id": "colgado_un_brazo",
        "nombre": "Colgado a un brazo asistido",
        "series": 3,
        "medida": "s",
        "rango": [
          10,
          20
        ],
        "descanso_s": 90,
        "carga": "peso_corporal",
        "fig": "colgado_activo",
        "por_lado": true,
        "sustituto_lluvia": "agarre_estatico_mancuernas",
        "notas": "La otra mano sujeta una toalla para ayudar.",
        "requiere_barra": true
      }
    ],
    "hollow_hold": [
      {
        "id": "hollow_largo",
        "nombre": "Hollow hold con brazos extendidos",
        "series": 3,
        "medida": "s",
        "rango": [
          20,
          40
        ],
        "descanso_s": 90,
        "carga": "peso_corporal",
        "fig": "hollow_hold"
      }
    ],
    "plank_rkc": [
      {
        "id": "plancha_toques_s",
        "nombre": "Plancha alta con toques de hombro",
        "series": 3,
        "medida": "reps",
        "rango": [
          16,
          24
        ],
        "descanso_s": 90,
        "carga": "peso_corporal",
        "fig": "toques_hombro"
      }
    ],
    "lsit_suelo": [
      {
        "id": "tuck_sit",
        "nombre": "L-sit con rodillas al pecho",
        "series": 4,
        "medida": "s",
        "rango": [
          10,
          20
        ],
        "descanso_s": 90,
        "carga": "peso_corporal",
        "fig": "lsit_suelo"
      },
      {
        "id": "v_ups_s",
        "nombre": "V-ups",
        "series": 4,
        "medida": "reps",
        "rango": [
          8,
          12
        ],
        "descanso_s": 90,
        "carga": "peso_corporal",
        "fig": "v_ups"
      }
    ],
    "plancha_lateral": [
      {
        "id": "lateral_cadera_s",
        "nombre": "Plancha lateral con elevación de cadera",
        "series": 3,
        "medida": "reps",
        "rango": [
          8,
          12
        ],
        "descanso_s": 60,
        "carga": "peso_corporal",
        "fig": "plancha_lateral_cadera",
        "por_lado": true
      }
    ],
    "elevaciones_colgado": [
      {
        "id": "rodillas_colgado",
        "nombre": "Rodillas al pecho colgado",
        "series": 4,
        "medida": "reps",
        "rango": [
          10,
          15
        ],
        "descanso_s": 90,
        "carga": "peso_corporal",
        "fig": "elevaciones_colgado",
        "sustituto_lluvia": "elevaciones_tumbado",
        "requiere_barra": true
      },
      "elevaciones_tumbado"
    ],
    "limpiaparabrisas_suelo": [
      {
        "id": "bicicleta_s",
        "nombre": "Bicicleta lenta",
        "series": 3,
        "medida": "reps",
        "rango": [
          20,
          30
        ],
        "descanso_s": 60,
        "carga": "peso_corporal",
        "fig": "bicicleta"
      },
      {
        "id": "dead_bug_s",
        "nombre": "Dead bug",
        "series": 3,
        "medida": "reps",
        "rango": [
          8,
          12
        ],
        "descanso_s": 60,
        "carga": "peso_corporal",
        "fig": "dead_bug",
        "por_lado": true
      }
    ],
    "hollow_rocks": [
      {
        "id": "v_ups_r",
        "nombre": "V-ups",
        "series": 3,
        "medida": "reps",
        "rango": [
          8,
          12
        ],
        "descanso_s": 60,
        "carga": "peso_corporal",
        "fig": "v_ups"
      },
      {
        "id": "crunch_inv_s",
        "nombre": "Crunch inverso",
        "series": 3,
        "medida": "reps",
        "rango": [
          12,
          15
        ],
        "descanso_s": 60,
        "carga": "peso_corporal",
        "fig": "crunch_inverso"
      }
    ],
    "granjero": [
      {
        "id": "granjero_puntillas",
        "nombre": "Paseo del granjero de puntillas",
        "series": 4,
        "medida": "s",
        "rango": [
          30,
          40
        ],
        "descanso_s": 60,
        "carga": "mancuerna",
        "fig": "granjero"
      }
    ],
    "maleta": [
      {
        "id": "maleta_pausas",
        "nombre": "Paseo de maleta con pausas",
        "series": 3,
        "medida": "s",
        "rango": [
          30,
          40
        ],
        "descanso_s": 60,
        "carga": "mancuerna",
        "fig": "maleta",
        "por_lado": true
      }
    ],
    "overhead_carry": [
      {
        "id": "overhead_hold",
        "nombre": "Sujeción estática sobre la cabeza",
        "series": 3,
        "medida": "s",
        "rango": [
          30,
          45
        ],
        "descanso_s": 60,
        "carga": "mancuerna",
        "fig": "overhead_carry",
        "por_lado": true
      }
    ],
    "curl_muneca": [
      "agarre_estatico_mancuernas"
    ]
  },
  "variacion": {
    "nota": "Los dos primeros ejercicios de cada misión (principales) cambian cada ciclo; el resto, según la frecuencia elegida en Ajustes."
  },
  "rangos_ninja": [
    {
      "id": "estudiante",
      "nombre": "Estudiante de la academia",
      "xp": 0,
      "examen": {}
    },
    {
      "id": "genin",
      "nombre": "Genin",
      "xp": 1500,
      "examen": {
        "test_dominadas": 5,
        "test_flexiones": 15,
        "test_hollow": 20
      }
    },
    {
      "id": "chunin",
      "nombre": "Chūnin",
      "xp": 8000,
      "examen": {
        "test_dominadas": 10,
        "test_flexiones": 30,
        "test_handstand": 30,
        "test_hollow": 45,
        "test_colgado": 45
      }
    },
    {
      "id": "jonin",
      "nombre": "Jōnin",
      "xp": 20000,
      "examen": {
        "test_dominadas": 15,
        "test_flexiones": 40,
        "test_pike": 15,
        "test_handstand": 60,
        "test_hollow": 60,
        "test_colgado": 60
      }
    },
    {
      "id": "jonin_elite",
      "nombre": "Jōnin de élite",
      "xp": 40000,
      "examen": {
        "test_dominadas": 20,
        "test_pike": 20,
        "test_handstand": 75,
        "test_hollow": 75,
        "test_colgado": 75,
        "test_lsit": 20
      }
    },
    {
      "id": "kage",
      "nombre": "Kage",
      "xp": 70000,
      "examen": {
        "test_dominadas": 25,
        "test_pike": 25,
        "test_handstand": 90,
        "test_hollow": 90,
        "test_colgado": 90,
        "test_lsit": 30
      }
    }
  ],
  "xp": {
    "mision": 100,
    "serie": 2,
    "asalto": 10,
    "ronda_abdomen": 5,
    "record": 25,
    "desahogo": 20,
    "emom": 30,
    "lluvia": 15,
    "extra_base": 40,
    "reto": 150,
    "retos_completos": 250,
    "espera_examen_dias": 7,
    "cardio_base": 30,
    "cardio_min": 3
  },
  "rutinas_extra": [
    {
      "id": "munecas",
      "nombre": "Fortalecimiento de muñecas",
      "emoji": "🖐️",
      "desc": "Muñecas fuertes y estables para golpear, apoyar y colgarte.",
      "duracion_min": 12,
      "fuerza": [
        {
          "id": "x_balanceo_munecas",
          "nombre": "Balanceos de muñeca en cuadrupedia",
          "series": 2,
          "medida": "s",
          "rango": [
            30,
            30
          ],
          "descanso_s": 30,
          "carga": "peso_corporal",
          "fig": "balanceo_munecas",
          "notas": "Adelante, atrás y en círculos. Suave."
        },
        {
          "id": "x_curl_muneca",
          "nombre": "Curl de muñeca",
          "series": 3,
          "medida": "reps",
          "rango": [
            15,
            20
          ],
          "descanso_s": 45,
          "carga": "mancuerna",
          "fig": "curl_muneca"
        },
        {
          "id": "x_curl_muneca_inv",
          "nombre": "Curl inverso de muñeca",
          "series": 3,
          "medida": "reps",
          "rango": [
            15,
            20
          ],
          "descanso_s": 45,
          "carga": "mancuerna",
          "fig": "curl_muneca"
        },
        {
          "id": "x_pronacion",
          "nombre": "Pronación y supinación (mancuerna por un extremo)",
          "series": 3,
          "medida": "reps",
          "rango": [
            10,
            12
          ],
          "descanso_s": 45,
          "carga": "mancuerna",
          "fig": "curl_muneca",
          "por_lado": true,
          "notas": "Sujeta la mancuerna por un extremo y gírala despacio."
        },
        {
          "id": "x_desviacion",
          "nombre": "Desviación radial (martillo de muñeca)",
          "series": 3,
          "medida": "reps",
          "rango": [
            12,
            15
          ],
          "descanso_s": 45,
          "carga": "mancuerna",
          "fig": "curl_martillo",
          "por_lado": true
        },
        {
          "id": "x_plancha_punos",
          "nombre": "Plancha sobre puños",
          "series": 3,
          "medida": "s",
          "rango": [
            20,
            30
          ],
          "descanso_s": 45,
          "carga": "peso_corporal",
          "fig": "plancha_punos",
          "notas": "Muñeca recta, nudillos de índice y medio. Sobre colchoneta."
        }
      ],
      "nota": "Si notas dolor articular (no muscular), para. Progresa poco a poco."
    },
    {
      "id": "antebrazos",
      "nombre": "Antebrazos de acero",
      "emoji": "💪",
      "desc": "Volumen y resistencia de antebrazo para un agarre que no se rinde.",
      "duracion_min": 15,
      "fuerza": [
        {
          "id": "x_curl_martillo",
          "nombre": "Curl martillo lento",
          "series": 3,
          "medida": "reps",
          "rango": [
            10,
            12
          ],
          "descanso_s": 60,
          "carga": "mancuerna",
          "fig": "curl_martillo",
          "tempo": "2-1-3"
        },
        {
          "id": "x_curl_inverso",
          "nombre": "Curl inverso (agarre prono)",
          "series": 3,
          "medida": "reps",
          "rango": [
            10,
            12
          ],
          "descanso_s": 60,
          "carga": "mancuerna",
          "fig": "curl_supino"
        },
        {
          "id": "x_colgado",
          "nombre": "Colgado activo",
          "series": 3,
          "medida": "s",
          "rango": [
            30,
            45
          ],
          "descanso_s": 60,
          "carga": "peso_corporal",
          "fig": "colgado_activo",
          "requiere_barra": true,
          "sustituto_lluvia": "agarre_estatico_mancuernas"
        },
        {
          "id": "x_curl_muneca_ant",
          "nombre": "Curl de muñeca",
          "series": 2,
          "medida": "reps",
          "rango": [
            20,
            25
          ],
          "descanso_s": 45,
          "carga": "mancuerna",
          "fig": "curl_muneca"
        },
        {
          "id": "x_granjero",
          "nombre": "Paseo del granjero",
          "series": 3,
          "medida": "s",
          "rango": [
            40,
            45
          ],
          "descanso_s": 60,
          "carga": "mancuerna",
          "fig": "granjero"
        },
        {
          "id": "x_sujecion",
          "nombre": "Sujeción estática pesada",
          "series": 2,
          "medida": "s",
          "rango": [
            45,
            60
          ],
          "descanso_s": 60,
          "carga": "mancuerna",
          "fig": "agarre_estatico_mancuernas"
        }
      ]
    },
    {
      "id": "punos",
      "nombre": "Puños de acero",
      "emoji": "👊",
      "desc": "Nudillos, muñecas y puño alineado para golpear sin lesionarte.",
      "duracion_min": 14,
      "fuerza": [
        {
          "id": "x_plancha_nudillos",
          "nombre": "Plancha sobre nudillos",
          "series": 3,
          "medida": "s",
          "rango": [
            20,
            40
          ],
          "descanso_s": 60,
          "carga": "peso_corporal",
          "fig": "plancha_punos",
          "notas": "Empieza sobre colchoneta o toalla doblada."
        },
        {
          "id": "x_flex_nudillos",
          "nombre": "Flexiones sobre nudillos",
          "series": 3,
          "medida": "reps",
          "rango": [
            5,
            12
          ],
          "descanso_s": 90,
          "carga": "peso_corporal",
          "fig": "flexiones_arquero",
          "notas": "Muñeca recta, apoya índice y medio."
        },
        {
          "id": "x_flex_punos_pausa",
          "nombre": "Flexiones sobre puños con pausa abajo",
          "series": 3,
          "medida": "reps",
          "rango": [
            5,
            8
          ],
          "descanso_s": 90,
          "carga": "peso_corporal",
          "fig": "flexiones_tempo",
          "tempo": "2-2-1"
        },
        {
          "id": "x_cierres",
          "nombre": "Cierres de puño a máxima tensión",
          "series": 3,
          "medida": "reps",
          "rango": [
            20,
            20
          ],
          "descanso_s": 45,
          "carga": "peso_corporal",
          "fig": "agarre_estatico_mancuernas",
          "notas": "Aprieta 1 s y abre del todo."
        },
        {
          "id": "x_alineacion",
          "nombre": "Rectos lentos al saco (alineación de muñeca)",
          "series": 2,
          "medida": "s",
          "rango": [
            60,
            60
          ],
          "descanso_s": 60,
          "carga": "peso_corporal",
          "fig": "combo:1-2",
          "notas": "Lento y preciso: nudillos de índice y medio, muñeca recta. Con vendas."
        }
      ],
      "nota": "Nunca golpees superficies duras para \"endurecer\" los nudillos: el acondicionamiento es progresivo y sobre superficies acolchadas."
    },
    {
      "id": "agarre",
      "nombre": "Agarre de gorila",
      "emoji": "🦍",
      "desc": "Colgarte más tiempo, sujetar más fuerte y no soltar nunca.",
      "duracion_min": 15,
      "fuerza": [
        {
          "id": "x_colgado_toalla",
          "nombre": "Colgado con toalla",
          "series": 3,
          "medida": "s",
          "rango": [
            20,
            40
          ],
          "descanso_s": 90,
          "carga": "peso_corporal",
          "fig": "colgado_activo",
          "requiere_barra": true,
          "sustituto_lluvia": "agarre_estatico_mancuernas"
        },
        {
          "id": "x_colgado_un_brazo",
          "nombre": "Colgado a un brazo asistido",
          "series": 3,
          "medida": "s",
          "rango": [
            10,
            20
          ],
          "descanso_s": 90,
          "carga": "peso_corporal",
          "fig": "colgado_activo",
          "por_lado": true,
          "requiere_barra": true,
          "sustituto_lluvia": "agarre_estatico_mancuernas"
        },
        {
          "id": "x_colgado_max",
          "nombre": "Colgado muerto máximo",
          "series": 2,
          "medida": "s",
          "rango": [
            45,
            90
          ],
          "descanso_s": 120,
          "carga": "peso_corporal",
          "fig": "colgado_activo",
          "requiere_barra": true,
          "sustituto_lluvia": "agarre_estatico_mancuernas"
        },
        {
          "id": "x_pinza",
          "nombre": "Pinza en los extremos de la mancuerna",
          "series": 3,
          "medida": "s",
          "rango": [
            20,
            30
          ],
          "descanso_s": 60,
          "carga": "mancuerna",
          "fig": "agarre_estatico_mancuernas",
          "notas": "Sujétala por los discos o extremos con la punta de los dedos."
        },
        {
          "id": "x_granjero_g",
          "nombre": "Paseo del granjero",
          "series": 3,
          "medida": "s",
          "rango": [
            45,
            45
          ],
          "descanso_s": 60,
          "carga": "mancuerna",
          "fig": "granjero"
        },
        {
          "id": "x_dominadas_toalla",
          "nombre": "Dominadas con toalla",
          "series": 3,
          "medida": "reps",
          "rango": [
            3,
            6
          ],
          "descanso_s": 120,
          "carga": "peso_corporal",
          "fig": "dominadas_pronadas",
          "requiere_barra": true,
          "sustituto_lluvia": "remo_unilateral_lento"
        }
      ]
    },
    {
      "id": "trucos",
      "nombre": "Trucos calisténicos",
      "emoji": "🤸",
      "desc": "Habilidades de control corporal: equilibrio, fuerza y técnica.",
      "duracion_min": 20,
      "fuerza": [
        {
          "id": "x_cuervo",
          "nombre": "Cuervo (crow pose)",
          "series": 4,
          "medida": "s",
          "rango": [
            10,
            30
          ],
          "descanso_s": 60,
          "carga": "peso_corporal",
          "fig": "cuervo",
          "habilidad": true,
          "notas": "Rodillas sobre los codos, mira al frente. Cojín delante de la cara."
        },
        {
          "id": "x_lsit",
          "nombre": "L-sit en el suelo",
          "series": 4,
          "medida": "s",
          "rango": [
            10,
            20
          ],
          "descanso_s": 90,
          "carga": "peso_corporal",
          "fig": "lsit_suelo",
          "habilidad": true
        },
        {
          "id": "x_handstand",
          "nombre": "Parada de manos en pared",
          "series": 4,
          "medida": "s",
          "rango": [
            20,
            45
          ],
          "descanso_s": 90,
          "carga": "peso_corporal",
          "fig": "handstand_pared",
          "habilidad": true
        },
        {
          "id": "x_caminata",
          "nombre": "Caminata de pared",
          "series": 3,
          "medida": "reps",
          "rango": [
            3,
            5
          ],
          "descanso_s": 90,
          "carga": "peso_corporal",
          "fig": "handstand_pared",
          "habilidad": true
        },
        {
          "id": "x_tuck_lean",
          "nombre": "Inclinación de planche (planche lean)",
          "series": 4,
          "medida": "s",
          "rango": [
            10,
            20
          ],
          "descanso_s": 90,
          "carga": "peso_corporal",
          "fig": "pseudo_planche",
          "habilidad": true,
          "notas": "Hombros por delante de las manos, brazos bloqueados."
        },
        {
          "id": "x_pino",
          "nombre": "Pino de cabeza en trípode",
          "series": 3,
          "medida": "s",
          "rango": [
            20,
            40
          ],
          "descanso_s": 60,
          "carga": "peso_corporal",
          "fig": "pino_cabeza",
          "habilidad": true,
          "notas": "Cabeza y manos forman un triángulo. Sobre colchoneta y cerca de una pared. Si tienes molestias cervicales, sáltalo."
        },
        {
          "id": "x_una_mano",
          "nombre": "Flexiones a una mano asistidas",
          "series": 3,
          "medida": "reps",
          "rango": [
            3,
            6
          ],
          "descanso_s": 90,
          "carga": "peso_corporal",
          "fig": "flexiones_arquero",
          "por_lado": true,
          "habilidad": true
        }
      ]
    },
    {
      "id": "core",
      "nombre": "Core de hierro",
      "emoji": "🔥",
      "desc": "Bloque intenso de core para un tronco que no se dobla.",
      "duracion_min": 15,
      "fuerza": [
        {
          "id": "x_hollow",
          "nombre": "Hollow hold",
          "series": 3,
          "medida": "s",
          "rango": [
            30,
            45
          ],
          "descanso_s": 60,
          "carga": "peso_corporal",
          "fig": "hollow_hold"
        },
        {
          "id": "x_vups",
          "nombre": "V-ups",
          "series": 3,
          "medida": "reps",
          "rango": [
            10,
            15
          ],
          "descanso_s": 60,
          "carga": "peso_corporal",
          "fig": "v_ups"
        },
        {
          "id": "x_rodillas_colgado",
          "nombre": "Rodillas al pecho colgado",
          "series": 3,
          "medida": "reps",
          "rango": [
            10,
            15
          ],
          "descanso_s": 60,
          "carga": "peso_corporal",
          "fig": "elevaciones_colgado",
          "requiere_barra": true,
          "sustituto_lluvia": "elevaciones_tumbado"
        },
        {
          "id": "x_lateral",
          "nombre": "Plancha lateral con elevación de cadera",
          "series": 3,
          "medida": "reps",
          "rango": [
            10,
            12
          ],
          "descanso_s": 45,
          "carga": "peso_corporal",
          "fig": "plancha_lateral_cadera",
          "por_lado": true
        },
        {
          "id": "x_mountain",
          "nombre": "Mountain climbers cruzados",
          "series": 3,
          "medida": "reps",
          "rango": [
            20,
            30
          ],
          "descanso_s": 45,
          "carga": "peso_corporal",
          "fig": "mountain"
        },
        {
          "id": "x_rkc",
          "nombre": "Plank RKC",
          "series": 3,
          "medida": "s",
          "rango": [
            20,
            30
          ],
          "descanso_s": 45,
          "carga": "peso_corporal",
          "fig": "plank_rkc"
        }
      ]
    },
    {
      "id": "movilidad",
      "nombre": "Movilidad de hombros",
      "emoji": "🧘",
      "desc": "Descarga y movilidad para hombros sanos tras dominadas y golpes.",
      "duracion_min": 10,
      "fuerza": [
        {
          "id": "x_dislocaciones",
          "nombre": "Dislocaciones con toalla",
          "series": 2,
          "medida": "reps",
          "rango": [
            10,
            12
          ],
          "descanso_s": 30,
          "carga": "peso_corporal",
          "fig": "movilidad_brazos",
          "notas": "Toalla tensa y agarre ancho; pasa de delante a atrás."
        },
        {
          "id": "x_colgado_pasivo",
          "nombre": "Colgado pasivo",
          "series": 3,
          "medida": "s",
          "rango": [
            30,
            30
          ],
          "descanso_s": 30,
          "carga": "peso_corporal",
          "fig": "colgado_activo",
          "requiere_barra": true,
          "sustituto_lluvia": "retracciones_escapulares_pie"
        },
        {
          "id": "x_pecho_marco",
          "nombre": "Estiramiento de pecho en el marco de la puerta",
          "series": 2,
          "medida": "s",
          "rango": [
            30,
            30
          ],
          "descanso_s": 15,
          "carga": "peso_corporal",
          "fig": "retracciones_escapulares_pie",
          "por_lado": true
        },
        {
          "id": "x_rot_externa",
          "nombre": "Rotación externa con mancuerna ligera",
          "series": 2,
          "medida": "reps",
          "rango": [
            15,
            15
          ],
          "descanso_s": 30,
          "carga": "mancuerna",
          "fig": "curl_muneca",
          "por_lado": true,
          "notas": "Codo pegado al costado, gira el antebrazo hacia fuera."
        },
        {
          "id": "x_ytw",
          "nombre": "Y-T-W inclinado",
          "series": 2,
          "medida": "reps",
          "rango": [
            8,
            8
          ],
          "descanso_s": 30,
          "carga": "peso_corporal",
          "fig": "ytw_pie"
        }
      ]
    }
  ],
  "cardio": {
    "nota": "Para quemar extra después de entrenar o en días sin correr. Si vas en frío, calienta 2–3 min. El cardio sí usa piernas: es de cuerpo completo.",
    "met": {
      "hiit": 11,
      "hiit_mod": 7,
      "vigorosa": 7.5,
      "circuito_pc": 6,
      "aerobic_alto": 8,
      "circuito_pesas": 7.5,
      "saco_fuerte": 8.5,
      "saco_suave": 5.8,
      "moderada": 3.8,
      "reposo": 1.3
    },
    "met_fuente": "Compendio de Actividades Físicas 2024: HIIT vigoroso (burpees, escaladores, Tabata) 11,0 · HIIT moderado 7,0 · calistenia vigorosa (jumping jacks, burpees) 7,5 · circuito con peso corporal 6,0 · circuito vigoroso con pesas 7,5 · aeróbic de alto impacto 8,0 · saco a 120 golpes/min 8,5 · saco general 5,8 · reposo 1,3.",
    "rutinas": [
      {
        "id": "tabata",
        "emoji": "⚡",
        "nombre": "Tabata del Relámpago",
        "desc": "4 bloques Tabata: 20 s a tope y 10 s de pausa, 8 veces cada uno. Corto y brutal.",
        "nivel": "Duro",
        "impacto": "alto",
        "equipo": [],
        "formato": "tabata",
        "trabajo_s": 20,
        "descanso_s": 10,
        "rondas": 8,
        "descanso_bloque_s": 60,
        "bloques": [
          {
            "nombre": "Burpees",
            "met": "hiit"
          },
          {
            "nombre": "Escaladores",
            "met": "hiit"
          },
          {
            "nombre": "Jumping jacks",
            "met": "hiit"
          },
          {
            "nombre": "Rodillas altas",
            "met": "hiit"
          }
        ]
      },
      {
        "id": "cuerda",
        "emoji": "🪢",
        "nombre": "Cuerda Fantasma",
        "desc": "Saltos como si tuvieras cuerda, girando las muñecas. El cardio clásico del boxeador, sin cuerda.",
        "nivel": "Medio",
        "impacto": "alto",
        "equipo": [],
        "formato": "intervalos",
        "rondas": 3,
        "trabajo_s": 40,
        "descanso_s": 20,
        "descanso_ronda_s": 60,
        "ejercicios": [
          {
            "nombre": "Saltos básicos (cuerda)",
            "met": "aerobic_alto"
          },
          {
            "nombre": "Boxer skip",
            "met": "aerobic_alto"
          },
          {
            "nombre": "Rodillas altas con cuerda",
            "met": "aerobic_alto",
            "fig": "rodillas_altas"
          },
          {
            "nombre": "Doble rebote rápido",
            "met": "aerobic_alto"
          },
          {
            "nombre": "Sprint de saltos",
            "met": "aerobic_alto",
            "fig": "saltar_cuerda"
          }
        ]
      },
      {
        "id": "saco_infierno",
        "emoji": "🥊",
        "nombre": "Saco Infierno",
        "desc": "10 rondas de 30 s de ráfaga de rectos y 30 s de rebote con jab, sin descanso. Remate de 60 s.",
        "nivel": "Duro",
        "impacto": "medio",
        "equipo": [
          "saco"
        ],
        "formato": "intervalos",
        "rondas": 10,
        "descanso_s": 0,
        "descanso_ronda_s": 0,
        "ejercicios": [
          {
            "nombre": "Ráfaga de rectos",
            "met": "saco_fuerte",
            "s": 30,
            "tipo": "rafaga",
            "sombra": {
              "nombre": "Ráfaga de rectos en sombra",
              "met": "hiit_mod",
              "fig": "golpes_rapidos"
            }
          },
          {
            "nombre": "Rebote con jab",
            "met": "saco_suave",
            "s": 30,
            "activo": true,
            "sombra": {
              "nombre": "Rebote con jab en sombra",
              "met": "moderada",
              "fig": "sombra_desplazamiento"
            }
          }
        ],
        "remate": {
          "nombre": "Remate: golpea sin parar",
          "met": "saco_fuerte",
          "s": 60,
          "tipo": "rafaga",
          "fig": "rafaga_rectos",
          "sombra": {
            "nombre": "Remate en sombra: sin parar",
            "met": "hiit_mod",
            "fig": "golpes_rapidos"
          }
        }
      },
      {
        "id": "forja",
        "emoji": "⚒️",
        "nombre": "Forja de Hierro",
        "desc": "Circuito con una o dos mancuernas de 6–12 kg, todo de pie. Fuerza y pulmones a la vez.",
        "nivel": "Duro",
        "impacto": "bajo",
        "equipo": [
          "mancuernas"
        ],
        "formato": "intervalos",
        "rondas": 4,
        "trabajo_s": 40,
        "descanso_s": 20,
        "descanso_ronda_s": 60,
        "ejercicios": [
          {
            "nombre": "Swing con mancuerna",
            "met": "circuito_pesas"
          },
          {
            "nombre": "Thruster",
            "met": "circuito_pesas"
          },
          {
            "nombre": "Cargada y press",
            "met": "circuito_pesas"
          },
          {
            "nombre": "Remo alto",
            "met": "circuito_pesas"
          },
          {
            "nombre": "Marcha del granjero rápida",
            "met": "circuito_pesas",
            "fig": "granjero"
          }
        ],
        "nota": "Espalda neutra en el swing: el impulso sale de la cadera, no de los brazos."
      },
      {
        "id": "emom_kage",
        "emoji": "⏱",
        "nombre": "EMOM del Kage",
        "desc": "16 minutos. Cada minuto una tarea; lo que sobra del minuto es tu descanso.",
        "nivel": "Duro",
        "impacto": "alto",
        "equipo": [
          "mancuernas"
        ],
        "formato": "emom",
        "minutos": 16,
        "tareas": [
          {
            "nombre": "8 burpees",
            "met": "vigorosa"
          },
          {
            "nombre": "30 escaladores (total)",
            "met": "vigorosa"
          },
          {
            "nombre": "6 sprawls",
            "met": "vigorosa"
          },
          {
            "nombre": "12 swings con mancuerna",
            "met": "circuito_pesas"
          }
        ]
      },
      {
        "id": "escalera",
        "emoji": "🪜",
        "nombre": "Escalera de Burpees",
        "desc": "1 burpee, luego 2, luego 3… hasta 10 (55 en total). Toca «Hecho» en cada escalón.",
        "nivel": "Duro",
        "impacto": "alto",
        "equipo": [],
        "formato": "escalera",
        "ejercicio": {
          "nombre": "Burpees",
          "met": "vigorosa"
        },
        "desde": 1,
        "hasta": 10,
        "descanso_s": 10
      },
      {
        "id": "sigilo",
        "emoji": "🤫",
        "nombre": "Sigilo",
        "desc": "Sin saltos: no molestas a los vecinos y cuidas rodillas y tobillos. Igual se suda.",
        "nivel": "Medio",
        "impacto": "bajo",
        "equipo": [],
        "formato": "intervalos",
        "rondas": 3,
        "trabajo_s": 45,
        "descanso_s": 15,
        "descanso_ronda_s": 60,
        "ejercicios": [
          {
            "nombre": "Marcha alta con golpes arriba",
            "met": "circuito_pc"
          },
          {
            "nombre": "Sentadilla + cros",
            "met": "circuito_pc"
          },
          {
            "nombre": "Escaladores lentos",
            "met": "circuito_pc"
          },
          {
            "nombre": "Burpee sin salto",
            "met": "circuito_pc"
          },
          {
            "nombre": "Golpes rápidos al frente",
            "met": "circuito_pc"
          },
          {
            "nombre": "Patinador sin salto",
            "met": "circuito_pc"
          }
        ]
      },
      {
        "id": "tormenta",
        "emoji": "🌪️",
        "nombre": "Sombra Tormenta",
        "desc": "Sombra con desplazamientos y sprawls. Ideal para días de lluvia: sin saco ni barra.",
        "nivel": "Medio",
        "impacto": "medio",
        "equipo": [],
        "formato": "intervalos",
        "rondas": 6,
        "descanso_s": 0,
        "descanso_ronda_s": 0,
        "ejercicios": [
          {
            "nombre": "Sombra con desplazamiento",
            "met": "hiit_mod",
            "s": 90
          },
          {
            "nombre": "Sprawls",
            "met": "hiit",
            "s": 20
          },
          {
            "nombre": "Descanso activo: respira y mueve los pies",
            "met": "moderada",
            "s": 30,
            "activo": true,
            "fig": "saltar_cuerda"
          }
        ]
      }
    ],
    "pool": [
      {
        "nombre": "Burpees",
        "met": "hiit",
        "impacto": "alto"
      },
      {
        "nombre": "Escaladores",
        "met": "hiit",
        "impacto": "alto"
      },
      {
        "nombre": "Jumping jacks",
        "met": "vigorosa",
        "impacto": "alto"
      },
      {
        "nombre": "Rodillas altas",
        "met": "hiit",
        "impacto": "alto"
      },
      {
        "nombre": "Saltos básicos (cuerda)",
        "met": "aerobic_alto",
        "impacto": "alto"
      },
      {
        "nombre": "Boxer skip",
        "met": "aerobic_alto",
        "impacto": "alto"
      },
      {
        "nombre": "Sprawls",
        "met": "hiit",
        "impacto": "alto"
      },
      {
        "nombre": "Marcha alta con golpes arriba",
        "met": "circuito_pc",
        "impacto": "bajo"
      },
      {
        "nombre": "Sentadilla + cros",
        "met": "circuito_pc",
        "impacto": "bajo"
      },
      {
        "nombre": "Burpee sin salto",
        "met": "circuito_pc",
        "impacto": "bajo"
      },
      {
        "nombre": "Golpes rápidos al frente",
        "met": "circuito_pc",
        "impacto": "bajo"
      },
      {
        "nombre": "Patinador sin salto",
        "met": "circuito_pc",
        "impacto": "bajo"
      },
      {
        "nombre": "Escaladores lentos",
        "met": "circuito_pc",
        "impacto": "bajo"
      },
      {
        "nombre": "Sombra con desplazamiento",
        "met": "hiit_mod",
        "impacto": "bajo"
      },
      {
        "nombre": "Ráfaga de rectos al saco",
        "met": "saco_fuerte",
        "impacto": "bajo",
        "equipo": "saco"
      },
      {
        "nombre": "Rebote con jab al saco",
        "met": "saco_suave",
        "impacto": "bajo",
        "equipo": "saco"
      },
      {
        "nombre": "Swing con mancuerna",
        "met": "circuito_pesas",
        "impacto": "bajo",
        "equipo": "mancuernas"
      },
      {
        "nombre": "Thruster",
        "met": "circuito_pesas",
        "impacto": "bajo",
        "equipo": "mancuernas"
      },
      {
        "nombre": "Cargada y press",
        "met": "circuito_pesas",
        "impacto": "bajo",
        "equipo": "mancuernas"
      },
      {
        "nombre": "Remo alto",
        "met": "circuito_pesas",
        "impacto": "bajo",
        "equipo": "mancuernas"
      }
    ]
  }
};
const APP_VERSION = '3.0.0-rc.1';
const LS_KEY = 'shinobi.v1';

