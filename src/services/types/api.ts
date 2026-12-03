// Shared API response types centralized here

export interface ApiResponse<T> {
  meta: {
    status: boolean;
    message: string;
  };
  data: T;
}

export interface PaginationResponse {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface PaginatedApiResponse<T> {
  meta: {
    status: boolean;
    message: string;
  };
  data: T[];
  pagination: PaginationResponse;
}

