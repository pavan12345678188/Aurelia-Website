import { NextResponse } from 'next/server';
import { COLLECTIONS, DEMONSTRATION_PRODUCTS } from '@/data/catalogue';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category');
  const query = searchParams.get('q')?.trim().toLowerCase();

  try {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data: dbProducts, error } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true);

      if (!error && dbProducts && dbProducts.length > 0) {
        return NextResponse.json({
          source: 'supabase',
          collections: COLLECTIONS,
          products: dbProducts,
        });
      }
    }
  } catch {
    // Fall back to demonstration catalogue when Supabase tables are not yet seeded
  }

  let items = DEMONSTRATION_PRODUCTS;
  if (category && category !== 'all') {
    items = items.filter((p) => p.collection === category);
  }
  if (query) {
    items = items.filter((p) =>
      `${p.name} ${p.collectionName} ${p.shortDescription} ${p.sku}`
        .toLowerCase()
        .includes(query)
    );
  }

  return NextResponse.json({
    source: 'demonstration-catalogue',
    collections: COLLECTIONS,
    products: items,
  });
}
