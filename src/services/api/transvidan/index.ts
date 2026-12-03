import { transvidanApiCall } from "../config";
import type {
  ApiResponse,
  TransvidanCase,
  TransvidanListParams,
  CreateTransvidanPayload,
  UpdateTransvidanPayload,
} from "@/services/types";

export interface TransvidanPaginationMeta {
  per_page: number;
  page_no: number;
  total_rows: number;
  total_pages: number;
}

export interface TransvidanListResponse {
  meta: {
    status: boolean;
    message: string;
    pagination?: TransvidanPaginationMeta;
  };
  data: TransvidanCase[];
}

const buildQueryString = (params?: TransvidanListParams) => {
  const query = new URLSearchParams();
  Object.entries(params || {}).forEach(([key, value]) => {
    if (typeof value !== "undefined" && value !== null && value !== "") {
      query.append(key, String(value));
    }
  });
  const qs = query.toString();
  return qs ? `?${qs}` : "";
};

export const transvidanApi = {
  list: (params?: TransvidanListParams) =>
    transvidanApiCall<TransvidanListResponse>(`${buildQueryString(params)}`),

  get: (id: number | string) =>
    transvidanApiCall<ApiResponse<TransvidanCase>>(`/${id}`),

  create: (payload: CreateTransvidanPayload) =>
    transvidanApiCall<ApiResponse<TransvidanCase>>(`/create`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  update: (id: number | string, payload: UpdateTransvidanPayload) =>
    transvidanApiCall<ApiResponse<TransvidanCase>>(`/${id}/update`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  upsert: (payload: Partial<TransvidanCase>) =>
    transvidanApiCall<ApiResponse<TransvidanCase>>(`/upsert`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  delete: (id: number | string) =>
    transvidanApiCall<ApiResponse<TransvidanCase>>(`/${id}/delete`, {
      method: "DELETE",
    }),
};

export type TransvidanApi = typeof transvidanApi;

export * from './mesen';
export * from './enrollment';
export * from './procedure';
