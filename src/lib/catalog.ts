import { apiRequest } from '@/lib/api';

export const CATALOG_CATEGORIES = [
  'Kitchen Set',
  'Lemari',
  'Walk-in Closet',
  'Meja & Rak',
  'Furnitur Studio',
  'Lainnya',
] as const;

export type CatalogCategory = (typeof CATALOG_CATEGORIES)[number];

export interface CatalogItem {
  id: string;
  title: string;
  category: CatalogCategory;
  description: string | null;
  imageUrl: string;
  createdAt: string;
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

export async function fetchCatalogItems(): Promise<CatalogItem[]> {
  try {
    return await apiRequest<CatalogItem[]>('/catalog');
  } catch (err) {
    console.warn('Gagal memuat katalog dari MariaDB:', err);
    return [];
  }
}

export async function createCatalogItem(input: NewCatalogItemInput): Promise<CatalogItem> {
  const validationError = validateCatalogImage(input.file);
  if (validationError) {
    throw new Error(validationError);
  }

  // 1. Upload photo to Google Drive API (via backend server)
  const formData = new FormData();
  formData.append('file', input.file);

  const uploadRes = await apiRequest<{ url: string }>('/upload/single', {
    method: 'POST',
    body: formData,
  });

  const imageUrl = uploadRes.url;

  // 2. Insert item into MariaDB `furniture_catalog` table
  return await apiRequest<CatalogItem>('/catalog', {
    method: 'POST',
    body: JSON.stringify({
      title: input.title.trim(),
      category: input.category,
      description: input.description.trim() || null,
      imageUrl,
    }),
  });
}

export async function updateCatalogItem(input: UpdateCatalogItemInput): Promise<CatalogItem> {
  let imageUrl = input.currentImageUrl;

  if (input.file) {
    const validationError = validateCatalogImage(input.file);
    if (validationError) {
      throw new Error(validationError);
    }
    const formData = new FormData();
    formData.append('file', input.file);

    const uploadRes = await apiRequest<{ url: string }>('/upload/single', {
      method: 'POST',
      body: formData,
    });
    imageUrl = uploadRes.url;
  }

  return await apiRequest<CatalogItem>(`/catalog/${input.id}`, {
    method: 'PUT',
    body: JSON.stringify({
      title: input.title.trim(),
      category: input.category,
      description: input.description.trim() || null,
      imageUrl,
    }),
  });
}

export async function deleteCatalogItem(id: string): Promise<void> {
  await apiRequest(`/catalog/${id}`, {
    method: 'DELETE',
  });
}
