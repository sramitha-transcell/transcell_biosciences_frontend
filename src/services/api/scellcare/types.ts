// ScellCare Lead Types - Based on Backend MongoDB Schema

export interface Address {
  full_address?: string;
  street_address?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  country?: string;
}

export interface ClientParty {
  client_title?: string;
  client_full_name?: string;
  relation_title?: string;
  relation_name?: string;
  residence?: string;
  city?: string;
  state?: string;
}

export interface MotherDetails {
  client_name?: string;
  surname?: string;
  expected_delivery_date?: string;
  occupation?: string;
  telephone_res?: string;
  work_phone?: string;
  cell_phone_1?: string;
  cell_phone_2?: string;
  email_1?: string;
  email_2?: string;
  scheduled_cesarean?: string;
  multiple_births?: string;
  multiple_births_specify?: string;
  permanent_address?: string;
  house_address?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  id_proof?: boolean;
  address_proof?: boolean;
  id_proof_copy?: string;
  address_proof_copy?: string;
}

export interface FatherDetails {
  first_name?: string;
  middle_name?: string;
  surname?: string;
  occupation?: string;
  telephone_res?: string;
  work_phone?: string;
  cell_phone?: string;
  email_1?: string;
  email_2?: string;
}

export interface DeliveryDetails {
  hospital_name?: string;
  hospital_location?: string;
  contact_no?: string;
  doctor_name?: string;
  doctor_phone?: string;
}

export interface HealthQuestionnaire {
  feeling_healthy_today?: string;
  complications_this_pregnancy?: string;
  complications_other_pregnancy?: string;
  prior_health_issues?: string;
  maternal_medications?: string;
  donor_conception?: string;
  previous_cord_blood_attempt?: string;
  received_growth_hormones?: string;
  aware_of_cord_stem_cell?: string;
  blood_disorder?: string;
  seizures?: string;
  malaria_rabies?: string;
  blood_donor_refused?: string;
  infections_or_surgery?: string;
  hepatitis_jaundice?: string;
  hla_typed?: string;
  hiv_test?: string;
  aids_complications?: string;
  explanations?: string;
}

export interface Signatures {
  mother_name?: string;
  mother_signature?: string;
  mother_signature_date?: string;
  father_name?: string;
  father_signature?: string;
  father_signature_date?: string;
}

export interface DocumentsDetails {
  aadhaar_father?: string;
  aadhaar_mother?: string;
  photo_father?: string;
  photo_mother?: string;
}

export interface ParamedicDetails {
  delivery_date?: string;
  hospital_name?: string;
  paramedic_name?: string;
  email?: string;
  contact_number_1?: string;
  contact_number_2?: string;
  sms_sent?: boolean;
  doctor_name?: string;
  hospital_location?: string;
  kitbox_number?: string;
  time_of_delivery?: string;
  obstetrician_name?: string;
  sample_dispatch_method?: string;
  sample_dispatch_details?: string;
}

export interface SampleCollection {
  date_of_delivery?: string;
  time_of_delivery?: string;
  time_interval?: string;
  nature_of_pregnancy?: string;
  nature_of_delivery?: string;
  nature_of_collection?: string;
  sex_of_baby?: string;
  baby_weight?: string;
  hospital_city?: string;
  obstretician_name?: string;
}

export interface TechnicalProcessing {
  cd34_cell_count?: string;
  cd34_viability?: string;
  cryopreservation_date?: string;
  cryopreservation_expiry?: string;
  hiv_test?: string;
  hbsag_test?: string;
  hcv_test?: string;
  vdrl_test?: string;
  cmv_igm_test?: string;
  lepto_igm_test?: string;
  htlv_test?: string;
  malaria_test?: string;
  pre_sterility_test?: string;
  post_sterility_test?: string;
  total_cell_count?: string;
  collected_volume?: string;
  final_storage_volume?: string;
  storage_plan?: string;
  storage_tank_no?: string;
  storage_quadrant_no?: string;
  storage_frame_no?: string;
  storage_slot_no?: string;
  report_generated?: boolean;
  received_volume?: string;
  // Sample reception extended fields (API shape, if needed)
  kitbox_number?: string;
  edta?: boolean;
  serum_vial?: boolean;
}

export interface ScellcareLead {
  id?: number;
  _id?: string;
  client_unique_id?: string;
  user_name?: string;
  password?: string;
  role?: string;
  
  // Basic Info
  mother_name?: string;
  mother_dob?: string;
  mother_age?: string;
  father_name?: string;
  father_dob?: string;
  father_age?: string;
  mobile_number?: string;
  alternate_number?: string;
  email?: string;
  address?: Address;
  delivery_due_date?: string;
  hospital_info?: any;
  lead_type?: 'in-person' | 'social-media' | 'referral' | 'other';
  tele_calling_required?: 'yes' | 'no';
  is_direct_enrollment?: boolean;
  enrollment_date?: string;
  remarks?: string;
  source_data?: string;
  
  // Documents
  documents?: DocumentsDetails;
  
  // Agreement Details
  agreement_date?: string;
  agreement_mother_details?: MotherDetails;
  agreement_father_details?: FatherDetails;
  agreement_delivery_details?: DeliveryDetails;
  agreement_health_questionnaire?: HealthQuestionnaire;
  agreement_signatures?: Signatures;
  agreement_client_party?: ClientParty;
  
  // Workflow Details
  paramedic_details?: ParamedicDetails;
  sample_collection?: SampleCollection;
  sample_collection_date?: string;
  sample_processed_date?: string;
  technical_processing?: TechnicalProcessing;
  
  // Status
  status?: string;
  package_amount_requested?: number | string;
  payment_package?: string;
  initial_payment_details?: {
    payment_amount?: number | string;
    [key: string]: any;
  };
  doctor_collection_charge_payment_details?: {
    payment_amount?: number | string;
    [key: string]: any;
  };
  payment_status?: string;
  remaining_amount?: number | string;
  created_by_id?: number;
  created_at?: Date;
  updated_at?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ScellcareLeadListParams {
  page_no?: number;
  per_page?: number;
  is_active?: boolean;
  search?: string;
  status?: string;
  call_outcome?: string;
   from_date?: string;
   to_date?: string;
}

// Create Lead Payload (simplified for creation)
export interface CreateLeadPayload {
  mother_name: string;
  mother_dob: string;
  mother_age: string;
  father_name: string;
  father_dob: string;
  father_age: string;
  mobile_number: string;
  alternate_number?: string;
  email: string;
  address: {
    full_address: string;
    city?: string;
    state?: string;
    postal_code?: string;
  };
  delivery_due_date: string;
  hospital_info: {
    name: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
    phone: string;
    email: string;
  };
  lead_type: 'in-person' | 'social-media' | 'referral' | 'other';
  tele_calling_required: 'yes' | 'no';
  is_direct_enrollment?: boolean;
  enrollment_date?: string;
  remarks?: string;
}
