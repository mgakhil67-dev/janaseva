const PLACEHOLDER_MARKERS = [
  'your-project-id',
  'your-supabase-anon-key',
  'your-supabase-service-role-key',
  'your_key',
  'example.supabase.co',
];

function isValidHttpUrl(value) {
  if (!value || typeof value !== 'string') return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isPlaceholder(value) {
  if (!value || typeof value !== 'string') return true;
  const trimmed = value.trim();
  if (!trimmed) return true;
  return PLACEHOLDER_MARKERS.some((marker) =>
    trimmed.toLowerCase().includes(marker)
  );
}

export function getSupabasePublicConfig() {
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || '';
  const rawAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || '';

  const missingVars = [];
  const invalidVars = [];

  if (!rawUrl || isPlaceholder(rawUrl)) {
    missingVars.push('NEXT_PUBLIC_SUPABASE_URL');
  } else if (!isValidHttpUrl(rawUrl)) {
    invalidVars.push('NEXT_PUBLIC_SUPABASE_URL');
  }

  if (!rawAnonKey || isPlaceholder(rawAnonKey)) {
    missingVars.push('NEXT_PUBLIC_SUPABASE_ANON_KEY');
  }

  return {
    configured: missingVars.length === 0 && invalidVars.length === 0,
    url: rawUrl,
    anonKey: rawAnonKey,
    missingVars,
    invalidVars,
  };
}

export function getSupabaseAdminConfig() {
  const pub = getSupabasePublicConfig();
  const rawServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || '';

  const missingVars = [...pub.missingVars];
  if (!rawServiceKey || isPlaceholder(rawServiceKey)) {
    missingVars.push('SUPABASE_SERVICE_ROLE_KEY');
  }

  return {
    configured:
      pub.configured &&
      Boolean(rawServiceKey) &&
      !isPlaceholder(rawServiceKey),
    url: pub.url,
    serviceRoleKey: rawServiceKey,
    missingVars,
    invalidVars: pub.invalidVars,
  };
}
