import { useEffect, useState, useMemo } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import type { RootState } from "@/redux/store";
import { ArrowLeft, ArrowRight, Syringe, Save, Loader2, Eye, Clock, RefreshCw, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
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
import { toast } from "sonner";
import { pregenApi } from "@/services/api";
import type { PregenClient } from "@/services/types";
import { getStagePath, getNextCompletedStage } from "./workflowConfig";
import { PregenWorkflowTabs } from "./PregenWorkflowTabs";

// Define state types
type FormData = {
  sampleType: string;
  collectionDateTime: string;
  streetNo: string;
  block: string;
  area: string;
  city: string;
  state: string;
  pincode: string;
  storageCondition: string;
};

type FormErrors = {
  [key in keyof FormData]?: string;
};

// Helper to get current local date-time in input-friendly format (YYYY-MM-DDTHH:mm)
const getNowLocalDateTimeInput = () => {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");

  const year = now.getFullYear();
  const month = pad(now.getMonth() + 1);
  const day = pad(now.getDate());
  const hours = pad(now.getHours());
  const minutes = pad(now.getMinutes());

  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

export default function SampleCollection() {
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
  const [formData, setFormData] = useState<FormData>({
    sampleType: "",
    collectionDateTime: "",
    streetNo: "",
    block: "",
    area: "",
    city: "",
    state: "",
    pincode: "",
    storageCondition: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  useEffect(() => {
    if (!clientResponse?.sample_collection) return;
    const sample = clientResponse.sample_collection;
    setFormData({
      sampleType: sample.sample_type || "",
      collectionDateTime: sample.collection_date_time
        ? new Date(sample.collection_date_time).toISOString().slice(0, 16)
        : "",
      streetNo: sample.collection_address?.street_no || "",
      block: sample.collection_address?.block || "",
      area: sample.collection_address?.area || "",
      city: sample.collection_address?.city || "",
      state: sample.collection_address?.state || "",
      pincode: sample.collection_address?.pincode || "",
      storageCondition: sample.storage_condition || "",
    });
  }, [clientResponse]);
  const updateMutation = useMutation({
    mutationFn: (payload: Partial<PregenClient>) =>
      pregenApi.update(clientId!, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pregen-clients"] });
      queryClient.invalidateQueries({ queryKey: ["pregen-client", clientId] });
    },
  });
  const isSaving = updateMutation.isPending;

  // Sync state
  const [isSyncing, setIsSyncing] = useState(false);
  const [isConfirmingSync, setIsConfirmingSync] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [syncResult, setSyncResult] = useState<any>(null);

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

  // Check if user is ADMIN or PREGEN
  const isAdmin = userRole === "ADMIN" || userRole === "MASTER" || userRole === "PREGEN_ADMIN";
  const isPregenUser = userRole === "PREGEN";
  const isPregenTechnician = userRole === "PREGEN_TECHNICAL";
  
  // Determine if sample collection step is actually completed (not just an empty object)
  const hasSampleCollection = (() => {
    const sample = clientResponse?.sample_collection;
    if (!sample) return false;

    // Treat the step as completed only when key fields have values
    return Boolean(
      sample.sample_type ||
        sample.collection_date_time ||
        sample.storage_condition ||
        sample.collection_address?.street_no ||
        sample.collection_address?.city
    );
  })();

  // View-only rules:
  // - ADMIN: always view-only
  // - PREGEN_TECHNICAL: view-only only after report is generated
  // - PREGEN: view-only once sample collection is completed
  const isViewOnly =
    isAdmin ||
    (isPregenTechnician && clientResponse?.status === "Report Generated") ||
    (isPregenUser && hasSampleCollection);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error on change
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSaveDraft = async () => {
    if (!clientId) {
      toast.error("Missing client reference. Start from enrollment.");
      return;
    }

    const payload: Partial<PregenClient> = {
      sample_collection: {
        sample_type: formData.sampleType,
        collection_date_time: formData.collectionDateTime 
          ? new Date(formData.collectionDateTime).toISOString()
          : undefined,
        collection_address: {
          street_no: formData.streetNo,
          block: formData.block,
          area: formData.area,
          city: formData.city,
          state: formData.state,
          pincode: formData.pincode,
        },
        storage_condition: formData.storageCondition,
      },
    };

    try {
      await updateMutation.mutateAsync(payload);
      toast.success("Draft saved successfully!");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to save draft"
      );
    }
  };

  const handleCheckSyncStatus = async () => {
    if (!clientId) return;
    try {
      setIsSyncing(true);
      const res = await pregenApi.checkSyncStatus(clientId);
      if (res?.data) {
        setSyncResult(res.data);
        setIsConfirmModalOpen(true);
      } else {
        toast.error("Failed to check sync status.");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error checking sync status.");
    } finally {
      setIsSyncing(false);
    }
  };

  const handleConfirmSyncStatus = async () => {
    if (!clientId || !syncResult) return;
    try {
      setIsConfirmingSync(true);
      await pregenApi.confirmSyncStatus(clientId, syncResult);
      toast.success("Sync completed and status updated!");
      setIsConfirmModalOpen(false);
      queryClient.invalidateQueries({ queryKey: ["pregen-client", clientId] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to confirm sync.");
    } finally {
      setIsConfirmingSync(false);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.sampleType) {
      newErrors.sampleType = "Sample type is required.";
    } else if (formData.sampleType.length > 100) {
      newErrors.sampleType = "Sample type cannot exceed 100 characters.";
    }

    if (!formData.collectionDateTime) {
      newErrors.collectionDateTime = "Collection date and time are required.";
    }

    // Validate address fields
    if (!formData.streetNo) {
      newErrors.streetNo = "Street number is required.";
    }
    if (!formData.block) {
      newErrors.block = "Block is required.";
    }
    if (!formData.area) {
      newErrors.area = "Area is required.";
    }
    if (!formData.city) {
      newErrors.city = "City is required.";
    } else if (formData.city.length > 50) {
      newErrors.city = "City cannot exceed 50 characters.";
    }

    if (!formData.state) {
      newErrors.state = "State is required.";
    } else if (formData.state.length > 50) {
      newErrors.state = "State cannot exceed 50 characters.";
    }

    if (!formData.pincode) {
      newErrors.pincode = "Pincode is required.";
    } else if (!/^\d{6}$/.test(formData.pincode)) {
      newErrors.pincode = "Please enter a valid 6-digit pincode.";
    }

    if (!formData.storageCondition) {
      newErrors.storageCondition = "Storage condition is required.";
    } else if (formData.storageCondition.length > 100) {
      newErrors.storageCondition =
        "Storage condition cannot exceed 100 characters.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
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
              Please complete previous steps before scheduling sample collection.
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

  // For PREGEN users, prevent editing this step and show guidance
  // until the Pregen Technical team has filled the sample collection details.
  if (isPregenUser && !hasSampleCollection) {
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
                  <BreadcrumbPage className="text-xs sm:text-sm">Sample Collection</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>

            {/* Header */}
            <div className="flex items-start sm:items-center gap-3 sm:gap-4">
              <Link to={getStagePath("detailed-medical-history", clientId)}>
                <Button variant="ghost" size="icon" className="h-8 w-8 sm:h-10 sm:w-10 shrink-0">
                  <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
                </Button>
              </Link>
              <div className="flex-1 min-w-0">
                <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-foreground">
                  Sample Collection Details
                </h1>
                <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">
                  Genetic Counseling Workflow - Step 4 of 5
                </p>
              </div>
            </div>

            <PregenWorkflowTabs activeStage="sample-collection" clientId={clientId} client={clientResponse} />
          </>
        )}

        {/* Info Card */}
        <div className="mx-auto flex items-center justify-center min-h-[300px] sm:min-h-[400px]">
          <Card className="max-w-md w-full mx-3 sm:mx-0">
            <CardContent className="p-4 sm:p-6 space-y-3 sm:space-y-4 text-center">
              <div className="mx-auto w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-yellow-100 dark:bg-yellow-900/20 flex items-center justify-center mb-2">
                <Clock className="h-7 w-7 sm:h-10 sm:w-10 text-yellow-600 dark:text-yellow-500" />
              </div>
              <h2 className="text-base sm:text-lg font-semibold">Sample Collection Should Be Added</h2>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Sample collection details should be added by the Pregen Technical team.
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isViewOnly) {
      // In view-only mode, ignore submit
      return;
    }
    if (!validateForm()) {
      toast.error("Please correct the errors in the form.");
      return;
    }

    // Define later stages where status and enrollment_step should not be updated
    const laterStages = ["report"];
    const currentStage = clientResponse?.enrollment_step || "";
    const shouldUpdateProgress = !laterStages.includes(currentStage);

    const payload: Partial<PregenClient> = {
      sample_collection: {
        sample_type: formData.sampleType,
        collection_date_time: new Date(formData.collectionDateTime).toISOString(),
        collection_address: {
          street_no: formData.streetNo,
          block: formData.block,
          area: formData.area,
          city: formData.city,
          state: formData.state,
          pincode: formData.pincode,
        },
        storage_condition: formData.storageCondition,
      },
      ...(shouldUpdateProgress && { 
        enrollment_step: "report",
        status: "Sample Collection Scheduled" 
      }),
    };
    try {
      await updateMutation.mutateAsync(payload);
      toast.success("Sample collection details saved!");
      navigate(getStagePath("report", clientId));
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to save sample details"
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
                <BreadcrumbPage className="text-xs sm:text-sm">Sample Collection</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          {/* Header */}
          <div className="flex items-start sm:items-center gap-3 sm:gap-4">
            <Link to={getStagePath("detailed-medical-history", clientId)}>
              <Button variant="ghost" size="icon" className="h-8 w-8 sm:h-10 sm:w-10 shrink-0">
                <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
              </Button>
            </Link>
            <div className="flex-1 min-w-0">
              <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-foreground">
                Sample Collection Details
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">
                Genetic Counseling Workflow - Step 4 of 5
              </p>
            </div>
            {isViewOnly && (
              <div className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-0.5 sm:py-1 bg-muted rounded-md shrink-0">
                <Eye className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground" />
                <span className="text-xs sm:text-sm text-muted-foreground font-medium">View Only</span>
              </div>
            )}
            {(() => {
              // Don't show right arrow for PREGEN users when status is "Completed"
              if (isPregenUser && clientResponse?.status === "Report Generated") {
                return null;
              }
              const nextStage = getNextCompletedStage("sample-collection", clientResponse?.enrollment_step);
              return nextStage ? (
                <Link to={getStagePath(nextStage, clientId)}>
                  <Button variant="ghost" size="icon" className="h-8 w-8 sm:h-10 sm:w-10 shrink-0">
                    <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" />
                  </Button>
                </Link>
              ) : null;
            })()}
          </div>

          <PregenWorkflowTabs activeStage="sample-collection" clientId={clientId} client={clientResponse} />
        </>
      )}

      {/* Form */}
      <Card className="mx-auto">
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <Syringe className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
            Sample Collection Details
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0">
          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
            <div className="space-y-1.5 sm:space-y-2">
              <Label htmlFor="sampleType" className="text-sm">
                Sample Type <span className="text-red-500">*</span>
              </Label>
              <Input
                id="sampleType"
                name="sampleType"
                placeholder="e.g., Blood, Saliva, Tissue"
                value={formData.sampleType}
                onChange={handleChange}
                maxLength={100}
                disabled={isViewOnly}
                readOnly={isViewOnly}
                className="h-9 sm:h-10 text-sm"
              />
              {errors.sampleType && (
                <p className="text-xs sm:text-sm text-red-500 mt-1">
                  {errors.sampleType}
                </p>
              )}
            </div>

            <div className="space-y-1.5 sm:space-y-2">
              <Label htmlFor="collectionDateTime" className="text-sm">
                Collection Date & Time <span className="text-red-500">*</span>
              </Label>
              <Input
                id="collectionDateTime"
                name="collectionDateTime"
                type="datetime-local"
                value={formData.collectionDateTime}
                onChange={handleChange}
                disabled={isViewOnly}
                readOnly={isViewOnly}
                className="h-9 sm:h-10 text-sm"
                // Use local date-time instead of UTC ISO string to avoid
                // confusing \"must be earlier\" browser validation due to timezone offset.
                max={getNowLocalDateTimeInput()}
              />
              {errors.collectionDateTime && (
                <p className="text-xs sm:text-sm text-red-500 mt-1">
                  {errors.collectionDateTime}
                </p>
              )}
            </div>

            <div className="space-y-3 sm:space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="space-y-1.5 sm:space-y-2">
                  <Label htmlFor="streetNo" className="text-sm">
                    Street Number <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="streetNo"
                    name="streetNo"
                    placeholder="Street Number"
                    value={formData.streetNo}
                    onChange={handleChange}
                    maxLength={50}
                    disabled={isViewOnly}
                    readOnly={isViewOnly}
                    className="h-9 sm:h-10 text-sm"
                  />
                  {errors.streetNo && (
                    <p className="text-xs sm:text-sm text-red-500 mt-1">
                      {errors.streetNo}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5 sm:space-y-2">
                  <Label htmlFor="block" className="text-sm">
                    Block <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="block"
                    name="block"
                    placeholder="Block"
                    value={formData.block}
                    onChange={handleChange}
                    maxLength={50}
                    disabled={isViewOnly}
                    readOnly={isViewOnly}
                    className="h-9 sm:h-10 text-sm"
                  />
                  {errors.block && (
                    <p className="text-xs sm:text-sm text-red-500 mt-1">
                      {errors.block}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5 sm:space-y-2">
                  <Label htmlFor="area" className="text-sm">
                    Area <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="area"
                    name="area"
                    placeholder="Area"
                    value={formData.area}
                    onChange={handleChange}
                    maxLength={100}
                    disabled={isViewOnly}
                    readOnly={isViewOnly}
                    className="h-9 sm:h-10 text-sm"
                  />
                  {errors.area && (
                    <p className="text-xs sm:text-sm text-red-500 mt-1">
                      {errors.area}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5 sm:space-y-2">
                  <Label htmlFor="city" className="text-sm">
                    City <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="city"
                    name="city"
                    placeholder="City"
                    value={formData.city}
                    onChange={handleChange}
                    maxLength={50}
                    disabled={isViewOnly}
                    readOnly={isViewOnly}
                    className="h-9 sm:h-10 text-sm"
                  />
                  {errors.city && (
                    <p className="text-xs sm:text-sm text-red-500 mt-1">
                      {errors.city}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5 sm:space-y-2">
                  <Label htmlFor="state" className="text-sm">
                    State <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="state"
                    name="state"
                    placeholder="State"
                    value={formData.state}
                    onChange={handleChange}
                    maxLength={50}
                    disabled={isViewOnly}
                    readOnly={isViewOnly}
                    className="h-9 sm:h-10 text-sm"
                  />
                  {errors.state && (
                    <p className="text-xs sm:text-sm text-red-500 mt-1">
                      {errors.state}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5 sm:space-y-2">
                  <Label htmlFor="pincode" className="text-sm">
                    Pincode <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="pincode"
                    name="pincode"
                    placeholder="Pincode"
                    value={formData.pincode}
                    onChange={handleChange}
                    maxLength={6}
                    pattern="\d{6}"
                    inputMode="numeric"
                    disabled={isViewOnly}
                    readOnly={isViewOnly}
                    className="h-9 sm:h-10 text-sm"
                  />
                  {errors.pincode && (
                    <p className="text-xs sm:text-sm text-red-500 mt-1">
                      {errors.pincode}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-1.5 sm:space-y-2">
              <Label htmlFor="storageCondition" className="text-sm">
                Storage Condition <span className="text-red-500">*</span>
              </Label>
              <Input
                id="storageCondition"
                name="storageCondition"
                placeholder="e.g., Room temperature, Refrigerated, Frozen"
                value={formData.storageCondition}
                onChange={handleChange}
                maxLength={100}
                disabled={isViewOnly}
                readOnly={isViewOnly}
                className="h-9 sm:h-10 text-sm"
              />
              {errors.storageCondition && (
                <p className="text-xs sm:text-sm text-red-500 mt-1">
                  {errors.storageCondition}
                </p>
              )}
            </div>

            {/* Action Buttons */}
            {!isViewOnly && (
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 pt-3 sm:pt-4 border-t">
                <Button type="submit" className="w-full sm:flex-1 h-9 sm:h-10 text-sm" disabled={isSaving}>
                  {isSaving && (
                    <Loader2 className="mr-1.5 sm:mr-2 h-3.5 w-3.5 sm:h-4 sm:w-4 animate-spin" />
                  )}
                  Proceed to Report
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
            )}
          </form>
        </CardContent>
      </Card>

      {/* API Status Section */}
      {clientResponse?.third_party_status && (
        <Card className="mx-auto mt-4 sm:mt-6 border-blue-100 dark:border-blue-900 shadow-sm">
          <CardHeader className="p-4 sm:p-6 pb-2 sm:pb-2 border-b bg-muted/20">
            <CardTitle className="text-base sm:text-lg flex justify-between items-center">
              <span className="flex items-center gap-2">
                Third-Party API Status
              </span>
              <div className="flex items-center gap-3">
                <span className={`text-xs sm:text-sm px-2.5 py-1 rounded-md font-medium ${
                  clientResponse.third_party_status === "Report Ready" ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" : "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                }`}>
                  {clientResponse.third_party_status}
                </span>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleCheckSyncStatus} 
                  disabled={isSyncing || isConfirmingSync}
                  className="h-8 shadow-sm"
                >
                  {isSyncing ? (
                    <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                  ) : (
                    <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
                  )}
                  Sync Status
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 pt-4 sm:pt-4 space-y-4">
            {clientResponse?.third_party_details && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-muted/50 p-4 rounded-md">
                {clientResponse.third_party_details.test_type && (
                  <div>
                    <span className="text-muted-foreground block text-xs mb-0.5">Test Type</span>
                    <span className="font-medium">{clientResponse.third_party_details.test_type}</span>
                  </div>
                )}
                {clientResponse.third_party_details.status_updated_at && (
                  <div>
                    <span className="text-muted-foreground block text-xs mb-0.5">Last Updated</span>
                    <span className="font-medium">{new Date(clientResponse.third_party_details.status_updated_at).toLocaleString()}</span>
                  </div>
                )}
              </div>
            )}
            
            {clientResponse?.final_report_url && (
              <div className="pt-2 flex">
                <Button asChild>
                  <a href={clientResponse.final_report_url} target="_blank" rel="noopener noreferrer">
                    <Eye className="w-4 h-4 mr-2" />
                    View Final Report
                  </a>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Sync Confirmation Modal */}
      <Dialog open={isConfirmModalOpen} onOpenChange={setIsConfirmModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Sync Status Confirmation</DialogTitle>
            <DialogDescription>
              Review the latest status from the API.
            </DialogDescription>
          </DialogHeader>
          {syncResult && (
            <div className="space-y-4 py-4">
              <div className="flex flex-col gap-2 p-3 bg-muted/50 rounded-md">
                <div className="flex justify-between items-center border-b pb-2">
                  <span className="text-sm text-muted-foreground">Current Status:</span>
                  <span className="text-sm font-medium">{syncResult.oldStatus}</span>
                </div>
                <div className="flex justify-between items-center pt-1">
                  <span className="text-sm text-muted-foreground">New Status:</span>
                  <span className="text-sm font-medium text-blue-600 dark:text-blue-400">{syncResult.newStatus}</span>
                </div>
              </div>
              
              {!syncResult.hasChanges && !syncResult.reportAvailable ? (
                <div className="text-sm text-muted-foreground text-center py-2 bg-yellow-50 dark:bg-yellow-900/20 rounded-md text-yellow-800 dark:text-yellow-400">
                  No changes detected in status.
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm">Do you want to update the records with the latest status?</p>
                  {syncResult.reportAvailable && (
                    <div className="flex items-center gap-2 text-sm text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-900/20 p-2 rounded-md">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>A final report is available and will be processed.</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
          <DialogFooter className="sm:justify-end gap-2">
            <Button variant="outline" onClick={() => setIsConfirmModalOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleConfirmSyncStatus} 
              disabled={isConfirmingSync || (!syncResult?.hasChanges && !syncResult?.reportAvailable)}
            >
              {isConfirmingSync && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Update & Sync
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
