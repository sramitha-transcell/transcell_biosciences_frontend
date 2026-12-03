import { apiCall } from '../../config';
import type { ApiResponse, PaginatedApiResponse } from './types';
import type { Inventory, InventoryListParams } from '../../../types/inventory';

export * from './types';

// Inventory API Functions
export const inventoryApi = {
  // Create new inventory
  create: async (inventory: Inventory): Promise<ApiResponse<Inventory>> => {
    return apiCall<ApiResponse<Inventory>>('/inventory', {
      method: 'POST',
      body: JSON.stringify(inventory),
    });
  },

  // Get all inventory items with pagination
  list: async (params?: InventoryListParams): Promise<PaginatedApiResponse<Inventory>> => {
    const queryParams = new URLSearchParams();
    if (params?.page_no) queryParams.append('page_no', params.page_no.toString());
    if (params?.per_page) queryParams.append('per_page', params.per_page.toString());
    if (params?.is_active !== undefined) queryParams.append('is_active', params.is_active.toString());
    if (params?.name) queryParams.append('name', params.name);
    if (params?.mobile) queryParams.append('mobile', params.mobile);
    if (params?.email) queryParams.append('email', params.email);
    if (params?.role) queryParams.append('role', params.role);
    if (params?.search) queryParams.append('search', params.search);

    const queryString = queryParams.toString();
    return apiCall<PaginatedApiResponse<Inventory>>(`/inventory${queryString ? `?${queryString}` : ''}`);
  },

  // Get single inventory item by ID
  get: async (id: number): Promise<ApiResponse<Inventory>> => {
    return apiCall<ApiResponse<Inventory>>(`/inventory/${id}`);
  },

  // Update inventory
  update: async (id: number, inventory: Partial<Inventory>): Promise<ApiResponse<Inventory>> => {
    return apiCall<ApiResponse<Inventory>>(`/inventory/${id}`, {
      method: 'PUT',
      body: JSON.stringify(inventory),
    });
  },

  // Delete inventory (soft delete)
  delete: async (id: number): Promise<ApiResponse<Inventory>> => {
    return apiCall<ApiResponse<Inventory>>(`/inventory/${id}`, {
      method: 'DELETE',
    });
  },
};
