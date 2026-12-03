import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Upload, FileText, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { toast } from "sonner";
import { Input } from "@/components/ui/input"; // Import Input
import { pregenApi } from "@/services/api";
import type { PregenClient } from "@/services/types";
import { uploadFile } from "@/services/api/fileUpload";
import { getStagePath } from "./workflowConfig";

export default function OmicsData() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const clientId = searchParams.get("id");
  const {
    data: clientResponse,
    isLoading: isClientLoading,
    isError: isClientError,
    error: clientError,
  } = useQuery({
    queryKey: ["pregen-client", clientId],
    queryFn: () => pregenApi.get(clientId!),
    select: (response) => response.data,
    enabled: Boolean(clientId),
  });
  const [omicsFile, setOmicsFile] = useState<File | null>(null);
  const [existingOmicsUrl, setExistingOmicsUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const updateMutation = useMutation({
    mutationFn: (payload: Partial<PregenClient>) =>
      pregenApi.update(clientId!, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pregen-clients"] });
      queryClient.invalidateQueries({ queryKey: ["pregen-client", clientId] });
    },
  });
  const isSaving = updateMutation.isPending;

  useEffect(() => {
    if (!clientResponse) return;
    setExistingOmicsUrl(clientResponse.omics_data_url || null);
  }, [clientResponse]);

  if (!clientId) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-6 space-y-4">
            <p className="font-semibold text-lg text-foreground">
              Select a client to continue
            </p>
            <p className="text-sm text-muted-foreground">
              Please complete sample collection before uploading omics data.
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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files ? e.target.files[0] : null;
    setOmicsFile(file);
    if (file) {
      setExistingOmicsUrl(null);
    }
    if(file) {
      setError(null); // Clear error when file is selected
      toast.success(`${file.name} selected.`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!omicsFile && !existingOmicsUrl) {
      const msg = "Please upload the omics data file.";
      setError(msg);
      toast.error(msg);
      return;
    }

    let omicsUrl = existingOmicsUrl || undefined;
    if (omicsFile) {
      try {
        omicsUrl = await uploadFile(omicsFile, "pregen");
      } catch (err) {
        const msg = "Failed to upload the omics data file.";
        setError(msg);
        toast.error(msg);
        return;
      }
    }

    const payload: Partial<PregenClient> = {
      omics_data_url: omicsUrl,
      enrollment_step: "report",
      status: "Omics Data Uploaded",
    };

    try {
      await updateMutation.mutateAsync(payload);
      toast.success("Omics data uploaded successfully!");
      navigate(getStagePath("report", clientId));
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to upload omics data"
      );
    }
  };

  return (
    <div className="min-h-screen bg-background p-4 lg:p-8 space-y-6 animate-fade-in">
      {/* Breadcrumb */}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to="/pregen">Pregen / TransGENID</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Omics Data Processing</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to={getStagePath("sample-collection", clientId)}>
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
            Sample Processing & Omics Data
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Genetic Counseling Workflow - Step 6 of 7
          </p>
        </div>
      </div>

      {/* Status Card */}
      <Card className="mx-auto border-primary/20">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-success/10 flex items-center justify-center flex-shrink-0">
              <CheckCircle2 className="h-6 w-6 text-success" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-lg text-foreground mb-1">
                Sample Received
              </h3>
              <p className="text-sm text-muted-foreground">
                Sample has been received at the laboratory and is being
                processed for genomic and proteomic analysis.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Upload Form */}
      <Card className="mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            Upload Omics Data Files
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Omics Data Upload */}
            <div className="space-y-3">
              <Label htmlFor="omics-data-upload">
                Upload Omics Data <span className="text-red-500">*</span>
              </Label>
              <div className="border-2 border-dashed border-border rounded-lg p-8 hover:border-primary/50 transition-colors relative">
                <div className="text-center">
                  <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-base font-medium text-foreground mb-2">
                    {omicsFile ? omicsFile.name : "Upload Omics Data Files"}
                  </p>
                  <p className="text-sm text-muted-foreground mb-6">
                    Upload genomic, proteomic, or any other omics data files
                    (Max 500MB per file)
                  </p>
                  <Button type="button" variant="outline" asChild>
                    <Label htmlFor="omics-file-input" className="cursor-pointer">
                      <Upload className="h-4 w-4 mr-2" />
                      Browse Files
                    </Label>
                  </Button>
                  <Input
                    id="omics-file-input"
                    type="file"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    onChange={handleFileChange}
                  />
                </div>
              </div>
              {error && (
                <p className="text-sm text-red-500 mt-1">{error}</p>
              )}
              {!omicsFile && existingOmicsUrl && !error && (
                <p className="text-sm text-muted-foreground mt-1">
                  A previous omics file is already uploaded.
                </p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t">
              <Button type="submit" className="w-full sm:flex-1" disabled={isSaving}>
                {isSaving && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Save Data & Proceed to Report Generation
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full sm:w-auto"
                onClick={() =>
                  navigate(getStagePath("sample-collection", clientId))
                }
                disabled={isSaving}
              >
                Back
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
