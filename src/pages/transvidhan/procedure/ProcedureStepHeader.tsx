import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "@/redux/store";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

type Step = 1 | 2 | 3;

type Props = {
  current: Step;
  caseId?: string;
  caseData?: any;
  className?: string;
};

export function ProcedureStepHeader({ current, caseId, caseData, className }: Props) {
  const navigate = useNavigate();
  const reduxUser = useSelector((state: RootState) => (state as any).auth?.user);

  const userRole = useMemo(() => {
    const fromRedux = reduxUser?.role;
    const normalize = (role: any) => {
      if (!role) return "";
      if (typeof role === "string") return role;
      if (typeof role === "object") return role.code || role.name || "";
      return "";
    };
    const roleFromRedux = normalize(fromRedux);
    if (roleFromRedux) return roleFromRedux;
    try {
      const storedUser = localStorage.getItem("auth_user") || sessionStorage.getItem("auth_user");
      if (!storedUser) return "";
      const parsed = JSON.parse(storedUser);
      return normalize(parsed?.role);
    } catch {
      return "";
    }
  }, [reduxUser]);

  const isTransvidanHospital = userRole === "TRANSVIDHAN_HOSPITAL";

  const isPaymentDone = useMemo(() => {
    const status = caseData?.status;
    const step = caseData?.enrollment_step;
    const paymentStatus = caseData?.payment_status;
    const downstreamSteps = [
      "work-orders",
      "sample-processing",
      "product-shipment",
      "follow-up-1",
      "follow-up-2",
      "follow-up-3",
      "completed"
    ];
    return status === "payment-completed" || paymentStatus === "PAID" || downstreamSteps.includes(step) || downstreamSteps.includes(status);
  }, [caseData]);

  const isSampleReceivedDone = useMemo(() => {
    const status = caseData?.status;
    const step = caseData?.enrollment_step;
    const downstreamSteps = [
      "sample-processing",
      "product-shipment",
      "follow-up-1",
      "follow-up-2",
      "follow-up-3",
      "completed"
    ];
    return downstreamSteps.includes(step) || downstreamSteps.includes(status);
  }, [caseData]);

  const steps = useMemo(
    () => {
      const allSteps = [
        {
          originalId: 1,
          id: 1,
          label: "Payment",
          shortLabel: "Payment",
          canGo: true,
          path: caseId ? `/transvidhan/procedure/workflow/payment/${caseId}` : "",
        },
        {
          originalId: 2,
          id: 2,
          label: "Sample Received Details",
          shortLabel: "Sample",
          canGo: Boolean(caseId) && isPaymentDone,
          path: caseId ? `/transvidhan/procedure/workflow/sample-received/${caseId}` : "",
        },
        {
          originalId: 3,
          id: 3,
          label: "Product Retrieval Details",
          shortLabel: "Retrieval",
          canGo: Boolean(caseId) && isSampleReceivedDone,
          path: caseId ? `/transvidhan/procedure/workflow/product-retrieval/${caseId}` : "",
        },
      ];

      if (isTransvidanHospital) {
        return [
          allSteps[0],
          { ...allSteps[2], id: 2 },
        ];
      }

      return allSteps;
    },
    [caseId, isPaymentDone, isSampleReceivedDone, isTransvidanHospital]
  );

  const nextPath =
    current === 1 && isPaymentDone && caseId
      ? (isTransvidanHospital 
          ? (isSampleReceivedDone ? `/transvidhan/procedure/workflow/product-retrieval/${caseId}` : "") 
          : `/transvidhan/procedure/workflow/sample-received/${caseId}`)
      : current === 2 && isSampleReceivedDone && caseId && !isTransvidanHospital
        ? `/transvidhan/procedure/workflow/product-retrieval/${caseId}`
        : "";

  return (
    <div className={`flex flex-wrap items-center gap-1.5 sm:gap-2 ${className || ""}`.trim()}>
      {steps.map((s) => {
        const isActive = s.originalId === current;
        const isDisabled = !s.canGo;
        return (
          <button
            key={s.id}
            type="button"
            onClick={() => {
              if (isActive) return;
              // Allow backwards navigation without toaster
              if (s.originalId < current) {
                if (s.path) navigate(s.path);
                return;
              }
              if (isDisabled) {
                if (s.originalId === 2) {
                  toast.error("Please complete Payment first to open this step.");
                } else if (s.originalId === 3) {
                  toast.error(isTransvidanHospital 
                    ? "Sample collection is not done yet. Please wait until Sample Received details are completed."
                    : "Please complete Sample Received Details to open this step.");
                }
                return;
              }
              if (!s.path) return;
              navigate(s.path);
            }}
            aria-disabled={isDisabled}
            className={[
              "rounded-full px-2 sm:px-3 py-0.5 sm:py-1 border text-xs sm:text-sm transition-colors",
              isActive
                ? "bg-primary text-primary-foreground border-primary"
                : isDisabled
                  ? "bg-muted/30 text-muted-foreground border-border opacity-60 cursor-pointer"
                  : "bg-muted/30 text-foreground border-border hover:bg-muted/50 cursor-pointer",
            ].join(" ")}
            title={
              isDisabled && s.originalId === 2
                ? "Complete Payment to open this step"
                : isDisabled && s.originalId === 3
                  ? (isTransvidanHospital ? "Complete Payment to open this step" : "Complete Sample Received Details to open this step")
                  : undefined
            }
          >
            <span className="hidden sm:inline">{s.id}. {s.label}</span>
            <span className="sm:hidden">{s.id}. {s.shortLabel}</span>
          </button>
        );
      })}

      {nextPath ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="ml-auto gap-1 sm:gap-2 h-7 sm:h-8 px-2 sm:px-3 text-xs sm:text-sm"
          onClick={() => navigate(nextPath)}
        >
          <span className="hidden xs:inline">Next</span>
          <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
        </Button>
      ) : null}
    </div>
  );
}
