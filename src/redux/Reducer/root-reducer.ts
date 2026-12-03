import { combineReducers } from "redux";
import { hospitalReducer, salesExecutiveReducer, inventoryReducer, authReducer, scellcareLeadReducer, payoutReducer, pregenReducer, transvidanReducer, mesenReducer, roleReducer, userReducer, dashboardReducer, leadDashboardReducer, pregenCountSummaryReducer, transvidanCountSummaryReducer, notificationReducer, notificationTemplateReducer, territoryManagerReducer, enrollmentReducer, procedureReducer, transvidhanHospitalReducer } from "@/redux/Reducer/reducer";
import { userServerSettingsReducer } from "@/redux/Reducer/userServerSettingsReducer";

export const rootReducer = combineReducers({
  hospital: hospitalReducer,
  salesExecutive: salesExecutiveReducer,
  inventory: inventoryReducer,
  auth: authReducer,
  scellcare: scellcareLeadReducer,
  payouts: payoutReducer,
  role: roleReducer,
  user: userReducer,
  pregen: pregenReducer,
  transvidan: transvidanReducer,
  mesen: mesenReducer,
  dashboard: dashboardReducer,
  leadDashboard: leadDashboardReducer,
  pregenCountSummary: pregenCountSummaryReducer,
  transvidanCountSummary: transvidanCountSummaryReducer,
  notification: notificationReducer,
  userServerSettings: userServerSettingsReducer,
  notificationTemplate: notificationTemplateReducer,
  territoryManager: territoryManagerReducer,
  enrollment: enrollmentReducer,
  procedure: procedureReducer,
  transvidhanHospital: transvidhanHospitalReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

