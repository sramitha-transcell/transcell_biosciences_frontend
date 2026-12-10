import type { ApiResponse, PaginatedApiResponse } from "@/services/types";
import type { Hospital } from "@/services/types";
import { 
  initialHospitalState, 
  type HospitalState, 
  initialTransvidhanHospitalState,
  type TransvidhanHospitalState,
  initialSalesExecutiveState, 
  type SalesExecutiveState, 
  initialInventoryState,
  type InventoryState,
  initialAuthState, 
  type AuthState, 
  initialScellcareLeadState, 
  type ScellcareLeadState, 
  initialPayoutState, 
  type PayoutState, 
  initialRoleState, 
  type RoleState, 
  initialPregenState, 
  type PregenState, 
  initialTransvidanState, 
  type TransvidanState,
  initialMesenState,
  type MesenState, 
  initialUserState, 
  type UserState,
  initialDashboardState, 
  type DashboardState, 
  initialLeadDashboardState, 
  type LeadDashboardState, 
  initialPregenCountSummaryState,
  type PregenCountSummaryState,
  initialTransvidanCountSummaryState,
  type TransvidanCountSummaryState,
  initialNotificationState, 
  type NotificationState,
  initialUserServerSettingsState,
  type UserServerSettingsState,
  initialNotificationTemplateState,
  type NotificationTemplateState,
  initialTerritoryManagerState,
  type TerritoryManagerState,
  initialEnrollmentState,
  type EnrollmentState,
  initialProcedureState,
  type ProcedureState,
} from "@/redux/Reducer/initialReducerState";
import type { 
  HospitalActions, 
  TransvidhanHospitalActions,
  SalesExecutiveActions, 
  InventoryActions,
  AuthActions, 
  ScellcareLeadActions, 
  PayoutActions, 
  RoleActions,
  PregenActions, 
  TransvidanActions,
  MesenActions, 
  UserActions,
  DashboardActions, 
  LeadDashboardActions, 
  PregenCountSummaryActions,
  TransvidanCountSummaryActions,
  NotificationActions,
  UserServerSettingsActions,
  NotificationTemplateActions,
  TerritoryManagerActions
} from "@/redux/Action/action";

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
  USER_LIST_REQUEST,
  USER_LIST_SUCCESS,
  USER_LIST_FAIL,
  ROLE_LIST_REQUEST,
  ROLE_LIST_SUCCESS,
  ROLE_LIST_FAIL,
  ROLE_UPDATE_REQUEST,
  ROLE_UPDATE_SUCCESS,
  ROLE_UPDATE_FAIL,
  ROLE_STATUS_UPDATE_REQUEST,
  ROLE_STATUS_UPDATE_SUCCESS,
  ROLE_STATUS_UPDATE_FAIL,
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
  PAYOUT_LIST_REQUEST,
  PAYOUT_LIST_SUCCESS,
  PAYOUT_LIST_FAIL,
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
  SC_LEAD_UPSERT_REQUEST,
  SC_LEAD_UPSERT_SUCCESS,
  SC_LEAD_UPSERT_FAIL,
  SC_LEAD_DELETE_REQUEST,
  SC_LEAD_DELETE_SUCCESS,
  SC_LEAD_DELETE_FAIL,
  SC_LEAD_GENERATE_REPORT_REQUEST,
  SC_LEAD_GENERATE_REPORT_SUCCESS,
  SC_LEAD_GENERATE_REPORT_FAIL,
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
} from "@/redux/Action/actionType";

export function territoryManagerReducer(state: TerritoryManagerState = initialTerritoryManagerState, action: TerritoryManagerActions): TerritoryManagerState {
  switch (action.type) {
    case TERRITORY_MANAGER_LIST_REQUEST:
      return { ...state, loading: true, error: null };
    case TERRITORY_MANAGER_LIST_SUCCESS: {
      const payload = action.payload as any;
      const paginationSource = payload?.pagination || payload?.meta?.pagination;
      let normalizedPagination = null;
      if (paginationSource) {
        const pageNo = paginationSource.page_no ?? paginationSource.page ?? 1;
        const totalPages = paginationSource.total_pages ?? paginationSource.totalPages ?? 1;
        const perPage = paginationSource.per_page ?? paginationSource.limit ?? 10;
        const totalRows = paginationSource.total_rows ?? paginationSource.total ?? 0;
        normalizedPagination = {
          total: totalRows,
          page: pageNo,
          limit: perPage,
          totalPages,
          hasNextPage: pageNo < totalPages,
          hasPrevPage: pageNo > 1,
        };
      }
      return {
        ...state,
        loading: false,
        list: Array.isArray(payload?.data) ? payload.data : [],
        pagination: normalizedPagination,
      };
    }
    case TERRITORY_MANAGER_LIST_FAIL:
      return { ...state, loading: false, error: action.payload };
    case TERRITORY_MANAGER_DETAILS_REQUEST:
      return { ...state, loading: true, error: null, selected: null };
    case TERRITORY_MANAGER_DETAILS_SUCCESS: {
      const payload = action.payload as any;
      return { ...state, loading: false, selected: payload.data };
    }
    case TERRITORY_MANAGER_DETAILS_FAIL:
      return { ...state, loading: false, error: action.payload };
    case TERRITORY_MANAGER_CLEAR_SELECTED:
      return { ...state, selected: null };
    case TERRITORY_MANAGER_CREATE_REQUEST:
      return { ...state, error: null };
    case TERRITORY_MANAGER_CREATE_SUCCESS: {
      const payload = action.payload as any;
      return { ...state, list: [payload.data, ...state.list] };
    }
    case TERRITORY_MANAGER_CREATE_FAIL:
      return { ...state, error: action.payload };
    case TERRITORY_MANAGER_UPDATE_REQUEST:
      return { ...state, error: null };
    case TERRITORY_MANAGER_UPDATE_SUCCESS: {
      const updated = (action.payload as any).data;
      return { ...state, selected: updated, list: state.list.map((e) => (e.id === updated.id ? updated : e)) };
    }
    case TERRITORY_MANAGER_UPDATE_FAIL:
      return { ...state, error: action.payload };
    case TERRITORY_MANAGER_DELETE_REQUEST:
      return { ...state, error: null };
    case TERRITORY_MANAGER_DELETE_SUCCESS:
      return { ...state };
    case TERRITORY_MANAGER_DELETE_FAIL:
      return { ...state, error: action.payload };
    default:
      return state;
  }
}

