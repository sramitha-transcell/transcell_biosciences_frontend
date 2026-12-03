// Hospital Types
export interface Hospital {
  id?: number;
  hospital_name: string;
  hospital_address: string;
  departments: string;
  doctor_name: string;
  doctor_email: string;
  hospital_primary_phone: string;
  hospital_alternate_phone?: string;
  doctor_primary_phone: string;
  doctor_alternate_phone?: string;
  hospital_email: string;
  is_active?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface HospitalListParams {
  page_no?: number;
  per_page?: number;
  is_active?: boolean;
  hospital_name?: string;
  departments?: string;
}
