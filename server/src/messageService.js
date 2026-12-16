// MESSAGE AUTOMATION via Traccar SMS Gateway (Android app).
// Sends ONE SMS by calling the Traccar SMS Gateway HTTP endpoint.
// Env: TRACCAR_SMS_URL (e.g. http://192.168.1.10:8082), TRACCAR_SMS_TOKEN, DEFAULT_COUNTRY_CODE (default 91), TRACCAR_TIMEOUT_MS (default 15000)

const toSmsNumber = p => {
  const d = String(p || '').replace(/\D/g, '');
  if (d.length === 10) return `+${process.env.DEFAULT_COUNTRY_CODE || '91'}${d}`;
  return d ? `+${d}` : '';
};

async function sendToParent(phone, text) {
  const url = process.env.TRACCAR_SMS_URL;
  const token = process.env.TRACCAR_SMS_TOKEN;
  if (!url) return { ok: false, error: 'TRACCAR_SMS_URL is not set' };
  if (!token) return { ok: false, error: 'TRACCAR_SMS_TOKEN is not set' };

  try {
    const r = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: token,
      },
      body: JSON.stringify({ to: toSmsNumber(phone), message: text }),
      signal: AbortSignal.timeout(Number(process.env.TRACCAR_TIMEOUT_MS) || 15000),
    });
    const raw = await r.text();
    if (!r.ok) return { ok: false, error: `Traccar ${r.status}: ${raw.slice(0, 150) || r.statusText}` };
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e.name === 'TimeoutError' ? 'Traccar SMS timed out' : `Traccar unreachable: ${e.message}` };
  }
}

module.exports = { sendToParent };
