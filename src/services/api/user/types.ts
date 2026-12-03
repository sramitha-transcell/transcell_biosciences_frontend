// User and Login Types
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
    role?: string;
    name?: string;
    first_name?: string;
    last_name?: string;
    email?: string;
    mobile_number?: string;
  };
}

export interface User {
  id: number;
  first_name: string;
  last_name: string;
  user_name: string;
  email: string;
  mobile_number: string;
  role?: string;
  is_active?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}
