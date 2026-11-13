import { apiRequest } from '@/lib/api';
import type { NewProjectInput, NewProjectUpdateInput, Project, ProjectUpdate } from '@/types/project';

// Upload image to Google Drive API (via backend server)
export async function uploadProgressImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);

  try {
    const res = await apiRequest<{ url: string }>('/upload/single', {
      method: 'POST',
      body: formData,
    });
    return res.url;
  } catch (err) {
    console.error('Upload to Google Drive failed:', err);
    throw new Error('Gagal mengunggah foto ke Google Drive: ' + (err instanceof Error ? err.message : ''));
  }
}

export async function fetchProjects(): Promise<Project[]> {
  try {
    return await apiRequest<Project[]>('/projects');
  } catch (err) {
    console.warn('Gagal memuat proyek dari MariaDB:', err);
    return [];
  }
}

// Fetch all projects for a specific customer (query by ID or Email to guarantee all projects show)
export async function fetchProjectsByCustomer(customerId: string, customerEmail?: string): Promise<Project[]> {
  try {
    const identifier = customerId || customerEmail || '';
    if (!identifier) return [];
    return await apiRequest<Project[]>(`/projects/customer/${encodeURIComponent(identifier)}`);
  } catch (err) {
    console.warn('Gagal memuat proyek customer dari MariaDB:', err);
    return [];
  }
}

export async function createProject(input: NewProjectInput): Promise<Project> {
  return await apiRequest<Project>('/projects', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function updateProject(id: string, updates: Partial<Project>): Promise<Project> {
  return await apiRequest<Project>(`/projects/${id}`, {
    method: 'PUT',
    body: JSON.stringify(updates),
  });
}

export async function deleteProject(id: string): Promise<void> {
  await apiRequest(`/projects/${id}`, {
    method: 'DELETE',
  });
}

export async function fetchProjectUpdates(projectId: string): Promise<ProjectUpdate[]> {
  try {
    return await apiRequest<ProjectUpdate[]>(`/projects/${projectId}/updates`);
  } catch (err) {
    console.warn('Gagal memuat progress harian dari MariaDB:', err);
    return [];
  }
}

export async function createProjectUpdate(input: NewProjectUpdateInput): Promise<ProjectUpdate> {
  return await apiRequest<ProjectUpdate>(`/projects/${input.project_id}/updates`, {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function deleteProjectUpdate(updateId: string, projectId: string): Promise<void> {
  await apiRequest(`/projects/${projectId}/updates/${updateId}`, {
    method: 'DELETE',
  });
}
