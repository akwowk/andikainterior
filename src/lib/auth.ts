import { apiRequest } from '@/lib/api';
import type { NewCustomerInput, UserProfile } from '@/types/auth';

export const DEFAULT_ADMIN_EMAIL = 'admin@andikainterior.my.id';
export const DEFAULT_ADMIN_PASSWORD = 'admin123';

const LOCAL_SESSION_KEY = 'andika_active_profile';

function getStoredActiveProfile(): UserProfile | null {
  try {
    const raw = localStorage.getItem(LOCAL_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function setStoredActiveProfile(profile: UserProfile | null) {
  try {
    if (profile) {
      localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(profile));
    } else {
      localStorage.removeItem(LOCAL_SESSION_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export async function loginUser(emailInput: string, passwordInput: string): Promise<UserProfile> {
  const email = emailInput.trim().toLowerCase();
  const password = passwordInput;

  try {
    // 1. Authenticate directly against MariaDB backend
    const profile = await apiRequest<UserProfile>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    setStoredActiveProfile(profile);
    return profile;
  } catch (err) {
    throw new Error(err instanceof Error ? err.message : 'Login gagal. Periksa email dan password.');
  }
}

export async function logoutUser(): Promise<void> {
  try {
    await apiRequest('/auth/logout', { method: 'POST' });
  } finally {
    setStoredActiveProfile(null);
  }
}

export async function getActiveProfile(): Promise<UserProfile | null> {
  return getStoredActiveProfile();
}

export async function createCustomer(input: NewCustomerInput): Promise<UserProfile> {
  const email = input.email.trim().toLowerCase();
  const password = input.password || 'cust123456';
  const fullName = input.full_name.trim();
  const phone = input.phone?.trim() || null;
  const address = input.address?.trim() || null;

  try {
    // Inserts directly into MariaDB `users` table
    const createdProfile = await apiRequest<UserProfile>('/auth/customers', {
      method: 'POST',
      body: JSON.stringify({
        full_name: fullName,
        email,
        password,
        phone,
        address,
      }),
    });

    return createdProfile;
  } catch (err) {
    throw new Error(err instanceof Error ? err.message : 'Gagal membuat akun customer di database.');
  }
}

export async function fetchAllCustomers(): Promise<UserProfile[]> {
  try {
    const list = await apiRequest<UserProfile[]>('/auth/customers');
    return list;
  } catch (err) {
    console.warn('Gagal memuat daftar customer dari MariaDB:', err);
    return [];
  }
}
