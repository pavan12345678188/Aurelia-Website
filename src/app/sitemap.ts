import type { MetadataRoute } from 'next';
import { DEMONSTRATION_PRODUCTS } from '@/data/catalogue';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const staticRoutes = [
    '',
    '/collections',
    '/configurator',
    '/try-on',
    '/consultant',
    '/wishlist',
    '/checkout',
    '/orders',
    '/auth',
  ];

  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === '' ? 'weekly' : 'monthly',
    priority: route === '' ? 1 : 0.8,
  }));

  for (const product of DEMONSTRATION_PRODUCTS) {
    entries.push({
      url: `${baseUrl}/products/${product.slug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    });
  }

  return entries;
}
