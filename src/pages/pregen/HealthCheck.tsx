import { useEffect, useState, useMemo } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Heart, Activity, Save, Upload, Loader2, Clock, Eye, Users } from "lucide-react";
import { SideTabsLayout } from "@/components/SideTabsLayout";
import { PregenWorkflowTabs } from "./PregenWorkflowTabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { toast } from "sonner";
import type { PregenClient, PregenFamilyHistoryEntry } from "@/services/types";
import { getStagePath, getNextCompletedStage } from "./workflowConfig";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/redux/store";
import {
  clearSelectedPregenClient,
  getPregenClient,
  updatePregenClient,
} from "@/redux/Action/action";
import { uploadFile } from "@/services/api/fileUpload";

// Define error state types
type HealthCheckErrors = {
  hasChronicDisease?: string;
  chronicDiseaseWhen?: string;
  chronicDetails?: string;
  otherMedicalInfo?: string;
  hasGeneticTesting?: string;
  geneticTestingAge?: string;
  reportFile?: string;
  relativeGeneticTesting?: string;
  relationship?: string;
  familyHistory?: string; // General error for the table
};

type FamilyHistoryRowErrors = {
  chronicDisease?: string;
  ageAtDiagnosis?: string;
  currentAge?: string;
};

type FamilyHistoryRow = {
  id: number;
  relationship: string;
  numbers: string;
  chronicDisease: string;
  ageAtDiagnosis: string;
  currentAge: string;
  ageAtDeath: string;
  errors: FamilyHistoryRowErrors; // Row-level errors
};

const buildDefaultFamilyHistory = (): FamilyHistoryRow[] => [
  { id: 1, relationship: "Father", numbers: "", chronicDisease: "", ageAtDiagnosis: "", currentAge: "", ageAtDeath: "", errors: {} },
  { id: 2, relationship: "Mother", numbers: "", chronicDisease: "", ageAtDiagnosis: "", currentAge: "", ageAtDeath: "", errors: {} },
  { id: 3, relationship: "Brother", numbers: "", chronicDisease: "", ageAtDiagnosis: "", currentAge: "", ageAtDeath: "", errors: {} },
  { id: 4, relationship: "Sister", numbers: "", chronicDisease: "", ageAtDiagnosis: "", currentAge: "", ageAtDeath: "", errors: {} },
  { id: 5, relationship: "Son", numbers: "", chronicDisease: "", ageAtDiagnosis: "", currentAge: "", ageAtDeath: "", errors: {} },
  { id: 6, relationship: "Daughter", numbers: "", chronicDisease: "", ageAtDiagnosis: "", currentAge: "", ageAtDeath: "", errors: {} },
  { id: 7, relationship: "Maternal Aunt", numbers: "", chronicDisease: "", ageAtDiagnosis: "", currentAge: "", ageAtDeath: "", errors: {} },
  { id: 8, relationship: "Maternal Uncle", numbers: "", chronicDisease: "", ageAtDiagnosis: "", currentAge: "", ageAtDeath: "", errors: {} },
  { id: 9, relationship: "Paternal Aunt", numbers: "", chronicDisease: "", ageAtDiagnosis: "", currentAge: "", ageAtDeath: "", errors: {} },
  { id: 10, relationship: "Paternal Uncle", numbers: "", chronicDisease: "", ageAtDiagnosis: "", currentAge: "", ageAtDeath: "", errors: {} },
  { id: 11, relationship: "Maternal Grandfather", numbers: "", chronicDisease: "", ageAtDiagnosis: "", currentAge: "", ageAtDeath: "", errors: {} },
  { id: 12, relationship: "Maternal Grandmother", numbers: "", chronicDisease: "", ageAtDiagnosis: "", currentAge: "", ageAtDeath: "", errors: {} },
  { id: 13, relationship: "Paternal Grandfather", numbers: "", chronicDisease: "", ageAtDiagnosis: "", currentAge: "", ageAtDeath: "", errors: {} },
  { id: 14, relationship: "Paternal Grandmother", numbers: "", chronicDisease: "", ageAtDiagnosis: "", currentAge: "", ageAtDeath: "", errors: {} },
  { id: 15, relationship: "Cousins", numbers: "", chronicDisease: "", ageAtDiagnosis: "", currentAge: "", ageAtDeath: "", errors: {} },
  { id: 16, relationship: "Half-brother/sister", numbers: "", chronicDisease: "", ageAtDiagnosis: "", currentAge: "", ageAtDeath: "", errors: {} },
  { id: 17, relationship: "Any other relative", numbers: "", chronicDisease: "", ageAtDiagnosis: "", currentAge: "", ageAtDeath: "", errors: {} },
  { id: 18, relationship: "Any other relation", numbers: "", chronicDisease: "", ageAtDiagnosis: "", currentAge: "", ageAtDeath: "", errors: {} },
];

