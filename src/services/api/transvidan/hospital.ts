import { transvidanApiCall } from "../config";
import type { ApiResponse } from "@/services/types";

export interface TransvidhanHospital {
  _id: string;
  id:number;
  hospital_name: string;
  hospital_address: {
    street_no?: string;
    block?: string;
    area?: string;
    city?: string;
    state?: string;
    postal_code?: string;
    full_address?: string;
  };
  departments?: string;
  doctor_name?: string;
  doctor_email?: string;
  hospital_primary_phone?: string;
  hospital_alternate_phone?: string;
  doctor_primary_phone?: string;
  doctor_alternate_phone?: string;
  hospital_email: string;
  is_active: boolean;
  isAdminCreated?: boolean;
  cd34_actual_amount?: string;
  cd34_final_amount?: string;
  tcr_actual_amount?: string;
  tcr_final_amount?: string;
  nano_100ml_amount?: string;
  nano_additional_amount?: string;
  micro_100ml_amount?: string;
  micro_additional_amount?: string;
  mini_100ml_amount?: string;
  mini_additional_amount?: string;
  medium_100ml_amount?: string;
  medium_additional_amount?: string;
  large_100ml_amount?: string;
  large_additional_amount?: string;
  excel_100ml_amount?: string;
  excel_additional_amount?: string;
  extra_100ml_amount?: string;
  extra_additional_amount?: string;
  whole_genome_amount?: string;
  condition_specific_amount?: string;
  paediatric_panel_amount?: string;
  mesen_autologous_amount?: string;
  mesen_allogenic_amount?: string;
}

export interface TransvidhanHospitalListParams {
  page?: number;
  limit?: number;
  search?: string;
}

export interface CreateTransvidhanHospitalPayload {
  hospital_name: string;
  hospital_address: {
    street_no?: string;
    block?: string;
    area?: string;
    city?: string;
    state?: string;
    postal_code?: string;
    full_address?: string;
  };
  departments?: string;
  doctor_name?: string;
  doctor_email?: string;
  hospital_primary_phone?: string;
  hospital_alternate_phone?: string;
  doctor_primary_phone?: string;
  doctor_alternate_phone?: string;
  hospital_email: string;
  isAdminCreated?: boolean;
  cd34_actual_amount?: number;
  cd34_final_amount?: number;
  tcr_actual_amount?: number;
  tcr_final_amount?: number;
  nano_100ml_amount?: number;
  nano_additional_amount?: number;
  micro_100ml_amount?: number;
  micro_additional_amount?: number;
  mini_100ml_amount?: number;
  mini_additional_amount?: number;
  medium_100ml_amount?: number;
  medium_additional_amount?: number;
  large_100ml_amount?: number;
  large_additional_amount?: number;
  excel_100ml_amount?: number;
  excel_additional_amount?: number;
  extra_100ml_amount?: number;
  extra_additional_amount?: number;
  whole_genome_amount?: number;
  condition_specific_amount?: number;
  paediatric_panel_amount?: number;
  mesen_autologous_amount?: number;
  mesen_allogenic_amount?: number;
}

export interface UpdateTransvidhanHospitalPayload {
  hospital_name?: string;
  hospital_address?: {
    street_no?: string;
    block?: string;
    area?: string;
    city?: string;
    state?: string;
    postal_code?: string;
    full_address?: string;
  };
  departments?: string;
  doctor_name?: string;
  doctor_email?: string;
  hospital_primary_phone?: string;
  hospital_alternate_phone?: string;
  doctor_primary_phone?: string;
  doctor_alternate_phone?: string;
  hospital_email?: string;
  is_active?: boolean;
  cd34_actual_amount?: number;
  cd34_final_amount?: number;
  tcr_actual_amount?: number;
  tcr_final_amount?: number;
  nano_100ml_amount?: number;
  nano_additional_amount?: number;
  micro_100ml_amount?: number;
  micro_additional_amount?: number;
  mini_100ml_amount?: number;
  mini_additional_amount?: number;
  medium_100ml_amount?: number;
  medium_additional_amount?: number;
  large_100ml_amount?: number;
  large_additional_amount?: number;
  excel_100ml_amount?: number;
  excel_additional_amount?: number;
  extra_100ml_amount?: number;
  extra_additional_amount?: number;
  whole_genome_amount?: number;
  condition_specific_amount?: number;
  paediatric_panel_amount?: number;
  mesen_autologous_amount?: number;
  mesen_allogenic_amount?: number;
}

export interface TransvidhanHospitalListResponse {
  meta: { status: boolean; message: string; pagination?: any };
  data: {
    docs: TransvidhanHospital[];
    totalDocs: number;
    limit: number;
    page: number;
    totalPages: number;
  };
}

const buildQueryString = (params?: TransvidhanHospitalListParams) => {
  const query = new URLSearchParams();
  Object.entries(params || {}).forEach(([key, value]) => {
    if (typeof value !== "undefined" && value !== null && value !== "") {
      query.append(key, String(value));
    }
  });
  const qs = query.toString();
  return qs ? `?${qs}` : "";
};

export const transvidhanHospitalApi = {
  list: (params?: TransvidhanHospitalListParams) =>
    transvidanApiCall<TransvidhanHospitalListResponse>(`/hospital${buildQueryString(params)}`),

  get: (id: string) =>
    transvidanApiCall<ApiResponse<TransvidhanHospital>>(`/hospital/${id}`),

  create: (payload: CreateTransvidhanHospitalPayload) =>
    transvidanApiCall<ApiResponse<TransvidhanHospital>>(`/hospital`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  update: (id: string, payload: UpdateTransvidhanHospitalPayload) =>
    transvidanApiCall<ApiResponse<TransvidhanHospital>>(`/hospital/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  delete: (id: string) =>
    transvidanApiCall<ApiResponse<any>>(`/hospital/${id}`, {
      method: "DELETE",
    }),
};
