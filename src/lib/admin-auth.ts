import crypto from 'node:crypto';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function verifyAdminRequest(req: Request): Promise<{
  authorized: boolean;
  reason?: string;
  actor?: string;
}> {
  // 1. Check server-side admin access key header if configured
  const configuredKey = process.env.AURELIA_ADMIN_ACCESS_KEY;
  const providedKey = req.headers.get('x-aurelia-admin-key');
  if (configuredKey && providedKey) {
    const a = Buffer.from(configuredKey, 'utf8');
    const b = Buffer.from(providedKey, 'utf8');
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
      return { authorized: true, actor: 'admin-key' };
    }
  }

  // 2. Check authenticated Supabase session with profiles.role === 'admin'
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      authorized: false,
      reason:
        'Supabase is not configured and no valid AURELIA_ADMIN_ACCESS_KEY was provided.',
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { authorized: false, reason: 'Authentication required.' };
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, email')
    .eq('id', user.id)
    .single();

  if (!profile || profile.role !== 'admin') {
    return { authorized: false, reason: 'Administrator role required.' };
  }

  return { authorized: true, actor: profile.email ?? user.id };
}
