import type { Dispatch } from "redux";
import type {
  Hospital,
  HospitalListParams,
  PaginatedApiResponse,
  ApiResponse,
  PregenClient,
  PregenListParams,
  CreatePregenClientPayload,
  UpdatePregenClientPayload,
  TransvidanCase,
  TransvidanListParams,
  CreateTransvidanPayload,
  UpdateTransvidanPayload,
  TerritoryManager,
  TerritoryManagerListParams,
} from "@/services/types";
import type { MesenCollection, MesenListParams, CreateMesenPayload, UpdateMesenPayload } from "@/services/types/mesen";
import type { SalesExecutive, SalesExecutiveListParams } from "@/services/types";
import type { LoginPayload, LoginResponse, User, ScellcareLead, ScellcareLeadListParams, CreateLeadPayload } from "@/services/types";
import type { Payout, PayoutListParams } from "@/services/types";
import type { UserServerSettings, UserServerSettingsListParams, CreateUserServerSettingsPayload, UpdateUserServerSettingsPayload } from "@/services/types/userServerSettings";
import {
  HOSPITAL_LIST_REQUEST,
  HOSPITAL_LIST_SUCCESS,
  HOSPITAL_LIST_FAIL,
  HOSPITAL_DETAILS_REQUEST,
  HOSPITAL_DETAILS_SUCCESS,
  HOSPITAL_DETAILS_FAIL,
  HOSPITAL_CLEAR_SELECTED,
  HOSPITAL_CREATE_REQUEST,
  HOSPITAL_CREATE_SUCCESS,
  HOSPITAL_CREATE_FAIL,
  HOSPITAL_UPDATE_REQUEST,
  HOSPITAL_UPDATE_SUCCESS,
  HOSPITAL_UPDATE_FAIL,
  HOSPITAL_DELETE_REQUEST,
  HOSPITAL_DELETE_SUCCESS,
  HOSPITAL_DELETE_FAIL,
  PAYOUT_LIST_REQUEST,
  PAYOUT_LIST_SUCCESS,
  PAYOUT_LIST_FAIL,
  ROLE_LIST_REQUEST,
  ROLE_LIST_SUCCESS,
  ROLE_LIST_FAIL,
  ROLE_UPDATE_REQUEST,
  ROLE_UPDATE_SUCCESS,
  ROLE_UPDATE_FAIL,
  ROLE_STATUS_UPDATE_REQUEST,
  ROLE_STATUS_UPDATE_SUCCESS,
  ROLE_STATUS_UPDATE_FAIL,
  USER_LIST_REQUEST,
  USER_LIST_SUCCESS,
  USER_LIST_FAIL,
  PREGEN_LIST_REQUEST,
  PREGEN_LIST_SUCCESS,
  PREGEN_LIST_FAIL,
  PREGEN_DETAILS_REQUEST,
  PREGEN_DETAILS_SUCCESS,
  PREGEN_DETAILS_FAIL,
  PREGEN_CLEAR_SELECTED,
  PREGEN_CREATE_REQUEST,
  PREGEN_CREATE_SUCCESS,
  PREGEN_CREATE_FAIL,
  PREGEN_UPDATE_REQUEST,
  PREGEN_UPDATE_SUCCESS,
  PREGEN_UPDATE_FAIL,
  PREGEN_PAYMENT_TYPES_REQUEST,
  PREGEN_PAYMENT_TYPES_SUCCESS,
  PREGEN_PAYMENT_TYPES_FAIL,
  GET_PAYMENT_TYPE_REQUEST,
  GET_PAYMENT_TYPE_SUCCESS,
  GET_PAYMENT_TYPE_FAIL,
  UPDATE_PAYMENT_TYPE_REQUEST,
  UPDATE_PAYMENT_TYPE_SUCCESS,
  UPDATE_PAYMENT_TYPE_FAIL,
  TRANSVIDAN_LIST_REQUEST,
  TRANSVIDAN_LIST_SUCCESS,
  TRANSVIDAN_LIST_FAIL,
  TRANSVIDAN_DETAILS_REQUEST,
  TRANSVIDAN_DETAILS_SUCCESS,
  TRANSVIDAN_DETAILS_FAIL,
  TRANSVIDAN_CLEAR_SELECTED,
  TRANSVIDAN_CREATE_REQUEST,
  TRANSVIDAN_CREATE_SUCCESS,
  TRANSVIDAN_CREATE_FAIL,
  TRANSVIDAN_UPDATE_REQUEST,
  TRANSVIDAN_UPDATE_SUCCESS,
  TRANSVIDAN_UPDATE_FAIL,
  TRANSVIDAN_DELETE_REQUEST,
  TRANSVIDAN_DELETE_SUCCESS,
  TRANSVIDAN_DELETE_FAIL,
  TRANSVIDAN_ACCOUNTABILITY_PDF_REQUEST,
  TRANSVIDAN_ACCOUNTABILITY_PDF_SUCCESS,
  TRANSVIDAN_ACCOUNTABILITY_PDF_FAIL,
  MESEN_LIST_REQUEST,
  MESEN_LIST_SUCCESS,
  MESEN_LIST_FAIL,
  MESEN_DETAILS_REQUEST,
  MESEN_DETAILS_SUCCESS,
  MESEN_DETAILS_FAIL,
  MESEN_CLEAR_SELECTED,
  MESEN_CREATE_REQUEST,
  MESEN_CREATE_SUCCESS,
  MESEN_CREATE_FAIL,
  MESEN_UPDATE_REQUEST,
  MESEN_UPDATE_SUCCESS,
  MESEN_UPDATE_FAIL,
  DASHBOARD_DATA_REQUEST,
  DASHBOARD_DATA_SUCCESS,
  DASHBOARD_DATA_FAIL,
  LEAD_DASHBOARD_DATA_REQUEST,
  LEAD_DASHBOARD_DATA_SUCCESS,
  LEAD_DASHBOARD_DATA_FAIL,
  PREGEN_COUNT_SUMMARY_REQUEST,
  PREGEN_COUNT_SUMMARY_SUCCESS,
  PREGEN_COUNT_SUMMARY_FAIL,
  TRANSVIDAN_COUNT_SUMMARY_REQUEST,
  TRANSVIDAN_COUNT_SUMMARY_SUCCESS,
  TRANSVIDAN_COUNT_SUMMARY_FAIL,
  NOTIFICATION_LIST_REQUEST,
  NOTIFICATION_LIST_SUCCESS,
  NOTIFICATION_LIST_FAIL,
  NOTIFICATION_MARK_ALL_READ_REQUEST,
  NOTIFICATION_MARK_ALL_READ_SUCCESS,
  NOTIFICATION_MARK_ALL_READ_FAIL,
  NOTIFICATION_MARK_READ_REQUEST,
  NOTIFICATION_MARK_READ_SUCCESS,
  NOTIFICATION_MARK_READ_FAIL,
  USER_SERVER_SETTINGS_LIST_REQUEST,
  USER_SERVER_SETTINGS_LIST_SUCCESS,
  USER_SERVER_SETTINGS_LIST_FAIL,
  USER_SERVER_SETTINGS_DETAILS_REQUEST,
  USER_SERVER_SETTINGS_DETAILS_SUCCESS,
  USER_SERVER_SETTINGS_DETAILS_FAIL,
  USER_SERVER_SETTINGS_CLEAR_SELECTED,
  USER_SERVER_SETTINGS_CREATE_REQUEST,
  USER_SERVER_SETTINGS_CREATE_SUCCESS,
  USER_SERVER_SETTINGS_CREATE_FAIL,
  USER_SERVER_SETTINGS_UPDATE_REQUEST,
  USER_SERVER_SETTINGS_UPDATE_SUCCESS,
  USER_SERVER_SETTINGS_UPDATE_FAIL,
  USER_SERVER_SETTINGS_DELETE_REQUEST,
  USER_SERVER_SETTINGS_DELETE_SUCCESS,
  USER_SERVER_SETTINGS_DELETE_FAIL,
  USER_SERVER_SETTINGS_UPSERT_REQUEST,
  USER_SERVER_SETTINGS_UPSERT_SUCCESS,
  USER_SERVER_SETTINGS_UPSERT_FAIL,
  NOTIFICATION_TEMPLATE_LIST_REQUEST,
  NOTIFICATION_TEMPLATE_LIST_SUCCESS,
  NOTIFICATION_TEMPLATE_LIST_FAIL,
  NOTIFICATION_TEMPLATE_DETAILS_REQUEST,
  NOTIFICATION_TEMPLATE_DETAILS_SUCCESS,
  NOTIFICATION_TEMPLATE_DETAILS_FAIL,
  NOTIFICATION_TEMPLATE_CLEAR_SELECTED,
  NOTIFICATION_TEMPLATE_CREATE_REQUEST,
  NOTIFICATION_TEMPLATE_CREATE_SUCCESS,
  NOTIFICATION_TEMPLATE_CREATE_FAIL,
  NOTIFICATION_TEMPLATE_UPDATE_REQUEST,
  NOTIFICATION_TEMPLATE_UPDATE_SUCCESS,
  NOTIFICATION_TEMPLATE_UPDATE_FAIL,
  NOTIFICATION_TEMPLATE_DELETE_REQUEST,
  NOTIFICATION_TEMPLATE_DELETE_SUCCESS,
  NOTIFICATION_TEMPLATE_DELETE_FAIL,
  TERRITORY_MANAGER_LIST_REQUEST,
  TERRITORY_MANAGER_LIST_SUCCESS,
  TERRITORY_MANAGER_LIST_FAIL,
  TERRITORY_MANAGER_DETAILS_REQUEST,
  TERRITORY_MANAGER_DETAILS_SUCCESS,
  TERRITORY_MANAGER_DETAILS_FAIL,
  TERRITORY_MANAGER_CLEAR_SELECTED,
  TERRITORY_MANAGER_CREATE_REQUEST,
  TERRITORY_MANAGER_CREATE_SUCCESS,
  TERRITORY_MANAGER_CREATE_FAIL,
  TERRITORY_MANAGER_UPDATE_REQUEST,
  TERRITORY_MANAGER_UPDATE_SUCCESS,
  TERRITORY_MANAGER_UPDATE_FAIL,
  TERRITORY_MANAGER_DELETE_REQUEST,
  TERRITORY_MANAGER_DELETE_SUCCESS,
  TERRITORY_MANAGER_DELETE_FAIL,
  INITIATE_AI_CALL_REQUEST,
  INITIATE_AI_CALL_SUCCESS,
  INITIATE_AI_CALL_FAIL,
  UPDATE_AI_CALLING_MODE_REQUEST,
  UPDATE_AI_CALLING_MODE_SUCCESS,
  UPDATE_AI_CALLING_MODE_FAIL,
  ENROLLMENT_LIST_REQUEST,
  ENROLLMENT_LIST_SUCCESS,
  ENROLLMENT_LIST_FAIL,
  ENROLLMENT_DETAILS_REQUEST,
  ENROLLMENT_DETAILS_SUCCESS,
  ENROLLMENT_DETAILS_FAIL,
  ENROLLMENT_CLEAR_SELECTED,
  ENROLLMENT_CREATE_REQUEST,
  ENROLLMENT_CREATE_SUCCESS,
  ENROLLMENT_CREATE_FAIL,
  ENROLLMENT_UPDATE_REQUEST,
  ENROLLMENT_UPDATE_SUCCESS,
  ENROLLMENT_UPDATE_FAIL,
  ENROLLMENT_DELETE_REQUEST,
  ENROLLMENT_DELETE_SUCCESS,
  ENROLLMENT_DELETE_FAIL,
  ENROLLMENT_ASSIGN_SERVICE_REQUEST,
  ENROLLMENT_ASSIGN_SERVICE_SUCCESS,
  ENROLLMENT_ASSIGN_SERVICE_FAIL,
  PROCEDURE_LIST_REQUEST,
  PROCEDURE_LIST_SUCCESS,
  PROCEDURE_LIST_FAIL,
  PROCEDURE_DETAILS_REQUEST,
  PROCEDURE_DETAILS_SUCCESS,
  PROCEDURE_DETAILS_FAIL,
  PROCEDURE_CLEAR_SELECTED,
  PROCEDURE_CREATE_REQUEST,
  PROCEDURE_CREATE_SUCCESS,
  PROCEDURE_CREATE_FAIL,
  PROCEDURE_UPDATE_REQUEST,
  PROCEDURE_UPDATE_SUCCESS,
  PROCEDURE_UPDATE_FAIL,
  TRANSVIDHAN_HOSPITAL_LIST_REQUEST,
  TRANSVIDHAN_HOSPITAL_LIST_SUCCESS,
  TRANSVIDHAN_HOSPITAL_LIST_FAIL,
  TRANSVIDHAN_HOSPITAL_DETAILS_REQUEST,
  TRANSVIDHAN_HOSPITAL_DETAILS_SUCCESS,
  TRANSVIDHAN_HOSPITAL_DETAILS_FAIL,
  TRANSVIDHAN_HOSPITAL_CLEAR_SELECTED,
  TRANSVIDHAN_HOSPITAL_CREATE_REQUEST,
  TRANSVIDHAN_HOSPITAL_CREATE_SUCCESS,
  TRANSVIDHAN_HOSPITAL_CREATE_FAIL,
  TRANSVIDHAN_HOSPITAL_UPDATE_REQUEST,
  TRANSVIDHAN_HOSPITAL_UPDATE_SUCCESS,
  TRANSVIDHAN_HOSPITAL_UPDATE_FAIL,
  TRANSVIDHAN_HOSPITAL_DELETE_REQUEST,
  TRANSVIDHAN_HOSPITAL_DELETE_SUCCESS,
  TRANSVIDHAN_HOSPITAL_DELETE_FAIL,
} from "@/redux/Action/actionType";

