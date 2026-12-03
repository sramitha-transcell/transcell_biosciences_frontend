import { useEffect, useState, useMemo } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, FileText, Upload, PenTool, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { SignaturePad } from "@/components/SignaturePad"; // Assuming this component exists
import { toast } from "sonner";
import { pregenApi } from "@/services/api";
import type { PregenClient } from "@/services/types";
import { uploadBase64 } from "@/services/api/fileUpload";
import { getStagePath } from "./workflowConfig";

// Define error state type
type FormErrors = {
  medicalHistory?: string;
  consentChecked?: string;
  signature?: string;
};

export default function ConsentForm() {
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
  const [consentChecked, setConsentChecked] = useState();
  const [medicalHistory, setMedicalHistory] = useState(
    ""
  );
  const [signature, setSignature] = useState<string>("");
  const [errors, setErrors] = useState<FormErrors>({});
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
      const storedUser =
        localStorage.getItem("auth_user") ||
        sessionStorage.getItem("auth_user");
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

  const isAdmin = userRole === "ADMIN" || userRole === "MASTER" || userRole === "PREGEN_ADMIN";
  // View-only for ADMIN or MASTER or PREGEN_ADMIN when consent is already recorded
  const isViewOnly = isAdmin && (clientResponse?.status === "Consent Recorded" || 
    clientResponse?.status === "Sample Collection Scheduled") ;

  const handleSignatureSave = (dataUrl: string) => {
    console.log("Signature captured:", dataUrl ? "Data URL present" : "No data");
    console.log("Data URL length:", dataUrl?.length || 0);
    console.log("Data URL starts with data:", dataUrl?.startsWith("data:"));
    console.log("Data URL is HTTP URL:", dataUrl?.startsWith("http"));
    setSignature(dataUrl);
    if (errors.signature) {
      setErrors((prev) => ({ ...prev, signature: undefined }));
    }
  };

  useEffect(() => {
    if (!clientResponse) return;
    setMedicalHistory(
      clientResponse.report_summary ||
        ""
    );
    // Load existing consent signature if available
    if (clientResponse.consent_signature_url) {
      setSignature(clientResponse.consent_signature_url);
    }
  }, [clientResponse]);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!medicalHistory) {
      newErrors.medicalHistory = "Detailed medical history is required.";
    } else if (medicalHistory.length > 500) {
      newErrors.medicalHistory =
        "Medical history cannot exceed 500 characters.";
    }

    if (!consentChecked) {
      newErrors.consentChecked = "You must agree to the consent form.";
    }

    if (!signature) {
      newErrors.signature = "A signature is required to provide consent.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isViewOnly) {
      // In view-only mode, ignore submit
      return;
    }
    const isValid = validateForm();
    if (!clientId) {
      toast.error("Missing client reference. Start from enrollment.");
      return;
    }
    if (!isValid) {
      toast.error(errors.consentChecked || "Please correct the errors in the form.");
      return;
    }

    console.log("Signature state:", signature ? "Present" : "Missing");
    console.log("Signature starts with data:", signature?.startsWith("data:"));
    console.log("Signature starts with http:", signature?.startsWith("http"));
    console.log("Signature length:", signature?.length || 0);

    let signatureUrl = "";
    
    // If signature is already an HTTP URL (returned by SignaturePad), use it directly
    if (signature && signature.startsWith("http")) {
      signatureUrl = signature;
      console.log("Using signature URL directly:", signatureUrl);
    }
    // If signature is a data URL, upload it
    else if (signature && signature.startsWith("data:")) {
      try {
        console.log("Uploading signature data URL...");
        signatureUrl = await uploadBase64(
          signature,
          `pregen_consent_signature_${clientId}`,
          "pregen"
        );
        console.log("Signature uploaded successfully:", signatureUrl);
      } catch (err) {
        console.error("Signature upload error:", err);
        toast.error("Failed to upload signature. Please try again.");
        return;
      }
    } else {
      console.log("No signature to upload or invalid format");
    }

    // Define later stages where status and enrollment_step should not be updated
    const laterStages = ["sample-collection", "report"];
    const currentStage = clientResponse?.enrollment_step || "";
    const shouldUpdateProgress = !laterStages.includes(currentStage);

    const payload: Partial<PregenClient> = {
      report_summary: medicalHistory,
      consent_signature_url: signatureUrl,
      ...(shouldUpdateProgress && { 
        enrollment_step: "sample-collection",
        status: "Consent Recorded" 
      }),
    };

    console.log("Payload being sent:", payload);

    try {
      await updateMutation.mutateAsync(payload);
      toast.success("Consent submitted! Notification sent to Technical Department.");
      navigate(getStagePath("sample-collection", clientId));
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to submit consent"
      );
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
              Please complete previous steps before submitting consent.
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
            <BreadcrumbPage>Consent Form</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to={getStagePath("detailed-medical-history", clientId)}>
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
            Consent Form
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Genetic Counseling Workflow - Step 4 of 7
          </p>
        </div>
      </div>

      {/* Form */}
      <Card className="mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            Consent & Authorization
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Detailed Medical History */}
            <div className="space-y-2">
              <Label htmlFor="detailedHistory">
                Detailed Medical History{" "}
                <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="detailedHistory"
                value={medicalHistory}
                onChange={(e) => {
                  setMedicalHistory(e.target.value);
                  if (errors.medicalHistory) {
                    setErrors((prev) => ({ ...prev, medicalHistory: undefined }));
                  }
                }}
                placeholder="Please provide any additional medical history, procedures, surgeries, or ongoing treatments..."
                rows={6}
                className="resize-none"
                maxLength={500}
                disabled={isViewOnly}
                readOnly={isViewOnly}
              />
              <p className="text-xs text-muted-foreground">
                This information helps us provide better genetic counseling
                services.
              </p>
              {errors.medicalHistory && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.medicalHistory}
                </p>
              )}
            </div>

            {/* Consent Document */}
            <Card className="bg-muted/30 border-primary/20">
              <CardContent className="p-6 space-y-4">
                <h3 className="font-semibold text-lg text-foreground">
                  Consent for Predictive Health Study
                </h3>
                <div className="space-y-3 text-sm text-muted-foreground max-h-64 overflow-y-auto">
                  {/* Consent text ... */}
                  <p>
                    I hereby consent to participate in the Pregen/TransGENID
                    predictive health study conducted by Transcell Biosciences.
                    I understand that:
                  </p>
                  <ul className="list-disc list-inside space-y-2 ml-2">
                    <li>
                      This study involves genetic testing and analysis to
                      predict potential health risks and provide personalized
                      health insights.
                    </li>
                    {/* ... other list items */}
                    <li>
                      My samples and data may be stored for future research
                      purposes, subject to ethical guidelines and my continued
                      consent.
                    </li>
                  </ul>
                  <p className="pt-2">
                    I have read and understood all the information provided
                    above. I have had the opportunity to ask questions and all
                    my questions have been answered satisfactorily.
                  </p>
                </div>

                {/* Consent Checkbox */}
                <div className="flex items-start space-x-3 pt-4 border-t">
                  <Checkbox
                    id="consent"
                    checked={consentChecked}
                    onCheckedChange={(checked) => {
                      setConsentChecked(checked as any);
                      if (errors.consentChecked) {
                        setErrors((prev) => ({
                          ...prev,
                          consentChecked: undefined,
                        }));
                      }
                    }}
                    disabled={isViewOnly}
                  />
                  <Label
                    htmlFor="consent"
                    className="font-medium cursor-pointer leading-relaxed"
                  >
                    I agree to participate in the predictive health study and
                    consent to the collection, analysis, and storage of my
                    biological samples and health information as described
                    above. <span className="text-red-500">*</span>
                  </Label>
                </div>
              </CardContent>
            </Card>

            {/* Digital Signature */}
            <div className="space-y-3">
              <Label>
                Digital Signature <span className="text-red-500">*</span>
              </Label>
              {!isViewOnly ? (
                <>
                  <SignaturePad
                    onSignatureSave={handleSignatureSave}
                    enabledTabs={["draw", "upload"]}
                  />
                  {signature && (
                    <div className="mt-4">
                      <p className="text-sm text-muted-foreground mb-2">
                        Saved Signature:
                      </p>
                      <img
                        src={signature}
                        alt="Signature"
                        className="border rounded-lg max-w-xs"
                      />
                    </div>
                  )}
                  {errors.signature && (
                    <p className="text-sm text-red-500 mt-1">
                      {errors.signature}
                    </p>
                  )}
                </>
              ) : (
                signature && (
                  <div className="mt-4">
                    <p className="text-sm text-muted-foreground mb-2">
                      Saved Signature:
                    </p>
                    <img
                      src={signature}
                      alt="Signature"
                      className="border rounded-lg max-w-xs"
                    />
                  </div>
                )
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t">
              {!isViewOnly && (
                <Button
                  type="submit"
                  className="w-full sm:flex-1"
                  disabled={isSaving}
                >
                  {isSaving && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Submit Consent
                </Button>
              )}
              <Button
                type="button"
                variant="outline"
                className="w-full sm:w-auto"
                onClick={() =>
                  navigate(getStagePath("detailed-medical-history", clientId))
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
