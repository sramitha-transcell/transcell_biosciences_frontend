import type { Hospital } from "@/services/types";
import type { SalesExecutive } from "@/services/types";
import type { Inventory } from "@/services/types";
import type { PaginationResponse } from "@/services/types";
import type { User } from '@/services/types';
import type { ScellcareLead } from '@/services/types';
import type { PaginationResponse as Pg } from '@/services/types';
import type { Payout } from '@/services/types';
import type { PregenClient, TransvidanCase } from "@/services/types";
import type { MesenCollection } from "@/services/types/mesen";
import type { NotificationItem } from "@/services/types";
import type { PaginationInfo } from "@/components/DataTablePagination";
import type { UserServerSettings } from "@/services/types/userServerSettings";
import type { TerritoryManager } from "@/services/types";
import type { TransvidhanHospital } from "@/services/api/transvidan/hospital";

export interface TerritoryManagerState {
  list: TerritoryManager[];
  selected: TerritoryManager | null;
  loading: boolean;
  error: string | null;
  pagination: PaginationResponse | null;
}

export const initialTerritoryManagerState: TerritoryManagerState = {
  list: [],
  selected: null,
  loading: false,
  error: null,
  pagination: null,
};

export interface HospitalState {
  list: Hospital[];
  selected: Hospital | null;
  loading: boolean;
  error: string | null;
  pagination: PaginationResponse | null;
}

export const initialHospitalState: HospitalState = {
  list: [],
  selected: null,
  loading: false,
  error: null,
  pagination: null,
};

export interface TransvidhanHospitalState {
  list: TransvidhanHospital[];
  selected: TransvidhanHospital | null;
  loading: boolean;
  error: string | null;
  pagination: PaginationResponse | null;
}

export const initialTransvidhanHospitalState: TransvidhanHospitalState = {
  list: [],
  selected: null,
  loading: false,
  error: null,
  pagination: null,
};

export interface SalesExecutiveState {
  list: SalesExecutive[];
  selected: SalesExecutive | null;
  loading: boolean;
  error: string | null;
  pagination: PaginationResponse | null;
  isSalesExecutive: boolean | null;
  profileLoading: boolean;
}

export const initialSalesExecutiveState: SalesExecutiveState = {
  list: [],
  selected: null,
  loading: false,
  error: null,
  pagination: null,
  isSalesExecutive: null,
  profileLoading: false,
};

export interface InventoryState {
  list: Inventory[];
  selected: Inventory | null;
  loading: boolean;
  error: string | null;
  pagination: PaginationInfo | null;
}

export const initialInventoryState: InventoryState = {
  list: [],
  selected: null,
  loading: false,
  error: null,
  pagination: null,
};

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

export const initialAuthState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  loading: false,
  error: null,
};

export interface ScellcareLeadState {
  list: ScellcareLead[];
  selected: ScellcareLead | null;
  loading: boolean;
  error: string | null;
  pagination: Pg | null;
  reportInfo: { link: string; filename: string } | null;
  reportGenerating: boolean;
}

export const initialScellcareLeadState: ScellcareLeadState = {
  list: [],
  selected: null,
  loading: false,
  error: null,
  pagination: null,
  reportInfo: null,
  reportGenerating: false,
};

export interface PayoutState {
  list: Payout[];
  loading: boolean;
  error: string | null;
  pagination: PaginationResponse | null;
}

export const initialPayoutState: PayoutState = {
  list: [],
  loading: false,
  error: null,
  pagination: null,
};

export interface RoleAssignModule {
  _id: string;
  module_id: string;
  module_name: string;
  role_name: string;
  role_id: string;
  is_view: boolean;
  is_edit: boolean;
  is_delete: boolean;
}

export interface Role {
  id: string;
  name: string;
  code: string;
  description: string;
  is_active?: boolean;
  createdAt: string;
  updatedAt: string;
  role_assign_module: RoleAssignModule[];
  user_count: number;
}

export interface RoleState {
  list: Role[];
  loading: boolean;
  error: string | null;
  pagination: PaginationResponse | null;
}

export const initialRoleState: RoleState = {
  list: [],
  loading: false,
  error: null,
  pagination: null,
};