const mergeFamilyHistory = (
  baseRows: FamilyHistoryRow[],
  apiRows?: PregenFamilyHistoryEntry[]
) => {
  if (!apiRows?.length) return baseRows;
  const updated = baseRows.map((row) => {
    const match = apiRows.find((entry) => entry.relationship === row.relationship);
    if (!match) return row;
    return {
      ...row,
      numbers: typeof match.numbers === "number" ? String(match.numbers) : "",
      chronicDisease: match.chronic_disease || "",
      ageAtDiagnosis:
        typeof match.age_at_diagnosis === "number"
          ? String(match.age_at_diagnosis)
          : "",
      currentAge:
        typeof match.current_age === "number" ? String(match.current_age) : "",
      ageAtDeath:
        typeof match.age_at_death === "number" ? String(match.age_at_death) : "",
      errors: {},
    };
  });

  const remaining = apiRows.filter(
    (entry) => !baseRows.some((row) => row.relationship === entry.relationship)
  );

  const extras = remaining.map((entry, index) => ({
    id: baseRows.length + index + 1,
    relationship: entry.relationship || `Relative ${index + 1}`,
    numbers: entry.numbers ? String(entry.numbers) : "",
    chronicDisease: entry.chronic_disease || "",
    ageAtDiagnosis: entry.age_at_diagnosis
      ? String(entry.age_at_diagnosis)
      : "",
    currentAge: entry.current_age ? String(entry.current_age) : "",
    ageAtDeath: entry.age_at_death ? String(entry.age_at_death) : "",
    errors: {},
  }));

  return [...updated, ...extras];
};

