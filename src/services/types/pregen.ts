export type PregenStage =
  | "enrollment"
  | "payment"
  | "health-check"
  | "detailed-medical-history"
  | "consent"
  | "sample-collection"
  | "omics-data"
  | "report"
  | "report-generated";

export interface PregenAddress {
  street_no: string;
  block: string;
  area: string;
  city: string;
  state: string;
  pincode: string;
}

export interface PregenMedicalDetails {
  has_chronic_disease?: string;
  chronic_disease_when?: string;
  chronic_diseases?: string[];
  other_chronic_diseases?: string;
  chronic_details?: string;
  other_medical_info?: string;
}

export interface PregenBiologicalDetails {
  has_genetic_testing?: string;
  genetic_testing_age?: string;
  genetic_testing_report_url?: string;
  relative_genetic_testing?: string;
  relative_genetic_relationship?: string;
}

export interface PregenFamilyHistoryEntry {
  relationship?: string;
  numbers?: number;
  chronic_disease?: string;
  age_at_diagnosis?: number;
  current_age?: number;
  age_at_death?: number;
}

export interface PregenMedicalHistory {
  present_complaints?: string;
  past_medical_history?: string;
  medications?: string;
  past_surgery_history?: string;
  family_health_history?: string;
  allergies?: string;
  diet_lifestyle?: string;
  signature_url?: string;
}

export interface PregenSampleCollectionAddress {
  street_no: string;
  block: string;
  area: string;
  city: string;
  state: string;
  pincode: string;
}

export interface PregenSampleCollection {
  sample_type?: string;
  collection_date_time?: string;
  collection_address?: PregenSampleCollectionAddress;
  storage_condition?: string;
}

export interface PregenClient {
  id: number;
  _id:string
  client_unique_id?: string;
  pregen_unique_id?: string;
  first_name: string;
  middle_name?: string;
  last_name: string;
  dob?: string;
  gender?: string;
  mobile_number: string;
  alternate_number?: string;
  email: string;
  address?: PregenAddress;
  medical_details?: PregenMedicalDetails;
  biological_details?: PregenBiologicalDetails;
  family_history?: PregenFamilyHistoryEntry[];
  medical_history?: PregenMedicalHistory;
  sample_collection?: PregenSampleCollection;
  omics_data_url?: string;
  final_report_url?: string;
  report_summary?: string;
  raw_data_url?: string;
  consent_signature_url?: string;
  source?: string;
  enrollment_step?: PregenStage;
  status?: string;
  payment_status?: 'pending' | 'completed' | 'failed';
  payment_amount?: number;
  payment_package_type?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface PregenListParams {
  page_no?: number;
  per_page?: number;
  search?: string;
  status?: string;
  from_date?: string;
  to_date?: string;
}

export interface CreatePregenClientPayload
  extends Pick<PregenClient, "first_name" | "last_name" | "mobile_number" | "email"> {
  middle_name?: string;
  dob?: string;
  gender?: string;
  alternate_number?: string;
  address?: PregenAddress;
  source?: string;
  enrollment_step?: PregenStage;
  status?: string;
  payment_amount?: number;
  payment_package_type?: string;
}

export type UpdatePregenClientPayload = Partial<Omit<PregenClient, "id">>;

