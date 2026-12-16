import { formatDate, formatINR } from '@/lib/format';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function sendEmail({ to, subject, html, orgName = 'Janaseva Ashrama' }) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || !to) {
    return { sent: false, reason: 'Email provider or recipient not configured' };
  }

  const from =
    process.env.RECEIPT_FROM_EMAIL || `${orgName} <onboarding@resend.dev>`;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: Array.isArray(to) ? to : [to],
        subject,
        html,
      }),
    });

    if (!res.ok) {
      return { sent: false, reason: `HTTP ${res.status}` };
    }
    return { sent: true };
  } catch (err) {
    return { sent: false, reason: err?.message || 'Email delivery failed' };
  }
}

export function getAdminAlertEmail(orgEmail) {
  return (
    process.env.ADMIN_NOTIFICATION_EMAIL ||
    orgEmail ||
    'janasevaorphanage31@gmail.com'
  );
}

export async function sendDonationEmails({
  donorEmail,
  donorName,
  donorPhone,
  amount,
  category,
  receiptNumber,
  paymentId,
  paidAt,
  isAnonymous,
  orgName = 'Janaseva Ashrama',
  orgEmail,
  taxExemptionEnabled = false,
  taxExemptionDetails = '',
}) {
  const safeName = escapeHtml(isAnonymous ? 'Well-Wisher' : donorName);
  const safeCategory = escapeHtml(category);
  const formattedAmt = formatINR(amount);
  const formattedDate = formatDate(paidAt, true);

  const taxNotice =
    taxExemptionEnabled && taxExemptionDetails
      ? `<p><strong>Tax Exemption Information:</strong> ${escapeHtml(taxExemptionDetails)}</p>`
      : `<p style="color:#4a5568;font-size:13px;"><em>Note: This is an official donation acknowledgement receipt. It is not a Section 80G tax-exemption certificate unless verified eligibility details are issued separately by the organization.</em></p>`;

  const donorHtml = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;border:1px solid #e5e0d5;border-radius:12px;background:#faf8f3;color:#1f2421;">
      <h2 style="color:#1b4332;margin-top:0;">Thank You for Your Kindness</h2>
      <p>Dear ${safeName},</p>
      <p>We gratefully acknowledge your verified contribution to <strong>${escapeHtml(orgName)}</strong> supporting our 25 children.</p>
      <table style="width:100%;border-collapse:collapse;margin:18px 0;background:#ffffff;border-radius:8px;overflow:hidden;">
        <tr><td style="padding:10px 14px;border-bottom:1px solid #eee;"><strong>Receipt Number</strong></td><td style="padding:10px 14px;border-bottom:1px solid #eee;">${escapeHtml(receiptNumber)}</td></tr>
        <tr><td style="padding:10px 14px;border-bottom:1px solid #eee;"><strong>Amount</strong></td><td style="padding:10px 14px;border-bottom:1px solid #eee;">${formattedAmt}</td></tr>
        <tr><td style="padding:10px 14px;border-bottom:1px solid #eee;"><strong>Category</strong></td><td style="padding:10px 14px;border-bottom:1px solid #eee;">${safeCategory}</td></tr>
        <tr><td style="padding:10px 14px;border-bottom:1px solid #eee;"><strong>Payment ID</strong></td><td style="padding:10px 14px;border-bottom:1px solid #eee;">${escapeHtml(paymentId)}</td></tr>
        <tr><td style="padding:10px 14px;"><strong>Date</strong></td><td style="padding:10px 14px;">${formattedDate}</td></tr>
      </table>
      ${taxNotice}
      <p style="margin-top:20px;">With warm gratitude,<br/><strong>${escapeHtml(orgName)}</strong></p>
    </div>
  `;

  const adminHtml = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;border:1px solid #e5e0d5;border-radius:10px;">
      <h2 style="color:#1b4332;margin-top:0;">New Verified Donation Received</h2>
      <p><strong>Receipt:</strong> ${escapeHtml(receiptNumber)}</p>
      <p><strong>Donor:</strong> ${escapeHtml(donorName)} (${escapeHtml(donorEmail)} / ${escapeHtml(donorPhone)})</p>
      <p><strong>Amount:</strong> ${formattedAmt}</p>
      <p><strong>Category:</strong> ${safeCategory}</p>
      <p><strong>Payment ID:</strong> ${escapeHtml(paymentId)}</p>
      <p><strong>Anonymous Preference:</strong> ${isAnonymous ? 'Yes' : 'No'}</p>
    </div>
  `;

  const adminRecipient = getAdminAlertEmail(orgEmail);

  await Promise.allSettled([
    sendEmail({
      to: donorEmail,
      subject: `Donation Acknowledgement (${receiptNumber}) - ${orgName}`,
      html: donorHtml,
      orgName,
    }),
    sendEmail({
      to: adminRecipient,
      subject: `[Admin Alert] New Verified Donation: ${formattedAmt} (${receiptNumber})`,
      html: adminHtml,
      orgName,
    }),
  ]);
}