// Auth/User constants (re-added if removed)
import {
  AUTH_LOGIN_REQUEST,
  AUTH_LOGIN_SUCCESS,
  AUTH_LOGIN_FAIL,
  AUTH_LOGOUT,
  AUTH_SEND_OTP_REQUEST,
  AUTH_SEND_OTP_SUCCESS,
  AUTH_SEND_OTP_FAIL,
  AUTH_VERIFY_OTP_REQUEST,
  AUTH_VERIFY_OTP_SUCCESS,
  AUTH_VERIFY_OTP_FAIL,
  USER_PROFILE_REQUEST,
  USER_PROFILE_SUCCESS,
  USER_PROFILE_FAIL,
  USER_PROFILE_UPDATE_REQUEST,
  USER_PROFILE_UPDATE_SUCCESS,
  USER_PROFILE_UPDATE_FAIL,
} from "@/redux/Action/actionType";
import {
  SALES_EXECUTIVE_LIST_REQUEST,
  SALES_EXECUTIVE_LIST_SUCCESS,
  SALES_EXECUTIVE_LIST_FAIL,
  SALES_EXECUTIVE_DETAILS_REQUEST,
  SALES_EXECUTIVE_DETAILS_SUCCESS,
  SALES_EXECUTIVE_DETAILS_FAIL,
  SALES_EXECUTIVE_CLEAR_SELECTED,
  SALES_EXECUTIVE_CREATE_REQUEST,
  SALES_EXECUTIVE_CREATE_SUCCESS,
  SALES_EXECUTIVE_CREATE_FAIL,
  SALES_EXECUTIVE_UPDATE_REQUEST,
  SALES_EXECUTIVE_UPDATE_SUCCESS,
  SALES_EXECUTIVE_UPDATE_FAIL,
  SALES_EXECUTIVE_DELETE_REQUEST,
  SALES_EXECUTIVE_DELETE_SUCCESS,
  SALES_EXECUTIVE_DELETE_FAIL,
  SALES_EXECUTIVE_PROFILE_REQUEST,
  SALES_EXECUTIVE_PROFILE_SUCCESS,
  SALES_EXECUTIVE_PROFILE_FAIL,
  INVENTORY_LIST_REQUEST,
  INVENTORY_LIST_SUCCESS,
  INVENTORY_LIST_FAIL,
  INVENTORY_DETAILS_REQUEST,
  INVENTORY_DETAILS_SUCCESS,
  INVENTORY_DETAILS_FAIL,
  INVENTORY_CLEAR_SELECTED,
  INVENTORY_CREATE_REQUEST,
  INVENTORY_CREATE_SUCCESS,
  INVENTORY_CREATE_FAIL,
  INVENTORY_UPDATE_REQUEST,
  INVENTORY_UPDATE_SUCCESS,
  INVENTORY_UPDATE_FAIL,
  INVENTORY_DELETE_REQUEST,
  INVENTORY_DELETE_SUCCESS,
  INVENTORY_DELETE_FAIL,
  SC_LEAD_LIST_REQUEST,
  SC_LEAD_LIST_SUCCESS,
  SC_LEAD_LIST_FAIL,
  SC_LEAD_DETAILS_REQUEST,
  SC_LEAD_DETAILS_SUCCESS,
  SC_LEAD_DETAILS_FAIL,
  SC_LEAD_CLEAR_SELECTED,
  SC_LEAD_CREATE_REQUEST,
  SC_LEAD_CREATE_SUCCESS,
  SC_LEAD_CREATE_FAIL,
  SC_LEAD_UPDATE_REQUEST,
  SC_LEAD_UPDATE_SUCCESS,
  SC_LEAD_UPDATE_FAIL,
  SC_LEAD_DELETE_REQUEST,
  SC_LEAD_DELETE_SUCCESS,
  SC_LEAD_DELETE_FAIL,
  SC_LEAD_UPSERT_REQUEST,
  SC_LEAD_UPSERT_SUCCESS,
  SC_LEAD_UPSERT_FAIL,
  SC_LEAD_GENERATE_REPORT_REQUEST,
  SC_LEAD_GENERATE_REPORT_SUCCESS,
  SC_LEAD_GENERATE_REPORT_FAIL,
  TEMPLATE_DOWNLOAD_REQUEST,
  TEMPLATE_DOWNLOAD_SUCCESS,
  TEMPLATE_DOWNLOAD_FAIL,
  UPLOAD_HISTORY_REQUEST,
  UPLOAD_HISTORY_SUCCESS,
  UPLOAD_HISTORY_FAIL,
  UPLOAD_EXCEL_REQUEST,
  UPLOAD_EXCEL_SUCCESS,
  UPLOAD_EXCEL_FAIL,
  SALES_EXECUTIVE_TEMPLATE_DOWNLOAD_REQUEST,
  SALES_EXECUTIVE_TEMPLATE_DOWNLOAD_SUCCESS,
  SALES_EXECUTIVE_TEMPLATE_DOWNLOAD_FAIL,
  SALES_EXECUTIVE_UPLOAD_EXCEL_REQUEST,
  SALES_EXECUTIVE_UPLOAD_EXCEL_SUCCESS,
  SALES_EXECUTIVE_UPLOAD_EXCEL_FAIL,
  HOSPITAL_TEMPLATE_DOWNLOAD_REQUEST,
  HOSPITAL_TEMPLATE_DOWNLOAD_SUCCESS,
  HOSPITAL_TEMPLATE_DOWNLOAD_FAIL,
  HOSPITAL_UPLOAD_EXCEL_REQUEST,
  HOSPITAL_UPLOAD_EXCEL_SUCCESS,
  HOSPITAL_UPLOAD_EXCEL_FAIL,
} from "@/redux/Action/actionType";

import { apiCall, scellcareCall, fileUploadCall, telephonyCall } from "@/redux/http";
import { pregenApi } from "@/services/api/pregen";
import { transvidanApi } from "@/services/api/transvidan";
import { mesenCollectionApi } from "@/services/api/transvidan/mesen";
import { enrollmentApi } from "@/services/api/transvidan/enrollment";
import { procedureCollectionApi } from "@/services/api/transvidan/procedure";
import type {
  EnrollmentListParams,
  ProcedureListParams,
  CreateEnrollmentPayload,
  UpdateEnrollmentPayload,
  AssignServicePayload,
  CreateProcedurePayload,
  UpdateProcedurePayload
} from "@/services/types/transvidan";

const normalizeRoleValue = (role: unknown): string => {
  if (typeof role === "string") {
    return role;
  }
  if (role && typeof role === "object") {
    const roleObj = role as { name?: string; code?: string };
    return roleObj.code || roleObj.name || "";
  }
  return "";
};

import { transvidhanHospitalApi, type CreateTransvidhanHospitalPayload, type UpdateTransvidhanHospitalPayload, type TransvidhanHospitalListParams } from "@/services/api/transvidan/hospital";

export type TransvidhanHospitalActions =
  | { type: typeof TRANSVIDHAN_HOSPITAL_LIST_REQUEST }
  | { type: typeof TRANSVIDHAN_HOSPITAL_LIST_SUCCESS; payload: any }
  | { type: typeof TRANSVIDHAN_HOSPITAL_LIST_FAIL; payload: string }
  | { type: typeof TRANSVIDHAN_HOSPITAL_DETAILS_REQUEST }
  | { type: typeof TRANSVIDHAN_HOSPITAL_DETAILS_SUCCESS; payload: any }
  | { type: typeof TRANSVIDHAN_HOSPITAL_DETAILS_FAIL; payload: string }
  | { type: typeof TRANSVIDHAN_HOSPITAL_CLEAR_SELECTED }
  | { type: typeof TRANSVIDHAN_HOSPITAL_CREATE_REQUEST }
  | { type: typeof TRANSVIDHAN_HOSPITAL_CREATE_SUCCESS; payload: any }
  | { type: typeof TRANSVIDHAN_HOSPITAL_CREATE_FAIL; payload: string }
  | { type: typeof TRANSVIDHAN_HOSPITAL_UPDATE_REQUEST }
  | { type: typeof TRANSVIDHAN_HOSPITAL_UPDATE_SUCCESS; payload: any }
  | { type: typeof TRANSVIDHAN_HOSPITAL_UPDATE_FAIL; payload: string }
  | { type: typeof TRANSVIDHAN_HOSPITAL_DELETE_REQUEST }
  | { type: typeof TRANSVIDHAN_HOSPITAL_DELETE_SUCCESS; payload: any }
  | { type: typeof TRANSVIDHAN_HOSPITAL_DELETE_FAIL; payload: string };

export const listTransvidhanHospitals = (params?: TransvidhanHospitalListParams) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: TRANSVIDHAN_HOSPITAL_LIST_REQUEST });
    const response = await transvidhanHospitalApi.list(params);
    dispatch({ type: TRANSVIDHAN_HOSPITAL_LIST_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to fetch transvidhan hospitals";
    dispatch({ type: TRANSVIDHAN_HOSPITAL_LIST_FAIL, payload: message });
    throw error;
  }
};

export const getTransvidhanHospital = (id: string) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: TRANSVIDHAN_HOSPITAL_DETAILS_REQUEST });
    const response = await transvidhanHospitalApi.get(id);
    dispatch({ type: TRANSVIDHAN_HOSPITAL_DETAILS_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to fetch transvidhan hospital";
    dispatch({ type: TRANSVIDHAN_HOSPITAL_DETAILS_FAIL, payload: message });
    throw error;
  }
};

export const clearSelectedTransvidhanHospital = () => ({ type: TRANSVIDHAN_HOSPITAL_CLEAR_SELECTED });

export const createTransvidhanHospital = (payload: CreateTransvidhanHospitalPayload) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: TRANSVIDHAN_HOSPITAL_CREATE_REQUEST });
    const response = await transvidhanHospitalApi.create(payload);
    dispatch({ type: TRANSVIDHAN_HOSPITAL_CREATE_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to create transvidhan hospital";
    dispatch({ type: TRANSVIDHAN_HOSPITAL_CREATE_FAIL, payload: message });
    throw error;
  }
};

export const updateTransvidhanHospital = (id: string, payload: UpdateTransvidhanHospitalPayload) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: TRANSVIDHAN_HOSPITAL_UPDATE_REQUEST });
    const response = await transvidhanHospitalApi.update(id, payload);
    dispatch({ type: TRANSVIDHAN_HOSPITAL_UPDATE_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to update transvidhan hospital";
    dispatch({ type: TRANSVIDHAN_HOSPITAL_UPDATE_FAIL, payload: message });
    throw error;
  }
};

export const deleteTransvidhanHospital = (id: string) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: TRANSVIDHAN_HOSPITAL_DELETE_REQUEST });
    const response = await transvidhanHospitalApi.delete(id);
    dispatch({ type: TRANSVIDHAN_HOSPITAL_DELETE_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to delete transvidhan hospital";
    dispatch({ type: TRANSVIDHAN_HOSPITAL_DELETE_FAIL, payload: message });
    throw error;
  }
};

export const listHospitals = (params?: HospitalListParams) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: HOSPITAL_LIST_REQUEST });
    const queryParams = new URLSearchParams();
    if (params?.page_no) queryParams.append("page_no", String(params.page_no));
    if (params?.per_page) queryParams.append("per_page", String(params.per_page));
    if (params?.is_active !== undefined) queryParams.append("is_active", String(params.is_active));
    if (params?.hospital_name) queryParams.append("hospital_name", params.hospital_name);
    if (params?.departments) queryParams.append("departments", params.departments);
    const qs = queryParams.toString();
    const response: PaginatedApiResponse<Hospital> = await apiCall(`/hospital${qs ? `?${qs}` : ''}`);
    dispatch({ type: HOSPITAL_LIST_SUCCESS, payload: response });
  } catch (error: any) {
    dispatch({ type: HOSPITAL_LIST_FAIL, payload: error?.message || "Failed to fetch hospitals" });
  }
};

export const getHospital = (id: number) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: HOSPITAL_DETAILS_REQUEST });
    const response: ApiResponse<Hospital> = await apiCall(`/hospital/${id}`);
    dispatch({ type: HOSPITAL_DETAILS_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    dispatch({ type: HOSPITAL_DETAILS_FAIL, payload: error?.message || "Failed to fetch hospital" });
    throw error;
  }
};

export const clearSelectedHospital = () => ({ type: HOSPITAL_CLEAR_SELECTED });

