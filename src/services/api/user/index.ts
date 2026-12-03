import { apiCall, API_BASE_URL } from '../config';
import type { LoginPayload, LoginResponse, User } from './types';
import type { ApiResponse } from '../config';

export * from './types';

// Login API
export const loginUser = async (payload: LoginPayload): Promise<LoginResponse> => {
  // Uncomment for production use
  try {
    const response = await fetch(`${API_BASE_URL}/user/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.meta?.message || `HTTP error! status: ${response.status}`);
    }

    const data: LoginResponse = await response.json();

    if (!data.meta.status) {
      throw new Error(data.meta.message || "Login failed");
    }

    return data;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("An unexpected error occurred during login");
  }

  // MOCK RESPONSE FOR TESTING - Remove in production
  // return new Promise((resolve) => {
  //   setTimeout(() => {
  //     resolve({
  //       meta: {
  //         status: true,
  //         message: "Login Successfully",
  //       },
  //       data: {
  //         id: 1,
  //         token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJJRCI6MSwicm9sZSI6InVzZXIiLCJmaXJzdF9uYW1lIjoiUmFqIiwibGFzdF9uYW1lIjoiS3VtYXIiLCJlbWFpbCI6InJhai5rdW1hckBleGFtcGxlLmNvbSIsIm1vYmlsZV9udW1iZXIiOiIrOTE5ODEyMzQ1Njc4IiwiaWF0IjoxNzYxODkwMTA1LCJleHAiOjE3NjIxNDkzMDV9.j5ZSdXdWojS5nyG6H___vOzkk7QN4rE06lSYjiratb4",
  //         role: payload.role,
  //         first_name: "Raj",
  //         last_name: "Kumar",
  //         email: "raj.kumar@example.com",
  //         mobile_number: "+919812345678",
  //       },
  //     });
  //   }, 500);
  // });
};

// User CRUD operations
export const userApi = {
  // Get current user profile
  getProfile: async (): Promise<ApiResponse<User>> => {
    return apiCall<ApiResponse<User>>('/user/profile');
  },

  // Update user profile
  updateProfile: async (data: Partial<User>): Promise<ApiResponse<User>> => {
    return apiCall<ApiResponse<User>>('/user/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },
};

export const authApi = {
  login: loginUser,
  user: userApi,
};
