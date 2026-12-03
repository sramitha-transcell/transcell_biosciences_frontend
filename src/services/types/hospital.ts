// Hospital Types centralized here

export interface Hospital {
  id?: number;
  hospital_name: string;
  hospital_address?: {
    street_no?: string;
    block?: string;
    area?: string;
    city?: string;
    state?: string;
    postal_code?: string;
    country?: string;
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
  isAdminCreated?: boolean; // true if created via CreateHospital.tsx, false if created minimally
  created_by_id?: number;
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

