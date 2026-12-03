// Lightweight HTTP helper used by Redux thunks

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL as string;
export const SCELLCARE_API_BASE_URL = import.meta.env.VITE_SCELLCARE_API_BASE_URL as string;
export const FILE_UPLOAD_API_BASE_URL = (import.meta.env.VITE_FILE_UPLOAD_API_BASE_URL as string) || "http://localhost:3004";
export const TELEPHONY_API_BASE_URL = import.meta.env.VITE_TELEPHONY_API_BASE_URL as string;

export const getAuthToken = (): string => {
  return localStorage.getItem("auth_token") || sessionStorage.getItem("auth_token") || "";
};

export type HttpMethod = "GET" | "POST" | "PUT" | "DELETE";

export async function httpCall<T>(baseUrl: string, url: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  } as Record<string, string>;

  const response = await fetch(`${baseUrl}${url}`, { ...options, headers });

  if (!response.ok) {
    const errorData: any = await response.json().catch(() => null);
    throw new Error(errorData?.meta?.message || `HTTP error! status: ${response.status}`);
  }

  const data = (await response.json()) as any;
  if (typeof data?.meta?.status === "boolean" && !data.meta.status) {
    throw new Error(data.meta.message || "Operation failed");
  }
  return data as T;
}

export async function apiCall<T>(url: string, options: RequestInit = {}): Promise<T> {
  return httpCall<T>(API_BASE_URL, url, options);
}

export async function scellcareCall<T>(url: string, options: RequestInit = {}): Promise<T> {
  return httpCall<T>(SCELLCARE_API_BASE_URL, url, options);
}

export async function fileUploadCall<T>(url: string, options: RequestInit = {}): Promise<T> {
  return httpCall<T>(FILE_UPLOAD_API_BASE_URL, url, options);

}
export async function telephonyCall<T>(url: string, options: RequestInit = {}): Promise<T> {
  return httpCall<T>(TELEPHONY_API_BASE_URL, url, options);
}