export const createHospital = (payload: Hospital) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: HOSPITAL_CREATE_REQUEST });
    const response: ApiResponse<Hospital> = await apiCall(`/hospital`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    dispatch({ type: HOSPITAL_CREATE_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    dispatch({ type: HOSPITAL_CREATE_FAIL, payload: error?.message || "Failed to create hospital" });
    throw error;
  }
};

export const updateHospital = (id: number, updates: Partial<Hospital>) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: HOSPITAL_UPDATE_REQUEST });
    const response: ApiResponse<Hospital> = await apiCall(`/hospital/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    dispatch({ type: HOSPITAL_UPDATE_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    dispatch({ type: HOSPITAL_UPDATE_FAIL, payload: error?.message || "Failed to update hospital" });
    throw error;
  }
};

export const deleteHospital = (id: number) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: HOSPITAL_DELETE_REQUEST });
    const response: ApiResponse<Hospital> = await apiCall(`/hospital/${id}`, {
      method: 'DELETE',
    });
    dispatch({ type: HOSPITAL_DELETE_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    dispatch({ type: HOSPITAL_DELETE_FAIL, payload: error?.message || "Failed to delete hospital" });
    throw error;
  }
};

// Action type union if needed outside
export type HospitalActions =
  | { type: typeof HOSPITAL_LIST_REQUEST }
  | { type: typeof HOSPITAL_LIST_SUCCESS; payload: PaginatedApiResponse<Hospital> }
  | { type: typeof HOSPITAL_LIST_FAIL; payload: string }
  | { type: typeof HOSPITAL_DETAILS_REQUEST }
  | { type: typeof HOSPITAL_DETAILS_SUCCESS; payload: ApiResponse<Hospital> }
  | { type: typeof HOSPITAL_DETAILS_FAIL; payload: string }
  | { type: typeof HOSPITAL_CLEAR_SELECTED }
  | { type: typeof HOSPITAL_CREATE_REQUEST }
  | { type: typeof HOSPITAL_CREATE_SUCCESS; payload: ApiResponse<Hospital> }
  | { type: typeof HOSPITAL_CREATE_FAIL; payload: string }
  | { type: typeof HOSPITAL_UPDATE_REQUEST }
  | { type: typeof HOSPITAL_UPDATE_SUCCESS; payload: ApiResponse<Hospital> }
  | { type: typeof HOSPITAL_UPDATE_FAIL; payload: string }
  | { type: typeof HOSPITAL_DELETE_REQUEST }
  | { type: typeof HOSPITAL_DELETE_SUCCESS; payload: ApiResponse<Hospital> }
  | { type: typeof HOSPITAL_DELETE_FAIL; payload: string };

// Sales Executive actions
export const listSalesExecutives = (params?: SalesExecutiveListParams) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: SALES_EXECUTIVE_LIST_REQUEST });
    const queryParams = new URLSearchParams();
    if (params?.page_no) queryParams.append('page_no', String(params.page_no));
    if (params?.per_page) queryParams.append('per_page', String(params.per_page));
    if (params?.is_active !== undefined) queryParams.append('is_active', String(params.is_active));
    if (params?.full_name) queryParams.append('full_name', params.full_name);
    if (params?.chp_code) queryParams.append('chp_code', params.chp_code);
    if (params?.territory) queryParams.append('territory', params.territory);
    const qs = queryParams.toString();
    const response = await apiCall(`/sales_executive${qs ? `?${qs}` : ''}`);
    dispatch({ type: SALES_EXECUTIVE_LIST_SUCCESS, payload: response });
  } catch (error: any) {
    dispatch({ type: SALES_EXECUTIVE_LIST_FAIL, payload: error?.message || "Failed to fetch sales executives" });
  }
};

export const getSalesExecutive = (id: number) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: SALES_EXECUTIVE_DETAILS_REQUEST });
    const response = await apiCall(`/sales_executive/${id}`);
    dispatch({ type: SALES_EXECUTIVE_DETAILS_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    dispatch({ type: SALES_EXECUTIVE_DETAILS_FAIL, payload: error?.message || "Failed to fetch sales executive" });
    throw error;
  }
};

export const clearSelectedSalesExecutive = () => ({ type: SALES_EXECUTIVE_CLEAR_SELECTED });

export const createSalesExecutive = (payload: SalesExecutive) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: SALES_EXECUTIVE_CREATE_REQUEST });
    const response = await apiCall(`/sales_executive`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    dispatch({ type: SALES_EXECUTIVE_CREATE_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    dispatch({ type: SALES_EXECUTIVE_CREATE_FAIL, payload: error?.message || "Failed to create sales executive" });
    throw error;
  }
};

export const updateSalesExecutive = (id: number, updates: Partial<SalesExecutive>) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: SALES_EXECUTIVE_UPDATE_REQUEST });
    const response = await apiCall(`/sales_executive/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    dispatch({ type: SALES_EXECUTIVE_UPDATE_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    dispatch({ type: SALES_EXECUTIVE_UPDATE_FAIL, payload: error?.message || "Failed to update sales executive" });
    throw error;
  }
};

export const deleteSalesExecutive = (id: number) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: SALES_EXECUTIVE_DELETE_REQUEST });
    const response = await apiCall(`/sales_executive/${id}`, {
      method: 'DELETE',
    });
    dispatch({ type: SALES_EXECUTIVE_DELETE_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    dispatch({ type: SALES_EXECUTIVE_DELETE_FAIL, payload: error?.message || "Failed to delete sales executive" });
    throw error;
  }
};

export const listTerritoryManagers = (params?: TerritoryManagerListParams) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: TERRITORY_MANAGER_LIST_REQUEST });
    const queryParams = new URLSearchParams();
    if (params?.page_no) queryParams.append('page_no', String(params.page_no));
    if (params?.per_page) queryParams.append('per_page', String(params.per_page));
    if (params?.is_active !== undefined) queryParams.append('is_active', String(params.is_active));
    if (params?.search) queryParams.append('search', params.search);
    const qs = queryParams.toString();
    const response = await apiCall(`/territory_manager${qs ? `?${qs}` : ''}`);
    dispatch({ type: TERRITORY_MANAGER_LIST_SUCCESS, payload: response });
  } catch (error: any) {
    dispatch({ type: TERRITORY_MANAGER_LIST_FAIL, payload: error?.message || "Failed to fetch territory managers" });
  }
};

export const getTerritoryManager = (id: number) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: TERRITORY_MANAGER_DETAILS_REQUEST });
    const response = await apiCall(`/territory_manager/${id}`);
    dispatch({ type: TERRITORY_MANAGER_DETAILS_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    dispatch({ type: TERRITORY_MANAGER_DETAILS_FAIL, payload: error?.message || "Failed to fetch territory manager" });
    throw error;
  }
};

export const clearSelectedTerritoryManager = () => ({ type: TERRITORY_MANAGER_CLEAR_SELECTED });

export const createTerritoryManager = (payload: TerritoryManager) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: TERRITORY_MANAGER_CREATE_REQUEST });
    const response = await apiCall(`/territory_manager`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    dispatch({ type: TERRITORY_MANAGER_CREATE_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    dispatch({ type: TERRITORY_MANAGER_CREATE_FAIL, payload: error?.message || "Failed to create territory manager" });
    throw error;
  }
};

export const updateTerritoryManager = (id: number, updates: Partial<TerritoryManager>) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: TERRITORY_MANAGER_UPDATE_REQUEST });
    const response = await apiCall(`/territory_manager/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    dispatch({ type: TERRITORY_MANAGER_UPDATE_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    dispatch({ type: TERRITORY_MANAGER_UPDATE_FAIL, payload: error?.message || "Failed to update territory manager" });
    throw error;
  }
};

export const deleteTerritoryManager = (id: number) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: TERRITORY_MANAGER_DELETE_REQUEST });
    const response = await apiCall(`/territory_manager/${id}`, {
      method: 'DELETE',
    });
    dispatch({ type: TERRITORY_MANAGER_DELETE_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    dispatch({ type: TERRITORY_MANAGER_DELETE_FAIL, payload: error?.message || "Failed to delete territory manager" });
    throw error;
  }
};

export const getSalesExecutiveProfile = () => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: SALES_EXECUTIVE_PROFILE_REQUEST });
    const response = await apiCall(`/user/get_sales_executive`);
    dispatch({ type: SALES_EXECUTIVE_PROFILE_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    dispatch({ type: SALES_EXECUTIVE_PROFILE_FAIL, payload: error?.message || "Failed to fetch sales executive profile" });
    throw error;
  }
};

// Inventory Actions
export const listInventory = (params?: any) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: INVENTORY_LIST_REQUEST });
    const queryParams = new URLSearchParams();
    if (params?.page_no) queryParams.append('page_no', String(params.page_no));
    if (params?.per_page) queryParams.append('per_page', String(params.per_page));
    if (params?.is_active !== undefined) queryParams.append('is_active', String(params.is_active));
    if (params?.name) queryParams.append('name', params.name);
    if (params?.mobile) queryParams.append('mobile', params.mobile);
    if (params?.email) queryParams.append('email', params.email);
    if (params?.role) queryParams.append('role', params.role);
    if (params?.search) queryParams.append('search', params.search);
    const qs = queryParams.toString();
    const response = await apiCall(`/inventory${qs ? `?${qs}` : ''}`);
    dispatch({ type: INVENTORY_LIST_SUCCESS, payload: response });
  } catch (error: any) {
    dispatch({ type: INVENTORY_LIST_FAIL, payload: error?.message || "Failed to fetch inventory" });
  }
};

export const getInventory = (id: number) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: INVENTORY_DETAILS_REQUEST });
    const response = await apiCall(`/inventory/${id}`);
    dispatch({ type: INVENTORY_DETAILS_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    dispatch({ type: INVENTORY_DETAILS_FAIL, payload: error?.message || "Failed to fetch inventory" });
    throw error;
  }
};

export const clearSelectedInventory = () => ({ type: INVENTORY_CLEAR_SELECTED });

export const createInventory = (payload: any) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: INVENTORY_CREATE_REQUEST });
    const response = await apiCall(`/inventory`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    dispatch({ type: INVENTORY_CREATE_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    dispatch({ type: INVENTORY_CREATE_FAIL, payload: error?.message || "Failed to create inventory" });
    throw error;
  }
};

export const updateInventory = (id: number, updates: Partial<any>) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: INVENTORY_UPDATE_REQUEST });
    const response = await apiCall(`/inventory/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    dispatch({ type: INVENTORY_UPDATE_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    dispatch({ type: INVENTORY_UPDATE_FAIL, payload: error?.message || "Failed to update inventory" });
    throw error;
  }
};

export const deleteInventory = (id: number) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: INVENTORY_DELETE_REQUEST });
    const response = await apiCall(`/inventory/${id}`, {
      method: 'DELETE',
    });
    dispatch({ type: INVENTORY_DELETE_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    dispatch({ type: INVENTORY_DELETE_FAIL, payload: error?.message || "Failed to delete inventory" });
    throw error;
  }
};

export type InventoryActions =
  | { type: typeof INVENTORY_LIST_REQUEST }
  | { type: typeof INVENTORY_LIST_SUCCESS; payload: any }
  | { type: typeof INVENTORY_LIST_FAIL; payload: string }
  | { type: typeof INVENTORY_DETAILS_REQUEST }
  | { type: typeof INVENTORY_DETAILS_SUCCESS; payload: any }
  | { type: typeof INVENTORY_DETAILS_FAIL; payload: string }
  | { type: typeof INVENTORY_CLEAR_SELECTED }
  | { type: typeof INVENTORY_CREATE_REQUEST }
  | { type: typeof INVENTORY_CREATE_SUCCESS; payload: any }
  | { type: typeof INVENTORY_CREATE_FAIL; payload: string }
  | { type: typeof INVENTORY_UPDATE_REQUEST }
  | { type: typeof INVENTORY_UPDATE_SUCCESS; payload: any }
  | { type: typeof INVENTORY_UPDATE_FAIL; payload: string }
  | { type: typeof INVENTORY_DELETE_REQUEST }
  | { type: typeof INVENTORY_DELETE_SUCCESS; payload: any }
  | { type: typeof INVENTORY_DELETE_FAIL; payload: string };

export type SalesExecutiveActions =
  | { type: typeof SALES_EXECUTIVE_LIST_REQUEST }
  | { type: typeof SALES_EXECUTIVE_LIST_SUCCESS; payload: any }
  | { type: typeof SALES_EXECUTIVE_LIST_FAIL; payload: string }
  | { type: typeof SALES_EXECUTIVE_DETAILS_REQUEST }
  | { type: typeof SALES_EXECUTIVE_DETAILS_SUCCESS; payload: any }
  | { type: typeof SALES_EXECUTIVE_DETAILS_FAIL; payload: string }
  | { type: typeof SALES_EXECUTIVE_CLEAR_SELECTED }
  | { type: typeof SALES_EXECUTIVE_CREATE_REQUEST }
  | { type: typeof SALES_EXECUTIVE_CREATE_SUCCESS; payload: any }
  | { type: typeof SALES_EXECUTIVE_CREATE_FAIL; payload: string }
  | { type: typeof SALES_EXECUTIVE_UPDATE_REQUEST }
  | { type: typeof SALES_EXECUTIVE_UPDATE_SUCCESS; payload: any }
  | { type: typeof SALES_EXECUTIVE_UPDATE_FAIL; payload: string }
  | { type: typeof SALES_EXECUTIVE_DELETE_REQUEST }
  | { type: typeof SALES_EXECUTIVE_DELETE_SUCCESS; payload: any }
  | { type: typeof SALES_EXECUTIVE_DELETE_FAIL; payload: string }
  | { type: typeof SALES_EXECUTIVE_PROFILE_REQUEST }
  | { type: typeof SALES_EXECUTIVE_PROFILE_SUCCESS; payload: any }
  | { type: typeof SALES_EXECUTIVE_PROFILE_FAIL; payload: string };

export type TerritoryManagerActions =
  | { type: typeof TERRITORY_MANAGER_LIST_REQUEST }
  | { type: typeof TERRITORY_MANAGER_LIST_SUCCESS; payload: any }
  | { type: typeof TERRITORY_MANAGER_LIST_FAIL; payload: string }
  | { type: typeof TERRITORY_MANAGER_DETAILS_REQUEST }
  | { type: typeof TERRITORY_MANAGER_DETAILS_SUCCESS; payload: any }
  | { type: typeof TERRITORY_MANAGER_DETAILS_FAIL; payload: string }
  | { type: typeof TERRITORY_MANAGER_CLEAR_SELECTED }
  | { type: typeof TERRITORY_MANAGER_CREATE_REQUEST }
  | { type: typeof TERRITORY_MANAGER_CREATE_SUCCESS; payload: any }
  | { type: typeof TERRITORY_MANAGER_CREATE_FAIL; payload: string }
  | { type: typeof TERRITORY_MANAGER_UPDATE_REQUEST }
  | { type: typeof TERRITORY_MANAGER_UPDATE_SUCCESS; payload: any }
  | { type: typeof TERRITORY_MANAGER_UPDATE_FAIL; payload: string }
  | { type: typeof TERRITORY_MANAGER_DELETE_REQUEST }
  | { type: typeof TERRITORY_MANAGER_DELETE_SUCCESS; payload: any }
  | { type: typeof TERRITORY_MANAGER_DELETE_FAIL; payload: string };

