// Settings API - Exports all settings-related APIs
export * from './hospital';
export * from './salesExecutive';
export * from './inventory';

import { hospitalApi } from './hospital';
import { salesExecutiveApi } from './salesExecutive';
import { inventoryApi } from './inventory';

export const settingsApi = {
  hospital: hospitalApi,
  salesExecutive: salesExecutiveApi,
  inventory: inventoryApi,
};