export function hospitalReducer(state: HospitalState = initialHospitalState, action: HospitalActions): HospitalState {
  switch (action.type) {
    case HOSPITAL_LIST_REQUEST:
      return { ...state, loading: true, error: null };
    case HOSPITAL_LIST_SUCCESS: {
      const payload = action.payload as any;
      const paginationSource = payload?.pagination || payload?.meta?.pagination;
      let normalizedPagination = null;
      if (paginationSource) {
        const pageNo = paginationSource.page_no ?? paginationSource.page ?? 1;
        const totalPages = paginationSource.total_pages ?? paginationSource.totalPages ?? 1;
        const perPage = paginationSource.per_page ?? paginationSource.limit ?? 10;
        const totalRows = paginationSource.total_rows ?? paginationSource.total ?? 0;
        normalizedPagination = {
          total: totalRows,
          page: pageNo,
          limit: perPage,
          totalPages,
          hasNextPage: pageNo < totalPages,
          hasPrevPage: pageNo > 1,
        };
      }
      return {
        ...state,
        loading: false,
        list: Array.isArray(payload?.data) ? payload.data : [],
        pagination: normalizedPagination,
      };
    }
    case HOSPITAL_LIST_FAIL:
      return { ...state, loading: false, error: action.payload };
    case HOSPITAL_DETAILS_REQUEST:
      return { ...state, loading: true, error: null, selected: null };
    case HOSPITAL_DETAILS_SUCCESS: {
      const payload = action.payload as any;
      return { ...state, loading: false, selected: payload.data };
    }
    case HOSPITAL_DETAILS_FAIL:
      return { ...state, loading: false, error: action.payload };
    case HOSPITAL_CLEAR_SELECTED:
      return { ...state, selected: null };
    case HOSPITAL_CREATE_REQUEST:
      return { ...state, error: null };
    case HOSPITAL_CREATE_SUCCESS: {
      const payload = action.payload as any;
      return { ...state, list: [payload.data, ...state.list] };
    }
    case HOSPITAL_CREATE_FAIL:
      return { ...state, error: action.payload };
    case HOSPITAL_UPDATE_REQUEST:
      return { ...state, error: null };
    case HOSPITAL_UPDATE_SUCCESS: {
      const updated = (action.payload as any).data;
      return { ...state, selected: updated, list: state.list.map((e) => (e.id === updated.id ? updated : e)) };
    }
    case HOSPITAL_UPDATE_FAIL:
      return { ...state, error: action.payload };
    case HOSPITAL_DELETE_REQUEST:
      return { ...state, error: null };
    case HOSPITAL_DELETE_SUCCESS:
      return { ...state };
    case HOSPITAL_DELETE_FAIL:
      return { ...state, error: action.payload };
    default:
      return state;
  }
}

export function transvidhanHospitalReducer(state: TransvidhanHospitalState = initialTransvidhanHospitalState, action: TransvidhanHospitalActions): TransvidhanHospitalState {
  switch (action.type) {
    case TRANSVIDHAN_HOSPITAL_LIST_REQUEST:
      return { ...state, loading: true, error: null };
    case TRANSVIDHAN_HOSPITAL_LIST_SUCCESS: {
      const payload = action.payload as any;
      const paginationSource = payload?.pagination || payload?.meta?.pagination;
      let normalizedPagination = null;
      if (paginationSource) {
        const pageNo = paginationSource.page_no ?? paginationSource.page ?? 1;
        const totalPages = paginationSource.total_pages ?? paginationSource.totalPages ?? 1;
        const perPage = paginationSource.per_page ?? paginationSource.limit ?? 10;
        const totalRows = paginationSource.total_rows ?? paginationSource.total ?? 0;
        normalizedPagination = {
          total: totalRows,
          page: pageNo,
          limit: perPage,
          totalPages,
          hasNextPage: pageNo < totalPages,
          hasPrevPage: pageNo > 1,
        };
      }
      return {
        ...state,
        loading: false,
        list: Array.isArray(payload?.data?.docs) ? payload.data.docs : (Array.isArray(payload?.data) ? payload.data : []),
        pagination: normalizedPagination,
      };
    }
    case TRANSVIDHAN_HOSPITAL_LIST_FAIL:
      return { ...state, loading: false, error: action.payload };
    case TRANSVIDHAN_HOSPITAL_DETAILS_REQUEST:
      return { ...state, loading: true, error: null, selected: null };
    case TRANSVIDHAN_HOSPITAL_DETAILS_SUCCESS: {
      const payload = action.payload as any;
      return { ...state, loading: false, selected: payload.data };
    }
    case TRANSVIDHAN_HOSPITAL_DETAILS_FAIL:
      return { ...state, loading: false, error: action.payload };
    case TRANSVIDHAN_HOSPITAL_CLEAR_SELECTED:
      return { ...state, selected: null };
    case TRANSVIDHAN_HOSPITAL_CREATE_REQUEST:
      return { ...state, error: null };
    case TRANSVIDHAN_HOSPITAL_CREATE_SUCCESS: {
      const payload = action.payload as any;
      return { ...state, list: [payload.data, ...state.list] };
    }
    case TRANSVIDHAN_HOSPITAL_CREATE_FAIL:
      return { ...state, error: action.payload };
    case TRANSVIDHAN_HOSPITAL_UPDATE_REQUEST:
      return { ...state, error: null };
    case TRANSVIDHAN_HOSPITAL_UPDATE_SUCCESS: {
      const updated = (action.payload as any).data;
      return { ...state, selected: updated, list: state.list.map((e) => (e._id === updated._id ? updated : e)) };
    }
    case TRANSVIDHAN_HOSPITAL_UPDATE_FAIL:
      return { ...state, error: action.payload };
    case TRANSVIDHAN_HOSPITAL_DELETE_REQUEST:
      return { ...state, error: null };
    case TRANSVIDHAN_HOSPITAL_DELETE_SUCCESS:
      return { ...state };
    case TRANSVIDHAN_HOSPITAL_DELETE_FAIL:
      return { ...state, error: action.payload };
    default:
      return state;
  }
}

