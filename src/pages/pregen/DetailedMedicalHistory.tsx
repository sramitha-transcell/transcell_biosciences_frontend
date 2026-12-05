import { useState, useEffect, useMemo } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, FileText, Save, Loader2, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input"; // Keep Input
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { SignaturePad } from "@/components/SignaturePad"; // Using the imported component
import { toast } from "sonner";
import type { PregenClient } from "@/services/types";
import { getStagePath, getNextCompletedStage } from "./workflowConfig";
import { PregenWorkflowTabs } from "./PregenWorkflowTabs";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/redux/store";
import {
  clearSelectedPregenClient,
  getPregenClient,
  updatePregenClient,
} from "@/redux/Action/action";
import { uploadBase64 } from "@/services/api/fileUpload";

// Define error state types
type FormErrors = {
  presentComplaints?: string;
  pastMedicalHistory?: string;
  medications?: string;
  pastSurgeryHistory?: string;
  familyHealthHistory?: string;
  allergies?: string;
  dietLifestyle?: string;
  signature?: string;
};



export default function DetailedMedicalHistory() {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { id: routeId } = useParams<{ id?: string }>();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const isWorkflowChild = location.pathname.startsWith("/pregen/workflow/");
  const clientId = routeId || searchParams.get("id") || "";
  const { selected, selectedId, detailsLoading, error } = useSelector(
    (state: RootState) => state.pregen
  );
  const client =
    clientId && selected && String(selected.id) === clientId ? selected : null;
  const [isSaving, setIsSaving] = useState(false);
  const isClientLoading =
    Boolean(clientId) &&
    detailsLoading &&
    (!selectedId || String(selectedId) === clientId ? !client : true);
  // Form states
  const [presentComplaints, setPresentComplaints] = useState("");
  const [pastMedicalHistory, setPastMedicalHistory] = useState("");
  const [medications, setMedications] = useState("");
  const [pastSurgeryHistory, setPastSurgeryHistory] = useState("");
  const [familyHealthHistory, setFamilyHealthHistory] = useState("");
  const [allergies, setAllergies] = useState("");
  const [dietLifestyle, setDietLifestyle] = useState("");
  const [signaturePreview, setSignaturePreview] = useState<string>("");
  const [storedSignatureUrl, setStoredSignatureUrl] = useState<string | null>(null);

  // Error state
  const [errors, setErrors] = useState<FormErrors>({});
  useEffect(() => {
    if (clientId) {
      if (!isWorkflowChild || !client) {
        dispatch(getPregenClient(clientId));
      }
    } else {
      dispatch(clearSelectedPregenClient());
    }
  }, [dispatch, clientId, isWorkflowChild, client]);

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

  // Check if user is ADMIN or MASTER or PREGEN_ADMIN
  const isAdmin = userRole === "ADMIN" || userRole === "MASTER" || userRole === "PREGEN_ADMIN";
  const isPregenUser = userRole === "PREGEN";
  const isPregenTechnician = userRole === "PREGEN_TECHNICAL";
  // Check if status is "Medical History Drafted" for view-only mode
  const isViewOnly = ((isAdmin || isPregenTechnician) && (client?.status === "Medical History Captured" || 
    client?.status === "Consent Recorded" || 
    client?.status === "Sample Collection Scheduled" ||
    client?.status === "Report Generated") ) || (isPregenUser && client?.status === "Report Generated");
  const handleSignatureSave = (dataUrl: string) => {
    setSignaturePreview(dataUrl);
    setStoredSignatureUrl(null);
    if (errors.signature) {
      setErrors((prev) => ({ ...prev, signature: undefined }));
    }
  };

  useEffect(() => {
    if (!client) return;
    const history = client.medical_history || {};
    setPresentComplaints(history.present_complaints || "");
    setPastMedicalHistory(history.past_medical_history || "");
    setMedications(history.medications || "");
    setPastSurgeryHistory(history.past_surgery_history || "");
    setFamilyHealthHistory(history.family_health_history || "");
    setAllergies(history.allergies || "");
    setDietLifestyle(history.diet_lifestyle || "");
    if (history.signature_url) {
      setSignaturePreview(history.signature_url);
      setStoredSignatureUrl(history.signature_url);
    } else {
      setSignaturePreview("");
      setStoredSignatureUrl(null);
    }
  }, [client]);

  const handleSaveDraft = async () => {
    if (!clientId) {
      toast.error("Missing client reference. Start from enrollment.");
      return;
    }

    let signatureUrl = storedSignatureUrl || "";
    if (signaturePreview && signaturePreview.startsWith("data:")) {
      try {
        signatureUrl = await uploadBase64(
          signaturePreview,
          `pregen_medical_history_signature_${clientId}`,
          "pregen"
        );
      } catch (err) {
        toast.error("Failed to upload signature. Please try again.");
        return;
      }
    }

    const payload: Partial<PregenClient> = {
      medical_history: {
        present_complaints: presentComplaints,
        past_medical_history: pastMedicalHistory,
        medications,
        past_surgery_history: pastSurgeryHistory,
        family_health_history: familyHealthHistory,
        allergies,
        diet_lifestyle: dietLifestyle,
        signature_url: signatureUrl,
      },
    };

    try {
      setIsSaving(true);
      await dispatch(updatePregenClient(clientId, payload) as any);
      toast.success("Draft saved successfully!");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to save draft"
      );
    } finally {
      setIsSaving(false);
    }
  };

  // Clear error function
  const clearError = (fieldName: keyof FormErrors) => {
    setErrors((prev) => ({ ...prev, [fieldName]: undefined }));
  };

  // Validation function
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    const checkField = (
      field: keyof FormErrors,
      value: string,
      fieldName: string
    ) => {
      // Only validate length, not required
      if (value && value.length > 500) {
        newErrors[field] = `${fieldName} cannot exceed 500 characters.`;
      }
    };

    checkField("presentComplaints", presentComplaints, "Present Complaints");
    checkField(
      "pastMedicalHistory",
      pastMedicalHistory,
      "Past Medical History"
    );
    checkField("medications", medications, "Medications");
    checkField(
      "pastSurgeryHistory",
      pastSurgeryHistory,
      "Past Surgery History"
    );
    checkField(
      "familyHealthHistory",
      familyHealthHistory,
      "Family Health History"
    );
    checkField("allergies", allergies, "Allergies");
    checkField("dietLifestyle", dietLifestyle, "Diet and Lifestyle");

    // Signature is no longer required

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientId) {
      toast.error("Missing client reference. Start from enrollment.");
      return;
    }
    if (!validateForm()) {
      toast.error("Please correct the errors in the form.");
      return;
    }

    let signatureUrl = storedSignatureUrl || "";
    if (signaturePreview) {
      if (signaturePreview.startsWith("data:")) {
        try {
          signatureUrl = await uploadBase64(
            signaturePreview,
            `pregen_medical_history_signature_${clientId}`,
            "pregen"
          );
        } catch (err) {
          toast.error("Failed to upload signature. Please try again.");
          return;
        }
      } else {
        signatureUrl = signaturePreview;
      }
    }

    // Define later stages where status and enrollment_step should not be updated
    const laterStages = ["sample-collection", "report"];
    const currentStage = client?.enrollment_step || "";
    const shouldUpdateProgress = !laterStages.includes(currentStage);

    const payload: Partial<PregenClient> = {
      medical_history: {
        // Preserve existing medical history data and update with new values
        ...client?.medical_history,
        present_complaints: presentComplaints,
        past_medical_history: pastMedicalHistory,
        medications,
        past_surgery_history: pastSurgeryHistory,
        family_health_history: familyHealthHistory,
        allergies,
        diet_lifestyle: dietLifestyle,
        signature_url: signatureUrl,
      },
      ...(shouldUpdateProgress && { 
        enrollment_step: "sample-collection",
        status: "Medical History Captured" 
      }),
    };

    try {
      setIsSaving(true);
      await dispatch(updatePregenClient(clientId, payload) as any);
      toast.success("Medical history saved!");
      navigate(getStagePath("sample-collection", clientId));
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to save medical history"
      );
    } finally {
      setIsSaving(false);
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
              Please complete previous steps before entering medical history.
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

  if (error && !client) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-6 space-y-4">
            <p className="text-lg font-semibold text-destructive">
              Failed to load client
            </p>
            <p className="text-sm text-muted-foreground">
              {error}
            </p>
            <Button onClick={() => navigate("/pregen")}>Back to list</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const signatureSrc = signaturePreview || storedSignatureUrl || "";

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
                <BreadcrumbPage className="text-xs sm:text-sm">Detailed Medical History</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          {/* Header */}
          <div className="flex items-start sm:items-center gap-3 sm:gap-4">
            <Link to={getStagePath("health-check", clientId)}>
              <Button variant="ghost" size="icon" className="h-8 w-8 sm:h-10 sm:w-10 shrink-0">
                <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
              </Button>
            </Link>
            <div className="flex-1 min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
                <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-foreground">
                  Detailed Medical History
                </h1>
                {isViewOnly && (
                  <div className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-0.5 sm:py-1 bg-muted rounded-md w-fit">
                    <Eye className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground" />
                    <span className="text-xs sm:text-sm text-muted-foreground font-medium">View Only</span>
                  </div>
                )}
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">
                Genetic Counseling Workflow - Step 3 of 5
              </p>
            </div>
            {(() => {
              if((isAdmin) && client?.status === "Medical History Captured"){
                return null;
              }
              const nextStage = getNextCompletedStage("detailed-medical-history", client?.enrollment_step);
              return nextStage ? (
                <Link to={getStagePath(nextStage, clientId)}>
                  <Button variant="ghost" size="icon" className="h-8 w-8 sm:h-10 sm:w-10 shrink-0">
                    <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" />
                  </Button>
                </Link>
              ) : null;
            })()}
          </div>

          <PregenWorkflowTabs activeStage="detailed-medical-history" clientId={clientId} client={client} />
        </>
      )}

      {/* Form */}
      <Card className="mx-auto">
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <FileText className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
            Complete Medical History
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0">
          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
            <div className="space-y-1.5 sm:space-y-2">
              <Label htmlFor="presentComplaints" className="text-sm">
                Present Complaints
              </Label>
              <Textarea
                id="presentComplaints"
                placeholder="Describe your current health complaints or concerns"
                rows={3}
                value={presentComplaints}
                onChange={(e) => {
                  setPresentComplaints(e.target.value);
                  clearError("presentComplaints");
                }}
                maxLength={500}
                disabled={isViewOnly}
                readOnly={isViewOnly}
                className="text-sm min-h-[80px] sm:min-h-[100px]"
              />
              {errors.presentComplaints && (
                <p className="text-xs sm:text-sm text-red-500 mt-1">
                  {errors.presentComplaints}
                </p>
              )}
            </div>

            <div className="space-y-1.5 sm:space-y-2">
              <Label htmlFor="pastMedicalHistory" className="text-sm">
                Past Medical History
              </Label>
              <Textarea
                id="pastMedicalHistory"
                placeholder="Provide details of your past medical conditions and treatments"
                rows={3}
                value={pastMedicalHistory}
                onChange={(e) => {
                  setPastMedicalHistory(e.target.value);
                  clearError("pastMedicalHistory");
                }}
                maxLength={500}
                disabled={isViewOnly}
                readOnly={isViewOnly}
                className="text-sm min-h-[80px] sm:min-h-[100px]"
              />
              {errors.pastMedicalHistory && (
                <p className="text-xs sm:text-sm text-red-500 mt-1">
                  {errors.pastMedicalHistory}
                </p>
              )}
            </div>

            <div className="space-y-1.5 sm:space-y-2">
              <Label htmlFor="medications" className="text-sm">
                Medications
              </Label>
              <Textarea
                id="medications"
                placeholder="List all current medications with dosage"
                rows={3}
                value={medications}
                onChange={(e) => {
                  setMedications(e.target.value);
                  clearError("medications");
                }}
                maxLength={500}
                disabled={isViewOnly}
                readOnly={isViewOnly}
                className="text-sm min-h-[80px] sm:min-h-[100px]"
              />
              {errors.medications && (
                <p className="text-xs sm:text-sm text-red-500 mt-1">
                  {errors.medications}
                </p>
              )}
            </div>

            <div className="space-y-1.5 sm:space-y-2">
              <Label htmlFor="pastSurgeryHistory" className="text-sm">
                Past Surgery History
              </Label>
              <Textarea
                id="pastSurgeryHistory"
                placeholder="Describe any previous surgeries and dates"
                rows={3}
                value={pastSurgeryHistory}
                onChange={(e) => {
                  setPastSurgeryHistory(e.target.value);
                  clearError("pastSurgeryHistory");
                }}
                maxLength={500}
                disabled={isViewOnly}
                readOnly={isViewOnly}
                className="text-sm min-h-[80px] sm:min-h-[100px]"
              />
              {errors.pastSurgeryHistory && (
                <p className="text-xs sm:text-sm text-red-500 mt-1">
                  {errors.pastSurgeryHistory}
                </p>
              )}
            </div>

            <div className="space-y-1.5 sm:space-y-2">
              <Label htmlFor="familyHealthHistory" className="text-sm">
                Family Health History
              </Label>
              <Textarea
                id="familyHealthHistory"
                placeholder="Provide details about family members' health conditions"
                rows={3}
                value={familyHealthHistory}
                onChange={(e) => {
                  setFamilyHealthHistory(e.target.value);
                  clearError("familyHealthHistory");
                }}
                maxLength={500}
                disabled={isViewOnly}
                readOnly={isViewOnly}
                className="text-sm min-h-[80px] sm:min-h-[100px]"
              />
              {errors.familyHealthHistory && (
                <p className="text-xs sm:text-sm text-red-500 mt-1">
                  {errors.familyHealthHistory}
                </p>
              )}
            </div>

            <div className="space-y-1.5 sm:space-y-2">
              <Label htmlFor="allergies" className="text-sm">
                Allergies if Any
              </Label>
              <Textarea
                id="allergies"
                placeholder="List any known allergies (food, medication, environmental)"
                rows={3}
                value={allergies}
                onChange={(e) => {
                  setAllergies(e.target.value);
                  clearError("allergies");
                }}
                maxLength={500}
                disabled={isViewOnly}
                readOnly={isViewOnly}
                className="text-sm min-h-[80px] sm:min-h-[100px]"
              />
              {errors.allergies && (
                <p className="text-xs sm:text-sm text-red-500 mt-1">
                  {errors.allergies}
                </p>
              )}
            </div>

            <div className="space-y-1.5 sm:space-y-2">
              <Label htmlFor="dietLifestyle" className="text-sm">
                Diet and Lifestyle Details{" "}
              </Label>
              <Textarea
                id="dietLifestyle"
                placeholder="Include: Number of meals, timing, smoking & drinking habits, exercise routine & duration, etc."
                rows={4}
                value={dietLifestyle}
                onChange={(e) => {
                  setDietLifestyle(e.target.value);
                  clearError("dietLifestyle");
                }}
                maxLength={500}
                disabled={isViewOnly}
                readOnly={isViewOnly}
                className="text-sm min-h-[100px] sm:min-h-[120px]"
              />
              {errors.dietLifestyle && (
                <p className="text-xs sm:text-sm text-red-500 mt-1">
                  {errors.dietLifestyle}
                </p>
              )}
            </div>

            {/* Signature Section - RESTORED */}
            <div className="space-y-1.5 sm:space-y-2 pt-3 sm:pt-4 border-t">
              <Label className="text-sm">
                {isViewOnly ? "Signature" : "Upload Signature"}
              </Label>
              {isViewOnly ? (
                signatureSrc ? (
                  <div className="mt-2">
                    <img
                      src={signatureSrc}
                      alt="Signature"
                      className="border rounded-lg max-w-[200px] sm:max-w-xs bg-white"
                    />
                  </div>
                ) : (
                  <p className="text-xs sm:text-sm text-muted-foreground">No signature available</p>
                )
              ) : (
                <>
                  <SignaturePad
                    onSignatureSave={handleSignatureSave}
                    enabledTabs={["draw", "upload"]}
                  />
                  {signatureSrc && (
                    <div className="mt-3 sm:mt-4">
                      <p className="text-xs sm:text-sm text-muted-foreground mb-2">
                        Saved Signature:
                      </p>
                      <img
                        src={signatureSrc}
                        alt="Signature"
                        className="border rounded-lg max-w-[200px] sm:max-w-xs bg-white"
                      />
                    </div>
                  )}
                  {errors.signature && (
                    <p className="text-xs sm:text-sm text-red-500 mt-1">
                      {errors.signature}
                    </p>
                  )}
                </>
              )}
            </div>

            {/* Action Buttons */}
            {!isViewOnly && (
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 pt-3 sm:pt-4 border-t">
              <Button type="submit" className="w-full sm:flex-1 h-9 sm:h-10 text-sm" disabled={isSaving}>
                {isSaving && (
                  <Loader2 className="mr-1.5 sm:mr-2 h-3.5 w-3.5 sm:h-4 sm:w-4 animate-spin" />
                )}
                Proceed to Consent Form
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full sm:w-auto h-9 sm:h-10 text-sm"
                onClick={handleSaveDraft}
                disabled={isSaving}
              >
                <Save className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
                Save Draft
              </Button>
            </div>)}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}


