import { transvidanApiCall } from "../config";
import type { ApiResponse } from "@/services/types";
import type {
  MesenCollection,
  MesenListParams,
  CreateMesenPayload,
  UpdateMesenPayload,
} from "@/services/types/mesen";

export interface MesenListResponse {
  meta: { status: boolean; message: string; pagination?: any };
  data: MesenCollection[];
}

const buildQueryString = (params?: MesenListParams) => {
  const query = new URLSearchParams();
  Object.entries(params || {}).forEach(([key, value]) => {
    if (typeof value !== "undefined" && value !== null && value !== "") {
      query.append(key, String(value));
    }
  });
  const qs = query.toString();
  return qs ? `?${qs}` : "";
};

export const mesenCollectionApi = {
  list: (params?: MesenListParams) =>
    transvidanApiCall<MesenListResponse>(`/mesen-collection/list${buildQueryString(params)}`),

  get: (id: number | string) =>
    transvidanApiCall<ApiResponse<MesenCollection>>(`/mesen-collection/${id}`),

  create: (payload: CreateMesenPayload) =>
    transvidanApiCall<ApiResponse<MesenCollection>>(`/mesen-collection/create`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  update: (id: number | string, payload: UpdateMesenPayload) =>
    transvidanApiCall<ApiResponse<MesenCollection>>(`/mesen-collection/${id}/update`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  delete: (id: number | string) =>
    transvidanApiCall<ApiResponse<MesenCollection>>(`/mesen-collection/${id}/delete`, {
      method: "DELETE",
    }),
};