export function salesExecutiveReducer(state: SalesExecutiveState = initialSalesExecutiveState, action: SalesExecutiveActions): SalesExecutiveState {
  switch (action.type) {
    case SALES_EXECUTIVE_LIST_REQUEST:
      return { ...state, loading: true, error: null };
    case SALES_EXECUTIVE_LIST_SUCCESS: {
      const payload = action.payload as any;
      const paginationSource = payload?.pagination || payload?.meta?.pagination;
      let normalizedPagination = null;
      if (paginationSource) {
        const pageNo = paginationSource.page_no ?? paginationSource.page ?? 1;
        const totalPages = paginationSource.total_pages ?? paginationSource.totalPages ?? 1;
        const perPage = paginationSource.per_page ?? paginationSource.limit ?? 10;
        const totalRows = paginationSource.total_rows ?? paginationSource.total ?? 0;
        normalizedPagination = {
          total: totalRows,
          page: pageNo,
          limit: perPage,
          totalPages,
          hasNextPage: pageNo < totalPages,
          hasPrevPage: pageNo > 1,
        };
      }
      return {
        ...state,
        loading: false,
        list: Array.isArray(payload?.data) ? payload.data : [],
        pagination: normalizedPagination,
      };
    }
    case SALES_EXECUTIVE_LIST_FAIL:
      return { ...state, loading: false, error: action.payload };
    case SALES_EXECUTIVE_DETAILS_REQUEST:
      return { ...state, loading: true, error: null, selected: null };
    case SALES_EXECUTIVE_DETAILS_SUCCESS: {
      const payload = action.payload as any;
      return { ...state, loading: false, selected: payload.data };
    }
    case SALES_EXECUTIVE_DETAILS_FAIL:
      return { ...state, loading: false, error: action.payload };
    case SALES_EXECUTIVE_CLEAR_SELECTED:
      return { ...state, selected: null };
    case SALES_EXECUTIVE_CREATE_REQUEST:
      return { ...state, error: null };
    case SALES_EXECUTIVE_CREATE_SUCCESS: {
      const payload = action.payload as any;
      return { ...state, list: [payload.data, ...state.list] };
    }
    case SALES_EXECUTIVE_CREATE_FAIL:
      return { ...state, error: action.payload };
    case SALES_EXECUTIVE_UPDATE_REQUEST:
      return { ...state, error: null };
    case SALES_EXECUTIVE_UPDATE_SUCCESS: {
      const updated = (action.payload as any).data;
      return { ...state, selected: updated, list: state.list.map((e) => (e.id === updated.id ? updated : e)) };
    }
    case SALES_EXECUTIVE_UPDATE_FAIL:
      return { ...state, error: action.payload };
    case SALES_EXECUTIVE_DELETE_REQUEST:
      return { ...state, error: null };
    case SALES_EXECUTIVE_DELETE_SUCCESS:
      return { ...state };
    case SALES_EXECUTIVE_DELETE_FAIL:
      return { ...state, error: action.payload };
    case SALES_EXECUTIVE_PROFILE_REQUEST:
      return { ...state, profileLoading: true, error: null };
    case SALES_EXECUTIVE_PROFILE_SUCCESS: {
      const payload = action.payload as any;
      return { 
        ...state, 
        profileLoading: false, 
        isSalesExecutive: payload?.data?.is_sales_executive ?? false 
      };
    }
    case SALES_EXECUTIVE_PROFILE_FAIL:
      return { ...state, profileLoading: false, error: action.payload, isSalesExecutive: false };
    default:
      return state;
  }
}

export function authReducer(state: AuthState = initialAuthState, action: AuthActions): AuthState {
  switch (action.type) {
    case AUTH_LOGIN_REQUEST:
      return { ...state, loading: true, error: null };
    case AUTH_LOGIN_SUCCESS: {
      const { token, user } = action.payload as any;
      return { ...state, loading: false, token, user, isAuthenticated: true };
    }
    case AUTH_LOGIN_FAIL:
      return { ...state, loading: false, error: action.payload, isAuthenticated: false };
    case AUTH_LOGOUT:
      return { ...initialAuthState };
    case AUTH_SEND_OTP_REQUEST:
      return { ...state, loading: true, error: null };
    case AUTH_SEND_OTP_SUCCESS:
      return { ...state, loading: false, error: null };
    case AUTH_SEND_OTP_FAIL:
      return { ...state, loading: false, error: action.payload };
    case AUTH_VERIFY_OTP_REQUEST:
      return { ...state, loading: true, error: null };
    case AUTH_VERIFY_OTP_SUCCESS: {
      const { token, user } = action.payload as any;
      return { ...state, loading: false, token, user, isAuthenticated: true };
    }
    case AUTH_VERIFY_OTP_FAIL:
      return { ...state, loading: false, error: action.payload, isAuthenticated: false };
    case USER_PROFILE_REQUEST:
      return { ...state, loading: true, error: null };
    case USER_PROFILE_SUCCESS: {
      const payload = action.payload as any;
      return { ...state, loading: false, user: payload.data };
    }
    case USER_PROFILE_FAIL:
      return { ...state, loading: false, error: action.payload };
    case USER_PROFILE_UPDATE_REQUEST:
      return { ...state, error: null };
    case USER_PROFILE_UPDATE_SUCCESS: {
      const payload = action.payload as any;
      return { ...state, user: payload.data };
    }
    case USER_PROFILE_UPDATE_FAIL:
      return { ...state, error: action.payload };
    default:
      return state;
  }
}

