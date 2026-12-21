import { createContext, useContext, useState, useEffect, useRef, useMemo, type ReactNode } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getScellcareLead, updateScellcareLead, listSalesExecutives, getSalesExecutive, generateScellcareLeadReport } from "@/redux/Action/action";
import type { AppDispatch } from "@/redux/store";
import { useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { createRazorpayOrder, razorpayCallback, listUserServerSettings } from "@/redux/Action/action";
import { format, startOfDay } from "date-fns";
import type { ScellcareLead } from "@/services/types";
import type { RootState } from "@/redux/Reducer/root-reducer";
import { uploadFile, fileUploadApi } from "@/services/api/fileUpload";

// Stage progression mapping
export const stageOrder = [
  "Telecalling & Sales",
  "Sales Engagement",
  "Package Approval",
  "Payment",
  "Paramedic Assignment",
  "Sample Collection",
  "Documents",
  "Technical Processing",
  "Generated PDF"
];

export const DOCUMENTS_STAGE_INDEX = stageOrder.indexOf("Documents");
export const PARAMEDIC_ASSIGNMENT_STAGE_INDEX = stageOrder.indexOf("Paramedic Assignment");
export const PACKAGE_APPROVAL_STAGE_INDEX = stageOrder.indexOf("Package Approval");

export type WorkflowTabKey =
  | "telecalling"
  | "package"
  | "payment"
  | "paramedic"
  | "sample-collection"
  | "documents"
  | "technical-processing";

export const WORKFLOW_TABS: { key: WorkflowTabKey; label: string }[] = [
  { key: "telecalling", label: "Telecalling & Sales" },
  { key: "package", label: "Package Approval" },
  { key: "payment", label: "Payment" },
  { key: "paramedic", label: "Paramedic Assignment" },
  { key: "sample-collection", label: "Sample Collection" },
  { key: "documents", label: "Documents" },
  { key: "technical-processing", label: "Technical Processing" },
];

const hasNonEmptyRecord = (obj: unknown): boolean => {
  if (!obj || typeof obj !== "object") return false;
  return Object.values(obj as Record<string, unknown>).some(
    (val) => val !== undefined && val !== null && String(val).trim() !== ""
  );
};

const normalizeHivTest = (val?: string | null): string => {
  const v = String(val || "").trim().toLowerCase();
  if (v === "reactive") return "positive";
  if (v === "non-reactive") return "negative";
  return v;
};

const normalizeMalariaTest = (val?: string | null): string => {
  const v = String(val || "").trim().toLowerCase();
  if (v === "positive") return "reactive";
  if (v === "negative") return "non-reactive";
  return v;
};

export const SECTION_STATUS_TO_TAB: Record<string, WorkflowTabKey> = {
  "new": "telecalling",
  "Telecalling & Sales": "telecalling",
  "Sales Engagement": "telecalling",
  "Rejected": "telecalling",
  "Package Approval": "package",
  "Payment": "payment",
  "Paramedic Assignment": "paramedic",
  "Sample Collection": "sample-collection",
  "Documents": "documents",
  "Signed Client Agreement": "documents",
  "Technical Processing": "technical-processing",
  "Generated PDF": "technical-processing",
};

const ScellCareWorkflowContext = createContext<any>(null);

export const useScellCareWorkflow = () => {
  const ctx = useContext(ScellCareWorkflowContext);
  if (!ctx) {
    throw new Error("useScellCareWorkflow must be used within ScellCareWorkflowProvider");
  }
  return ctx;
};

export const ScellCareWorkflowProvider = ({ children }: { children: ReactNode }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch<AppDispatch>();
  
  // Lead data state
  const [currentLead, setCurrentLead] = useState<ScellcareLead | null>(null);
  const [isLoadingLead, setIsLoadingLead] = useState(true);
  const [isCompletionSynced, setIsCompletionSynced] = useState(false);
  const [leadError, setLeadError] = useState<string | null>(null);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const currentStageIndex = currentLead ? stageOrder.indexOf(currentLead.status || "Telecalling & Sales") : 0;

  /** Case-insensitive stage index; aligns with completion useEffect when status is unknown. */
  const normalizedLeadStageIndex = useMemo(() => {
    if (!currentLead) return -1;
    const currentStatus = (currentLead.status || "Telecalling & Sales").trim().toLowerCase();
    const idx = stageOrder.findIndex((stage) => stage.toLowerCase() === currentStatus);
    return idx >= 0 ? idx : 0;
  }, [currentLead]);
  
  // Refs for scrolling to incomplete sections
  const telecallingRef = useRef<HTMLDivElement>(null);
  const packageRef = useRef<HTMLDivElement>(null);
  const paymentRef = useRef<HTMLDivElement>(null);
  const documentsRef = useRef<HTMLDivElement>(null);
  const paramedicRef = useRef<HTMLDivElement>(null);
  const sampleCollectionRef = useRef<HTMLDivElement>(null);
  const technicalProcessingRef = useRef<HTMLDivElement>(null);

  // General Error State
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // Step completion states - Initialize to false, will be set when lead loads
  const [telecallingCompleted, setTelecallingCompleted] = useState(false);
  const [salesEngagementCompleted, setSalesEngagementCompleted] = useState(false);
  const [packageCompleted, setPackageCompleted] = useState(false);
  const [paymentCompleted, setPaymentCompleted] = useState(false);
  const [documentsCompleted, setDocumentsCompleted] = useState(false);
  const [paramedicCompleted, setParamedicCompleted] = useState(false);
  const [sampleCollectionCompleted, setSampleCollectionCompleted] = useState(false);
  const [reportGenerated, setReportGenerated] = useState(false);
  const reportGenerationLoading = useSelector((state: RootState) => state.scellcare.reportGenerating);
  const reportInfo = useSelector((state: RootState) => state.scellcare.reportInfo);
  const [reportLink, setReportLink] = useState<string | null>(null);
  // const [reportFilename, setReportFilename] = useState<string>("Client Report");
  const [showRemainingPaymentDialog, setShowRemainingPaymentDialog] = useState(false);

  const technicalEditOverrideRef = useRef(false);

  const isTechnicalViewMode = reportGenerated && !technicalEditOverrideRef.current;

  const remainingAmountValue = useMemo(() => {
    const raw = (currentLead as any)?.remaining_amount;
    const n = typeof raw === "string" ? Number(raw) : (raw as number);
    return Number.isFinite(n) ? n : 0;
  }, [currentLead]);

  const hasRemainingPaymentDue = useMemo(() => {
    const paymentType = (currentLead as any)?.payment_type;
    const paymentStatus = (currentLead as any)?.payment_status || "NOT-PAID";

    // For Partial Payment, check the remaining_amount field
    if (paymentType === "PARTIAL_PAYMENT") {
      return remainingAmountValue > 0;
    }

    // For Pay Later, the remaining_amount field might be missing/0; check status
    if (paymentType === "PAY_LATER") {
      return paymentStatus !== "PAID";
    }

    return false;
  }, [currentLead, remainingAmountValue]);

  const handleViewReportClick = async () => {
    if (!reportLink) return;
    const paymentStatus = (currentLead as any)?.payment_status || "NOT-PAID";
    // Show remaining-payment blocking popup only for ScellCare Lead.
    // Other roles can still view the report link.
    if (isScellcareLead && (hasRemainingPaymentDue || paymentStatus !== "PAID")) {
      setShowRemainingPaymentDialog(true);
      return;
    }
    window.open(reportLink, "_blank", "noopener,noreferrer");

    // Track report download only for ScellCare Lead
    if (!isScellcareLead || !id) return;
    try {
      const payload: any = { is_client_downloaded_technical_report: true };
      await (dispatch(updateScellcareLead(id, payload)) as any);
      setCurrentLead((prev) => (prev ? ({ ...prev, ...payload } as any) : prev));
    } catch (e) {
      // Non-blocking: user already got the report
      console.error("Failed to update technical report download flag:", e);
    }
  };

  const handleDownloadAgreementClick = async () => {
    const link = (currentLead as any)?.client_agreement_pdf_link as string | undefined;
    if (!link) return;

    window.open(link, "_blank", "noopener,noreferrer");

    // Track download only for ScellCare Lead
    if (!isScellcareLead || !id) return;
    try {
      const payload: any = { is_client_downloaded_agreement_pdf: true };
      await (dispatch(updateScellcareLead(id, payload)) as any);
      setCurrentLead((prev) => (prev ? ({ ...prev, ...payload } as any) : prev));
    } catch (e) {
      // Non-blocking: user already got the file
      console.error("Failed to update agreement download flag:", e);
    }
  };

  // Get user role from localStorage
  const userRole = useMemo(() => {
    try {
      const storedUser = localStorage.getItem("auth_user") || sessionStorage.getItem("auth_user");
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        return parsedUser?.role;
      }
      return null;
    } catch (error) {
      console.error("Failed to parse user from storage:", error);
      return null;
    }
  }, []);

  // console.log("user role", userRole);
  const currentUserId = useMemo(() => {
    try {
      const storedUser = localStorage.getItem("auth_user") || sessionStorage.getItem("auth_user");
      if (!storedUser) return "";
      const parsedUser = JSON.parse(storedUser);
      const id = parsedUser?.id ?? parsedUser?.user_id ?? "";
      return id != null && String(id).trim() !== "" ? String(id) : "";
    } catch (error) {
      console.error("Failed to parse user id from storage:", error);
      return "";
    }
  }, []);

  // Check if user is SCELLCARE_LEAD
  const isScellcareLead = userRole === "SCELLCARE_LEAD";
  // Check if user is SALES_EXECUTIVE
  const isSalesExecutive = userRole === "SALES_EXECUTIVE";
  const isLeadCreatedBySalesExecutive = useMemo(() => {
    const createdByRole = String((currentLead as any)?.created_by_role || "").trim().toUpperCase();
    return createdByRole === "SALES_EXECUTIVE";
  }, [currentLead]);

  const isSalesHead = userRole === "SALES_HEAD";
  const isCounsellor = userRole === "COUNSELLOR";
  const isTerritoryManager = userRole === "TERRITORY_MANAGER";
  const canViewCompletedStages = isSalesHead || isCounsellor || isTerritoryManager;
  // Check if user is SCELLCARE_TECHNICAL
  const isScellcareTechnical = userRole === "SCELLCARE_TECHNICAL";
  // Check if user is ADMIN or MASTER
  const isAdmin = userRole === "ADMIN" || userRole === "MASTER";

  // Check if lead status is Rejected
  const isLeadRejected = useMemo(() => {
    return currentLead?.status?.toLowerCase() === "rejected";
  }, [currentLead?.status]);

  // Check if telecalling section should be shown
  const shouldShowTelecalling = useMemo(() => {
    const telecallingRequiredValue = (currentLead as any)?.tele_calling_required;
    const isDirectEnrollment = !!(currentLead as any)?.is_direct_enrollment;
    const isAllowedRole =
      userRole === "ADMIN" ||
      userRole === "TELE_CALLER" ||
      (isSalesExecutive && isLeadCreatedBySalesExecutive);
    
    // For SCELLCARE_LEAD, never show the telecalling section (they only see waiting message or rejected popup)
    if (isScellcareLead) {
      return false;
    }
    
    // For ADMIN/TELE_CALLER and eligible SALES_EXECUTIVE, show section if:
    // 1. tele_calling_required is "yes" OR "no"
    // 2. OR direct enrollment is enabled (telecalling skipped, sales engagement only)
    // 3. OR lead status is "Rejected" (to show view-only data)
    if (isAllowedRole) {
      const isRejected = currentLead?.status?.toLowerCase() === "rejected";
      return telecallingRequiredValue === "yes" || telecallingRequiredValue === "no" || isDirectEnrollment || isRejected;
    }

    return canViewCompletedStages && telecallingCompleted;
  }, [currentLead, userRole, isScellcareLead, isSalesExecutive, isLeadCreatedBySalesExecutive, canViewCompletedStages, telecallingCompleted]);

  // Check if telecalling is required (direct enrollment behaves like telecalling_required = "no")
  const telecallingRequired = (currentLead as any)?.tele_calling_required === "yes" && !(currentLead as any)?.is_direct_enrollment;
  const isDirectEnrollmentLead = !!(currentLead as any)?.is_direct_enrollment;
  const canUseDirectEnrollmentPaymentOptions =
    isDirectEnrollmentLead && (isScellcareLead || isSalesExecutive || isAdmin);

    // console.log("canUseDirectEnrollmentPaymentOptions", canUseDirectEnrollmentPaymentOptions);
  const shouldShowOnlyDirectEnrollmentPaymentOptionsForRole =
    isDirectEnrollmentLead && !isScellcareLead && (isSalesExecutive || isAdmin);

    // console.log("shouldShowOnlyDirectEnrollmentPaymentOptionsForRole", shouldShowOnlyDirectEnrollmentPaymentOptionsForRole);

  // Update completion states when lead loads
  useEffect(() => {
    if (currentLead) {
      const currentStatus = (currentLead.status || "Telecalling & Sales").trim().toLowerCase();
      const stageIndex = stageOrder.findIndex((stage) => stage.toLowerCase() === currentStatus);

      const effectiveStage = stageIndex >= 0 ? stageIndex : 0;

      const telecallingRequired = (currentLead as any)?.tele_calling_required === "yes" && !(currentLead as any)?.is_direct_enrollment;
      const isAllowedRole = userRole === "ADMIN" || userRole === "TELE_CALLER";
      
      // For SCELLCARE_LEAD: if status is "new" and tele_calling_required is "no", treat telecalling as completed
      // Otherwise, if status is "new" and tele_calling_required is "yes", telecalling is not completed (waiting)
      if (isScellcareLead) {
        const isNewStatus = currentStatus === "new";
        if (isNewStatus && !telecallingRequired) {
          // Status is new and telecalling not required - skip telecalling
          setTelecallingCompleted(true);
        } else if (isNewStatus && telecallingRequired) {
          // Status is new and telecalling required - waiting for telecalling
          setTelecallingCompleted(false);
        } else {
          // Status is not new - use normal logic
          setTelecallingCompleted(effectiveStage >= 1);
        }
      } else {
        // For ADMIN/TELE_CALLER: mark as completed only based on stage, not on whether telecalling is required
        // The section should be editable when tele_calling_required is "no"
        setTelecallingCompleted(effectiveStage >= 1);
      }
      // Sales Engagement is at index 1, so completed when moved past it (stage >= 2, i.e., Package Approval or later)
      setSalesEngagementCompleted(effectiveStage >= 2);
      // Package Approval is at index 2, so completed when moved past it (stage >= 3, i.e., Payment or later)
      setPackageCompleted(effectiveStage >= 3);
      // Payment is at index 3, so completed when moved past it (stage >= 4, i.e., Paramedic Assignment or later)
      setPaymentCompleted(effectiveStage >= 4);
      const hasParamedicDetails = hasNonEmptyRecord((currentLead as any)?.paramedic_details);
      // Paramedic Assignment is completed only when paramedic_details exists and is non-empty
      setParamedicCompleted((effectiveStage >= 5 && hasParamedicDetails) || hasParamedicDetails);

      const sampleData = (currentLead as any)?.sample_collection;
      const hasSampleData = hasNonEmptyRecord(sampleData);
      // Sample Collection is completed only when sample_collection exists and is non-empty
      setSampleCollectionCompleted(hasSampleData);
      // Documents (with Signed Client Agreement) is at index 6, so completed when moved past it (stage >= 7, i.e., Technical Processing or later)
      setDocumentsCompleted(effectiveStage >= 7);

      const technicalProcessing = (currentLead as any)?.technical_processing || {};
      const hasTechnicalData = Object.entries(technicalProcessing).some(([key, val]) => {
        return val !== undefined && val !== null && val !== "";
      });
      const technicalReportLink = (currentLead as any)?.technical_report_link;
      const reportGeneratedFlag = currentStatus === "generated pdf" && Boolean(technicalReportLink);
      if (!technicalEditOverrideRef.current) {
        // Technical Processing is at index 7, so completed when moved past it (stage >= 8, i.e., Generated PDF or later) OR if data/report exists
        setTechnicalDataSaved(effectiveStage >= 8 || hasTechnicalData || reportGeneratedFlag);
      }
      setReportGenerated(reportGeneratedFlag);

      if (technicalProcessing?.report_link) {
        setReportLink(technicalProcessing.report_link);
      } else if ((currentLead as any)?.technical_report_link) {
        setReportLink((currentLead as any).technical_report_link);
      } else {
        setReportLink(null);
      }
      setIsCompletionSynced(true);

    } else {
      setTelecallingCompleted(false);
      setPackageCompleted(false);
      setPaymentCompleted(false);
      setDocumentsCompleted(false);
      setParamedicCompleted(false);
      setSampleCollectionCompleted(false);
      setTechnicalDataSaved(false);
      setReportGenerated(false);
      setReportLink(null);
      technicalEditOverrideRef.current = false;
      setIsCompletionSynced(false);
    }
  }, [currentLead, userRole]);

  useEffect(() => {
    if (reportInfo?.link) {
      setReportLink(reportInfo.link);
    } else if (!reportInfo) {
      setReportLink((currentLead as any)?.technical_report_link || null);
    }
  }, [reportInfo, currentLead]);

  useEffect(() => {
    setReportLink(null);
  }, [id]);

  // Populate form fields when lead data loads
  useEffect(() => {
    if (currentLead) {
      // Telecalling data
      setPhoneNumber(currentLead.mobile_number || "");
      setTelecallingRemarks((currentLead as any).call_remarks || "");
      setCallOutcome((currentLead as any).call_outcome || "");
      if ((currentLead as any).follow_up_date) {
        const d = new Date((currentLead as any).follow_up_date);
        if (!isNaN(d.getTime())) setFollowUpDate(d);
      }
      const assignedSalesExecutive = (currentLead as any).assigned_sales_executive;
      const createdByRole = String((currentLead as any)?.created_by_role || "").trim().toUpperCase();
      if (assignedSalesExecutive) {
        setSalesExecutive(String(assignedSalesExecutive));
      } else if (createdByRole === "SALES_EXECUTIVE" && isSalesExecutive && currentUserId) {
        setSalesExecutive(String(currentUserId));
      }
      if ((currentLead as any).appointment_date) {
        const d = new Date((currentLead as any).appointment_date);
        if (!isNaN(d.getTime())) setAppointmentDate(d);
      }
      if ((currentLead as any).appointment_time) {
        setAppointmentTime((currentLead as any).appointment_time);
      }
      if ((currentLead as any).appointment_type) {
        setAppointmentType((currentLead as any).appointment_type);
      }
      const apptAddr = (currentLead as any).appointment_address;
      if (apptAddr?.full_address) {
        setAppointmentPlace(apptAddr.full_address);
      } else if (currentLead?.address) {
        // Construct address from new structure
        const addr = currentLead.address;
        const fullAddr = `${addr.street_no || ''} ${addr.block || ''} ${addr.area || ''} ${addr.city || ''} ${addr.state || ''} ${addr.pincode || ''}`.trim();
        if (fullAddr) {
          setAppointmentPlace(fullAddr);
        }
      }

      // Prepopulate Payment Package Selection & Approval from lead
      const leadPaymentPackage = (currentLead as any).payment_package;
      if (typeof leadPaymentPackage === "string" && leadPaymentPackage) {
        setPackageType(leadPaymentPackage);
      }
      const leadRequested = (currentLead as any).package_amount_requested;
      const leadAmount = (currentLead as any).package_amount;
      if (leadRequested !== undefined && leadRequested !== null && String(leadRequested) !== "") {
        setFinalPrice(String(leadRequested));
        setPriceEdited(false);
      } else if (leadAmount !== undefined && leadAmount !== null && String(leadAmount) !== "") {
        setFinalPrice(String(leadAmount));
        setPriceEdited(false);
      }

      // Amount approval status
      const amtStatus = (currentLead as any).amount_approval_status;
      if (typeof amtStatus === "string") {
        setAmountApprovalStatus(amtStatus);
      }

      hydrateOptionalPackageChargesFromLead(currentLead);

      // Client status remarks
      const clientStatusRemarksValue = (currentLead as any)?.client_status_remarks || "";
      setClientStatusRemarks(clientStatusRemarksValue);

      // Payment data - pre-fill partialAmount and remainingAmount based on payment_status
      const paymentStatus = (currentLead as any)?.payment_status || "NOT-PAID";
      const remainingAmt = (currentLead as any)?.remaining_amount;
      const emiDetails = (currentLead as any)?.emi_payment_details || {};
      if ((currentLead as any)?.payment_type === "PAID_VIA_EMI") {
        setPaymentType("emi");
      }
      if (emiDetails.amount !== undefined && emiDetails.amount !== null) {
        setEmiAmount(String(emiDetails.amount));
      }
      if (emiDetails.loan_id) {
        setEmiLoanId(String(emiDetails.loan_id));
      }
      if (emiDetails.date) {
        setEmiDate(String(emiDetails.date).slice(0, 10));
      }
      
      // Pre-fill remainingAmount if available
      if (remainingAmt !== undefined && remainingAmt !== null && remainingAmt > 0) {
        setRemainingAmount(String(remainingAmt));
      }
      
      if (remainingAmt !== undefined && remainingAmt !== null && remainingAmt > 0) {
        setPartialAmount(String(remainingAmt));
      } else {
        setPartialAmount("10000");
      }

const getHospitalNameFromLead = (lead: any): string =>
  lead?.paramedic_details?.hospital_name ||
  lead?.agreement_delivery_details?.hospital_name ||
  lead?.hospital_info?.name ||
  lead?.hospital_info?.hospital_name ||
  "";

const getHospitalLocationFromLead = (lead: any): string => {
  if (lead?.paramedic_details?.hospital_location) {
    return lead.paramedic_details.hospital_location;
  }
  if (lead?.agreement_delivery_details?.hospital_location) {
    return lead.agreement_delivery_details.hospital_location;
  }
  const info = lead?.hospital_info;
  if (!info) return "";
  if (info.address || info.location) {
    return info.address || info.location;
  }
  return [
    info.streetNo || info.street_no,
    info.block,
    info.area,
    info.city,
    info.state,
    info.pincode || info.postal_code,
  ]
    .filter(Boolean)
    .join(", ");
};

      // Paramedic data
      if (currentLead.paramedic_details) {
        setDeliveryDate(currentLead.paramedic_details.delivery_date ? new Date(currentLead.paramedic_details.delivery_date) : undefined );
        setHospitalName(getHospitalNameFromLead(currentLead));
        setParamedicName(currentLead.paramedic_details.paramedic_name || "");
        setParamedicEmail(currentLead.paramedic_details.email || "");
        setContactNumber1(currentLead.paramedic_details.contact_number_1 || "");
        setContactNumber2(currentLead.paramedic_details.contact_number_2 || "");
        setSmsSent(currentLead.paramedic_details.sms_sent || false);
        setDoctorName(currentLead.paramedic_details.doctor_name || "");
        setHospitalLocation(getHospitalLocationFromLead(currentLead));
        setKitboxNumber(currentLead.paramedic_details.kitbox_number || "");
        setTimeOfDelivery(currentLead.paramedic_details.time_of_delivery || "");
        setObstetricianName(currentLead.paramedic_details.obstetrician_name || "");
        setSampleDispatchMethod(currentLead.paramedic_details.sample_dispatch_method || "");
        setSampleDispatchDetails(currentLead.paramedic_details.sample_dispatch_details || "");
      } else {
        const prefilledHospitalName = getHospitalNameFromLead(currentLead);
        const prefilledHospitalLocation = getHospitalLocationFromLead(currentLead);
        if (prefilledHospitalName) {
          setHospitalName((prev) => prev || prefilledHospitalName);
        }
        if (prefilledHospitalLocation) {
          setHospitalLocation((prev) => prev || prefilledHospitalLocation);
        }
      }

      // Sample collection data - with fallback to paramedic_details
      if (currentLead.sample_collection) {
        setDateOfDelivery(currentLead.sample_collection.date_of_delivery ? new Date(currentLead.sample_collection.date_of_delivery) : undefined);
        setTimeOfDelivery(currentLead.sample_collection.time_of_delivery || "");
        setTimeInterval(currentLead.sample_collection.time_interval || "");
        setNatureOfDelivery(currentLead.sample_collection.nature_of_delivery || "");
        setNatureOfCollection(currentLead.sample_collection.nature_of_collection || "");
        setSexOfBaby(currentLead.sample_collection.sex_of_baby || "");
        setBabyWeight(currentLead.sample_collection.baby_weight || "");
        setDeliveryHospitalName(currentLead.sample_collection.hospital_name || currentLead.paramedic_details?.hospital_name || "");
        setHospitalCity(currentLead.sample_collection.hospital_city || currentLead.paramedic_details?.hospital_location || currentLead.address?.city || "");
      } else if (currentLead.paramedic_details) {
        // Fallback to paramedic_details if sample_collection doesn't exist
        setDateOfDelivery(currentLead.paramedic_details.delivery_date ? new Date(currentLead.paramedic_details.delivery_date) : undefined);
        setTimeOfDelivery(currentLead.paramedic_details.time_of_delivery || "");
        setDeliveryHospitalName(currentLead.paramedic_details.hospital_name || "");
        setHospitalCity(currentLead.paramedic_details.hospital_location || currentLead.address?.city || "");
      }

      // Technical processing data
      setMotherName(currentLead.mother_name || "");
      setFatherName(currentLead.father_name || "");
      setSampleProcessedDate(currentLead.sample_processed_date ? new Date(currentLead.sample_processed_date) : undefined);
      setSampleReceivedDate(currentLead.sample_received_date ? new Date(currentLead.sample_received_date) : undefined);
      if (currentLead.technical_processing) {
        setCd34CellCount(currentLead.technical_processing.cd34_cell_count || "");
        setCd34Viability(currentLead.technical_processing.cd34_viability || "");
        setCryopreservationDate(currentLead.technical_processing.cryopreservation_date ? new Date(currentLead.technical_processing.cryopreservation_date) : undefined);
        setCryopreservationExpiry(currentLead.technical_processing.cryopreservation_expiry || "");
        setCryopreservationRemarks(currentLead.technical_processing.cryopreservation_remarks || "");
        setHivTest(normalizeHivTest(currentLead.technical_processing.hiv_test));
        setHbsagTest(currentLead.technical_processing.hbsag_test || "");
        setHcvTest(currentLead.technical_processing.hcv_test || "");
        setVdrlTest(currentLead.technical_processing.vdrl_test || "");
        setCmvIgMTest(currentLead.technical_processing.cmv_igm_test || "");
        setHtlvTest(currentLead.technical_processing.htlv_test || "");
        setInterpretationRemarks(currentLead.technical_processing.interpretation_remarks || "");
        setMalariaTest(normalizeMalariaTest(currentLead.technical_processing.malaria_test));
        setPreSterilityTest(currentLead.technical_processing.pre_sterility_test || "");
        setPostSterilityTest(currentLead.technical_processing.post_sterility_test || "");
        setTotalCellCount(currentLead.technical_processing.total_cell_count || "");
        setCollectedVolume(currentLead.technical_processing.collected_volume || "");
        setFinalStorageVolume(currentLead.technical_processing.final_storage_volume || "");
        // storagePlan is derived from payment package (not editable)
        // It will be set in a dedicated effect below.
        setStorageTankNo(currentLead.technical_processing.storage_tank_no || "");
        setStorageQuadrantNo(currentLead.technical_processing.storage_quadrant_no || "");
        setStorageFrameNo(currentLead.technical_processing.storage_frame_no || "");
        setStorageSlotNo(currentLead.technical_processing.storage_slot_no || "");
        // Sample reception fields
        setSampleReceivedDateTime(currentLead.technical_processing.sample_received_date_time || "");
        setReceivedBy(currentLead.technical_processing.received_by || "");
        setSourceReceivedBy(currentLead.technical_processing.source_received_by || "");
        setKitboxTemperature(currentLead.technical_processing.kitbox_temperature || "");
        setKitboxNumber(
          currentLead.technical_processing.kitbox_number ||
          currentLead.paramedic_details?.kitbox_number ||
          ""
        );
        // Contents fields
        setBloodBag(currentLead.technical_processing.blood_bag || false);
        setGelPacks(currentLead.technical_processing.gel_packs || false);
        setCordTissue(currentLead.technical_processing.cord_tissue || false);
        setMaternalBlood(currentLead.technical_processing.maternal_blood || false);
        setChecklistDulyFilled(currentLead.technical_processing.checklist_duly_filled || false);
        setSampleStatus(currentLead.technical_processing.sample_status || 'accepted');
        setEdta(!!currentLead.technical_processing.edta);
        setSerumVial(!!currentLead.technical_processing.serum_vial);
      }

      // Documents
      if (currentLead.documents) {
        setDocuments({
          aadhaarFather: { 
            uploaded: !!currentLead.documents.aadhaar_father, 
            file: null, 
            fileLink: currentLead.documents.aadhaar_father || "",
            timestamp: currentLead.documents.aadhaar_father ? "Uploaded" : "" 
          },
          aadhaarMother: { 
            uploaded: !!currentLead.documents.aadhaar_mother, 
            file: null, 
            fileLink: currentLead.documents.aadhaar_mother || "",
            timestamp: currentLead.documents.aadhaar_mother ? "Uploaded" : "" 
          },
          photo: { 
            uploaded: !!currentLead.documents.photo, 
            file: null, 
            fileLink: currentLead.documents.photo || "",
            timestamp: currentLead.documents.photo ? "Uploaded" : "" 
          },
          clientAgreement: { 
            uploaded: !!(currentLead.agreement_signatures?.mother_signature && currentLead.agreement_signatures?.father_signature),
            file: null, 
            fileLink: "",
            timestamp: (currentLead.agreement_signatures?.mother_signature && currentLead.agreement_signatures?.father_signature) ? "Signed" : ""
          },
        });
      }
    }
  }, [currentLead, currentUserId, isSalesExecutive]);

  const [technicalDataSaved, setTechnicalDataSaved] = useState(false);

  const adminStageVisibility = useMemo(() => ({
    package: isAdmin && packageCompleted,
    payment: isAdmin && paymentCompleted,
    // Admin should see Document Collection only after lead has completed documents.
    documents: isAdmin && documentsCompleted,
    paramedic: isAdmin && paramedicCompleted,
    sample: isAdmin && sampleCollectionCompleted,
    technical: isAdmin && technicalDataSaved,
    report: isAdmin && reportGenerated,
  }), [
    isAdmin,
    packageCompleted,
    paymentCompleted,
    documentsCompleted,
    paramedicCompleted,
    sampleCollectionCompleted,
    technicalDataSaved,
    reportGenerated,
  ]);

  // In Documents stage, only ScellCare Lead can edit document uploads/removals and proceed.
  const canEditDocuments = isScellcareLead && !documentsCompleted;

  const agreementFullySignedOnLead = (() => {
    if (!currentLead) return false;
    const leadData = currentLead;
    if (!leadData.agreement_date) return false;

    const client = leadData.agreement_client_party || {};
    const mother = leadData.agreement_mother_details || {};
    const father = leadData.agreement_father_details || {};
    const delivery = leadData.agreement_delivery_details || {};
    const health = leadData.agreement_health_questionnaire || {};
    const signatures = leadData.agreement_signatures || {};

    const requiredClient = ["client_full_name", "client_title", "relation_name", "relation_title", "residence", "city", "state"];
    const requiredMother = ["client_name", "surname", "expected_delivery_date", "occupation", "cell_phone_1", "email_1", "scheduled_cesarean", "multiple_births", "permanent_address"];
    const requiredFather = ["first_name", "surname", "occupation", "cell_phone", "email_1"];
    const requiredDelivery = ["hospital_name", "hospital_location", "contact_no"];
    const requiredHealth = ["feeling_healthy_today", "complications_this_pregnancy", "complications_other_pregnancy", "prior_health_issues", "maternal_medications", "donor_conception", "previous_cord_blood_attempt", "received_growth_hormones", "aware_of_cord_stem_cell", "blood_disorder", "seizures", "malaria_rabies", "blood_donor_refused", "infections_or_surgery", "hepatitis_jaundice", "hla_typed", "hiv_test", "aids_complications"];
    const requiredSignatures = ["mother_name", "mother_signature", "mother_signature_date", "father_name", "father_signature", "father_signature_date"];

    const clientComplete = requiredClient.every(field => !!client[field] && String(client[field]).trim() !== '');
    const motherComplete = requiredMother.every(field => {
      if (field === 'permanent_address') {
        const permAddr = mother[field];
        if (!permAddr || typeof permAddr !== 'object' || Object.keys(permAddr).length === 0) return false;
        return Object.values(permAddr).every((v: any) => v && String(v).trim() !== '');
      }
      return !!mother[field] && String(mother[field]).trim() !== '';
    });
    const fatherComplete = requiredFather.every(field => !!father[field] && String(father[field]).trim() !== '');
    const deliveryComplete = requiredDelivery.every(field => !!delivery[field] && String(delivery[field]).trim() !== '');
    const healthComplete = requiredHealth.every(field => !!health[field] && String(health[field]).trim() !== '');
    const signaturesComplete = requiredSignatures.every(field => !!signatures[field] && String(signatures[field]).trim() !== '');

    return clientComplete && motherComplete && fatherComplete && deliveryComplete && healthComplete && signaturesComplete;
  })();

  /** Open agreement editor: admin after Paramedic Assignment; lead while in Documents until signed. */
  const canNavigateToAgreement =
    (isAdmin && normalizedLeadStageIndex >= PARAMEDIC_ASSIGNMENT_STAGE_INDEX) ||
    (isScellcareLead && !agreementFullySignedOnLead && canEditDocuments);

  // Fetch lead data on mount and when section changes
  useEffect(() => {
    const fetchLead = async () => {
      if (!id) {
        setLeadError("No lead ID provided");
        setIsLoadingLead(false);
        return;
      }

      try {
        setIsLoadingLead(true);
        setIsCompletionSynced(false);
        // Use Redux to fetch and then set local state from result to preserve existing logic
        const response = await (dispatch(getScellcareLead(id)) as any);
        setCurrentLead(response.data);
        setLeadError(null);
      } catch (error: any) {
        const errorMessage = error?.message || "Failed to load lead data";
        setLeadError(errorMessage);
        toast.error(errorMessage);
      } finally {
        setIsLoadingLead(false);
      }
    };

    fetchLead();
  }, [id]);

  // Telecalling states - Initialize from lead data
  const [phoneNumber, setPhoneNumber] = useState(currentLead?.mobile_number || ""); // Store only 10 digits
  const [callOutcome, setCallOutcome] = useState("");
  const [followUpDate, setFollowUpDate] = useState<Date>();
  const [salesExecutive, setSalesExecutive] = useState("");
  const [selectedExecutiveName, setSelectedExecutiveName] = useState("");
  const [selectedExecutivePackages, setSelectedExecutivePackages] = useState<{ emerald?: number; sapphire?: number; diamond?: number } | null>(null);
  const [telecallingRemarks, setTelecallingRemarks] = useState(currentLead?.remarks || "");
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [appointmentDate, setAppointmentDate] = useState<Date>();
  const [appointmentTime, setAppointmentTime] = useState("");
  const [appointmentPlace, setAppointmentPlace] = useState("");
  const [appointmentType, setAppointmentType] = useState("");

  // Sales Executives from Redux
  const salesExecLoading = useSelector((state: RootState) => state.salesExecutive.loading);
  const salesExecList = useSelector((state: RootState) => state.salesExecutive.list);
  const [salesExecSearch, setSalesExecSearch] = useState("");
  useEffect(() => {
    // Load all sales executives to populate dropdown
    dispatch(listSalesExecutives({ per_page: -1 } as any) as any);
  }, [dispatch]);
  // Fetch selected executive details when selection changes
  useEffect(() => {
    if (!salesExecutive) {
      setSelectedExecutiveName("");
      setSelectedExecutivePackages(null);
      return;
    }
    // Optimistic set from list for faster UI
    const fromList = salesExecList?.find((se: any) => String(se.id) === String(salesExecutive));
    if (fromList) {
      setSelectedExecutiveName(fromList.full_name || "");
      const pkg = (fromList as any).payment_packages || (fromList as any).payment__packages || null;
      if (pkg) {
        setSelectedExecutivePackages({
          emerald: typeof pkg.emerald === "number" ? pkg.emerald : Number(pkg.emerald) || undefined,
          sapphire: typeof pkg.sapphire === "number" ? pkg.sapphire : Number(pkg.sapphire) || undefined,
          diamond: typeof pkg.diamond === "number" ? pkg.diamond : Number(pkg.diamond) || undefined,
        });
      } else {
        setSelectedExecutivePackages(null);
      }
    }
    // Authoritative fetch by id
    (async () => {
      try {
        const res: any = await (dispatch(getSalesExecutive(Number(salesExecutive))) as any);
        const data = res?.data || {};
        setSelectedExecutiveName(data.full_name || "");
        const pkg2 = (data as any).payment_packages || (data as any).payment__packages || null;
        if (pkg2) {
          setSelectedExecutivePackages({
            emerald: typeof pkg2.emerald === "number" ? pkg2.emerald : Number(pkg2.emerald) || undefined,
            sapphire: typeof pkg2.sapphire === "number" ? pkg2.sapphire : Number(pkg2.sapphire) || undefined,
            diamond: typeof pkg2.diamond === "number" ? pkg2.diamond : Number(pkg2.diamond) || undefined,
          });
        }
      } catch (_e) {
        // ignore; keep optimistic name if available
      }
    })();
  }, [salesExecutive, dispatch, salesExecList]);
  // Debounced search for executives
  useEffect(() => {
    const handle = setTimeout(() => {
      const params: any = { page_no: 1, per_page: -1, is_active: true };
      if (salesExecSearch.trim()) {
        params.full_name = salesExecSearch.trim();
      }
      dispatch(listSalesExecutives(params) as any);
    }, 400);
    return () => clearTimeout(handle);
  }, [salesExecSearch, dispatch]);

  // Payment Package states - Initialize from lead data
  const [packageType, setPackageType] = useState("");
  const [finalPrice, setFinalPrice] = useState("");
  const [approvalStatus, setApprovalStatus] = useState("pending");
  const [amountApprovalStatus, setAmountApprovalStatus] = useState<string>("");
  const [priceEdited, setPriceEdited] = useState(false);
  const [isEditingPackage, setIsEditingPackage] = useState(false);

  /** Optional package-stage charges (not mandatory). Mirrors TransVidhan online fields when ONLINE. */
  const [initialChargeMode, setInitialChargeMode] = useState<"" | "CASH" | "ONLINE">("");
  const [initialChargeAmount, setInitialChargeAmount] = useState("");
  const [initialChargeTxnId, setInitialChargeTxnId] = useState("");
  const [initialChargeDate, setInitialChargeDate] = useState("");
  const [initialChargeTime, setInitialChargeTime] = useState("");
  const [initialChargeReceiptFile, setInitialChargeReceiptFile] = useState<File | null>(null);
  const [initialChargeReceiptName, setInitialChargeReceiptName] = useState("");
  const [initialChargeReceiptLink, setInitialChargeReceiptLink] = useState("");

  const [doctorChargeMode, setDoctorChargeMode] = useState<"" | "CASH" | "ONLINE">("");
  const [doctorChargeAmount, setDoctorChargeAmount] = useState("");
  const [doctorChargeTxnId, setDoctorChargeTxnId] = useState("");
  const [doctorChargeDate, setDoctorChargeDate] = useState("");
  const [doctorChargeTime, setDoctorChargeTime] = useState("");
  const [doctorChargeReceiptFile, setDoctorChargeReceiptFile] = useState<File | null>(null);
  const [doctorChargeReceiptName, setDoctorChargeReceiptName] = useState("");
  const [doctorChargeReceiptLink, setDoctorChargeReceiptLink] = useState("");

  const packageSectionLocked =
    !isSalesExecutive ||
    packageCompleted;

  const hydrateOptionalPackageChargesFromLead = (lead: any) => {
    if (!lead) return;
    const initDetails = (lead.initial_payment_details || {}) as any;
    const initMode = (lead.initial_payment_mode ||
      initDetails.payment_mode) as "CASH" | "ONLINE" | undefined;
    if (initMode === "CASH" || initMode === "ONLINE") {
      setInitialChargeMode(initMode);
    } else {
      setInitialChargeMode("");
    }
    const initAmt =
      lead.initial_payment_amount != null
        ? lead.initial_payment_amount
        : initDetails.payment_amount;
    setInitialChargeAmount(
      initAmt !== undefined && initAmt !== null && String(initAmt) !== "" ? String(initAmt) : ""
    );
    setInitialChargeTxnId(
      lead.initial_payment_transaction_id || initDetails.payment_transaction_id || ""
    );
    const initDt =
      lead.initial_payment_transaction_datetime || initDetails.payment_transaction_datetime;
    if (initDt) {
      const d = new Date(initDt);
      if (!Number.isNaN(d.getTime())) {
        setInitialChargeDate(d.toISOString().slice(0, 10));
        setInitialChargeTime(d.toISOString().slice(11, 16));
      }
    } else {
      setInitialChargeDate("");
      setInitialChargeTime("");
    }
    setInitialChargeReceiptLink(
      lead.initial_payment_receipt_link || initDetails.payment_receipt_link || ""
    );
    setInitialChargeReceiptFile(null);
    setInitialChargeReceiptName("");

    const doctorDetails = (lead.doctor_collection_charge_payment_details || {}) as any;
    const docMode = (lead.doctor_collection_charge_mode ||
      lead.doctor_collection_payment_mode ||
      doctorDetails.payment_mode) as "CASH" | "ONLINE" | undefined;
    if (docMode === "CASH" || docMode === "ONLINE") {
      setDoctorChargeMode(docMode);
    } else {
      setDoctorChargeMode("");
    }
    const docAmt =
      lead.doctor_collection_payment_amount != null
        ? lead.doctor_collection_payment_amount
        : doctorDetails.payment_amount;
    setDoctorChargeAmount(
      docAmt !== undefined && docAmt !== null && String(docAmt) !== "" ? String(docAmt) : ""
    );
    setDoctorChargeTxnId(
      lead.doctor_collection_payment_transaction_id ||
        doctorDetails.payment_transaction_id ||
        ""
    );
    const docDt =
      lead.doctor_collection_payment_transaction_datetime ||
      doctorDetails.payment_transaction_datetime;
    if (docDt) {
      const d2 = new Date(docDt);
      if (!Number.isNaN(d2.getTime())) {
        setDoctorChargeDate(d2.toISOString().slice(0, 10));
        setDoctorChargeTime(d2.toISOString().slice(11, 16));
      }
    } else {
      setDoctorChargeDate("");
      setDoctorChargeTime("");
    }
    setDoctorChargeReceiptLink(
      lead.doctor_collection_payment_receipt_link ||
        doctorDetails.payment_receipt_link ||
        ""
    );
    setDoctorChargeReceiptFile(null);
    setDoctorChargeReceiptName("");
  };

  // Client Status states
  const [clientStatusRemarks, setClientStatusRemarks] = useState((currentLead as any)?.client_status_remarks || "");
  const [showRejectRemarks, setShowRejectRemarks] = useState(false);

  // Product Storage Plan is derived from payment package and delivery date, and is not editable.
  // sapphire/diamond => Life Time, else => delivery date (fallback today) + 21 years (YYYY-MM-DD)
  const computeStoragePlan = (pkg?: string | null, deliveryDateInput?: Date | string | null) => {
    const p = (pkg || "").toLowerCase();
    if (p === "sapphire" || p === "diamond") return "Life Time";
    const parsedDelivery = deliveryDateInput ? new Date(deliveryDateInput) : null;
    const d = parsedDelivery && !Number.isNaN(parsedDelivery.getTime()) ? new Date(parsedDelivery) : new Date();
    d.setFullYear(d.getFullYear() + 21);
    return format(d, "yyyy-MM-dd");
  };

  const formatDateForApi = (date?: Date) => {
    if (!date) return undefined;
    return format(date, "yyyy-MM-dd");
  };

  // Selected package amount from executive packages
  const selectedPackageAmount = useMemo(() => {
    const pkg = selectedExecutivePackages;
    if (!pkg) return undefined;
    if (packageType === "emerald") return pkg.emerald;
    if (packageType === "sapphire") return pkg.sapphire;
    if (packageType === "diamond") return pkg.diamond;
    return undefined;
  }, [selectedExecutivePackages, packageType]);

  const initialChargeDeduction = useMemo(() => {
    if (initialChargeMode !== "CASH" && initialChargeMode !== "ONLINE") return 0;
    const amt = Number(initialChargeAmount || 0);
    return Number.isFinite(amt) && amt > 0 ? amt : 0;
  }, [initialChargeMode, initialChargeAmount]);

  const doctorChargeDeduction = useMemo(() => {
    if (doctorChargeMode !== "CASH" && doctorChargeMode !== "ONLINE") return 0;
    const amt = Number(doctorChargeAmount || 0);
    return Number.isFinite(amt) && amt > 0 ? amt : 0;
  }, [doctorChargeMode, doctorChargeAmount]);

  const wouldRemainingBecomeNegative = (nextInitialAmount: string, nextDoctorAmount: string) => {
    const negotiatedBase =
      finalPrice !== ""
        ? Number(finalPrice || 0)
        : selectedPackageAmount != null
          ? Number(selectedPackageAmount)
          : 0;
    if (!Number.isFinite(negotiatedBase) || negotiatedBase < 0) return false;
    const parsedInitial =
      (initialChargeMode === "CASH" || initialChargeMode === "ONLINE")
        ? Number(nextInitialAmount || 0)
        : 0;
    const parsedDoctor =
      (doctorChargeMode === "CASH" || doctorChargeMode === "ONLINE")
        ? Number(nextDoctorAmount || 0)
        : 0;
    return negotiatedBase - parsedInitial - parsedDoctor < 0;
  };

  // Auto-compute final price (negotiated price) from selected package amount when not manually edited.
  useEffect(() => {
    if (selectedPackageAmount === undefined || selectedPackageAmount === null) {
      if (!packageCompleted) {
        setFinalPrice("");
      }
      return;
    }
    if (!priceEdited) {
      setFinalPrice(String(Number(selectedPackageAmount)));
    }
  }, [selectedPackageAmount, packageCompleted, priceEdited]);

  // Validate entered amount against selected package amount
  useEffect(() => {
    setErrors((prev) => {
      const next = { ...prev };
      if (finalPrice && selectedPackageAmount !== undefined) {
        const entered = Number(finalPrice);
        if (!Number.isNaN(entered) && entered > selectedPackageAmount) {
          next.finalPrice = "Amount cannot be greater than the package amount";
        } else {
          if (next.finalPrice === "Amount cannot be greater than the package amount") {
            next.finalPrice = "";
          }
        }
      } else {
        if (next.finalPrice === "Amount cannot be greater than the package amount") {
          next.finalPrice = "";
        }
      }
      return next;
    });
  }, [finalPrice, selectedPackageAmount]);

  // Keep deduction-based final-price error in sync (set when non-positive, clear when valid).
  useEffect(() => {
    setErrors((prev) => {
      const next = { ...prev };
      const deductionError = "Final amount cannot be 0 or less after deductions";
      const hasAnyChargeMode =
        initialChargeMode === "CASH" ||
        initialChargeMode === "ONLINE" ||
        doctorChargeMode === "CASH" ||
        doctorChargeMode === "ONLINE";

      const negotiatedBase =
        finalPrice !== ""
          ? Number(finalPrice || 0)
          : selectedPackageAmount != null
            ? Number(selectedPackageAmount)
            : 0;

      const computedAfterDeductions =
        negotiatedBase - initialChargeDeduction - doctorChargeDeduction;

      const shouldShowDeductionError =
        selectedPackageAmount !== undefined &&
        hasAnyChargeMode &&
        computedAfterDeductions < 0;

      if (shouldShowDeductionError) {
        next.finalPrice = deductionError;
      } else if (next.finalPrice === deductionError) {
        next.finalPrice = "";
      }
      return next;
    });
  }, [
    selectedPackageAmount,
    finalPrice,
    initialChargeMode,
    doctorChargeMode,
    initialChargeDeduction,
    doctorChargeDeduction,
  ]);

  // Payment Process states - Initialize from lead data
  const [paymentMethod, setPaymentMethod] = useState("");
  const [paymentType, setPaymentType] = useState("");
  const [paidAmount, setPaidAmount] = useState("");
  const [partialAmount, setPartialAmount] = useState("");
  const [remainingAmount, setRemainingAmount] = useState("");
  const [emiAmount, setEmiAmount] = useState("");
  const [emiLoanId, setEmiLoanId] = useState("");
  const [emiDate, setEmiDate] = useState("");
  const [paymentHistory, setPaymentHistory] = useState<Array<{date: string, mode: string, amount: string, status: string}>>([]);
  const [transactionId, setTransactionId] = useState("");
  const [paymentDate, setPaymentDate] = useState<Date>();

  // Helper: Check if all required agreement fields are filled (based on ClientAgreementForm validation)
  function isAgreementFullyFilled(lead: any): boolean {
    if (!lead) return false;
    const ag = lead;
    // Agreement Date
    if (!ag.agreement_date) return false;
    
    // Client Party Info
    const cp = ag.agreement_client_party || {};
    if (!cp.client_title || !cp.client_full_name || !cp.relation_title || !cp.relation_name || !cp.residence || !cp.city || !cp.state) return false;
    
    // Mother Info
    const m = ag.agreement_mother_details || {};
    if (!m.client_name || !m.surname || !m.expected_delivery_date || !m.occupation || !m.cell_phone_1 || !m.email_1 || !m.scheduled_cesarean || !m.multiple_births || !m.permanent_address) return false;
    
    // Father Info
    const f = ag.agreement_father_details || {};
    if (!f.first_name || !f.surname || !f.occupation || !f.cell_phone || !f.email_1) return false;
    
    // Delivery Info
    const d = ag.agreement_delivery_details || {};
    if (!d.hospital_name || !d.hospital_location || !d.contact_no) return false;
    
    // Health Questionnaire - check required fields
    const h = ag.agreement_health_questionnaire || {};
    const healthRequired = [
      'feeling_healthy_today','complications_this_pregnancy','complications_other_pregnancy','prior_health_issues','maternal_medications','donor_conception','previous_cord_blood_attempt','received_growth_hormones','aware_of_cord_stem_cell','blood_disorder','seizures','malaria_rabies','blood_donor_refused','infections_or_surgery','hepatitis_jaundice','hla_typed','hiv_test','aids_complications'
    ];
    
    for (const field of healthRequired) {
      if (!h[field]) return false;
    }
    
    // Signatures
    const s = ag.agreement_signatures || {};
    if (!s.mother_name || !s.mother_signature || !s.mother_signature_date || !s.father_name || !s.father_signature || !s.father_signature_date) return false;
    
    return true;
  }

  // Helper: Check if agreement is signed (signatures present)
  function isAgreementSigned(lead: any): boolean {
    if (!lead) return false;
    
    // Check if all required fields are filled
    if (!isAgreementFullyFilled(lead)) return false;
    
    // Check if both signatures are present (indicates agreement was signed)
    return !!(lead.agreement_signatures?.mother_signature && lead.agreement_signatures?.father_signature);
    //return false
  }

  // Document Collection states - Initialize from lead data
  const [documents, setDocuments] = useState({
    aadhaarFather: { 
      uploaded: !!currentLead?.documents?.aadhaar_father, 
      file: null as File | null, 
      fileLink: currentLead?.documents?.aadhaar_father || "",
      timestamp: "" 
    },
    aadhaarMother: { 
      uploaded: !!currentLead?.documents?.aadhaar_mother, 
      file: null as File | null, 
      fileLink: currentLead?.documents?.aadhaar_mother || "",
      timestamp: "" 
    },
    photo: { 
      uploaded: !!(currentLead?.documents?.photo), 
      file: null as File | null, 
      fileLink: currentLead?.documents?.photo || "",
      timestamp: (currentLead?.documents?.photo) ? "Uploaded" : "" 
    },
    clientAgreement: { 
      uploaded: isAgreementSigned(currentLead),
      file: null, 
      fileLink: currentLead?.client_agreement_pdf_link || "",
      timestamp: isAgreementSigned(currentLead) ? new Date().toLocaleString() : ""
    },
  });
  const [documentsLocked, setDocumentsLocked] = useState(currentStageIndex > 3);
  const signedAgreementCompleted = Boolean(
    documents.clientAgreement.uploaded ||
      agreementFullySignedOnLead ||
      currentLead?.client_agreement_pdf_link
  );
    // Update clientAgreement uploaded status when currentLead changes
    useEffect(() => {
      setDocuments((prev) => ({
        ...prev,
        clientAgreement: {
          ...prev.clientAgreement,
          uploaded: isAgreementSigned(currentLead),
          timestamp: isAgreementSigned(currentLead) ? new Date().toLocaleString() : ""
        }
      }));
    }, [currentLead]);
  
  // Image preview modal state
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [showImagePreview, setShowImagePreview] = useState(false);

  // Paramedic Assignment states - Initialize from lead data
  const [deliveryDate, setDeliveryDate] = useState<Date | undefined>(
    currentLead?.paramedic_details?.delivery_date ? new Date(currentLead.paramedic_details.delivery_date) : undefined
  );
  const [hospitalName, setHospitalName] = useState(
    currentLead?.paramedic_details?.hospital_name ||
      (currentLead as any)?.agreement_delivery_details?.hospital_name ||
      (currentLead?.hospital_info as any)?.name ||
      (currentLead?.hospital_info as any)?.hospital_name ||
      ""
  );
  const [paramedicName, setParamedicName] = useState(currentLead?.paramedic_details?.paramedic_name || "");
  const [paramedicEmail, setParamedicEmail] = useState(currentLead?.paramedic_details?.email || "");
  const [contactNumber1, setContactNumber1] = useState(currentLead?.paramedic_details?.contact_number_1 || "");
  const [contactNumber2, setContactNumber2] = useState(currentLead?.paramedic_details?.contact_number_2 || "");
  const [smsSent, setSmsSent] = useState(currentLead?.paramedic_details?.sms_sent || false);
  const [obstetricianName, setObstetricianName] = useState(currentLead?.paramedic_details?.obstetrician_name || "");
  
  // New paramedic fields
  const [doctorName, setDoctorName] = useState(currentLead?.paramedic_details?.doctor_name || "");
  const [hospitalLocation, setHospitalLocation] = useState(
    currentLead?.paramedic_details?.hospital_location ||
      (currentLead as any)?.agreement_delivery_details?.hospital_location ||
      (currentLead?.hospital_info as any)?.address ||
      (currentLead?.hospital_info as any)?.location ||
      [
        (currentLead?.hospital_info as any)?.streetNo || (currentLead?.hospital_info as any)?.street_no,
        (currentLead?.hospital_info as any)?.block,
        (currentLead?.hospital_info as any)?.area,
        (currentLead?.hospital_info as any)?.city,
        (currentLead?.hospital_info as any)?.state,
        (currentLead?.hospital_info as any)?.pincode || (currentLead?.hospital_info as any)?.postal_code,
      ]
        .filter(Boolean)
        .join(", ")
  );
  const [kitboxNumber, setKitboxNumber] = useState(currentLead?.paramedic_details?.kitbox_number || "");
  const [timeOfDelivery, setTimeOfDelivery] = useState(currentLead?.paramedic_details?.time_of_delivery || "");
  const [sampleDispatchMethod, setSampleDispatchMethod] = useState(currentLead?.paramedic_details?.sample_dispatch_method || "");
  const [sampleDispatchDetails, setSampleDispatchDetails] = useState(currentLead?.paramedic_details?.sample_dispatch_details || "");

  // Sample Collection states - Initialize from lead data (fallback to paramedic_details if sample_collection not available)
  const [dateOfDelivery, setDateOfDelivery] = useState<Date | undefined>(
    currentLead?.sample_collection?.date_of_delivery 
      ? new Date(currentLead.sample_collection.date_of_delivery) 
      : currentLead?.paramedic_details?.delivery_date 
        ? new Date(currentLead.paramedic_details.delivery_date) 
        : undefined
  );
  const [sampleCollectionTimeOfDelivery, setSampleCollectionTimeOfDelivery] = useState(
    currentLead?.sample_collection?.time_of_delivery || currentLead?.paramedic_details?.time_of_delivery || ""
  );
  const [timeInterval, setTimeInterval] = useState(currentLead?.sample_collection?.time_interval || "");
  const [natureOfDelivery, setNatureOfDelivery] = useState(currentLead?.sample_collection?.nature_of_delivery || "");
  const [natureOfCollection, setNatureOfCollection] = useState(currentLead?.sample_collection?.nature_of_collection || "");
  const [sexOfBaby, setSexOfBaby] = useState(currentLead?.sample_collection?.sex_of_baby || "");
  const [babyWeight, setBabyWeight] = useState(currentLead?.sample_collection?.baby_weight || "");
  const [deliveryHospitalName, setDeliveryHospitalName] = useState(
    currentLead?.sample_collection?.hospital_name || currentLead?.paramedic_details?.hospital_name || ""
  );
  const [hospitalCity, setHospitalCity] = useState(
    currentLead?.sample_collection?.hospital_city || currentLead?.paramedic_details?.hospital_location || currentLead?.address?.city || ""
  );

  // Technical Team Processing states - Initialize from lead data
  const [motherName, setMotherName] = useState(currentLead?.mother_name || "");
  const [fatherName, setFatherName] = useState(currentLead?.father_name || "");
  const [clientUniqueId, setClientUniqueId] = useState(currentLead?.client_unique_id || `CB-${new Date().getFullYear()}-00${currentLead?.id || 'X'}`);
  const [sampleProcessedDate, setSampleProcessedDate] = useState<Date | undefined>(
    currentLead?.sample_processed_date ? new Date(currentLead.sample_processed_date) : undefined
  );
  const [sampleReceivedDate, setSampleReceivedDate] = useState<Date | undefined>(
    currentLead?.sample_received_date ? new Date(currentLead.sample_received_date) : undefined
  );
  const [cd34CellCount, setCd34CellCount] = useState(currentLead?.technical_processing?.cd34_cell_count || "");
  const [cd34Viability, setCd34Viability] = useState(currentLead?.technical_processing?.cd34_viability || "");
  const [cryopreservationDate, setCryopreservationDate] = useState<Date | undefined>(
    currentLead?.technical_processing?.cryopreservation_date ? new Date(currentLead.technical_processing.cryopreservation_date) : undefined
  );
  const [cryopreservationExpiry, setCryopreservationExpiry] = useState(currentLead?.technical_processing?.cryopreservation_expiry || "");
  const [cryopreservationRemarks, setCryopreservationRemarks] = useState(currentLead?.technical_processing?.cryopreservation_remarks || "");
  
  // Screening Tests - Initialize from lead data
  const [hivTest, setHivTest] = useState(normalizeHivTest(currentLead?.technical_processing?.hiv_test));
  const [hbsagTest, setHbsagTest] = useState(currentLead?.technical_processing?.hbsag_test || "");
  const [hcvTest, setHcvTest] = useState(currentLead?.technical_processing?.hcv_test || "");
  const [vdrlTest, setVdrlTest] = useState(currentLead?.technical_processing?.vdrl_test || "");
  const [cmvIgMTest, setCmvIgMTest] = useState(currentLead?.technical_processing?.cmv_igm_test || "");
  const [htlvTest, setHtlvTest] = useState(currentLead?.technical_processing?.htlv_test || "");
  const [interpretationRemarks, setInterpretationRemarks] = useState(currentLead?.technical_processing?.interpretation_remarks || "");
  const [malariaTest, setMalariaTest] = useState(normalizeMalariaTest(currentLead?.technical_processing?.malaria_test));
  const [preSterilityTest, setPreSterilityTest] = useState(currentLead?.technical_processing?.pre_sterility_test || "");
  const [postSterilityTest, setPostSterilityTest] = useState(currentLead?.technical_processing?.post_sterility_test || "");
  const [totalCellCount, setTotalCellCount] = useState(currentLead?.technical_processing?.total_cell_count || "");
  
  // Storage Details - Initialize from lead data
  const [collectedVolume, setCollectedVolume] = useState(currentLead?.technical_processing?.collected_volume || "");
  const [finalStorageVolume, setFinalStorageVolume] = useState(currentLead?.technical_processing?.final_storage_volume || "");
  const [storagePlan, setStoragePlan] = useState(currentLead?.technical_processing?.storage_plan || "");
  const [storageTankNo, setStorageTankNo] = useState(currentLead?.technical_processing?.storage_tank_no || "");
  const [storageQuadrantNo, setStorageQuadrantNo] = useState(currentLead?.technical_processing?.storage_quadrant_no || "");
  const [storageFrameNo, setStorageFrameNo] = useState(currentLead?.technical_processing?.storage_frame_no || "");
  const [storageSlotNo, setStorageSlotNo] = useState(currentLead?.technical_processing?.storage_slot_no || "");

  useEffect(() => {
    // Prefer currently selected packageType, fallback to lead payment_package
    const pkg = (packageType || (currentLead as any)?.payment_package || "") as string;
    if (!pkg) return;
    const deliveryDateSource =
      dateOfDelivery ||
      (currentLead as any)?.sample_collection?.date_of_delivery ||
      (currentLead as any)?.paramedic_details?.delivery_date ||
      (currentLead as any)?.delivery_due_date ||
      null;
    const plan = computeStoragePlan(pkg, deliveryDateSource);
    setStoragePlan(plan);
    // Keep cryopreservation expiry derived from the same package + delivery date rule (non-editable)
    setCryopreservationExpiry(plan);
    clearError("storagePlan");
    clearError("cryopreservationExpiry");
  }, [packageType, currentLead, dateOfDelivery]);

  // Sample Reception fields - Initialize from lead data
  const [sampleReceivedDateTime, setSampleReceivedDateTime] = useState(currentLead?.technical_processing?.sample_received_date_time || "");
  const [receivedBy, setReceivedBy] = useState(currentLead?.technical_processing?.received_by || "");
  const [sourceReceivedBy, setSourceReceivedBy] = useState(currentLead?.technical_processing?.source_received_by || "");
  const [kitboxTemperature, setKitboxTemperature] = useState(currentLead?.technical_processing?.kitbox_temperature || "");

  // Contents fields - Initialize from lead data
  const [bloodBag, setBloodBag] = useState(currentLead?.technical_processing?.blood_bag || false);
  const [gelPacks, setGelPacks] = useState(currentLead?.technical_processing?.gel_packs || false);
  const [cordTissue, setCordTissue] = useState(currentLead?.technical_processing?.cord_tissue || false);
  const [maternalBlood, setMaternalBlood] = useState(currentLead?.technical_processing?.maternal_blood || false);
  const [checklistDulyFilled, setChecklistDulyFilled] = useState(currentLead?.technical_processing?.checklist_duly_filled || false);
  const [edta, setEdta] = useState(currentLead?.technical_processing?.edta || false);
  const [serumVial, setSerumVial] = useState(currentLead?.technical_processing?.serum_vial || false);
  const [sampleStatus, setSampleStatus] = useState<'accepted' | 'rejected'>(currentLead?.technical_processing?.sample_status || 'accepted');
  const [receivedVolume, setReceivedVolume] = useState(currentLead?.technical_processing?.received_volume || "");

  // Sync mother/father names from agreement details when available, else from currentLead
  useEffect(() => {
    if (!currentLead) return;
    const m = currentLead.agreement_mother_details;
    const motherFromAgreement =
      m && (m.client_name != null || m.surname != null)
        ? [m.client_name, m.surname].filter(Boolean).join(" ").trim() || null
        : null;
    setMotherName(motherFromAgreement ?? currentLead.mother_name ?? "");

    const f = currentLead.agreement_father_details;
    const fatherFromAgreement =
      f && (f.first_name != null || f.surname != null)
        ? [f.first_name, f.middle_name, f.surname].filter(Boolean).join(" ").trim() || null
        : null;
    setFatherName(fatherFromAgreement ?? currentLead.father_name ?? "");
  }, [currentLead]);

  // Validation functions
  const validatePhone = (phone: string) => {
    // Check if exactly 10 digits and all are numbers
    return /^\d{10}$/.test(phone);
  };

  const validateEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  };

  // Clears a specific error
  const clearError = (field: string) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleCallLead = () => {
    // Navigate to in-app call flow (Voice reference)
    if (!id) return;
    navigate(`/scellcare/call/${id}`);
  };

  const handleScheduleAppointment = async () => {
    if (!appointmentDate || !appointmentTime || !appointmentPlace || !appointmentType) {
      toast.error("Please fill all appointment details");
      return;
    }
    try {
      const payload: any = {
        appointment_date: format(appointmentDate, "yyyy-MM-dd"),
        appointment_time: appointmentTime,
        appointment_type: appointmentType,
        appointment_address: {
          street_no: appointmentPlace,
        }
      };

      const existingHistory = Array.isArray((currentLead as any)?.appointment_history)
        ? [...(currentLead as any).appointment_history]
        : [];
      
      const newHistoryEntry = {
        appointment_date: payload.appointment_date,
        appointment_time: payload.appointment_time,
        appointment_type: payload.appointment_type,
        appointment_place: appointmentPlace,
        created_at: new Date().toISOString()
      };
      
      payload.appointment_history = [...existingHistory, newHistoryEntry];

      await (dispatch(updateScellcareLead(id!, payload)) as any);
      const refreshedLead: any = await (dispatch(getScellcareLead(id!)) as any);
      if (refreshedLead?.data) {
        setCurrentLead(refreshedLead.data);
      }
      toast.success("Appointment scheduled successfully");
      setShowScheduleModal(false);
    } catch(err: any) {
      toast.error(err?.message || "Failed to schedule appointment");
    }
  };

  const handleReceiptUpload = async (file: File, type: "initial" | "doctor") => {
    const toastId = toast.loading("Uploading receipt...");
    try {
      const url = await uploadFile(file, "documents");
      if (type === "initial") {
        setInitialChargeReceiptLink(url);
        setInitialChargeReceiptName(file.name);
        setInitialChargeReceiptFile(null);
      } else {
        setDoctorChargeReceiptLink(url);
        setDoctorChargeReceiptName(file.name);
        setDoctorChargeReceiptFile(null);
      }
      toast.success("Receipt uploaded successfully", { id: toastId });
    } catch (error: any) {
      toast.error(error?.message || "Failed to upload receipt", { id: toastId });
    }
  };

  // Razorpay integration
  const loadScript = async (src: string) => {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = src;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    }) as Promise<boolean>;
  };

  const handleRazorpayPayment = async (overridePartialAmount?: number) => {
    try {
      // Check if we're in remaining payment flow
      const leadPaymentStatus = (currentLead as any)?.payment_status || "NOT-PAID";
      const leadPaymentType = (currentLead as any)?.payment_type;
      const leadRemainingNumRaw = Number((currentLead as any)?.remaining_amount);
      const remainingAmountBase =
        Number.isFinite(leadRemainingNumRaw) && leadRemainingNumRaw > 0
          ? leadRemainingNumRaw
          : Number(finalPrice || 0);
      const isRemainingPayment = 
        (leadPaymentStatus === "PARTIALLY_PAID" || leadPaymentStatus === "PAID") && 
        (leadPaymentType === "PARTIAL_PAYMENT" || leadPaymentType === "PAID_VIA_EMI") && 
        (currentLead as any)?.remaining_amount > 0;
      const isPayLaterRemainingPayment =
        !!(currentLead as any)?.is_direct_enrollment &&
        leadPaymentType === "PAY_LATER" &&
        (currentLead as any)?.remaining_amount > 0;
      
      // Use partialAmount if in remaining payment flow or if paymentType is partial
      const partialAmountToUse = overridePartialAmount ?? Number(partialAmount || 0);
      const total =
        overridePartialAmount !== undefined
          ? partialAmountToUse
          : ((isRemainingPayment || isPayLaterRemainingPayment || paymentType === "partial")
              ? partialAmountToUse
              : remainingAmountBase);

      if (paymentType === "full") {
        if (!remainingAmountBase || remainingAmountBase <= 0) {
          toast.error("No remaining amount available for full payment.");
          return;
        }
      }
      if ((isRemainingPayment || isPayLaterRemainingPayment || paymentType === "partial")) {
        if (!partialAmountToUse || partialAmountToUse <= 0) {
          toast.error("Enter a valid partial amount.");
          return;
        }
        if (partialAmountToUse > remainingAmountBase) {
          toast.error("Partial amount cannot be greater than remaining amount.");
          return;
        }
      }
      const toastId = toast.loading("Please wait...");

      // Create Razorpay order via Redux
      const orderResponse: any = await dispatch(createRazorpayOrder({
        amount: Number((total * 100)?.toPrecision(12)),
        category: "SCELLCARE",
      }) as any);

      if (orderResponse?.data?.id) {
        toast.success("Payment started");
        const isLoaded = await loadScript("https://checkout.razorpay.com/v1/checkout.js");
        if (!isLoaded) {
          toast.error("Razorpay SDK failed to load. Are you online?");
          return;
        }

        let razorKey = import.meta.env.VITE_RAZORPAY_KEY as string;
        try {
          const settingsRes: any = await dispatch(listUserServerSettings({ page_no: 1, per_page: 100, setting_type: "PAYMENT_GATEWAY" }) as any);
          if (settingsRes?.data?.resp && settingsRes.data.resp.length > 0) {
            const razorpaySetting = settingsRes.data.resp.find((r: any) => r.code === "RAZOR_PAY" && r.is_active);
            if (razorpaySetting) {
              for (const section of razorpaySetting.sections || []) {
                const keyField = section.fields?.find((f: any) => f.field_key === "razor_pay_key_id");
                if (keyField && keyField.value) {
                  razorKey = keyField.value;
                  break;
                }
              }
            }
          }
        } catch (error) {
          console.error("Failed to fetch payment gateway settings, falling back to env var", error);
        }
        const options: any = {
          key: razorKey,
          amount: orderResponse.data.amount,
          currency: orderResponse.data.currency,
          name: currentLead?.mother_name || '',
          description: "Payment for your order",
          order_id: orderResponse.data.id,
          handler: async (response: any) => {
            try {
              const callbackResponse: any = await dispatch(razorpayCallback({
                payment_transaction_id: orderResponse.data.id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpayOrderId: orderResponse.data.id,
                razorpaySignature: response.razorpay_signature,
              }) as any);
              if (callbackResponse?.meta?.status || callbackResponse?.success) {
                toast.success("Payment Successful!", { duration: 2000 });
                try {
                  // Determine payment_type and payment_status
                  const leadPaymentType = (currentLead as any)?.payment_type;
                  const isPayLaterDirectEnrollmentFlow =
                    isDirectEnrollmentLead && leadPaymentType === "PAY_LATER";
                  const paymentTypeValue = isPayLaterDirectEnrollmentFlow
                    ? "PAY_LATER"
                    : (paymentType === "full" ? "FULL_PAYMENT" : "PARTIAL_PAYMENT");
                  
                  const updatePayload: any = {
                    // Only include payment_type if it's missing from the current lead
                    ...(!leadPaymentType ? { payment_type: paymentTypeValue } : {}),
                  };
                  const leadStatus = (currentLead as any)?.status;
                  const leadStageIndex = stageOrder.indexOf(leadStatus);
                  const paramedicStageIndex = stageOrder.indexOf("Paramedic Assignment");
                  const canMoveToParamedic =
                    paramedicStageIndex !== -1 && (leadStageIndex === -1 || leadStageIndex < paramedicStageIndex);

                  if (paymentType === "full") {
                    // Full payment - set status to PAID and move to Paramedic Assignment
                    updatePayload.payment_status = "PAID";
                    updatePayload.remaining_amount = 0;
                    if (!isPayLaterDirectEnrollmentFlow) {
                      updatePayload.status = "Paramedic Assignment";
                    }
                  } else {
                    // Partial payment - calculate remaining_amount and move to Paramedic Assignment
                    const partialAmountValue = overridePartialAmount ?? Number(partialAmount || 0);
                    const currentRemaining = (currentLead as any)?.remaining_amount;
                    
                    // If there's already a remaining_amount, subtract from it (subsequent payment)
                    // Otherwise, subtract from finalPrice (first partial payment)
                    const baseAmount = (currentRemaining !== undefined && currentRemaining !== null && currentRemaining > 0) 
                      ? Number(currentRemaining) 
                      : remainingAmountBase;
                    
                    const newRemainingAmount = baseAmount - partialAmountValue;
                    updatePayload.remaining_amount = Math.max(0, newRemainingAmount);
                    
                    // If remaining amount becomes 0, payment is complete
                    if (updatePayload.remaining_amount === 0) {
                      updatePayload.payment_status = "PAID";
                    } else {
                      // Still has remaining amount
                      updatePayload.payment_status = "PARTIALLY_PAID";
                    }
                    // Move to Paramedic Assignment only if lead isn't already in later stages.
                    if (!isPayLaterDirectEnrollmentFlow && canMoveToParamedic) updatePayload.status = "Paramedic Assignment";
                  }

                  await (dispatch(updateScellcareLead(id!, updatePayload)) as any);
                  
                  // Set paymentCompleted for both full and partial payments
                  setPaymentCompleted(true);
                  setCurrentLead((prev) => prev ? { ...prev, ...updatePayload } : null);
                  setRemainingAmount(String(updatePayload.remaining_amount || 0));
                  if (isSalesExecutive || isAdmin) {
                    setTimeout(() => {
                      navigate(`/scellcare/workflow/${id}/paramedic`);
                    }, 500);
                  }
                  
                  if (updatePayload.payment_status === "PAID") {
                    toast.success("Payment completed successfully. Notification sent to Finance & Sales Head.");
                  } else {
                    toast.success("Partial payment successful. Remaining amount: ₹" + updatePayload.remaining_amount.toLocaleString("en-IN") + ". Notification sent to Finance & Sales Head.");
                  }
                } catch (updateError: any) {
                  console.error("Failed to update lead status:", updateError);
                  toast.error("Payment successful but failed to update status. Please refresh the page.");
                }
              } else {
                toast.error("Payment verification failed!", { duration: 2000 });
              }
            } catch (err) {
              console.error("Payment callback error:", err);
              toast.error("Payment verification failed!");
            }
          },
          prefill: {
            name: currentLead?.mother_name || '',
            email: currentLead?.email || '',
            contact: currentLead?.mobile_number || '',
          },
          theme: { color: "#4F46E5" },
          modal: { ondismiss: function() { toast.error("Payment cancelled"); } }
        };
        const rz = new (window as any).Razorpay(options);
        rz.open();
        toast.dismiss(toastId);
      } else {
        toast.dismiss(toastId);
        toast.error("Failed to initialize payment", { duration: 3000 });
      }
    } catch (error) {
      console.error("Error in Razorpay payment:", error);
      toast.error("Failed to initialize payment");
    }
  };

  const handlePayLater = async () => {
    try {
      if (!id) return;

      const leadStatus = (currentLead as any)?.status;
      const leadStageIndex = stageOrder.indexOf(leadStatus);
      const paramedicStageIndex = stageOrder.indexOf("Paramedic Assignment");
      const canMoveToParamedic =
        paramedicStageIndex !== -1 && (leadStageIndex === -1 || leadStageIndex < paramedicStageIndex);

      const totalAmount = Number(finalPrice || 0);
      const existingPaymentType = (currentLead as any)?.payment_type;
      const updatePayload: any = {
        ...(!existingPaymentType ? { payment_type: "PAY_LATER" } : {}),
        payment_status: "NOT-PAID",
        // paid_amount: 0,
        // remaining_amount: totalAmount,
      };

      if (canMoveToParamedic) {
        updatePayload.status = "Paramedic Assignment";
      }

      await (dispatch(updateScellcareLead(id, updatePayload)) as any);
      setPaymentCompleted(true);
      setCurrentLead((prev) => (prev ? ({ ...prev, ...updatePayload } as any) : prev));
      setRemainingAmount(String(totalAmount));

      if (isSalesExecutive || isAdmin) {
        setTimeout(() => {
          navigate(`/scellcare/workflow/${id}/paramedic`);
        }, 500);
      }

      toast.success("Moved to Paramedic Assignment. Payment marked as Pay Later with paid amount ₹0.");
    } catch (error: any) {
      console.error("Failed to update pay later status:", error);
      toast.error(error?.message || "Failed to proceed with Pay Later. Please try again.");
    }
  };

  const handlePaidViaEmi = async () => {
    try {
      if (!id) return;
      const newErrors: Record<string, string> = {};
      const maxEmiAmount = Number(
        (currentLead as any)?.remaining_amount ??
        (currentLead as any)?.package_amount_requested ??
        finalPrice ??
        0
      );

      if (!emiAmount || Number(emiAmount) <= 0) {
        newErrors.emiAmount = "EMI amount is required";
      } else if (Number(emiAmount) > maxEmiAmount) {
        newErrors.emiAmount = "EMI amount cannot be greater than payable amount";
      }
      if (!emiLoanId.trim()) {
        newErrors.emiLoanId = "Loan ID is required";
      }
      if (!emiDate) {
        newErrors.emiDate = "EMI date is required";
      }

      setErrors((prev) => ({ ...prev, ...newErrors }));
      if (Object.keys(newErrors).length > 0) {
        toast.error(newErrors.emiAmount || "Please fill EMI payment details");
        return;
      }

      const leadStatus = (currentLead as any)?.status;
      const leadStageIndex = stageOrder.indexOf(leadStatus);
      const paramedicStageIndex = stageOrder.indexOf("Paramedic Assignment");
      const canMoveToParamedic =
        paramedicStageIndex !== -1 && (leadStageIndex === -1 || leadStageIndex < paramedicStageIndex);

      const packageAmountRequested = Number(
        (currentLead as any)?.package_amount_requested ??
        finalPrice ??
        0
      );
      const currentRemaining = (currentLead as any)?.remaining_amount;
      const baseAmount =
        currentRemaining !== undefined &&
        currentRemaining !== null &&
        Number(currentRemaining) > 0
          ? Number(currentRemaining)
          : packageAmountRequested;

      const emiAmtNum = Number(emiAmount);
      const newRemainingAmount = Math.max(0, baseAmount - emiAmtNum);

      const existingPaymentType = (currentLead as any)?.payment_type;
      const updatePayload: any = {
        ...(!existingPaymentType ? { payment_type: "PAID_VIA_EMI" } : {}),
        payment_status: newRemainingAmount === 0 ? "PAID" : "PARTIALLY_PAID",
        paid_amount: emiAmtNum,
        remaining_amount: newRemainingAmount,
        emi_payment_details: {
          amount: emiAmtNum,
          loan_id: emiLoanId.trim(),
          date: emiDate,
        },
      };

      if (canMoveToParamedic) {
        updatePayload.status = "Paramedic Assignment";
      }

      await (dispatch(updateScellcareLead(id, updatePayload)) as any);
      setPaymentCompleted(true);
      setCurrentLead((prev) => (prev ? ({ ...prev, ...updatePayload } as any) : prev));
      setRemainingAmount(String(newRemainingAmount));

      if (isSalesExecutive || isAdmin) {
        setTimeout(() => {
          navigate(`/scellcare/workflow/${id}/paramedic`);
        }, 500);
      }

      toast.success("EMI payment saved successfully.");
    } catch (error: any) {
      console.error("Failed to save EMI payment:", error);
      toast.error(error?.message || "Failed to save EMI payment");
    }
  };

  const handleMarkTelecallingDone = async () => {
    const newErrors: Record<string, string> = {};
    const telecallingRequiredValue = (currentLead as any)?.tele_calling_required === "yes" && !(currentLead as any)?.is_direct_enrollment;

    // Validation
    if (telecallingRequiredValue) {
      // When telecalling IS required, validate base telecalling fields
      if (!phoneNumber.trim()) {
        newErrors.phoneNumber = "Phone number is required";
      } else if (!validatePhone(phoneNumber)) {
        newErrors.phoneNumber = "Phone number must be exactly 10 digits";
      }
      if (!callOutcome) {
        newErrors.callOutcome = "Call outcome is required";
      }
      if (callOutcome === "follow-up" && !followUpDate) {
        newErrors.followUpDate = "Follow-up date is required";
      }
      if (callOutcome === "rejected" && !telecallingRemarks.trim()) {
        newErrors.telecallingRemarks = "Remarks are mandatory when Rejected is selected";
      }
      if (telecallingRemarks.length > 500) {
        newErrors.telecallingRemarks = "Remarks must be 500 characters or less";
      }

      // When telecalling is required AND outcome is interested, appointment fields become mandatory
      if (callOutcome === "interested") {
        if (!salesExecutive) {
          newErrors.salesExecutive = "Sales executive allocation is required";
        }
        if (!appointmentDate) {
          newErrors.appointmentDate = "Appointment date is required";
        }
        if (!appointmentTime) {
          newErrors.appointmentTime = "Appointment time is required";
        }
        if (!appointmentPlace.trim()) {
          newErrors.appointmentPlace = "Appointment place is required";
        }
        if (!appointmentType) {
          newErrors.appointmentType = "Appointment type is required";
        }
      }
    } else {
      // When telecalling is NOT required, only the scheduling/allocation fields are mandatory
      if (!salesExecutive) {
        newErrors.salesExecutive = "Sales executive allocation is required";
      }
      // For direct enrollment leads, schedule appointment is skipped.
      if (!isDirectEnrollmentLead) {
        if (!appointmentDate) {
          newErrors.appointmentDate = "Appointment date is required";
        }
        if (!appointmentTime) {
          newErrors.appointmentTime = "Appointment time is required";
        }
        if (!appointmentPlace.trim()) {
          newErrors.appointmentPlace = "Appointment place is required";
        }
        if (!appointmentType) {
          newErrors.appointmentType = "Appointment type is required";
        }
      }
      if (telecallingRemarks.length > 500) {
        newErrors.telecallingRemarks = "Remarks must be 500 characters or less";
      }
    }
    
    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      console.log(newErrors);
      toast.error("Please fill in all required fields correctly");
      return;
    }
    
    try {
      // Build telecalling update payload (new schema)
      const payload: any = {
        call_outcome: callOutcome || undefined,
        call_remarks: telecallingRemarks || undefined,
      };

    if (telecallingRequiredValue) {
        // When telecalling is required, use callOutcome logic
        if (callOutcome === 'follow-up' && followUpDate) {
          payload.follow_up_date = format(followUpDate, "yyyy-MM-dd");
          
          // Handle follow_up_details array - always push new entry when follow-up date is updated
          const existingFollowUpDetails = Array.isArray((currentLead as any)?.follow_up_details) 
            ? [...(currentLead as any).follow_up_details] 
            : [];
          
          const newFollowUpEntry = {
            follow_up_date: format(followUpDate, "yyyy-MM-dd"),
            follow_up_updated_date: new Date().toISOString(),
            follow_up_remarks: telecallingRemarks || ""
          };
          
          // Always push new entry to the array (tracking history of follow-up updates)
          payload.follow_up_details = [...existingFollowUpDetails, newFollowUpEntry];
        }

        if (callOutcome === 'interested') {
          if (salesExecutive) {
            payload.assigned_sales_executive = Number(salesExecutive);
          }
          if (appointmentDate) {
            payload.appointment_date = format(appointmentDate, "yyyy-MM-dd");
          }
          if (appointmentTime) {
            payload.appointment_time = appointmentTime;
          }
          if (appointmentPlace) {
            payload.appointment_address = {
              full_address: appointmentPlace,
              city: currentLead?.address?.city || "",
              state: currentLead?.address?.state || "",
              postal_code: (currentLead?.address as any)?.postal_code || "",
            };
          }
          payload.status = "Sales Engagement";
          // Lead status mapping when telecalling is required and outcome is interested
          payload.lead_status = "interested";
        }
      } else {
        // When telecalling is not required, save scheduling info directly
        if (salesExecutive) {
          payload.assigned_sales_executive = Number(salesExecutive);
        }
        if (!isDirectEnrollmentLead) {
          if (appointmentDate) {
            payload.appointment_date = format(appointmentDate, "yyyy-MM-dd");
          }
          if (appointmentTime) {
            payload.appointment_time = appointmentTime;
          }
          if (appointmentType) {
            payload.appointment_type = appointmentType;
          }
          if (appointmentPlace) {
            payload.appointment_address = {
              street_no: currentLead?.address?.street_no || "",
              block: currentLead?.address?.block || "",
              area: currentLead?.address?.area || "",
              city: currentLead?.address?.city || "",
              state: currentLead?.address?.state || "",
              pincode: currentLead?.address?.pincode || "",
            };
          }
        }
        // Update status if appointment is scheduled
        if (appointmentDate || salesExecutive) {
          payload.status = "Sales Engagement";
        }

        // Lead status mapping when telecalling is NOT required
        payload.lead_status = "interested";
      }

      // If call outcome is rejected, mark overall lead status as Rejected
      if (callOutcome === "rejected") {
        payload.status = "Rejected";
        payload.lead_status = "rejected";
      }

      // Save call outcome and remarks = "Package Approval";

      // Update lead with telecalling data
      await (dispatch(updateScellcareLead(id!, payload)) as any);
       const refreshedLead: any = await (dispatch(getScellcareLead(id!)) as any);
      if (refreshedLead?.data) {
        setCurrentLead(refreshedLead.data);
      }
      setTelecallingCompleted(true);
      toast.success("Telecalling completed successfully. Notification sent to Executive and Sales Head.");
      const nextLead = refreshedLead?.data;
      if (isSalesExecutive && nextLead?.client_status === "accepted" && nextLead?.status !== "Sales Engagement") {
        navigateToTab("package");
      }
    } catch (error: any) {
      toast.error(error?.message || "Failed to save telecalling data");
    }
  };

  const handleFileUpload = async (docType: keyof typeof documents, file: File) => {
    try {
      toast.info("Uploading file...");
      
      // Upload file to microservice
      const fileLink = await uploadFile(file, 'documents');
      
      // Update state
      setDocuments(prev => ({
        ...prev,
        [docType]: {
          uploaded: true,
          file: file,
          fileLink: fileLink, // Store the GCP link
          timestamp: new Date().toLocaleString()
        }
      }));
      
      // Immediately save to database using dot notation to avoid replacing entire documents object
      const docFieldMap: Record<keyof typeof documents, string> = {
        aadhaarFather: 'documents.aadhaar_father',
        aadhaarMother: 'documents.aadhaar_mother',
        photo: 'documents.photo',
        clientAgreement: 'documents.client_agreement'
      };
      
      const updatePayload = {
        [docFieldMap[docType]]: fileLink
      };
      
      await (dispatch(updateScellcareLead(id!, updatePayload)) as any);
      
      // Clear error for this specific document on upload
      clearError(docType);
      toast.success(`${file.name} uploaded and saved successfully`);
    } catch (error: any) {
      console.error("File upload failed:", error);
      toast.error(error.message || "Failed to upload file");
    }
  };

  const handleRemoveFile = async (docType: keyof typeof documents) => {
    try {
      // Update state
      setDocuments(prev => ({
        ...prev,
        [docType]: { uploaded: false, file: null, fileLink: "", timestamp: "" }
      }));
      
      // Immediately remove from database using dot notation
      const docFieldMap: Record<keyof typeof documents, string> = {
        aadhaarFather: 'documents.aadhaar_father',
        aadhaarMother: 'documents.aadhaar_mother',
        photo: 'documents.photo',
        clientAgreement: 'documents.client_agreement'
      };
      
      const updatePayload = {
        [docFieldMap[docType]]: ""
      };
      
      await (dispatch(updateScellcareLead(id!, updatePayload)) as any);
      
      toast.info("File removed");
    } catch (error: any) {
      console.error("File removal failed:", error);
      toast.error("Failed to remove file from database");
    }
  };

  const handleProceedToParamedic = async () => {
    const newErrors: Record<string, string> = {};
    let allUploaded = true;

    // Check each document (Aadhaar Father, Aadhaar Mother, Photo, and Signed Client Agreement)
    (Object.keys(documents) as Array<keyof typeof documents>).forEach(docKey => {
        if (!documents[docKey].uploaded) {
            allUploaded = false;
            const docLabel = docKey.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
            newErrors[docKey] = `${docLabel} is required. Please upload.`;
        }
    });

    setErrors(newErrors);

    if (!allUploaded) {
        toast.error("Please upload all required documents");
        return;
    }
    
    try {
      // Generate PDF before proceeding to Technical Processing
      if (!currentLead?.client_agreement_pdf_link) {
        toast.info("Generating Client Agreement PDF...");
        setIsGeneratingPDF(true);
        try {
          const pdfResult = await fileUploadApi.generateClientAgreementPDF(id!);
          await (dispatch(updateScellcareLead(id!, {
            client_agreement_pdf_link: pdfResult.link,
          })) as any);
          toast.success("Client Agreement PDF generated successfully. Scroll to top to download agreement.");
          setCurrentLead(prev => ({
            ...prev,
            client_agreement_pdf_link: pdfResult.link,
          }));
        } catch (pdfError: any) {
          console.error("PDF generation error:", pdfError);
          toast.error("PDF generation failed, but proceeding to Technical Processing");
        } finally {
          setIsGeneratingPDF(false);
        }
      }

      await (dispatch(updateScellcareLead(id!, {
        status: "Technical Processing",
        documents: {
          aadhaar_father: documents.aadhaarFather.fileLink || undefined,
          aadhaar_mother: documents.aadhaarMother.fileLink || undefined,
          photo: documents.photo.fileLink || undefined,
        },
      })) as any);
      
      setDocumentsCompleted(true);
      setDocumentsLocked(true);
      toast.success("Proceeding to Technical Processing");
      if (isScellcareTechnical || isAdmin) {
        navigateToTab("technical-processing");
      }
    } catch (error: any) {
      toast.error(error?.message || "Failed to save documents");
    }
  };

  const handleRegenerateAgreement = async () => {
    if (!id) return;
    
    try {
      toast.info("Regenerating Client Agreement PDF...");
      setIsGeneratingPDF(true);
      
      const pdfResult = await fileUploadApi.generateClientAgreementPDF(id);
      // console.log("PDF regenerated successfully:", pdfResult);
      
      const updatePayload = { 
        client_agreement_pdf_link: pdfResult.link,
        is_client_downloaded_agreement_pdf: false
      };
      
      await (dispatch(updateScellcareLead(id, updatePayload)) as any);
      
      toast.success("Client Agreement PDF regenerated successfully. Scroll to top to download agreement.");
      
      setCurrentLead(prev => (prev ? {
        ...prev,
        ...updatePayload
      } : prev));
    } catch (error: any) {
      console.error("PDF regeneration error:", error);
      toast.error("Failed to regenerate agreement PDF");
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const handleProceedToSampleCollection = async () => {
    const newErrors: Record<string, string> = {};

    // Validation for paramedic assignment
    if (!deliveryDate) {
      newErrors.deliveryDate = "Delivery due date is required";
    }
    if (!paramedicName.trim()) {
      newErrors.paramedicName = "Paramedic name is required";
    }
    if (paramedicEmail.trim() && !validateEmail(paramedicEmail)) {
      newErrors.paramedicEmail = "Enter a valid email address";
    }
    if (!contactNumber1.trim()) {
      newErrors.contactNumber1 = "Paramedic contact number is required";
    }
    if (!doctorName.trim()) {
      newErrors.doctorName = "Doctor name is required";
    }
    if (!hospitalName.trim()) {
      newErrors.hospitalName = "Hospital name is required";
    }
    if (!kitboxNumber.trim()) {
      newErrors.kitboxNumber = "Kitbox number is required";
    } else if (!/^[a-zA-Z0-9]{12}$/.test(kitboxNumber.trim())) {
      newErrors.kitboxNumber = "Kitbox number must be 12 alphanumeric characters";
    }
    if (!timeOfDelivery.trim()) {
      newErrors.timeOfDelivery = "Time of delivery is required";
    }
    if (!sampleDispatchMethod.trim()) {
      newErrors.sampleDispatchMethod = "Sample dispatch method is required";
    } else if (!validatePhone(contactNumber1)) {
      newErrors.contactNumber1 = "Contact number 1 must be exactly 10 digits";
    }
    if (contactNumber2 && !validatePhone(contactNumber2)) {
      newErrors.contactNumber2 = "Contact number 2 must be exactly 10 digits";
    }
    
    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      toast.error("Please fill in all required fields correctly");
      return;
    }
    
    try {
      const paramedicPayload = {
        delivery_date: formatDateForApi(deliveryDate),
        hospital_name: hospitalName,
        paramedic_name: paramedicName,
        email: paramedicEmail,
        contact_number_1: contactNumber1,
        contact_number_2: contactNumber2,
        doctor_name: doctorName,
        hospital_location: hospitalLocation,
        kitbox_number: kitboxNumber,
        time_of_delivery: timeOfDelivery,
        obstetrician_name: obstetricianName,
        sample_dispatch_method: sampleDispatchMethod,
        sample_dispatch_details: sampleDispatchDetails,
        sms_sent: true,
      };

      await (dispatch(updateScellcareLead(id!, {
        status: "Sample Collection",
        paramedic_details: paramedicPayload,
      })) as any);
      
      setCurrentLead((prev) => (prev ? ({ ...prev, status: "Sample Collection", paramedic_details: paramedicPayload } as any) : prev));
      setSmsSent(true);
      setParamedicCompleted(true);
      toast.success("SMS sent to Paramedic and Client. Proceeding to Sample Collection.");
    } catch (error: any) {
      toast.error(error?.message || "Failed to save paramedic details");
    }
  };

  const handleProceedToTechnicalTeam = async () => {
    const newErrors: Record<string, string> = {};

    // Validation for sample collection
    if (!dateOfDelivery) {
      newErrors.dateOfDelivery = "Date of delivery is required";
    }
    if (!timeOfDelivery.trim()) {
      newErrors.timeOfDelivery = "Time of delivery is required";
    }
    if (!timeInterval.trim()) {
      newErrors.timeInterval = "Time interval is required";
    }
    if (!natureOfDelivery) {
      newErrors.natureOfDelivery = "Nature of delivery is required";
    }
    if (!natureOfCollection) {
      newErrors.natureOfCollection = "Nature of collection is required";
    }
    if (!sexOfBaby) {
      newErrors.sexOfBaby = "Gender of baby is required";
    }
    if (!babyWeight.trim()) {
      newErrors.babyWeight = "Baby weight is required";
    } else {
        // Additional check for the format XX.XXXX
        const weightRegex = /^\d{1,2}(\.\d{1,4})?$/;
        if (!weightRegex.test(babyWeight)) {
            newErrors.babyWeight = "Format must be XX.XXXX (e.g., 3.2500 or 10.5)";
        }
    }
    if (!deliveryHospitalName.trim()) {
      newErrors.deliveryHospitalName = "Delivery hospital name is required";
    }
    if (!hospitalCity.trim()) {
      newErrors.hospitalCity = "Hospital name & city is required";
    }
    
    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      toast.error("Please fill in all required fields correctly");
      return;
    }
    
    try {
      const payload: any = {
        status: "Documents",
        sample_collection: {
          date_of_delivery: formatDateForApi(dateOfDelivery),
          time_of_delivery: timeOfDelivery,
          time_interval: timeInterval,
          nature_of_delivery: natureOfDelivery,
          nature_of_collection: natureOfCollection,
          sex_of_baby: sexOfBaby,
          baby_weight: babyWeight,
          hospital_name: deliveryHospitalName,
          hospital_city: hospitalCity,
        },
      };

      // Only include sample_collected_date_time when current status is "Sample Collection"
      if (currentLead?.status === "Sample Collection") {
        payload.sample_collected_date_time = new Date().toISOString();
      }

      await (dispatch(updateScellcareLead(id!, payload)) as any);
      
      setCurrentLead((prev) => (prev ? ({ ...prev, ...payload } as any) : prev));
      setSampleCollectionCompleted(true);
      toast.success("Sample collection data saved. Proceeding to Documents.");
      if (isScellcareLead || isAdmin) {
        navigateToTab("documents");
      } else if (isScellcareTechnical && documentsCompleted) {
        navigateToTab("technical-processing");
      }
    } catch (error: any) {
      toast.error(error?.message || "Failed to save sample collection data");
    }
  };

  // Handler for Baby Weight input change
  const handleBabyWeightChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Allow only numbers and a single decimal point
    // Limit digits before decimal to 2, and after decimal to 4
    const regex = /^\d{0,2}(\.\d{0,4})?$/; 
    
    if (value === "" || regex.test(value)) {
        setBabyWeight(value);
        clearError("babyWeight");
    }
  };

  const handleSaveTechnicalData = async () => {
    const newErrors: Record<string, string> = {};

    // Validation for technical data
    if (!motherName.trim()) {
      newErrors.motherName = "Mother name is required";
    } else if (motherName.length > 100) {
      newErrors.motherName = "Mother name must be 100 characters or less";
    }
    if (!fatherName.trim()) {
      newErrors.fatherName = "Father name is required";
    } else if (fatherName.length > 100) {
      newErrors.fatherName = "Father name must be 100 characters or less";
    }
    if (!sampleProcessedDate) {
      newErrors.sampleProcessedDate = "Sample processed date is required";
    }
    if (!sampleReceivedDate) {
      newErrors.sampleReceivedDate = "Sample received date is required";
    }
    if (!cd34CellCount.trim()) {
      newErrors.cd34CellCount = "CD34+ cell count is required";
    }
    if (!cd34Viability.trim()) {
      newErrors.cd34Viability = "CD34+ viability is required";
    }
    if (!cryopreservationDate) {
      newErrors.cryopreservationDate = "Cryopreservation date is required";
    }
    
    // Validate cryopreservation remarks if more than 72 hours from sample_collected_date_time
    // Only check if status is "Technical Processing" and sample_collected_date_time exists
    if (currentLead?.status === "Technical Processing" && (currentLead as any)?.sample_collected_date_time && cryopreservationDate) {
      const seventyTwoHours = 72 * 60 * 60 * 1000;
      const sampleCollectedDateTime = new Date((currentLead as any).sample_collected_date_time);
      const currentTime = new Date();
      
      // Check if current time is more than 72 hours from sample_collected_date_time
      const timeDiffFromCollection = currentTime.getTime() - sampleCollectedDateTime.getTime();
      const isCurrentTimeMoreThan72Hrs = timeDiffFromCollection > seventyTwoHours;
      
      // Check if selected cryopreservation date is more than 72 hours from sample_collected_date_time
      const selectedDateStart = new Date(cryopreservationDate);
      selectedDateStart.setHours(0, 0, 0, 0);
      const collectionDateStart = new Date(sampleCollectedDateTime);
      collectionDateStart.setHours(0, 0, 0, 0);
      const dateDiff = selectedDateStart.getTime() - collectionDateStart.getTime();
      const isSelectedDateMoreThan72Hrs = dateDiff > seventyTwoHours;
      
      if ((isCurrentTimeMoreThan72Hrs || isSelectedDateMoreThan72Hrs) && !cryopreservationRemarks.trim()) {
        newErrors.cryopreservationRemarks = "Remarks are required when cryopreservation is more than 72 hours from sample collection date";
      }
    }
    
    if (!cryopreservationExpiry.trim()) {
      newErrors.cryopreservationExpiry = "Cryopreservation expiry is required";
    }
    if (!hivTest) {
      newErrors.hivTest = "HIV test result is required";
    }
    if (!hbsagTest) {
      newErrors.hbsagTest = "HBsAg test result is required";
    }
    if (!hcvTest) {
      newErrors.hcvTest = "HCV test result is required";
    }
    if (!vdrlTest) {
      newErrors.vdrlTest = "VDRL test result is required";
    }
    if (!cmvIgMTest) {
      newErrors.cmvIgMTest = "CMV IgM test result is required";
    }
    if (!htlvTest) {
      newErrors.htlvTest = "HTLV test result is required";
    }
    if (!malariaTest) {
      newErrors.malariaTest = "Malaria test result is required";
    }
    if (!preSterilityTest) {
      newErrors.preSterilityTest = "Pre sterility test result is required";
    }
    if (!postSterilityTest) {
      newErrors.postSterilityTest = "Post sterility test result is required";
    }
    if (!totalCellCount.trim()) {
      newErrors.totalCellCount = "Total cell count is required";
    }
    if (!collectedVolume.trim()) {
      newErrors.collectedVolume = "Collected volume is required";
    }
    if (!finalStorageVolume.trim()) {
      newErrors.finalStorageVolume = "Final storage volume is required";
    }
    if (!storagePlan.trim()) {
      newErrors.storagePlan = "Storage plan is required";
    }
    if (!storageTankNo.trim()) {
      newErrors.storageTankNo = "Storage tank number is required";
    }
    if (!storageQuadrantNo.trim()) {
      newErrors.storageQuadrantNo = "Storage quadrant number is required";
    }
    if (!storageFrameNo.trim()) {
      newErrors.storageFrameNo = "Storage frame number is required";
    }
    if (!storageSlotNo.trim()) {
      newErrors.storageSlotNo = "Storage slot number is required";
    }
    
    // Validation for new sample reception fields
    if (!sampleReceivedDateTime.trim()) {
      newErrors.sampleReceivedDateTime = "Sample received date and time is required";
    }
    if (!receivedBy.trim()) {
      newErrors.receivedBy = "Received by is required";
    } else if (receivedBy.length > 100) {
      newErrors.receivedBy = "Received by name must be 100 characters or less";
    }
    if (!sourceReceivedBy.trim()) {
      newErrors.sourceReceivedBy = "Source received by is required";
    } else if (sourceReceivedBy.length > 100) {
      newErrors.sourceReceivedBy = "Source received by name must be 100 characters or less";
    }
    if (!kitboxTemperature.trim()) {
      newErrors.kitboxTemperature = "Kitbox temperature is required";
    }
    if (!kitboxNumber.trim()) {
      newErrors.kitboxNumber = "Kitbox number is required";
    } else if (!/^[a-zA-Z0-9]{12}$/.test(kitboxNumber.trim())) {
      newErrors.kitboxNumber = "Kitbox number must be 12 alphanumeric characters";
    }
    if (!sampleStatus) {
      newErrors.sampleStatus = "Sample status (Accepted/Rejected) is required";
    }
    // Contents section mandatory
    const hasAnyContent = bloodBag || gelPacks || cordTissue || maternalBlood || checklistDulyFilled || edta || serumVial;
    if (!hasAnyContent) {
      newErrors.contents = "At least one content item must be selected";
    }
    if (!receivedVolume.trim()) {
      newErrors.receivedVolume = "Received volume is required";
    } else if (receivedVolume.length > 50) {
      newErrors.receivedVolume = "Received volume must be 50 characters or less";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      toast.error("Please fill in all required fields correctly");
      return;
    }
    
    try {
      await (dispatch(updateScellcareLead(id!, {
        mother_name: motherName,
        father_name: fatherName,
        sample_processed_date: formatDateForApi(sampleProcessedDate),
        sample_received_date: formatDateForApi(sampleReceivedDate),
        technical_processing: {
          cd34_cell_count: cd34CellCount,
          cd34_viability: cd34Viability,
          cryopreservation_date: formatDateForApi(cryopreservationDate),
          cryopreservation_remarks: cryopreservationRemarks || undefined,
          cryopreservation_expiry: cryopreservationExpiry,
          hiv_test: hivTest,
          hbsag_test: hbsagTest,
          hcv_test: hcvTest,
          vdrl_test: vdrlTest,
          cmv_igm_test: cmvIgMTest,
          htlv_test: htlvTest,
          interpretation_remarks: interpretationRemarks || undefined,
          malaria_test: malariaTest,
          pre_sterility_test: preSterilityTest,
          post_sterility_test: postSterilityTest,
          total_cell_count: totalCellCount,
          collected_volume: collectedVolume,
          final_storage_volume: finalStorageVolume,
          storage_plan: storagePlan,
          storage_tank_no: storageTankNo,
          storage_quadrant_no: storageQuadrantNo,
          storage_frame_no: storageFrameNo,
          storage_slot_no: storageSlotNo,
          // Sample reception fields
          sample_received_date_time: sampleReceivedDateTime,
          received_by: receivedBy,
          source_received_by: sourceReceivedBy,
          kitbox_temperature: kitboxTemperature,
          kitbox_number: kitboxNumber || undefined,
          // Contents fields
          blood_bag: bloodBag,
          gel_packs: gelPacks,
          cord_tissue: cordTissue,
          maternal_blood: maternalBlood,
          checklist_duly_filled: checklistDulyFilled,
          edta,
          serum_vial: serumVial,
          sample_status: sampleStatus,
          received_volume: receivedVolume || undefined,
          report_generated: false,
        },
      })) as any);
      const refreshedLead: any = await (dispatch(getScellcareLead(id!)) as any);
      if (refreshedLead?.data) {
        setCurrentLead(refreshedLead.data);
      }
      technicalEditOverrideRef.current = false;
      setTechnicalDataSaved(true);
      setTechnicalDataSaved(true);
      toast.success("Technical data saved successfully");
    } catch (error: any) {
      toast.error(error?.message || "Failed to save technical data");
    }
  };

  const handleGeneratePDF = async () => {
    if (!id) return;
    try {
      setReportLink(null);
      const response: any = await (dispatch(generateScellcareLeadReport(id)) as any);
      const link = response?.data?.link || response?.link;
      if (link) {
        setReportLink(link);
      }
      const updatedTechnicalProcessing = {
        ...(currentLead?.technical_processing || {}),
        report_generated: true,
        ...(link ? { report_link: link } : {}),
      };
      const updatePayload: any = {
        status: "Generated PDF",
        // technical_processing: updatedTechnicalProcessing,
      };
      if (link) {
        updatePayload.technical_report_link = link;
      }
      await (dispatch(updateScellcareLead(id!, updatePayload)) as any);
      setCurrentLead((prev) =>
        prev
          ? {
              ...prev,
              status: "Generated PDF",
              // technical_processing: updatedTechnicalProcessing,
              ...(link ? { technical_report_link: link } : {}),
            }
          : prev
      );
      technicalEditOverrideRef.current = false;
      setReportGenerated(true);
      toast.success("Report generated successfully - Sent to sales and client");
    } catch (error: any) {
      toast.error(error?.message || "Failed to generate report");
    }
  };

  /** Optional package-stage charges for BE; validates ONLINE like TransVidhan payment step. */
  const buildOptionalPackageChargePayload = async (): Promise<{ partial: Record<string, unknown>; error: string | null }> => {
    const partial: Record<string, unknown> = {};

    const validateOnline = (
      label: string,
      mode: "" | "CASH" | "ONLINE",
      amount: string,
      txn: string,
      date: string,
      time: string,
    ): string | null => {
      if (mode !== "ONLINE") return null;
      if (!txn.trim()) return `${label}: transaction ID is required for online payment.`;
      if (!date || !time) return `${label}: transaction date and time are required for online payment.`;
      const amtNum = Number(amount || 0);
      const negotiatedBase = Number(finalPrice || 0);
      if (!amount.trim() || (amtNum <= 0 && negotiatedBase > 0)) {
        return `${label}: amount is required and must be greater than 0 for online payment.`;
      }
      return null;
    };
    const validateCash = (
      label: string,
      mode: "" | "CASH" | "ONLINE",
      amount: string,
    ): string | null => {
      if (mode !== "CASH") return null;
      const amtNum = Number(amount || 0);
      const negotiatedBase = Number(finalPrice || 0);
      if (!amount.trim() || (amtNum <= 0 && negotiatedBase > 0)) {
        return `${label}: amount is required and must be greater than 0 for cash payment.`;
      }
      return null;
    };

    let err = validateOnline(
      "Initial payment",
      initialChargeMode,
      initialChargeAmount,
      initialChargeTxnId,
      initialChargeDate,
      initialChargeTime,
    );
    if (err) return { partial: {}, error: err };
    err = validateCash("Initial payment", initialChargeMode, initialChargeAmount);
    if (err) return { partial: {}, error: err };
    err = validateOnline(
      "Doctor collection charges",
      doctorChargeMode,
      doctorChargeAmount,
      doctorChargeTxnId,
      doctorChargeDate,
      doctorChargeTime,
    );
    if (err) return { partial: {}, error: err };
    err = validateCash("Doctor collection charges", doctorChargeMode, doctorChargeAmount);
    if (err) return { partial: {}, error: err };

    let initReceipt = initialChargeReceiptLink;
    if (initialChargeMode === "ONLINE" && initialChargeReceiptFile) {
      try {
        initReceipt = await uploadFile(initialChargeReceiptFile, "documents");
        setInitialChargeReceiptLink(initReceipt);
        setInitialChargeReceiptFile(null);
        setInitialChargeReceiptName("");
      } catch (e: any) {
        return { partial: {}, error: e?.message || "Failed to upload initial payment receipt" };
      }
    }

    let docReceipt = doctorChargeReceiptLink;
    if (doctorChargeMode === "ONLINE" && doctorChargeReceiptFile) {
      try {
        docReceipt = await uploadFile(doctorChargeReceiptFile, "documents");
        setDoctorChargeReceiptLink(docReceipt);
        setDoctorChargeReceiptFile(null);
        setDoctorChargeReceiptName("");
      } catch (e: any) {
        return { partial: {}, error: e?.message || "Failed to upload doctor collection receipt" };
      }
    }

    if (initialChargeMode === "CASH") {
      const paymentAmount =
        initialChargeAmount.trim() && Number(initialChargeAmount) > 0
          ? Number(initialChargeAmount)
          : undefined;
      partial.initial_payment_mode = "CASH";
      partial.initial_payment_details = {
        payment_mode: "CASH",
        ...(paymentAmount != null ? { payment_amount: paymentAmount } : {}),
      };
    } else if (initialChargeMode === "ONLINE") {
      partial.initial_payment_mode = "ONLINE";
      partial.initial_payment_details = {
        payment_mode: "ONLINE",
        payment_amount: Number(initialChargeAmount),
        payment_transaction_id: initialChargeTxnId.trim(),
        payment_transaction_datetime: `${initialChargeDate}T${initialChargeTime}:00.000Z`,
        ...(initReceipt ? { payment_receipt_link: initReceipt } : {}),
      };
    }

    if (doctorChargeMode === "CASH") {
      const paymentAmount =
        doctorChargeAmount.trim() && Number(doctorChargeAmount) > 0
          ? Number(doctorChargeAmount)
          : undefined;
      partial.doctor_collection_charge_mode = "CASH";
      partial.doctor_collection_charge_payment_details = {
        payment_mode: "CASH",
        ...(paymentAmount != null ? { payment_amount: paymentAmount } : {}),
      };
    } else if (doctorChargeMode === "ONLINE") {
      partial.doctor_collection_charge_mode = "ONLINE";
      partial.doctor_collection_charge_payment_details = {
        payment_mode: "ONLINE",
        payment_amount: Number(doctorChargeAmount),
        payment_transaction_id: doctorChargeTxnId.trim(),
        payment_transaction_datetime: `${doctorChargeDate}T${doctorChargeTime}:00.000Z`,
        ...(docReceipt ? { payment_receipt_link: docReceipt } : {}),
      };
    }

    return { partial, error: null };
  };

  const handleSendForApproval = async () => {
    if (!isSalesExecutive) {
      toast.error("Only Sales Executive can update package approval.");
      return;
    }
    const newErrors: Record<string, string> = {};

    if (!packageType) {
      newErrors.packageType = "Package type is required";
    }
    const finalPriceNum = Number(finalPrice || 0);
    if (finalPrice === "" || isNaN(finalPriceNum) || finalPriceNum < 0) {
      newErrors.finalPrice = "Valid final price is required";
    }

    setErrors(newErrors);
    
    if (Object.keys(newErrors).length > 0) {
      toast.error("Please fill in all required fields correctly");
      return;
    }

    try {
      const { partial: optionalCharges, error: optErr } = await buildOptionalPackageChargePayload();
      if (optErr) {
        toast.error(optErr);
        return;
      }

      const pkgAmount = Number(selectedPackageAmount ?? 0);
      const requested = Number(finalPrice || pkgAmount);
      const approvalPayload: any = {
        payment_package: packageType,
        package_amount: pkgAmount,
        package_amount_requested: requested,
        amount_approval_status: "PENDING",
        ...optionalCharges,
      };
      await (dispatch(updateScellcareLead(id!, approvalPayload) as any) as any);
      setCurrentLead((prev) => (prev ? ({ ...prev, ...optionalCharges } as any) : prev));
      setAmountApprovalStatus("PENDING");
      setIsEditingPackage(false); // Exit edit mode when sending for approval
      toast.success("Package details sent to Sales Head for approval");
    } catch (error: any) {
      toast.error(error?.message || "Failed to send for approval");
    }
  };

  const handleApprove = async () => {
    if (!isSalesExecutive) {
      toast.error("Only Sales Executive can finalize package details.");
      return;
    }
    const newErrors: Record<string, string> = {};

    if (!packageType) {
      newErrors.packageType = "Package type is required";
    }
    const finalPriceNum = Number(finalPrice || 0);
    if (finalPrice === "" || isNaN(finalPriceNum) || finalPriceNum < 0) {
      newErrors.finalPrice = "Valid final price is required";
    } else if (selectedPackageAmount !== undefined && finalPriceNum > Number(selectedPackageAmount)) {
      newErrors.finalPrice = "Amount cannot be greater than the package amount";
    }

    setErrors(newErrors);
    
    if (Object.keys(newErrors).length > 0) {
      toast.error("Please fill in all required fields correctly");
      return;
    }
    
    try {
      const { partial: optionalCharges, error: optErr } = await buildOptionalPackageChargePayload();
      if (optErr) {
        toast.error(optErr);
        return;
      }

      // Check if package fields are missing from current lead
      const hasPackageAmount = (currentLead as any)?.package_amount !== undefined && (currentLead as any)?.package_amount !== null;
      const hasPackageAmountRequested = (currentLead as any)?.package_amount_requested !== undefined && (currentLead as any)?.package_amount_requested !== null;
      const hasPaymentPackage = (currentLead as any)?.payment_package !== undefined && (currentLead as any)?.payment_package !== null && (currentLead as any)?.payment_package !== "";

      const negotiatedBase = finalPriceNum;
      const remainingAfterCharges = Math.max(
        0,
        negotiatedBase - initialChargeDeduction - doctorChargeDeduction
      );

      const updatePayload: any = {
        status: remainingAfterCharges === 0 ? "Paramedic Assignment" : "Payment",
        remaining_amount: remainingAfterCharges,
        ...optionalCharges,
      };

      if (remainingAfterCharges === 0) {
        updatePayload.payment_status = "PAID";
        updatePayload.payment_type = "EARLY_PAYMENT";
      }

      // Only include fields if they're missing from the current lead
      if (!hasPaymentPackage) {
        updatePayload.payment_package = packageType;
      }
      if (!hasPackageAmount && selectedPackageAmount !== undefined) {
        updatePayload.package_amount = Number(selectedPackageAmount);
      }
      if (!hasPackageAmountRequested) {
        updatePayload.package_amount_requested = Number(finalPrice);
      }

      await (dispatch(updateScellcareLead(id!, updatePayload)) as any);

      setCurrentLead((prev) => (prev ? ({ ...prev, ...updatePayload } as any) : prev));
      setApprovalStatus("approved");
      setAmountApprovalStatus("APPROVED");
      setPackageCompleted(true);
      setIsEditingPackage(false); // Exit edit mode when proceeding to payment
      toast.success("Package approved successfully");
      navigateToTab("payment");
    } catch (error: any) {
      toast.error(error?.message || "Failed to approve package");
    }
  };

  const handleInitiatePayment = async () => {
    const newErrors: Record<string, string> = {};

    // Validation for payment
    if (!paymentMethod) {
      newErrors.paymentMethod = "Payment method is required";
    }
    if (!paymentType) {
      newErrors.paymentType = "Payment type is required";
    }
    if (paymentType === "partial") {
      if (!partialAmount || Number(partialAmount) <= 0) {
        newErrors.partialAmount = "Valid partial amount is required";
      } else if (Number(partialAmount) >= Number(finalPrice)) {
        newErrors.partialAmount = "Partial amount must be less than the final price";
      }
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      toast.error("Please fill in all required fields correctly");
      return;
    }

    const newPayment = {
      date: new Date().toLocaleDateString(),
      mode: paymentMethod,
      amount: paymentType === "full" ? finalPrice : partialAmount,
      status: "Completed"
    };

    setPaymentHistory([...paymentHistory, newPayment]);
    
    try {
      if (paymentType === "full") {
        await (dispatch(updateScellcareLead(id!, {
          status: "Paramedic Assignment",
        })) as any);
        
        setPaymentCompleted(true);
        setTransactionId(`TXN${Date.now()}`);
        setPaymentDate(new Date());
        toast.success("Payment completed successfully. Notification sent to Finance & Sales Head.");
      } else {
        setPartialAmount(""); // Clear partial amount after submission
        toast.success("Partial payment recorded. Remaining amount pending.");
      }
    } catch (error: any) {
      toast.error(error?.message || "Failed to process payment");
    }
  };

  const handleSaveDraft = async () => {
    try {
      // Build draft payload - save current form data without validation
      const payload: any = {};
      
      // Save phone number if entered
      if (phoneNumber.trim()) {
        payload.mobile_number = phoneNumber.trim();
      }
      
      // Save call outcome if selected
      if (callOutcome) {
        payload.call_outcome = callOutcome;
      }
      
      // Save call remarks if entered
      if (telecallingRemarks.trim()) {
        payload.call_remarks = telecallingRemarks.trim();
      }
      
      // Save follow-up date if selected and call outcome is follow-up
      if (callOutcome === 'follow-up' && followUpDate) {
        payload.follow_up_date = format(followUpDate, "yyyy-MM-dd");
      }
      
      // Save sales executive if selected (for interested leads)
      if (callOutcome === 'interested' && salesExecutive) {
        payload.assigned_sales_executive = Number(salesExecutive);
      }
      
      // Save appointment details if entered (for interested leads, except direct enrollment)
      if (callOutcome === 'interested' && !isDirectEnrollmentLead) {
        if (appointmentDate) {
          payload.appointment_date = format(appointmentDate, "yyyy-MM-dd");
        }
        if (appointmentTime) {
          payload.appointment_time = appointmentTime;
        }
        if (appointmentType) {
          payload.appointment_type = appointmentType;
        }
        if (appointmentPlace) {
          payload.appointment_address = {
            street_no: currentLead?.address?.street_no || "",
            block: currentLead?.address?.block || "",
            area: currentLead?.address?.area || "",
            city: currentLead?.address?.city || "",
            state: currentLead?.address?.state || "",
            pincode: currentLead?.address?.pincode || "",
          };
        }
      }
      
      // Only update if there's data to save
      if (Object.keys(payload).length > 0) {
        await (dispatch(updateScellcareLead(id!, payload)) as any);
        const refreshedLead: any = await (dispatch(getScellcareLead(id!)) as any);
        if (refreshedLead?.data) {
          setCurrentLead(refreshedLead.data);
        }
        toast.success("Draft saved successfully");
      } else {
        toast.info("No data to save");
      }
    } catch (error: any) {
      toast.error(error?.message || "Failed to save draft");
    }
  };

  const navigateToTab = (tab: WorkflowTabKey) => {
    if (!id) return;
    navigate(`/scellcare/workflow/${id}/${tab}`, { state: location.state });
  };

  const showTelecallingTab = useMemo(() => {
    if (!currentLead) return false;
    const hasAcceptedRejectedBanner =
      isSalesExecutive &&
      telecallingCompleted &&
      Boolean((currentLead as any)?.assigned_sales_executive) &&
      ((currentLead as any)?.client_status === "accepted" ||
        (currentLead as any)?.client_status === "rejected");
    const hasRejectedCard = (isScellcareLead || isSalesExecutive) && isLeadRejected;
    const hasClientStatusCard =
      isSalesExecutive &&
      telecallingCompleted &&
      Boolean((currentLead as any)?.assigned_sales_executive) &&
      (currentLead as any)?.client_status !== "accepted" &&
      (currentLead as any)?.client_status !== "rejected" &&
      currentLead?.status !== "Rejected";
    const hasLeadWaitingNew =
      isScellcareLead &&
      currentLead?.status === "new" &&
      ((currentLead as any)?.tele_calling_required === "yes" ||
        (currentLead as any)?.tele_calling_required === "no");
    const hasLeadWaitingSalesEngagement =
      isScellcareLead && currentLead?.status === "Sales Engagement";
    const hasLeadWaitingPackageApproval =
      isScellcareLead && currentLead?.status === "Package Approval";
    const hasExecWaitingNew =
      isSalesExecutive &&
      currentLead?.status === "new" &&
      !telecallingCompleted &&
      !isLeadCreatedBySalesExecutive;
    const hasViewerWaiting =
      canViewCompletedStages &&
      (currentLead?.status === "new" || currentLead?.status === "Telecalling & Sales");

    return Boolean(
      shouldShowTelecalling ||
        hasAcceptedRejectedBanner ||
        hasRejectedCard ||
        hasClientStatusCard ||
        hasLeadWaitingNew ||
        hasLeadWaitingSalesEngagement ||
        hasLeadWaitingPackageApproval ||
        hasExecWaitingNew ||
        hasViewerWaiting
    );
  }, [
    currentLead,
    isSalesExecutive,
    telecallingCompleted,
    isScellcareLead,
    isLeadRejected,
    shouldShowTelecalling,
    isLeadCreatedBySalesExecutive,
    canViewCompletedStages,
  ]);

  const showPackageTab = useMemo(() => {
    if (!currentLead) return false;
    const currentStatus = String(currentLead?.status || "").trim().toLowerCase();
    const hasPackageSelectionCard = (() => {
      if (currentLead?.status === "Sales Engagement") return false;
      if (isSalesExecutive) {
        return telecallingCompleted && (currentLead as any)?.client_status === "accepted";
      }
      if (isScellcareLead) {
        return currentStatus !== "package approval" && packageCompleted;
      }
      if (isAdmin) {
        return adminStageVisibility.package;
      }
      if (canViewCompletedStages) {
        return packageCompleted;
      }
      return false;
    })();
    const hasExecStatusCard =
      isSalesExecutive &&
      telecallingCompleted &&
      (currentLead as any)?.client_status === "accepted" &&
      (currentStatus === "payment" || currentStatus === "documents");
    const hasSalesHeadApproval =
      isSalesHead &&
      Boolean((currentLead as any)?.package_amount) &&
      Boolean((currentLead as any)?.package_amount_requested) &&
      Boolean((currentLead as any)?.payment_package) &&
      Number((currentLead as any)?.package_amount || 0) !== Number((currentLead as any)?.package_amount_requested || 0);

    return Boolean(hasPackageSelectionCard || hasExecStatusCard || hasSalesHeadApproval);
  }, [
    currentLead,
    isSalesExecutive,
    telecallingCompleted,
    isScellcareLead,
    packageCompleted,
    isAdmin,
    adminStageVisibility.package,
    canViewCompletedStages,
    isSalesHead,
  ]);

  const showPaymentTab = useMemo(() => {
    if (!currentLead) return false;
    return Boolean(
      (isScellcareLead && packageCompleted) ||
        adminStageVisibility.payment ||
        (isSalesExecutive && packageCompleted) ||
        (isAdmin && isDirectEnrollmentLead && packageCompleted) ||
        (canViewCompletedStages && paymentCompleted)
    );
  }, [
    currentLead,
    isScellcareLead,
    packageCompleted,
    adminStageVisibility.payment,
    isSalesExecutive,
    isAdmin,
    isDirectEnrollmentLead,
    canViewCompletedStages,
    paymentCompleted,
  ]);

  const showDocumentsTab = useMemo(() => {
    if (!currentLead) return false;
    return Boolean(
      (isScellcareLead && sampleCollectionCompleted) ||
        adminStageVisibility.documents ||
        (canViewCompletedStages && documentsCompleted)
    );
  }, [
    currentLead,
    isScellcareLead,
    sampleCollectionCompleted,
    adminStageVisibility.documents,
    canViewCompletedStages,
    documentsCompleted,
  ]);

  const showParamedicTab = useMemo(() => {
    if (!currentLead) return false;
    return Boolean(
      (isSalesExecutive && paymentCompleted) ||
        adminStageVisibility.paramedic ||
        (canViewCompletedStages && paramedicCompleted)
    );
  }, [
    currentLead,
    isSalesExecutive,
    paymentCompleted,
    adminStageVisibility.paramedic,
    canViewCompletedStages,
    paramedicCompleted,
  ]);

  const showSampleCollectionTab = useMemo(() => {
    if (!currentLead) return false;
    return Boolean(
      (isScellcareTechnical && paramedicCompleted) ||
        adminStageVisibility.sample ||
        (canViewCompletedStages && sampleCollectionCompleted)
    );
  }, [
    currentLead,
    isScellcareTechnical,
    paramedicCompleted,
    adminStageVisibility.sample,
    canViewCompletedStages,
    sampleCollectionCompleted,
  ]);

  const showTechnicalProcessingTab = useMemo(() => {
    if (!currentLead) return false;
    return Boolean(
      (isScellcareTechnical && sampleCollectionCompleted && documentsCompleted) ||
        adminStageVisibility.technical ||
        (canViewCompletedStages && technicalDataSaved)
    );
  }, [
    currentLead,
    isScellcareTechnical,
    sampleCollectionCompleted,
    documentsCompleted,
    adminStageVisibility.technical,
    canViewCompletedStages,
    technicalDataSaved,
  ]);

  const visibleTabs = useMemo(() => {
    const visibilityMap: Record<WorkflowTabKey, boolean> = {
      "telecalling": showTelecallingTab,
      "package": showPackageTab,
      "payment": showPaymentTab,
      "paramedic": showParamedicTab,
      "sample-collection": showSampleCollectionTab,
      "documents": showDocumentsTab,
      "technical-processing": showTechnicalProcessingTab,
    };
    const completedMap: Record<WorkflowTabKey, boolean> = {
      "telecalling": telecallingCompleted,
      "package": packageCompleted,
      "payment": paymentCompleted,
      "paramedic": paramedicCompleted,
      "sample-collection": sampleCollectionCompleted,
      "documents": documentsCompleted,
      "technical-processing": reportGenerated,
    };
    return WORKFLOW_TABS.filter((tab) => visibilityMap[tab.key]).map((tab) => ({
      ...tab,
      completed: completedMap[tab.key],
    }));
  }, [
    showTelecallingTab,
    showPackageTab,
    showPaymentTab,
    showParamedicTab,
    showSampleCollectionTab,
    showDocumentsTab,
    showTechnicalProcessingTab,
    telecallingCompleted,
    packageCompleted,
    paymentCompleted,
    paramedicCompleted,
    sampleCollectionCompleted,
    documentsCompleted,
    reportGenerated,
  ]);

  const resolveDefaultTab = (): WorkflowTabKey => {
    const hasParamedicDetails = hasNonEmptyRecord((currentLead as any)?.paramedic_details);
    const hasSampleData = hasNonEmptyRecord((currentLead as any)?.sample_collection);

    if (paymentCompleted && !hasParamedicDetails && visibleTabs.some((t) => t.key === "paramedic")) {
      return "paramedic";
    }
    if (hasParamedicDetails && !hasSampleData && visibleTabs.some((t) => t.key === "sample-collection")) {
      return "sample-collection";
    }

    const sectionParam = searchParams.get("section");
    const mappedFromParam = sectionParam ? SECTION_STATUS_TO_TAB[sectionParam] : undefined;
    if (mappedFromParam && visibleTabs.some((t) => t.key === mappedFromParam)) {
      return mappedFromParam;
    }
    const mappedFromStatus = currentLead?.status ? SECTION_STATUS_TO_TAB[currentLead.status] : undefined;
    if (mappedFromStatus && visibleTabs.some((t) => t.key === mappedFromStatus)) {
      return mappedFromStatus;
    }
    const firstIncomplete = visibleTabs.find((t) => !t.completed);
    if (firstIncomplete) return firstIncomplete.key;
    return visibleTabs[visibleTabs.length - 1]?.key || "telecalling";
  };

  const value = {
    id,
    navigate,
    searchParams,
    dispatch,
    currentLead,
    setCurrentLead,
    isLoadingLead,
    setIsLoadingLead,
    isCompletionSynced,
    leadError,
    setLeadError,
    isGeneratingPDF,
    setIsGeneratingPDF,
    currentStageIndex,
    normalizedLeadStageIndex,
    telecallingRef,
    packageRef,
    paymentRef,
    documentsRef,
    paramedicRef,
    sampleCollectionRef,
    technicalProcessingRef,
    errors,
    setErrors,
    telecallingCompleted,
    setTelecallingCompleted,
    salesEngagementCompleted,
    setSalesEngagementCompleted,
    packageCompleted,
    setPackageCompleted,
    paymentCompleted,
    setPaymentCompleted,
    documentsCompleted,
    setDocumentsCompleted,
    paramedicCompleted,
    setParamedicCompleted,
    sampleCollectionCompleted,
    setSampleCollectionCompleted,
    reportGenerated,
    setReportGenerated,
    reportGenerationLoading,
    reportInfo,
    reportLink,
    setReportLink,
    showRemainingPaymentDialog,
    setShowRemainingPaymentDialog,
    technicalEditOverrideRef,
    isTechnicalViewMode,
    remainingAmountValue,
    hasRemainingPaymentDue,
    handleViewReportClick,
    handleDownloadAgreementClick,
    userRole,
    currentUserId,
    isScellcareLead,
    isSalesExecutive,
    isLeadCreatedBySalesExecutive,
    isSalesHead,
    isCounsellor,
    isTerritoryManager,
    canViewCompletedStages,
    isScellcareTechnical,
    isAdmin,
    isLeadRejected,
    shouldShowTelecalling,
    telecallingRequired,
    isDirectEnrollmentLead,
    canUseDirectEnrollmentPaymentOptions,
    shouldShowOnlyDirectEnrollmentPaymentOptionsForRole,
    technicalDataSaved,
    setTechnicalDataSaved,
    adminStageVisibility,
    canEditDocuments,
    agreementFullySignedOnLead,
    canNavigateToAgreement,
    phoneNumber,
    setPhoneNumber,
    callOutcome,
    setCallOutcome,
    followUpDate,
    setFollowUpDate,
    salesExecutive,
    setSalesExecutive,
    selectedExecutiveName,
    setSelectedExecutiveName,
    selectedExecutivePackages,
    setSelectedExecutivePackages,
    telecallingRemarks,
    setTelecallingRemarks,
    showScheduleModal,
    setShowScheduleModal,
    appointmentDate,
    setAppointmentDate,
    appointmentTime,
    setAppointmentTime,
    appointmentPlace,
    setAppointmentPlace,
    appointmentType,
    setAppointmentType,
    salesExecLoading,
    salesExecList,
    salesExecSearch,
    setSalesExecSearch,
    packageType,
    setPackageType,
    finalPrice,
    setFinalPrice,
    approvalStatus,
    setApprovalStatus,
    amountApprovalStatus,
    setAmountApprovalStatus,
    priceEdited,
    setPriceEdited,
    isEditingPackage,
    setIsEditingPackage,
    initialChargeMode,
    setInitialChargeMode,
    initialChargeAmount,
    setInitialChargeAmount,
    initialChargeTxnId,
    setInitialChargeTxnId,
    initialChargeDate,
    setInitialChargeDate,
    initialChargeTime,
    setInitialChargeTime,
    initialChargeReceiptFile,
    setInitialChargeReceiptFile,
    initialChargeReceiptName,
    setInitialChargeReceiptName,
    initialChargeReceiptLink,
    setInitialChargeReceiptLink,
    doctorChargeMode,
    setDoctorChargeMode,
    doctorChargeAmount,
    setDoctorChargeAmount,
    doctorChargeTxnId,
    setDoctorChargeTxnId,
    doctorChargeDate,
    setDoctorChargeDate,
    doctorChargeTime,
    setDoctorChargeTime,
    doctorChargeReceiptFile,
    setDoctorChargeReceiptFile,
    doctorChargeReceiptName,
    setDoctorChargeReceiptName,
    doctorChargeReceiptLink,
    setDoctorChargeReceiptLink,
    packageSectionLocked,
    hydrateOptionalPackageChargesFromLead,
    clientStatusRemarks,
    setClientStatusRemarks,
    showRejectRemarks,
    setShowRejectRemarks,
    computeStoragePlan,
    formatDateForApi,
    selectedPackageAmount,
    initialChargeDeduction,
    doctorChargeDeduction,
    wouldRemainingBecomeNegative,
    paymentMethod,
    setPaymentMethod,
    paymentType,
    setPaymentType,
    paidAmount,
    setPaidAmount,
    partialAmount,
    setPartialAmount,
    remainingAmount,
    setRemainingAmount,
    emiAmount,
    setEmiAmount,
    emiLoanId,
    setEmiLoanId,
    emiDate,
    setEmiDate,
    paymentHistory,
    setPaymentHistory,
    transactionId,
    setTransactionId,
    paymentDate,
    setPaymentDate,
    documents,
    setDocuments,
    documentsLocked,
    setDocumentsLocked,
    imagePreviewUrl,
    setImagePreviewUrl,
    showImagePreview,
    setShowImagePreview,
    deliveryDate,
    setDeliveryDate,
    hospitalName,
    setHospitalName,
    paramedicName,
    setParamedicName,
    paramedicEmail,
    setParamedicEmail,
    contactNumber1,
    setContactNumber1,
    contactNumber2,
    setContactNumber2,
    smsSent,
    setSmsSent,
    obstetricianName,
    setObstetricianName,
    doctorName,
    setDoctorName,
    hospitalLocation,
    setHospitalLocation,
    kitboxNumber,
    setKitboxNumber,
    timeOfDelivery,
    setTimeOfDelivery,
    sampleDispatchMethod,
    setSampleDispatchMethod,
    sampleDispatchDetails,
    setSampleDispatchDetails,
    dateOfDelivery,
    setDateOfDelivery,
    sampleCollectionTimeOfDelivery,
    setSampleCollectionTimeOfDelivery,
    timeInterval,
    setTimeInterval,
    natureOfDelivery,
    setNatureOfDelivery,
    natureOfCollection,
    setNatureOfCollection,
    sexOfBaby,
    setSexOfBaby,
    babyWeight,
    setBabyWeight,
    deliveryHospitalName,
    setDeliveryHospitalName,
    hospitalCity,
    setHospitalCity,
    motherName,
    setMotherName,
    fatherName,
    setFatherName,
    clientUniqueId,
    setClientUniqueId,
    sampleProcessedDate,
    setSampleProcessedDate,
    sampleReceivedDate,
    setSampleReceivedDate,
    cd34CellCount,
    setCd34CellCount,
    cd34Viability,
    setCd34Viability,
    cryopreservationDate,
    setCryopreservationDate,
    cryopreservationExpiry,
    setCryopreservationExpiry,
    cryopreservationRemarks,
    setCryopreservationRemarks,
    hivTest,
    setHivTest,
    hbsagTest,
    setHbsagTest,
    hcvTest,
    setHcvTest,
    vdrlTest,
    setVdrlTest,
    cmvIgMTest,
    setCmvIgMTest,
    htlvTest,
    setHtlvTest,
    interpretationRemarks,
    setInterpretationRemarks,
    malariaTest,
    setMalariaTest,
    preSterilityTest,
    setPreSterilityTest,
    postSterilityTest,
    setPostSterilityTest,
    totalCellCount,
    setTotalCellCount,
    collectedVolume,
    setCollectedVolume,
    finalStorageVolume,
    setFinalStorageVolume,
    storagePlan,
    setStoragePlan,
    storageTankNo,
    setStorageTankNo,
    storageQuadrantNo,
    setStorageQuadrantNo,
    storageFrameNo,
    setStorageFrameNo,
    storageSlotNo,
    setStorageSlotNo,
    sampleReceivedDateTime,
    setSampleReceivedDateTime,
    receivedBy,
    setReceivedBy,
    sourceReceivedBy,
    setSourceReceivedBy,
    kitboxTemperature,
    setKitboxTemperature,
    bloodBag,
    setBloodBag,
    gelPacks,
    setGelPacks,
    cordTissue,
    setCordTissue,
    maternalBlood,
    setMaternalBlood,
    checklistDulyFilled,
    setChecklistDulyFilled,
    edta,
    setEdta,
    serumVial,
    setSerumVial,
    sampleStatus,
    setSampleStatus,
    receivedVolume,
    setReceivedVolume,
    validatePhone,
    validateEmail,
    clearError,
    handleCallLead,
    handleScheduleAppointment,
    handleReceiptUpload,
    loadScript,
    handleRazorpayPayment,
    handlePayLater,
    handlePaidViaEmi,
    handleMarkTelecallingDone,
    handleFileUpload,
    handleRemoveFile,
    handleProceedToParamedic,
    handleRegenerateAgreement,
    handleProceedToSampleCollection,
    handleProceedToTechnicalTeam,
    handleBabyWeightChange,
    handleSaveTechnicalData,
    handleGeneratePDF,
    buildOptionalPackageChargePayload,
    handleSendForApproval,
    handleApprove,
    handleInitiatePayment,
    handleSaveDraft,
    navigateToTab,
    showTelecallingTab,
    showPackageTab,
    showPaymentTab,
    showDocumentsTab,
    showParamedicTab,
    showSampleCollectionTab,
    showTechnicalProcessingTab,
    visibleTabs,
    resolveDefaultTab,
  };

  return (
    <ScellCareWorkflowContext.Provider value={value}>
      {children}
    </ScellCareWorkflowContext.Provider>
  );
};