// Scellcare lead thunks
export const listScellcareLeads = (params?: ScellcareLeadListParams) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: SC_LEAD_LIST_REQUEST });
    const queryParams = new URLSearchParams();
    if (params?.page_no) queryParams.append('page_no', String(params.page_no));
    if (params?.per_page) queryParams.append('per_page', String(params.per_page));
    if (params?.is_active !== undefined) queryParams.append('is_active', String(params.is_active));
    if (params?.search) queryParams.append('search', params.search);
    if (params?.status) queryParams.append('status', params.status);
    if (params?.call_outcome) queryParams.append('call_outcome', params.call_outcome);
    if (params?.from_date) queryParams.append('from_date', params.from_date);
    if (params?.to_date) queryParams.append('to_date', params.to_date);
    const qs = queryParams.toString();
    const response = await scellcareCall(`/scellcare_lead${qs ? `?${qs}` : ''}`);
    dispatch({ type: SC_LEAD_LIST_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    dispatch({ type: SC_LEAD_LIST_FAIL, payload: error?.message || "Failed to fetch leads" });
    throw error;
  }
};

export const downloadScellcareLeadsCsv = (params?: ScellcareLeadListParams) => async () => {
  const queryParams = new URLSearchParams();
  if (params?.search) queryParams.append('search', params.search);
  if (params?.status) queryParams.append('status', params.status);
  if (params?.call_outcome) queryParams.append('call_outcome', params.call_outcome);
  if (params?.from_date) queryParams.append('from_date', params.from_date);
  if (params?.to_date) queryParams.append('to_date', params.to_date);
  const qs = queryParams.toString();
  const res = await fileUploadCall<{ meta: { status: boolean; message: string }; data?: { url?: string } }>(
    `/api/v1/transcell/file_upload/scellcare/download_csv${qs ? `?${qs}` : ""}`,
    { method: "GET" }
  );
  return res;
};

export const getScellcareLead = (id: string | number) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: SC_LEAD_DETAILS_REQUEST });
    const response = await scellcareCall(`/scellcare_lead/${id}`);
    dispatch({ type: SC_LEAD_DETAILS_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    dispatch({ type: SC_LEAD_DETAILS_FAIL, payload: error?.message || "Failed to load lead" });
    throw error;
  }
};

export const clearSelectedScellcareLead = () => ({ type: SC_LEAD_CLEAR_SELECTED });

export const createScellcareLead = (payload: CreateLeadPayload | Partial<ScellcareLead>) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: SC_LEAD_CREATE_REQUEST });
    const response = await scellcareCall(`/scellcare_lead/create`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    dispatch({ type: SC_LEAD_CREATE_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    dispatch({ type: SC_LEAD_CREATE_FAIL, payload: error?.message || "Failed to create lead" });
    throw error;
  }
};

export const updateScellcareLead = (id: string | number, updates: Partial<ScellcareLead>) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: SC_LEAD_UPDATE_REQUEST });
    const response = await scellcareCall(`/scellcare_lead/${id}/update`, {
      method: 'POST',
      body: JSON.stringify(updates),
    });
    dispatch({ type: SC_LEAD_UPDATE_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    dispatch({ type: SC_LEAD_UPDATE_FAIL, payload: error?.message || "Failed to update lead" });
    throw error;
  }
};

export const clientUpdateScellcareLead = (
  id: string | number,
  updates: Partial<ScellcareLead> | Record<string, any>
) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: SC_LEAD_UPDATE_REQUEST });
    const response = await scellcareCall(`/scellcare_lead/${id}/client_update`, {
      method: 'POST',
      body: JSON.stringify(updates),
    });
    dispatch({ type: SC_LEAD_UPDATE_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    dispatch({ type: SC_LEAD_UPDATE_FAIL, payload: error?.message || "Failed to update lead" });
    throw error;
  }
};

export const generateScellcareLeadReport = (leadId: string | number) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: SC_LEAD_GENERATE_REPORT_REQUEST });
    const response = await fileUploadCall(`/api/v1/transcell/file_upload/sellcare_lead/${leadId}/generate_report`, {
      method: 'GET',
    });
    dispatch({ type: SC_LEAD_GENERATE_REPORT_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    dispatch({ type: SC_LEAD_GENERATE_REPORT_FAIL, payload: error?.message || "Failed to generate report" });
    throw error;
  }
};

export const downloadScellcareLeadTemplate = () => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: TEMPLATE_DOWNLOAD_REQUEST });
    const response = await fileUploadCall<{
      meta: { status: boolean; message: string };
      data: { url: string };
    }>("/api/v1/transcell/file_upload/scellcare_lead_create/download_excel", {
      method: "POST",
      body: JSON.stringify({}),
    });
    dispatch({ type: TEMPLATE_DOWNLOAD_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to download template";
    dispatch({ type: TEMPLATE_DOWNLOAD_FAIL, payload: message });
    throw error;
  }
};

export interface UploadHistoryItem {
  id: number;
  uploaded_file: string;
  error_log_file: string;
  succes_count: number;
  failure_count: number;
  total: number;
  module_name: string;
  created_by_id?: number;
  is_active: boolean;
  createdAt: string;
  updatedAt: string;
}

export const fetchUploadHistory = (params?: { module_name?: string }) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: UPLOAD_HISTORY_REQUEST });
    const queryParams = new URLSearchParams();
    if (params?.module_name) {
      queryParams.append("module_name", params.module_name);
    }
    const url = `/csv${queryParams.toString() ? `?${queryParams.toString()}` : ""}`;
    const response = await apiCall<{
      meta: { status: boolean; message: string; pagination?: any };
      data: UploadHistoryItem[];
    }>(url);
    dispatch({ type: UPLOAD_HISTORY_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to fetch upload history";
    dispatch({ type: UPLOAD_HISTORY_FAIL, payload: message });
    throw error;
  }
};

export const uploadScellcareLeadExcel = (fileLink: string) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: UPLOAD_EXCEL_REQUEST });
    const response = await fileUploadCall<{
      meta: { status: boolean; message: string };
      data: {};
    }>("/api/v1/transcell/file_upload/scellcare_lead_create/upload_excel", {
      method: "POST",
      body: JSON.stringify({
        link: fileLink,
      }),
    });
    dispatch({ type: UPLOAD_EXCEL_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to upload Excel file";
    dispatch({ type: UPLOAD_EXCEL_FAIL, payload: message });
    throw error;
  }
};

export const downloadPregenTemplate = () => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: TEMPLATE_DOWNLOAD_REQUEST });
    const response = await fileUploadCall<{
      meta: { status: boolean; message: string };
      data: { url: string };
    }>("/api/v1/transcell/file_upload/pregen_create/download_excel", {
      method: "POST",
      body: JSON.stringify({}),
    });
    dispatch({ type: TEMPLATE_DOWNLOAD_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to download template";
    dispatch({ type: TEMPLATE_DOWNLOAD_FAIL, payload: message });
    throw error;
  }
};

export const uploadPregenExcel = (fileLink: string) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: UPLOAD_EXCEL_REQUEST });
    const response = await fileUploadCall<{
      meta: { status: boolean; message: string };
      data: {};
    }>("/api/v1/transcell/file_upload/pregen_create/upload_excel", {
      method: "POST",
      body: JSON.stringify({
        link: fileLink,
      }),
    });
    dispatch({ type: UPLOAD_EXCEL_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to upload Excel file";
    dispatch({ type: UPLOAD_EXCEL_FAIL, payload: message });
    throw error;
  }
};

export const downloadTransvidanTemplate = () => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: TEMPLATE_DOWNLOAD_REQUEST });
    const response = await fileUploadCall<{
      meta: { status: boolean; message: string };
      data: { url: string };
    }>("/api/v1/transcell/file_upload/transvidan_create/download_excel", {
      method: "POST",
      body: JSON.stringify({}),
    });
    dispatch({ type: TEMPLATE_DOWNLOAD_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to download template";
    dispatch({ type: TEMPLATE_DOWNLOAD_FAIL, payload: message });
    throw error;
  }
};

export const uploadTransvidanExcel = (fileLink: string) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: UPLOAD_EXCEL_REQUEST });
    const response = await fileUploadCall<{
      meta: { status: boolean; message: string };
      data: {};
    }>("/api/v1/transcell/file_upload/transvidan_create/upload_excel", {
      method: "POST",
      body: JSON.stringify({
        link: fileLink,
      }),
    });
    dispatch({ type: UPLOAD_EXCEL_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to upload Excel file";
    dispatch({ type: UPLOAD_EXCEL_FAIL, payload: message });
    throw error;
  }
};

export const downloadSalesExecutiveTemplate = () => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: SALES_EXECUTIVE_TEMPLATE_DOWNLOAD_REQUEST });
    const response = await fileUploadCall<{
      meta: { status: boolean; message: string };
      data: {
        url: string;
      };
    }>("/api/v1/transcell/file_upload/sales_executive_create/download_excel", {
      method: "POST",
      body: JSON.stringify({}),
    });
    dispatch({ type: SALES_EXECUTIVE_TEMPLATE_DOWNLOAD_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to download template";
    dispatch({ type: SALES_EXECUTIVE_TEMPLATE_DOWNLOAD_FAIL, payload: message });
    throw error;
  }
};

export const uploadSalesExecutiveExcel = (fileLink: string) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: SALES_EXECUTIVE_UPLOAD_EXCEL_REQUEST });
    const response = await fileUploadCall<{
      meta: { status: boolean; message: string };
      data: {};
    }>("/api/v1/transcell/file_upload/sales_executive_create/upload_excel", {
      method: "POST",
      body: JSON.stringify({
        link: fileLink,
      }),
    });
    dispatch({ type: SALES_EXECUTIVE_UPLOAD_EXCEL_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to upload Excel file";
    dispatch({ type: SALES_EXECUTIVE_UPLOAD_EXCEL_FAIL, payload: message });
    throw error;
  }
};

export const downloadHospitalTemplate = () => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: HOSPITAL_TEMPLATE_DOWNLOAD_REQUEST });
    const response = await fileUploadCall<{
      meta: { status: boolean; message: string };
      data: { url: string };
    }>("/api/v1/transcell/file_upload/hospital_create/download_excel", {
      method: "POST",
      body: JSON.stringify({}),
    });
    dispatch({ type: HOSPITAL_TEMPLATE_DOWNLOAD_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to download template";
    dispatch({ type: HOSPITAL_TEMPLATE_DOWNLOAD_FAIL, payload: message });
    throw error;
  }
};

export const uploadHospitalExcel = (fileLink: string) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: HOSPITAL_UPLOAD_EXCEL_REQUEST });
    const response = await fileUploadCall<{
      meta: { status: boolean; message: string };
      data: {};
    }>("/api/v1/transcell/file_upload/hospital_create/upload_excel", {
      method: "POST",
      body: JSON.stringify({
        link: fileLink,
      }),
    });
    dispatch({ type: HOSPITAL_UPLOAD_EXCEL_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to upload Excel file";
    dispatch({ type: HOSPITAL_UPLOAD_EXCEL_FAIL, payload: message });
    throw error;
  }
};

export const upsertScellcareLead = (payload: Partial<ScellcareLead>) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: SC_LEAD_UPSERT_REQUEST });
    const response = await scellcareCall(`/scellcare_lead/upsert`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    dispatch({ type: SC_LEAD_UPSERT_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    dispatch({ type: SC_LEAD_UPSERT_FAIL, payload: error?.message || "Failed to upsert lead" });
    throw error;
  }
};

export const deleteScellcareLead = (id: string | number) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: SC_LEAD_DELETE_REQUEST });
    const response = await scellcareCall(`/scellcare_lead/${id}`, { method: 'DELETE' } as any);
    dispatch({ type: SC_LEAD_DELETE_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    dispatch({ type: SC_LEAD_DELETE_FAIL, payload: error?.message || "Failed to delete lead" });
    throw error;
  }
};

export type ScellcareLeadActions =
  | { type: typeof SC_LEAD_LIST_REQUEST }
  | { type: typeof SC_LEAD_LIST_SUCCESS; payload: any }
  | { type: typeof SC_LEAD_LIST_FAIL; payload: string }
  | { type: typeof SC_LEAD_DETAILS_REQUEST }
  | { type: typeof SC_LEAD_DETAILS_SUCCESS; payload: any }
  | { type: typeof SC_LEAD_DETAILS_FAIL; payload: string }
  | { type: typeof SC_LEAD_CLEAR_SELECTED }
  | { type: typeof SC_LEAD_CREATE_REQUEST }
  | { type: typeof SC_LEAD_CREATE_SUCCESS; payload: any }
  | { type: typeof SC_LEAD_CREATE_FAIL; payload: string }
  | { type: typeof SC_LEAD_UPDATE_REQUEST }
  | { type: typeof SC_LEAD_UPDATE_SUCCESS; payload: any }
  | { type: typeof SC_LEAD_UPDATE_FAIL; payload: string }
  | { type: typeof SC_LEAD_DELETE_REQUEST }
  | { type: typeof SC_LEAD_DELETE_SUCCESS; payload: any }
  | { type: typeof SC_LEAD_DELETE_FAIL; payload: string }
  | { type: typeof SC_LEAD_UPSERT_REQUEST }
  | { type: typeof SC_LEAD_UPSERT_SUCCESS; payload: any }
  | { type: typeof SC_LEAD_UPSERT_FAIL; payload: string }
  | { type: typeof SC_LEAD_GENERATE_REPORT_REQUEST }
  | { type: typeof SC_LEAD_GENERATE_REPORT_SUCCESS; payload: any }
  | { type: typeof SC_LEAD_GENERATE_REPORT_FAIL; payload: string };