export interface UserListItem {
  id: number;
  role: {
    id: string;
    code: string;
    name: string;
  };
  first_name: string;
  last_name: string;
  email: string;
  mobile_number: string;
  user_name: string;
  password?: string;
  is_active?: boolean;
}

export interface UserState {
  list: UserListItem[];
  loading: boolean;
  error: string | null;
  pagination: PaginationResponse | null;
}

export const initialUserState: UserState = {
  list: [],
  loading: false,
  error: null,
  pagination: null,
};



export interface PregenState {
  list: PregenClient[];
  selected: PregenClient | null;
  selectedId: number | string | null;
  listLoading: boolean;
  detailsLoading: boolean;
  error: string | null;
  pagination: PaginationResponse | null;
  paymentTypes: PregenPaymentType[];
  paymentTypesLoading: boolean;
  paymentTypesError: string | null;
  summary: {
    total: number;
    paymentPending: number;
    reportGenerated: number;
    completed: number;
  } | null;
}

export interface PregenPaymentType {
  id: number;
  payment_type_name: string;
  description?: string | null;
  amount: number;
  duration?: string | null;
  category_type?: string;
  is_active?: boolean;
  created_by_id?: number;
  created_at?: string;
  updated_at?: string;
}

export const initialPregenState: PregenState = {
  list: [],
  selected: null,
  selectedId: null,
  listLoading: false,
  detailsLoading: false,
  error: null,
  pagination: null,
  paymentTypes: [],
  paymentTypesLoading: false,
  paymentTypesError: null,
  summary: null,
};

export interface TransvidanState {
  list: TransvidanCase[];
  selected: TransvidanCase | null;
  selectedId: number | string | null;
  listLoading: boolean;
  detailsLoading: boolean;
  error: string | null;
  pagination: PaginationResponse | null;
}

export const initialTransvidanState: TransvidanState = {
  list: [],
  selected: null,
  selectedId: null,
  listLoading: false,
  detailsLoading: false,
  error: null,
  pagination: null,
};

export interface MesenState {
  list: MesenCollection[];
  selected: MesenCollection | null;
  listLoading: boolean;
  detailsLoading: boolean;
  error: string | null;
  pagination: PaginationResponse | null;
}

export const initialMesenState: MesenState = {
  list: [],
  selected: null,
  listLoading: false,
  detailsLoading: false,
  error: null,
  pagination: null,
};

export interface EnrollmentState {
  list: any[];
  selected: any | null;
  selectedId: number | string | null;
  listLoading: boolean;
  detailsLoading: boolean;
  error: string | null;
  pagination: PaginationResponse | null;
}

export const initialEnrollmentState: EnrollmentState = {
  list: [],
  selected: null,
  selectedId: null,
  listLoading: false,
  detailsLoading: false,
  error: null,
  pagination: null,
};

export interface ProcedureState {
  list: any[];
  selected: any | null;
  selectedId: number | string | null;
  listLoading: boolean;
  detailsLoading: boolean;
  error: string | null;
  pagination: PaginationResponse | null;
}

export const initialProcedureState: ProcedureState = {
  list: [],
  selected: null,
  selectedId: null,
  listLoading: false,
  detailsLoading: false,
  error: null,
  pagination: null,
};

export interface UserServerSettingsState {
  list: UserServerSettings[];
  selected: UserServerSettings | null;
  loading: boolean;
  error: string | null;
  pagination: PaginationResponse | null;
}

export const initialUserServerSettingsState: UserServerSettingsState = {
  list: [],
  selected: null,
  loading: false,
  error: null,
  pagination: null,
};

