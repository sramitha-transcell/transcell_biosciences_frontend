import { apiCall } from '../../config';
import type { ApiResponse, PaginatedApiResponse } from '../../config';
import type { Hospital, HospitalListParams } from './types';

export * from './types';

// Hospital API Functions
export const hospitalApi = {
  // Create new hospital
  create: async (hospital: Hospital): Promise<ApiResponse<Hospital>> => {
    return apiCall<ApiResponse<Hospital>>('/hospital', {
      method: 'POST',
      body: JSON.stringify(hospital),
    });
  },

  // Get all hospitals with pagination
  list: async (params?: HospitalListParams): Promise<PaginatedApiResponse<Hospital>> => {
    const queryParams = new URLSearchParams();
    if (params?.page_no) queryParams.append('page_no', params.page_no.toString());
    if (params?.per_page) queryParams.append('per_page', params.per_page.toString());
    if (params?.is_active !== undefined) queryParams.append('is_active', params.is_active.toString());
    if (params?.hospital_name) queryParams.append('hospital_name', params.hospital_name);
    if (params?.departments) queryParams.append('departments', params.departments);

    const queryString = queryParams.toString();
    return apiCall<PaginatedApiResponse<Hospital>>(`/hospital${queryString ? `?${queryString}` : ''}`);
  },

  // Get single hospital by ID
  get: async (id: number): Promise<ApiResponse<Hospital>> => {
    return apiCall<ApiResponse<Hospital>>(`/hospital/${id}`);
  },

  // Update hospital
  update: async (id: number, hospital: Partial<Hospital>): Promise<ApiResponse<Hospital>> => {
    return apiCall<ApiResponse<Hospital>>(`/hospital/${id}`, {
      method: 'PUT',
      body: JSON.stringify(hospital),
    });
  },

  // Delete hospital (soft delete)
  delete: async (id: number): Promise<ApiResponse<Hospital>> => {
    return apiCall<ApiResponse<Hospital>>(`/hospital/${id}`, {
      method: 'DELETE',
    });
  },
};
