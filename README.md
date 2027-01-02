# Mesita de noche

**Libros que leí, subrayé y amé, en un lienzo infinito donde un libro te lleva a otro.**

👉 **[Ver la web publicada](https://curaduria-libros-ineszamora.vercel.app/)**

Proyecto personal de Inés Zamora (2026-2027)

## Qué hace

- **Lienzo infinito**: las portadas se exploran arrastrando, con la rueda o con las flechas, y se encienden a todo color al pasar por encima.
- **Un libro lleva a otro**: cada ficha tiene un comentario, y los títulos que se nombran en él están enlazados entre sí.
- **Leyendo ahora y lo siguiente**: la lectura actual y la próxima, siempre a la vista.
- **¿Lo has leído?**: quien visita la web puede responder y recomendar otro libro, sin registrarse.
- **Recomendados por leer**: lo que recomienda la gente se junta en una lista, y `api/portada.js` busca sola la portada, el título y el autor (Apple Books y Open Library).
- **Sonidos**: uno al pasar por un libro, otro al abrirlo y otro al cerrarlo, con botón de silenciar.
- Pensada para móvil y escritorio, y respeta la opción de reducir movimiento.

## Tecnologías

HTML · CSS · JavaScript sin frameworks · Web Audio · Supabase · Vercel · Tipografía Lau Sans (licencia OFL en `fuentes/`)

## Verla en local

    python3 -m http.server

Y abrir http://localhost:8000

## Añadir un libro

1. Dejar en `portadas/` los dos tamaños de la portada recortada: `slug.webp` y `slug-g.webp`.
2. Añadir una línea a la lista `B` de `index.html` con un `id` nuevo (el siguiente es el 47) y su proporción en `AR`.

Los `id` no se cambian nunca: son la clave de las reacciones en Supabase (`supabase.sql` crea la tabla y las reglas). En un comentario, `||texto||` marca un spoiler.

## Autora

**Inés Zamora** · Senior UX/UI Designer · [LinkedIn](https://www.linkedin.com/in/ines-zamora-herrera/)

Idea, diseño y selección de libros propios.
