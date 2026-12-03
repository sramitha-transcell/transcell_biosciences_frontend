import { useEffect, useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  User,
  Mail,
  Phone,
  CheckCircle2,
  Circle,
  FileText,
  Download,
  CreditCard,
  Calendar,
  Loader2,
  AlertCircle,
  LifeBuoy,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { pregenApi } from "@/services/api/pregen";
import type { PregenClient } from "@/services/types";
import { getStagePath } from "./workflowConfig";
import { Link } from "react-router-dom";
import { toast } from "sonner";

const STEPS = [
  { key: "payment", label: "Payment", path: "payment" },
  { key: "health-check", label: "Health Check", path: "health-check" },
  { key: "detailed-medical-history", label: "Medical History", path: "detailed-medical-history" },
  { key: "sample-collection", label: "Sample Collection", path: "sample-collection" },
  { key: "report", label: "Report Generation", path: "report" },
  { key: "report-generated", label: "Report Generated", path: "report" },
];

// Get unique color for each completed step
const getStepColor = (stepKey: string) => {
  const colorMap: Record<string, {
    bg: string;
    border: string;
    text: string;
    textLight: string;
    gradientFrom: string;
    gradientTo: string;
    shadow: string;
  }> = {
    "payment": {
      bg: "bg-blue-50/50 dark:bg-blue-950/20",
      border: "border-blue-200 dark:border-blue-800",
      text: "text-blue-500 dark:text-blue-400",
      textLight: "text-blue-400 dark:text-blue-500",
      gradientFrom: "from-blue-300",
      gradientTo: "to-blue-400",
      shadow: "shadow-blue-300/20",
    },
    "health-check": {
      bg: "bg-purple-50/50 dark:bg-purple-950/20",
      border: "border-purple-200 dark:border-purple-800",
      text: "text-purple-500 dark:text-purple-400",
      textLight: "text-purple-400 dark:text-purple-500",
      gradientFrom: "from-purple-300",
      gradientTo: "to-purple-400",
      shadow: "shadow-purple-300/20",
    },
    "detailed-medical-history": {
      bg: "bg-indigo-50/50 dark:bg-indigo-950/20",
      border: "border-indigo-200 dark:border-indigo-800",
      text: "text-indigo-500 dark:text-indigo-400",
      textLight: "text-indigo-400 dark:text-indigo-500",
      gradientFrom: "from-indigo-300",
      gradientTo: "to-indigo-400",
      shadow: "shadow-indigo-300/20",
    },
    "sample-collection": {
      bg: "bg-pink-50/50 dark:bg-pink-950/20",
      border: "border-pink-200 dark:border-pink-800",
      text: "text-pink-500 dark:text-pink-400",
      textLight: "text-pink-400 dark:text-pink-500",
      gradientFrom: "from-pink-300",
      gradientTo: "to-pink-400",
      shadow: "shadow-pink-300/20",
    },
    "report": {
      bg: "bg-orange-50/50 dark:bg-orange-950/20",
      border: "border-orange-200 dark:border-orange-800",
      text: "text-orange-500 dark:text-orange-400",
      textLight: "text-orange-400 dark:text-orange-500",
      gradientFrom: "from-orange-300",
      gradientTo: "to-orange-400",
      shadow: "shadow-orange-300/20",
    },
    "report-generated": {
      bg: "bg-teal-50/50 dark:bg-teal-950/20",
      border: "border-teal-200 dark:border-teal-800",
      text: "text-teal-500 dark:text-teal-400",
      textLight: "text-teal-400 dark:text-teal-500",
      gradientFrom: "from-teal-300",
      gradientTo: "to-teal-400",
      shadow: "shadow-teal-300/20",
    },
  };
  
  return colorMap[stepKey] || {
    bg: "bg-gray-50/30 dark:bg-gray-900/30",
    border: "border-gray-200 dark:border-gray-700",
    text: "text-gray-600 dark:text-gray-400",
    textLight: "text-gray-500 dark:text-gray-500",
    gradientFrom: "from-gray-500",
    gradientTo: "to-gray-600",
    shadow: "shadow-gray-500/30",
  };
};

const getStepStatus = (stepKey: string, enrollmentStep?: string, status?: string): "completed" | "current" | "pending" => {
  if (!enrollmentStep) return "pending";
  
  const stepOrder = STEPS.map(s => s.key);
  // Handle "report-generated" as equivalent to "report" for comparison
  const normalizedStep = enrollmentStep === "report-generated" ? "report" : enrollmentStep;
  let currentIndex = stepOrder.indexOf(normalizedStep);
  const stepIndex = stepOrder.indexOf(stepKey);
  
  // If status is "Report Generated" and enrollment_step is "report-generated", all steps are completed
  if (status === "Report Generated" && enrollmentStep === "report-generated") {
    if (stepKey === "report-generated") return "completed";
    if (stepIndex <= stepOrder.indexOf("report")) return "completed";
    return "pending";
  }
  
  if (stepIndex < currentIndex) return "completed";
  if (stepIndex === currentIndex) {
    // Special handling: if we're at "report" step and checking "report-generated", show as current
    if (normalizedStep === "report" && stepKey === "report-generated") return "current";
    return "current";
  }
  return "pending";
};

const calculateProgress = (enrollmentStep?: string, status?: string): number => {
  if (!enrollmentStep) return 0;
  const stepOrder = STEPS.map(s => s.key);
  // Handle "report-generated" as equivalent to "report" for comparison
  const normalizedStep = enrollmentStep === "report-generated" ? "report" : enrollmentStep;
  let currentIndex = stepOrder.indexOf(normalizedStep);
  
  // If status is "Report Generated", consider it as the last step
  if (status === "Report Generated" && enrollmentStep === "report-generated") {
    currentIndex = stepOrder.length - 1;
  }
  
  if (currentIndex === -1) return 0;
  return Math.round(((currentIndex + 1) / STEPS.length) * 100);
};

export default function PregenDashboard() {
  const [clientId, setClientId] = useState<number | string | null>(null);

  // Get user ID from auth_user
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("auth_user") || sessionStorage.getItem("auth_user");
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        setClientId(parsedUser?.id);
      }
    } catch (error) {
      console.error("Failed to parse user from storage:", error);
      toast.error("Failed to load user information");
    }
  }, []);

  const {
    data: clientResponse,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["pregen-client-dashboard", clientId],
    queryFn: () => pregenApi.get(clientId!),
    select: (response) => response.data,
    enabled: Boolean(clientId),
  });

  const client = clientResponse;
  const progress = useMemo(() => calculateProgress(client?.enrollment_step, client?.status), [client?.enrollment_step, client?.status]);

  const formatName = (client: PregenClient) =>
    [client.first_name, client.middle_name, client.last_name]
      .filter(Boolean)
      .join(" ");

  const formatDate = (value?: string) => {
    if (!value) return "—";
    try {
      return new Date(value).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return value;
    }
  };

  if (!clientId) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-6 space-y-4 text-center">
            <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto" />
            <p className="font-semibold text-lg text-foreground">
              User information not found
            </p>
            <p className="text-sm text-muted-foreground">
              Please log in again to access your dashboard.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isError || !client) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-6 space-y-4 text-center">
            <AlertCircle className="h-12 w-12 text-destructive mx-auto" />
            <p className="font-semibold text-lg text-foreground">
              Failed to load dashboard
            </p>
            <p className="text-sm text-muted-foreground">
              {(error as Error)?.message || "Unable to fetch your information. Please try again later."}
            </p>
            <Button onClick={() => window.location.reload()}>
              Retry
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 p-3 sm:p-4 md:p-6 lg:p-8 space-y-4 sm:space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-foreground tracking-tight">
            My Dashboard
          </h1>
          <p className="text-xs sm:text-sm md:text-base text-muted-foreground">
            Track your Pregen / TransGENID journey progress
          </p>
        </div>
        <div className="w-full lg:w-auto lg:min-w-[360px] rounded-xl border border-primary/30 bg-primary/5 px-4 py-3 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="rounded-full bg-primary/15 p-2">
              <LifeBuoy className="h-4 w-4 text-primary" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-foreground">Need Help?</p>
              <p className="text-xs sm:text-sm text-muted-foreground">
                For any further queries please contact{" "}
                <a href="mailto:bank@tran-scell.com" className="inline-flex items-center gap-1 font-medium text-primary hover:underline">
                  <Mail className="h-3.5 w-3.5" />
                  bank@tran-scell.com
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Client Information Card */}
      <Card className="border-primary/20 hover:shadow-lg transition-all duration-300">
        <CardHeader className="bg-gradient-to-r from-primary/5 to-transparent p-4 sm:p-6">
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <div className="p-2 rounded-lg bg-primary/10">
              <User className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
            </div>
            Client Information
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 sm:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <div className="space-y-3 sm:space-y-4">
              <div className="flex items-start gap-2 sm:gap-3">
                <User className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm text-muted-foreground">Full Name</p>
                  <p className="text-base sm:text-lg font-semibold text-foreground break-words">
                    {formatName(client)}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2 sm:gap-3">
                <Mail className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm text-muted-foreground">Email</p>
                  <p className="text-base sm:text-lg font-semibold text-foreground break-all">
                    {client.email || "—"}
                  </p>
                </div>
              </div>
            </div>
            <div className="space-y-3 sm:space-y-4">
              <div className="flex items-start gap-2 sm:gap-3">
                <Phone className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm text-muted-foreground">Phone</p>
                  <p className="text-base sm:text-lg font-semibold text-foreground">
                    {client.mobile_number || "—"}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2 sm:gap-3">
                <Calendar className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm text-muted-foreground">Enrollment Date</p>
                  <p className="text-base sm:text-lg font-semibold text-foreground">
                    {formatDate(client.createdAt)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payment Status Card */}
      <Card className="border-warning/20 hover:shadow-lg transition-all duration-300">
        <CardHeader className="bg-gradient-to-r from-warning/5 to-transparent p-4 sm:p-6">
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <div className="p-2 rounded-lg bg-warning/10">
              <CreditCard className="h-4 w-4 sm:h-5 sm:w-5 text-warning" />
            </div>
            Payment Status
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
            <div>
              <p className="text-xs sm:text-sm text-muted-foreground mb-1">Payment Status</p>
              <Badge
                variant="outline"
                className={
                  client.payment_status === "completed"
                    ? "bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800"
                    : "bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800"
                }
              >
                {client.payment_status === "completed" ? (
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                ) : (
                  <Circle className="h-3 w-3 mr-1" />
                )}
                {client.payment_status === "completed" ? "Completed" : "Pending"}
              </Badge>
            </div>
            {client.payment_status !== "completed" && (
              <Link to={getStagePath("payment", client.id)} className="w-full sm:w-auto">
                <Button size="sm" className="w-full sm:w-auto">
                  Complete Payment
                </Button>
              </Link>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Progress Card */}
      <Card className="border-primary/20 hover:shadow-lg transition-all duration-300">
        <CardHeader className="bg-gradient-to-r from-primary/5 to-transparent p-4 sm:p-6">
          <CardTitle className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-0">
            <div className="flex items-center gap-2 text-base sm:text-lg">
              <div className="p-2 rounded-lg bg-primary/10">
                <FileText className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
              </div>
              Journey Progress
            </div>
            <Badge variant="outline" className="bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800 text-sm font-semibold">
              {progress}%
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 sm:p-6 space-y-4 sm:space-y-6">
          <div className="relative">
            <Progress 
              value={progress} 
              className="h-3 sm:h-4 bg-gradient-to-r from-blue-100 to-blue-50 dark:from-blue-950/50 dark:to-blue-900/30"
            />
            <div 
              className="absolute top-0 left-0 h-3 sm:h-4 bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600 rounded-full transition-all duration-500 ease-out shadow-lg shadow-blue-500/30"
              style={{ width: `${progress}%` }}
            />
          </div>
          
          <div className="space-y-3 sm:space-y-4">
            {STEPS.map((step, index) => {
              const stepStatus = getStepStatus(step.key, client.enrollment_step, client.status);
              const isCompleted = stepStatus === "completed";
              const isCurrent = stepStatus === "current";
              const stepColors = getStepColor(step.key);
              
              return (
                <div
                  key={step.key}
                  className={`flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-lg border transition-all duration-200 hover:shadow-md ${
                    isCompleted
                      ? `${stepColors.bg} ${stepColors.border}` 
                      : isCurrent 
                      ? "bg-orange-50/50 dark:bg-orange-950/20 border-orange-300 dark:border-orange-800"
                      : "bg-gray-50/30 dark:bg-gray-900/30 border-gray-200 dark:border-gray-700"
                  }`}
                >
                  <div className="flex items-center gap-3 sm:gap-4 flex-1 w-full sm:w-auto">
                    <div className="flex-shrink-0">
                      {isCompleted ? (
                        <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br ${stepColors.gradientFrom} ${stepColors.gradientTo} flex items-center justify-center shadow-lg ${stepColors.shadow}`}>
                          <CheckCircle2 className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                        </div>
                      ) : isCurrent ? (
                        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center shadow-lg shadow-orange-500/40 animate-pulse">
                          <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-white animate-ping" />
                        </div>
                      ) : (
                        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center border-2 border-gray-300 dark:border-gray-600">
                          <Circle className="h-5 w-5 sm:h-6 sm:w-6 text-gray-400 dark:text-gray-500" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`font-medium text-sm sm:text-base ${
                        isCompleted 
                          ? stepColors.text
                          : isCurrent 
                          ? "text-orange-700 dark:text-orange-400" 
                          : "text-gray-600 dark:text-gray-400"
                      }`}>
                        {step.label}
                      </p>
                      <p className={`text-xs sm:text-sm ${
                        isCompleted
                          ? stepColors.textLight
                          : isCurrent
                          ? "text-orange-600 dark:text-orange-500"
                          : "text-gray-500 dark:text-gray-500"
                      }`}>
                        {isCompleted
                          ? "Completed"
                          : isCurrent
                          ? "In Progress"
                          : "Pending"}
                      </p>
                    </div>
                  </div>
                  {isCurrent && (
                    <Link to={getStagePath(step.path, client.id)} className="w-full sm:w-auto">
                      <Button size="sm" variant="outline" className="w-full sm:w-auto bg-orange-50 dark:bg-orange-950/30 border-orange-300 dark:border-orange-700 text-orange-700 dark:text-orange-400 hover:bg-orange-100 dark:hover:bg-orange-900/50">
                        Continue
                      </Button>
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Report Card */}
      {client.final_report_url && (
        <Card className="border-indigo-200 dark:border-indigo-800 hover:shadow-lg transition-all duration-300 bg-gradient-to-br from-indigo-50/50 to-indigo-100/30 dark:from-indigo-950/20 dark:to-indigo-900/10">
          <CardHeader className="bg-gradient-to-r from-indigo-500/10 to-indigo-400/5 p-4 sm:p-6">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <div className="p-2 rounded-lg bg-indigo-500/20">
                <FileText className="h-4 w-4 sm:h-5 sm:w-5 text-indigo-700 dark:text-indigo-400" />
              </div>
              Your Report
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex-1 min-w-0">
                <p className="text-xs sm:text-sm text-indigo-700 dark:text-indigo-400 mb-1 font-medium">Final Report</p>
                <p className="text-base sm:text-lg font-semibold text-indigo-900 dark:text-indigo-300">
                  Your genetic health report is ready!
                </p>
                {client.report_summary && (
                  <p className="text-xs sm:text-sm text-indigo-800/80 dark:text-indigo-400/80 mt-2 line-clamp-2">
                    {client.report_summary}
                  </p>
                )}
              </div>
              <Button
                onClick={() => window.open(client.final_report_url, "_blank")}
                className="gap-2 w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/30"
              >
                <Download className="h-4 w-4" />
                <span className="hidden xs:inline">Download</span> Report
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

