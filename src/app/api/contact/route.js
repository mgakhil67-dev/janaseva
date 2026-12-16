import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { contactSchema } from '@/lib/validation';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { sendContactEmails } from '@/lib/email';

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`contact:${ip}`, {
      limit: 10,
      windowMs: 60_000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many messages sent. Please wait ${rate.retryAfterSec} seconds.`,
        },
        { status: 429 }
      );
    }

    const adminDb = createAdminClient();
    if (!adminDb) {
      return NextResponse.json(
        { error: 'Database is not configured yet.' },
        { status: 503 }
      );
    }

    const body = await request.json();
    const parsed = contactSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            'Please check your contact details and message.',
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const { data: inserted, error } = await adminDb
      .from('contact_messages')
      .insert({
        name: data.name,
        email: data.email,
        phone: data.phone || null,
        subject: data.subject || 'General Inquiry',
        message: data.message,
        is_read: false,
        status: 'unread',
      })
      .select('id, created_at')
      .single();

    if (error) {
      return NextResponse.json(
        { error: 'Unable to send your message right now.' },
        { status: 500 }
      );
    }

    const { data: org } = await adminDb
      .from('organization_settings')
      .select('organization_name, email')
      .limit(1)
      .maybeSingle();

    await sendContactEmails({
      name: data.name,
      email: data.email,
      phone: data.phone,
      subject: data.subject || 'General Inquiry',
      message: data.message,
      orgName: org?.organization_name || 'Janaseva Ashrama',
      orgEmail: org?.email,
    }).catch(() => {});

    return NextResponse.json(
      {
        message: 'Thank you for contacting us. We will respond shortly.',
        id: inserted.id,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: 'Unexpected error while sending message.' },
      { status: 500 }
    );
  }
}
