export interface NotificationRoleInfo {
  id: string;
  code: string;
  name: string;
}

export interface NotificationUserDetails {
  _id: string;
  id: number;
  role: NotificationRoleInfo;
  first_name: string;
  last_name: string;
  email: string;
  mobile_number: string;
  user_name: string;
  password?: string;
}

export interface NotificationItem {
  id: number;
  message: string;
  subject: string;
  lead_id: number;
  user_id: number;
  user_type: string;
  user_details?: NotificationUserDetails;
  read_message: boolean;
  createdAt: string;
  updatedAt: string;
}

