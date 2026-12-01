// Collects "Join the list" signups.
// Primary: Wix Contacts + Wix email subscription (env WIX_API_KEY, WIX_SITE_ID).
// Fallback: generic webhook (env JOIN_WEBHOOK_URL). With neither set, the signup is only logged.
const WIX = 'https://www.wixapis.com';

async function wixJoin(row) {
  const headers = { 'Content-Type': 'application/json', Authorization: process.env.WIX_API_KEY, 'wix-site-id': process.env.WIX_SITE_ID };
  const name = {};
  if (row.first) name.first = row.first;
  if (row.last) name.last = row.last;
  const c = await fetch(WIX + '/contacts/v5/contacts', {
    method: 'POST', headers,
    body: JSON.stringify({ contact: { ...(Object.keys(name).length ? { name } : {}), email: { email: row.email } }, allowDuplicates: false })
  });
  // An existing contact is fine: they are still subscribed below.
  if (!c.ok && c.status !== 409) {
    const t = await c.text();
    if (!/DUPLICATE/i.test(t)) throw new Error('wix contact ' + c.status + ' ' + t.slice(0, 200));
  }
  const s = await fetch(WIX + '/email-marketing/v1/email-subscriptions', {
    method: 'POST', headers,
    body: JSON.stringify({ subscription: { email: row.email, subscriptionStatus: 'SUBSCRIBED', deliverabilityStatus: 'VALID' } })
  });
  if (!s.ok) throw new Error('wix subscription ' + s.status + ' ' + (await s.text()).slice(0, 200));
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  const email = String(b.email || '').trim();
  // consent is required: we only subscribe people who ticked the box. `website` is a honeypot.
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || b.website || !b.consent) return res.status(400).json({ ok: false });
  const row = { first: String(b.first || '').slice(0, 80), last: String(b.last || '').slice(0, 80), email, at: new Date().toISOString() };
  try {
    if (process.env.WIX_API_KEY && process.env.WIX_SITE_ID) await wixJoin(row);
    else if (process.env.JOIN_WEBHOOK_URL) {
      const r = await fetch(process.env.JOIN_WEBHOOK_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(process.env.JOIN_WEBHOOK_SECRET ? { ...row, secret: process.env.JOIN_WEBHOOK_SECRET } : row) });
      if (!r.ok) throw new Error('webhook ' + r.status);
    } else console.log('JOIN (no destination configured)', row);
  } catch (e) {
    console.error('JOIN failed', e.message);
    return res.status(502).json({ ok: false });
  }
  return res.status(200).json({ ok: true });
}
