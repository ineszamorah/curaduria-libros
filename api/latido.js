/* Vercel la llama una vez al día: una lectura mínima para que Supabase no pause el proyecto gratuito por falta de uso. */
const URL = 'https://lqooljdkigglasubhxci.supabase.co/rest/v1/reactions?select=book_id&limit=1';
const KEY = 'sb_publishable_lYBa2m8aw-EEIa-TfB0SpQ_2mGEwUPm'; // clave pública, la misma que usa la web
module.exports = async (req, res) => {
  try {
    const r = await fetch(URL, { headers: { apikey: KEY }, signal: AbortSignal.timeout(8000) });
    res.status(r.ok ? 200 : 502).json({ ok: r.ok });
  } catch { res.status(502).json({ ok: false }); }
};
