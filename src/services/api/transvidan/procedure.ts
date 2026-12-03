import { transvidanApiCall } from "../config";
import type { ApiResponse } from "@/services/types";
import type {
  ProcedureCase,
  ProcedureListParams,
  CreateProcedurePayload,
  UpdateProcedurePayload,
} from "@/services/types/transvidan";

export interface ProcedureListResponse {
  meta: { status: boolean; message: string; pagination?: any };
  data: ProcedureCase[];
}

const buildQueryString = (params?: ProcedureListParams) => {
  const query = new URLSearchParams();
  Object.entries(params || {}).forEach(([key, value]) => {
    if (typeof value !== "undefined" && value !== null && value !== "") {
      query.append(key, String(value));
    }
  });
  const qs = query.toString();
  return qs ? `?${qs}` : "";
};

export const procedureCollectionApi = {
  list: (params?: ProcedureListParams) =>
    transvidanApiCall<ProcedureListResponse>(`/procedure-collection${buildQueryString(params)}`),

  get: (id: number | string) =>
    transvidanApiCall<ApiResponse<ProcedureCase>>(`/procedure-collection/${id}`),

  create: (payload: CreateProcedurePayload) =>
    transvidanApiCall<ApiResponse<ProcedureCase>>(`/procedure-collection/create`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  update: (id: number | string, payload: UpdateProcedurePayload) =>
    transvidanApiCall<ApiResponse<ProcedureCase>>(`/procedure-collection/${id}/update`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
    
  upsert: (payload: Partial<ProcedureCase>) =>
    transvidanApiCall<ApiResponse<ProcedureCase>>(`/procedure-collection/upsert`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  delete: (id: number | string) =>
    transvidanApiCall<ApiResponse<ProcedureCase>>(`/procedure-collection/${id}/delete`, {
      method: "DELETE",
    }),
};
