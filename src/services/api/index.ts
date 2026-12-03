// Main API Export - Central point for all API calls
export * from './config';
export * from './user';
export * from './settings';
export * from './scellcare';
export * from './fileUpload';

import { authApi, loginUser } from './user';
import { settingsApi, hospitalApi, salesExecutiveApi } from './settings';
import { scellcareLeadApi } from './scellcare';
import { fileUploadApi } from './fileUpload';
import { pregenApi } from './pregen';
import { transvidanApi } from './transvidan';

// Main API object with all modules (new structure)
export const api = {
  auth: authApi,
  settings: settingsApi,
  scellcare: scellcareLeadApi,
  fileUpload: fileUploadApi,
  pregen: pregenApi,
  transvidan: transvidanApi,
  // Legacy flat structure for backward compatibility
  login: loginUser,
  hospital: hospitalApi,
  salesExecutive: salesExecutiveApi,
  pregenClient: pregenApi,
};

// Default export
export default api;

// For backward compatibility, export individual APIs
export { authApi, settingsApi, scellcareLeadApi, fileUploadApi, pregenApi, transvidanApi };// For backward compatibility, export individual APIs
