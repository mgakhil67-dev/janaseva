import crypto from 'crypto';

/**
 * Generates a unique, human-readable donation receipt reference.
 * Example: AC-20261209-7F4A9B
 */
export function generateReceiptNumber() {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  const randomSuffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `AC-${y}${m}${d}-${randomSuffix}`;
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

/**
 * Optional transactional email receipt via Resend if RESEND_API_KEY is supplied.
 */
export async function sendOptionalReceiptEmail({
  to,
  donorName,
  amount,
  category,
  receiptNumber,
  paymentId,
  paidAt,
  orgName = 'Ashrama Care',
  taxExemptionEnabled = false,
  taxExemptionDetails = '',
}) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || !to) {
    return { sent: false, reason: 'Email provider not configured' };
  }

  const from =
    process.env.RECEIPT_FROM_EMAIL || `${orgName} <onboarding@resend.dev>`;

  const taxNotice = taxExemptionEnabled && taxExemptionDetails
    ? `<p><strong>Tax Exemption Information:</strong> ${taxExemptionDetails}</p>`
    : `<p style="color:#4a5568;font-size:13px;"><em>Note: This is an official donation acknowledgement receipt. It is not a Section 80G tax-exemption certificate unless verified eligibility details are issued separately by the organization.</em></p>`;

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;border:1px solid #e5e0d5;border-radius:12px;background:#faf8f3;color:#1f2421;">
      <h2 style="color:#1b4332;margin-top:0;">Thank You for Your Kindness</h2>
      <p>Dear ${donorName},</p>
      <p>We gratefully acknowledge your contribution to <strong>${orgName}</strong> supporting our 25 children.</p>
      <table style="width:100%;border-collapse:collapse;margin:18px 0;background:#ffffff;border-radius:8px;overflow:hidden;">
        <tr><td style="padding:10px 14px;border-bottom:1px solid #eee;"><strong>Receipt Number</strong></td><td style="padding:10px 14px;border-bottom:1px solid #eee;">${receiptNumber}</td></tr>
        <tr><td style="padding:10px 14px;border-bottom:1px solid #eee;"><strong>Amount</strong></td><td style="padding:10px 14px;border-bottom:1px solid #eee;">INR ${Number(amount).toLocaleString('en-IN')}</td></tr>
        <tr><td style="padding:10px 14px;border-bottom:1px solid #eee;"><strong>Category</strong></td><td style="padding:10px 14px;border-bottom:1px solid #eee;">${category}</td></tr>
        <tr><td style="padding:10px 14px;border-bottom:1px solid #eee;"><strong>Transaction ID</strong></td><td style="padding:10px 14px;border-bottom:1px solid #eee;">${paymentId}</td></tr>
        <tr><td style="padding:10px 14px;"><strong>Date</strong></td><td style="padding:10px 14px;">${new Date(paidAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</td></tr>
      </table>
      ${taxNotice}
      <p style="margin-top:20px;">With warm gratitude,<br/><strong>${orgName}</strong></p>
    </div>
  `;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: `Donation Acknowledgement (${receiptNumber}) - ${orgName}`,
        html,
      }),
    });
    return { sent: res.ok };
  } catch {
    return { sent: false, reason: 'Email delivery failed' };
  }
}
