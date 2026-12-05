import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Edit, Loader2, Thermometer, User, Users, Building2, List, FileText, Phone, Mail, MapPin, Calendar, HeartPulse, Stethoscope, ClipboardList, ClipboardCheck, UserCheck, Activity, Droplets, Syringe, FileSignature, ClipboardEdit, ClipboardCheck as ClipboardCheckIcon, BadgeCheck, AlertCircle } from "lucide-react";
import InformedConsentForm from "@/components/InformedConsentForm";
import { AddressDisplay } from "@/components/AddressDisplay";
import { useDispatch, useSelector } from "react-redux";
import type { RootState, AppDispatch } from "@/redux/store";
import { getMesenCollection, updateMesenCollection } from "@/redux/Action/action";
import type { MesenCollection } from "@/services/types/mesen";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SideTabsLayout } from "@/components/SideTabsLayout";

function formatAddress(a: any) {
  if (!a) return "—";
  const parts = [a.street_no, a.block, a.area, a.city, a.state, a.pincode].filter(Boolean);
  return parts.length ? parts.join(", ") : "—";
}

function isMinus80Chain(s?: MesenCollection | null): boolean {
  if (!s) return false;
  if (s.cell_condition === "minus_80_celsius") return true;
  if (s.cell_condition === "2_8_celsius") return false;
  return !!(s.recipient_name?.trim() || s.recipient_contact?.trim());
}

function cellConditionLabel(s: MesenCollection): string {
  if (s.cell_condition === "minus_80_celsius") return "−80 °C";
  if (s.cell_condition === "2_8_celsius") return "2–8 °C";
  return isMinus80Chain(s) ? "−80 °C" : "2–8 °C";
}

