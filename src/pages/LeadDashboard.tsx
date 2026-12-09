import { useEffect, useMemo } from "react";
import { CheckCircle2, Clock, Loader2, LifeBuoy, Mail } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useDispatch, useSelector } from "react-redux";
import { getLeadDashboardData } from "@/redux/Action/action";
import type { RootState } from "@/redux/Reducer/root-reducer";
import type { AppDispatch } from "@/redux/store";
import { toast } from "sonner";

// Stage order & labels mapping
const stageOrder = [
  "new",
  "Telecalling & Sales",
  "Sales Engagement",
  "Package Approval",
  "Payment",
  "Paramedic Assignment",
  "Sample Collection",
  "Documents",
  "Technical Processing",
  "Generated PDF",
];

const stageLabels: Record<string, string> = {
  "new": "New",
  "Telecalling & Sales": "Telecalling & Sales Engagement",
  "Sales Engagement": "SalesExecutive Engagement",
  "Package Approval": "Payment Package Selection & Approval",
  "Payment": "Payment Process",
  "Paramedic Assignment": "Paramedic Assignment",
  "Sample Collection": "Sample Collection",
  "Documents": "Document Collection",
  "Technical Processing": "Technical Team Processing",
  "Generated PDF": "Generated PDF",
};

export default function LeadDashboard() {
  const dispatch = useDispatch<AppDispatch>();
  const leadDashboardData = useSelector((state: RootState) => state.leadDashboard.data);
  const isLoading = useSelector((state: RootState) => state.leadDashboard.loading);
  const error = useSelector((state: RootState) => state.leadDashboard.error);

  // Get user ID from auth state or localStorage
  const userId = useMemo(() => {
    try {
      const storedUser = localStorage.getItem("auth_user") || sessionStorage.getItem("auth_user");
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        return parsedUser?.id || parsedUser?.ID;
      }
      return null;
    } catch (error) {
      console.error("Failed to parse user from storage:", error);
      return null;
    }
  }, []);

  useEffect(() => {
    if (userId) {
      dispatch(getLeadDashboardData(userId)).catch(() => {
        // Error handled via toast
      });
    }
  }, [dispatch, userId]);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  // Steps that the user needs to complete
  const userActionSteps = ["Package Approval", "Payment", "Documents"];

  // Convert statusMap to array for display
  const statusItems = useMemo(() => {
    if (!leadDashboardData?.statusMap) return [];

    const telecallingRequired =
      (leadDashboardData.leadData as any)?.tele_calling_required === "yes";

    return Object.entries(leadDashboardData.statusMap)
      .sort(([a], [b]) => {
        const idxA = stageOrder.indexOf(a);
        const idxB = stageOrder.indexOf(b);
        return (idxA === -1 ? Number.MAX_SAFE_INTEGER : idxA) - (idxB === -1 ? Number.MAX_SAFE_INTEGER : idxB);
      })
      .map(([key, value]) => {
      let label = stageLabels[key] || key;

      // For Telecalling stage, dynamically show label based on tele_calling_required
      if (key === "Telecalling & Sales") {
        label = telecallingRequired
          ? "Telecalling & Sales Engagement"
          : "Sales Engagement";
      }

      if(key ==="Sales Engagement") {
        label = "SalesExecutive Engagement";
      }

      return {
        stage: key,
        label,
        status: value as string,
        isUserAction: userActionSteps.includes(key),
      };
    });
  }, [leadDashboardData]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
        <div className="p-4 sm:p-6 lg:p-8 flex items-center justify-center min-h-[60vh]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <div className="p-4 sm:p-6 lg:p-8 space-y-4 sm:space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground tracking-tight">
              Dashboard
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              Track your lead workflow status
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
                  For any further queries please contact
                  {" "}
                  <a href="mailto:bank@tran-scell.com" className="inline-flex items-center gap-1 font-medium text-primary hover:underline">
                    <Mail className="h-3.5 w-3.5" />
                    bank@tran-scell.com
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Current Status */}
        {leadDashboardData?.leadData && (
          <Card>
            <CardHeader>
              <CardTitle>Current Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <Badge variant="outline" className="text-lg px-4 py-2">
                  {leadDashboardData?.leadData?.status}
                </Badge>
                <span className="text-sm text-muted-foreground">
                  Client ID: {leadDashboardData?.leadData?.client_unique_id}
                </span>
                <span className="text-sm text-muted-foreground">
                  Direct Enrollment: {(leadDashboardData?.leadData as any)?.is_direct_enrollment ? "Yes" : "No"}
                </span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Workflow Stages */}
        <Card>
          <CardHeader>
            <CardTitle>Workflow Stages</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {statusItems.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No workflow data available
                </p>
              ) : (
                statusItems.map((item, index) => {
                  const isCompleted = item.status === "Completed";
                  const isInProgress = item.status === "In-progress";
                  
                  return (
                    <div
                      key={item.stage}
                      className={`flex items-center justify-between p-4 rounded-lg border transition-colors ${
                        isCompleted
                          ? "bg-emerald-50 border-emerald-200"
                          : isInProgress
                          ? "bg-primary/5 border-primary/20"
                          : "bg-card hover:bg-muted/50"
                      }`}
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <div className="flex items-center gap-4 flex-1">
                        <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                          isCompleted 
                            ? "bg-success/10 text-success" 
                            : isInProgress 
                            ? "bg-primary/10 text-primary" 
                            : "bg-muted text-muted-foreground"
                        }`}>
                          {isCompleted ? (
                            <CheckCircle2 className="h-5 w-5" />
                          ) : isInProgress ? (
                            <Clock className="h-5 w-5" />
                          ) : (
                            <div className="w-2 h-2 rounded-full bg-current" />
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-foreground">{item.label}</h3>
                            {item.isUserAction && (
                              <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                                Your Action
                              </Badge>
                            )}
                            {/* {!item.isUserAction && (
                              <Badge variant="outline" className="text-xs bg-muted text-muted-foreground border-muted-foreground/20">
                                Handled by others
                              </Badge>
                            )} */}
                          </div>
                        </div>
                      </div>
                      <div className="flex-shrink-0">
                        <Badge
                          variant={isCompleted ? "default" : isInProgress ? "secondary" : "outline"}
                          className={
                            isCompleted
                              ? "bg-success text-success-foreground"
                              : isInProgress
                              ? "bg-primary text-primary-foreground"
                              : ""
                          }
                        >
                          {item.status}
                        </Badge>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