export default function HealthCheck() {
  const navigate = useNavigate();
  const { id: routeId } = useParams<{ id?: string }>();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const isWorkflowChild = location.pathname.startsWith("/pregen/workflow/");
  const clientId = routeId || searchParams.get("id") || "";
  const dispatch = useDispatch<AppDispatch>();
  const { selected, selectedId, detailsLoading, error } = useSelector(
    (state: RootState) => state.pregen
  );
  const client =
    clientId && selected && String(selected.id) === clientId ? selected : null;
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("medical");
  const isClientLoading =
    Boolean(clientId) &&
    detailsLoading &&
    (!selectedId || String(selectedId) === clientId ? !client : true);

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
  const isAdmin = userRole === "ADMIN" || userRole === "MASTER" || userRole === "PREGEN_ADMIN" ;

  const isPregenUser = userRole === "PREGEN";

  const isPregenTechnician = userRole === "PREGEN_TECHNICAL";
  // Check if client status is "Payment Completed" (health check pending)
  const isHealthCheckPending = client?.status === "Payment Completed";
  // Check if status is "Health Check Completed" for view-only mode (ADMIN only)
  const isViewOnly = ((isAdmin || isPregenTechnician) && (client?.status === "Health Check Completed" ||
     client?.status === "Medical History Captured" || 
     client?.status === "Consent Recorded" || 
     client?.status === "Sample Collection Scheduled" ||
     client?.status === "Report Generated") ) || (isPregenUser && client?.status === "Report Generated");;

  // Form states
  const [hasChronicDisease, setHasChronicDisease] = useState<string>("yes");
  const [chronicDiseaseWhen, setChronicDiseaseWhen] =
    useState<string>("Since 2020");
  const [chronicDetails, setChronicDetails] = useState<string>("");
  const [otherMedicalInfo, setOtherMedicalInfo] = useState<string>("");
  const [hasGeneticTesting, setHasGeneticTesting] = useState<string>("no");
  const [geneticTestingAge, setGeneticTestingAge] = useState<string>("");
  const [reportFile, setReportFile] = useState<File | null>(null);
  const [existingReportUrl, setExistingReportUrl] = useState<string | null>(null);
  const [relativeGeneticTesting, setRelativeGeneticTesting] =
    useState<string>("yes");
  const [relationship, setRelationship] = useState<string>("Father");

  // Error state
  const [errors, setErrors] = useState<HealthCheckErrors>({});

  // State to track if we should show all family members
  const [showAllFamilyMembers, setShowAllFamilyMembers] = useState(false);

  // Family Health History state with row-level errors
  const [familyHistory, setFamilyHistory] = useState<FamilyHistoryRow[]>(
    buildDefaultFamilyHistory()
  );

  useEffect(() => {
    if (!client) return;
    const medical = client.medical_details || {};
    const biological = client.biological_details || {};

    setHasChronicDisease(medical.has_chronic_disease || "no");
    setChronicDiseaseWhen(medical.chronic_disease_when || "");
    setChronicDetails(medical.chronic_details || "");
    setOtherMedicalInfo(medical.other_medical_info || "");
    setHasGeneticTesting(biological.has_genetic_testing || "no");
    setGeneticTestingAge(biological.genetic_testing_age || "");
    setExistingReportUrl(biological.genetic_testing_report_url || null);
    setRelativeGeneticTesting(biological.relative_genetic_testing || "no");
    setRelationship(biological.relative_genetic_relationship || "");
    setFamilyHistory((prev) =>
      mergeFamilyHistory(buildDefaultFamilyHistory(), client.family_history)
    );
  }, [client]);

  if (!clientId) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-6 space-y-4">
            <p className="font-semibold text-lg text-foreground">
              Select a client to continue
            </p>
            <p className="text-sm text-muted-foreground">
              Please complete enrollment and payment before the health check step.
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

  // Show pending card for ADMIN users when client status is "Payment Completed"
  if ((isAdmin || isPregenTechnician) && isHealthCheckPending) {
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
                  <BreadcrumbPage className="text-xs sm:text-sm">Health Check Form</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>

            <div className="flex items-start sm:items-center gap-3 sm:gap-4">
              <Link to="/pregen">
                <Button variant="ghost" size="icon" className="h-8 w-8 sm:h-10 sm:w-10 shrink-0">
                  <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-foreground">
                  Health Check Form
                </h1>
                <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">
                  Genetic Counseling Workflow - Step 2 of 5
                </p>
              </div>
            </div>

            <PregenWorkflowTabs activeStage="health-check" clientId={clientId} client={client} />
          </>
        )}

        <div className="mx-auto flex items-center justify-center min-h-[300px] sm:min-h-[400px]">
          <Card className="max-w-md w-full mx-3 sm:mx-0">
            <CardContent className="p-4 sm:p-6 space-y-3 sm:space-y-4 text-center">
              <div className="mx-auto w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-yellow-100 dark:bg-yellow-900/20 flex items-center justify-center mb-2">
                <Clock className="h-7 w-7 sm:h-10 sm:w-10 text-yellow-600 dark:text-yellow-500" />
              </div>
              <h2 className="text-base sm:text-lg font-semibold">Health Check Is Pending</h2>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Client payment has been completed. Health check form is pending completion by the client.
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

  const updateFamilyHistory = (
    id: number,
    field: keyof FamilyHistoryRow,
    value: string // This is e.target.value
  ) => {
    setFamilyHistory((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          let processedValue = value;
          
          // For number fields:
          if (field === 'numbers' || field === 'ageAtDiagnosis' || field === 'currentAge' || field === 'ageAtDeath') {
            // 1. Check for negative numbers (from scrolling)
            if (value.startsWith('-')) {
              processedValue = "0";
            }
            // 2. Check for decimals (e.g., "1.5")
            else if (value.includes('.')) {
              processedValue = value.split('.')[0]; // Just take integer part
            }
            // 3. Check for non-numeric stuff like 'e'
            // Note: type="number" inputs usually return "" if "e" is typed alone.
            // So value will be like "1" or "0" or "-1" or "1.5" or ""
          }

          const newErrors = { ...item.errors };

          // Clear the error for the field being changed
          if (newErrors[field as keyof FamilyHistoryRowErrors]) {
            newErrors[field as keyof FamilyHistoryRowErrors] = undefined;
          }

          // If 'numbers' is changed, check for clearing dependent errors
          if (field === "numbers") {
            // Use the *processed* value for the check
            const numVal = parseInt(processedValue, 10) || 0; 
            if (numVal <= 0) { // Clear errors if 0, empty, or negative
              newErrors.chronicDisease = undefined;
              newErrors.ageAtDiagnosis = undefined;
              newErrors.currentAge = undefined;
            }
          }

          return { ...item, [field]: processedValue, errors: newErrors };
        }
        return item;
      })
    );
  };

  const handleSaveDraft = async () => {
    if (!clientId) {
      toast.error("Missing client reference. Start from enrollment.");
      return;
    }

    const formattedFamilyHistory = familyHistory
      .map((row) => {
        const count = parseInt(row.numbers, 10) || 0;
        if (!count) return null;
        return {
          relationship: row.relationship,
          numbers: count,
          chronic_disease: row.chronicDisease || undefined,
          age_at_diagnosis: row.ageAtDiagnosis
            ? parseInt(row.ageAtDiagnosis, 10)
            : undefined,
          current_age: row.currentAge ? parseInt(row.currentAge, 10) : undefined,
          age_at_death: row.ageAtDeath ? parseInt(row.ageAtDeath, 10) : undefined,
        };
      })
      .filter(Boolean) as PregenFamilyHistoryEntry[];

    const payload: Partial<PregenClient> = {
      medical_details: {
        has_chronic_disease: hasChronicDisease,
        chronic_disease_when:
          hasChronicDisease === "yes" ? chronicDiseaseWhen : undefined,
        chronic_details: chronicDetails,
        other_medical_info: otherMedicalInfo,
      },
      biological_details: {
        has_genetic_testing: hasGeneticTesting,
        genetic_testing_age:
          hasGeneticTesting === "yes" ? geneticTestingAge : undefined,
        genetic_testing_report_url: existingReportUrl || undefined,
        relative_genetic_testing: relativeGeneticTesting,
        relative_genetic_relationship:
          relativeGeneticTesting === "yes" ? relationship : undefined,
      },
      family_history: formattedFamilyHistory,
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
  const clearError = (fieldName: keyof HealthCheckErrors) => {
    setErrors((prev) => ({ ...prev, [fieldName]: undefined }));
  };

  // Validation function
  const validateForm = (): boolean => {
    const newErrors: HealthCheckErrors = {};

    // Only validate format/length, not required fields
    if (hasChronicDisease === "yes") {
      if (chronicDiseaseWhen && chronicDiseaseWhen.length > 500) {
        newErrors.chronicDiseaseWhen = "Cannot exceed 500 characters.";
      }
      if (chronicDetails && chronicDetails.length > 500) {
        newErrors.chronicDetails = "Cannot exceed 500 characters.";
      }
    }

    if (otherMedicalInfo && otherMedicalInfo.length > 500) {
      newErrors.otherMedicalInfo = "Cannot exceed 500 characters.";
    }

    if (relativeGeneticTesting === "yes" && relationship && relationship.length > 100) {
      newErrors.relationship = "Cannot exceed 100 characters.";
    }

    // --- Family History Table Validation ---
    // No mandatory validation, just update state without errors
    const newFamilyHistoryState = familyHistory.map((row) => ({
      ...row,
      errors: {},
    }));

    setFamilyHistory(newFamilyHistoryState); // Update state without errors
    // --- End of Family History Validation ---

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

    const formattedFamilyHistory = familyHistory
      .map((row) => {
        const count = parseInt(row.numbers, 10) || 0;
        if (!count) return null;
        return {
          relationship: row.relationship,
          numbers: count,
          chronic_disease: row.chronicDisease || undefined,
          age_at_diagnosis: row.ageAtDiagnosis
            ? parseInt(row.ageAtDiagnosis, 10)
            : undefined,
          current_age: row.currentAge ? parseInt(row.currentAge, 10) : undefined,
          age_at_death: row.ageAtDeath ? parseInt(row.ageAtDeath, 10) : undefined,
        };
      })
      .filter(Boolean) as PregenFamilyHistoryEntry[];

    // Define later stages where status and enrollment_step should not be updated
    const laterStages = ["detailed-medical-history", "sample-collection", "report"];
    const currentStage = client?.enrollment_step || "";
    const shouldUpdateProgress = !laterStages.includes(currentStage);

    const payload: Partial<PregenClient> = {
      medical_details: {
        has_chronic_disease: hasChronicDisease,
        chronic_disease_when:
          hasChronicDisease === "yes" ? chronicDiseaseWhen : undefined,
        chronic_details: chronicDetails,
        other_medical_info: otherMedicalInfo,
      },
      biological_details: {
        has_genetic_testing: hasGeneticTesting,
        genetic_testing_age:
          hasGeneticTesting === "yes" ? geneticTestingAge : undefined,
        genetic_testing_report_url: existingReportUrl || undefined,
        relative_genetic_testing: relativeGeneticTesting,
        relative_genetic_relationship:
          relativeGeneticTesting === "yes" ? relationship : undefined,
      },
      family_history: formattedFamilyHistory,
      ...(shouldUpdateProgress && { 
        enrollment_step: "detailed-medical-history",
        status: "Health Check Completed" 
      }),
    };

    try {
      if (!clientId) {
        throw new Error("Missing client reference");
      }
      let geneticReportUrl = existingReportUrl || undefined;
      if (reportFile) {
        try {
          geneticReportUrl = await uploadFile(reportFile, "pregen_health_check");
        } catch (uploadErr) {
          toast.error("Failed to upload the health report.");
          return;
        }
        payload.biological_details = {
          ...payload.biological_details,
          genetic_testing_report_url: geneticReportUrl,
        };
      }
      setIsSaving(true);
      await dispatch(updatePregenClient(clientId, payload) as any);
      toast.success("Health information saved!");
      navigate(getStagePath("detailed-medical-history", clientId));
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to save health details"
      );
    } finally {
      setIsSaving(false);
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
                <BreadcrumbPage className="text-xs sm:text-sm">Health Check Form</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          {/* Header */}
          <div className="flex items-start sm:items-center gap-3 sm:gap-4">
            <Link to="/pregen">
              <Button variant="ghost" size="icon" className="h-8 w-8 sm:h-10 sm:w-10 shrink-0">
                <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
              </Button>
            </Link>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 sm:gap-3">
                <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-foreground">
                  Health Check Form
                </h1>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">
                Genetic Counseling Workflow - Step 2 of 5
              </p>
            </div>
            {(() => {
              // Don't show right arrow for ADMIN users when status is "Health Check Completed"
              if ((isAdmin || isPregenTechnician) && client?.status === "Health Check Completed") {
                return null;
              }
              const nextStage = getNextCompletedStage("health-check", client?.enrollment_step);
              return nextStage ? (
                <Link to={getStagePath(nextStage, clientId)}>
                  <Button variant="ghost" size="icon" className="h-8 w-8 sm:h-10 sm:w-10 shrink-0">
                    <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" />
                  </Button>
                </Link>
              ) : null;
            })()}
          </div>

          <PregenWorkflowTabs activeStage="health-check" clientId={clientId} client={client} />
        </>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="mx-auto space-y-4 sm:space-y-6">
        <SideTabsLayout
          tabs={[
            { id: "medical", label: "Medical Details", icon: Heart },
            { id: "biological", label: "Biological Details", icon: Activity },
            { id: "family", label: "Family Health History", icon: Users },
          ]}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        >
        {/* Medical Details */}
        <div className={activeTab === "medical" ? "" : "hidden"}>
        <Card>
          <CardHeader className="p-4 sm:p-6">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Heart className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
              Medical Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 sm:space-y-6 p-4 sm:p-6 pt-0 sm:pt-0">
            {/* Chronic Disease Question */}
            <div className="space-y-3 sm:space-y-4">
              <div className="space-y-2 sm:space-y-3">
                <Label className="text-sm">
                  Are you suffering from any chronic Disease?
                </Label>
                <RadioGroup
                  value={hasChronicDisease}
                  onValueChange={(value) => {
                    setHasChronicDisease(value);
                    clearError("hasChronicDisease");
                  }}
                  disabled={isViewOnly}
                  className="space-y-1.5 sm:space-y-2"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="yes" id="chronic-yes" />
                    <Label
                      htmlFor="chronic-yes"
                      className="font-normal cursor-pointer text-sm"
                    >
                      Yes
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="no" id="chronic-no" />
                    <Label
                      htmlFor="chronic-no"
                      className="font-normal cursor-pointer text-sm"
                    >
                      No
                    </Label>
                  </div>
                </RadioGroup>
                {errors.hasChronicDisease && (
                  <p className="text-xs sm:text-sm text-red-500 mt-1">
                    {errors.hasChronicDisease}
                  </p>
                )}
              </div>

              {hasChronicDisease === "yes" && (
                <div className="space-y-1.5 sm:space-y-2">
                  <Label htmlFor="chronicWhen" className="text-sm">
                    If yes, when?
                  </Label>
                  <Input
                    id="chronicWhen"
                    placeholder="e.g., Since 2020, 5 years ago"
                    value={chronicDiseaseWhen}
                    onChange={(e) => {
                      setChronicDiseaseWhen(e.target.value);
                      clearError("chronicDiseaseWhen");
                    }}
                    maxLength={500}
                    disabled={isViewOnly}
                    readOnly={isViewOnly}
                    className="h-9 sm:h-10 text-sm"
                  />
                  {errors.chronicDiseaseWhen && (
                    <p className="text-xs sm:text-sm text-red-500 mt-1">
                      {errors.chronicDiseaseWhen}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Chronic Disease List */}
            {hasChronicDisease === "yes" && (
              <div className="space-y-2 sm:space-y-3">
                <Label className="text-sm">Chronic Disease (Select all that apply)</Label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                  {/* Checkboxes ... */}
                  <div className="flex items-center space-x-2">
                    <Checkbox id="diabetes-type1" disabled={isViewOnly} />
                    <Label htmlFor="diabetes-type1" className="font-normal cursor-pointer text-sm">
                      Diabetes Type I
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="diabetes-type2" disabled={isViewOnly} />
                    <Label htmlFor="diabetes-type2" className="font-normal cursor-pointer text-sm">
                      Diabetes Type II
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="cancer" disabled={isViewOnly} />
                    <Label htmlFor="cancer" className="font-normal cursor-pointer text-sm">
                      Cancer
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="arthritis" disabled={isViewOnly} />
                    <Label htmlFor="arthritis" className="font-normal cursor-pointer text-sm">
                      Arthritis
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="rheumatoidism" disabled={isViewOnly} />
                    <Label htmlFor="rheumatoidism" className="font-normal cursor-pointer text-sm">
                      Rheumatoidism
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="asthma" disabled={isViewOnly} />
                    <Label htmlFor="asthma" className="font-normal cursor-pointer text-sm">
                      Asthma
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="heart" disabled={isViewOnly} />
                    <Label htmlFor="heart" className="font-normal cursor-pointer text-sm">
                      Heart
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="copd" disabled={isViewOnly} />
                    <Label htmlFor="copd" className="font-normal cursor-pointer text-sm">
                      COPD
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="hiv" disabled={isViewOnly} />
                    <Label htmlFor="hiv" className="font-normal cursor-pointer text-sm">
                      HIV
                    </Label>
                  </div>
                  {/* ... other checkboxes */}
                  <div className="space-y-1.5 sm:space-y-2 sm:col-span-2">
                    <Label htmlFor="other-chronic" className="text-sm">
                      Any other Chronic Diseases
                    </Label>
                    <Input
                      id="other-chronic"
                      placeholder="Specify any other chronic diseases"
                      maxLength={100}
                      disabled={isViewOnly}
                      readOnly={isViewOnly}
                      className="h-9 sm:h-10 text-sm"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Details of Chronic Disease */}
            {hasChronicDisease === "yes" && (
              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="chronicDetails" className="text-sm">
                  Details of the Chronic Disease
                </Label>
                <Textarea
                  id="chronicDetails"
                  placeholder="Provide details about your chronic disease(s)"
                  rows={3}
                  value={chronicDetails}
                  onChange={(e) => {
                    setChronicDetails(e.target.value);
                    clearError("chronicDetails");
                  }}
                  maxLength={500}
                  disabled={isViewOnly}
                  readOnly={isViewOnly}
                  className="text-sm min-h-[80px] sm:min-h-[100px]"
                />
                {errors.chronicDetails && (
                  <p className="text-xs sm:text-sm text-red-500 mt-1">
                    {errors.chronicDetails}
                  </p>
                )}
              </div>
            )}

            {/* Additional Medical Information */}
            <div className="space-y-1.5 sm:space-y-2">
              <Label htmlFor="otherMedicalInfo" className="text-sm">
                Any Other Information regarding your medical health
              </Label>
              <Textarea
                id="otherMedicalInfo"
                placeholder="Share any other relevant medical information"
                rows={3}
                value={otherMedicalInfo}
                onChange={(e) => {
                  setOtherMedicalInfo(e.target.value);
                  clearError("otherMedicalInfo");
                }}
                maxLength={500}
                disabled={isViewOnly}
                readOnly={isViewOnly}
                className="text-sm min-h-[80px] sm:min-h-[100px]"
              />
              {errors.otherMedicalInfo && (
                <p className="text-xs sm:text-sm text-red-500 mt-1">
                  {errors.otherMedicalInfo}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Biological Details */}
        </div>
        <div className={activeTab === "biological" ? "" : "hidden"}>
        <Card>
          <CardHeader className="p-4 sm:p-6">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Activity className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
              Biological Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 sm:space-y-6 p-4 sm:p-6 pt-0 sm:pt-0">
            {/* Genetic Testing - Self */}
            <div className="space-y-3 sm:space-y-4">
              <div className="space-y-2 sm:space-y-3">
                <Label className="text-sm">
                  Have you ever had genetic Testing?{" "}
                </Label>
                <RadioGroup
                  value={hasGeneticTesting}
                  onValueChange={(value) => {
                    setHasGeneticTesting(value);
                    clearError("hasGeneticTesting");
                  }}
                  disabled={isViewOnly}
                  className="space-y-1.5 sm:space-y-2"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="yes" id="genetic-yes" />
                    <Label htmlFor="genetic-yes" className="font-normal cursor-pointer text-sm">
                      Yes
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="no" id="genetic-no" />
                    <Label htmlFor="genetic-no" className="font-normal cursor-pointer text-sm">
                      No
                    </Label>
                  </div>
                </RadioGroup>
                {errors.hasGeneticTesting && (
                  <p className="text-xs sm:text-sm text-red-500 mt-1">
                    {errors.hasGeneticTesting}
                  </p>
                )}
              </div>

              {hasGeneticTesting === "yes" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div className="space-y-1.5 sm:space-y-2">
                    <Label htmlFor="geneticAge" className="text-sm">
                      At what age?
                    </Label>
                    <Input
                      id="geneticAge"
                      placeholder="e.g., 25"
                      value={geneticTestingAge}
                      onChange={(e) => {
                        setGeneticTestingAge(e.target.value);
                        clearError("geneticTestingAge");
                      }}
                      maxLength={3}
                      disabled={isViewOnly}
                      readOnly={isViewOnly}
                      className="h-9 sm:h-10 text-sm"
                    />
                    {errors.geneticTestingAge && (
                      <p className="text-xs sm:text-sm text-red-500 mt-1">
                        {errors.geneticTestingAge}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1.5 sm:space-y-2">
                    <Label htmlFor="report-upload" className="text-sm">
                      Upload Report <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="report-upload"
                      type="file"
                      className="cursor-pointer h-9 sm:h-10 text-sm"
                      onChange={(e) => {
                        setReportFile(e.target.files ? e.target.files[0] : null);
                        setExistingReportUrl(null);
                        clearError("reportFile");
                      }}
                      disabled={isSaving || isViewOnly}
                    />
                    {reportFile && (
                      <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                        Selected: {reportFile.name}
                      </p>
                    )}
                    {!reportFile && existingReportUrl && (
                      <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                        A previous report is already uploaded.
                      </p>
                    )}
                    {errors.reportFile && (
                      <p className="text-xs sm:text-sm text-red-500 mt-1">
                        {errors.reportFile}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Genetic Testing - Relative */}
            <div className="space-y-3 sm:space-y-4">
              <div className="space-y-2 sm:space-y-3">
                <Label className="text-sm">
                  Has any of your relative had Genetic Testing?
                </Label>
                <RadioGroup
                  value={relativeGeneticTesting}
                  onValueChange={(value) => {
                    setRelativeGeneticTesting(value);
                    clearError("relativeGeneticTesting");
                  }}
                  disabled={isViewOnly}
                  className="space-y-1.5 sm:space-y-2"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="yes" id="relative-yes" />
                    <Label htmlFor="relative-yes" className="font-normal cursor-pointer text-sm">
                      Yes
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="no" id="relative-no" />
                    <Label htmlFor="relative-no" className="font-normal cursor-pointer text-sm">
                      No
                    </Label>
                  </div>
                </RadioGroup>
                {errors.relativeGeneticTesting && (
                  <p className="text-xs sm:text-sm text-red-500 mt-1">
                    {errors.relativeGeneticTesting}
                  </p>
                )}
              </div>

              {relativeGeneticTesting === "yes" && (
                <div className="space-y-1.5 sm:space-y-2">
                  <Label htmlFor="relationship" className="text-sm">
                    Define relationship with yourself
                  </Label>
                  <Input
                    id="relationship"
                    placeholder="e.g., Father, Mother, Sibling, etc."
                    value={relationship}
                    onChange={(e) => {
                      setRelationship(e.target.value);
                      clearError("relationship");
                    }}
                    maxLength={100}
                    disabled={isViewOnly}
                    readOnly={isViewOnly}
                    className="h-9 sm:h-10 text-sm"
                  />
                  {errors.relationship && (
                    <p className="text-xs sm:text-sm text-red-500 mt-1">
                      {errors.relationship}
                    </p>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Family Health History */}
        </div>
        <div className={activeTab === "family" ? "" : "hidden"}>
        <Card>
          <CardHeader className="p-4 sm:p-6">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Heart className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
              Family Health History
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 sm:space-y-6 p-4 sm:p-6 pt-0 sm:pt-0">
            <div className="space-y-2 sm:space-y-3">
              <Label className="text-sm">Family Health History</Label>
              {errors.familyHistory && (
                <p className="text-xs sm:text-sm text-red-500">{errors.familyHistory}</p>
              )}
              <div className="border rounded-lg overflow-x-auto">
                <Table>
                  <TableHeader className="bg-primary/10 text-semibold">
                    <TableRow>
                      <TableHead className="w-10 sm:w-12 text-black text-xs sm:text-sm">S.no</TableHead>
                      <TableHead className="min-w-[100px] sm:min-w-[150px] text-black text-xs sm:text-sm">
                        Relationship
                      </TableHead>
                      <TableHead className="min-w-[70px] sm:min-w-[100px] text-black text-xs sm:text-sm">Numbers</TableHead>
                      <TableHead className="min-w-[140px] sm:min-w-[200px] text-black text-xs sm:text-sm">
                        Chronic Disease <span className="text-red-500">*</span>
                      </TableHead>
                      <TableHead className="min-w-[100px] sm:min-w-[130px] text-black text-xs sm:text-sm">
                        Age at Diagnosis{" "}
                        <span className="text-red-500">*</span>
                      </TableHead>
                      <TableHead className="min-w-[90px] sm:min-w-[120px] text-black text-xs sm:text-sm">
                        Current Age <span className="text-red-500">*</span>
                      </TableHead>
                      <TableHead className="min-w-[90px] sm:min-w-[120px] text-black text-xs sm:text-sm">
                        Age at Death
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {familyHistory
                      .filter((_, index) => showAllFamilyMembers || index < 6) // Show first 6 or all based on state
                      .map((row) => (
                      <TableRow key={row.id}>
                        <TableCell className="font-medium text-xs sm:text-sm p-2 sm:p-4">{row.id}</TableCell>
                        <TableCell className="text-xs sm:text-sm p-2 sm:p-4">{row.relationship}</TableCell>
                        <TableCell className="p-2 sm:p-4">
                          <Input
                            type="number"
                            value={row.numbers}
                            onChange={(e) =>
                              updateFamilyHistory(
                                row.id,
                                "numbers",
                                e.target.value
                              )
                            }
                            placeholder=""
                            className="h-7 sm:h-8 text-xs sm:text-sm"
                            min="0"
                            disabled={isViewOnly}
                            readOnly={isViewOnly}
                          />
                        </TableCell>
                        <TableCell className="p-2 sm:p-4">
                          <Input
                            value={row.chronicDisease}
                            onChange={(e) =>
                              updateFamilyHistory(
                                row.id,
                                "chronicDisease",
                                e.target.value
                              )
                            }
                            placeholder=""
                            className={`h-7 sm:h-8 text-xs sm:text-sm ${
                              row.errors.chronicDisease ? "border-red-500" : ""
                            }`}
                            disabled={isViewOnly}
                            readOnly={isViewOnly}
                          />
                          {row.errors.chronicDisease && (
                            <p className="text-[10px] sm:text-xs text-red-500 mt-1">
                              {row.errors.chronicDisease}
                            </p>
                          )}
                        </TableCell>
                        <TableCell className="p-2 sm:p-4">
                          <Input
                            type="number"
                            value={row.ageAtDiagnosis}
                            onChange={(e) =>
                              updateFamilyHistory(
                                row.id,
                                "ageAtDiagnosis",
                                e.target.value
                              )
                            }
                            placeholder=""
                            className={`h-7 sm:h-8 text-xs sm:text-sm ${
                              row.errors.ageAtDiagnosis ? "border-red-500" : ""
                            }`}
                            min="0"
                            disabled={isViewOnly}
                            readOnly={isViewOnly}
                          />
                          {row.errors.ageAtDiagnosis && (
                            <p className="text-[10px] sm:text-xs text-red-500 mt-1">
                              {row.errors.ageAtDiagnosis}
                            </p>
                          )}
                        </TableCell>
                        <TableCell className="p-2 sm:p-4">
                          <Input
                            type="number"
                            value={row.currentAge}
                            onChange={(e) =>
                              updateFamilyHistory(
                                row.id,
                                "currentAge",
                                e.target.value
                              )
                            }
                            placeholder=""
                            className={`h-7 sm:h-8 text-xs sm:text-sm ${
                              row.errors.currentAge ? "border-red-500" : ""
                            }`}
                            min="0"
                            disabled={isViewOnly}
                            readOnly={isViewOnly}
                          />
                          {row.errors.currentAge && (
                            <p className="text-[10px] sm:text-xs text-red-500 mt-1">
                              {row.errors.currentAge}
                            </p>
                          )}
                        </TableCell>
                        <TableCell className="p-2 sm:p-4">
                          <Input
                            type="number"
                            value={row.ageAtDeath}
                            onChange={(e) =>
                              updateFamilyHistory(
                                row.id,
                                "ageAtDeath",
                                e.target.value
                              )
                            }
                            placeholder=""
                            className="h-7 sm:h-8 text-xs sm:text-sm"
                            min="0"
                            disabled={isViewOnly}
                            readOnly={isViewOnly}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                    {!showAllFamilyMembers && familyHistory.length > 6 && (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-3 sm:py-4">
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => setShowAllFamilyMembers(true)}
                            className="text-primary text-xs sm:text-sm h-8"
                            disabled={isViewOnly}
                          >
                            View More ({familyHistory.length - 6} more family members)
                          </Button>
                        </TableCell>
                      </TableRow>
                    )}
                    {showAllFamilyMembers && familyHistory.length > 6 && (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-3 sm:py-4">
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => setShowAllFamilyMembers(false)}
                            className="text-primary text-xs sm:text-sm h-8"
                            disabled={isViewOnly}
                          >
                            Show Less
                          </Button>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          </CardContent>
        </Card>
        </div>
        </SideTabsLayout>

        {/* Action Buttons */}
        {!isViewOnly && (
          <Card>
            <CardContent className="p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                <Button type="submit" className="w-full sm:flex-1 h-9 sm:h-10 text-sm" disabled={isSaving}>
                  {isSaving && (
                    <Loader2 className="mr-1.5 sm:mr-2 h-3.5 w-3.5 sm:h-4 sm:w-4 animate-spin" />
                  )}
                  Proceed to Medical History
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
              </div>
            </CardContent>
          </Card>
        )}
      </form>
    </div>
  );
}

