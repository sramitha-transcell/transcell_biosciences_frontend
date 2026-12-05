import { useEffect, useState, useMemo } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import type { RootState } from "@/redux/store";
import {
  ArrowLeft,
  ArrowRight,
  FileText,
  Loader2,
  Upload,
  Download,
  CheckCircle2,
  Send,
  Clock,
  Eye,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Input } from "@/components/ui/input"; // Import Input
import { pregenApi } from "@/services/api";
import type { PregenClient } from "@/services/types";
import { uploadFile } from "@/services/api/fileUpload";
import { getStagePath, getNextCompletedStage } from "./workflowConfig";
import { PregenWorkflowTabs } from "./PregenWorkflowTabs";

// Define error state type
type FormErrors = {
  reportFile?: string;
  summary?: string;
};

export default function ReportGeneration() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { id: routeId } = useParams<{ id?: string }>();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const isWorkflowChild = location.pathname.startsWith("/pregen/workflow/");
  const clientId = routeId || searchParams.get("id");
  const { selected } = useSelector((state: RootState) => state.pregen);
  const seededClient =
    clientId && selected && String(selected.id) === String(clientId)
      ? selected
      : undefined;
  const {
    data: clientResponse,
    isLoading: isClientLoading,
    isError: isClientError,
    error: clientError,
  } = useQuery({
    queryKey: ["pregen-client", clientId],
    queryFn: () => pregenApi.get(clientId!),
    select: (response) => response.data,
    enabled: Boolean(clientId) && (!isWorkflowChild || !seededClient),
    initialData: seededClient
      ? ({ data: seededClient } as Awaited<ReturnType<typeof pregenApi.get>>)
      : undefined,
  });
  const [reportFile, setReportFile] = useState<File | null>(null);
  const [summary, setSummary] = useState<string>("");
  const [errors, setErrors] = useState<FormErrors>({});

  // Mock upload success state
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [existingReportUrl, setExistingReportUrl] = useState<string | null>(null);
  const [rawDataFile, setRawDataFile] = useState<File | null>(null);
  const [existingRawDataUrl, setExistingRawDataUrl] = useState<string | null>(null);
  const updateMutation = useMutation({
    mutationFn: (payload: Partial<PregenClient>) =>
      pregenApi.update(clientId!, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pregen-clients"] });
      queryClient.invalidateQueries({ queryKey: ["pregen-client", clientId] });
    },
  });
  const isSaving = updateMutation.isPending;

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

  // Check if user is PREGEN
  const isPregenUser = userRole === "PREGEN";
  
  // Check if status is "Sample Collection Scheduled" for PREGEN users (show message card)
  const isSampleCollectionScheduled = isPregenUser && clientResponse?.status === "Sample Collection Scheduled";

  useEffect(() => {
    if (!clientResponse) return;
    setSummary(clientResponse.report_summary || "");
    setExistingReportUrl(clientResponse.final_report_url || null);
    setUploadSuccess(Boolean(clientResponse.final_report_url));
    setExistingRawDataUrl(clientResponse.raw_data_url || null);
  }, [clientResponse]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files ? e.target.files[0] : null;
    setReportFile(file);
    if (file) {
      setExistingReportUrl(null);
      toast.success("Report uploaded successfully!");
      setUploadSuccess(true);
      if (errors.reportFile) {
        setErrors((prev) => ({ ...prev, reportFile: undefined }));
      }
    }
  };

  const handleRawDataFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files ? e.target.files[0] : null;
    setRawDataFile(file);
    if (file) {
      setExistingRawDataUrl(null);
      toast.success("Raw data file selected.");
    }
  };

  if (!clientId) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-6 space-y-4">
            <p className="font-semibold text-lg text-foreground">
              Select a client to continue
            </p>
            <p className="text-sm text-muted-foreground">
              Please complete earlier steps before uploading the final report.
            </p>
            <Button onClick={() => navigate("/pregen/enrollment")}>
              Go to Enrollment
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isClientLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isClientError) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-6 space-y-4">
            <p className="text-lg font-semibold text-destructive">
              Failed to load client
            </p>
            <p className="text-sm text-muted-foreground">
              {(clientError as Error)?.message || "Unknown error"}
            </p>
            <Button onClick={() => navigate("/pregen")}>Back to list</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show message card for PREGEN users when status is "Sample Collection Scheduled"
  if (isSampleCollectionScheduled) {
    return (
      <div className={isWorkflowChild ? "space-y-4 sm:space-y-6" : "min-h-screen bg-background p-3 sm:p-4 lg:p-8 space-y-4 sm:space-y-6 animate-fade-in"}>
        {!isWorkflowChild && (
          <>
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link to="/pregen" className="text-xs sm:text-sm">Pregen / TransGENID</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage className="text-xs sm:text-sm">Report Generation</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>

            <div className="flex items-start sm:items-center gap-3 sm:gap-4">
              <Link to={getStagePath("sample-collection", clientId)}>
                <Button variant="ghost" size="icon" className="h-8 w-8 sm:h-10 sm:w-10 shrink-0">
                  <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-foreground">
                  Report Generation & Upload
                </h1>
                <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">
                  Genetic Counseling Workflow - Step 5 of 5
                </p>
              </div>
            </div>

            <PregenWorkflowTabs activeStage="report" clientId={clientId} client={clientResponse} />
          </>
        )}

        <div className="mx-auto flex items-center justify-center min-h-[300px] sm:min-h-[400px]">
          <Card className="max-w-md w-full mx-3 sm:mx-0">
            <CardContent className="p-4 sm:p-6 space-y-3 sm:space-y-4 text-center">
              <div className="mx-auto w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-yellow-100 dark:bg-yellow-900/20 flex items-center justify-center mb-2">
                <Clock className="h-7 w-7 sm:h-10 sm:w-10 text-yellow-600 dark:text-yellow-500" />
              </div>
              <h2 className="text-base sm:text-lg font-semibold">Report Should Be Generated</h2>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Report should be generated by the Pregen Technical team.
              </p>
              <div className="flex flex-col gap-2 sm:gap-3 mt-4 sm:mt-6">
                <Button onClick={() => navigate("/pregen")} className="h-9 sm:h-10 text-sm">
                  Back to List
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!reportFile && !uploadSuccess && !existingReportUrl) { // Only require if not already uploaded
      newErrors.reportFile = "A report file is required.";
    }

    // if (!summary) {
    //   newErrors.summary = "A report summary is required.";
    // }
    
    if (summary.length > 500) {
      newErrors.summary = "Summary cannot exceed 500 characters.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSendReport = async () => {
    if (!clientId) {
      toast.error("Missing client reference. Start from enrollment.");
      return;
    }
    if (!validateForm()) {
      toast.error("Please correct the errors in the form.");
      return;
    }
    let reportUrl = existingReportUrl || undefined;
    if (reportFile) {
      try {
        reportUrl = await uploadFile(reportFile, "pregen");
      } catch (err) {
        toast.error("Failed to upload the report file.");
        return;
      }
    }
    let rawDataUrl = existingRawDataUrl || undefined;
    if (rawDataFile) {
      try {
        rawDataUrl = await uploadFile(rawDataFile, "pregen");
      } catch (err) {
        toast.error("Failed to upload the raw data file.");
        return;
      }
    }
    const payload: Partial<PregenClient> = {
      final_report_url: reportUrl,
      report_summary: summary,
      raw_data_url: rawDataUrl,
      enrollment_step: "report-generated",
      status: "Report Generated",
    };
    try {
      await updateMutation.mutateAsync(payload);
      toast.success("Report sent to client via email!");
      navigate("/pregen");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to send report"
      );
    }
  };

  return (
    <div className={isWorkflowChild ? "space-y-4 sm:space-y-6" : "min-h-screen bg-background p-3 sm:p-4 lg:p-8 space-y-4 sm:space-y-6 animate-fade-in"}>
      {!isWorkflowChild && (
        <>
          {/* Breadcrumb */}
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link to="/pregen" className="text-xs sm:text-sm">Pregen / TransGENID</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage className="text-xs sm:text-sm">Report Generation</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          {/* Header */}
          <div className="flex items-start sm:items-center gap-3 sm:gap-4 flex-wrap">
            <Link to={getStagePath("sample-collection", clientId)}>
              <Button variant="ghost" size="icon" className="h-8 w-8 sm:h-10 sm:w-10 shrink-0">
                <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
              </Button>
            </Link>
            <div className="flex-1 min-w-0">
              <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-foreground">
                Report Generation & Upload
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">
                Genetic Counseling Workflow - Step 5 of 5
              </p>
            </div>
            <Badge
              variant="outline"
              className="bg-success/10 text-success border-success/20 text-xs sm:text-sm shrink-0"
            >
              Final Step
            </Badge>
          </div>

          <PregenWorkflowTabs activeStage="report" clientId={clientId} client={clientResponse} />
        </>
      )}

      {/* Status Card */}
      <Card className="mx-auto border-primary/20">
        <CardContent className="p-4 sm:p-6">
          <div className="flex items-start gap-3 sm:gap-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-success/10 flex items-center justify-center flex-shrink-0">
              <CheckCircle2 className="h-5 w-5 sm:h-6 sm:w-6 text-success" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-base sm:text-lg text-foreground mb-0.5 sm:mb-1">
                Analysis Complete
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Genomic and proteomic analysis has been completed. You can now
                generate and upload the final predictive health report for the
                client.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Report Upload */}
      <Card className="mx-auto">
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <FileText className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
            Final Report Upload
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 sm:space-y-6 p-4 sm:p-6 pt-0 sm:pt-0">
          {/* Upload Report */}
          <div className="space-y-2 sm:space-y-3">
            <Label htmlFor="report-upload" className="text-sm">
              Upload Predictive Health Report{" "}
              <span className="text-red-500">*</span>
            </Label>
            <div className="border-2 border-dashed border-border rounded-lg p-4 sm:p-8 text-center hover:border-primary/50 transition-colors relative">
              <Upload className="h-8 w-8 sm:h-12 sm:w-12 text-muted-foreground mx-auto mb-2 sm:mb-3" />
              <p className="text-xs sm:text-sm font-medium text-foreground mb-1">
                Upload Comprehensive Genetic Report
              </p>
              <p className="text-[10px] sm:text-xs text-muted-foreground mb-3 sm:mb-4">
                PDF format recommended (Max 50MB)
              </p>
              <Button type="button" variant="outline" asChild className="h-8 sm:h-9 text-xs sm:text-sm">
                <Label
                  htmlFor="report-upload-input"
                  className="cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
                  Choose Report File
                </Label>
              </Button>
              <Input
                id="report-upload-input"
                type="file"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                onChange={handleFileChange}
                accept=".pdf"
              />
            </div>
            {errors.reportFile && (
              <p className="text-xs sm:text-sm text-red-500 mt-1">{errors.reportFile}</p>
            )}
            {!reportFile && existingReportUrl && !errors.reportFile && (
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                A previous report is already uploaded.
              </p>
            )}
            <p className="text-[10px] sm:text-xs text-muted-foreground">
              The report should include genetic insights, health risk
              predictions, and personalized recommendations.
            </p>
          </div>

          {/* Uploaded Files Preview */}
          {(uploadSuccess || reportFile) && (
            <div className="space-y-2 sm:space-y-3">
              <Label className="text-sm">Uploaded Documents</Label>
              <div className="border rounded-lg divide-y">
                <div className="p-3 sm:p-4 flex items-center justify-between hover:bg-muted/50 transition-colors gap-2">
                  <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                    <FileText className="h-4 w-4 sm:h-5 sm:w-5 text-primary shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-medium truncate">
                        {reportFile?.name || "Genetic_Report_Final.pdf"}
                      </p>
                      <p className="text-[10px] sm:text-xs text-muted-foreground">
                        Uploaded: Just now •{" "}
                        {reportFile
                          ? `${(reportFile.size / 1024 / 1024).toFixed(2)} MB`
                          : "12.5 MB"}
                      </p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" className="h-7 w-7 sm:h-8 sm:w-8 p-0 shrink-0">
                    <Download className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Raw Data Upload */}
          <div className="space-y-2 sm:space-y-3">
            <Label htmlFor="raw-data-upload" className="text-sm">
              Raw Data (optional)
            </Label>
            <div className="border-2 border-dashed border-border rounded-lg p-4 sm:p-6 text-center hover:border-primary/50 transition-colors relative">
              <Upload className="h-6 w-6 sm:h-8 sm:w-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-xs sm:text-sm font-medium text-foreground mb-1">
                Upload raw data file
              </p>
              <p className="text-[10px] sm:text-xs text-muted-foreground mb-3">
                PDF, CSV, or ZIP (Max 50MB)
              </p>
              <Button type="button" variant="outline" asChild className="h-8 sm:h-9 text-xs sm:text-sm">
                <Label htmlFor="raw-data-upload-input" className="cursor-pointer">
                  <Upload className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
                  Choose Raw Data File
                </Label>
              </Button>
              <Input
                id="raw-data-upload-input"
                type="file"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                onChange={handleRawDataFileChange}
                accept=".pdf,.csv,.zip,application/pdf,text/csv,application/zip"
              />
            </div>
            {(existingRawDataUrl || rawDataFile) && (
              <div className="border rounded-lg p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <FileText className="h-4 w-4 sm:h-5 sm:w-5 text-primary shrink-0" />
                  <p className="text-xs sm:text-sm font-medium truncate">
                    {rawDataFile?.name || "Raw_Data"}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {existingRawDataUrl && (
                    <>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-8 text-xs"
                        onClick={() => window.open(existingRawDataUrl, "_blank", "noopener,noreferrer")}
                      >
                        <Eye className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1" />
                        View
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-8 text-xs"
                        asChild
                      >
                        <a href={existingRawDataUrl} download target="_blank" rel="noopener noreferrer">
                          <Download className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1" />
                          Download
                        </a>
                      </Button>
                    </>
                  )}
                  {rawDataFile && !existingRawDataUrl && (
                    <p className="text-xs text-muted-foreground">Will be saved when you send report</p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Report Summary */}
          <div className="space-y-1.5 sm:space-y-2">
            <Label htmlFor="summary" className="text-sm">
              Report Summary for Client
            </Label>
            <Textarea
              id="summary"
              placeholder="Brief summary of key findings and recommendations..."
              rows={4}
              value={summary}
              onChange={(e) => {
                setSummary(e.target.value);
                if (errors.summary) {
                  setErrors((prev) => ({ ...prev, summary: undefined }));
                }
              }}
              maxLength={500}
              className="text-sm min-h-[100px] sm:min-h-[120px]"
            />
            {errors.summary && (
              <p className="text-xs sm:text-sm text-red-500 mt-1">{errors.summary}</p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 pt-3 sm:pt-4 border-t">
            <Button
              onClick={handleSendReport}
              className="w-full sm:flex-1 h-9 sm:h-10 text-sm"
              disabled={isSaving}
            >
              {isSaving ? (
                <Loader2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
              )}
              Send Report to Client
            </Button>
            <Button
              variant="outline"
              className="w-full sm:w-auto h-9 sm:h-10 text-sm"
              onClick={() => navigate(getStagePath("sample-collection", clientId))}
              disabled={isSaving}
            >
              Back
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
