/**
 * Cloudinary Media Integration Boundary
 *
 * When NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME is configured, studio photography or
 * external Draco GLB assets can be served via Cloudinary CDN transformations.
 */

export function isCloudinaryConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME);
}

export function buildCloudinaryAssetUrl(
  publicId: string,
  options: { width?: number; quality?: string; format?: string } = {}
): string | null {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  if (!cloudName) return null;

  const transforms: string[] = [];
  if (options.width) transforms.push(`w_${options.width}`);
  transforms.push(`q_${options.quality ?? 'auto'}`);
  transforms.push(`f_${options.format ?? 'auto'}`);

  return `https://res.cloudinary.com/${cloudName}/image/upload/${transforms.join(',')}/${publicId}`;
}
