[RXN KAGE 3.0 Stable](../README.md) / Publicación y desarrollo

# Publicar la versión 3.0.0 en GitHub Pages

El ZIP incluye el proyecto listo para servir como sitio estático. La versión 2.3 concentraba el código en un HTML. La 3.0 reparte la interfaz, los estilos y la lógica entre varios archivos. **Para actualizar el repositorio debes subir el contenido descomprimido**, conservando la carpeta `js/`.

| Entrega | Uso |
| --- | --- |
| `RXN-KAGE-3.0.zip` | Código del proyecto, aplicación instalable, documentación y pruebas. |
| `RXN-KAGE-3.0.html` | Copia autónoma para abrir directamente. No registra el servicio de caché ni incluye el manifiesto de instalación. |

## 1. Comprueba el destino

1. Abre [Rxn1n/RXN---KAGE](https://github.com/Rxn1n/RXN---KAGE) y revisa **Settings → Pages → Build and deployment**.
2. Identifica la rama y la carpeta desde las que se publica. Si ya funcionan, consérvalas para mantener la dirección. Si el sitio usa **GitHub Actions**, revisa qué carpeta publica su flujo antes de cambiar archivos.
3. Guarda el identificador del último commit que funcionaba y [exporta el historial de la app](./DATOS.md#antes-de-actualizar). El historial de Git y la copia de tus entrenamientos sirven para recuperar cosas diferentes.
4. Descomprime el ZIP en una carpeta aparte. Entra hasta ver `index.html` y `js/` al mismo nivel.

Para una configuración nueva y sencilla, esta guía utiliza **Deploy from a branch**, la rama que contiene el proyecto y **/(root)**. Si la fuente es `/docs`, el archivo de entrada debe quedar en `docs/index.html`. La carpeta `docs/` incluida en este ZIP contiene guías, por lo que seleccionarla como fuente sin mover la aplicación dejaría el sitio sin su página de entrada.

## 2. Actualiza los archivos

### Desde la web de GitHub

1. Abre la carpeta de publicación de la rama elegida y selecciona **Add file → Upload files**.
2. Arrastra el contenido de la carpeta descomprimida, incluidas las subcarpetas. No arrastres el ZIP cerrado. Comprueba que en la lista aparece `js/arranque.js` y que `index.html` no quedó dentro de una carpeta extra.
3. Comprueba la lista antes de confirmar. Excluye las copias personales, exportaciones de datos y archivos de audio privados.
4. Escribe un mensaje como `Actualiza RXN KAGE a 3.0.0`. Puedes usar una rama de revisión y combinarla después en la rama de publicación.
5. Si la publicación desde rama aún no está configurada, selecciona la rama y carpeta correctas en **Settings → Pages** y pulsa **Save**.

### Desde una copia local con Git

Copia el contenido descomprimido sobre la carpeta de la aplicación, respetando los archivos propios del repositorio. Desde la raíz de publicación revisa los cambios. El ejemplo presupone que vas a incluir también la documentación y los dos scripts de Node.

```sh
git status --short
git add -- index.html estilos.css manifest.webmanifest sw.js apple-touch-icon.png icon-192.png icon-512.png js README.md CHANGELOG.md RELEASE.md docs preparar.cjs pruebas.cjs
git diff --cached --stat
git diff --cached --check
```

Revisa también el contenido con `git diff --cached`. Si la selección es correcta, crea el commit y envíalo a la rama de trabajo según el flujo de tu repositorio. Si usaste una rama de revisión, la publicación se producirá al integrar los cambios en la rama que sirve Pages.

## 3. Verifica la publicación

- Espera a que termine el despliegue en **Actions** y comprueba la dirección indicada por **Settings → Pages**. Para el repositorio original se espera [rxn1n.github.io/RXN---KAGE/](https://rxn1n.github.io/RXN---KAGE/).
- Abre la dirección con conexión. Si hay una misión activa, termina y guarda antes de actualizar. Si otra pestaña activa la versión nueva, puedes continuar y recargar después.
- Verifica **RXN KAGE 3.0.0**, **Estable** y **Recursos presentes** en Ajustes. Después, comprueba una misión anterior y realiza el [ensayo del dispositivo](./PRUEBAS.md).
- Si aparece una versión antigua, revisa la rama y el último despliegue. Cierra las demás pestañas de la aplicación y ábrela otra vez con conexión. Evita borrar el almacenamiento del sitio como primer recurso.

## 4. Preparar la release de GitHub

Usa el commit que ya contiene los archivos de la versión estable. Verifica que la rama publicada muestre la nueva versión antes de anunciarla.

| Campo | Valor sugerido |
| --- | --- |
| Etiqueta | `v3.0.0` |
| Título | RXN KAGE 3.0 Stable |
| Descripción | Copia el contenido de [RELEASE.md](../RELEASE.md) a partir de los enlaces iniciales. |
| Archivos opcionales | El HTML autónomo y el ZIP del proyecto completo. |
| Tipo | Versión estable, con la opción de versión preliminar desmarcada. |

Crear una release y actualizar GitHub Pages son dos tareas distintas. Evita adjuntar exportaciones de tu historial.

## Mapa de archivos

| Ruta | Función |
| --- | --- |
| `index.html` · `estilos.css` | Estructura de la aplicación, orden de los scripts y presentación adaptable. |
| `manifest.webmanifest` · `apple-touch-icon.png` · `icon-192.png` · `icon-512.png` | Nombre, iconos y parámetros de instalación. |
| `sw.js` | Instala los recursos locales y atiende las rutas incluidas en la caché. |
| `js/` | Los 41 módulos de la versión 3.0.0. Para publicar, incluye la carpeta completa. |
| `js/programa.js` · `js/estado.js` · `js/kage.js` | Versión, programa inicial, lectura, migración y persistencia del estado. |
| `js/semana.js` · `js/ciclo.js` · `js/coach9.js` | Calendario, objetivos, preparación de misiones y modo inmersivo. |
| `js/relojes.js` · `js/continuidad.js` · `js/cierre.js` | Intervalos, reanudación y cierre de cardio. |
| `js/modelo.js` · `js/biomecanica.js` · `js/figuras.js` | Avatar y demostraciones. |
| `js/edicion.js` · `js/arranque.js` | Estado de la versión y activación de actualizaciones. |
| `preparar.cjs` · `pruebas.cjs` | Herramientas de desarrollo con Node. El navegador no las necesita para entrenar. |
| `README.md` · `CHANGELOG.md` · `RELEASE.md` · `docs/` | Portada, cambios y guías del repositorio. |

## Si modificas la aplicación

Necesitas Node.js 20 o superior para los siguientes comandos. No hace falta instalar dependencias. Ejecuta desde la carpeta del proyecto.

```sh
node --version
node preparar.cjs ../RXN-KAGE-3.0.html
node pruebas.cjs
node pruebas.cjs ../RXN-KAGE-3.0.html
```

El segundo comando genera el archivo autónomo **fuera de la carpeta del proyecto**. Si el destino existe, se reemplaza. Usa una ruta distinta si quieres conservar una compilación anterior. Si solo necesitas regenerar la caché, ejecuta `node preparar.cjs` sin argumento.

El generador lee los scripts de `index.html` y actualiza la lista de recursos y el identificador compartido de `sw.js` y `js/edicion.js`. Conserva esos archivos juntos en el mismo commit. Si agregas un script, decláralo en el HTML siguiendo el formato de los demás. Si agregas otros recursos necesarios sin conexión, revisa también el generador y la comprobación de caché.

Para cambiar de versión, revisa `APP_VERSION` en `js/programa.js`, el título de `index.html`, la tarjeta de `js/edicion.js`, las pruebas de versión y la documentación. Regenera y prueba antes de publicar. Si solo cambias Markdown, la aplicación y su identificador de caché permanecen iguales.

## Si necesitas volver atrás

Conserva las exportaciones recientes. Revisa el commit de publicación y prepara una reversión de los cambios de código en una rama de prueba. Comprueba la compatibilidad con copias ficticias antes de volver a desplegar. Restaurar el código anterior no recupera automáticamente los datos del navegador.

## Referencias técnicas

- [GitHub · Configurar la fuente de GitHub Pages](https://docs.github.com/es/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [GitHub · Subir archivos a un repositorio](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository)
- [MDN · Uso de service workers en HTTPS y desarrollo local](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers)

[Volver al README](../README.md) · [Pruebas de publicación](./PRUEBAS.md)

