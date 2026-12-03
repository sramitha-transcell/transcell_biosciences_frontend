// API Configuration
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
export const SCELLCARE_API_BASE_URL = import.meta.env.VITE_SCELLCARE_API_BASE_URL;
export const PREGEN_API_BASE_URL = import.meta.env.VITE_PREGEN_API_BASE_URL;
export const TRANSVIDAN_API_BASE_URL = import.meta.env.VITE_TRANSVIDAN_API_BASE_URL || API_BASE_URL;

// Helper function to get auth token
export const getAuthToken = () => {
  return localStorage.getItem('auth_token') || sessionStorage.getItem("auth_token") || '';
};

// Standard API Response Interface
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

// Helper function for API calls
export const apiCall = async <T>(url: string, options: RequestInit = {}): Promise<T> => {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${url}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.meta?.message || `HTTP error! status: ${response.status}`);
  }

  const data = await response.json();
  
  if (!data.meta.status) {
    throw new Error(data.meta.message || "Operation failed");
  }

  return data;
};

// Helper function for Scell Care microservice API calls
export const scellcareApiCall = async <T>(url: string, options: RequestInit = {}): Promise<T> => {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${SCELLCARE_API_BASE_URL}${url}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.meta?.message || `HTTP error! status: ${response.status}`);
  }

  const data = await response.json();
  
  if (!data.meta.status) {
    throw new Error(data.meta.message || "Operation failed");
  }

  return data;
};

// Helper function for Pregen microservice API calls
export const pregenApiCall = async <T>(url: string, options: RequestInit = {}): Promise<T> => {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${PREGEN_API_BASE_URL}${url}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.meta?.message || `HTTP error! status: ${response.status}`);
  }

  const data = await response.json();
  
  if (!data.meta.status) {
    throw new Error(data.meta.message || "Operation failed");
  }

  return data;
};

// Helper function for Transvidan microservice API calls
export const transvidanApiCall = async <T>(url: string, options: RequestInit = {}): Promise<T> => {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${TRANSVIDAN_API_BASE_URL}${url}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.meta?.message || `HTTP error! status: ${response.status}`);
  }

  const data = await response.json();
  
  if (!data.meta.status) {
    throw new Error(data.meta.message || "Operation failed");
  }

  return data;
};
