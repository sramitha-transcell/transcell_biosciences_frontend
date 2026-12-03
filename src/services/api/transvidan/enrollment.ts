import { transvidanApiCall } from "../config";
import type { ApiResponse } from "@/services/types";
import type {
  EnrollmentCase,
  EnrollmentListParams,
  CreateEnrollmentPayload,
  UpdateEnrollmentPayload,
  AssignServicePayload
} from "@/services/types/transvidan";

export interface EnrollmentListResponse {
  meta: { status: boolean; message: string; pagination?: any };
  data: EnrollmentCase[];
}

const buildQueryString = (params?: EnrollmentListParams) => {
  const query = new URLSearchParams();
  Object.entries(params || {}).forEach(([key, value]) => {
    if (typeof value !== "undefined" && value !== null && value !== "") {
      query.append(key, String(value));
    }
  });
  const qs = query.toString();
  return qs ? `?${qs}` : "";
};

export const enrollmentApi = {
  list: (params?: EnrollmentListParams) =>
    transvidanApiCall<EnrollmentListResponse>(`/enrollment${buildQueryString(params)}`),

  get: (id: number | string) =>
    transvidanApiCall<ApiResponse<EnrollmentCase>>(`/enrollment/${id}`),

  create: (payload: CreateEnrollmentPayload) =>
    transvidanApiCall<ApiResponse<EnrollmentCase>>(`/enrollment/create`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  update: (id: number | string, payload: UpdateEnrollmentPayload) =>
    transvidanApiCall<ApiResponse<EnrollmentCase>>(`/enrollment/${id}/update`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
    
  upsert: (payload: Partial<EnrollmentCase>) =>
    transvidanApiCall<ApiResponse<EnrollmentCase>>(`/enrollment/upsert`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  delete: (id: number | string) =>
    transvidanApiCall<ApiResponse<EnrollmentCase>>(`/enrollment/${id}/delete`, {
      method: "DELETE",
    }),

  assignService: (id: number | string, payload: AssignServicePayload) =>
    transvidanApiCall<ApiResponse<EnrollmentCase>>(`/enrollment/${id}/assign-service`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};