export function scellcareLeadReducer(state: ScellcareLeadState = initialScellcareLeadState, action: ScellcareLeadActions): ScellcareLeadState {
  switch (action.type) {
    case SC_LEAD_LIST_REQUEST:
      return { ...state, loading: true, error: null };
    case SC_LEAD_LIST_SUCCESS: {
      const payload = action.payload as any;
      const paginationSource = payload?.pagination || payload?.meta?.pagination;
      let normalizedPagination = null;
      if (paginationSource) {
        const pageNo = paginationSource.page_no ?? paginationSource.page ?? 1;
        const totalPages = paginationSource.total_pages ?? paginationSource.totalPages ?? 1;
        const perPage = paginationSource.per_page ?? paginationSource.limit ?? 10;
        const totalRows = paginationSource.total_rows ?? paginationSource.total ?? 0;
        normalizedPagination = {
          total: totalRows,
          page: pageNo,
          limit: perPage,
          totalPages,
          hasNextPage: pageNo < totalPages,
          hasPrevPage: pageNo > 1,
        };
      }
      return { ...state, loading: false, list: payload.data, pagination: normalizedPagination };
    }
    case SC_LEAD_LIST_FAIL:
      return { ...state, loading: false, error: action.payload };
    case SC_LEAD_GENERATE_REPORT_REQUEST:
      return { ...state, reportGenerating: true, error: null, reportInfo: null };
    case SC_LEAD_GENERATE_REPORT_SUCCESS: {
      const payload = action.payload as any;
      return {
        ...state,
        reportGenerating: false,
        reportInfo: payload?.data ? { link: payload.data.link, filename: payload.data.filename } : null,
      };
    }
    case SC_LEAD_GENERATE_REPORT_FAIL:
      return { ...state, reportGenerating: false, error: action.payload };
    case SC_LEAD_DETAILS_REQUEST:
      return { ...state, loading: true, error: null, selected: null };
    case SC_LEAD_DETAILS_SUCCESS: {
      const payload = action.payload as any;
      return { ...state, loading: false, selected: payload.data };
    }
    case SC_LEAD_DETAILS_FAIL:
      return { ...state, loading: false, error: action.payload };
    case SC_LEAD_CLEAR_SELECTED:
      return { ...state, selected: null };
    case SC_LEAD_CREATE_REQUEST:
      return { ...state, error: null };
    case SC_LEAD_CREATE_SUCCESS: {
      const payload = action.payload as any;
      return { ...state, list: [payload.data, ...state.list] };
    }
    case SC_LEAD_CREATE_FAIL:
      return { ...state, error: action.payload };
    case SC_LEAD_UPDATE_REQUEST:
      return { ...state, error: null };
    case SC_LEAD_UPDATE_SUCCESS: {
      const updated = (action.payload as any).data;
      return { ...state, selected: updated, list: state.list.map((l) => (l.id === updated.id ? updated : l)) };
    }
    case SC_LEAD_UPDATE_FAIL:
      return { ...state, error: action.payload };
    case SC_LEAD_UPSERT_REQUEST:
      return { ...state, error: null };
    case SC_LEAD_UPSERT_SUCCESS: {
      const up = (action.payload as any).data;
      const exists = state.list.some((l) => l.id === up.id);
      return {
        ...state,
        selected: up,
        list: exists ? state.list.map((l) => (l.id === up.id ? up : l)) : [up, ...state.list],
      };
    }
    case SC_LEAD_UPSERT_FAIL:
      return { ...state, error: action.payload };
    case SC_LEAD_DELETE_REQUEST:
      return { ...state, error: null };
    case SC_LEAD_DELETE_SUCCESS:
      return { ...state };
    case SC_LEAD_DELETE_FAIL:
      return { ...state, error: action.payload };
    default:
      return state;
  }
}

export function payoutReducer(state: PayoutState = initialPayoutState, action: PayoutActions): PayoutState {
  switch (action.type) {
    case PAYOUT_LIST_REQUEST:
      return { ...state, loading: true, error: null };
    case PAYOUT_LIST_SUCCESS: {
      const payload = action.payload as any;
      const looksLikePayout = (value: any) => {
        if (!value || typeof value !== "object") return false;
        return (
          "payment_transaction_id" in value ||
          "client_unique_id" in value ||
          "payment_status" in value ||
          "amount" in value
        );
      };

      const extractChildPayouts = (item: any) => {
        if (!item || typeof item !== "object") return [] as any[];
        const directCandidates = [
          item.children,
          item.records,
          item.payouts,
          item.items,
          item.transactions,
          item.details,
          item.list,
          item.resp,
          item.data,
          item.scellcare_records,
          item.scellcare_payouts,
        ];
        for (const candidate of directCandidates) {
          if (Array.isArray(candidate) && candidate.some(looksLikePayout)) return candidate;
        }

        // Fallback: scan for any array-of-objects that resembles a payout list.
        for (const value of Object.values(item)) {
          if (Array.isArray(value) && value.length > 0 && value.some(looksLikePayout)) {
            return value as any[];
          }
        }
        return [] as any[];
      };

      const normalizeScellcareGroup = (item: any) => {
        const category = String(item?.category ?? "").toLowerCase();
        if (category !== "scellcare") return item;

        const children = extractChildPayouts(item);
        if (!children.length) return item;

        const first = children[0] ?? {};
        const sumAmount = children.reduce((acc: number, c: any) => acc + (typeof c?.amount === "number" ? c.amount : 0), 0);

        return {
          ...item,
          children,
          // Fill missing summary fields for stable UI
          payment_transaction_id: item?.payment_transaction_id ?? first?.payment_transaction_id,
          client_unique_id: item?.client_unique_id ?? first?.client_unique_id,
          payment_status: item?.payment_status ?? first?.payment_status,
          created_by_name: item?.created_by_name ?? first?.created_by_name,
          createdAt: item?.createdAt ?? first?.createdAt,
          amount: typeof item?.amount === "number" ? item.amount : sumAmount || item.amount,
        };
      };

      const paginationSource = payload?.pagination || payload?.meta?.pagination;
      const pageNo = paginationSource?.page_no ?? paginationSource?.page ?? 1;
      const totalPages = paginationSource?.total_pages ?? paginationSource?.totalPages ?? 1;
      const perPage = paginationSource?.per_page ?? paginationSource?.limit ?? payload?.data?.length ?? 0;
      const totalRows = paginationSource?.total_rows ?? paginationSource?.total ?? payload?.data?.length ?? 0;
      const normalizedPagination = paginationSource
        ? {
            total: totalRows,
            page: pageNo,
            limit: perPage,
            totalPages,
            hasNextPage: pageNo < totalPages,
            hasPrevPage: pageNo > 1,
          }
        : null;

      const rawList = Array.isArray(payload?.data) ? payload.data : [];
      const normalizedList = rawList.map((item: any) => normalizeScellcareGroup(item));

      return {
        ...state,
        loading: false,
        list: normalizedList,
        pagination: normalizedPagination,
      };
    }
    case PAYOUT_LIST_FAIL:
      return { ...state, loading: false, list: [], pagination: null, error: action.payload };
    default:
      return state;
  }
}

