import type { UserProfile } from './auth';

export const PROJECT_STATUSES = [
  'Perencanaan',
  'Pemotongan Bahan',
  'Finishing',
  'Instalasi',
  'Selesai',
  'Tertunda',
] as const;

export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export interface Project {
  id: string;
  customer_id: string;
  title: string;
  category: string;
  status: ProjectStatus;
  progress_percentage: number;
  description: string | null;
  budget: number | null;
  start_date: string | null;
  target_date: string | null;
  created_at: string;
  updated_at: string;
  customer?: UserProfile;
}

export interface ProjectUpdate {
  id: string;
  project_id: string;
  update_date: string;
  stage_title: string;
  progress_percentage: number;
  description: string;
  images: string[];
  notes: string | null;
  created_at: string;
}

export interface NewProjectInput {
  customer_id: string;
  title: string;
  category: string;
  status?: ProjectStatus;
  progress_percentage?: number;
  description?: string;
  budget?: number | null;
  start_date?: string;
  target_date?: string;
}

export interface NewProjectUpdateInput {
  project_id: string;
  update_date: string;
  stage_title: string;
  progress_percentage: number;
  description: string;
  images?: string[];
  notes?: string;
}

