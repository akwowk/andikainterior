import { apiRequest } from '@/lib/api';

export interface MaterialPrice {
  id: number;
  name: string;
  category: string;
  price: number;
  unit: string;
  store_name: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Store {
  id: number;
  name: string;
  address: string | null;
  phone: string | null;
  created_at?: string;
}

export interface CreateMaterialInput {
  name: string;
  category?: string;
  price: number;
  unit: string;
  store_name: string;
  notes?: string;
}

export interface UpdateMaterialInput {
  name?: string;
  category?: string;
  price?: number;
  unit?: string;
  store_name?: string;
  notes?: string;
}

export async function fetchMaterials(search?: string, store?: string): Promise<MaterialPrice[]> {
  const params = new URLSearchParams();
  if (search && search.trim()) params.append('search', search.trim());
  if (store && store !== 'Semua') params.append('store', store);

  const qs = params.toString() ? `?${params.toString()}` : '';
  return await apiRequest<MaterialPrice[]>(`/materials${qs}`);
}

export async function createMaterial(data: CreateMaterialInput): Promise<MaterialPrice> {
  return await apiRequest<MaterialPrice>('/materials', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateMaterial(id: number, data: UpdateMaterialInput): Promise<MaterialPrice> {
  return await apiRequest<MaterialPrice>(`/materials/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteMaterial(id: number): Promise<void> {
  await apiRequest(`/materials/${id}`, {
    method: 'DELETE',
  });
}

export async function fetchStores(): Promise<Store[]> {
  try {
    return await apiRequest<Store[]>('/stores');
  } catch (err) {
    console.warn('Gagal memuat toko:', err);
    return [];
  }
}

export async function createStore(data: { name: string; address?: string; phone?: string }): Promise<Store> {
  return await apiRequest<Store>('/stores', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function deleteStore(id: number): Promise<void> {
  await apiRequest(`/stores/${id}`, {
    method: 'DELETE',
  });
}

