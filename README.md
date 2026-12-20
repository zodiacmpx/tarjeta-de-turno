# Tarjeta de turno

[Acceder a la web](https://zodiacmpx.github.io/tarjeta-de-turno/)

Para entrar, usa **Abrir versión web** en la plantilla compartida de OneDrive. También puedes usar **Copiar enlace privado** y pegarlo en la pantalla de acceso. Guarda el enlace solo donde pueda verlo el equipo.

1. Elige **Despachador** o **Jefe de turno (JT)**. Cada cargo mantiene su propio borrador durante la sesión.
2. Selecciona el nombre, el saludo, los teléfonos y las zonas. Puedes ajustar las zonas sugeridas para el turno.
3. Para incluir otro teléfono solo para mensajes, activa **WhatsApp** e ingrésalo. Revisa la imagen y el texto antes de compartirlos. Al cambiar de persona se borra el número opcional.
4. Pulsa **Copiar imagen** y pega directamente en el chat con **Ctrl + V** o **⌘ + V**.
5. Usa **Descargar y copiar** si también quieres conservar el PNG de 1600 × 567 píxeles. **Copiar texto** copia el mensaje editable.

La calculadora conserva el carácter referencial de sus resultados.

## Privacidad

La [página pública](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site) contiene la portada y la herramienta cifrada con [AES-GCM](https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/encrypt). La clave del enlace va en el [fragmento de la URL](https://developer.mozilla.org/en-US/docs/Web/URI/Reference/Fragment). Se elimina de la barra de direcciones al abrir. Si vuelves a cargar la página, usa el enlace original.

Toda persona que tenga el enlace privado puede ver la herramienta. El acceso por enlace no identifica a cada usuario. Evita compartir la clave o el enlace en incidencias, commits o canales públicos. Un cambio de clave protege las versiones futuras. Las versiones anteriores pueden seguir disponibles en el historial para quien conserve una clave anterior.

La tarjeta se genera en el navegador. La [copia directa](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/write) requiere que el navegador permita usar el portapapeles. Para trabajar, abre la versión web en su propia pestaña.

## Mantenimiento

La rama `main` se publica desde la raíz mediante GitHub Pages. El módulo `empaquetar.mjs` usa las API integradas de Node.js. La función `empaquetar(html, bytes)` recibe la plantilla autónoma y una clave aleatoria de 32 bytes. Genera un nuevo vector de inicialización en cada ejecución y devuelve el contenido de `index.html`.

Conserva la plantilla en claro, la clave y los accesos privados fuera de este repositorio. Tras cada cambio, verifica la apertura con y sin enlace y el pegado del PNG antes de publicar.
