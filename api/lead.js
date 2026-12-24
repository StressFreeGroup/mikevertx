// Receives the contact form. Emails Mike, confirms to the sender, and schedules one follow-up.
const KEY = process.env.RESEND_API_KEY;
const FROM = process.env.LEAD_FROM || 'Mike Vertx <mike@resend.stressfreegroup.com>';
const TO = process.env.LEAD_TO || 'mike@stressfreegroup.com';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const one = (v, n) => String(v ?? '').replace(/[\r\n]+/g, ' ').trim().slice(0, n);

async function send(body) {
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST', headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error(`Resend ${r.status}`);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const b = req.body || {};
  if (b.website) return res.status(200).json({ ok: true }); // hidden field: only bots fill it in
  const name = one(b.name, 80), email = one(b.email, 160);
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Name and a valid email are required' });
  if (!KEY) return res.status(503).json({ error: 'Email is not configured' });
  const rows = [['Name', name], ['Email', email], ['Company', one(b.company, 120)], ['Topic', one(b.topic, 80)], ['Start', one(b.start, 60)],
    ['Success looks like', one(b.goal, 400)], ['Message', String(b.message ?? '').slice(0, 4000)], ['Page', one(b.page, 160)], ['Came from', one(b.ref, 200)]].filter(r => r[1]);
  const first = esc(name.split(' ')[0]), topic = one(b.topic, 80) || 'your project';
  try {
    await send({ from: FROM, to: TO, reply_to: email, subject: `New inquiry: ${topic} (${name})`,
      html: rows.map(r => `<p><b>${r[0]}:</b> ${esc(r[1]).replace(/\n/g, '<br>')}</p>`).join('') });
  } catch (e) { console.error(e); return res.status(502).json({ error: 'Could not send' }); }
  // The inquiry has reached Mike. A problem with the two messages below must not show the visitor an error.
  await Promise.allSettled([
    send({ from: FROM, to: email, reply_to: TO, subject: 'I got your message',
      html: `<p>Hi ${first},</p><p>Thank you for reaching out about ${esc(topic.toLowerCase())}. Your message reached me, and I'll reply personally.</p><p>If it's urgent, call or text 619.663.7262.</p><p>Mike Katz<br>Mike Vertx, mikevertx.co</p>` }),
    send({ from: FROM, to: email, reply_to: TO, subject: 'Following up on your message', scheduled_at: new Date(Date.now() + 3 * 864e5).toISOString(),
      html: `<p>Hi ${first},</p><p>I wanted to make sure you have what you need after your note about ${esc(topic.toLowerCase())}. If we've already talked, please ignore this one. If not, reply with a good time and I'll call you.</p><p>This is the only automatic follow-up you'll get.</p><p>Mike Katz<br>619.663.7262</p>` }),
  ]);
  return res.status(200).json({ ok: true });
}