export function pregenReducer(state: PregenState = initialPregenState, action: PregenActions): PregenState {
  switch (action.type) {
    case PREGEN_LIST_REQUEST:
      return { ...state, listLoading: true, error: null };
    case PREGEN_LIST_SUCCESS: {
      const payload = action.payload as any;
      const paginationSource = payload?.pagination || payload?.meta?.pagination;
      const summarySource = payload?.summary || payload?.meta?.summary;
      let normalizedPagination = null;
      if (paginationSource) {
        const pageNo = paginationSource.page_no ?? paginationSource.page ?? 1;
        const totalPages = paginationSource.total_pages ?? paginationSource.totalPages ?? 1;
        const perPage = paginationSource.per_page ?? paginationSource.limit ?? 10;
        const totalRows = paginationSource.total_rows ?? paginationSource.total ?? payload?.data?.length ?? 0;
        normalizedPagination = {
          total: totalRows,
          page: pageNo,
          limit: perPage,
          totalPages,
          hasNextPage: pageNo < totalPages,
          hasPrevPage: pageNo > 1,
        };
      }
      return { 
        ...state, 
        listLoading: false, 
        list: payload?.data ?? [], 
        pagination: normalizedPagination,
        summary: summarySource || {
          total: 0,
          paymentPending: 0,
          reportGenerated: 0,
          completed: 0
        }
      };
    }
    case PREGEN_LIST_FAIL:
      return { ...state, listLoading: false, error: action.payload };
    case PREGEN_DETAILS_REQUEST:
      return { ...state, detailsLoading: true, error: null };
    case PREGEN_DETAILS_SUCCESS: {
      const payload = action.payload as any;
      const client = payload?.data ?? null;
      return { ...state, detailsLoading: false, selected: client, selectedId: client?.id ?? null };
    }
    case PREGEN_DETAILS_FAIL:
      return { ...state, detailsLoading: false, error: action.payload };
    case PREGEN_CLEAR_SELECTED:
      return { ...state, selected: null, selectedId: null };
    case PREGEN_CREATE_REQUEST:
    case PREGEN_UPDATE_REQUEST:
      return { ...state, error: null };
    case PREGEN_CREATE_SUCCESS:
    case PREGEN_UPDATE_SUCCESS: {
      const payload = action.payload as any;
      const client = payload?.data;
      if (!client) return state;
      const exists = state.list.some((item) => item.id === client.id);
      const updatedList = exists
        ? state.list.map((item) => (item.id === client.id ? client : item))
        : [client, ...state.list];
      return { ...state, selected: client, selectedId: client.id, list: updatedList };
    }
    case PREGEN_CREATE_FAIL:
    case PREGEN_UPDATE_FAIL:
      return { ...state, error: action.payload };
    case PREGEN_PAYMENT_TYPES_REQUEST:
      return { ...state, paymentTypesLoading: true, paymentTypesError: null };
    case PREGEN_PAYMENT_TYPES_SUCCESS: {
      const payload = action.payload as any;
      return {
        ...state,
        paymentTypesLoading: false,
        paymentTypes: Array.isArray(payload?.data) ? payload.data : [],
      };
    }
    case PREGEN_PAYMENT_TYPES_FAIL:
      return { ...state, paymentTypesLoading: false, paymentTypesError: action.payload };
    default:
      return state;
  }
}

export function transvidanReducer(state: TransvidanState = initialTransvidanState, action: TransvidanActions): TransvidanState {
  switch (action.type) {
    case TRANSVIDAN_LIST_REQUEST:
      return { ...state, listLoading: true, error: null };
    case TRANSVIDAN_LIST_SUCCESS: {
      const payload = action.payload as any;
      const paginationSource = payload?.pagination || payload?.meta?.pagination;
      let normalizedPagination = null;
      if (paginationSource) {
        const pageNo = paginationSource.page_no ?? paginationSource.page ?? 1;
        const totalPages = paginationSource.total_pages ?? paginationSource.totalPages ?? 1;
        const perPage = paginationSource.per_page ?? paginationSource.limit ?? 10;
        const totalRows = paginationSource.total_rows ?? paginationSource.total ?? payload?.data?.length ?? 0;
        normalizedPagination = {
          total: totalRows,
          page: pageNo,
          limit: perPage,
          totalPages,
          hasNextPage: pageNo < totalPages,
          hasPrevPage: pageNo > 1,
        };
      }
      return { ...state, listLoading: false, list: payload?.data ?? [], pagination: normalizedPagination };
    }
    case TRANSVIDAN_LIST_FAIL:
      return { ...state, listLoading: false, error: action.payload };
    case TRANSVIDAN_DETAILS_REQUEST:
      return { ...state, detailsLoading: true, error: null };
    case TRANSVIDAN_DETAILS_SUCCESS: {
      const payload = action.payload as any;
      return { ...state, detailsLoading: false, selected: payload?.data ?? null, selectedId: payload?.data?.id ?? null };
    }
    case TRANSVIDAN_DETAILS_FAIL:
      return { ...state, detailsLoading: false, error: action.payload };
    case TRANSVIDAN_CLEAR_SELECTED:
      return { ...state, selected: null, selectedId: null };
    case TRANSVIDAN_CREATE_REQUEST:
    case TRANSVIDAN_UPDATE_REQUEST:
      return { ...state, error: null };
    case TRANSVIDAN_CREATE_SUCCESS:
    case TRANSVIDAN_UPDATE_SUCCESS: {
      const payload = action.payload as any;
      const item = payload?.data;
      if (!item) return state;
      const exists = state.list.some((r) => r.id === item.id);
      return {
        ...state,
        selected: item,
        selectedId: item.id,
        list: exists ? state.list.map((r) => (r.id === item.id ? item : r)) : [item, ...state.list],
      };
    }
    case TRANSVIDAN_CREATE_FAIL:
    case TRANSVIDAN_UPDATE_FAIL:
      return { ...state, error: action.payload };
    case TRANSVIDAN_DELETE_REQUEST:
      return { ...state, error: null };
    case TRANSVIDAN_DELETE_SUCCESS:
      return { ...state };
    case TRANSVIDAN_DELETE_FAIL:
      return { ...state, error: action.payload };
    default:
      return state;
  }
}

