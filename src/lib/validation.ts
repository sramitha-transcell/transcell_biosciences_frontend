/**
 * Shared validation functions for form fields
 * Following the patterns from ScellCareWorkflow.tsx
 */

// Phone validation (exactly 10 digits)
export const validatePhone = (phone: string): boolean => {
  if (!phone) return false;
  const cleanPhone = phone.replace(/[^\d]/g, ''); // Remove non-digits
  return /^\d{10}$/.test(cleanPhone);
};

// Email validation
export const validateEmail = (email: string): boolean => {
  if (!email) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
};

// Aadhaar validation (exactly 12 digits)
export const validateAadhaar = (aadhaar: string): boolean => {
  if (!aadhaar) return false;
  const cleanAadhaar = aadhaar.replace(/[^\d]/g, '');
  return /^\d{12}$/.test(cleanAadhaar);
};

// PAN validation (exactly 10 characters: 5 letters, 4 digits, 1 letter)
export const validatePAN = (pan: string): boolean => {
  if (!pan) return false;
  return /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(pan.toUpperCase());
};

// Pincode validation (exactly 6 digits)
export const validatePincode = (pincode: string): boolean => {
  if (!pincode) return false;
  const cleanPincode = pincode.replace(/[^\d]/g, '');
  return /^\d{6}$/.test(cleanPincode);
};

// Name validation (minimum 3 characters, only letters and spaces)
export const validateName = (name: string): boolean => {
  if (!name) return false;
  return name.trim().length >= 3 && /^[a-zA-Z\s.]+$/.test(name.trim());
};

// Generic required field validation
export const validateRequired = (value: string): boolean => {
  return value !== undefined && value !== null && value.trim().length > 0;
};

// Minimum length validation
export const validateMinLength = (value: string, minLength: number): boolean => {
  if (!value) return false;
  return value.trim().length >= minLength;
};

/**
 * Helper to format phone number for display (adds +91 prefix if not present)
 */
export const formatPhoneDisplay = (phone: string): string => {
  const cleanPhone = phone.replace(/[^\d]/g, '');
  if (cleanPhone.length === 10) {
    return `+91${cleanPhone}`;
  }
  return phone;
};

/**
 * Helper to format phone number for input (removes +91 prefix)
 */
export const formatPhoneInput = (phone: string): string => {
  return phone.replace(/^\+91\s*/, '').replace(/[^\d]/g, '');
};

/**
 * Validation error messages
 */
export const ValidationMessages = {
  phone: "Please enter a valid 10-digit phone number",
  email: "Please enter a valid email address",
  aadhaar: "Please enter a valid 12-digit Aadhaar number",
  pan: "Please enter a valid PAN (e.g., ABCDE1234F)",
  pincode: "Please enter a valid 6-digit pincode",
  name: "Please enter a valid name (minimum 3 characters)",
  required: "This field is required",
  minLength: (length: number) => `Minimum ${length} characters required`,
};

/**
 * Extract error message from API response
 */
export const extractAPIErrorMessage = (error: any): string => {
  // Check if it's an API response with error structure
  if (error.response?.data) {
    const errorData = error.response.data;
    
    // Check error.message first
    if (errorData.error?.message) {
      return errorData.error.message;
    }
    
    // Then check meta.message
    if (errorData.meta?.message) {
      return errorData.meta.message;
    }
  }
  
  // Check if error has a message property
  if (error.message) {
    return error.message;
  }
  
  // Default fallback
  return "An unexpected error occurred";
};
