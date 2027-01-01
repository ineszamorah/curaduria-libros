# La curaduría de Ines

Libros que leí, amé y recomiendo, en un lienzo infinito que se explora arrastrando.

**Verla publicada:** https://curaduria-libros-ineszamora.vercel.app/


## Qué hace

- **Lienzo infinito**: columnas tipo masonry que se repiten sin borde (arrastrar, rueda o flechas).
- **Constelaciones / A la deriva**: libros agrupados por tema o mezclados al azar.
- **Ficha**: portada, título y una nota personal (con spoiler oculto que se revela al tocar).
- **¿Y tú?**: reacciones (*A mí también me encantó*, *Aún no lo leo*, *Lo quiero leer*) y recomendaciones.
- **Leyendo ahora / Lo siguiente**: tarjeta fija con la lectura actual y la siguiente en cola.
- **Cierre pixelado**: la ficha se deshace en píxeles al cerrarse.
- **Catálogo**: vista de lista con búsqueda.

## Portadas

Fotos de los libros de Inés, enteras (3:4) y todas con el mismo filtro de foto antigua descolorida. Para añadir un libro:
pasar la foto por `herramientas/filtro.py`, que deja los dos tamaños en `fotos/`, y sumar una línea
a la lista `B` de `index.html` con un `id` nuevo (los `id` no se cambian: son la clave de las reacciones).

## Stack

Un solo `index.html` con HTML, CSS y JavaScript sin dependencias (solo Google Fonts).

## Reacciones y recomendaciones

- Como artifact de Claude: se guardan en la base de datos del artifact.
- En GitHub Pages: se guardan en **Supabase** (`supabase.sql` crea la tabla y las reglas). Cada navegador
  entra con una sesión anónima y solo puede tener una reacción por libro; solo puede editar o borrar lo suyo.
- Sin Supabase configurado: se guardan en el `localStorage` de cada navegador.

Para activar Supabase: ejecutar `supabase.sql` en el SQL Editor, activar *Anonymous sign-ins*
en Authentication y pegar la publishable key en `SB_KEY` dentro de `index.html`.

## Verlo en local

Abre `index.html` en el navegador.
