import { NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import {
  ALLOWED_DOC_TYPES,
  ALLOWED_IMAGE_TYPES,
  MAX_DOC_BYTES,
  MAX_IMAGE_BYTES,
} from '@/lib/validation';

const BUCKET_RULES = {
  'gallery-images': {
    types: ALLOWED_IMAGE_TYPES,
    maxBytes: MAX_IMAGE_BYTES,
  },
  'campaign-images': {
    types: ALLOWED_IMAGE_TYPES,
    maxBytes: MAX_IMAGE_BYTES,
  },
  'org-assets': {
    types: [...ALLOWED_IMAGE_TYPES, 'image/svg+xml'],
    maxBytes: 3 * 1024 * 1024,
  },
  'transparency-docs': {
    types: ALLOWED_DOC_TYPES,
    maxBytes: MAX_DOC_BYTES,
  },
};

export async function POST(request) {
  const auth = await getAuthenticatedAdmin();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const bucket = String(formData.get('bucket') || 'gallery-images');

    const rules = BUCKET_RULES[bucket];
    if (!rules) {
      return NextResponse.json(
        { error: 'Invalid upload destination bucket.' },
        { status: 400 }
      );
    }

    if (!file || typeof file === 'string') {
      return NextResponse.json(
        { error: 'No file provided for upload.' },
        { status: 400 }
      );
    }

    if (!rules.types.includes(file.type)) {
      return NextResponse.json(
        {
          error: `Unsupported file type (${file.type}). Allowed: ${rules.types.join(', ')}`,
        },
        { status: 400 }
      );
    }

    if (file.size > rules.maxBytes) {
      return NextResponse.json(
        {
          error: `File exceeds maximum allowed size (${Math.round(rules.maxBytes / 1048576)} MB).`,
        },
        { status: 400 }
      );
    }

    const adminDb = createAdminClient();
    const rawExt = (file.name?.split('.').pop() || 'bin')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
    const filePath = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${rawExt}`;
    const arrayBuffer = await file.arrayBuffer();

    const { error: uploadError } = await adminDb.storage
      .from(bucket)
      .upload(filePath, Buffer.from(arrayBuffer), {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json(
        { error: uploadError.message || 'Storage upload failed.' },
        { status: 500 }
      );
    }

    const { data: publicUrlData } = adminDb.storage
      .from(bucket)
      .getPublicUrl(filePath);

    return NextResponse.json({
      url: publicUrlData.publicUrl,
      path: filePath,
      bucket,
    });
  } catch (err) {
    console.error('Upload error:', err);
    return NextResponse.json(
      { error: 'Unexpected error uploading file.' },
      { status: 500 }
    );
  }
}
