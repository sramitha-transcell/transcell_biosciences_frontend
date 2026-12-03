import type { PaginationResponse } from './api';

export interface Payout {
  id: number;
  payment_transaction_id?: string;
  client_unique_id?: string;
  amount?: number;
  payment_type?: string;
  payment_stage?: string;
  category?: string;
  payment_status?: string;
  created_by_id?: number | null;
  created_by_name?: string | null;
  created_by_role?: string | null;
  createdAt?: string;
  updatedAt?: string;

  /**
   * New payout response format (SCELLCARE can come as a group).
   * Backend may send nested payout records under different keys; we normalize to `children`.
   */
  children?: Payout[];
  records?: Payout[];
  payouts?: Payout[];
  items?: Payout[];
}

export interface PayoutListParams {
  page_no?: number;
  per_page?: number;
  category?: string;
  payment_status?: string;
  payment_transaction_id?: string;
}

export interface PayoutListResponse {
  data: Payout[];
  pagination: PaginationResponse | null;
}