export function enrollmentReducer(state: EnrollmentState = initialEnrollmentState, action: any): EnrollmentState {
  switch (action.type) {
    case ENROLLMENT_LIST_REQUEST:
      return { ...state, listLoading: true, error: null };
    case ENROLLMENT_LIST_SUCCESS: {
      const payload = action.payload as any;
      const paginationSource = payload?.pagination || payload?.meta?.pagination;
      let normalizedPagination = null;
      if (paginationSource) {
        const pageNo = paginationSource.page_no ?? paginationSource.page ?? 1;
        const totalPages = paginationSource.total_pages ?? paginationSource.totalPages ?? 1;
        const perPage = paginationSource.per_page ?? paginationSource.limit ?? 10;
        const totalRows = paginationSource.total_rows ?? paginationSource.total ?? payload?.data?.length ?? 0;
        normalizedPagination = {
          total: totalRows,
          page: pageNo,
          limit: perPage,
          totalPages,
          hasNextPage: pageNo < totalPages,
          hasPrevPage: pageNo > 1,
        };
      }
      return { ...state, listLoading: false, list: payload?.data ?? [], pagination: normalizedPagination };
    }
    case ENROLLMENT_LIST_FAIL:
      return { ...state, listLoading: false, error: action.payload };
    case ENROLLMENT_DETAILS_REQUEST:
      return { ...state, detailsLoading: true, error: null };
    case ENROLLMENT_DETAILS_SUCCESS: {
      const payload = action.payload as any;
      return { ...state, detailsLoading: false, selected: payload?.data ?? null, selectedId: payload?.data?.id ?? null };
    }
    case ENROLLMENT_DETAILS_FAIL:
      return { ...state, detailsLoading: false, error: action.payload };
    case ENROLLMENT_CLEAR_SELECTED:
      return { ...state, selected: null, selectedId: null };
    case ENROLLMENT_CREATE_REQUEST:
    case ENROLLMENT_UPDATE_REQUEST:
      return { ...state, error: null };
    case ENROLLMENT_CREATE_SUCCESS:
    case ENROLLMENT_UPDATE_SUCCESS: {
      const payload = action.payload as any;
      const item = payload?.data;
      if (!item) return state;
      const exists = state.list.some((r) => r.id === item.id);
      return {
        ...state,
        selected: item,
        selectedId: item.id,
        list: exists ? state.list.map((r) => (r.id === item.id ? item : r)) : [item, ...state.list],
      };
    }
    case ENROLLMENT_CREATE_FAIL:
    case ENROLLMENT_UPDATE_FAIL:
      return { ...state, error: action.payload };
    default:
      return state;
  }
}

export function procedureReducer(state: ProcedureState = initialProcedureState, action: any): ProcedureState {
  switch (action.type) {
    case PROCEDURE_LIST_REQUEST:
      return { ...state, listLoading: true, error: null };
    case PROCEDURE_LIST_SUCCESS: {
      const payload = action.payload as any;
      const paginationSource = payload?.pagination || payload?.meta?.pagination;
      let normalizedPagination = null;
      if (paginationSource) {
        const pageNo = paginationSource.page_no ?? paginationSource.page ?? 1;
        const totalPages = paginationSource.total_pages ?? paginationSource.totalPages ?? 1;
        const perPage = paginationSource.per_page ?? paginationSource.limit ?? 10;
        const totalRows = paginationSource.total_rows ?? paginationSource.total ?? payload?.data?.length ?? 0;
        normalizedPagination = {
          total: totalRows,
          page: pageNo,
          limit: perPage,
          totalPages,
          hasNextPage: pageNo < totalPages,
          hasPrevPage: pageNo > 1,
        };
      }
      return { ...state, listLoading: false, list: payload?.data ?? [], pagination: normalizedPagination };
    }
    case PROCEDURE_LIST_FAIL:
      return { ...state, listLoading: false, error: action.payload };
    case PROCEDURE_DETAILS_REQUEST:
      return { ...state, detailsLoading: true, error: null };
    case PROCEDURE_DETAILS_SUCCESS: {
      const payload = action.payload as any;
      return { ...state, detailsLoading: false, selected: payload?.data ?? null, selectedId: payload?.data?.id ?? null };
    }
    case PROCEDURE_DETAILS_FAIL:
      return { ...state, detailsLoading: false, error: action.payload };
    case PROCEDURE_CLEAR_SELECTED:
      return { ...state, selected: null, selectedId: null };
    case PROCEDURE_CREATE_REQUEST:
    case PROCEDURE_UPDATE_REQUEST:
      return { ...state, error: null };
    case PROCEDURE_CREATE_SUCCESS:
    case PROCEDURE_UPDATE_SUCCESS: {
      const payload = action.payload as any;
      const item = payload?.data;
      if (!item) return state;
      const exists = state.list.some((r) => r.id === item.id);
      return {
        ...state,
        selected: item,
        selectedId: item.id,
        list: exists ? state.list.map((r) => (r.id === item.id ? item : r)) : [item, ...state.list],
      };
    }
    case PROCEDURE_CREATE_FAIL:
    case PROCEDURE_UPDATE_FAIL:
      return { ...state, error: action.payload };
    default:
      return state;
  }
}


export function mesenReducer(state: MesenState = initialMesenState, action: MesenActions): MesenState {
  switch (action.type) {
    case MESEN_LIST_REQUEST:
      return { ...state, listLoading: true, error: null };
    case MESEN_LIST_SUCCESS: {
      const payload = action.payload as any;
      const paginationSource = payload?.pagination || payload?.meta?.pagination;
      let normalizedPagination = null;
      if (paginationSource) {
        const pageNo = paginationSource.page_no ?? paginationSource.page ?? 1;
        const totalPages = paginationSource.total_pages ?? paginationSource.totalPages ?? 1;
        const perPage = paginationSource.per_page ?? paginationSource.limit ?? 10;
        const totalRows = paginationSource.total_rows ?? paginationSource.total ?? payload?.data?.length ?? 0;
        normalizedPagination = {
          total: totalRows,
          page: pageNo,
          limit: perPage,
          totalPages,
          hasNextPage: pageNo < totalPages,
          hasPrevPage: pageNo > 1,
        };
      }
      return { ...state, listLoading: false, list: payload?.data ?? [], pagination: normalizedPagination };
    }
    case MESEN_LIST_FAIL:
      return { ...state, listLoading: false, error: action.payload };
    case MESEN_DETAILS_REQUEST:
      return { ...state, detailsLoading: true, error: null };
    case MESEN_DETAILS_SUCCESS: {
      const payload = action.payload as any;
      const item = payload?.data ?? null;
      return { ...state, detailsLoading: false, selected: item };
    }
    case MESEN_DETAILS_FAIL:
      return { ...state, detailsLoading: false, error: action.payload };
    case MESEN_CLEAR_SELECTED:
      return { ...state, selected: null };
    case MESEN_CREATE_REQUEST:
    case MESEN_UPDATE_REQUEST:
      return { ...state, error: null };
    case MESEN_CREATE_SUCCESS:
    case MESEN_UPDATE_SUCCESS: {
      const payload = action.payload as any;
      const item = payload?.data;
      if (!item) return state;
      const exists = state.list.some((i) => (i.id ?? (i as any)._id) === (item.id ?? (item as any)._id));
      const updatedList = exists
        ? state.list.map((i) => ((i.id ?? (i as any)._id) === (item.id ?? (item as any)._id) ? item : i))
        : [item, ...state.list];
      return { ...state, selected: item, list: updatedList };
    }
    case MESEN_CREATE_FAIL:
    case MESEN_UPDATE_FAIL:
      return { ...state, error: action.payload };
    default:
      return state;
  }
}