// Razorpay thunks
export const createRazorpayOrder = (payload: any) => async (_dispatch: Dispatch) => {
  const resp = await apiCall<any>(`/payout/razorpay/create`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return resp;
};

export const razorpayCallback = (payload: any) => async (_dispatch: Dispatch) => {
  const resp = await apiCall<any>(`/payout/razorpay/callback`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return resp;
};

// Voice / LiveKit token via Redux thunk
type LivekitTokenPayload = {
  lead_id: number | string;
  mobile_number: string;
};

export const getLivekitToken = (payload: LivekitTokenPayload) => async (_dispatch: Dispatch) => {
  // Always post to /telephony/livekit/token on the TELEPHONY base (e.g., http://localhost:3005/api/v1/transcell)
  console.log('TELEPHONY_API_BASE_URL', telephonyCall);
  const resp = await telephonyCall<any>(`/livekit/token`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  const data = resp?.data ?? resp;
  return { url: data.url, accessToken: data.accessToken } as { url: string; accessToken: string };
};

// End Exotel call - disconnects the call for the end user
// Accepts call_sid directly (payload generation should be done in the component)
export const endExotelCall = (callSid: string) => async (_dispatch: Dispatch) => {
  try {
    if (!callSid) {
      throw new Error("Call SID is required to end the call.");
    }

    // Call the telephony service to end the Exotel call with call_sid
    const resp = await telephonyCall<any>(`/end-call`, {
      method: 'POST',
      body: JSON.stringify({ callSid: callSid }),
    });
    return resp;
  } catch (error: any) {
    console.error("Failed to end Exotel call:", error);
    throw error;
  }
};

// AI Calling thunks
export const initiateAICall = (payload: { lead_id: number | string; to_number: string }) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: INITIATE_AI_CALL_REQUEST });
    const resp = await telephonyCall<any>(`/ai-calling/initiate`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    dispatch({ type: INITIATE_AI_CALL_SUCCESS, payload: resp });
    return resp;
  } catch (error: any) {
    dispatch({ type: INITIATE_AI_CALL_FAIL, payload: error?.message || "Failed to initiate AI call" });
    throw error;
  }
};

export const updateAICallingMode = (payload: { lead_id: number | string; calling_mode: string }) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: UPDATE_AI_CALLING_MODE_REQUEST });
    const resp = await telephonyCall<any>(`/ai-calling/calling-mode`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    dispatch({ type: UPDATE_AI_CALLING_MODE_SUCCESS, payload: resp });
    return resp;
  } catch (error: any) {
    dispatch({ type: UPDATE_AI_CALLING_MODE_FAIL, payload: error?.message || "Failed to update AI calling mode" });
    throw error;
  }
};

