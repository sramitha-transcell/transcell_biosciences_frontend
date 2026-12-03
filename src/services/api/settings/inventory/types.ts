export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  error?: {
    name: string;
    message: string;
  };
}

export interface PaginatedApiResponse<T> {
  success: boolean;
  message: string;
  data?: {
    resp: T[];
    pagination: {
      totalDocs: number;
      totalPages: number;
      page: number;
      limit: number;
      hasNextPage: boolean;
      hasPrevPage: boolean;
      prevPage?: number;
      nextPage?: number;
    };
  };
  error?: {
    name: string;
    message: string;
  };
}
