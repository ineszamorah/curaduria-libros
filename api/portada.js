/* Busca el libro del que habla una recomendación («Momo, de Michael Ende. Te va a encantar») y devuelve título, autor y portada.
   Sin claves: Apple Books (tiene las ediciones en español) y, si falla o no lo tiene, Open Library. Si no está claro qué libro es, no devuelve ninguno: mejor sin portada que con la de otro. */
const llano = s => ' ' + String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
const SOBRA = /^\s*(hola|oye|mira|yo|te|os|me|recomiendo|recomendaria|recomendaría|recomendaros|lee|leete|léete|lean|el libro( de)?|libro|se llama|titulado)[\s,:]+/i;
const FALSO = /\b(resumen|guia de lectura|summary|analisis|cuaderno|study guide|workbook|sparknotes)\b/;
/* frases sueltas que también son título de algún libro */
const COMUN = /^ (hola|que tal|gracias|genial|bonito|precioso|increible|buenisimo|ninguno|nada|no se|(me|te|os) (encanta|encanto|gusta|gusto|va a (encantar|gustar))|(es )?muy (bueno|bonito|bueno)|es (genial|buenisimo|precioso|increible)) $/;
const corta = s => s.split(/\s*[:(]|\.\s|\s-\s/)[0].trim();

function limpiar(t) { let a; t = t.replace(/["“”«»]/g, '').trim(); do { a = t; t = t.replace(SOBRA, ''); } while (t !== a); return t; }
const trozos = t => t.split(/[.,;:!?()\n]|\s[-–—|]\s/).map(llano).filter(x => x.length > 3);

function consultas(t) {
  const frase = limpiar(t.split(/[.!?\n]/).find(x => x.trim().length > 2) || t), q = [frase];
  const m = frase.match(/^(.+?),?\s+(?:de|por)\s+((?:\p{Lu}[\p{L}.'-]*\s*){1,5})$/u);
  if (m) q.push(m[1] + ' ' + m[2].trim());
  for (const c of frase.split(/[,;:()]|\s[-–—|]\s/).map(limpiar)) if (c.length > 2 && !COMUN.test(llano(c))) q.push(c);
  return [...new Set(q)].slice(0, 4);
}

/* 0 = no es; cuanto más alto, más seguro */
function puntos(t, titulo, autor) {
  const T = llano(t), corto = llano(corta(titulo));
  if (corto.length < 4 || !T.includes(corto) || (FALSO.test(llano(titulo)) && !FALSO.test(T))) return 0;
  const conAutor = llano(autor).trim().split(' ').some((w, i, l) => w.length > 3 && (i || l.length === 1) && T.replace(corto, ' ').includes(' ' + w + ' '));
  const exacto = [t, limpiar(t)].flatMap(trozos).includes(corto) && !COMUN.test(corto);
  if (!conAutor && !exacto) return 0;
  return corto.length + (conAutor ? 100 : 0) + (exacto ? 20 : 0);
}

/* Apple rechaza a veces una petición suelta: se prueba otra vez */
const pide = async (u, otra = 1) => { const r = await fetch(u, { signal: AbortSignal.timeout(4500), headers: { 'User-Agent': 'mesita-de-noche' } }); if (r.status === 403 && otra) { await new Promise(x => setTimeout(x, 400)); return pide(u, 0); } if (!r.ok) throw new Error(r.status); return r.json(); };

async function openLibrary(q) {
  const d = await pide('https://openlibrary.org/search.json?limit=8&lang=es&fields=title,author_name,cover_i,editions,editions.title,editions.cover_i,editions.language&q=' + encodeURIComponent(q));
  return (d.docs || []).flatMap(x => {
    const autor = (x.author_name || [])[0] || '', ed = x.editions?.docs || [];
    return [...ed, x].filter(e => e.title && e.cover_i > 0).map(e => ({ titulo: e.title, autor, img: `https://covers.openlibrary.org/b/id/${Number(e.cover_i)}-M.jpg` }));
  });
}
async function apple(q) {
  const d = await pide('https://itunes.apple.com/search?media=ebook&country=es&limit=8&term=' + encodeURIComponent(q));
  return (d.results || []).filter(x => x.trackName && /^https:\/\/[a-z0-9-]+\.mzstatic\.com\//.test(x.artworkUrl100 || ''))
    .map(x => ({ titulo: x.trackName, autor: x.artistName || '', img: x.artworkUrl100.replace(/\/\d+x\d+bb\./, '/400x600bb.') }));
}

async function buscar(t) {
  let fallos = 0;
  for (const fuente of [apple, openLibrary]) for (const q of consultas(t)) {
    try {
      const l = (await fuente(q)).map(x => ({ ...x, p: puntos(t, x.titulo, x.autor) })).filter(x => x.p).sort((a, b) => b.p - a.p);
      if (l.length) return { titulo: corta(l[0].titulo).slice(0, 140), autor: l[0].autor.slice(0, 80), img: l[0].img, seguro: !fallos };
    } catch { fallos++; break; }
  }
  if (fallos) throw new Error('sin buscador');
  return null;
}

module.exports = async (req, res) => {
  const t = String(req.query?.q || '').slice(0, 160).trim();
  if (req.method !== 'GET' || t.length < 3) return res.status(400).json({ libro: null });
  try {
    const libro = await buscar(t);
    res.setHeader('Cache-Control', `public, max-age=3600, s-maxage=${!libro ? 86400 : libro.seguro ? 2592000 : 3600}`);
    res.status(200).json({ libro });
  } catch { res.setHeader('Cache-Control', 'no-store'); res.status(502).json({ libro: null }); }
};
Object.assign(module.exports, { buscar, consultas, puntos });
