import { z } from 'zod';

/**
 * Strips HTML tags and dangerous control characters to defend against stored XSS.
 */
export function sanitizeText(value) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[<>]/g, '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .trim();
}

export const DONATION_CATEGORY_NAMES = [
  'Support a Meal',
  'Educational Support',
  'Clothing and Essentials',
  'Healthcare Support',
  'Monthly Sponsorship',
  'General Donation',
];

export const GALLERY_CATEGORY_NAMES = [
  'Education',
  'Food and Nutrition',
  'Celebrations',
  'Sports',
  'Community Activities',
];

const phoneRegex = /^[+]?[\d\s()-]{8,18}$/;
const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;

export const createDonationOrderSchema = z.object({
  donorName: z
    .string()
    .transform(sanitizeText)
    .refine((v) => v.length >= 2 && v.length <= 120, {
      message: 'Please enter a valid full name (2-120 characters).',
    }),
  donorEmail: z
    .string()
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address.')
    .max(160),
  donorPhone: z
    .string()
    .trim()
    .refine((v) => phoneRegex.test(v), {
      message: 'Please enter a valid mobile number.',
    }),
  amount: z.coerce
    .number()
    .min(1, 'Minimum donation amount is ₹1.')
    .max(10000000, 'Amount exceeds single online transaction limit.'),
  donationCategory: z
    .string()
    .transform(sanitizeText)
    .refine((v) => v.length >= 2 && v.length <= 100, {
      message: 'Please select a donation category.',
    }),
  campaignId: z
    .string()
    .uuid()
    .optional()
    .nullable()
    .or(z.literal('')),
  donorMessage: z
    .string()
    .transform(sanitizeText)
    .refine((v) => v.length <= 500, {
      message: 'Message must be 500 characters or fewer.',
    })
    .optional()
    .default(''),
  isAnonymous: z.boolean().optional().default(false),
  panNumber: z
    .string()
    .trim()
    .toUpperCase()
    .optional()
    .default('')
    .refine((v) => v === '' || panRegex.test(v), {
      message: 'Invalid PAN format (expected e.g. ABCDE1234F).',
    }),
  billingAddress: z
    .string()
    .transform(sanitizeText)
    .refine((v) => v.length <= 300, {
      message: 'Billing address must be 300 characters or fewer.',
    })
    .optional()
    .default(''),
});

export const verifyPaymentSchema = z.object({
  razorpay_order_id: z.string().trim().min(5).max(100),
  razorpay_payment_id: z.string().trim().min(5).max(100),
  razorpay_signature: z.string().trim().min(10).max(200),
});

export const paymentFailureSchema = z.object({
  razorpay_order_id: z.string().trim().min(5).max(100),
  status: z.enum(['failed', 'cancelled']).default('failed'),
  reason: z
    .string()
    .transform(sanitizeText)
    .optional()
    .default('Payment was not completed.'),
});

export const directUpiDonationSchema = createDonationOrderSchema.extend({
  utrNumber: z
    .string()
    .trim()
    .toUpperCase()
    .refine((v) => /^[A-Z0-9]{8,40}$/.test(v), {
      message:
        'Please enter a valid UPI Transaction ID / UTR Reference (8-40 letters/digits).',
    }),
});

export const volunteerSchema = z.object({
  fullName: z
    .string()
    .transform(sanitizeText)
    .refine((v) => v.length >= 2 && v.length <= 120, {
      message: 'Please enter your full name.',
    }),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address.')
    .max(160),
  phone: z
    .string()
    .trim()
    .refine((v) => phoneRegex.test(v), {
      message: 'Please enter a valid mobile number.',
    }),
  interest: z
    .string()
    .transform(sanitizeText)
    .refine((v) => v.length >= 2 && v.length <= 120, {
      message: 'Please select an area of interest.',
    }),
  availability: z
    .string()
    .transform(sanitizeText)
    .refine((v) => v.length >= 2 && v.length <= 120, {
      message: 'Please specify your availability.',
    }),
  message: z
    .string()
    .transform(sanitizeText)
    .refine((v) => v.length <= 1000, {
      message: 'Message must be 1000 characters or fewer.',
    })
    .optional()
    .default(''),
});

export const contactSchema = z.object({
  name: z
    .string()
    .transform(sanitizeText)
    .refine((v) => v.length >= 2 && v.length <= 120, {
      message: 'Please enter your name.',
    }),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address.')
    .max(160),
  phone: z
    .string()
    .trim()
    .optional()
    .default('')
    .refine((v) => v === '' || phoneRegex.test(v), {
      message: 'Please enter a valid phone number.',
    }),
  subject: z
    .string()
    .transform(sanitizeText)
    .refine((v) => v.length <= 150, {
      message: 'Subject must be 150 characters or fewer.',
    })
    .optional()
    .default('General Inquiry'),
  message: z
    .string()
    .transform(sanitizeText)
    .refine((v) => v.length >= 5 && v.length <= 2000, {
      message: 'Please enter a message (at least 5 characters).',
    }),
});

export const campaignSchema = z.object({
  title: z
    .string()
    .transform(sanitizeText)
    .refine((v) => v.length >= 3 && v.length <= 140, {
      message: 'Title must be between 3 and 140 characters.',
    }),
  description: z
    .string()
    .transform(sanitizeText)
    .refine((v) => v.length >= 10 && v.length <= 2000, {
      message: 'Description must be between 10 and 2000 characters.',
    }),
  target_amount: z.coerce
    .number()
    .min(100, 'Target amount must be at least ₹100.')
    .max(100000000),
  image_url: z.string().trim().url().optional().nullable().or(z.literal('')),
  storage_path: z.string().trim().optional().nullable().or(z.literal('')),
  status: z.enum(['active', 'paused', 'completed', 'archived']).default('active'),
});

export const gallerySchema = z.object({
  title: z
    .string()
    .transform(sanitizeText)
    .refine((v) => v.length >= 2 && v.length <= 140, {
      message: 'Caption title must be 2-140 characters.',
    }),
  description: z
    .string()
    .transform(sanitizeText)
    .refine((v) => v.length <= 500, {
      message: 'Description must be 500 characters or fewer.',
    })
    .optional()
    .default(''),
  image_url: z
    .string()
    .trim()
    .refine(
      (v) => v.startsWith('/images/') || /^https?:\/\/.+/.test(v),
      'Valid image URL is required.'
    ),
  storage_path: z.string().trim().optional().nullable(),
  category: z.enum(GALLERY_CATEGORY_NAMES),
});

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const ALLOWED_DOC_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5MB
export const MAX_DOC_BYTES = 10 * 1024 * 1024; // 10MB