export function roleReducer(state: RoleState = initialRoleState, action: RoleActions): RoleState {
  switch (action.type) {
    case ROLE_LIST_REQUEST:
      return { ...state, loading: true, error: null };
    case ROLE_LIST_SUCCESS: {
      const payload = action.payload as any;
      const paginationSource = payload?.pagination || payload?.meta?.pagination;
      let normalizedPagination = null;
      if (paginationSource) {
        const pageNo = paginationSource.page_no ?? paginationSource.page ?? 1;
        const totalPages = paginationSource.total_pages ?? paginationSource.totalPages ?? 1;
        const perPage = paginationSource.per_page ?? paginationSource.limit ?? 10;
        const totalRows = paginationSource.total_rows ?? paginationSource.total ?? 0;
        normalizedPagination = {
          total: totalRows,
          page: pageNo,
          limit: perPage,
          totalPages,
          hasNextPage: pageNo < totalPages,
          hasPrevPage: pageNo > 1,
        };
      }
      return {
        ...state,
        loading: false,
        list: Array.isArray(payload?.data) ? payload.data : [],
        pagination: normalizedPagination,
      };
    }
    case ROLE_LIST_FAIL:
      return { ...state, loading: false, error: action.payload };
    case ROLE_STATUS_UPDATE_REQUEST:
      return { ...state, error: null };
    case ROLE_STATUS_UPDATE_SUCCESS:
      return state;
    case ROLE_STATUS_UPDATE_FAIL:
      return { ...state, error: action.payload };
    default:
      return state;
  }
}

export function userReducer(state: UserState = initialUserState, action: UserActions): UserState {
  switch (action.type) {
    case USER_LIST_REQUEST:
      return { ...state, loading: true, error: null };
    case USER_LIST_SUCCESS: {
      const payload = action.payload as any;
      const paginationSource = payload?.pagination || payload?.meta?.pagination;
      let normalizedPagination = null;
      if (paginationSource) {
        const pageNo = paginationSource.page_no ?? paginationSource.page ?? 1;
        const totalPages = paginationSource.total_pages ?? paginationSource.totalPages ?? 1;
        const perPage = paginationSource.per_page ?? paginationSource.limit ?? 10;
        const totalRows = paginationSource.total_rows ?? paginationSource.total ?? 0;
        normalizedPagination = {
          total: totalRows,
          page: pageNo,
          limit: perPage,
          totalPages,
          hasNextPage: pageNo < totalPages,
          hasPrevPage: pageNo > 1,
        };
      }
      return {
        ...state,
        loading: false,
        list: Array.isArray(payload?.data) ? payload.data : [],
        pagination: normalizedPagination,
      };
    }
    case USER_LIST_FAIL:
      return { ...state, loading: false, error: action.payload };
    default:
      return state;
  }
}

export function dashboardReducer(state: DashboardState = initialDashboardState, action: DashboardActions): DashboardState {
  switch (action.type) {
    case DASHBOARD_DATA_REQUEST:
      return { ...state, loading: true, error: null };
    case DASHBOARD_DATA_SUCCESS: {
      const payload = action.payload as any;
      return {
        ...state,
        loading: false,
        data: payload?.data || null,
      };
    }
    case DASHBOARD_DATA_FAIL:
      return { ...state, loading: false, error: action.payload };
    default:
      return state;
  }
}

export function leadDashboardReducer(state: LeadDashboardState = initialLeadDashboardState, action: LeadDashboardActions): LeadDashboardState {
  switch (action.type) {
    case LEAD_DASHBOARD_DATA_REQUEST:
      return { ...state, loading: true, error: null };
    case LEAD_DASHBOARD_DATA_SUCCESS: {
      const payload = action.payload as any;
      return {
        ...state,
        loading: false,
        data: payload?.data || null,
      };
    }
    case LEAD_DASHBOARD_DATA_FAIL:
      return { ...state, loading: false, error: action.payload };
    default:
      return state;
  }
}

export function pregenCountSummaryReducer(
  state: PregenCountSummaryState = initialPregenCountSummaryState,
  action: PregenCountSummaryActions,
): PregenCountSummaryState {
  switch (action.type) {
    case PREGEN_COUNT_SUMMARY_REQUEST:
      return { ...state, loading: true, error: null };
    case PREGEN_COUNT_SUMMARY_SUCCESS: {
      const payload = action.payload as any;
      return {
        ...state,
        loading: false,
        data: payload?.data || null,
      };
    }
    case PREGEN_COUNT_SUMMARY_FAIL:
      return { ...state, loading: false, error: action.payload };
    default:
      return state;
  }
}

export function transvidanCountSummaryReducer(
  state: TransvidanCountSummaryState = initialTransvidanCountSummaryState,
  action: TransvidanCountSummaryActions,
): TransvidanCountSummaryState {
  switch (action.type) {
    case TRANSVIDAN_COUNT_SUMMARY_REQUEST:
      return { ...state, loading: true, error: null };
    case TRANSVIDAN_COUNT_SUMMARY_SUCCESS: {
      const payload = action.payload as any;
      return {
        ...state,
        loading: false,
        data: payload?.data || null,
      };
    }
    case TRANSVIDAN_COUNT_SUMMARY_FAIL:
      return { ...state, loading: false, error: action.payload };
    default:
      return state;
  }
}

