# Mesita de noche

Libros que leí, subrayé y amé. Un lienzo infinito con la biblioteca de Inés Zamora.

**Publicada:** https://curaduria-libros-ineszamora.vercel.app/ (se despliega sola desde `main`)

## Qué hace

- **Entrada**: logo animado y botón Entrar (el navegador necesita ese gesto para dejar sonar la web).
- **Lienzo infinito**: portadas apagadas que se encienden al pasar el cursor; se explora arrastrando, con la rueda o con las flechas.
- **Ficha**: portada, comentario de Inés, «¿Lo has leído?» y «¿Me recomiendas otro?».
- **Un libro lleva a otro**: los títulos que se nombran en un comentario se subrayan solos y abren su ficha.
- **Sonidos** (`sonidos.js`): uno al pasar por un libro, otro al abrir y otro al cerrar, con botón de silenciar.

## Añadir un libro

Dejar en `portadas/` los dos tamaños de la portada recortada (`slug.webp` y `slug-g.webp`), añadir una línea a la lista `B`
de `index.html` con un `id` nuevo (el siguiente es el 47) y su proporción en `AR`.
Los `id` no se cambian nunca: son la clave de las reacciones. En un comentario, `||texto||` marca un spoiler.

## Stack

HTML, CSS y JavaScript sin dependencias propias. Tipografía Lau Sans (licencia OFL en `fuentes/`).
Las reacciones y recomendaciones se guardan en Supabase (`supabase.sql` crea la tabla y las reglas).

## Verlo en local

`python3 -m http.server` y abrir http://localhost:8000
