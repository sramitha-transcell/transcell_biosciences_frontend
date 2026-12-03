import { scellcareApiCall } from '../config';
import type { ApiResponse, PaginatedApiResponse } from '../config';
import type { ScellcareLead, ScellcareLeadListParams, CreateLeadPayload } from './types';

export * from './types';

// ScellCare Lead API Functions
export const scellcareLeadApi = {
  // Create new scellcare lead
  create: async (lead: CreateLeadPayload | Partial<ScellcareLead>): Promise<ApiResponse<ScellcareLead>> => {
    return scellcareApiCall<ApiResponse<ScellcareLead>>('/scellcare_lead/create', {
      method: 'POST',
      body: JSON.stringify(lead),
    });
  },

  // Get all leads with pagination and filters
  list: async (params?: ScellcareLeadListParams): Promise<PaginatedApiResponse<ScellcareLead>> => {
    const queryParams = new URLSearchParams();
    if (params?.page_no) queryParams.append('page_no', params.page_no.toString());
    if (params?.per_page) queryParams.append('per_page', params.per_page.toString());
    if (params?.is_active !== undefined) queryParams.append('is_active', params.is_active.toString());
    if (params?.search) queryParams.append('search', params.search);
    if (params?.status) queryParams.append('status', params.status);
    if (params?.call_outcome) queryParams.append('call_outcome', params.call_outcome);

    const queryString = queryParams.toString();
    return scellcareApiCall<PaginatedApiResponse<ScellcareLead>>(`/scellcare_lead${queryString ? `?${queryString}` : ''}`);
  },

  // Get single lead by ID
  get: async (id: string | number): Promise<ApiResponse<ScellcareLead>> => {
    return scellcareApiCall<ApiResponse<ScellcareLead>>(`/scellcare_lead/${id}`);
  },

  // Update lead
  update: async (id: string | number, lead: Partial<ScellcareLead>): Promise<ApiResponse<ScellcareLead>> => {
    return scellcareApiCall<ApiResponse<ScellcareLead>>(`/scellcare_lead/${id}/update`, {
      method: 'POST',
      body: JSON.stringify(lead),
    });
  },

  // Upsert lead (create or update based on lookup)
  upsert: async (lead: Partial<ScellcareLead>): Promise<ApiResponse<ScellcareLead>> => {
    return scellcareApiCall<ApiResponse<ScellcareLead>>('/scellcare_lead/upsert', {
      method: 'POST',
      body: JSON.stringify(lead),
    });
  },

  // Delete lead (soft delete)
  delete: async (id: string | number): Promise<ApiResponse<ScellcareLead>> => {
    return scellcareApiCall<ApiResponse<ScellcareLead>>(`/scellcare_lead/${id}/delete`, {
      method: 'DELETE',
    });
  },
};

// Export individual API for backward compatibility
export default scellcareLeadApi;
