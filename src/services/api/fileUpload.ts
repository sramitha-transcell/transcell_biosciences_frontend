// File Upload API
import { getAuthToken, ApiResponse } from './config';

const FILE_UPLOAD_API_BASE_URL = import.meta.env.VITE_FILE_UPLOAD_API_BASE_URL || 'http://localhost:3004';

interface FileUploadRequest {
  base64_data: string;
  filetype: string;
  extension: string;
  module: string;
}

interface FileUploadResponse {
  link: string;
}

export const uploadFile = async (
  file: File,
  module: string
): Promise<string> => {
  try {
    // Convert file to base64
    const base64Data = await fileToBase64(file);
    
    // Remove data URL prefix if present
    const base64String = base64Data.replace(/^data:.+;base64,/, '');
    
    // Get file extension
    const extension = '.' + file.name.split('.').pop();
    
    // Determine filetype from mime type
    const filetype = file.type.split('/')[0] || 'image'; // image, application, etc.
    
    const token = getAuthToken();
    
    const response = await fetch(`${FILE_UPLOAD_API_BASE_URL}/api/v1/transcell/file_upload`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        base64_data: base64String,
        filetype: file.type.includes('image') ? file.type.split('/')[1] : 'pdf', // jpg, png, pdf
        extension,
        module,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.meta?.message || `Upload failed with status: ${response.status}`);
    }

    const data: ApiResponse<FileUploadResponse> = await response.json();
    
    if (!data.meta.status) {
      throw new Error(data.meta.message || "File upload failed");
    }

    return data.data.link;
  } catch (error: any) {
    console.error("File upload error:", error);
    throw new Error(error.message || "Failed to upload file");
  }
};

// Helper to convert File to base64
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
};

// Upload base64 data directly (for signatures)
export const uploadBase64 = async (
  base64Data: string,
  filename: string,
  module: string
): Promise<string> => {
  try {
    // Remove data URL prefix if present
    const base64String = base64Data.replace(/^data:.+;base64,/, '');
    
    // Determine extension and filetype from data URL
    const dataUrlMatch = base64Data.match(/^data:(.+);base64,/);
    const mimeType = dataUrlMatch ? dataUrlMatch[1] : 'image/png';
    const extension = mimeType.includes('png') ? '.png' : '.jpg';
    const filetype = mimeType.split('/')[1];
    
    const token = getAuthToken();
    
    const response = await fetch(`${FILE_UPLOAD_API_BASE_URL}/api/v1/transcell/file_upload`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        base64_data: base64String,
        filetype,
        extension,
        module,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.meta?.message || `Upload failed with status: ${response.status}`);
    }

    const data: ApiResponse<FileUploadResponse> = await response.json();
    
    if (!data.meta.status) {
      throw new Error(data.meta.message || "File upload failed");
    }

    return data.data.link;
  } catch (error: any) {
    console.error("Base64 upload error:", error);
    throw new Error(error.message || "Failed to upload file");
  }
};

export const generateClientAgreementPDF = async (
  leadId: string
): Promise<{ link: string; filename: string }> => {
  try {
    const token = getAuthToken();
    
    const response = await fetch(`${FILE_UPLOAD_API_BASE_URL}/api/v1/transcell/file_upload/scellcare_lead/${leadId}/generate_agreement`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.meta?.message || `PDF generation failed with status: ${response.status}`);
    }

    const data: ApiResponse<{ link: string; filename: string }> = await response.json();
    
    if (!data.meta.status) {
      throw new Error(data.meta.message || "Client Agreement PDF generation failed");
    }

    return data.data;
  } catch (error: any) {
    console.error("Client Agreement PDF generation error:", error);
    throw new Error(error.message || "Failed to generate Client Agreement PDF");
  }
};

export const fileUploadApi = {
  uploadFile,
  uploadBase64,
  generateClientAgreementPDF,
};
