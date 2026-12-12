import { NextResponse } from 'next/server';
import { z } from 'zod';
import { verifyAdminRequest } from '@/lib/admin-auth';
import { createSupabaseServiceClient } from '@/lib/supabase/server';

const updateProductSchema = z.object({
  id: z.string().min(1),
  priceINR: z.number().int().nonnegative().optional(),
  stockCount: z.number().int().nonnegative().optional(),
  stockStatus: z.enum(['in_stock', 'made_to_order', 'limited_edition', 'out_of_stock']).optional(),
});

export async function PATCH(req: Request) {
  const auth = await verifyAdminRequest(req);
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.reason ?? 'Forbidden' }, { status: 403 });
  }

  const body = await req.json();
  const parsed = updateProductSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid product update payload.' }, { status: 400 });
  }

  const service = createSupabaseServiceClient();
  if (!service) {
    return NextResponse.json(
      {
        persisted: false,
        error: 'SUPABASE_SERVICE_ROLE_KEY is required to persist admin product updates.',
      },
      { status: 503 }
    );
  }

  const updateFields: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (parsed.data.priceINR !== undefined) updateFields.price_inr = parsed.data.priceINR;
  if (parsed.data.stockCount !== undefined) updateFields.stock_count = parsed.data.stockCount;
  if (parsed.data.stockStatus !== undefined) updateFields.stock_status = parsed.data.stockStatus;

  const { error } = await service.from('products').update(updateFields).eq('id', parsed.data.id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ persisted: true });
}