// Auth/User thunks
export const login = (payload: LoginPayload) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: AUTH_LOGIN_REQUEST });
    const response: LoginResponse = await apiCall(`/user/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const token = response.data.token;
    const userData: User = {
      id: response.data.id,
      name: response.data.name || "",
      user_name: payload.user_name,
      email: response.data.email || payload.user_name,
      mobile_number: response.data.mobile_number || "",
      role: normalizeRoleValue(response.data.role),
      profile_image: response.data.profile_image,
    };
    const storage = payload.keep_logged_in ? localStorage : sessionStorage;
    storage.setItem("auth_token", token);
    storage.setItem("auth_user", JSON.stringify(userData));
    // Clear alternate storage
    const other = payload.keep_logged_in ? sessionStorage : localStorage;
    other.removeItem("auth_token");
    other.removeItem("auth_user");
    dispatch({ type: AUTH_LOGIN_SUCCESS, payload: { token, user: userData, meta: response.meta } });
    return response;
  } catch (error: any) {
    dispatch({ type: AUTH_LOGIN_FAIL, payload: error?.message || "Login failed" });
    throw error;
  }
};

export const logout = () => (dispatch: Dispatch) => {
  localStorage.removeItem("auth_token");
  localStorage.removeItem("auth_user");
  sessionStorage.removeItem("auth_token");
  sessionStorage.removeItem("auth_user");
  dispatch({ type: AUTH_LOGOUT });
};

export const sendOTP = (payload: { email: string; role: string }) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: AUTH_SEND_OTP_REQUEST });
    const response = await apiCall(`/user/send-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    dispatch({ type: AUTH_SEND_OTP_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    dispatch({ type: AUTH_SEND_OTP_FAIL, payload: error?.message || "Failed to send OTP" });
    throw error;
  }
};

export const verifyOTP = (payload: { email: string; otp: string; role: string; keep_logged_in?: boolean }) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: AUTH_VERIFY_OTP_REQUEST });
    const response: LoginResponse = await apiCall(`/user/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const token = response.data.token;
    const roleValue = normalizeRoleValue(response.data.role);
    const userData: User = {
      id: response.data.id,
      name: response.data.name || "",
      user_name: payload.email,
      email: response.data.email || payload.email,
      mobile_number: response.data.mobile_number || "",
      role: roleValue,
      profile_image: response.data.profile_image,
    };

    const storage = payload.keep_logged_in ? localStorage : sessionStorage;
    storage.setItem("auth_token", token);
    storage.setItem("auth_user", JSON.stringify(userData));

    // Clear alternate storage
    const other = payload.keep_logged_in ? sessionStorage : localStorage;
    other.removeItem("auth_token");
    other.removeItem("auth_user");

    dispatch({ type: AUTH_VERIFY_OTP_SUCCESS, payload: { token, user: userData, meta: response.meta } });
    return response;
  } catch (error: any) {
    dispatch({ type: AUTH_VERIFY_OTP_FAIL, payload: error?.message || "OTP verification failed" });
    throw error;
  }
};

export const getProfile = () => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: USER_PROFILE_REQUEST });
    const response = await apiCall(`/user/profile`);
    dispatch({ type: USER_PROFILE_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    dispatch({ type: USER_PROFILE_FAIL, payload: error?.message || "Failed to load profile" });
    throw error;
  }
};

export const updateProfile = (data: Partial<User>) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: USER_PROFILE_UPDATE_REQUEST });
    const response = await apiCall(`/user/profile`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    dispatch({ type: USER_PROFILE_UPDATE_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    dispatch({ type: USER_PROFILE_UPDATE_FAIL, payload: error?.message || "Failed to update profile" });
    throw error;
  }
};

export type AuthActions =
  | { type: typeof AUTH_LOGIN_REQUEST }
  | { type: typeof AUTH_LOGIN_SUCCESS; payload: any }
  | { type: typeof AUTH_LOGIN_FAIL; payload: string }
  | { type: typeof AUTH_LOGOUT }
  | { type: typeof AUTH_SEND_OTP_REQUEST }
  | { type: typeof AUTH_SEND_OTP_SUCCESS; payload: any }
  | { type: typeof AUTH_SEND_OTP_FAIL; payload: string }
  | { type: typeof AUTH_VERIFY_OTP_REQUEST }
  | { type: typeof AUTH_VERIFY_OTP_SUCCESS; payload: any }
  | { type: typeof AUTH_VERIFY_OTP_FAIL; payload: string }
  | { type: typeof USER_PROFILE_REQUEST }
  | { type: typeof USER_PROFILE_SUCCESS; payload: any }
  | { type: typeof USER_PROFILE_FAIL; payload: string }
  | { type: typeof USER_PROFILE_UPDATE_REQUEST }
  | { type: typeof USER_PROFILE_UPDATE_SUCCESS; payload: any }
  | { type: typeof USER_PROFILE_UPDATE_FAIL; payload: string };

// Payout thunks
export const listPayouts = (params?: PayoutListParams & { from_date?: string; to_date?: string; search?: string }) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: PAYOUT_LIST_REQUEST });
    const queryParams = new URLSearchParams();
    if (params?.page_no) queryParams.append('page_no', String(params.page_no));
    if (params?.per_page) queryParams.append('per_page', String(params.per_page));
    if (params?.category) queryParams.append('category', params.category);
    if (params?.payment_status) queryParams.append('payment_status', params.payment_status);
    if (params?.payment_transaction_id) queryParams.append('payment_transaction_id', params.payment_transaction_id);
    if (params?.search) queryParams.append('search', params.search);
    if (params?.from_date) queryParams.append('from_date', params.from_date);
    if (params?.to_date) queryParams.append('to_date', params.to_date);
    const qs = queryParams.toString();
    const response = await apiCall(`/payout${qs ? `?${qs}` : ''}`);
    dispatch({ type: PAYOUT_LIST_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to fetch payouts";
    dispatch({ type: PAYOUT_LIST_FAIL, payload: message });
    throw error;
  }
};

export const downloadPayoutsCsv = (params: { category?: string; from_date?: string; to_date?: string }) => async () => {
  const query = new URLSearchParams();
  if (params.category) query.append("category", params.category);
  if (params.from_date) query.append("from_date", params.from_date);
  if (params.to_date) query.append("to_date", params.to_date);
  const qs = query.toString();
  const res = await fileUploadCall<{ meta: { status: boolean; message: string }; data?: { url?: string } }>(
    `/api/v1/transcell/file_upload/payout/download_csv${qs ? `?${qs}` : ""}`,
    { method: "GET" }
  );
  return res;
};

export const getPayoutDetails = (id: number | string) => async () => {
  const response = await apiCall<{
    meta: { status: boolean; message: string };
    data: any;
  }>(`/payout/${id}`);
  return response;
};

export const downloadTransvidhanCsv = (params?: { from_date?: string; to_date?: string }) => async () => {
  const query = new URLSearchParams();
  if (params?.from_date) query.append("from_date", params.from_date);
  if (params?.to_date) query.append("to_date", params.to_date);
  const qs = query.toString();
  const res = await fileUploadCall<{ meta: { status: boolean; message: string }; data?: { url?: string } }>(
    `/api/v1/transcell/file_upload/transvidan/download_csv${qs ? `?${qs}` : ""}`,
    { method: "GET" }
  );
  return res;
};

// New backend payouts list API (used for dashboard/accounts view)
export interface BackendPayoutListParams extends PayoutListParams {
  from_date?: string;
  to_date?: string;
  search?: string;
}

export const listBackendPayouts = (params?: BackendPayoutListParams) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: PAYOUT_LIST_REQUEST });
    const queryParams = new URLSearchParams();
    if (params?.page_no) queryParams.append("page_no", String(params.page_no));
    if (params?.per_page) queryParams.append("per_page", String(params.per_page));
    if (params?.category) queryParams.append("category", params.category);
    if (params?.payment_status) queryParams.append("payment_status", params.payment_status);
    if (params?.payment_transaction_id) queryParams.append("payment_transaction_id", params.payment_transaction_id);
    if (params?.search) queryParams.append("search", params.search);
    if (params?.from_date) queryParams.append("from_date", params.from_date);
    if (params?.to_date) queryParams.append("to_date", params.to_date);
    const qs = queryParams.toString();

    // Raw backend response follows: { meta: { ...pagination }, data: Payout[] }
    const raw: any = await apiCall(`/payout/payouts_list${qs ? `?${qs}` : ""}`);

    // Normalize to keep existing reducer/pagination logic working while preserving meta
    const normalized: any = raw && typeof raw === "object"
      ? {
        ...raw,
        pagination: raw.meta?.pagination ?? null,
      }
      : { data: [], pagination: null };

    dispatch({ type: PAYOUT_LIST_SUCCESS, payload: normalized });
    return normalized;
  } catch (error: any) {
    const message = error?.message || "Failed to fetch payouts";
    dispatch({ type: PAYOUT_LIST_FAIL, payload: message });
    throw error;
  }
};

// Pregen workflow thunks
export const listPregenClients = (params?: PregenListParams) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: PREGEN_LIST_REQUEST });
    const response = await pregenApi.list(params);
    dispatch({ type: PREGEN_LIST_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to fetch pregen clients";
    dispatch({ type: PREGEN_LIST_FAIL, payload: message });
    throw error;
  }
};

export const downloadPregenCsv = (params?: { search?: string; status?: string; from_date?: string; to_date?: string }) => async () => {
  const query = new URLSearchParams();
  if (params?.search) query.append("search", params.search);
  if (params?.status) query.append("status", params.status);
  if (params?.from_date) query.append("from_date", params.from_date);
  if (params?.to_date) query.append("to_date", params.to_date);
  const qs = query.toString();
  const res = await fileUploadCall<{ meta: { status: boolean; message: string }; data?: { url?: string } }>(
    `/api/v1/transcell/file_upload/pregen/download_csv${qs ? `?${qs}` : ""}`,
    { method: "GET" }
  );
  return res;
};

export const getPregenClient = (id: number | string) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: PREGEN_DETAILS_REQUEST });
    const response = await pregenApi.get(id);
    dispatch({ type: PREGEN_DETAILS_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to fetch pregen client";
    dispatch({ type: PREGEN_DETAILS_FAIL, payload: message });
    throw error;
  }
};

export const clearSelectedPregenClient = () => ({ type: PREGEN_CLEAR_SELECTED });

export const createPregenClient = (payload: CreatePregenClientPayload) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: PREGEN_CREATE_REQUEST });
    const response = await pregenApi.create(payload);
    dispatch({ type: PREGEN_CREATE_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to create pregen client";
    dispatch({ type: PREGEN_CREATE_FAIL, payload: message });
    throw error;
  }
};

export const updatePregenClient = (id: number | string, payload: UpdatePregenClientPayload) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: PREGEN_UPDATE_REQUEST });
    const response = await pregenApi.update(id, payload);
    dispatch({ type: PREGEN_UPDATE_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to update pregen client";
    dispatch({ type: PREGEN_UPDATE_FAIL, payload: message });
    throw error;
  }
};

export const listPregenPaymentTypes = (params?: { category_type?: string; page_no?: number; per_page?: number }) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: PREGEN_PAYMENT_TYPES_REQUEST });
    const query = new URLSearchParams();
    if (params?.category_type !== undefined) {
      if (params.category_type !== "") {
        query.append("category_type", params.category_type);
      }
    } else {
      query.append("category_type", "Pregen");
    }
    if (params?.page_no) query.append("page_no", String(params.page_no));
    if (params?.per_page) query.append("per_page", String(params.per_page));
    const qs = query.toString();
    const response = await apiCall(`/payment_type${qs ? `?${qs}` : ""}`);
    dispatch({ type: PREGEN_PAYMENT_TYPES_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to fetch payment types";
    dispatch({ type: PREGEN_PAYMENT_TYPES_FAIL, payload: message });
    throw error;
  }
};

export const getPaymentTypeById = (id: number | string) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: GET_PAYMENT_TYPE_REQUEST });
    const response = await apiCall(`/payment_type/${id}`);
    dispatch({ type: GET_PAYMENT_TYPE_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to fetch payment type details";
    dispatch({ type: GET_PAYMENT_TYPE_FAIL, payload: message });
    throw error;
  }
};

export const updatePaymentType = (id: number | string, payload: any) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: UPDATE_PAYMENT_TYPE_REQUEST });
    const response = await apiCall(`/payment_type/${id}/update`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
    dispatch({ type: UPDATE_PAYMENT_TYPE_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to update payment type";
    dispatch({ type: UPDATE_PAYMENT_TYPE_FAIL, payload: message });
    throw error;
  }
};

export const bulkUpdatePregenPaymentDurations = (payload: any) => async () => {
  try {
    await apiCall<any>("/payment_type/bulk_update", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  } catch (error: any) {
    throw error;
  }
};

// Transvidan workflow thunks
export const listTransvidanCases = (params?: TransvidanListParams) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: TRANSVIDAN_LIST_REQUEST });
    const response = await transvidanApi.list(params);
    dispatch({ type: TRANSVIDAN_LIST_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to fetch transvidan cases";
    dispatch({ type: TRANSVIDAN_LIST_FAIL, payload: message });
    throw error;
  }
};

export const getTransvidanCase = (id: number | string) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: TRANSVIDAN_DETAILS_REQUEST });
    const response = await transvidanApi.get(id);
    dispatch({ type: TRANSVIDAN_DETAILS_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to fetch transvidan case";
    dispatch({ type: TRANSVIDAN_DETAILS_FAIL, payload: message });
    throw error;
  }
};

export const clearSelectedTransvidanCase = () => ({ type: TRANSVIDAN_CLEAR_SELECTED });

export const createTransvidanCase = (payload: CreateTransvidanPayload) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: TRANSVIDAN_CREATE_REQUEST });
    const response = await transvidanApi.create(payload);
    dispatch({ type: TRANSVIDAN_CREATE_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to create transvidan case";
    dispatch({ type: TRANSVIDAN_CREATE_FAIL, payload: message });
    throw error;
  }
};

export const updateTransvidanCase = (id: number | string, payload: UpdateTransvidanPayload) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: TRANSVIDAN_UPDATE_REQUEST });
    const response: any = await transvidanApi.update(id, payload);

    // If backend indicates failure via meta.status === false, treat it as an error
    if (response?.meta && response.meta.status === false) {
      throw new Error(response.meta.message || "Failed to update transvidan case");
    }

    dispatch({ type: TRANSVIDAN_UPDATE_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to update transvidan case";
    dispatch({ type: TRANSVIDAN_UPDATE_FAIL, payload: message });
    throw error;
  }
};

export const generateTransvidanAccountabilityPdf = (id: number | string) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: TRANSVIDAN_ACCOUNTABILITY_PDF_REQUEST });
    const response = await fileUploadCall<{
      meta?: { status?: boolean; message?: string };
      data?: { link?: string; filename?: string };
    }>(`/api/v1/transcell/file_upload/transvidan/${id}/product_accountability_report`, {
      method: "GET",
    });
    dispatch({ type: TRANSVIDAN_ACCOUNTABILITY_PDF_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to generate accountability PDF";
    dispatch({ type: TRANSVIDAN_ACCOUNTABILITY_PDF_FAIL, payload: message });
    throw error;
  }
};

export const deleteTransvidanCase = (id: number | string) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: TRANSVIDAN_DELETE_REQUEST });
    const response = await transvidanApi.delete(id);
    dispatch({ type: TRANSVIDAN_DELETE_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to delete transvidan case";
    dispatch({ type: TRANSVIDAN_DELETE_FAIL, payload: message });
    throw error;
  }
};

export const deleteMesenCase = (id: number | string) => async (dispatch: Dispatch) => {
  try {
    const response = await mesenCollectionApi.delete(id);
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to delete mesen case";
    throw error;
  }
};

// ==========================================
// Enrollment Actions
// ==========================================
export const listEnrollmentCases = (params?: EnrollmentListParams) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: ENROLLMENT_LIST_REQUEST });
    const response = await enrollmentApi.list(params);
    dispatch({ type: ENROLLMENT_LIST_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to fetch enrollment cases";
    dispatch({ type: ENROLLMENT_LIST_FAIL, payload: message });
    throw error;
  }
};

export const getEnrollmentCase = (id: number | string) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: ENROLLMENT_DETAILS_REQUEST });
    const response = await enrollmentApi.get(id);
    dispatch({ type: ENROLLMENT_DETAILS_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to load enrollment case";
    dispatch({ type: ENROLLMENT_DETAILS_FAIL, payload: message });
    throw error;
  }
};

export const clearSelectedEnrollmentCase = () => ({ type: ENROLLMENT_CLEAR_SELECTED });

export const createEnrollmentCase = (payload: CreateEnrollmentPayload) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: ENROLLMENT_CREATE_REQUEST });
    const response = await enrollmentApi.create(payload);
    dispatch({ type: ENROLLMENT_CREATE_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to create enrollment case";
    dispatch({ type: ENROLLMENT_CREATE_FAIL, payload: message });
    throw error;
  }
};

export const updateEnrollmentCase = (id: number | string, payload: UpdateEnrollmentPayload) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: ENROLLMENT_UPDATE_REQUEST });
    const response = await enrollmentApi.update(id, payload);
    dispatch({ type: ENROLLMENT_UPDATE_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to update enrollment case";
    dispatch({ type: ENROLLMENT_UPDATE_FAIL, payload: message });
    throw error;
  }
};

export const assignEnrollmentService = (id: number | string, payload: AssignServicePayload) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: ENROLLMENT_ASSIGN_SERVICE_REQUEST });
    const response = await enrollmentApi.assignService(id, payload);
    dispatch({ type: ENROLLMENT_ASSIGN_SERVICE_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to assign service";
    dispatch({ type: ENROLLMENT_ASSIGN_SERVICE_FAIL, payload: message });
    throw error;
  }
};

// ==========================================
// Procedure Actions
// ==========================================
export const listProcedureCases = (params?: ProcedureListParams) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: PROCEDURE_LIST_REQUEST });
    const response = await procedureCollectionApi.list(params);
    dispatch({ type: PROCEDURE_LIST_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to fetch procedure cases";
    dispatch({ type: PROCEDURE_LIST_FAIL, payload: message });
    throw error;
  }
};

export const getProcedureCase = (id: number | string) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: PROCEDURE_DETAILS_REQUEST });
    const response = await procedureCollectionApi.get(id);
    dispatch({ type: PROCEDURE_DETAILS_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to load procedure case";
    dispatch({ type: PROCEDURE_DETAILS_FAIL, payload: message });
    throw error;
  }
};

export const clearSelectedProcedureCase = () => ({ type: PROCEDURE_CLEAR_SELECTED });

export const createProcedureCase = (payload: CreateProcedurePayload) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: PROCEDURE_CREATE_REQUEST });
    const response = await procedureCollectionApi.create(payload);
    dispatch({ type: PROCEDURE_CREATE_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to create procedure case";
    dispatch({ type: PROCEDURE_CREATE_FAIL, payload: message });
    throw error;
  }
};

export const updateProcedureCase = (id: number | string, payload: UpdateProcedurePayload) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: PROCEDURE_UPDATE_REQUEST });
    const response = await procedureCollectionApi.update(id, payload);
    dispatch({ type: PROCEDURE_UPDATE_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to update procedure case";
    dispatch({ type: PROCEDURE_UPDATE_FAIL, payload: message });
    throw error;
  }
};

export const deleteProcedureCase = (id: number | string) => async (dispatch: Dispatch) => {
  try {
    const response = await procedureCollectionApi.delete(id);
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to delete procedure case";
    throw error;
  }
};

// Mesen collection (Transvidhan)
export const listMesenCollection = (params?: MesenListParams) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: MESEN_LIST_REQUEST });
    const response = await mesenCollectionApi.list(params);
    dispatch({ type: MESEN_LIST_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to fetch mesen collection";
    dispatch({ type: MESEN_LIST_FAIL, payload: message });
    throw error;
  }
};

export const getMesenCollection = (id: number | string) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: MESEN_DETAILS_REQUEST });
    const response = await mesenCollectionApi.get(id);
    dispatch({ type: MESEN_DETAILS_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to fetch mesen record";
    dispatch({ type: MESEN_DETAILS_FAIL, payload: message });
    throw error;
  }
};

export const clearSelectedMesenCollection = () => ({ type: MESEN_CLEAR_SELECTED });

export const createMesenCollection = (payload: CreateMesenPayload) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: MESEN_CREATE_REQUEST });
    const response = await mesenCollectionApi.create(payload);
    dispatch({ type: MESEN_CREATE_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to create mesen record";
    dispatch({ type: MESEN_CREATE_FAIL, payload: message });
    throw error;
  }
};

export const updateMesenCollection = (id: number | string, payload: UpdateMesenPayload) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: MESEN_UPDATE_REQUEST });
    const response = await mesenCollectionApi.update(id, payload);
    dispatch({ type: MESEN_UPDATE_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to update mesen record";
    dispatch({ type: MESEN_UPDATE_FAIL, payload: message });
    throw error;
  }
};

export const downloadMesenTemplate = () => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: TEMPLATE_DOWNLOAD_REQUEST });
    const response = await fileUploadCall<{
      meta: { status: boolean; message: string };
      data: { url: string };
    }>("/api/v1/transcell/file_upload/mesen_collection_create/download_excel", {
      method: "POST",
      body: JSON.stringify({}),
    });
    dispatch({ type: TEMPLATE_DOWNLOAD_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to download template";
    dispatch({ type: TEMPLATE_DOWNLOAD_FAIL, payload: message });
    throw error;
  }
};

export const uploadMesenExcel = (fileLink: string) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: UPLOAD_EXCEL_REQUEST });
    const response = await fileUploadCall<{
      meta: { status: boolean; message: string };
      data: {};
    }>("/api/v1/transcell/file_upload/mesen_collection_create/upload_excel", {
      method: "POST",
      body: JSON.stringify({ link: fileLink }),
    });
    dispatch({ type: UPLOAD_EXCEL_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to upload Excel file";
    dispatch({ type: UPLOAD_EXCEL_FAIL, payload: message });
    throw error;
  }
};

export type PayoutActions =
  | { type: typeof PAYOUT_LIST_REQUEST }
  | { type: typeof PAYOUT_LIST_SUCCESS; payload: any }
  | { type: typeof PAYOUT_LIST_FAIL; payload: string };

// Role Management actions
export interface RoleListParams {
  role?: string;
  page_no?: number;
  per_page?: number;
  search?: string;
}

export const getDashboardData = (params?: { from_date?: string; to_date?: string }) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: DASHBOARD_DATA_REQUEST });
    const queryParams = new URLSearchParams();
    if (params?.from_date) {
      queryParams.append("from_date", params.from_date);
    }
    if (params?.to_date) {
      queryParams.append("to_date", params.to_date);
    }
    const queryString = queryParams.toString();
    const url = `/dashboard/role_dashboard${queryString ? `?${queryString}` : ""}`;
    const response = await apiCall(url, {
      method: "GET",
    });
    dispatch({ type: DASHBOARD_DATA_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to fetch dashboard data";
    dispatch({ type: DASHBOARD_DATA_FAIL, payload: message });
    throw error;
  }
};

// Lead Dashboard actions
export const getLeadDashboardData = (userId: number) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: LEAD_DASHBOARD_DATA_REQUEST });
    const response = await apiCall(`/dashboard/lead_data/${userId}`, {
      method: "GET",
    });
    dispatch({ type: LEAD_DASHBOARD_DATA_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to fetch lead dashboard data";
    dispatch({ type: LEAD_DASHBOARD_DATA_FAIL, payload: message });
    throw error;
  }
};

export type LeadDashboardActions =
  | { type: typeof LEAD_DASHBOARD_DATA_REQUEST }
  | { type: typeof LEAD_DASHBOARD_DATA_SUCCESS; payload: any }
  | { type: typeof LEAD_DASHBOARD_DATA_FAIL; payload: string };

// Pregen Count Summary actions
export const getPregenCountSummary = () => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: PREGEN_COUNT_SUMMARY_REQUEST });
    const response = await apiCall("/dashboard/pregen_count_summary", {
      method: "GET",
    });
    dispatch({ type: PREGEN_COUNT_SUMMARY_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to fetch pregen count summary";
    dispatch({ type: PREGEN_COUNT_SUMMARY_FAIL, payload: message });
    throw error;
  }
};

export const getTransvidanCountSummary = () => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: TRANSVIDAN_COUNT_SUMMARY_REQUEST });
    // endpoint as provided: /dashboard/tranvidan_count_summary
    const response = await apiCall("/dashboard/tranvidan_count_summary", {
      method: "GET",
    });
    dispatch({ type: TRANSVIDAN_COUNT_SUMMARY_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to fetch transvidan count summary";
    dispatch({ type: TRANSVIDAN_COUNT_SUMMARY_FAIL, payload: message });
    throw error;
  }
};

export type PregenCountSummaryActions =
  | { type: typeof PREGEN_COUNT_SUMMARY_REQUEST }
  | { type: typeof PREGEN_COUNT_SUMMARY_SUCCESS; payload: any }
  | { type: typeof PREGEN_COUNT_SUMMARY_FAIL; payload: string };

export type TransvidanCountSummaryActions =
  | { type: typeof TRANSVIDAN_COUNT_SUMMARY_REQUEST }
  | { type: typeof TRANSVIDAN_COUNT_SUMMARY_SUCCESS; payload: any }
  | { type: typeof TRANSVIDAN_COUNT_SUMMARY_FAIL; payload: string };

export const listRoles = (params?: RoleListParams) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: ROLE_LIST_REQUEST });
    const queryParams = new URLSearchParams();
    if (params?.role) queryParams.append("role", params.role);
    if (params?.page_no) queryParams.append("page_no", String(params.page_no));
    if (params?.per_page) queryParams.append("per_page", String(params.per_page));
    if (params?.search) queryParams.append("search", params.search);
    const url = `/access_module/role${queryParams.toString() ? `?${queryParams.toString()}` : ""}`;
    const response = await apiCall(url);
    dispatch({ type: ROLE_LIST_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to fetch roles";
    dispatch({ type: ROLE_LIST_FAIL, payload: message });
    throw error;
  }
};

export interface RolePermissionUpdate {
  module_id: string;
  role_id: string;
  is_view: boolean;
  is_edit: boolean;
  is_delete: boolean;
}

export const updateRolePermissions = (payload: RolePermissionUpdate[]) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: ROLE_UPDATE_REQUEST });
    const response = await apiCall(`/access_module/role_assign_module/update`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    dispatch({ type: ROLE_UPDATE_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to update role permissions";
    dispatch({ type: ROLE_UPDATE_FAIL, payload: message });
    throw error;
  }
};

export const updateRoleStatus = (roleId: string, isActive: boolean) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: ROLE_STATUS_UPDATE_REQUEST });
    const response = await apiCall(`/access_module/role/${roleId}/update`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: isActive }),
    });
    dispatch({ type: ROLE_STATUS_UPDATE_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to update role status";
    dispatch({ type: ROLE_STATUS_UPDATE_FAIL, payload: message });
    throw error;
  }
};

export type RoleActions =
  | { type: typeof ROLE_LIST_REQUEST }
  | { type: typeof ROLE_LIST_SUCCESS; payload: any }
  | { type: typeof ROLE_LIST_FAIL; payload: string }
  | { type: typeof ROLE_UPDATE_REQUEST }
  | { type: typeof ROLE_UPDATE_SUCCESS; payload: any }
  | { type: typeof ROLE_UPDATE_FAIL; payload: string }
  | { type: typeof ROLE_STATUS_UPDATE_REQUEST }
  | { type: typeof ROLE_STATUS_UPDATE_SUCCESS; payload: any }
  | { type: typeof ROLE_STATUS_UPDATE_FAIL; payload: string };

// User Management actions
export interface UserListParams {
  page_no?: number;
  per_page?: number;
  search?: string;
}

export const listUsers = (params?: UserListParams) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: USER_LIST_REQUEST });
    const queryParams = new URLSearchParams();
    if (params?.page_no) queryParams.append("page_no", String(params.page_no));
    if (params?.per_page) queryParams.append("per_page", String(params.per_page));
    if (params?.search) queryParams.append("search", params.search);
    const url = `/user${queryParams.toString() ? `?${queryParams.toString()}` : ""}`;
    const response = await apiCall(url);
    dispatch({ type: USER_LIST_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to fetch users";
    dispatch({ type: USER_LIST_FAIL, payload: message });
    throw error;
  }
};

// Backend roles for user creation
// Create user
export const createUser = (payload: {
  first_name: string;
  last_name: string;
  email: string;
  user_name: string;
  mobile_number?: string;
  password: string;
  role: { id: string; code: string; name: string };
}) => async () => {
  const response = await apiCall<{
    meta: { status: boolean; message: string };
    data: any;
  }>(`/user/create`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return response;
};

export type UserActions =
  | { type: typeof USER_LIST_REQUEST }
  | { type: typeof USER_LIST_SUCCESS; payload: any }
  | { type: typeof USER_LIST_FAIL; payload: string };

// Notification History
export interface NotificationListParams {
  page_no?: number;
  per_page?: number;
  user_type?: string;
  read_message?: boolean | string;
}

export const fetchNotificationHistory = (params?: NotificationListParams) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: NOTIFICATION_LIST_REQUEST });
    const queryParams = new URLSearchParams();
    if (params?.page_no) queryParams.append("page_no", String(params.page_no));
    if (params?.per_page) queryParams.append("per_page", String(params.per_page));
    if (params?.user_type) queryParams.append("user_type", params.user_type);
    if (params?.read_message !== undefined) {
      queryParams.append("read_message", String(params.read_message));
    }
    const url = `/notification_history${queryParams.toString() ? `?${queryParams.toString()}` : ""}`;
    const response = await apiCall(url);
    dispatch({ type: NOTIFICATION_LIST_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to fetch notifications";
    dispatch({ type: NOTIFICATION_LIST_FAIL, payload: message });
    throw error;
  }
};

export const markAllNotificationsAsRead = () => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: NOTIFICATION_MARK_ALL_READ_REQUEST });
    const response = await apiCall(`/notification_history/mark-as-read`, {
      method: "POST",
    });
    dispatch({ type: NOTIFICATION_MARK_ALL_READ_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to mark all notifications as read";
    dispatch({ type: NOTIFICATION_MARK_ALL_READ_FAIL, payload: message });
    throw error;
  }
};

export const markNotificationAsRead = (notificationId: number | string) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: NOTIFICATION_MARK_READ_REQUEST });
    const response = await apiCall(`/notification_history/${notificationId}/update`, {
      method: "POST",
      body: JSON.stringify({ read_message: true }),
    });
    dispatch({ type: NOTIFICATION_MARK_READ_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to mark notification as read";
    dispatch({ type: NOTIFICATION_MARK_READ_FAIL, payload: message });
    throw error;
  }
};

export type NotificationActions =
  | { type: typeof NOTIFICATION_LIST_REQUEST }
  | { type: typeof NOTIFICATION_LIST_SUCCESS; payload: any }
  | { type: typeof NOTIFICATION_LIST_FAIL; payload: string }
  | { type: typeof NOTIFICATION_MARK_ALL_READ_REQUEST }
  | { type: typeof NOTIFICATION_MARK_ALL_READ_SUCCESS; payload: any }
  | { type: typeof NOTIFICATION_MARK_ALL_READ_FAIL; payload: string }
  | { type: typeof NOTIFICATION_MARK_READ_REQUEST }
  | { type: typeof NOTIFICATION_MARK_READ_SUCCESS; payload: any }
  | { type: typeof NOTIFICATION_MARK_READ_FAIL; payload: string };

export type PregenActions =
  | { type: typeof PREGEN_LIST_REQUEST }
  | { type: typeof PREGEN_LIST_SUCCESS; payload: PaginatedApiResponse<PregenClient> | { data: PregenClient[]; pagination?: any; meta?: any } }
  | { type: typeof PREGEN_LIST_FAIL; payload: string }
  | { type: typeof PREGEN_DETAILS_REQUEST }
  | { type: typeof PREGEN_DETAILS_SUCCESS; payload: ApiResponse<PregenClient> }
  | { type: typeof PREGEN_DETAILS_FAIL; payload: string }
  | { type: typeof PREGEN_CLEAR_SELECTED }
  | { type: typeof PREGEN_CREATE_REQUEST }
  | { type: typeof PREGEN_CREATE_SUCCESS; payload: ApiResponse<PregenClient> }
  | { type: typeof PREGEN_CREATE_FAIL; payload: string }
  | { type: typeof PREGEN_UPDATE_REQUEST }
  | { type: typeof PREGEN_UPDATE_SUCCESS; payload: ApiResponse<PregenClient> }
  | { type: typeof PREGEN_UPDATE_FAIL; payload: string }
  | { type: typeof PREGEN_PAYMENT_TYPES_REQUEST }
  | { type: typeof PREGEN_PAYMENT_TYPES_SUCCESS; payload: any }
  | { type: typeof PREGEN_PAYMENT_TYPES_FAIL; payload: string }
  | { type: typeof GET_PAYMENT_TYPE_REQUEST }
  | { type: typeof GET_PAYMENT_TYPE_SUCCESS; payload: any }
  | { type: typeof GET_PAYMENT_TYPE_FAIL; payload: string }
  | { type: typeof UPDATE_PAYMENT_TYPE_REQUEST }
  | { type: typeof UPDATE_PAYMENT_TYPE_SUCCESS; payload: any }
  | { type: typeof UPDATE_PAYMENT_TYPE_FAIL; payload: string };

export type TransvidanActions =
  | { type: typeof TRANSVIDAN_LIST_REQUEST }
  | { type: typeof TRANSVIDAN_LIST_SUCCESS; payload: any }
  | { type: typeof TRANSVIDAN_LIST_FAIL; payload: string }
  | { type: typeof TRANSVIDAN_DETAILS_REQUEST }
  | { type: typeof TRANSVIDAN_DETAILS_SUCCESS; payload: ApiResponse<TransvidanCase> }
  | { type: typeof TRANSVIDAN_DETAILS_FAIL; payload: string }
  | { type: typeof TRANSVIDAN_CLEAR_SELECTED }
  | { type: typeof TRANSVIDAN_CREATE_REQUEST }
  | { type: typeof TRANSVIDAN_CREATE_SUCCESS; payload: ApiResponse<TransvidanCase> }
  | { type: typeof TRANSVIDAN_CREATE_FAIL; payload: string }
  | { type: typeof TRANSVIDAN_UPDATE_REQUEST }
  | { type: typeof TRANSVIDAN_UPDATE_SUCCESS; payload: ApiResponse<TransvidanCase> }
  | { type: typeof TRANSVIDAN_UPDATE_FAIL; payload: string }
  | { type: typeof TRANSVIDAN_DELETE_REQUEST }
  | { type: typeof TRANSVIDAN_DELETE_SUCCESS; payload: ApiResponse<TransvidanCase> }
  | { type: typeof TRANSVIDAN_DELETE_FAIL; payload: string }
  | { type: typeof TRANSVIDAN_ACCOUNTABILITY_PDF_REQUEST }
  | { type: typeof TRANSVIDAN_ACCOUNTABILITY_PDF_SUCCESS; payload: any }
  | { type: typeof TRANSVIDAN_ACCOUNTABILITY_PDF_FAIL; payload: string };

export type MesenActions =
  | { type: typeof MESEN_LIST_REQUEST }
  | { type: typeof MESEN_LIST_SUCCESS; payload: any }
  | { type: typeof MESEN_LIST_FAIL; payload: string }
  | { type: typeof MESEN_DETAILS_REQUEST }
  | { type: typeof MESEN_DETAILS_SUCCESS; payload: ApiResponse<MesenCollection> }
  | { type: typeof MESEN_DETAILS_FAIL; payload: string }
  | { type: typeof MESEN_CLEAR_SELECTED }
  | { type: typeof MESEN_CREATE_REQUEST }
  | { type: typeof MESEN_CREATE_SUCCESS; payload: ApiResponse<MesenCollection> }
  | { type: typeof MESEN_CREATE_FAIL; payload: string }
  | { type: typeof MESEN_UPDATE_REQUEST }
  | { type: typeof MESEN_UPDATE_SUCCESS; payload: ApiResponse<MesenCollection> }
  | { type: typeof MESEN_UPDATE_FAIL; payload: string };

export type DashboardActions =
  | { type: typeof DASHBOARD_DATA_REQUEST }
  | { type: typeof DASHBOARD_DATA_SUCCESS; payload: any }
  | { type: typeof DASHBOARD_DATA_FAIL; payload: string };

// User Server Settings Actions
export const listUserServerSettings = (params: UserServerSettingsListParams) => async (dispatch: Dispatch) => {
  dispatch({ type: USER_SERVER_SETTINGS_LIST_REQUEST });
  try {
    const queryParams = new URLSearchParams();
    if (params?.page_no) queryParams.append("page_no", String(params.page_no));
    if (params?.per_page) queryParams.append("per_page", String(params.per_page));
    if (params?.is_active !== undefined) queryParams.append("is_active", String(params.is_active));
    if (params?.company_id) queryParams.append("company_id", String(params.company_id));
    if (params?.code) queryParams.append("code", params.code);
    if (params?.setting_type) queryParams.append("setting_type", params.setting_type);
    if (params?.search) queryParams.append("search", params.search);

    const response: any = await apiCall(`/user_server_settings?${queryParams.toString()}`);
    dispatch({
      type: USER_SERVER_SETTINGS_LIST_SUCCESS,
      payload: response,
    });
    return response;
  } catch (error: any) {
    dispatch({
      type: USER_SERVER_SETTINGS_LIST_FAIL,
      payload: error.message || 'Failed to fetch user server settings',
    });
    throw error;
  }
};

export const getUserServerSettings = (id: number) => async (dispatch: Dispatch) => {
  dispatch({ type: USER_SERVER_SETTINGS_DETAILS_REQUEST });
  try {
    const response: any = await apiCall(`/user_server_settings/${id}`);
    dispatch({
      type: USER_SERVER_SETTINGS_DETAILS_SUCCESS,
      payload: response,
    });
  } catch (error: any) {
    dispatch({
      type: USER_SERVER_SETTINGS_DETAILS_FAIL,
      payload: error.message || 'Failed to fetch user server settings',
    });
  }
};

export const getUserServerSettingsByCode = (code: string) => async (dispatch: Dispatch) => {
  dispatch({ type: USER_SERVER_SETTINGS_DETAILS_REQUEST });
  try {
    const response: any = await apiCall(`/user_server_settings/code/${code}`);
    dispatch({
      type: USER_SERVER_SETTINGS_DETAILS_SUCCESS,
      payload: response,
    });
  } catch (error: any) {
    dispatch({
      type: USER_SERVER_SETTINGS_DETAILS_FAIL,
      payload: error.message || 'Failed to fetch user server settings',
    });
  }
};

export const createUserServerSettings = (data: CreateUserServerSettingsPayload) => async (dispatch: Dispatch) => {
  dispatch({ type: USER_SERVER_SETTINGS_CREATE_REQUEST });
  try {
    const response: any = await apiCall(`/user_server_settings`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
    dispatch({
      type: USER_SERVER_SETTINGS_CREATE_SUCCESS,
      payload: response,
    });
  } catch (error: any) {
    dispatch({
      type: USER_SERVER_SETTINGS_CREATE_FAIL,
      payload: error.message || 'Failed to create user server settings',
    });
  }
};

export const updateUserServerSettings = (id: number, data: UpdateUserServerSettingsPayload) => async (dispatch: Dispatch) => {
  dispatch({ type: USER_SERVER_SETTINGS_UPDATE_REQUEST });
  try {
    const response: any = await apiCall(`/user_server_settings/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    dispatch({
      type: USER_SERVER_SETTINGS_UPDATE_SUCCESS,
      payload: response,
    });
  } catch (error: any) {
    dispatch({
      type: USER_SERVER_SETTINGS_UPDATE_FAIL,
      payload: error.message || 'Failed to update user server settings',
    });
  }
};