export default function MesenView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { selected, detailsLoading } = useSelector((state: RootState) => state.mesen);
  const [activeTab, setActiveTab] = useState("cell-condition");

  useEffect(() => {
    if (id) dispatch(getMesenCollection(id));
  }, [dispatch, id]);

  const handleSignatureSave = async (uploadedUrl: string) => {
    if (id) {
      await dispatch(updateMesenCollection(id, { consent_signature: uploadedUrl } as any));
    }
  };

  if (detailsLoading || !id) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!selected) {
    return (
      <div className="min-h-screen p-8">
        <p className="text-muted-foreground">Record not found.</p>
        <Button variant="link" onClick={() => navigate("/transvidhan/mesen")}>Back to list</Button>
      </div>
    );
  }

  const sectionTabs = [
    { id: "cell-condition", label: "Cell Condition", icon: Thermometer },
    { id: "patient", label: "Patient Details", icon: User },
    { id: "hospital", label: "Hospital & Doctor", icon: Building2 },
    { id: "attendant", label: "Attendant Details", icon: UserCheck },
    { id: "medical", label: "Medical Information", icon: Activity },
    { id: "donor", label: "Donor Details", icon: BadgeCheck },
    { id: "part-b", label: "Part B - Additional", icon: ClipboardEdit },
    ...(isMinus80Chain(selected) ? [{ id: "recipient", label: "Recipient Details", icon: Users }] : []),
    { id: "consent", label: "Consent Form", icon: FileSignature },
  ];

  return (
    <div className="min-h-screen p-3 sm:p-4 lg:p-8 space-y-4 sm:space-y-6 animate-fade-in">
      <div className="flex items-center justify-between gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate("/transvidhan/mesen")} className="h-8 w-8 sm:h-10 sm:w-10">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-lg sm:text-2xl font-bold flex-1">Mesen Record</h1>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => navigate(`/transvidhan/mesen/workflow/payment/${id}`)}>
            <ClipboardList className="h-4 w-4 mr-1" /> Workflow
          </Button>
          <Button variant="outline" size="sm" onClick={() => navigate(`/transvidhan/mesen/edit/${id}`)}>
            <Edit className="h-4 w-4 mr-1" /> Edit
          </Button>
        </div>
      </div>

        <SideTabsLayout tabs={sectionTabs} activeTab={activeTab} onTabChange={setActiveTab}>
          {activeTab === "cell-condition" && (
          <Card className="border-0 shadow-sm">
            <CardHeader className="bg-cyan-500/5 border-b p-3 sm:p-4 lg:p-6">
              <CardTitle className="flex items-center gap-2 sm:gap-3 text-cyan-700 text-sm sm:text-base lg:text-lg">
                <div className="p-1 sm:p-1.5 bg-cyan-100 rounded-lg">
                  <Thermometer className="h-4 w-4 sm:h-5 sm:w-5 text-cyan-600" />
                </div>
                <span>Cell condition &amp; dispatch</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-3 sm:p-4 lg:p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-muted-foreground">Cell condition</p>
                <p className="font-medium">{cellConditionLabel(selected)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Mode of dispatch</p>
                <p className="font-medium">{selected.mode_of_dispatch ?? "—"}</p>
              </div>
            </CardContent>
          </Card>
          )}

          {/* Patient Details */}
          {activeTab === "patient" && (
          <Card className="border-0 shadow-sm">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-50 border-b p-3 sm:p-4 lg:p-6">
              <CardTitle className="flex items-center gap-2 sm:gap-3 text-blue-700 text-sm sm:text-base lg:text-lg">
                <div className="p-1 sm:p-1.5 bg-blue-100 rounded-lg">
                  <User className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600" />
                </div>
                <span>Patient Details</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-3 sm:p-4 lg:p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                <div className="space-y-1">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center gap-1">
                    <User className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    First Name
                  </p>
                  <p className="text-sm sm:text-base font-medium">{selected.patient_name || (selected as any).first_name || "—"}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Middle Name</p>
                  <p className="text-sm sm:text-base font-medium">{(selected as any).middle_name || "—"}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Last Name</p>
                  <p className="text-sm sm:text-base font-medium">{(selected as any).last_name || "—"}</p>
                </div>
                <div className="space-y-1 bg-muted/30 p-2 sm:p-3 rounded-lg">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Patient ID</p>
                  <p className="text-sm sm:text-base font-semibold text-primary">{selected.id}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    Date of Birth
                  </p>
                  <p className="text-sm sm:text-base font-medium">{(selected as any).date_of_birth || "—"}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Age</p>
                  <p className="text-sm sm:text-base font-medium">{selected.age != null ? `${selected.age} years` : "—"}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Gender</p>
                  <p className="text-sm sm:text-base font-medium">{selected.gender || "—"}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    Contact Number
                  </p>
                  <p className="text-sm sm:text-base font-medium">{selected.contact_number || (selected as any).mobile_number || "—"}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center gap-1">
                    <Mail className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    Email
                  </p>
                  <p className="text-sm sm:text-base font-medium break-all">{(selected as any).email || "—"}</p>
                </div>
                <div className="space-y-1 sm:col-span-2 lg:col-span-3">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    Address
                  </p>
                  <div className="text-sm sm:text-base font-medium">
                    <AddressDisplay address={selected.address} />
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
                    <p className="text-sm sm:text-base font-medium">{selected.doctor_name || (selected as any).hospital_details?.doctor_name || "—"}</p>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Hospital Name</p>
                  <div className="p-2 sm:p-3 bg-muted/30 rounded-lg">
                    <p className="text-sm sm:text-base font-medium">{selected.hospital_name || (selected as any).hospital_details?.name || "—"}</p>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Hospital Contact</p>
                  <div className="flex items-center gap-2 p-2 sm:p-3 bg-muted/30 rounded-lg">
                    <Phone className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground shrink-0" />
                    <p className="text-sm sm:text-base font-medium">{selected.hospital_contact_no || (selected as any).hospital_details?.contact_number || "—"}</p>
                  </div>
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Hospital Address</p>
                  <div className="flex items-start gap-2 p-2 sm:p-3 bg-muted/30 rounded-lg">
                    <MapPin className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                    <div className="flex-1 text-sm sm:text-base">
                      <AddressDisplay address={selected.hospital_address || (selected as any).hospital_details?.address} />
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
                  <p className="text-sm sm:text-base font-medium">{selected.attender_name || (selected as any).attendant_details?.name || "—"}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Relation to Patient</p>
                  <p className="text-sm sm:text-base font-medium">{(selected as any).attendant_details?.relationship_with_patient || "—"}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Contact Number</p>
                  <p className="text-sm sm:text-base font-medium">{(selected as any).attendant_details?.contact_number || "—"}</p>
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
                      <p className="text-sm sm:text-base font-medium text-amber-900">{(selected as any).medical_information?.patient_condition || "—"}</p>
                      <p className="text-xs text-amber-600">Requires regular monitoring</p>
                    </div>
                  </div>
                </div>
                {(selected as any).medical_information?.medical_records?.length > 0 && (
                  <div className="space-y-1">
                    <p className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center gap-1">
                      <FileText className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      Medical Records
                    </p>
                    <div className="space-y-2">
                      {(selected as any).medical_information.medical_records.map((record: string, index: number) => (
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
                
                {/* Adding Diagnosis to Medical Info block instead of Hospital block like previously in Mesen */}
                <div className="space-y-1 sm:col-span-2">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Diagnosis</p>
                  <p className="text-sm sm:text-base font-medium whitespace-pre-wrap">{selected.diagnosis ?? "—"}</p>
                </div>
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
                    <p className="text-sm sm:text-base font-medium">{(selected as any).donor_details?.first_name || "—"} {(selected as any).donor_details?.last_name || ""}</p>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Date of Birth</p>
                  <p className="text-sm sm:text-base font-medium">{(selected as any).donor_details?.date_of_birth || "—"}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Relation to Patient</p>
                  <p className="text-sm sm:text-base font-medium">{(selected as any).donor_details?.relationship_with_patient || "—"}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Gender</p>
                  <p className="text-sm sm:text-base font-medium">{(selected as any).donor_details?.gender || "—"}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Contact Number</p>
                  <p className="text-sm sm:text-base font-medium">{(selected as any).donor_details?.contact_number || "—"}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Email</p>
                  <p className="text-sm sm:text-base font-medium break-all">{(selected as any).donor_details?.email || "—"}</p>
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Address</p>
                  <div className="text-sm sm:text-base font-medium">
                    <AddressDisplay address={(selected as any).donor_details?.address} />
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
                        <p className="text-sm sm:text-base font-medium">{(selected as any).doctor2_details?.name || "—"}</p>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center gap-1">
                        <Phone className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                        Mobile Number
                      </p>
                      <p className="p-2 sm:p-3 bg-white rounded-lg border text-sm sm:text-base">{(selected as any).doctor2_details?.mobile_number || "—"}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs sm:text-sm font-medium text-muted-foreground">Landline Number</p>
                      <p className="p-2 sm:p-3 bg-white rounded-lg border text-sm sm:text-base">{(selected as any).doctor2_details?.landline_number || "—"}</p>
                    </div>
                    <div className="space-y-1 sm:col-span-2">
                      <p className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                        Address
                      </p>
                      <div className="p-2 sm:p-3 bg-white rounded-lg border text-sm sm:text-base">
                        <AddressDisplay address={(selected as any).doctor2_details?.address} />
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
                      <p className="p-2 sm:p-3 bg-white rounded-lg border text-sm sm:text-base">{(selected as any).hospital2_details?.name || "—"}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center gap-1">
                        <Phone className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                        Hospital Contact
                      </p>
                      <p className="p-2 sm:p-3 bg-white rounded-lg border text-sm sm:text-base">{(selected as any).hospital2_details?.contact_number || "—"}</p>
                    </div>
                    <div className="space-y-1 sm:col-span-2">
                      <p className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                        Hospital Address
                      </p>
                      <div className="p-2 sm:p-3 bg-white rounded-lg border text-sm sm:text-base">
                        <AddressDisplay address={(selected as any).hospital2_details?.address} />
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
                      <p className="p-2 sm:p-3 bg-white rounded-lg border text-sm sm:text-base">{(selected as any).is_pickup_drop_same ? "Yes" : "No"}</p>
                    </div>
                    {(selected as any).is_pickup_drop_same === false && (selected as any).pickup_address && (
                      <div className="sm:col-span-2 space-y-1">
                        <p className="text-xs sm:text-sm text-muted-foreground">Pickup Address</p>
                        <div className="text-sm sm:text-base font-medium p-2 sm:p-3 bg-white rounded-lg border">
                          <AddressDisplay address={(selected as any).pickup_address} />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          )}

      {activeTab === "recipient" && isMinus80Chain(selected) && (
        <Card>
          <CardHeader className="border-b">
            <CardTitle className="text-base">Recipient details</CardTitle>
          </CardHeader>
          <CardContent className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><p className="text-xs text-muted-foreground">Recipient name</p><p className="font-medium">{selected.recipient_name ?? "—"}</p></div>
            <div><p className="text-xs text-muted-foreground">Recipient contact</p><p className="font-medium">{selected.recipient_contact ?? "—"}</p></div>
            <div className="sm:col-span-2"><p className="text-xs text-muted-foreground">Recipient address</p><p className="font-medium">{formatAddress(selected.recipient_address)}</p></div>
          </CardContent>
        </Card>
      )}


      {/* Informed Consent Form */}
      {activeTab === "consent" && (
      <div className="space-y-3 sm:space-y-4">
        <h2 className="text-base sm:text-lg lg:text-xl font-semibold text-foreground">Consent Form</h2>
        <InformedConsentForm 
          patientData={selected} 
          isViewMode={false} 
          onSignatureSave={handleSignatureSave} 
        />
      </div>
      )}
        </SideTabsLayout>

    </div>
  );
}
