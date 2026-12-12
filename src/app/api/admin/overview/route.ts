import { NextResponse } from 'next/server';
import { verifyAdminRequest } from '@/lib/admin-auth';
import { COLLECTIONS, DEMONSTRATION_PRODUCTS } from '@/data/catalogue';
import { createSupabaseServiceClient } from '@/lib/supabase/server';

export async function GET(req: Request) {
  const auth = await verifyAdminRequest(req);
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.reason ?? 'Forbidden' }, { status: 403 });
  }

  const service = createSupabaseServiceClient();
  if (service) {
    const [productsRes, ordersRes, profilesRes, enquiriesRes] = await Promise.all([
      service.from('products').select('*').order('created_at', { ascending: false }),
      service.from('orders').select('*').order('created_at', { ascending: false }),
      service.from('profiles').select('id, email, full_name, role, created_at'),
      service.from('enquiries').select('*').order('created_at', { ascending: false }),
    ]);

    return NextResponse.json({
      source: 'supabase',
      actor: auth.actor,
      collections: COLLECTIONS,
      products: productsRes.data?.length ? productsRes.data : DEMONSTRATION_PRODUCTS,
      orders: ordersRes.data ?? [],
      customers: profilesRes.data ?? [],
      enquiries: enquiriesRes.data ?? [],
    });
  }

  return NextResponse.json({
    source: 'demonstration-store',
    actor: auth.actor,
    collections: COLLECTIONS,
    products: DEMONSTRATION_PRODUCTS,
    orders: [],
    customers: [],
    enquiries: [],
  });
}