export async function sendVolunteerEmails({
  fullName,
  email,
  phone,
  interest,
  availability,
  message,
  orgName = 'Janaseva Ashrama',
  orgEmail,
}) {
  const applicantHtml = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;border:1px solid #e5e0d5;border-radius:12px;background:#faf8f3;">
      <h2 style="color:#1b4332;margin-top:0;">Volunteer Application Received</h2>
      <p>Dear ${escapeHtml(fullName)},</p>
      <p>Thank you for offering your time and skills to <strong>${escapeHtml(orgName)}</strong>.</p>
      <p><strong>Area of Interest:</strong> ${escapeHtml(interest)}<br/>
         <strong>Availability:</strong> ${escapeHtml(availability)}</p>
      <p>Our coordinator will review your application and contact you shortly.</p>
      <p>Warm regards,<br/><strong>${escapeHtml(orgName)}</strong></p>
    </div>
  `;

  const adminHtml = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;border:1px solid #e5e0d5;border-radius:10px;">
      <h2 style="color:#1b4332;margin-top:0;">New Volunteer Application</h2>
      <p><strong>Name:</strong> ${escapeHtml(fullName)}</p>
      <p><strong>Email:</strong> ${escapeHtml(email)}</p>
      <p><strong>Phone:</strong> ${escapeHtml(phone)}</p>
      <p><strong>Interest:</strong> ${escapeHtml(interest)}</p>
      <p><strong>Availability:</strong> ${escapeHtml(availability)}</p>
      <p><strong>Message:</strong> ${escapeHtml(message || 'None')}</p>
    </div>
  `;

  await Promise.allSettled([
    sendEmail({
      to: email,
      subject: `Thank you for volunteering with ${orgName}`,
      html: applicantHtml,
      orgName,
    }),
    sendEmail({
      to: getAdminAlertEmail(orgEmail),
      subject: `[Admin Alert] New Volunteer Application: ${fullName}`,
      html: adminHtml,
      orgName,
    }),
  ]);
}

export async function sendContactEmails({
  name,
  email,
  phone,
  subject,
  message,
  orgName = 'Janaseva Ashrama',
  orgEmail,
}) {
  const senderHtml = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;border:1px solid #e5e0d5;border-radius:12px;background:#faf8f3;">
      <h2 style="color:#1b4332;margin-top:0;">We Received Your Message</h2>
      <p>Dear ${escapeHtml(name)},</p>
      <p>Thank you for contacting <strong>${escapeHtml(orgName)}</strong>. Our team will respond to your inquiry shortly.</p>
      <p style="background:#fff;padding:12px;border-radius:8px;border:1px solid #e5e0d5;"><strong>Subject:</strong> ${escapeHtml(subject)}<br/><br/>${escapeHtml(message)}</p>
      <p>Warm regards,<br/><strong>${escapeHtml(orgName)}</strong></p>
    </div>
  `;

  const adminHtml = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;border:1px solid #e5e0d5;border-radius:10px;">
      <h2 style="color:#1b4332;margin-top:0;">New Contact Message</h2>
      <p><strong>From:</strong> ${escapeHtml(name)} (${escapeHtml(email)}${phone ? ` / ${escapeHtml(phone)}` : ''})</p>
      <p><strong>Subject:</strong> ${escapeHtml(subject)}</p>
      <p><strong>Message:</strong><br/>${escapeHtml(message)}</p>
    </div>
  `;

  await Promise.allSettled([
    sendEmail({
      to: email,
      subject: `We received your inquiry - ${orgName}`,
      html: senderHtml,
      orgName,
    }),
    sendEmail({
      to: getAdminAlertEmail(orgEmail),
      subject: `[Admin Alert] New Contact Message: ${subject || name}`,
      html: adminHtml,
      orgName,
    }),
  ]);
}
