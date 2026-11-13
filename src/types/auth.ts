export type UserRole = 'admin' | 'customer';

export interface UserProfile {
  id: string;
  email: string;
  role: UserRole;
  full_name: string;
  phone?: string | null;
  address?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface NewCustomerInput {
  email: string;
  password?: string;
  full_name: string;
  phone?: string;
  address?: string;
}

