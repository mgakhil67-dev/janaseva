import crypto from 'crypto';

/**
 * Generates a unique, human-readable donation receipt reference.
 * Example: JSA-20261216-7F4A9B
 */
export function generateReceiptNumber() {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  const randomSuffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `JSA-${y}${m}${d}-${randomSuffix}`;
}

function getReceiptSigningSecret() {
  return (
    process.env.RAZORPAY_KEY_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    'dev-fallback-receipt-secret'
  );
}

/**
 * Generates an HMAC token scoped to a specific receipt + Razorpay order
 * so public users cannot enumerate or scrape other donors' receipts.
 */
export function createReceiptAccessToken(receiptNumber, orderId) {
  return crypto
    .createHmac('sha256', getReceiptSigningSecret())
    .update(`${receiptNumber}:${orderId}`)
    .digest('hex')
    .slice(0, 32);
}

export function verifyReceiptAccessToken(receiptNumber, orderId, token) {
  if (!receiptNumber || !orderId || !token) return false;
  const expected = createReceiptAccessToken(receiptNumber, orderId);
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(String(token), 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
