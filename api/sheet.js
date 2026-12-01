// Same-origin, edge-cached copy of the two published Google Sheet CSVs (Strains, Drops).
// Browsers get the data from Vercel's cache instead of waiting on Google; edits still show up within ~2 minutes.
const BASE = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSjploNEWcUbtJQwq8p5hSeMbLwlT5fJSIoKvMZl4hGIPmLW0F_9DcyNyiaj3PctaDvAGB57Oz9rjeb/pub?single=true&output=csv&gid=';
const GID = { strains: '1076680511', drops: '521430585' };

export default async function handler(req, res) {
  const gid = GID[String(req.query && req.query.t)];
  if (req.method !== 'GET' || !gid) return res.status(400).end();
  const ac = new AbortController();
  const tm = setTimeout(() => ac.abort(), 5000);
  try {
    const r = await fetch(BASE + gid, { signal: ac.signal });
    if (!r.ok) throw new Error('sheet ' + r.status);
    const text = await r.text();
    if (!text || text.length < 20 || /^\s*<(!doctype|html)/i.test(text)) throw new Error('sheet returned non-csv');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=120, stale-while-revalidate=3600');
    return res.status(200).send(text);
  } catch (e) {
    console.error('SHEET failed', e.message);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(502).end();
  } finally { clearTimeout(tm); }
}