export const upsertUserServerSettings = (data: UpdateUserServerSettingsPayload) => async (dispatch: Dispatch) => {
  dispatch({ type: USER_SERVER_SETTINGS_UPSERT_REQUEST });
  try {
    const response: any = await apiCall(`/user_server_settings`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    dispatch({
      type: USER_SERVER_SETTINGS_UPSERT_SUCCESS,
      payload: response,
    });
  } catch (error: any) {
    dispatch({
      type: USER_SERVER_SETTINGS_UPSERT_FAIL,
      payload: error.message || 'Failed to upsert user server settings',
    });
  }
};

export const deleteUserServerSettings = (id: number) => async (dispatch: Dispatch) => {
  dispatch({ type: USER_SERVER_SETTINGS_DELETE_REQUEST });
  try {
    const response: any = await apiCall(`/user_server_settings/${id}`, {
      method: 'DELETE',
    });
    dispatch({
      type: USER_SERVER_SETTINGS_DELETE_SUCCESS,
      payload: response,
    });
  } catch (error: any) {
    dispatch({
      type: USER_SERVER_SETTINGS_DELETE_FAIL,
      payload: error.message || 'Failed to delete user server settings',
    });
  }
};

export const clearSelectedUserServerSettings = () => (dispatch: Dispatch) => {
  dispatch({ type: USER_SERVER_SETTINGS_CLEAR_SELECTED });
};

export type UserServerSettingsActions =
  | { type: typeof USER_SERVER_SETTINGS_LIST_REQUEST }
  | { type: typeof USER_SERVER_SETTINGS_LIST_SUCCESS; payload: any }
  | { type: typeof USER_SERVER_SETTINGS_LIST_FAIL; payload: string }
  | { type: typeof USER_SERVER_SETTINGS_DETAILS_REQUEST }
  | { type: typeof USER_SERVER_SETTINGS_DETAILS_SUCCESS; payload: any }
  | { type: typeof USER_SERVER_SETTINGS_DETAILS_FAIL; payload: string }
  | { type: typeof USER_SERVER_SETTINGS_CLEAR_SELECTED }
  | { type: typeof USER_SERVER_SETTINGS_CREATE_REQUEST }
  | { type: typeof USER_SERVER_SETTINGS_CREATE_SUCCESS; payload: any }
  | { type: typeof USER_SERVER_SETTINGS_CREATE_FAIL; payload: string }
  | { type: typeof USER_SERVER_SETTINGS_UPDATE_REQUEST }
  | { type: typeof USER_SERVER_SETTINGS_UPDATE_SUCCESS; payload: any }
  | { type: typeof USER_SERVER_SETTINGS_UPDATE_FAIL; payload: string }
  | { type: typeof USER_SERVER_SETTINGS_DELETE_REQUEST }
  | { type: typeof USER_SERVER_SETTINGS_DELETE_SUCCESS; payload: any }
  | { type: typeof USER_SERVER_SETTINGS_DELETE_FAIL; payload: string }
  | { type: typeof USER_SERVER_SETTINGS_UPSERT_REQUEST }
  | { type: typeof USER_SERVER_SETTINGS_UPSERT_SUCCESS; payload: any }
  | { type: typeof USER_SERVER_SETTINGS_UPSERT_FAIL; payload: string };

// Notification Template Actions
export interface NotificationTemplateListParams {
  page_no?: number;
  per_page?: number;
  is_active?: boolean;
  message_type?: string;
  template_category?: string;
  search?: string;
  from_date?: string;
  to_date?: string;
}

export interface NotificationTemplate {
  id: number;
  template_category: string;
  subject: string;
  description: string;
  sms_description: string;
  message_type: string;
  email_template_id: string;
  sms_template_id: string;
  is_active: boolean;
  user_type_id: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateNotificationTemplatePayload {
  template_category: string;
  subject: string;
  description?: string;
  sms_description?: string;
  message_type: string;
  email_template_id?: string;
  sms_template_id?: string;
  is_active?: boolean;
  user_type_id?: number | null;
}

export interface UpdateNotificationTemplatePayload {
  template_category?: string;
  subject?: string;
  description?: string;
  sms_description?: string;
  message_type?: string;
  email_template_id?: string;
  sms_template_id?: string;
  is_active?: boolean;
  user_type_id?: number | null;
}

export const listNotificationTemplates = (params?: NotificationTemplateListParams) => async (dispatch: Dispatch) => {
  dispatch({ type: NOTIFICATION_TEMPLATE_LIST_REQUEST });
  try {
    const queryParams = new URLSearchParams();
    if (params?.page_no) queryParams.append("page_no", String(params.page_no));
    if (params?.per_page) queryParams.append("per_page", String(params.per_page));
    if (params?.is_active !== undefined) queryParams.append("is_active", String(params.is_active));
    if (params?.message_type) queryParams.append("message_type", params.message_type);
    if (params?.template_category) queryParams.append("template_category", params.template_category);
    if (params?.search) queryParams.append("search", params.search);
    if (params?.from_date) queryParams.append("from_date", params.from_date);
    if (params?.to_date) queryParams.append("to_date", params.to_date);

    const response: any = await apiCall(`/notification_template?${queryParams.toString()}`);
    dispatch({
      type: NOTIFICATION_TEMPLATE_LIST_SUCCESS,
      payload: response,
    });
  } catch (error: any) {
    dispatch({
      type: NOTIFICATION_TEMPLATE_LIST_FAIL,
      payload: error.message || 'Failed to fetch notification templates',
    });
  }
};

export const getNotificationTemplate = (id: number) => async (dispatch: Dispatch) => {
  dispatch({ type: NOTIFICATION_TEMPLATE_DETAILS_REQUEST });
  try {
    const response: any = await apiCall(`/notification_template/${id}`);
    dispatch({
      type: NOTIFICATION_TEMPLATE_DETAILS_SUCCESS,
      payload: response,
    });
    return response;
  } catch (error: any) {
    dispatch({
      type: NOTIFICATION_TEMPLATE_DETAILS_FAIL,
      payload: error.message || 'Failed to fetch notification template',
    });
    throw error;
  }
};

export const createNotificationTemplate = (data: CreateNotificationTemplatePayload) => async (dispatch: Dispatch) => {
  dispatch({ type: NOTIFICATION_TEMPLATE_CREATE_REQUEST });
  try {
    const response: any = await apiCall(`/notification_template/create`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
    dispatch({
      type: NOTIFICATION_TEMPLATE_CREATE_SUCCESS,
      payload: response,
    });
  } catch (error: any) {
    dispatch({
      type: NOTIFICATION_TEMPLATE_CREATE_FAIL,
      payload: error.message || 'Failed to create notification template',
    });
  }
};

export const updateNotificationTemplate = (id: number, data: UpdateNotificationTemplatePayload) => async (dispatch: Dispatch) => {
  dispatch({ type: NOTIFICATION_TEMPLATE_UPDATE_REQUEST });
  try {
    const response: any = await apiCall(`/notification_template/${id}/update`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
    dispatch({
      type: NOTIFICATION_TEMPLATE_UPDATE_SUCCESS,
      payload: response,
    });
  } catch (error: any) {
    dispatch({
      type: NOTIFICATION_TEMPLATE_UPDATE_FAIL,
      payload: error.message || 'Failed to update notification template',
    });
  }
};

export const deleteNotificationTemplate = (id: number) => async (dispatch: Dispatch) => {
  dispatch({ type: NOTIFICATION_TEMPLATE_DELETE_REQUEST });
  try {
    const response: any = await apiCall(`/notification_template/${id}/delete`, {
      method: 'DELETE',
    });
    dispatch({
      type: NOTIFICATION_TEMPLATE_DELETE_SUCCESS,
      payload: response,
    });
  } catch (error: any) {
    dispatch({
      type: NOTIFICATION_TEMPLATE_DELETE_FAIL,
      payload: error.message || 'Failed to delete notification template',
    });
  }
};

export const clearSelectedNotificationTemplate = () => (dispatch: Dispatch) => {
  dispatch({ type: NOTIFICATION_TEMPLATE_CLEAR_SELECTED });
};

export type NotificationTemplateActions =
  | { type: typeof NOTIFICATION_TEMPLATE_LIST_REQUEST }
  | { type: typeof NOTIFICATION_TEMPLATE_LIST_SUCCESS; payload: any }
  | { type: typeof NOTIFICATION_TEMPLATE_LIST_FAIL; payload: string }
  | { type: typeof NOTIFICATION_TEMPLATE_DETAILS_REQUEST }
  | { type: typeof NOTIFICATION_TEMPLATE_DETAILS_SUCCESS; payload: any }
  | { type: typeof NOTIFICATION_TEMPLATE_DETAILS_FAIL; payload: string }
  | { type: typeof NOTIFICATION_TEMPLATE_CLEAR_SELECTED }
  | { type: typeof NOTIFICATION_TEMPLATE_CREATE_REQUEST }
  | { type: typeof NOTIFICATION_TEMPLATE_CREATE_SUCCESS; payload: any }
  | { type: typeof NOTIFICATION_TEMPLATE_CREATE_FAIL; payload: string }
  | { type: typeof NOTIFICATION_TEMPLATE_UPDATE_REQUEST }
  | { type: typeof NOTIFICATION_TEMPLATE_UPDATE_SUCCESS; payload: any }
  | { type: typeof NOTIFICATION_TEMPLATE_UPDATE_FAIL; payload: string }
  | { type: typeof NOTIFICATION_TEMPLATE_DELETE_REQUEST }
  | { type: typeof NOTIFICATION_TEMPLATE_DELETE_SUCCESS; payload: any }
  | { type: typeof NOTIFICATION_TEMPLATE_DELETE_FAIL; payload: string };
export const PROCEDURE_ACCOUNTABILITY_PDF_REQUEST = "PROCEDURE_ACCOUNTABILITY_PDF_REQUEST";
export const PROCEDURE_ACCOUNTABILITY_PDF_SUCCESS = "PROCEDURE_ACCOUNTABILITY_PDF_SUCCESS";
export const PROCEDURE_ACCOUNTABILITY_PDF_FAIL = "PROCEDURE_ACCOUNTABILITY_PDF_FAIL";

export const generateProcedureAccountabilityPdf = (id: number | string, packageType?: string) => async (dispatch: Dispatch) => {
  try {
    dispatch({ type: PROCEDURE_ACCOUNTABILITY_PDF_REQUEST });
    let endpoint = `/api/v1/transcell/file_upload/procedure/${id}/product_accountability_report`;

    if (packageType) {
      const lower = packageType.toLowerCase();
      if (lower.includes("cd34")) {
        endpoint = `/api/v1/transcell/file_upload/procedure-collection/${id}/product_accountability_report/cd34`;
      } else if (lower.includes("depletion") || lower.includes("tcr")) {
        endpoint = `/api/v1/transcell/file_upload/procedure-collection/${id}/product_accountability_report/tcr`;
      }
    }

    const response = await fileUploadCall<{
      meta?: { status?: boolean; message?: string };
      data?: { link?: string; filename?: string };
    }>(endpoint, {
      method: "GET",
    });
    dispatch({ type: PROCEDURE_ACCOUNTABILITY_PDF_SUCCESS, payload: response });
    return response;
  } catch (error: any) {
    const message = error?.message || "Failed to generate accountability PDF";
    dispatch({ type: PROCEDURE_ACCOUNTABILITY_PDF_FAIL, payload: message });
    throw error;
  }
};
