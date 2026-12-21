# Magic Marketing en el celular

La carpeta site contiene un sitio estático. El procesamiento de clips, títulos, música y voz ocurre en el navegador del usuario. El sitio no sube los clips a un servidor.

## Publicar

Publicá el contenido de site en un alojamiento de sitios estáticos con HTTPS. En Render, creá un Static Site conectado al repositorio que contenga estos archivos. Si site es la raíz del repositorio, usá `echo ready` como comando de compilación y `.` como directorio de publicación. Si el repositorio contiene la carpeta site, usá `site` como directorio de publicación.

También se puede publicar mediante GitHub Pages. La carpeta publicada debe incluir index.html y vendor.

## Uso

1. Abrí el enlace desde Safari en iPhone o Chrome en Android.
2. Entrá en Editor de video y agregá clips.
3. Ajustá títulos, orden y duración. Escribí el guion y elegí Generar voz IA.
4. Exportá con la pestaña visible. Descargá el video desde la ventana final.

La primera generación descarga el modelo Kokoro desde Hugging Face. El modelo cuantizado ocupa aproximadamente 92 MB, además de los archivos del sitio y la voz. El navegador puede conservarlo en caché. La descarga requiere conexión.

El navegador elige MP4 cuando lo admite y WebM como alternativa. El rendimiento depende de la memoria y el procesador del teléfono. El modo de menor resolución ayuda en equipos con poca memoria. El audio original de los clips se silencia. Las exportaciones no incorporan marcas de Magic Marketing.

Las propuestas de marketing de texto usan estructuras locales. La voz IA usa Kokoro con pronunciación española. El almacenamiento de videos exportados depende del espacio disponible en el navegador.

## Comprobaciones

La exportación y la narración se probaron en un navegador de escritorio. Falta una prueba en dispositivos iPhone y Android físicos.
