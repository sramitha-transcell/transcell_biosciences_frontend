import type { 
  Address, 
  AttendantDetails, 
  MedicalInformation, 
  DonorDetails, 
  DoctorDetails, 
  HospitalDetails 
} from "./transvidan";

export type MesenCellCondition = "2_8_celsius" | "minus_80_celsius";

export interface MesenCollection {
  id?: number;
  _id?: string;
  /** 2–8 °C chain vs −80 °C chain (affects which demographics are collected). */
  cell_condition?: MesenCellCondition;
  first_name?: string;
  middle_name?: string;
  last_name?: string;
  date_of_birth?: string | Date;
  mobile_number?: string;
  email?: string;
  transplant_type?: string;
  patient_name?: string;
  attender_name?: string;
  age?: number;
  gender?: "male" | "female" | "other" | string;
  age_sex?: string;
  contact_number?: string;
  address?: Address;
  doctor_name?: string;
  hospital_name?: string;
  hospital_address?: Address;
  hospital_contact_no?: string;
  diagnosis?: string;
  source_of_cells?: string;
  type_of_cells?: string;
  cost_per_one_million_cells?: number;
  no_of_million_cells_required?: number;
  total_cells?: number;
  cost?: number;
  payment_status?: "PAID" | "UNPAID" | "PARTIALLY_PAID" | string;
  mode_of_payment?: "CASH" | "ONLINE" | "PAY_LATER" | string;

  // Added demographics for 2-8 Celsius workflow matching PatientEnrollment
  attendant_details?: AttendantDetails;
  medical_information?: MedicalInformation;
  donor_details?: DonorDetails;
  doctor2_details?: DoctorDetails;
  hospital2_details?: HospitalDetails;
  hospital_details?: HospitalDetails;
  is_pickup_drop_same?: boolean;
  pickup_address?: Address;

  /** When `cell_condition` is −80 °C: recipient instead of patient/hospital block. */
  recipient_name?: string;
  recipient_contact?: string;
  recipient_address?: Address;
  mode_of_dispatch?: string;
  date_of_dispatch?: string;
  // Online payment fields (when mode_of_payment === "ONLINE")
  payment_transaction_id?: string;
  payment_transaction_datetime?: string;
  payment_receipt_link?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface MesenListParams {
  page_no?: number;
  per_page?: number;
  search?: string;
}

export type CreateMesenPayload = Omit<MesenCollection, "id" | "_id" | "createdAt" | "updatedAt">;
export type UpdateMesenPayload = Partial<CreateMesenPayload>;
