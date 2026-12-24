<div align="center">
  <img src="./icon-512.png" alt="Emblema de RXN KAGE" width="104">

  <h1>RXN KAGE</h1>
  <p><strong>3.0 Stable · Tu dojo de bolsillo</strong></p>
  <p>Organiza tu semana, sigue cada bloque con el reloj y compara tus entrenamientos.</p>
  <p><a href="https://rxn1n.github.io/RXN---KAGE/"><strong>Abrir la app</strong></a> · <a href="./docs/GUIA.md">Guía de uso</a> · <a href="./docs/DATOS.md">Copias y recuperación</a> · <a href="./CHANGELOG.md">Novedades</a></p>
</div>

---

RXN KAGE es una aplicación web instalable para entrenar en casa. En los días de fuerza, la misión empieza con el calentamiento y sigue este orden.

**Fuerza → Boxeo en saco o sombra → Cuerda o pasos sin salto → Abdomen → Resumen**

Puedes guardar una misión parcial, consultar el historial y retomar un reloj pendiente. El progreso se guarda en el dispositivo, sin cuenta ni sincronización en la nube.

> [!IMPORTANT]
> **Antes de actualizar**, [exporta tu historial](./docs/DATOS.md#antes-de-actualizar). Abre la web desde el mismo navegador o icono y comprueba en **Ajustes** que la tarjeta superior muestre **RXN KAGE 3.0.0** y **Estable**.

## Instalar en el teléfono

1. Abre [RXN KAGE](https://rxn1n.github.io/RXN---KAGE/) con conexión a internet.
2. Añade la app a tu pantalla de inicio siguiendo la fila de tu dispositivo.
3. Ábrela desde el icono. En **Ajustes**, espera a que aparezca **Recursos presentes**.
4. Sin una misión en curso, cierra la app, activa el modo avión y vuelve a abrirla. Si ves **Hoy** y puedes entrar en **Entrenar**, el arranque sin conexión funciona en ese dispositivo. Desactiva el modo avión al terminar.

| Dispositivo | Pasos en el navegador |
| --- | --- |
| [iPhone · Safari](https://support.apple.com/es-es/guide/iphone/iph42ab2f3a7/ios) | **Compartir → Añadir a pantalla de inicio**. Activa **Abrir como app web** si aparece y toca **Añadir**. |
| [Android · Chrome](https://support.google.com/chrome/answer/9658361?hl=es&co=GENIE.Platform%3DAndroid) | Abre **⋮ → Instalar y crear acceso directo → Instalar**. Según la versión, puedes ver **Instalar aplicación** directamente. |

El reloj y las rutinas usan recursos locales. YouTube y algunas funciones de voz pueden necesitar internet. Si tienes el HTML autónomo, puedes abrirlo directamente para probar la app. Para instalarla y recibir actualizaciones, usa la web publicada.

## Tu primera misión

1. En **Hoy → Semana en casa**, revisa el calendario. Si tienes otro plan y quieres cambiarlo, pulsa **Usar semana en casa**.
2. En **Hoy → ¿Cómo estás?**, registra cómo te sientes. Si hoy toca descanso, puedes pulsar **Registrar descanso**.
3. Cuando aparezca **Preparar rutina**, revisa el material y las alternativas. En los días de fuerza, toca **Empezar misión**.
4. Abre **KAGE Coach → Modo inmersivo** para seguir los bloques. Registra las series que completes. El siguiente reloj empieza cuando tú lo indicas.
5. En **Resumen**, revisa los registros y pulsa **Guardar misión**. Encuéntrala en **Progreso → Historial**.

> [!TIP]
> Para probar la pantalla y el reloj sin crear una misión, ve a **Ajustes → Prueba del dispositivo → Probar reloj · 20 s**. Puedes girar el teléfono, pausar y continuar. El ensayo no suma XP.

## Dónde está cada función

| Pestaña | Qué puedes hacer |
| --- | --- |
| **Hoy** | Consultar la semana, elegir un objetivo de cuatro semanas, abrir el Estudio 3D y practicar reacción. |
| **Entrenar** | Explorar el catálogo de misiones, las rutinas extra y las opciones de cardio. |
| **Shinobi** | Personalizar el avatar y consultar el rango, los atributos y los logros. |
| **Progreso** | Revisar el historial, comparar periodos en KAGE LAB y guardar el balance en PDF. |
| **Ajustes** | Ver la versión, probar el dispositivo, configurar los controles y exportar o restaurar datos. |

**Cambiar de teléfono.** En el dispositivo anterior, entra en **Ajustes → Exportar copia JSON**. Guarda el archivo en privado. En el nuevo, abre **Ajustes → Tus datos → Importar JSON**. La importación sustituye el historial del destino. [Qué incluye cada copia](./docs/DATOS.md).

## Probar el proyecto en tu computadora

Descarga el ZIP del proyecto y descomprímelo. Abre una terminal en la carpeta que contiene `index.html` y `js/`. Con Python 3 ejecuta uno de estos comandos.

**Windows**

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

Si Windows reconoce el lanzador `py` en lugar de `python`, usa `py -m http.server 8000 --bind 127.0.0.1`.

**macOS o Linux**

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Abre [http://127.0.0.1:8000/](http://127.0.0.1:8000/) en esa computadora. Detén el servidor con `Ctrl+C`. También sirve cualquier servidor de archivos estáticos. La app funciona sin instalar paquetes de npm.

## Documentación del proyecto

| Si quieres… | Abre |
| --- | --- |
| Configurar el equipo, entender el ciclo y seguir una sesión | [Guía de entrenamiento y controles](./docs/GUIA.md) |
| Migrar desde 2.3, restaurar una copia o resolver un error | [Datos y recuperación](./docs/DATOS.md) |
| Actualizar el repositorio, configurar Pages o generar el HTML | [Publicación y desarrollo](./docs/PUBLICACION.md) |
| Comprobar la instalación, los relojes y el modo sin conexión | [Pruebas de la versión estable](./docs/PRUEBAS.md) |
| Consultar qué cambió desde la versión anterior | [Notas de la versión 3.0.0](./RELEASE.md) · [Historial de cambios](./CHANGELOG.md) |

El proyecto usa HTML, CSS y JavaScript. El ZIP ya viene preparado para publicarse. Conserva **toda la carpeta `js/`** junto a `index.html`, la hoja de estilos, el manifiesto, el servicio de caché y los iconos.

---

<div align="center">
  <a href="https://github.com/Rxn1n/RXN---KAGE">RXN KAGE</a> · <a href="https://github.com/Rxn1n">@Rxn1n</a>
</div>

