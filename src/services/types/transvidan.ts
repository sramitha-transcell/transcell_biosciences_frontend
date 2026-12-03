export type TransvidanStage =
  | "patient-enrollment"
  | "donor-selection"
  | "work-orders"
  | "sample-tracking"
  | "sample-processing"
  | "product-shipment"
  | "follow-up-1"
  | "follow-up-2"
  | "follow-up-3"
  | "completed";

export interface Address {
  street_no: string;
  block: string;
  area: string;
  city: string;
  state: string;
  pincode: string;
}

export interface NomineeDetails {
  first_name?: string;
  middle_name?: string;
  last_name?: string;
  date_of_birth?: string;
  contact_number?: string;
  email?: string;
  gender?: string;
  address?: Address;
  relationship_with_patient?: string;
}

export interface HospitalDetails {
  name?: string;
  doctor_name?: string;
  contact_number?: string;
  address?: Address;
}

export interface DoctorDetails {
  name?: string;
  mobile_number?: string;
  landline_number?: string;
  address?: Address;
}

export interface AttendantDetails {
  name?: string;
  contact_number?: string;
  relationship_with_patient?: string;
}

export interface MedicalInformation {
  patient_condition?: string;
  medical_records?: string[];
}

export interface DonorDetails {
  first_name?: string;
  middle_name?: string;
  last_name?: string;
  date_of_birth?: string;
  contact_number?: string;
  email?: string;
  gender?: string;
  address?: Address;
  relationship_with_patient?: string;
}

export interface TransvidanCase {
  id?: number;
  _id:string
  client_unique_id?: string;
  transvidan_unique_id?:string;
  // Patient Details
  first_name: string;
  middle_name?: string;
  last_name: string;
  date_of_birth?: string;
  age?: number;
  mobile_number: string;
  email?: string;
  gender?: string;
  address: Address;

  // Nominee Details
  nominee_details?: NomineeDetails;

  // Hospital Details
  hospital_details?: HospitalDetails;

  // Doctor Details
  // doctor_details?: DoctorDetails;

  // Attendant Details
  attendant_details?: AttendantDetails;

  // Medical Information
  medical_information?: MedicalInformation;

  /** Patient enrollment: autologous vs allogenic (optional for older records). */
  transplant_type?: "autologous" | "allogenic";

  // Donor Details
  donor_details?: DonorDetails;

  // Part B - Additional Details
  doctor2_details?: DoctorDetails;
  hospital2_details?: HospitalDetails;
  is_pickup_drop_same?: boolean;
  pickup_address?: Address;

  // Terms and Status
  terms_accepted?: boolean;
  consent_signature?: string;
  status?: string;
  submitted_at?: string;

  // Metadata
  source?: string;
  enrollment_step?: TransvidanStage;
  created_by_id?: string;
  createdAt?: string;
  updatedAt?: string;

  // Generated documents
  accountability_sheet_link?: string;

  // --- 3-step workflow (Payment -> Sample Received -> Product Retrieval) ---
  // Payment selection (stored optionally if backend supports)
  payment_package_id?: number;
  payment_package_type?: string;
  payment_package_name?: string;
  payment_package_duration?: string;
  payment_package_amount?: number;
  payment_final_amount?: number;
  payment_mode?: "CASH" | "ONLINE";
  payment_status?: string;
  payment_online_mode?: "UPI" | "NET_BANKING" | "CREDIT_CARD" | "DEBIT_CARD";
  payment_transaction_id?: string;
  payment_transaction_datetime?: string; // ISO string
  payment_transaction_status?: "SUCCESS" | "PENDING" | "FAILED";
  payment_receipt_link?: string;
  payment_transaction_notes?: string;
  payment_actual_final_amount?: number;
  payment_type?: "FULL_PAYMENT" | "PARTIAL_PAYMENT" | "PAY_LATER";
  fully_paid?: boolean;
  pending_amount?: number;
  bag_package_allocations?: Array<{
    bag_no?: number;
    package_id?: number;
    amount_applied?: number;
    package_name?: string;
  }>;
  payment_history?: Array<{
    amount?: number;
    payment_mode?: "CASH" | "ONLINE" | string;
    payment_type?: "FULL_PAYMENT" | "PARTIAL_PAYMENT" | "PAY_LATER" | string;
    payment_online_mode?: string;
    transaction_id?: string;
    transaction_datetime?: string;
    transaction_status?: string;
    receipt_link?: string;
    transaction_notes?: string;
    cash_remarks?:string
  }>;

  sample_collection_datetime?: string; // ISO string
  sample_received_datetime?: string; // ISO string
  sample_received_by?: string;
  sample_processed_datetime?: string; // ISO string
  total_cassettes_cryo_preserved?: number;
  remaining_cassettes_cryo_preserved?: number;

  // Step 2: Product Accountability Record (kept as one object; treated mandatory in UI)
  product_accountability_record?: {
    // Product + lab values
    product_code?: string;
    sample_source?: string;
    apheresis_done_date?: string; // YYYY-MM-DD
    initial_sample_volume_ml?: number;
    viable_cd45_count_cells_per_ul?: number;
    cd34_percent_of_cd45?: number;
    total_cd34_count_cells_per_ul?: number;
    viability_cd34_percent?: number;
    final_product_volume_ml?: number;

    // Storage
    volume_per_bag_ml?: number;
    volume_per_bag_ml_list?: number[];
    cryopreservation_expiry_date?: string; // YYYY-MM-DD
  };
  total_cassettes_dispatched?: number;
  // Step 3: Product Retrieval (kept as one object; hospital + doctor under one entry)
  product_retrieval_details?: {
    product_retrieval_datetime?: string; // ISO string
    delivery_hospital_details_demographics?: string;
    doctor_details_demographics?: string;
    logistics_details?: string;
    volume_per_bag_ml?: number;
    volume_per_bag_ml_list?: number[];
  };
  total_bags?: number;
}

export interface TransvidanListParams {
  page_no?: number;
  per_page?: number;
  status?: string;
  search?: string;
  from_date?: string;
  to_date?: string;
}

export interface CreateTransvidanPayload extends Omit<TransvidanCase, 'id' | 'createdAt' | 'updatedAt'> {}

export interface UpdateTransvidanPayload extends Partial<TransvidanCase> {}

// Enrollment Types
export interface EnrollmentCase extends TransvidanCase {
  enrollment_id?: string;
}
export interface EnrollmentListParams extends TransvidanListParams {}
export interface CreateEnrollmentPayload extends CreateTransvidanPayload {}
export interface UpdateEnrollmentPayload extends UpdateTransvidanPayload {}
export interface AssignServicePayload {
  service: 'cryo-p' | 'mesen' | 'procedure';
  cell_condition?: 'minus_80_celsius' | '2_8_celsius';
}

// Procedure Types
export interface ProcedureCase extends TransvidanCase {
  procedure_unique_id?: string;
}
export interface ProcedureListParams extends TransvidanListParams {}
export interface CreateProcedurePayload extends CreateTransvidanPayload {}
export interface UpdateProcedurePayload extends UpdateTransvidanPayload {}
