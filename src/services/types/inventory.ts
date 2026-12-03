// Inventory Types centralized here

export interface Inventory {
  id?: number;
  name: string;
  mobile: string;
  email: string;
  feedback: string;
  role: string;
  is_active?: boolean;
  created_by_id?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface InventoryListParams {
  page_no?: number;
  per_page?: number;
  is_active?: boolean;
  name?: string;
  mobile?: string;
  email?: string;
  role?: string;
  search?: string;
  created_by_id?: number;
}
