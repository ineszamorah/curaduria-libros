# La curaduría de Ines

Libros que leí, amé y recomiendo, en un lienzo infinito que se explora arrastrando.

Exploración personal inspirada en la vista Canvas de [pdimagearchive.org](https://pdimagearchive.org).

## Qué hace

- **Lienzo infinito**: columnas tipo masonry que se repiten sin borde (arrastrar, rueda o flechas).
- **Constelaciones / A la deriva**: libros agrupados por tema o mezclados al azar.
- **Ficha**: portada, título y una nota personal (con spoiler oculto que se revela al tocar).
- **¿Y tú?**: reacciones (*A mí también me encantó*, *Aún no lo leo*, *Lo quiero leer*) y recomendaciones.
- **Leyendo ahora / Lo siguiente**: tarjeta fija con la lectura actual y la siguiente en cola.
- **Cierre pixelado**: la ficha se deshace en píxeles al cerrarse.
- **Catálogo**: vista de lista con búsqueda.

## Stack

Un solo `index.html` con HTML, CSS y JavaScript sin dependencias (solo Google Fonts).

Las reacciones se comparten entre visitantes cuando la página corre como artifact de Claude.
Fuera de ahí (por ejemplo en GitHub Pages) se guardan en el `localStorage` de cada navegador.

## Verlo en local

Abre `index.html` en el navegador.
