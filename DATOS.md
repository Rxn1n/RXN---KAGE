[RXN KAGE 3.0 Stable](../README.md) / Datos y recuperación

# Conserva tu historial

KAGE guarda el progreso en el navegador o en la instalación que utilizas. No hay cuenta ni sincronización automática entre dispositivos. Para trasladar tus datos utiliza una copia JSON.

## Antes de actualizar

1. Termina la misión o guarda el trabajo realizado. Cierra los relojes pendientes y las otras pestañas de KAGE.
2. En la versión anterior, abre **Ajustes → Tus datos → Exportar JSON**. En la versión 3.0 también puedes pulsar **Exportar copia JSON** en la primera tarjeta de Ajustes.
3. Guarda el archivo en una carpeta privada fuera del almacenamiento de la app. Comprueba que puedes localizarlo y que tiene contenido.
4. Anota la fecha de la última misión y una marca que recuerdes. Te servirán para verificar la actualización.
5. Abre la nueva versión desde el mismo navegador, perfil y dirección que utilizabas. Si entrenabas desde un icono instalado, vuelve a abrir ese icono.
6. Comprueba **Ajustes → RXN KAGE 3.0.0 → Estable** y revisa **Progreso → Historial**. Si ves tu historial correcto, ya terminaste.

La versión 3.0 conserva la clave local `shinobi.v1` de la 2.3. El sitio puede adaptar los registros que encuentra en el mismo almacenamiento. Un cambio de navegador, perfil, dominio, protocolo o puerto puede abrir un historial distinto. El archivo HTML y la app instalada también pueden tener almacenes separados.

> [!WARNING]
> Si aparece un historial vacío, conserva la instalación anterior. No borres los datos del sitio ni desinstales la app para intentar recuperar una copia. Primero comprueba dónde se guardó el último entrenamiento.

## Cambiar de dispositivo o importar una copia

1. En el dispositivo anterior, exporta el JSON y pásalo al nuevo por un medio privado.
2. Abre KAGE en el destino. Si allí ya hay entrenamientos, expórtalos en **otro archivo** antes de continuar.
3. En **Ajustes → Tus datos → Importar JSON**, elige tu archivo.
4. Revisa el número de misiones y actividades que muestra la confirmación. Si no coincide con lo esperado, cancela y comprueba la copia.
5. Pulsa **Reemplazar** solo si quieres sustituir el contenido actual. Abre el historial y compara una fecha, una serie y el rango con los anteriores.

**La importación reemplaza los datos del destino y no combina historiales.** KAGE comprueba el formato y rechaza, entre otros problemas, fechas imposibles, identificadores repetidos de misiones o actividades y series incompletas. Usa únicamente copias de confianza.

## Qué guarda cada formato

| Formato | Para qué sirve | Límites |
| --- | --- | --- |
| JSON manual | Recuperar el plan, ajustes exportables, rango, sesiones, actividades, marcas y rondas de reacción guardadas. Puede incluir una misión abierta. | Excluye los relojes en curso, el diario de sensaciones, la clave de YouTube, la música y las grabaciones. |
| Copia local automática | Restaurar una instantánea reciente desde el mismo almacenamiento. | Excluye también la misión abierta. Desaparece si se borra el almacenamiento del sitio. |
| CSV | Consultar las series en Excel u otra hoja de cálculo desde **Ajustes → Tus datos → Exportar series a CSV (Excel)**. | No sirve para restaurar KAGE. |
| PDF | Conservar el informe de **Progreso → Balance → Guardar PDF**. | Contiene un resumen del periodo. No es una copia importable. |

Las notas de una sesión y otras valoraciones pueden contener información personal. Las copias antiguas también pueden incluir una clave de YouTube. Mantén las exportaciones fuera del repositorio, los reportes de errores y las carpetas públicas.

## Copias automáticas locales

En **Ajustes → Copias automáticas locales** puedes comprobar si están activadas, pulsar **Copiar ahora** o elegir **Restaurar** junto a una fecha.

Hay tres espacios rotativos. Cuando la función está activa, el primer guardado del día con registros genera una copia. Forzar otra el mismo día puede sustituir la de esa fecha. Antes de restaurar, exporta lo que quieras conservar.

Al descartar o borrar una misión, el cardio que ya se había registrado se conserva como actividad independiente. Esto también se aplica a una copia automática que deja fuera la misión abierta.

## Si algo falla

| Lo que ves | Qué hacer |
| --- | --- |
| **El historial cambió en otra pestaña** | Pulsa **Exportar esta vista** si quieres conservar los cambios pendientes. Después usa **Recargar** para ver lo que se guardó. Compara las dos versiones antes de importar nada. |
| **Cambios sin guardar** | Conserva la pestaña abierta, exporta una copia y revisa el espacio disponible. Vuelve a intentar el guardado y comprueba el historial. |
| **Historial sin leer** | Usa **Rescatar datos originales**. Guarda ese archivo por separado antes de restaurar una copia válida. |
| **Copia inválida** | Verifica que elegiste un JSON exportado por KAGE. Conserva el original y prueba una copia anterior si la tienes. |
| La app se cerró durante un bloque | Vuelve a la sesión y busca **Reanudar**. Puede faltar el tiempo transcurrido desde el último guardado. Los descansos conservan su hora de fin. |
| El historial está en el navegador pero falta en el icono instalado | Exporta en la vista donde figuran los datos e importa desde la instalación que usarás. |
| Ves una actualización pendiente | Termina la misión y los relojes. Después usa **Actualizar** o **Recargar** cuando se ofrezca. Si vienes de una beta, sigue primero los pasos de esta guía. |

## Privacidad y funciones opcionales

El historial permanece en el dispositivo salvo cuando decides exportarlo o compartirlo. El alojamiento recibe las solicitudes de los archivos de la web. Los vídeos de YouTube y el reconocimiento de voz pueden utilizar servicios externos. Los permisos, el micrófono y la reproducción en segundo plano dependen del navegador y del dispositivo.

[Volver al README](../README.md) · [Probar una restauración sin tocar tus datos](./PRUEBAS.md)

