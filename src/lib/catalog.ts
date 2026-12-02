import { apiRequest } from '@/lib/api';

export const DEFAULT_CATALOG_CATEGORIES = [
  'Kitchen Set',
  'Lemari',
  'Walk-in Closet',
  'Meja & Rak',
  'Furnitur Studio',
  'Lainnya',
] as const;

export const CATALOG_PAGE_SIZE = 12;

export const CATALOG_CATEGORIES = DEFAULT_CATALOG_CATEGORIES;

export type CatalogCategory = string;

export interface CategoryItem {
  id: number;
  name: string;
  created_at?: string;
}

export interface CatalogItem {
  id: string;
  title: string;
  category: CatalogCategory;
  description: string | null;
  imageUrl: string;
  thumbnailUrl?: string | null;
  mediumUrl?: string | null;
  originalDriveUrl?: string | null;
  originalDriveFileId?: string | null;
  thumbnailR2Key?: string | null;
  mediumR2Key?: string | null;
  originalFilename?: string | null;
  originalWidth?: number | null;
  originalHeight?: number | null;
  processingStatus?: string | null;
  createdAt: string;
}

export interface HybridUploadResponse {
  url: string;
  id?: string;
  original_drive_file_id?: string | null;
  original_drive_url?: string | null;
  thumbnail_r2_key?: string | null;
  thumbnail_url?: string | null;
  medium_r2_key?: string | null;
  medium_url?: string | null;
  original_filename?: string | null;
  original_mime_type?: string | null;
  original_size?: number | null;
  original_width?: number | null;
  original_height?: number | null;
  processing_status?: string | null;
}

export interface NewCatalogItemInput {
  file: File;
  title: string;
  category: CatalogCategory;
  description: string;
}

export interface UpdateCatalogItemInput {
  id: string;
  title: string;
  category: CatalogCategory;
  description: string;
  file?: File | null;
  currentImageUrl: string;
}

export const CATALOG_TITLE_MAX_LENGTH = 120;
export const CATALOG_DESCRIPTION_MAX_LENGTH = 500;
export const CATALOG_IMAGE_MAX_BYTES = 10 * 1024 * 1024;
export const CATALOG_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

export function validateCatalogImage(file: File): string | null {
  if (!(CATALOG_IMAGE_TYPES as readonly string[]).includes(file.type)) {
    return 'Format gambar harus JPG, PNG, atau WebP.';
  }
  if (file.size > CATALOG_IMAGE_MAX_BYTES) {
    return 'Ukuran gambar maksimal 10 MB.';
  }
  return null;
}

export function catalogImageAlt(item: Pick<CatalogItem, 'title' | 'category'>): string {
  const title = item.title.trim();
  const category = item.category.trim();
  if (!title || !category) return title || category || 'Foto furnitur';
  return title.toLowerCase().includes(category.toLowerCase()) ? title : `${category}: ${title}`;
}

export function fetchCatalogItems(signal?: AbortSignal): Promise<CatalogItem[]> {
  return apiRequest<CatalogItem[]>('/catalog', { signal });
}

export async function createCatalogItem(input: NewCatalogItemInput): Promise<CatalogItem> {
  const validationError = validateCatalogImage(input.file);
  if (validationError) {
    throw new Error(validationError);
  }

  // 1. Upload photo to Hybrid Storage (Google Drive Original + Cloudflare R2 WebP)
  const formData = new FormData();
  formData.append('file', input.file);

  const uploadRes = await apiRequest<HybridUploadResponse>('/upload/single', {
    method: 'POST',
    body: formData,
  });

  const imageUrl = uploadRes.thumbnail_url || uploadRes.url;

  // 2. Insert item into MariaDB `furniture_catalog` table with full hybrid metadata
  return await apiRequest<CatalogItem>('/catalog', {
    method: 'POST',
    body: JSON.stringify({
      title: input.title.trim(),
      category: input.category,
      description: input.description.trim() || null,
      imageUrl,
      thumbnailUrl: uploadRes.thumbnail_url || imageUrl,
      mediumUrl: uploadRes.medium_url || imageUrl,
      originalDriveUrl: uploadRes.original_drive_url || imageUrl,
      originalDriveFileId: uploadRes.original_drive_file_id || null,
      thumbnailR2Key: uploadRes.thumbnail_r2_key || null,
      mediumR2Key: uploadRes.medium_r2_key || null,
      originalFilename: uploadRes.original_filename || input.file.name,
      originalMimeType: uploadRes.original_mime_type || input.file.type,
      originalSize: uploadRes.original_size || input.file.size,
      originalWidth: uploadRes.original_width || null,
      originalHeight: uploadRes.original_height || null,
      processingStatus: uploadRes.processing_status || 'completed',
    }),
  });
}

