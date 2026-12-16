import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';

import {
  isRazorpayConfigured,
  verifyRazorpayPaymentSignature,
  verifyRazorpayWebhookSignature,
} from '../src/lib/razorpay.js';
import {
  createReceiptAccessToken,
  generateReceiptNumber,
  verifyReceiptAccessToken,
} from '../src/lib/receipt.js';
import {
  createDonationOrderSchema,
  directUpiDonationSchema,
  volunteerSchema,
  contactSchema,
  sanitizeText,
} from '../src/lib/validation.js';
import { escapeCsvCell } from '../src/lib/format.js';
import { checkRateLimit } from '../src/lib/rate-limit.js';
import {
  getSupabaseAdminConfig,
  getSupabasePublicConfig,
} from '../src/lib/supabase/config.js';

test('Razorpay payment signature verification accepts valid HMAC and rejects tampered signatures', () => {
  process.env.RAZORPAY_KEY_SECRET = 'test_secret_key_12345';
  const orderId = 'order_Test123456';
  const paymentId = 'pay_Test987654';

  const validSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  assert.equal(
    verifyRazorpayPaymentSignature({
      orderId,
      paymentId,
      signature: validSignature,
    }),
    true
  );

  assert.equal(
    verifyRazorpayPaymentSignature({
      orderId,
      paymentId,
      signature: '0'.repeat(64),
    }),
    false
  );

  assert.equal(
    verifyRazorpayPaymentSignature({
      orderId: 'order_Tampered',
      paymentId,
      signature: validSignature,
    }),
    false
  );
});

test('Razorpay webhook signature verification validates raw body correctly', () => {
  process.env.RAZORPAY_WEBHOOK_SECRET = 'webhook_secret_xyz';
  const rawBody = JSON.stringify({ event: 'payment.captured', payload: {} });
  const sig = crypto
    .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET)
    .update(rawBody)
    .digest('hex');

  assert.equal(verifyRazorpayWebhookSignature(rawBody, sig), true);
  assert.equal(verifyRazorpayWebhookSignature(`${rawBody} `, sig), false);
  assert.equal(verifyRazorpayWebhookSignature(rawBody, 'invalid'), false);
});

test('Receipt number format and HMAC anti-enumeration token verification', () => {
  const receipt = generateReceiptNumber();
  assert.match(receipt, /^JSA-\d{8}-[A-F0-9]{6}$/);

  const orderId = 'order_ABC123';
  const token = createReceiptAccessToken(receipt, orderId);
  assert.equal(verifyReceiptAccessToken(receipt, orderId, token), true);
  assert.equal(
    verifyReceiptAccessToken(receipt, 'order_OTHER', token),
    false
  );
  assert.equal(verifyReceiptAccessToken(receipt, orderId, 'wrong'), false);
});

test('Input validation and XSS sanitization protect donation, volunteer, and contact schemas', () => {
  assert.equal(sanitizeText('<script>alert(1)</script>Hello'), 'scriptalert(1)/scriptHello');

  const validDonation = createDonationOrderSchema.safeParse({
    donorName: 'Asha Sharma',
    donorEmail: 'ASHA@example.com',
    donorPhone: '+91 9876543210',
    amount: 1500,
    donationCategory: 'Support a Meal',
    isAnonymous: false,
    panNumber: 'ABCDE1234F',
  });
  assert.equal(validDonation.success, true);
  assert.equal(validDonation.data.donorEmail, 'asha@example.com');

  const invalidDonation = createDonationOrderSchema.safeParse({
    donorName: 'A',
    donorEmail: 'not-an-email',
    donorPhone: '12',
    amount: 0,
    donationCategory: 'Support a Meal',
  });
  assert.equal(invalidDonation.success, false);

  const validVolunteer = volunteerSchema.safeParse({
    fullName: 'Rohan Rao',
    email: 'rohan@example.com',
    phone: '9876543210',
    interest: 'Teaching & Evening Tutoring',
    availability: 'Weekends',
    message: 'Happy to tutor math.',
  });
  assert.equal(validVolunteer.success, true);

  const validContact = contactSchema.safeParse({
    name: 'Meera Nair',
    email: 'meera@example.com',
    message: 'Would like to visit the campus this Sunday.',
  });
  assert.equal(validContact.success, true);
});

