const FORM = 'https://docs.google.com/forms/d/e/1FAIpQLScS0aodWduKiR_JwvfS65qoTo64u3WmLjGiUtTGCwzoLuRa8Q/formResponse';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false });
  }
  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body || '{}'); } catch (e) { body = {}; }
  }
  body = body || {};
  const clean = (v, n) => String(v == null ? '' : v).slice(0, n);
  const fields = {
    'entry.739923352': clean(body.name, 120),
    'entry.539124046': clean(body.phone, 30),
    'entry.652081148': clean(body.gov, 60),
    'entry.917372229': clean(body.address, 300),
    'entry.1270418694': clean(body.product, 160),
    'entry.611316287': clean(body.variant, 60),
    'entry.323186203': clean(body.qty, 4) || '1',
    'entry.532174147': clean(body.note, 300)
  };
  if (!fields['entry.739923352'] || !fields['entry.539124046'] || !fields['entry.1270418694']) {
    return res.status(400).json({ ok: false, error: 'missing_fields' });
  }
  try {
    const r = await fetch(FORM, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(fields).toString(),
      redirect: 'follow'
    });
    return res.status(200).json({ ok: true, upstream: r.status });
  } catch (e) {
    return res.status(502).json({ ok: false, error: 'send_failed' });
  }
}
