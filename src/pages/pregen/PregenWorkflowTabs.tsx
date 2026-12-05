import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Check } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { PregenClient, PregenStage } from "@/services/types";
import { getStagePath } from "./workflowConfig";

interface PregenWorkflowTabsProps {
  activeStage: PregenStage;
  clientId?: string | number | null;
  client?: PregenClient | null;
}

const PREGEN_TABS: { key: PregenStage; label: string }[] = [
  { key: "enrollment", label: "Client Details" },
  { key: "payment", label: "Payment" },
  { key: "health-check", label: "Health Check" },
  { key: "detailed-medical-history", label: "Medical History" },
  { key: "sample-collection", label: "Sample Collection" },
  { key: "report", label: "Report Generation" },
];

export function PregenWorkflowTabs({
  activeStage,
  clientId,
  client,
}: PregenWorkflowTabsProps) {
  const navigate = useNavigate();

  const normalizedStep = useMemo(() => {
    const raw = client?.enrollment_step;
    if (raw === "report-generated") return "report";
    return raw || activeStage;
  }, [client?.enrollment_step, activeStage]);

  const currentIndex = useMemo(() => {
    const idx = PREGEN_TABS.findIndex((t) => t.key === normalizedStep);
    return idx >= 0 ? idx : 0;
  }, [normalizedStep]);

  const isReportGenerated =
    client?.status === "Report Generated" ||
    client?.enrollment_step === "report-generated";

  const visibleTabs = useMemo(() => {
    return PREGEN_TABS.filter((tab, idx) => {
      return idx <= currentIndex || tab.key === activeStage;
    }).map((tab) => {
      const idx = PREGEN_TABS.findIndex((t) => t.key === tab.key);
      const completed =
        idx < currentIndex || (tab.key === "report" && isReportGenerated);
      return { ...tab, completed };
    });
  }, [currentIndex, activeStage, isReportGenerated]);

  if (!clientId || visibleTabs.length === 0) {
    return null;
  }

  return (
    <Tabs
      value={activeStage === "report-generated" ? "report" : activeStage}
      onValueChange={(val) => navigate(getStagePath(val, clientId))}
      className="w-full"
    >
      <div className="flex justify-start overflow-x-auto pb-1">
        <TabsList className="inline-flex w-fit !justify-start h-auto p-1 gap-1">
          {visibleTabs.map((tab) => (
            <TabsTrigger
              key={tab.key}
              value={tab.key}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm whitespace-nowrap"
            >
              <span>{tab.label}</span>
              {tab.completed && (
                <Check className="h-3.5 w-3.5 text-green-600 shrink-0" />
              )}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
    </Tabs>
  );
}
