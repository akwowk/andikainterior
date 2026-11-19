/**
 * Helper to ensure image URLs from Google Drive, backend uploads, or external sources
 * load reliably without referer/hotlinking blocks.
 */
export function formatImageUrl(url: string | null | undefined): string {
  if (!url) return '';
  const trimmed = url.trim();

  // Convert Google Drive lh3 link to direct API proxy
  const matchLh3 = trimmed.match(/lh3\.googleusercontent\.com\/d\/([a-zA-Z0-9_-]+)/);
  if (matchLh3) {
    return `/api/drive-image/${matchLh3[1]}`;
  }

  // Convert drive.google.com/file/d/ID or uc?id=ID to direct API proxy
  const matchDrive = trimmed.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?id=)([a-zA-Z0-9_-]+)/);
  if (matchDrive) {
    return `/api/drive-image/${matchDrive[1]}`;
  }

  return trimmed;
}

export interface ImageVariantSource {
  imageUrl?: string | null;
  thumbnailUrl?: string | null;
  mediumUrl?: string | null;
  originalDriveUrl?: string | null;
}

/**
 * Returns the best thumbnail URL (Cloudflare R2 WebP thumbnail with fallback)
 */
export function getThumbnailUrl(item: ImageVariantSource | null | undefined): string {
  if (!item) return '';
  return formatImageUrl(item.thumbnailUrl || item.imageUrl);
}

/**
 * Returns the best medium resolution URL (Cloudflare R2 WebP medium with fallback)
 */
export function getMediumUrl(item: ImageVariantSource | null | undefined): string {
  if (!item) return '';
  return formatImageUrl(item.mediumUrl || item.thumbnailUrl || item.imageUrl);
}

/**
 * Returns the original high-resolution URL (Google Drive original with fallback)
 */
export function getOriginalUrl(item: ImageVariantSource | null | undefined): string {
  if (!item) return '';
  return formatImageUrl(item.originalDriveUrl || item.mediumUrl || item.imageUrl);
}