test('CSV export neutralizes formula injection payloads', () => {
  assert.equal(escapeCsvCell('=CMD("calc")'), `"'=CMD(""calc"")"`);
  assert.equal(escapeCsvCell('+1234'), `"' +1234"`.replace(' ', ''));
  assert.equal(escapeCsvCell('Normal Donor'), '"Normal Donor"');
});

test('Rate limiter blocks excessive requests within window', () => {
  const key = `test-rate-${Date.now()}`;
  for (let i = 0; i < 3; i++) {
    assert.equal(checkRateLimit(key, { limit: 3, windowMs: 60000 }).allowed, true);
  }
  const blocked = checkRateLimit(key, { limit: 3, windowMs: 60000 });
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSec >= 1);
});

test('Supabase config validator detects missing, placeholder, invalid URLs, and valid values', () => {
  const prevUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const prevAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const prevSrv = process.env.SUPABASE_SERVICE_ROLE_KEY;

  try {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;

    const missing = getSupabasePublicConfig();
    assert.equal(missing.configured, false);
    assert.deepEqual(missing.missingVars, [
      'NEXT_PUBLIC_SUPABASE_URL',
      'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    ]);

    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://your-project-id.supabase.co';
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'your-supabase-anon-key';
    const placeholder = getSupabasePublicConfig();
    assert.equal(placeholder.configured, false);
    assert.deepEqual(placeholder.missingVars, [
      'NEXT_PUBLIC_SUPABASE_URL',
      'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    ]);

    process.env.NEXT_PUBLIC_SUPABASE_URL = 'not-a-url';
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.valid';
    const invalidUrl = getSupabasePublicConfig();
    assert.equal(invalidUrl.configured, false);
    assert.deepEqual(invalidUrl.invalidVars, ['NEXT_PUBLIC_SUPABASE_URL']);

    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://abcdefghij.supabase.co';
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'service-role-real-key-value';
    assert.equal(getSupabasePublicConfig().configured, true);
    assert.equal(getSupabaseAdminConfig().configured, true);
  } finally {
    if (prevUrl === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    else process.env.NEXT_PUBLIC_SUPABASE_URL = prevUrl;
    if (prevAnon === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    else process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = prevAnon;
    if (prevSrv === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    else process.env.SUPABASE_SERVICE_ROLE_KEY = prevSrv;
  }
});

test('Direct Axis UPI validation and Razorpay placeholder detection', () => {
  const validUpi = directUpiDonationSchema.safeParse({
    donorName: 'Kiran Kumar',
    donorEmail: 'kiran@example.com',
    donorPhone: '9980359595',
    amount: 1000,
    donationCategory: 'Support a Meal',
    utrNumber: '435128904321',
  });
  assert.equal(validUpi.success, true);

  const badUtr = directUpiDonationSchema.safeParse({
    donorName: 'Kiran Kumar',
    donorEmail: 'kiran@example.com',
    donorPhone: '9980359595',
    amount: 1000,
    donationCategory: 'Support a Meal',
    utrNumber: '123',
  });
  assert.equal(badUtr.success, false);

  const prevId = process.env.RAZORPAY_KEY_ID;
  const prevSec = process.env.RAZORPAY_KEY_SECRET;
  try {
    process.env.RAZORPAY_KEY_ID = 'rzp_test_your_key_id';
    process.env.RAZORPAY_KEY_SECRET = 'your_razorpay_key_secret';
    assert.equal(isRazorpayConfigured(), false);
  } finally {
    if (prevId === undefined) delete process.env.RAZORPAY_KEY_ID;
    else process.env.RAZORPAY_KEY_ID = prevId;
    if (prevSec === undefined) delete process.env.RAZORPAY_KEY_SECRET;
    else process.env.RAZORPAY_KEY_SECRET = prevSec;
  }
});
