[RXN KAGE 3.0 Stable](../README.md) / Pruebas

# Comprobar una instalación

Puedes hacer las dos primeras comprobaciones sin registrar entrenamientos. Para ensayar importaciones o cambios entre versiones, utiliza un perfil de navegador separado con datos ficticios.

## Ensayo del reloj

1. Sin misiones ni relojes pendientes, entra en **Ajustes → Prueba del dispositivo**. Anota los contadores de misiones y actividades.
2. Pulsa **Comprobar almacenamiento y funciones**. Revisa la escritura local y la caché. La prueba detecta funciones del navegador sin solicitar permisos.
3. Toca **Probar reloj · 20 s**. Gira el teléfono durante el primer bloque y comprueba que los controles sigan al alcance.
4. En el segundo bloque, pulsa **Pausa**, luego **Seguir** y vuelve a pausar. Recarga la página.
5. Abre **Ajustes → Reanudar**. Debes volver al bloque guardado. Si tienes tiempo, prueba **Reducir** y vuelve al reloj antes de que termine.
6. Pulsa **Continuar** al finalizar. Comprueba el informe, los contadores y los XP. El ensayo no debe crear actividad.

El punto de prueba caduca en 24 horas. **Pendiente** significa que la app no detectó esa acción durante el ensayo. Puedes repetirlo y concentrarte en un solo control cada vez.

## Apertura sin conexión

- [ ] Abre la web instalada con internet. En **Ajustes** comprueba que aparecen **3.0.0**, **Estable** y **Recursos presentes**.
- [ ] Cierra la app sin una misión abierta. Activa el modo avión y vuelve a entrar desde el icono.
- [ ] Abre **Entrenar** y **Hoy → Estudio 3D**. Comprueba que aparecen el catálogo y la demostración.
- [ ] Desactiva el modo avión. Si algo falló, abre la app con conexión y repite la comprobación de recursos.

El HTML autónomo muestra **Archivo local** y **HTML autónomo**. Para probar la instalación y la caché, usa la versión publicada.

## Pruebas con datos ficticios

| Caso | Cómo probarlo | Resultado esperado |
| --- | --- | --- |
| Restaurar | Crea un registro de prueba y exporta el JSON. Impórtalo en otro perfil vacío. | Coinciden la fecha y el registro. |
| Pausa entre pestañas | Abre la misma app en dos pestañas. Guarda un ajuste de prueba en una y vuelve a la otra. | La vista anterior avisa del cambio antes de sobrescribirlo. |
| Asalto incompleto | En una misión de prueba, deja finalizar dos asaltos y salta el tercero. No tienes que hacer ejercicio para probar el reloj. | Aparecen 2 de 3 asaltos completos. |
| Actualización | En una instalación de prueba con la versión anterior, inicia el ensayo mientras otra pestaña activa una compilación nueva. | El reloj sigue abierto. Podrás recargar al terminar. |
| Pantalla compacta | Abre **Entrenar** en vertical y revisa la misión recomendada y sus etiquetas. | Se puede leer el texto sin desplazar toda la página a los lados. |
| Preferencias | Prueba **Botones grandes**, los controles para la mano izquierda y el perfil **Ahorro**. | Cambia la presentación. Los intervalos conservan su duración. |

## Pruebas automáticas

Ejecuta desde la carpeta que contiene `pruebas.cjs`, con Node.js 20 o superior. Elige una ruta de salida libre para el HTML de prueba.

```sh
node preparar.cjs ../kage-prueba.html
node pruebas.cjs
node pruebas.cjs ../kage-prueba.html
```

La primera ejecución de la suite carga los módulos. La segunda usa el HTML generado. Ambas emplean un navegador simulado y datos ficticios. Comprueban la migración, los relojes, las sesiones, el dibujo de los modelos, el almacenamiento y las rutas de inicio sin red. La instalación en teléfonos físicos, los permisos, el sonido y la fluidez visual requieren comprobación manual.

## Cómo reportar un fallo

Incluye la versión que ves en Ajustes, el dispositivo, el sistema, el navegador, la orientación y si usabas el icono instalado, una pestaña o el archivo HTML. Describe los pasos, lo que esperabas y lo que ocurrió. Si adjuntas una captura, oculta nombres, notas y marcas privadas. Evita adjuntar la copia JSON.

[Volver al README](../README.md) · [Resolver problemas de guardado](./DATOS.md#si-algo-falla)

