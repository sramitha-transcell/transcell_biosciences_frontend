// Sales Executive Types
export interface SalesExecutive {
  id?: number;
  full_name: string;
  chp_code: string;
  territory: string;
  join_date: string | Date;
  primary_phone: string;
  alternative_phone?: string;
  email_address: string;
  address: string;
  pincode: string;
  city: string;
  state: string;
  country: string;
  aadhaar: string;
  pan: string;
  passport_photo: string;
  is_active?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface SalesExecutiveListParams {
  page_no?: number;
  per_page?: number;
  is_active?: boolean;
  full_name?: string;
  chp_code?: string;
  territory?: string;
}
