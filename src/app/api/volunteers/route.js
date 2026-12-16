import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { volunteerSchema } from '@/lib/validation';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { sendVolunteerEmails } from '@/lib/email';

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`volunteer:${ip}`, {
      limit: 10,
      windowMs: 60_000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many submissions. Please retry after ${rate.retryAfterSec} seconds.`,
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
    const parsed = volunteerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            'Please check your volunteer form fields.',
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const { data: inserted, error } = await adminDb
      .from('volunteers')
      .insert({
        full_name: data.fullName,
        email: data.email,
        phone: data.phone,
        interest: data.interest,
        availability: data.availability,
        message: data.message || null,
        status: 'pending',
      })
      .select('id, created_at')
      .single();

    if (error) {
      return NextResponse.json(
        { error: 'Unable to save volunteer application.' },
        { status: 500 }
      );
    }

    const { data: org } = await adminDb
      .from('organization_settings')
      .select('organization_name, email')
      .limit(1)
      .maybeSingle();

    await sendVolunteerEmails({
      fullName: data.fullName,
      email: data.email,
      phone: data.phone,
      interest: data.interest,
      availability: data.availability,
      message: data.message,
      orgName: org?.organization_name || 'Janaseva Ashrama',
      orgEmail: org?.email,
    }).catch(() => {});

    return NextResponse.json(
      {
        message:
          'Thank you for volunteering! Our coordinator will reach out soon.',
        id: inserted.id,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: 'Unexpected error while submitting volunteer application.' },
      { status: 500 }
    );
  }
}
