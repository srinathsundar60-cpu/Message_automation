// MESSAGE AUTOMATION HOOK. Replace the body with your SMS / WhatsApp provider call.
// Must return { ok: true } on success or { ok: false, error: '...' } on failure.
async function sendToParent(phone, text) {
  console.log(`[message] to ${phone}: ${text}`);
  return { ok: true };
}
module.exports = { sendToParent };
