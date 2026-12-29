// Sends the contact form on mikevertx.co to Mike's inbox through Resend.
// Needs a send-only Resend key saved as RESEND_API_KEY or MikeVertx_form in the Vercel project settings. Without it the page uses FormSubmit.
const TO = 'mike@stressfreegroup.com';
const FROM = 'MikeVertx.co <forms@resend.stressfreegroup.com>';
const HOSTS = /^https:\/\/(www\.)?mikevertx\.co$/;
const clean = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, ' ').trim().slice(0, n);
const line = (v, n) => clean(v, n).replace(/\s+/g, ' ');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ ok: false, error: 'method' }); }
  if (!HOSTS.test(req.headers.origin || '')) return res.status(403).json({ ok: false, error: 'origin' });
  let d;
  try { d = typeof req.body === 'string' ? JSON.parse(req.body) : req.body; } catch (e) { d = null; }
  if (!d || typeof d !== 'object') return res.status(400).json({ ok: false, error: 'body' });
  if (line(d.hp, 200)) return res.status(200).json({ ok: true });
  const name = line(d.name, 120), email = line(d.email, 200), topic = line(d.topic, 80);
  if (!name || !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(email)) return res.status(400).json({ ok: false, error: 'fields' });
  const key = (process.env.RESEND_API_KEY || process.env.MikeVertx_form || '').trim();
  if (!key) return res.status(503).json({ ok: false, error: 'setup' });
  const rows = [['Name', name], ['Email', email], ['Phone', line(d.phone, 40)], ['Company', line(d.company, 160)], ['Topic', topic], ['Start', line(d.start, 80)],
    [line(d.q1, 100) || 'Question 1', line(d.a1, 1000)], [line(d.q2, 100) || 'Question 2', line(d.a2, 1000)],
    ['Message', clean(d.message, 5000)], ['Came from', line(d.from, 300)]].filter(r => r[1]);
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST', signal: AbortSignal.timeout(8000),
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: FROM, to: [TO], reply_to: email, subject: `MikeVertx.co inquiry: ${topic || 'General'} (${name})`, text: rows.map(r => r[0] + ': ' + r[1]).join('\n\n') + '\n\nReply to this email to answer them directly.' })
    });
    if (r.ok) return res.status(200).json({ ok: true });
    console.error('resend', r.status, (await r.text()).slice(0, 300));
  } catch (e) { console.error('resend', e.message); }
  return res.status(502).json({ ok: false, error: 'send' });
};