export async function updateCatalogItem(input: UpdateCatalogItemInput): Promise<CatalogItem> {
  let imageUrl = input.currentImageUrl;
  let hybridMeta: Partial<HybridUploadResponse> = {};

  if (input.file) {
    const validationError = validateCatalogImage(input.file);
    if (validationError) {
      throw new Error(validationError);
    }
    const formData = new FormData();
    formData.append('file', input.file);

    const uploadRes = await apiRequest<HybridUploadResponse>('/upload/single', {
      method: 'POST',
      body: formData,
    });
    imageUrl = uploadRes.thumbnail_url || uploadRes.url;
    hybridMeta = uploadRes;
  }

  return await apiRequest<CatalogItem>(`/catalog/${input.id}`, {
    method: 'PUT',
    body: JSON.stringify({
      title: input.title.trim(),
      category: input.category,
      description: input.description.trim() || null,
      imageUrl,
      thumbnailUrl: hybridMeta.thumbnail_url || (input.file ? imageUrl : undefined),
      mediumUrl: hybridMeta.medium_url || (input.file ? imageUrl : undefined),
      originalDriveUrl: hybridMeta.original_drive_url || (input.file ? imageUrl : undefined),
      originalDriveFileId: hybridMeta.original_drive_file_id,
      thumbnailR2Key: hybridMeta.thumbnail_r2_key,
      mediumR2Key: hybridMeta.medium_r2_key,
      originalFilename: hybridMeta.original_filename,
      originalMimeType: hybridMeta.original_mime_type,
      originalSize: hybridMeta.original_size,
      originalWidth: hybridMeta.original_width,
      originalHeight: hybridMeta.original_height,
    }),
  });
}

export async function deleteCatalogItem(id: string): Promise<void> {
  await apiRequest(`/catalog/${id}`, {
    method: 'DELETE',
  });
}

// --- CATEGORIES API ---
export async function fetchCategories(): Promise<CategoryItem[]> {
  try {
    return await apiRequest<CategoryItem[]>('/categories');
  } catch (err) {
    console.warn('Gagal memuat kategori dari MariaDB:', err);
    return DEFAULT_CATALOG_CATEGORIES.map((name, index) => ({ id: index + 1, name }));
  }
}

export async function createCategory(name: string): Promise<CategoryItem> {
  return await apiRequest<CategoryItem>('/categories', {
    method: 'POST',
    body: JSON.stringify({ name: name.trim() }),
  });
}

export async function updateCategory(id: number, name: string): Promise<CategoryItem> {
  return await apiRequest<CategoryItem>(`/categories/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ name: name.trim() }),
  });
}

export async function deleteCategory(id: number): Promise<void> {
  await apiRequest(`/categories/${id}`, {
    method: 'DELETE',
  });
}

// --- DOWNLOAD WITH RATE LIMIT (20/min) ---
export async function downloadCatalogItemImage(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    const res = await fetch(`/api/catalog/${id}/download`);
    if (res.status === 429) {
      const data = await res.json().catch(() => ({}));
      return {
        success: false,
        error:
          data.error ||
          'Batas download tercapai (maksimal 20 download per menit). Silakan coba lagi beberapa saat lagi.',
      };
    }
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return { success: false, error: data.error || 'Gagal mendownload gambar.' };
    }

    // Extract filename from Content-Disposition if present
    const disposition = res.headers.get('content-disposition');
    let filename = `furniture-${id}.jpg`;
    if (disposition) {
      const utfMatch = disposition.match(/filename\*=UTF-8''([^;]+)/i);
      if (utfMatch && utfMatch[1]) {
        filename = decodeURIComponent(utfMatch[1]);
      } else {
        const standardMatch = disposition.match(/filename="?([^";]+)"?/i);
        if (standardMatch && standardMatch[1]) {
          filename = standardMatch[1];
        }
      }
    }

    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Terjadi kesalahan jaringan saat mendownload.',
    };
  }
}
