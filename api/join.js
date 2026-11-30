// Collects "Request to Join" signups. Set JOIN_WEBHOOK_URL (Mailchimp/Klaviyo/Zapier/Sheets/etc.) in Vercel env vars.
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  const email = String(b.email || '').trim();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || b.website || !b.consent) return res.status(400).json({ ok: false });
  const row = { first: String(b.first || '').slice(0, 80), last: String(b.last || '').slice(0, 80), role: String(b.role || '').slice(0, 40), email, at: new Date().toISOString() };
  const hook = process.env.JOIN_WEBHOOK_URL;
  if (hook) {
    const r = await fetch(hook, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(row) });
    if (!r.ok) return res.status(502).json({ ok: false });
  } else console.log('JOIN', row);
  return res.status(200).json({ ok: true });
}
