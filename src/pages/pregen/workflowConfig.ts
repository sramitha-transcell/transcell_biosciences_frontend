import type { PregenStage } from "@/services/types";

export interface PregenStageMeta {
  key: PregenStage;
  label: string;
  description: string;
  path: string;
  badgeClass: string;
  statusLabel: string;
  next?: PregenStage;
}

export const PREGEN_WORKFLOW: PregenStageMeta[] = [
  {
    key: "enrollment",
    label: "Client Enrollment",
    description: "Capture client demographics & contact",
    path: "/pregen/enrollment",
    badgeClass: "bg-muted/10 text-muted-foreground border-muted/20",
    statusLabel: "Enrollment Started",
    next: "payment",
  },
  {
    key: "payment",
    label: "Payment Pending",
    description: "Confirm enrollment payment",
    path: "/pregen/payment",
    badgeClass: "bg-warning/10 text-warning border-warning/20",
    statusLabel: "Payment Pending",
    next: "health-check",
  },
  {
    key: "health-check",
    label: "Health Check",
    description: "Capture medical & biological details",
    path: "/pregen/health-check",
    badgeClass: "bg-primary/10 text-primary border-primary/20",
    statusLabel: "Health Check In-progress",
    next: "detailed-medical-history",
  },
  {
    key: "detailed-medical-history",
    label: "Medical History",
    description: "Detailed medical history & consent",
    path: "/pregen/detailed-medical-history",
    badgeClass: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    statusLabel: "Medical History Drafted",
    next: "sample-collection",
  },
  {
    key: "sample-collection",
    label: "Sample Collection",
    description: "Schedule and track collection",
    path: "/pregen/sample-collection",
    badgeClass: "bg-info/10 text-info border-info/20",
    statusLabel: "Sample Collection In-progress",
    next: "report",
  },
  {
    key: "report",
    label: "Report Generation",
    description: "Upload and share final report",
    path: "/pregen/report",
    badgeClass: "bg-success/10 text-success border-success/20",
    statusLabel: "Report Generation",
  },
  {
    key: "report-generated",
    label: "Report Generated",
    description: "Upload and share final report",
    path: "/pregen/report",
    badgeClass: "bg-success/10 text-success border-success/20",
    statusLabel: "Report Generated",
  },
];

export const DEFAULT_STAGE: PregenStage = "enrollment";

export const getStageMeta = (stage?: string | null): PregenStageMeta => {
  const normalized = stage as PregenStage | undefined;
  return (
    PREGEN_WORKFLOW.find((item) => item.key === normalized) ?? PREGEN_WORKFLOW[0]
  );
};

export const getStageLabel = (stage?: string | null) =>
  getStageMeta(stage).label;

export const getStageBadgeClass = (stage?: string | null) =>
  getStageMeta(stage).badgeClass;

export const getStageStatusLabel = (stage?: string | null) =>
  getStageMeta(stage).statusLabel;

export const getStagePath = (
  stage: string,
  clientId?: number | string | null
) => {
  const normalized = stage === "report-generated" ? "report" : stage;
  if (clientId) {
    const slug = normalized === "enrollment" ? "client-details" : normalized;
    return `/pregen/workflow/${clientId}/${slug}`;
  }
  const meta = getStageMeta(stage);
  return meta.path;
};

export const getNextStage = (stage?: string | null) =>
  getStageMeta(stage).next;

export const PREGEN_STAGE_ORDER = PREGEN_WORKFLOW.map((item) => item.key);

// Get the next completed stage based on current stage and client's enrollment_step
export const getNextCompletedStage = (
  currentStage: string | null | undefined,
  clientEnrollmentStep: string | null | undefined
): string | null => {
  if (!currentStage || !clientEnrollmentStep) return null;
  
  const currentIndex = PREGEN_STAGE_ORDER.indexOf(currentStage as PregenStage);
  if (currentIndex === -1) return null;
  
  const clientIndex = PREGEN_STAGE_ORDER.indexOf(clientEnrollmentStep as PregenStage);
  if (clientIndex === -1) return null;
  
  // If client has progressed beyond current stage, return the next stage
  if (clientIndex > currentIndex) {
    const nextStage = PREGEN_STAGE_ORDER[currentIndex + 1];
    // Only return if client has reached or passed this next stage
    if (nextStage && clientIndex >= currentIndex + 1) {
      return nextStage;
    }
  }
  
  return null;
};