export function notificationReducer(
  state: NotificationState = initialNotificationState,
  action: NotificationActions,
): NotificationState {
  switch (action.type) {
    case NOTIFICATION_LIST_REQUEST:
      return { ...state, loading: true, error: null };
    case NOTIFICATION_LIST_SUCCESS: {
      const payload = action.payload as any;
      const notifications = Array.isArray(payload?.data) ? payload.data : [];
      const paginationSource = payload?.pagination || payload?.meta?.pagination;
      let normalizedPagination = null;
      if (paginationSource) {
        const pageNo = paginationSource.page_no ?? paginationSource.page ?? 1;
        const totalPages = paginationSource.total_pages ?? paginationSource.totalPages ?? 1;
        const perPage = paginationSource.per_page ?? paginationSource.limit ?? notifications.length ?? 0;
        const totalRows = paginationSource.total_rows ?? paginationSource.total ?? notifications.length ?? 0;
        normalizedPagination = {
          total: totalRows,
          page: pageNo,
          limit: perPage,
          totalPages,
          hasNextPage: pageNo < totalPages,
          hasPrevPage: pageNo > 1,
        };
      }

      const unreadCount = notifications.filter((item) => !item?.read_message).length;

      return {
        ...state,
        loading: false,
        list: notifications,
        pagination: normalizedPagination,
        unreadCount,
      };
    }
    case NOTIFICATION_LIST_FAIL:
      return { ...state, loading: false, error: action.payload };
    default:
      return state;
  }
}

// Inventory Reducer
export const inventoryReducer = (
  state = initialInventoryState,
  action: InventoryActions
): InventoryState => {
  switch (action.type) {
    case INVENTORY_LIST_REQUEST:
      return { ...state, loading: true, error: null };
    case INVENTORY_LIST_SUCCESS: {
      const payload = action.payload as any;
      const paginationSource = payload?.data?.pagination || payload?.meta?.pagination;
      let normalizedPagination = null;
      if (paginationSource) {
        const pageNo = paginationSource.page_no ?? paginationSource.page ?? 1;
        const totalPages = paginationSource.total_pages ?? paginationSource.totalPages ?? 1;
        const perPage = paginationSource.per_page ?? paginationSource.limit ?? 10;
        const totalRows = paginationSource.total_rows ?? paginationSource.totalDocs ?? 0;
        normalizedPagination = {
          page_no: pageNo,
          per_page: perPage,
          total_rows: totalRows,
          total_pages: totalPages,
        };
      }
      return {
        ...state,
        loading: false,
        list: Array.isArray(payload?.data?.resp) ? payload.data.resp : [],
        pagination: normalizedPagination,
      };
    }
    case INVENTORY_LIST_FAIL:
      return { ...state, loading: false, error: action.payload };
    case INVENTORY_DETAILS_REQUEST:
      return { ...state, loading: true, error: null, selected: null };
    case INVENTORY_DETAILS_SUCCESS: {
      const payload = action.payload as any;
      return { ...state, loading: false, selected: payload.data };
    }
    case INVENTORY_DETAILS_FAIL:
      return { ...state, loading: false, error: action.payload };
    case INVENTORY_CLEAR_SELECTED:
      return { ...state, selected: null };
    case INVENTORY_CREATE_REQUEST:
      return { ...state, error: null };
    case INVENTORY_CREATE_SUCCESS: {
      const payload = action.payload as any;
      return { ...state, list: [payload.data, ...state.list] };
    }
    case INVENTORY_CREATE_FAIL:
      return { ...state, error: action.payload };
    case INVENTORY_UPDATE_REQUEST:
      return { ...state, error: null };
    case INVENTORY_UPDATE_SUCCESS: {
      const updated = (action.payload as any).data;
      return { ...state, selected: updated, list: state.list.map((e) => (e.id === updated.id ? updated : e)) };
    }
    case INVENTORY_UPDATE_FAIL:
      return { ...state, error: action.payload };
    case INVENTORY_DELETE_REQUEST:
      return { ...state, error: null };
    case INVENTORY_DELETE_SUCCESS:
      return { ...state };
    case INVENTORY_DELETE_FAIL:
      return { ...state, error: action.payload };
    default:
      return state;
  }
};

// Notification Template Reducer
export function notificationTemplateReducer(
  state: NotificationTemplateState = initialNotificationTemplateState,
  action: NotificationTemplateActions,
): NotificationTemplateState {
  switch (action.type) {
    case NOTIFICATION_TEMPLATE_LIST_REQUEST:
      return { ...state, loading: true, error: null };
    case NOTIFICATION_TEMPLATE_LIST_SUCCESS: {
      const { payload } = action;
      const templates = Array.isArray(payload?.data) ? payload.data : [];
      const pagination = payload?.meta?.pagination || null;
      return {
        ...state,
        list: templates,
        pagination,
        loading: false,
        error: null,
      };
    }
    case NOTIFICATION_TEMPLATE_LIST_FAIL:
      return { ...state, loading: false, error: action.payload };
    case NOTIFICATION_TEMPLATE_DETAILS_REQUEST:
      return { ...state, loading: true, error: null };
    case NOTIFICATION_TEMPLATE_DETAILS_SUCCESS:
      return {
        ...state,
        selected: action.payload?.data || null,
        loading: false,
        error: null,
      };
    case NOTIFICATION_TEMPLATE_DETAILS_FAIL:
      return { ...state, loading: false, error: action.payload };
    case NOTIFICATION_TEMPLATE_CLEAR_SELECTED:
      return { ...state, selected: null };
    case NOTIFICATION_TEMPLATE_CREATE_REQUEST:
    case NOTIFICATION_TEMPLATE_UPDATE_REQUEST:
    case NOTIFICATION_TEMPLATE_DELETE_REQUEST:
      return { ...state, loading: true, error: null };
    case NOTIFICATION_TEMPLATE_CREATE_SUCCESS:
    case NOTIFICATION_TEMPLATE_UPDATE_SUCCESS:
    case NOTIFICATION_TEMPLATE_DELETE_SUCCESS:
      return { ...state, loading: false, error: null };
    case NOTIFICATION_TEMPLATE_CREATE_FAIL:
    case NOTIFICATION_TEMPLATE_UPDATE_FAIL:
    case NOTIFICATION_TEMPLATE_DELETE_FAIL:
      return { ...state, loading: false, error: action.payload };
    default:
      return state;
  }
}