export interface DashboardData {
  totalLeads: number;
  totalPayoutAmount: number;
  totalTransvidanRecords:number;
  totalNewLeadRecords: number;
  totalTelecallingRecords: number;
  totalPackageApprovalRecords: number;
  totalPaymentRecords: number;
  totalParamedicAssignmentRecords: number;
  totalDocumentRecords: number;
  totalSampleCollectionRecords: number;
  totalTechnicalProcessingRecords: number;
  totalReportGeneratedRecords: number;
  totalMesenRecords?: number;
  totalProcedureRecords?: number;
  // Optional role-based blocks from /dashboard/role_dashboard
  scellcareTechnicalMetrics?: {
    totalEnrollments: number;
    enrolledAmount: number;
    receivedAmount: number;
    pendingAmount: number;
    samplesCollected: number;
    technicalProcessing: number;
    reportsCompleted: number;
    reportsPending: number;
    upcomingReports: number;
    reportsGenerated: number;
  };
  telecallerMetrics?: {
    totalLeads: number;
    newLeads: number;
    followUpLeads: number;
    cancelledLeads: number;
    appointmentLeads: number;
  };
  counsellorMetrics?: {
    totalLeads: number;
    rejectedLeads: number;
    followUpLeads: number;
    notInterestedLeads: number;
    interestedLeads: number;
  };
  salesExecutiveMetrics?: {
    totalEnrollments: number;
    enrolledAmount: number;
    interestedLeads: number;
    notInterestedLeads: number;
    rejectedLeads: number;
    followUpLeads: number;
    amountCollected: number;
    amountPending: number;
  };
}

export interface DashboardState {
  data: DashboardData | null;
  loading: boolean;
  error: string | null;
}

export const initialDashboardState: DashboardState = {
  data: null,
  loading: false,
  error: null,
};

export interface LeadDashboardData {
  leadData: {
    _id: string;
    client_unique_id: string;
    tele_calling_required: string;
    status: string;
  };
  statusMap: Record<string, string>;
}

export interface LeadDashboardState {
  data: LeadDashboardData | null;
  loading: boolean;
  error: string | null;
}

export const initialLeadDashboardState: LeadDashboardState = {
  data: null,
  loading: false,
  error: null,
};

export interface PregenCountSummaryData {
  total: number;
  paymentPending: number;
  paymentCompleted: number;
  samplesCollected?: number;
  totalPayoutAmount?: number;
  reportGenerated: number;
  completed: number;
}

export interface PregenCountSummaryState {
  data: PregenCountSummaryData | null;
  loading: boolean;
  error: string | null;
}

export const initialPregenCountSummaryState: PregenCountSummaryState = {
  data: null,
  loading: false,
  error: null,
};

export interface TransvidanCountSummaryData {
  totalTransvidanRecords?: number;
  productReceivedCount?: number;
  productDispatchedCount?: number;
  productCompletedCount?: number;
  transvidanPatientEnrollmentCount?: number;
  transvidanPartiallyPaidCount?: number;
  transvidanPaymentPendingCount?: number;
  transvidanPaymentCompletedCount?: number;
  transvidanSampleProcessingCount?: number;
  transvidanProductShipmentCount?: number;

  totalMesenRecords?: number;
  autologousCount?: number;
  allogenicCount?: number;
  minus_80_celsiusCount?: number;
  two_8_celsiusCount?: number;

  totalProcedureRecords?: number;
  patientEnrollmentCount?: number;
  procedurePatientEnrollmentStatusCount?: number;
  procedurePartiallyPaidCount?: number;
  procedurePaymentPendingCount?: number;
  procedurePaymentCompletedCount?: number;
  procedureSampleProcessingCount?: number;
  procedureProductShipmentCount?: number;
}

export interface TransvidanCountSummaryState {
  data: TransvidanCountSummaryData | null;
  loading: boolean;
  error: string | null;
}

export const initialTransvidanCountSummaryState: TransvidanCountSummaryState = {
  data: null,
  loading: false,
  error: null,
};

export interface NotificationState {
  list: NotificationItem[];
  loading: boolean;
  error: string | null;
  pagination: PaginationResponse | null;
  unreadCount: number;
}

export const initialNotificationState: NotificationState = {
  list: [],
  loading: false,
  error: null,
  pagination: null,
  unreadCount: 0,
};

export interface NotificationTemplateState {
  list: any[];
  selected: any | null;
  loading: boolean;
  error: string | null;
  pagination: PaginationResponse | null;
}

export const initialNotificationTemplateState: NotificationTemplateState = {
  list: [],
  selected: null,
  loading: false,
  error: null,
  pagination: null,
};