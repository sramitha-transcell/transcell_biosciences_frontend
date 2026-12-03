// User Server Settings Types

export interface Field {
  field_sequence: number;
  field_key: string;
  field_name: string;
  env_key: string;
  placeholder: string;
  field_type: string;
  is_mandatory: boolean;
  is_editable: boolean;
  allowed_values?: any[];
  value?: any;
  _id?: string;
}

export interface Section {
  section_sequence: number;
  section_key: string;
  section_name: string;
  section_description: string;
  fields: Field[];
  _id?: string;
}

export interface UserServerSettings {
  _id?: string;
  id: number;
  code: string;
  logo?: string;
  name: string;
  setting_type?: string;
  description?: string;
  redirection_link?: string;
  sections?: Section[];
  company_id?: number;
  is_active: boolean;
  status?: string;
  documentation_link?: string;
  banner_url?: string;
  tag_text?: string;
  created_by_id?: number;
  createdAt?: string;
  updatedAt?: string;
  __v?: number;
}

export interface UserServerSettingsListParams {
  page_no?: number;
  per_page?: number;
  is_active?: boolean;
  company_id?: number;
  code?: string;
  setting_type?: string;
  search?: string;
  sort?: { [key: string]: number };
}

export interface CreateUserServerSettingsPayload {
  code: string;
  logo?: string;
  name: string;
  setting_type?: string;
  description?: string;
  redirection_link?: string;
  sections?: Section[];
  company_id?: number;
  status?: string;
  documentation_link?: string;
  banner_url?: string;
  tag_text?: string;
}

export interface UpdateUserServerSettingsPayload {
  code?: string;
  logo?: string;
  name?: string;
  setting_type?: string;
  description?: string;
  redirection_link?: string;
  sections?: Section[];
  company_id?: number;
  is_active?: boolean;
  status?: string;
  documentation_link?: string;
  banner_url?: string;
  tag_text?: string;
}
