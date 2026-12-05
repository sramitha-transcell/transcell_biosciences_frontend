import { useParams, useNavigate } from "react-router-dom";
import { 
  ArrowLeft, User, Users, Building2, List, FileText, Phone, Mail, MapPin, 
  Calendar, HeartPulse, Stethoscope, ClipboardList, ClipboardCheck, 
  UserCheck, Activity, Droplets, Syringe, FileSignature, ClipboardEdit,
  ClipboardCheck as ClipboardCheckIcon, BadgeCheck, AlertCircle, Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import InformedConsentForm from "@/components/InformedConsentForm";
import { AddressDisplay } from "@/components/AddressDisplay";
import { useEffect, useState, useMemo } from "react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useDispatch, useSelector } from "react-redux";
import type { RootState, AppDispatch } from "@/redux/store";
import { getProcedureCase, updateProcedureCase } from "@/redux/Action/action";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { SideTabsLayout } from "@/components/SideTabsLayout";

export default function PatientView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { selected, detailsLoading, error } = useSelector(
    (state: RootState) => state.procedure
  );

  const [isPackageDialogOpen, setIsPackageDialogOpen] = useState(false);
  const [selectedPackageId, setSelectedPackageId] = useState<number | null>(null);
  const [isSavingPackage, setIsSavingPackage] = useState(false);
  const [activeTab, setActiveTab] = useState("procedure");

  const sectionTabs = [
    { id: "procedure", label: "Procedure Details", icon: User },
    { id: "hospital", label: "Hospital & Doctor", icon: Building2 },
    { id: "attendant", label: "Attendant Details", icon: UserCheck },
    { id: "medical", label: "Medical Information", icon: Activity },
    { id: "donor", label: "Donor Details", icon: BadgeCheck },
    { id: "part-b", label: "Part B - Additional", icon: ClipboardEdit },
    { id: "consent", label: "Consent Form", icon: FileSignature },
  ];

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

  const activePaymentTypes = [
    {
      id: 1,
      payment_type_name: "TRAN-CD34+",
      description: "Processing Cost",
      amount: 800000,
    },
    {
      id: 2,
      payment_type_name: "TRAN-TCR alpha / Beta T cell Depletion",
      description: "Processing Cost",
      amount: 1000000,
    }
  ];

  useEffect(() => {
    if (id) {
      dispatch(getProcedureCase(id));
    }
  }, [dispatch, id]);

  const handleAllocatePackage = async () => {
    if (!id || !selectedPackageId) return;
    setIsSavingPackage(true);
    const selectedPkg = activePaymentTypes.find(p => p.id === selectedPackageId);
    if (!selectedPkg) {
      setIsSavingPackage(false);
      return;
    }
    try {
      await dispatch(
        updateProcedureCase(id, {
          payment_package_id: selectedPackageId,
          payment_package_type: selectedPkg.payment_type_name,
          payment_package_name: selectedPkg?.description || undefined,
          payment_actual_final_amount: selectedPkg.amount,
          payment_package_amount: selectedPkg.amount,
        })
      );
      toast.success("Package allocated successfully");
      setIsPackageDialogOpen(false);
      dispatch(getProcedureCase(id));
      navigate(`/transvidhan/procedure/workflow/payment/${id}`);
    } catch (err: any) {
      toast.error(err?.message || "Failed to allocate package");
    } finally {
      setIsSavingPackage(false);
    }
  };

  const handleSignatureSave = async (uploadedUrl: string) => {
    if (id) {
      await dispatch(updateProcedureCase(id, { consent_signature: uploadedUrl } as any));
    }
  };

  if (detailsLoading) {
    return (
      <div className="min-h-screen p-3 sm:p-4 lg:p-8 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">Loading case details...</p>
        </div>
      </div>
    );
  }

  if (error || !selected) {
    return (
      <div className="min-h-screen p-3 sm:p-4 lg:p-8">
        <div className="text-center py-8 sm:py-12">
          <p className="text-red-600 mb-4 text-sm sm:text-base">{error || "Case not found"}</p>
          <Button onClick={() => navigate("/transvidhan/procedure")} size="sm">
            Back to Cases
          </Button>
        </div>
      </div>
    );
  }

  const patientData = selected;

  const handleStartWorkflow = () => {
    const step = (patientData as any)?.enrollment_step as string | undefined;
    const status = (patientData as any)?.status as string | undefined;
    const paymentStatus = (patientData as any)?.payment_status as string | undefined;

    const downstreamSteps = [
      "sample-processing",
      "product-shipment",
      "follow-up-1",
      "follow-up-2",
      "follow-up-3",
      "completed"
    ];
    const isSampleReceivedDone = downstreamSteps.includes(step || "") || downstreamSteps.includes(status || "");

    if (isTransvidanHospital) {
      if (isSampleReceivedDone) {
        navigate(`/transvidhan/procedure/workflow/product-retrieval/${id}`);
        return;
      }
      navigate(`/transvidhan/procedure/workflow/payment/${id}`);
      return;
    }

    // If sample step is already completed, go to product retrieval step.
    if (isSampleReceivedDone) {
      navigate(`/transvidhan/procedure/workflow/product-retrieval/${id}`);
      return;
    }

    // If payment is completed, go directly to sample received step.
    if (status === "payment-completed" || step === "work-orders" || paymentStatus === "PAID") {
      navigate(`/transvidhan/procedure/workflow/sample-received/${id}`);
      return;
    }

    // Default: start from payment selection
    navigate(`/transvidhan/procedure/workflow/payment/${id}`);
  };

  const accountabilityLink = (patientData as any)?.accountability_sheet_link as string | undefined;

  const handleOpenAccountabilityPdf = () => {
    if (!accountabilityLink) return;
    const w = window.open(accountabilityLink, "_blank", "noopener,noreferrer");
    if (!w) {
      toast.error("Popup blocked. Please allow popups to open the PDF.");
    }
  };

  return (
    <div className="min-h-screen p-3 sm:p-4 lg:p-8 flex flex-col gap-4 sm:gap-6 bg-slate-50/50">
      {/* Header */}
      <div className="sticky top-0 z-50 -mx-3 sm:-mx-4 lg:-mx-8 px-3 sm:px-4 lg:px-8 py-2 bg-slate-50/95 backdrop-blur-md border-b">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 bg-white p-3 sm:p-4 rounded-lg shadow-sm border">
        <div className="flex items-start sm:items-center gap-3 sm:gap-4">
          <Button 
            variant="outline" 
            size="icon" 
            onClick={() => navigate("/transvidhan/procedure")}
            className="border-slate-200 h-8 w-8 sm:h-10 sm:w-10 shrink-0"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-slate-800">Procedure Details</h1>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs sm:text-sm bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full font-medium">
                Case ID: {patientData.procedure_unique_id || "N/A" || patientData._id || patientData.id}
              </span>
            </div>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          {accountabilityLink ? (
            <Button
              variant="outline"
              onClick={handleOpenAccountabilityPdf}
              className="border-slate-200 text-xs sm:text-sm h-8 sm:h-9"
              size="sm"
            >
              <FileText className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
              <span className="truncate">Accountability Sheet</span>
            </Button>
          ) : null}
          {!(patientData as any)?.payment_package_type && (
            <Button
              variant="outline"
              onClick={() => setIsPackageDialogOpen(true)}
              className="border-slate-200 text-xs sm:text-sm h-8 sm:h-9"
              size="sm"
            >
              Package Allocation
            </Button>
          )}
          <Button
            variant="outline"
            onClick={handleStartWorkflow}
            className="border-slate-200 text-xs sm:text-sm h-8 sm:h-9"
            size="sm"
          >
            Workflow
          </Button>
        </div>
      </div>
      </div>

      {/* Package Allocation Dialog */}
      <Dialog open={isPackageDialogOpen} onOpenChange={setIsPackageDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Package Allocation</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <RadioGroup
              value={selectedPackageId?.toString()}
              onValueChange={(val) => setSelectedPackageId(Number(val))}
              className="space-y-3"
            >
              {activePaymentTypes.map(pkg => (
                <div 
                  key={pkg.id} 
                  className={`flex items-center space-x-3 p-4 rounded-lg border-2 transition-all duration-200 cursor-pointer active:scale-[0.98] ${
                    selectedPackageId === pkg.id 
                      ? "border-blue-600 bg-blue-50 shadow-md scale-[1.02]" 
                      : "border-muted hover:bg-accent hover:-translate-y-0.5 hover:shadow-sm"
                  }`}
                  onClick={() => setSelectedPackageId(pkg.id)}
                >
                  <RadioGroupItem 
                    value={pkg.id.toString()} 
                    id={`package-${pkg.id}`}
                    className={selectedPackageId === pkg.id ? "border-blue-600 text-blue-600" : ""}
                  />
                  <Label 
                    htmlFor={`package-${pkg.id}`} 
                    className="flex-1 cursor-pointer flex flex-col gap-1.5"
                  >
                    <span className="font-semibold text-sm sm:text-base leading-none">
                      {pkg.payment_type_name}
                    </span>
                  </Label>
                </div>
              ))}
            </RadioGroup>
            <div className="flex justify-end gap-3 mt-4">
              <Button 
                variant="outline" 
                onClick={() => setIsPackageDialogOpen(false)}
                className="active:scale-95 transition-transform duration-200"
              >
                Cancel
              </Button>
              <Button 
                onClick={handleAllocatePackage} 
                disabled={!selectedPackageId || isSavingPackage}
                className="active:scale-95 transition-transform duration-200"
              >
                {isSavingPackage ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Allocate
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <SideTabsLayout tabs={sectionTabs} activeTab={activeTab} onTabChange={setActiveTab}>
      {/* Procedure Details */}
      {activeTab === "procedure" && (
      <Card className="border-0 shadow-sm">
        <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-50 border-b p-3 sm:p-4 lg:p-6">
          <CardTitle className="flex items-center gap-2 sm:gap-3 text-blue-700 text-sm sm:text-base lg:text-lg">
            <div className="p-1 sm:p-1.5 bg-blue-100 rounded-lg">
              <User className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600" />
            </div>
            <span>Procedure Details</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-3 sm:p-4 lg:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            <div className="space-y-1">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center gap-1">
                <User className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                First Name
              </p>
              <p className="text-sm sm:text-base font-medium">{patientData.first_name}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground">Middle Name</p>
              <p className="text-sm sm:text-base font-medium">{patientData.middle_name || "-"}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground">Last Name</p>
              <p className="text-sm sm:text-base font-medium">{patientData.last_name}</p>
            </div>
            <div className="space-y-1 bg-muted/30 p-2 sm:p-3 rounded-lg">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground">Patient ID</p>
              <p className="text-sm sm:text-base font-semibold text-primary">{patientData.id}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                Date of Birth
              </p>
              <p className="text-sm sm:text-base font-medium">{patientData.date_of_birth}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground">Age</p>
              <p className="text-sm sm:text-base font-medium">{patientData.age} years</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground">Gender</p>
              <p className="text-sm sm:text-base font-medium">{patientData.gender}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center gap-1">
                <Phone className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                Contact Number
              </p>
              <p className="text-sm sm:text-base font-medium">{patientData.mobile_number}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center gap-1">
                <Mail className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                Email
              </p>
              <p className="text-sm sm:text-base font-medium break-all">{patientData.email}</p>
            </div>
            <div className="space-y-1 sm:col-span-2 lg:col-span-3">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                Address
              </p>
              <div className="text-sm sm:text-base font-medium">
                <AddressDisplay address={patientData.address} />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      )}

      {/* Hospital & Doctor Details */}
      {activeTab === "hospital" && (
      <Card className="border-0 shadow-sm">
        <CardHeader className="bg-sky-500/5 border-b p-3 sm:p-4 lg:p-6">
          <CardTitle className="flex items-center gap-2 sm:gap-3 text-sky-700 text-sm sm:text-base lg:text-lg">
            <div className="p-1 sm:p-1.5 bg-sky-100 rounded-lg">
              <Building2 className="h-4 w-4 sm:h-5 sm:w-5 text-sky-600" />
            </div>
            <span>Hospital & Doctor Details</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-3 sm:p-4 lg:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <div className="space-y-1">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground">Doctor's Name</p>
              <div className="flex items-center gap-2 p-2 sm:p-3 bg-info/10 rounded-lg">
                <User className="h-4 w-4 sm:h-5 sm:w-5 text-info shrink-0" />
                <p className="text-sm sm:text-base font-medium">{patientData.hospital_details?.doctor_name || "-"}</p>
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground">Hospital Name</p>
              <div className="p-2 sm:p-3 bg-muted/30 rounded-lg">
                <p className="text-sm sm:text-base font-medium">{patientData.hospital_details?.name || "-"}</p>
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground">Hospital Contact</p>
              <div className="flex items-center gap-2 p-2 sm:p-3 bg-muted/30 rounded-lg">
                <Phone className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground shrink-0" />
                <p className="text-sm sm:text-base font-medium">{patientData.hospital_details?.contact_number || "-"}</p>
              </div>
            </div>
            <div className="space-y-1 sm:col-span-2">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground">Hospital Address</p>
              <div className="flex items-start gap-2 p-2 sm:p-3 bg-muted/30 rounded-lg">
                <MapPin className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                <div className="flex-1 text-sm sm:text-base">
                  <AddressDisplay address={patientData.hospital_details?.address} />
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      )}

      {/* Attendant Details */}
      {activeTab === "attendant" && (
      <Card className="border-0 shadow-sm">
        <CardHeader className="bg-fuchsia-500/5 border-b p-3 sm:p-4 lg:p-6">
          <CardTitle className="flex items-center gap-2 sm:gap-3 text-fuchsia-700 text-sm sm:text-base lg:text-lg">
            <div className="p-1 sm:p-1.5 bg-fuchsia-100 rounded-lg">
              <UserCheck className="h-4 w-4 sm:h-5 sm:w-5 text-fuchsia-600" />
            </div>
            <span>Attendant Details</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-3 sm:p-4 lg:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            <div className="space-y-1">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground">Attendant Name</p>
              <p className="text-sm sm:text-base font-medium">{patientData.attendant_details?.name || "-"}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground">Relation to Patient</p>
              <p className="text-sm sm:text-base font-medium">{patientData.attendant_details?.relationship_with_patient || "-"}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground">Contact Number</p>
              <p className="text-sm sm:text-base font-medium">{patientData.attendant_details?.contact_number || "-"}</p>
            </div>
          </div>
        </CardContent>
      </Card>
      )}

      {/* Medical Information */}
      {activeTab === "medical" && (
      <Card className="border-0 shadow-sm">
        <CardHeader className="bg-amber-500/5 border-b p-3 sm:p-4 lg:p-6">
          <CardTitle className="flex items-center gap-2 text-amber-600 text-sm sm:text-base lg:text-lg">
            <Activity className="h-4 w-4 sm:h-5 sm:w-5" />
            <span>Medical Information</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-3 sm:p-4 lg:p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            <div className="space-y-1">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center gap-1">
                <AlertCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                Patient Condition
              </p>
              <div className="flex items-center gap-2 sm:gap-3 p-3 sm:p-4 bg-amber-50 rounded-lg border border-amber-100">
                <div className="p-1.5 sm:p-2 bg-amber-100 rounded-full shrink-0">
                  <HeartPulse className="h-4 w-4 sm:h-5 sm:w-5 text-amber-600" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm sm:text-base font-medium text-amber-900">{patientData.medical_information?.patient_condition || "-"}</p>
                  <p className="text-xs text-amber-600">Requires regular monitoring</p>
                </div>
              </div>
            </div>
            {patientData.medical_information?.medical_records?.length > 0 && (
              <div className="space-y-1">
                <p className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center gap-1">
                  <FileText className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  Medical Records
                </p>
                <div className="space-y-2">
                  {patientData.medical_information.medical_records.map((record: string, index: number) => (
                    <div key={index} className="flex items-center gap-2 p-2 sm:p-3 bg-blue-50 rounded-lg border border-blue-100">
                      <FileText className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600 shrink-0" />
                      <a 
                        href={record} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-700 hover:text-blue-900 underline text-xs sm:text-sm font-medium truncate"
                      >
                        View Medical Record {index + 1}
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
      )}

      {/* Donor Details */}
      {activeTab === "donor" && (
      <Card className="border-0 shadow-sm">
        <CardHeader className="bg-emerald-500/5 border-b p-3 sm:p-4 lg:p-6">
          <CardTitle className="flex items-center gap-2 text-emerald-600 text-sm sm:text-base lg:text-lg">
            <div className="p-1 sm:p-1.5 bg-emerald-100 rounded-lg">
              <UserCheck className="h-4 w-4 sm:h-5 sm:w-5 text-emerald-600" />
            </div>
            <span>Donor Details</span>
            <BadgeCheck className="h-4 w-4 sm:h-5 sm:w-5 text-emerald-500" />
          </CardTitle>
        </CardHeader>
        <CardContent className="p-3 sm:p-4 lg:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <div className="space-y-1">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground">Donor Name</p>
              <div className="flex items-center gap-2 p-2 sm:p-3 bg-success/10 rounded-lg">
                <User className="h-4 w-4 sm:h-5 sm:w-5 text-success shrink-0" />
                <p className="text-sm sm:text-base font-medium">{patientData.donor_details?.first_name || "-"} {patientData.donor_details?.last_name || ""}</p>
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground">Date of Birth</p>
              <p className="text-sm sm:text-base font-medium">{patientData.donor_details?.date_of_birth || "-"}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground">Relation to Patient</p>
              <p className="text-sm sm:text-base font-medium">{patientData.donor_details?.relationship_with_patient || "-"}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground">Gender</p>
              <p className="text-sm sm:text-base font-medium">{patientData.donor_details?.gender || "-"}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground">Contact Number</p>
              <p className="text-sm sm:text-base font-medium">{patientData.donor_details?.contact_number || "-"}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground">Email</p>
              <p className="text-sm sm:text-base font-medium break-all">{patientData.donor_details?.email || "-"}</p>
            </div>
            <div className="space-y-1 sm:col-span-2">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground">Address</p>
              <div className="text-sm sm:text-base font-medium">
                <AddressDisplay address={patientData.donor_details?.address} />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      )}

      {/* Part B - Additional Details */}
      {activeTab === "part-b" && (
      <Card className="border-0 shadow-sm">
        <CardHeader className="bg-indigo-500/5 border-b p-3 sm:p-4 lg:p-6">
          <CardTitle className="flex items-center gap-2 text-indigo-600 text-sm sm:text-base lg:text-lg">
            <ClipboardEdit className="h-4 w-4 sm:h-5 sm:w-5" />
            <span className="truncate">Part B - Additional Doctor & Hospital Details</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-3 sm:p-4 lg:p-6">
          <div className="space-y-4 sm:space-y-6 lg:space-y-8">
            {/* Doctor Details */}
            <div className="bg-indigo-50/50 p-3 sm:p-4 lg:p-5 rounded-lg border border-indigo-100">
              <h4 className="font-medium text-indigo-700 mb-3 sm:mb-4 flex items-center gap-2 text-sm sm:text-base">
                <UserCheck className="h-4 w-4 sm:h-5 sm:w-5" />
                Doctor Details
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                <div className="space-y-1">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Doctor Name</p>
                  <div className="flex items-center gap-2 p-2 sm:p-3 bg-white rounded-lg border">
                    <User className="h-4 w-4 sm:h-5 sm:w-5 text-indigo-500 shrink-0" />
                    <p className="text-sm sm:text-base font-medium">{patientData.doctor2_details?.name || "-"}</p>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    Mobile Number
                  </p>
                  <p className="p-2 sm:p-3 bg-white rounded-lg border text-sm sm:text-base">{patientData.doctor2_details?.mobile_number || "-"}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Landline Number</p>
                  <p className="p-2 sm:p-3 bg-white rounded-lg border text-sm sm:text-base">{patientData.doctor2_details?.landline_number || "-"}</p>
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    Address
                  </p>
                  <div className="p-2 sm:p-3 bg-white rounded-lg border text-sm sm:text-base">
                    <AddressDisplay address={patientData.doctor2_details?.address} />
                  </div>
                </div>
              </div>
            </div>
            
            {/* Hospital Details */}
            <div className="bg-indigo-50/50 p-3 sm:p-4 lg:p-5 rounded-lg border border-indigo-100">
              <h4 className="font-medium text-indigo-700 mb-3 sm:mb-4 flex items-center gap-2 text-sm sm:text-base">
                <Building2 className="h-4 w-4 sm:h-5 sm:w-5" />
                Hospital Details
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                <div className="space-y-1">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Hospital Name</p>
                  <p className="p-2 sm:p-3 bg-white rounded-lg border text-sm sm:text-base">{patientData.hospital2_details?.name || "-"}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    Hospital Contact
                  </p>
                  <p className="p-2 sm:p-3 bg-white rounded-lg border text-sm sm:text-base">{patientData.hospital2_details?.contact_number || "-"}</p>
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    Hospital Address
                  </p>
                  <div className="p-2 sm:p-3 bg-white rounded-lg border text-sm sm:text-base">
                    <AddressDisplay address={patientData.hospital2_details?.address} />
                  </div>
                </div>
              </div>
            </div>

            {/* Pickup Details */}
            <div className="bg-indigo-50/50 p-3 sm:p-4 lg:p-5 rounded-lg border border-indigo-100">
              <h4 className="font-medium text-indigo-700 mb-3 sm:mb-4 flex items-center gap-2 text-sm sm:text-base">
                <List className="h-4 w-4 sm:h-5 sm:w-5" />
                Pickup Details
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                <div className="space-y-1">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Pickup and Drop Same Location</p>
                  <p className="p-2 sm:p-3 bg-white rounded-lg border text-sm sm:text-base">{patientData.is_pickup_drop_same ? "Yes" : "No"}</p>
                </div>
                {patientData.is_pickup_drop_same === false && patientData.pickup_address && (
                  <div className="sm:col-span-2 space-y-1">
                    <p className="text-xs sm:text-sm text-muted-foreground">Pickup Address</p>
                    <div className="text-sm sm:text-base font-medium p-2 sm:p-3 bg-white rounded-lg border">
                      <AddressDisplay address={patientData.pickup_address} />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      )}


      {/* Informed Consent Form */}
      {activeTab === "consent" && (
      <div className="space-y-3 sm:space-y-4">
        <h2 className="text-base sm:text-lg lg:text-xl font-semibold text-foreground">Consent Form</h2>
        <InformedConsentForm 
          patientData={patientData} 
          isViewMode={false} 
          onSignatureSave={handleSignatureSave} 
        />
      </div>
      )}
      </SideTabsLayout>
    </div>
  );
}
