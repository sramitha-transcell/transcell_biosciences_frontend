import { pregenApiCall } from "../config";
import type {
  ApiResponse,
  PregenClient,
  PregenListParams,
  CreatePregenClientPayload,
  UpdatePregenClientPayload,
} from "@/services/types";

export interface PregenPaginationMeta {
  per_page: number;
  page_no: number;
  total_rows: number;
  total_pages: number;
}

export interface PregenListResponse {
  meta: {
    status: boolean;
    message: string;
    pagination?: PregenPaginationMeta;
  };
  data: PregenClient[];
}

const buildQueryString = (params?: PregenListParams) => {
  const query = new URLSearchParams();
  Object.entries(params || {}).forEach(([key, value]) => {
    if (typeof value !== "undefined" && value !== null && value !== "") {
      query.append(key, String(value));
    }
  });
  const qs = query.toString();
  return qs ? `?${qs}` : "";
};

export const pregenApi = {
  list: (params?: PregenListParams) =>
    pregenApiCall<PregenListResponse>(`/client${buildQueryString(params)}`),

  get: (id: number | string) =>
    pregenApiCall<ApiResponse<PregenClient>>(`/client/${id}`),

  create: (payload: CreatePregenClientPayload) =>
    pregenApiCall<ApiResponse<PregenClient>>(`/client/create`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  update: (id: number | string, payload: UpdatePregenClientPayload) =>
    pregenApiCall<ApiResponse<PregenClient>>(`/client/${id}/update`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  upsert: (payload: Partial<PregenClient>) =>
    pregenApiCall<ApiResponse<PregenClient>>(`/client/upsert`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  delete: (id: number | string) =>
    pregenApiCall<ApiResponse<PregenClient>>(`/client/${id}/delete`, {
      method: "DELETE",
    }),

  checkSyncStatus: (id: number | string) =>
    pregenApiCall<ApiResponse<{
      hasChanges: boolean;
      oldStatus: string;
      newStatus: string;
      reportAvailable: boolean;
      reportUrl: string;
      statusDetails: any;
    }>>(`/client/${id}/sync_status`),

  confirmSyncStatus: (id: number | string, payload: any) =>
    pregenApiCall<ApiResponse<PregenClient>>(`/client/${id}/sync_status`, {
      method: "POST",
      body: JSON.stringify(payload)
    }),
};

export type PregenApi = typeof pregenApi;

