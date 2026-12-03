// Centralized user/auth types

export interface LoginPayload {
  user_name: string;
  password: string;
  role: string;
  keep_logged_in: boolean;
}

export interface LoginResponse {
  meta: {
    status: boolean;
    message: string;
  };
  data: {
    id: number;
    token: string;
    role?: object;
    name?: string;
    email?: string;
    mobile_number?: string;
    username?: string;
    profile_image?: string;
  };
}

export interface User {
  id: number;
  name?: string;
  user_name: string;
  email: string;
  mobile_number: string;
  role?: string;
  is_active?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  profile_image?: string;
}

