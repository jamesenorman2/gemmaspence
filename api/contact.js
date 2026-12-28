// Emails contact form messages to Gemma through Resend.
// Settings (Vercel environment variables):
//   RESEND_API_KEY  required
//   CONTACT_FROM    optional sender; must be on a domain verified in Resend.
//                   The default only delivers to the Resend account's own address.
const TO = 'gemma@gemmaspence.com';
const FROM = 'gemmaspence.com <onboarding@resend.dev>';

const clean = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

// At most 5 messages in 10 minutes from one address. Each server instance keeps its own count,
// so this slows a flood down rather than ruling one out.
const recent = new Map();
const tooMany = (who, now = Date.now()) => {
  if (recent.size > 5000) recent.clear();
  const times = (recent.get(who) || []).filter((t) => now - t < 600000);
  recent.set(who, [...times, now]);
  return times.length >= 5;
};

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'method_not_allowed' });
  }
  // Requiring JSON stops other websites' plain forms posting here.
  if (!/^application\/json/i.test(req.headers['content-type'] || '')) {
    return res.status(415).json({ error: 'json_required' });
  }
  let body;
  try { body = req.body || {}; } catch { return res.status(400).json({ error: 'invalid' }); }

  const name = clean(body.name, 200).replace(/\s+/g, ' ');
  const email = clean(body.email, 254);
  const message = clean(body.message, 10000);
  if (body.trap || !name || !message || !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(email)) {
    return res.status(400).json({ error: 'invalid' });
  }

  if (tooMany(String(req.headers['x-forwarded-for'] || '').split(',')[0].trim())) return res.status(429).json({ error: 'too_many' });

  const key = process.env.RESEND_API_KEY;
  if (!key) return res.status(503).json({ error: 'not_configured' });

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM || FROM,
        to: [TO],
        reply_to: email,
        subject: `Website enquiry from ${name}`,
        text: `${message}\n\n${name}\n${email}`,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) {
      // Log the status only: messages are confidential.
      console.error('Resend rejected the message, status', r.status);
      return res.status(502).json({ error: 'send_failed' });
    }
  } catch (e) {
    console.error('Could not reach Resend:', e.name);
    return res.status(502).json({ error: 'send_failed' });
  }
  return res.status(200).json({ ok: true });
};
