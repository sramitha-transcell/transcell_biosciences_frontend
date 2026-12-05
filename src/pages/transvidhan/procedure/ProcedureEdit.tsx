import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import type { RootState, AppDispatch } from "@/redux/store";
import { getProcedureCase, updateProcedureCase } from "@/redux/Action/action";
import type { Address } from "@/services/types";
import {
  ArrowLeft,
  Save,
  Loader2,
  User,
  Building2,
  UserCheck,
  Activity,
  BadgeCheck,
  ClipboardEdit,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AddressInput } from "@/components/AddressInput";
import { SideTabsLayout } from "@/components/SideTabsLayout";
import { toast } from "sonner";

const emptyAddress: Address = {
  street_no: "",
  block: "",
  area: "",
  city: "",
  state: "",
  pincode: "",
};

const normalizeAddress = (addr?: any): Address => ({
  street_no: addr?.street_no || "",
  block: addr?.block || "",
  area: addr?.area || "",
  city: addr?.city || "",
  state: addr?.state || "",
  pincode: addr?.pincode || "",
});

export default function ProcedureEdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { selected, detailsLoading, error } = useSelector(
    (state: RootState) => state.procedure
  );

  const [activeTab, setActiveTab] = useState("procedure");
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    first_name: "",
    middle_name: "",
    last_name: "",
    date_of_birth: "",
    age: "",
    gender: "",
    mobile_number: "",
    email: "",
    address: { ...emptyAddress },

    doctor_name: "",
    hospital_name: "",
    hospital_contact: "",
    hospital_address: { ...emptyAddress },

    attendant_name: "",
    attendant_relationship: "",
    attendant_contact: "",

    patient_condition: "",

    donor_first_name: "",
    donor_last_name: "",
    donor_dob: "",
    donor_relationship: "",
    donor_gender: "",
    donor_contact: "",
    donor_email: "",
    donor_address: { ...emptyAddress },

    doctor2_name: "",
    doctor2_mobile: "",
    doctor2_landline: "",
    doctor2_address: { ...emptyAddress },

    hospital2_name: "",
    hospital2_contact: "",
    hospital2_address: { ...emptyAddress },

    is_pickup_drop_same: "yes",
    pickup_address: { ...emptyAddress },
  });

  useEffect(() => {
    if (id) {
      dispatch(getProcedureCase(id));
    }
  }, [dispatch, id]);

  useEffect(() => {
    if (!selected) return;
    const d: any = selected;
    setForm({
      first_name: d.first_name || "",
      middle_name: d.middle_name || "",
      last_name: d.last_name || "",
      date_of_birth: d.date_of_birth || "",
      age: d.age !== undefined && d.age !== null ? String(d.age) : "",
      gender: d.gender || "",
      mobile_number: d.mobile_number || "",
      email: d.email || "",
      address: normalizeAddress(d.address),

      doctor_name: d.hospital_details?.doctor_name || "",
      hospital_name: d.hospital_details?.name || "",
      hospital_contact: d.hospital_details?.contact_number || "",
      hospital_address: normalizeAddress(d.hospital_details?.address),

      attendant_name: d.attendant_details?.name || "",
      attendant_relationship: d.attendant_details?.relationship_with_patient || "",
      attendant_contact: d.attendant_details?.contact_number || "",

      patient_condition: d.medical_information?.patient_condition || "",

      donor_first_name: d.donor_details?.first_name || "",
      donor_last_name: d.donor_details?.last_name || "",
      donor_dob: d.donor_details?.date_of_birth || "",
      donor_relationship: d.donor_details?.relationship_with_patient || "",
      donor_gender: d.donor_details?.gender || "",
      donor_contact: d.donor_details?.contact_number || "",
      donor_email: d.donor_details?.email || "",
      donor_address: normalizeAddress(d.donor_details?.address),

      doctor2_name: d.doctor2_details?.name || "",
      doctor2_mobile: d.doctor2_details?.mobile_number || "",
      doctor2_landline: d.doctor2_details?.landline_number || "",
      doctor2_address: normalizeAddress(d.doctor2_details?.address),

      hospital2_name: d.hospital2_details?.name || "",
      hospital2_contact: d.hospital2_details?.contact_number || "",
      hospital2_address: normalizeAddress(d.hospital2_details?.address),

      is_pickup_drop_same: d.is_pickup_drop_same === false ? "no" : "yes",
      pickup_address: normalizeAddress(d.pickup_address),
    });
  }, [selected]);

  const updateField = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    if (!form.first_name.trim() || !form.last_name.trim()) {
      toast.error("First Name and Last Name are required.");
      setActiveTab("procedure");
      return;
    }

    try {
      setSaving(true);
      const payload: any = {
        first_name: form.first_name.trim(),
        middle_name: form.middle_name.trim() || undefined,
        last_name: form.last_name.trim(),
        date_of_birth: form.date_of_birth || undefined,
        age: form.age ? Number(form.age) : undefined,
        gender: form.gender || undefined,
        mobile_number: form.mobile_number.trim() || undefined,
        email: form.email.trim() || undefined,
        address: form.address,
        hospital_details: {
          doctor_name: form.doctor_name.trim() || undefined,
          name: form.hospital_name.trim() || undefined,
          contact_number: form.hospital_contact.trim() || undefined,
          address: form.hospital_address,
        },
        attendant_details: {
          name: form.attendant_name.trim() || undefined,
          relationship_with_patient: form.attendant_relationship.trim() || undefined,
          contact_number: form.attendant_contact.trim() || undefined,
        },
        medical_information: {
          patient_condition: form.patient_condition.trim() || undefined,
        },
        donor_details: {
          first_name: form.donor_first_name.trim() || undefined,
          last_name: form.donor_last_name.trim() || undefined,
          date_of_birth: form.donor_dob || undefined,
          relationship_with_patient: form.donor_relationship.trim() || undefined,
          gender: form.donor_gender || undefined,
          contact_number: form.donor_contact.trim() || undefined,
          email: form.donor_email.trim() || undefined,
          address: form.donor_address,
        },
        doctor2_details: {
          name: form.doctor2_name.trim() || undefined,
          mobile_number: form.doctor2_mobile.trim() || undefined,
          landline_number: form.doctor2_landline.trim() || undefined,
          address: form.doctor2_address,
        },
        hospital2_details: {
          name: form.hospital2_name.trim() || undefined,
          contact_number: form.hospital2_contact.trim() || undefined,
          address: form.hospital2_address,
        },
        is_pickup_drop_same: form.is_pickup_drop_same === "yes",
        ...(form.is_pickup_drop_same === "no" ? { pickup_address: form.pickup_address } : {}),
      };

      await dispatch(updateProcedureCase(id, payload));
      toast.success("Procedure details updated successfully");
      navigate("/transvidhan/procedure");
    } catch (err: any) {
      toast.error(err?.message || "Failed to update procedure details");
    } finally {
      setSaving(false);
    }
  };

  if (detailsLoading) {
    return (
      <div className="min-h-screen p-3 sm:p-4 lg:p-8 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">Loading procedure details...</p>
        </div>
      </div>
    );
  }

  if (error || !selected) {
    return (
      <div className="min-h-screen p-3 sm:p-4 lg:p-8">
        <div className="text-center py-8 sm:py-12">
          <p className="text-red-600 mb-4 text-sm sm:text-base">{error || "Procedure case not found"}</p>
          <Button onClick={() => navigate("/transvidhan/procedure")} size="sm">
            Back to Procedures
          </Button>
        </div>
      </div>
    );
  }

  const sectionTabs = [
    { id: "procedure", label: "Procedure Details", icon: User },
    { id: "hospital", label: "Hospital & Doctor", icon: Building2 },
    { id: "attendant", label: "Attendant Details", icon: UserCheck },
    { id: "medical", label: "Medical Information", icon: Activity },
    { id: "donor", label: "Donor Details", icon: BadgeCheck },
    { id: "part-b", label: "Part B - Additional", icon: ClipboardEdit },
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col bg-slate-50/50 p-3 sm:p-4 lg:p-6 space-y-4 animate-fade-in">
      <div className="flex items-center gap-3 sm:gap-4">
        <Button
          variant="outline"
          size="icon"
          onClick={() => navigate("/transvidhan/procedure")}
          className="border-slate-200 h-8 w-8 sm:h-10 sm:w-10 shrink-0"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="min-w-0">
          <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-slate-800">
            Edit Procedure Details
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Update procedure case information
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex-1 flex flex-col justify-between gap-4">
        <SideTabsLayout tabs={sectionTabs} activeTab={activeTab} onTabChange={setActiveTab}>
          {/* Procedure Details */}
          <div className={activeTab === "procedure" ? "" : "hidden"}>
            <Card className="border-0 shadow-sm">
              <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-50 border-b p-3 sm:p-4 lg:p-6">
                <CardTitle className="flex items-center gap-2 sm:gap-3 text-blue-700 text-sm sm:text-base lg:text-lg">
                  <div className="p-1 sm:p-1.5 bg-blue-100 rounded-lg">
                    <User className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600" />
                  </div>
                  <span>Procedure Details</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 sm:p-6 space-y-4 sm:space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>First Name <span className="text-red-500">*</span></Label>
                    <Input value={form.first_name} onChange={(e) => updateField("first_name", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Middle Name</Label>
                    <Input value={form.middle_name} onChange={(e) => updateField("middle_name", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Last Name <span className="text-red-500">*</span></Label>
                    <Input value={form.last_name} onChange={(e) => updateField("last_name", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Date of Birth</Label>
                    <Input type="date" value={form.date_of_birth} onChange={(e) => updateField("date_of_birth", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Age</Label>
                    <Input type="number" value={form.age} onChange={(e) => updateField("age", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Gender</Label>
                    <Select value={form.gender} onValueChange={(v) => updateField("gender", v)}>
                      <SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Contact Number</Label>
                    <Input
                      value={form.mobile_number}
                      onChange={(e) => updateField("mobile_number", e.target.value.replace(/\D/g, "").slice(0, 10))}
                      maxLength={10}
                    />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label>Email</Label>
                    <Input type="email" value={form.email} onChange={(e) => updateField("email", e.target.value)} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Address</Label>
                  <AddressInput address={form.address} onChange={(addr) => updateField("address", addr)} prefix="patient" required={false} />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Hospital & Doctor Details */}
          <div className={activeTab === "hospital" ? "" : "hidden"}>
            <Card className="border-0 shadow-sm">
              <CardHeader className="bg-sky-500/5 border-b p-3 sm:p-4 lg:p-6">
                <CardTitle className="flex items-center gap-2 sm:gap-3 text-sky-700 text-sm sm:text-base lg:text-lg">
                  <div className="p-1 sm:p-1.5 bg-sky-100 rounded-lg">
                    <Building2 className="h-4 w-4 sm:h-5 sm:w-5 text-sky-600" />
                  </div>
                  <span>Hospital &amp; Doctor Details</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 sm:p-6 space-y-4 sm:space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Doctor's Name</Label>
                    <Input value={form.doctor_name} onChange={(e) => updateField("doctor_name", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Hospital Name</Label>
                    <Input value={form.hospital_name} onChange={(e) => updateField("hospital_name", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Hospital Contact</Label>
                    <Input
                      value={form.hospital_contact}
                      onChange={(e) => updateField("hospital_contact", e.target.value.replace(/\D/g, "").slice(0, 10))}
                      maxLength={10}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Hospital Address</Label>
                  <AddressInput address={form.hospital_address} onChange={(addr) => updateField("hospital_address", addr)} prefix="hospital" required={false} />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Attendant Details */}
          <div className={activeTab === "attendant" ? "" : "hidden"}>
            <Card className="border-0 shadow-sm">
              <CardHeader className="bg-fuchsia-500/5 border-b p-3 sm:p-4 lg:p-6">
                <CardTitle className="flex items-center gap-2 sm:gap-3 text-fuchsia-700 text-sm sm:text-base lg:text-lg">
                  <div className="p-1 sm:p-1.5 bg-fuchsia-100 rounded-lg">
                    <UserCheck className="h-4 w-4 sm:h-5 sm:w-5 text-fuchsia-600" />
                  </div>
                  <span>Attendant Details</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 sm:p-6">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Attendant Name</Label>
                    <Input value={form.attendant_name} onChange={(e) => updateField("attendant_name", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Relation to Patient</Label>
                    <Input value={form.attendant_relationship} onChange={(e) => updateField("attendant_relationship", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Contact Number</Label>
                    <Input
                      value={form.attendant_contact}
                      onChange={(e) => updateField("attendant_contact", e.target.value.replace(/\D/g, "").slice(0, 10))}
                      maxLength={10}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Medical Information */}
          <div className={activeTab === "medical" ? "" : "hidden"}>
            <Card className="border-0 shadow-sm">
              <CardHeader className="bg-amber-500/5 border-b p-3 sm:p-4 lg:p-6">
                <CardTitle className="flex items-center gap-2 text-amber-600 text-sm sm:text-base lg:text-lg">
                  <Activity className="h-4 w-4 sm:h-5 sm:w-5" />
                  <span>Medical Information</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 sm:p-6">
                <div className="space-y-2">
                  <Label>Patient Condition</Label>
                  <Textarea
                    rows={4}
                    value={form.patient_condition}
                    onChange={(e) => updateField("patient_condition", e.target.value)}
                    maxLength={500}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Donor Details */}
          <div className={activeTab === "donor" ? "" : "hidden"}>
            <Card className="border-0 shadow-sm">
              <CardHeader className="bg-emerald-500/5 border-b p-3 sm:p-4 lg:p-6">
                <CardTitle className="flex items-center gap-2 text-emerald-600 text-sm sm:text-base lg:text-lg">
                  <div className="p-1 sm:p-1.5 bg-emerald-100 rounded-lg">
                    <BadgeCheck className="h-4 w-4 sm:h-5 sm:w-5 text-emerald-600" />
                  </div>
                  <span>Donor Details</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 sm:p-6 space-y-4 sm:space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Donor First Name</Label>
                    <Input value={form.donor_first_name} onChange={(e) => updateField("donor_first_name", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Donor Last Name</Label>
                    <Input value={form.donor_last_name} onChange={(e) => updateField("donor_last_name", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Date of Birth</Label>
                    <Input type="date" value={form.donor_dob} onChange={(e) => updateField("donor_dob", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Relation to Patient</Label>
                    <Input value={form.donor_relationship} onChange={(e) => updateField("donor_relationship", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Gender</Label>
                    <Select value={form.donor_gender} onValueChange={(v) => updateField("donor_gender", v)}>
                      <SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Contact Number</Label>
                    <Input
                      value={form.donor_contact}
                      onChange={(e) => updateField("donor_contact", e.target.value.replace(/\D/g, "").slice(0, 10))}
                      maxLength={10}
                    />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label>Email</Label>
                    <Input type="email" value={form.donor_email} onChange={(e) => updateField("donor_email", e.target.value)} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Donor Address</Label>
                  <AddressInput address={form.donor_address} onChange={(addr) => updateField("donor_address", addr)} prefix="donor" required={false} />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Part B - Additional Details */}
          <div className={activeTab === "part-b" ? "" : "hidden"}>
            <Card className="border-0 shadow-sm">
              <CardHeader className="bg-indigo-500/5 border-b p-3 sm:p-4 lg:p-6">
                <CardTitle className="flex items-center gap-2 text-indigo-600 text-sm sm:text-base lg:text-lg">
                  <ClipboardEdit className="h-4 w-4 sm:h-5 sm:w-5" />
                  <span>Part B - Additional Doctor &amp; Hospital Details</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 sm:p-6 space-y-6">
                <div className="bg-indigo-50/50 p-4 rounded-lg border border-indigo-100 space-y-4">
                  <h4 className="font-medium text-indigo-700 text-sm sm:text-base">Doctor Details</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label>Doctor Name</Label>
                      <Input value={form.doctor2_name} onChange={(e) => updateField("doctor2_name", e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label>Mobile Number</Label>
                      <Input
                        value={form.doctor2_mobile}
                        onChange={(e) => updateField("doctor2_mobile", e.target.value.replace(/\D/g, "").slice(0, 10))}
                        maxLength={10}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Landline Number</Label>
                      <Input value={form.doctor2_landline} onChange={(e) => updateField("doctor2_landline", e.target.value)} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Address</Label>
                    <AddressInput address={form.doctor2_address} onChange={(addr) => updateField("doctor2_address", addr)} prefix="doctor2" required={false} />
                  </div>
                </div>

                <div className="bg-indigo-50/50 p-4 rounded-lg border border-indigo-100 space-y-4">
                  <h4 className="font-medium text-indigo-700 text-sm sm:text-base">Hospital Details</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Hospital Name</Label>
                      <Input value={form.hospital2_name} onChange={(e) => updateField("hospital2_name", e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label>Hospital Contact</Label>
                      <Input
                        value={form.hospital2_contact}
                        onChange={(e) => updateField("hospital2_contact", e.target.value.replace(/\D/g, "").slice(0, 10))}
                        maxLength={10}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Hospital Address</Label>
                    <AddressInput address={form.hospital2_address} onChange={(addr) => updateField("hospital2_address", addr)} prefix="hospital2" required={false} />
                  </div>
                </div>

                <div className="bg-indigo-50/50 p-4 rounded-lg border border-indigo-100 space-y-4">
                  <h4 className="font-medium text-indigo-700 text-sm sm:text-base">Pickup Details</h4>
                  <div className="space-y-2">
                    <Label>Pickup and Drop Same Location</Label>
                    <Select value={form.is_pickup_drop_same} onValueChange={(v) => updateField("is_pickup_drop_same", v)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="yes">Yes</SelectItem>
                        <SelectItem value="no">No</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {form.is_pickup_drop_same === "no" && (
                    <div className="space-y-2">
                      <Label>Pickup Address</Label>
                      <AddressInput address={form.pickup_address} onChange={(addr) => updateField("pickup_address", addr)} prefix="pickup" required={false} />
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </SideTabsLayout>

        <div className="sticky bottom-0 z-30 -mx-3 sm:-mx-4 lg:-mx-6 -mb-3 sm:-mb-4 lg:-mb-6 mt-auto border-t bg-background/95 backdrop-blur px-3 sm:px-4 lg:px-6 py-3">
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" className="h-10" onClick={() => navigate("/transvidhan/procedure")}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving} className="h-10 sm:w-48">
              {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
              Update Procedure
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
