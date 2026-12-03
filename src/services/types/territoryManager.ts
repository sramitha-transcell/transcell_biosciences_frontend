export interface TerritoryManagerAddress {
  street_no?: string;
  block?: string;
  area?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  full_address?: string;
}

export interface TerritoryManager {
  id?: number;
  unique_id?: string;
  name: string;
  mobile_number: string;
  email?: string;
  address?: TerritoryManagerAddress;
  assigned_sales_executives?: number[];
  is_active?: boolean;
  created_by_role?: string;
  created_by_id?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface TerritoryManagerListParams {
  page_no?: number;
  per_page?: number;
  search?: string;
  is_active?: boolean;
}
