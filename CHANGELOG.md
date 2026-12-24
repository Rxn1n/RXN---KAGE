[RXN KAGE](./README.md) / Historial de cambios

# Cambios de RXN KAGE

## 3.0.0 · Stable

- La app muestra la versión 3.0.0 en Ajustes. La tarjeta toma el número del mismo valor que las exportaciones JSON.
- Se renueva la caché de la aplicación manteniendo la clave local `shinobi.v1`, el formato de las copias y el plan de entrenamiento.
- La documentación incluye los pasos para actualizar, comprobar la instalación y preparar la publicación.
- La suite comprueba que el título, el número de versión, la etiqueta estable y la clave de almacenamiento coincidan en las dos distribuciones.

[Notas de la versión](./RELEASE.md) · [Pruebas de instalación](./docs/PRUEBAS.md)

## 3.0.0-rc.1 · Primera candidata

Esta candidata introdujo las comprobaciones de actualización y uso móvil que se mantienen en la versión estable.

### Cambios visibles

- Tarjeta de versión en Ajustes con modo de apertura, estado de la caché, cantidad de misiones y actividades, y acceso a la copia JSON.
- Aviso de actualización que permite terminar la sesión antes de recargar. Si otra pestaña activa la nueva versión, la pestaña de entrenamiento conserva el control de la recarga.
- Ajustes de distribución en pantallas estrechas, avisos de guardado y controles de la prueba del dispositivo.

### Cambios para mantenimiento

- Caché identificada por ruta y compilación. El diagnóstico comprueba que estén presentes los recursos de la versión abierta.
- `preparar.cjs` genera la lista de recursos, el identificador de compilación y, opcionalmente, el HTML autónomo.
- La suite comprueba nueve escenarios de instalación y actualización, además del funcionamiento modular y portátil.
- Documentación reorganizada en [uso](./docs/GUIA.md), [datos](./docs/DATOS.md), [publicación](./docs/PUBLICACION.md) y [pruebas](./docs/PRUEBAS.md).

## Recorrido de la serie 3.0

| Etapa | Cambios principales |
| --- | --- |
| Beta 15 | Detección de cambios entre pestañas, comprobación de copias, recuperación ante fallos de borrado y recuento de asaltos completos. |
| Beta 14 | Perfiles Equilibrado, Fluido y Ahorro, controles para la mano izquierda y ajustes de presentación móvil. |
| Beta 13 | Señal, Dirección y Precisión con comparación por método de entrada. |
| Beta 12 | Estudio 3D con giro, vista por postura y referencias musculares. |
| Beta 11 | Mi ciclo con cuatro prioridades, dos ritmos y valoraciones. |
| Beta 10 | KAGE LAB con periodos de 7, 28 y 84 días. |
| Beta 9 | KAGE Coach en modo inmersivo y valoración por bloque. |
| Beta 8 | Semana en casa, material por sesión, días de descanso y fases de cuatro semanas. |
| Beta 7 | Boxeo seguido por cuerda o pasos, con abdomen y resumen. |
| Beta 6 | Preparación física, sesiones guiadas y comparación de pruebas. |
| Betas 1 a 5 | Organización modular de la web, navegación, historial, recuperación de relojes y vistas de fuerza. |

## Si vienes de 2.3

El código de la web ahora se distribuye en archivos separados. Para publicar necesitas el [proyecto completo](./docs/PUBLICACION.md). La app mantiene la clave de almacenamiento anterior. [Exporta el historial](./docs/DATOS.md#antes-de-actualizar) antes de cambiar de versión.

