import { apiCall } from '../../config';
import type { ApiResponse, PaginatedApiResponse } from '../../config';
import type { SalesExecutive, SalesExecutiveListParams } from './types';

export * from './types';

// Sales Executive API Functions
export const salesExecutiveApi = {
  // Create new sales executive
  create: async (executive: SalesExecutive): Promise<ApiResponse<SalesExecutive>> => {
    return apiCall<ApiResponse<SalesExecutive>>('/sales_executive', {
      method: 'POST',
      body: JSON.stringify(executive),
    });
  },

  // Get all sales executives with pagination
  list: async (params?: SalesExecutiveListParams): Promise<PaginatedApiResponse<SalesExecutive>> => {
    const queryParams = new URLSearchParams();
    if (params?.page_no) queryParams.append('page_no', params.page_no.toString());
    if (params?.per_page) queryParams.append('per_page', params.per_page.toString());
    if (params?.is_active !== undefined) queryParams.append('is_active', params.is_active.toString());
    if (params?.full_name) queryParams.append('full_name', params.full_name);
    if (params?.chp_code) queryParams.append('chp_code', params.chp_code);
    if (params?.territory) queryParams.append('territory', params.territory);

    const queryString = queryParams.toString();
    return apiCall<PaginatedApiResponse<SalesExecutive>>(`/sales_executive${queryString ? `?${queryString}` : ''}`);
  },

  // Get single sales executive by ID
  get: async (id: number): Promise<ApiResponse<SalesExecutive>> => {
    return apiCall<ApiResponse<SalesExecutive>>(`/sales_executive/${id}`);
  },

  // Update sales executive
  update: async (id: number, executive: Partial<SalesExecutive>): Promise<ApiResponse<SalesExecutive>> => {
    return apiCall<ApiResponse<SalesExecutive>>(`/sales_executive/${id}`, {
      method: 'PUT',
      body: JSON.stringify(executive),
    });
  },

  // Delete sales executive (soft delete)
  delete: async (id: number): Promise<ApiResponse<SalesExecutive>> => {
    return apiCall<ApiResponse<SalesExecutive>>(`/sales_executive/${id}`, {
      method: 'DELETE',
    });
  },
};
