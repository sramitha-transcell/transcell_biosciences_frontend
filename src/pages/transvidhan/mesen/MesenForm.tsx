import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Save, Loader2, Upload, Thermometer, User, BadgeCheck, Building2, UserCheck, Activity, ClipboardEdit, Users } from "lucide-react";
import { SideTabsLayout } from "@/components/SideTabsLayout";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "@/redux/store";
import { createMesenCollection, updateMesenCollection } from "@/redux/Action/action";
import type { MesenCollection, CreateMesenPayload, MesenCellCondition } from "@/services/types/mesen";
import type { Address } from "@/services/types/transvidan";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AddressInput } from "@/components/AddressInput";
import { uploadFile } from "@/services/api/fileUpload";
import { toast } from "sonner";

const emptyAddress: Address = {
  street_no: "",
  block: "",
  area: "",
  city: "",
  state: "",
  pincode: "",
};

function isAddressFilled(a: Address): boolean {
  return !!(a.street_no?.trim() && a.block?.trim() && a.area?.trim() && a.city?.trim() && a.state?.trim() && a.pincode?.trim());
}

type FormState = {
  cell_condition: MesenCellCondition;
  patient_name: string;

  patient_middle_name: string;
  patient_last_name: string;
  patient_dob: string;
  patient_email: string;
  transplant_type: "" | "autologous" | "allogenic";

  // Attendant
  attendant_relationship: string;

  // Donor
  donor_name: string;
  donor_dob: string;
  donor_relationship: string;
  donor_gender: string;
  donor_email: string;
  donor_contact: string;
  donor_address: Address;

  // Medical Info
  patient_condition: string;

  // Part B
  part_b_doctor_name: string;
  part_b_doctor_mobile: string;
  part_b_landline: string;
  part_b_doctor_address: Address;
  part_b_hospital_name: string;
  part_b_hospital_contact: string;
  part_b_hospital_address: Address;
  is_pickup_drop_same: "" | "yes" | "no";
  pickup_address: Address;

  attender_name: string;
  age: string;
  gender: "" | "male" | "female" | "other";
  contact_number: string;
  address: Address;
  doctor_name: string;
  hospital_name: string;
  hospital_address: Address;
  hospital_contact_no: string;
  diagnosis: string;
  source_of_cells: string;
  type_of_cells: string;
  cost_per_one_million_cells: string;
  no_of_million_cells_required: string;
  total_cells: string;
  cost: string;
  mode_of_payment: "CASH" | "ONLINE" | "PAY_LATER" | "";
  mode_of_dispatch: string;
  date_of_dispatch: string;
  recipient_name: string;
  recipient_contact: string;
  recipient_address: Address;
  transactionId: string;
  transactionDate: string;
  transactionTime: string;
  receiptLink: string;
  cashRemarks: string;
};

const initialForm: FormState = {
  cell_condition: "2_8_celsius",
  patient_name: "",

  patient_middle_name: "",
  patient_last_name: "",
  patient_dob: "",
  patient_email: "",
  transplant_type: "",
  attendant_relationship: "",
  donor_name: "",
  donor_dob: "",
  donor_relationship: "",
  donor_gender: "",
  donor_email: "",
  donor_contact: "",
  donor_address: { ...emptyAddress },
  patient_condition: "",
  part_b_doctor_name: "",
  part_b_doctor_mobile: "",
  part_b_landline: "",
  part_b_doctor_address: { ...emptyAddress },
  part_b_hospital_name: "",
  part_b_hospital_contact: "",
  part_b_hospital_address: { ...emptyAddress },
  is_pickup_drop_same: "",
  pickup_address: { ...emptyAddress },

  attender_name: "",
  age: "",
  gender: "",
  contact_number: "",
  address: { ...emptyAddress },
  doctor_name: "",
  hospital_name: "",
  hospital_address: { ...emptyAddress },
  hospital_contact_no: "",
  diagnosis: "",
  source_of_cells: "",
  type_of_cells: "",
  cost_per_one_million_cells: "",
  no_of_million_cells_required: "",
  total_cells: "",
  cost: "",
  mode_of_payment: "",
  mode_of_dispatch: "",
  date_of_dispatch: "",
  recipient_name: "",
  recipient_contact: "",
  recipient_address: { ...emptyAddress },
  transactionId: "",
  transactionDate: "",
  transactionTime: "",
  receiptLink: "",
  cashRemarks: "",
};

function inferCellCondition(r: MesenCollection): MesenCellCondition {
  const c = r.cell_condition as MesenCellCondition | undefined;
  if (c === "minus_80_celsius" || c === "2_8_celsius") return c;
  const hasRecipient =
    !!(r.recipient_name?.trim() || r.recipient_contact?.trim()) ||
    !!(r.recipient_address && isAddressFilled(r.recipient_address));
  return hasRecipient ? "minus_80_celsius" : "2_8_celsius";
}

function fillFormFromRecord(r: MesenCollection | null): FormState {
  if (!r) {
    return {
      ...initialForm,
      address: { ...emptyAddress },
      hospital_address: { ...emptyAddress },
      recipient_address: { ...emptyAddress },
    };
  }

  const parseLegacyAgeSex = (value?: string | null): { age: string; gender: FormState["gender"] } => {
    const raw = (value || "").trim();
    if (!raw) return { age: "", gender: "" };
    const m = raw.match(/^(\d+)\s*\/\s*([A-Za-z]+)$/);
    if (!m) return { age: "", gender: "" };
    const ageStr = m[1] || "";
    const sexRaw = (m[2] || "").toLowerCase();
    const gender =
      sexRaw === "m" || sexRaw === "male"
        ? "male"
        : sexRaw === "f" || sexRaw === "female"
          ? "female"
          : sexRaw === "o" || sexRaw === "other"
            ? "other"
            : "";
    return { age: ageStr, gender };
  };

  const legacy = parseLegacyAgeSex((r as any).age_sex);

  const transplantType = (r as any).transplant_type || "";
  let costPerMillion = r.cost_per_one_million_cells != null ? String(r.cost_per_one_million_cells) : "";
  if (!costPerMillion) {
    if (transplantType === "autologous") costPerMillion = "1800";
    else if (transplantType === "allogenic") costPerMillion = "1600";
  }
  const noOfMillion = r.no_of_million_cells_required != null ? String(r.no_of_million_cells_required) : "";

  let totalCells = r.total_cells != null ? String(r.total_cells) : "";
  if (!totalCells && noOfMillion) {
    totalCells = String(Number(noOfMillion) * 1_000_000);
  }

  let totalCost = r.cost != null ? String(r.cost) : "";
  if (!totalCost && costPerMillion && noOfMillion) {
    totalCost = String(Number(costPerMillion) * Number(noOfMillion));
  }

  return {
    // ... previous fields
    cell_condition: inferCellCondition(r),
    patient_name: (r as any).first_name || r.patient_name || "",
    patient_middle_name: (r as any).middle_name || "",
    patient_last_name: (r as any).last_name || "",
    patient_dob: (r as any).date_of_birth || "",
    patient_email: (r as any).email || "",
    transplant_type: transplantType,
    attendant_relationship: r.attendant_details?.relationship_with_patient || "",
    donor_name: r.donor_details ? `${r.donor_details.first_name || ""} ${r.donor_details.last_name || ""}`.trim() : "",
    donor_dob: r.donor_details?.date_of_birth || "",
    donor_relationship: r.donor_details?.relationship_with_patient || "",
    donor_gender: r.donor_details?.gender || "",
    donor_email: r.donor_details?.email || "",
    donor_contact: r.donor_details?.contact_number || "",
    donor_address: r.donor_details?.address ? { ...emptyAddress, ...r.donor_details.address } : { ...emptyAddress },
    patient_condition: r.medical_information?.patient_condition || "",
    part_b_doctor_name: r.doctor2_details?.name || "",
    part_b_doctor_mobile: r.doctor2_details?.mobile_number || "",
    part_b_landline: r.doctor2_details?.landline_number || "",
    part_b_doctor_address: r.doctor2_details?.address ? { ...emptyAddress, ...r.doctor2_details.address } : { ...emptyAddress },
    part_b_hospital_name: r.hospital2_details?.name || "",
    part_b_hospital_contact: r.hospital2_details?.contact_number || "",
    part_b_hospital_address: r.hospital2_details?.address ? { ...emptyAddress, ...r.hospital2_details.address } : { ...emptyAddress },
    is_pickup_drop_same: r.is_pickup_drop_same === true ? "yes" : r.is_pickup_drop_same === false ? "no" : "",
    pickup_address: r.pickup_address ? { ...emptyAddress, ...r.pickup_address } : { ...emptyAddress },

    attender_name: r.attender_name ?? "",
    age: r.age != null ? String(r.age) : legacy.age,
    gender: ((r as any).gender as any) ?? legacy.gender,
    contact_number: r.contact_number || (r as any).mobile_number || "",
    address: r.address ? { ...emptyAddress, ...r.address } : { ...emptyAddress },
    doctor_name: r.doctor_name || (r as any).hospital_details?.doctor_name || "",
    hospital_name: r.hospital_name || (r as any).hospital_details?.name || "",
    hospital_address: r.hospital_address ? { ...emptyAddress, ...r.hospital_address } : ((r as any).hospital_details?.address ? { ...emptyAddress, ...(r as any).hospital_details.address } : { ...emptyAddress }),
    hospital_contact_no: r.hospital_contact_no || (r as any).hospital_details?.contact_number || "",
    diagnosis: r.diagnosis ?? "",
    source_of_cells: r.source_of_cells ?? "",
    type_of_cells: r.type_of_cells ?? "",
    cost_per_one_million_cells: costPerMillion,
    no_of_million_cells_required: noOfMillion,
    total_cells: totalCells,
    cost: totalCost,
    mode_of_payment: (r.mode_of_payment as "CASH" | "ONLINE" | "PAY_LATER") ?? "",
    mode_of_dispatch: r.mode_of_dispatch ?? "",
    date_of_dispatch: r.date_of_dispatch ?? "",
    recipient_name: r.recipient_name ?? "",
    recipient_contact: (r.recipient_contact ?? "").replace(/\D/g, "").slice(0, 10),
    recipient_address: r.recipient_address ? { ...emptyAddress, ...r.recipient_address } : { ...emptyAddress },
    transactionId: r.payment_transaction_id ?? "",
    transactionDate: r.payment_transaction_datetime ? new Date(r.payment_transaction_datetime).toISOString().slice(0, 10) : "",
    transactionTime: r.payment_transaction_datetime ? new Date(r.payment_transaction_datetime).toISOString().slice(11, 16) : "",
    receiptLink: r.payment_receipt_link ?? "",
    cashRemarks: (r as any).cash_remarks ?? "",
  };
}

interface MesenFormProps {
  id?: string | null;
  initialData?: MesenCollection | null;
  isEdit?: boolean;
}

export default function MesenForm({ id, initialData, isEdit }: MesenFormProps) {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const [form, setForm] = useState<FormState>(() => fillFormFromRecord(initialData ?? null));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptName, setReceiptName] = useState("");
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("cell-condition");

  const isPaymentLocked = isEdit && initialData?.mode_of_payment && initialData.mode_of_payment !== "PAY_LATER";

  useEffect(() => {
    setForm(fillFormFromRecord(initialData ?? null));
  }, [initialData]);

  const update = (key: keyof FormState, value: any) => {
    setForm((prev) => {
      const updated = { ...prev, [key]: value };

      // Auto-calculate cost based on transplant type
      if (key === "transplant_type") {
        if (value === "autologous") {
          updated.cost_per_one_million_cells = "1800";
        } else if (value === "allogenic") {
          updated.cost_per_one_million_cells = "1600";
        } else {
          updated.cost_per_one_million_cells = "";
        }
      }

      // Auto-fill cost and total cells based on inputs
      if (key === "cost_per_one_million_cells" || key === "no_of_million_cells_required" || key === "transplant_type") {
        const costPerMillion = Number(updated.cost_per_one_million_cells) || 0;
        const noOfMillion = Number(updated.no_of_million_cells_required) || 0;
        if (costPerMillion && noOfMillion) {
          updated.cost = String(costPerMillion * noOfMillion);
        } else {
          updated.cost = "";
        }
        if (noOfMillion) {
          updated.total_cells = String(noOfMillion * 1_000_000);
        } else {
          updated.total_cells = "";
        }
      }

      return updated;
    });
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const handleContactNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 10);
    update("contact_number", value);
  };

  const handleHospitalContactChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 10);
    update("hospital_contact_no", value);
  };

  const handleRecipientContactChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 10);
    update("recipient_contact", value);
  };

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    const isCold = form.cell_condition === "minus_80_celsius";

    if (!form.patient_name?.trim()) e.patient_name = "Patient name is required";
    if (!form.patient_last_name?.trim()) e.patient_last_name = "Last name is required";

    if (!form.age?.trim()) {
      e.age = "Age is required";
    } else {
      const ageNum = Number(form.age);
      if (!Number.isFinite(ageNum) || ageNum <= 0) {
        e.age = "Age must be greater than 0";
      }
    }

    if (!form.gender) {
      e.gender = "Gender is required";
    } else if (!["male", "female", "other"].includes(form.gender)) {
      e.gender = "Select a valid gender";
    }

    if (!form.contact_number?.trim()) {
      e.contact_number = "Contact number is required";
    } else if (!/^\d{10}$/.test(form.contact_number)) {
      e.contact_number = "Contact number must be 10 digits";
    }

    if (!form.transplant_type) {
      e.transplant_type = "Transplant type is required";
    }

    if (form.attender_name && form.attender_name.length > 100) {
      e.attender_name = "Attender name cannot exceed 100 characters";
    }

    if (form.hospital_contact_no?.trim() && !/^\d{10}$/.test(form.hospital_contact_no)) {
      e.hospital_contact_no = "Hospital contact no must be 10 digits";
    }

    if (isCold) {
      if (!form.recipient_name?.trim()) e.recipient_name = "Recipient name is required";
      else if (form.recipient_name.length > 100) e.recipient_name = "Recipient name cannot exceed 100 characters";
      if (!form.recipient_contact?.trim()) e.recipient_contact = "Recipient contact is required";
      else if (!/^\d{10}$/.test(form.recipient_contact)) e.recipient_contact = "Contact must be 10 digits";
      if (!isAddressFilled(form.recipient_address))
        e.recipient_address = "Complete recipient address is required (all fields)";
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  }

  const costPerMillion = form.cost_per_one_million_cells ? Number(form.cost_per_one_million_cells) : 0;
  const noOfMillion = form.no_of_million_cells_required ? Number(form.no_of_million_cells_required) : 0;
  const calculatedCost = costPerMillion && noOfMillion ? costPerMillion * noOfMillion : null;
  const calculatedTotalCells = noOfMillion ? noOfMillion * 1_000_000 : null;

  const buildPayload = (): CreateMesenPayload => {
    const costNum = form.cost ? Number(form.cost) : (calculatedCost ?? 0);
    const common: CreateMesenPayload = {
      cell_condition: form.cell_condition,
      source_of_cells: form.source_of_cells || undefined,
      type_of_cells: form.type_of_cells || undefined,
      cost_per_one_million_cells: costPerMillion || undefined,
      no_of_million_cells_required: noOfMillion || undefined,
      total_cells: form.total_cells ? Number(form.total_cells) : (calculatedTotalCells ?? undefined),
      cost: costNum || undefined,
      payment_status: form.mode_of_payment === "PAY_LATER" ? "PAY_LATER" : "PAID",
      mode_of_payment: form.mode_of_payment || undefined,
      mode_of_dispatch: form.mode_of_dispatch.trim() || undefined,
      date_of_dispatch: form.date_of_dispatch || undefined,

      // Backend fields for Unified Patient Demographics
      first_name: form.patient_name || undefined,
      middle_name: form.patient_middle_name || undefined,
      last_name: form.patient_last_name || undefined,
      date_of_birth: form.patient_dob || undefined,
      age: form.age?.trim() ? Number(form.age) : undefined,
      gender: form.gender || undefined,
      mobile_number: form.contact_number || undefined,
      email: form.patient_email || undefined,
      address: form.address,

      // Retain legacy fields for frontend logic if any
      patient_name: form.patient_name || undefined,
      contact_number: form.contact_number || undefined,
      doctor_name: form.doctor_name || undefined,
      hospital_name: form.hospital_name || undefined,
      hospital_address: form.hospital_address,
      hospital_contact_no: form.hospital_contact_no || undefined,

      // Transplant & Donor Details
      transplant_type: form.transplant_type || undefined,
      donor_details: form.transplant_type === "allogenic" ? {
        first_name: form.donor_name ? form.donor_name.split(' ')[0] : undefined,
        last_name: form.donor_name && form.donor_name.includes(' ') ? form.donor_name.substring(form.donor_name.indexOf(' ') + 1) : undefined,
        date_of_birth: form.donor_dob || undefined,
        relationship_with_patient: form.donor_relationship || undefined,
        gender: form.donor_gender || undefined,
        email: form.donor_email || undefined,
        contact_number: form.donor_contact || undefined,
        address: form.donor_address,
      } : undefined,

      // Hospital Details
      hospital_details: {
        name: form.hospital_name || undefined,
        doctor_name: form.doctor_name || undefined,
        contact_number: form.hospital_contact_no || undefined,
        address: form.hospital_address,
      },

      // Attendant Details
      attendant_details: {
        name: form.attender_name?.trim() || undefined,
        relationship_with_patient: form.attendant_relationship || undefined,
      },
      attender_name: form.attender_name?.trim() || undefined, // legacy

      // Medical Information
      medical_information: {
        patient_condition: form.patient_condition || undefined,
      },
      diagnosis: form.diagnosis || undefined,

      // Part B - Additional Details
      doctor2_details: {
        name: form.part_b_doctor_name || undefined,
        mobile_number: form.part_b_doctor_mobile || undefined,
        landline_number: form.part_b_landline || undefined,
        address: form.part_b_doctor_address,
      },
      hospital2_details: {
        name: form.part_b_hospital_name || undefined,
        contact_number: form.part_b_hospital_contact || undefined,
        address: form.part_b_hospital_address,
      },
      is_pickup_drop_same: form.is_pickup_drop_same === "yes",
      pickup_address: form.is_pickup_drop_same === "no" ? form.pickup_address : undefined,
    };

    if (form.mode_of_payment === "CASH" && form.cashRemarks.trim()) {
      (common as any).cash_remarks = form.cashRemarks.trim();
    }

    if (form.mode_of_payment === "ONLINE") {
      const txDatetime =
        form.transactionDate && form.transactionTime
          ? `${form.transactionDate}T${form.transactionTime}:00.000Z`
          : undefined;
      common.payment_transaction_id = form.transactionId.trim() || undefined;
      common.payment_transaction_datetime = txDatetime;
      common.payment_receipt_link = form.receiptLink || undefined;
    }

    if (form.cell_condition === "2_8_celsius") {
      return common;
    }

    return {
      ...common,
      recipient_name: form.recipient_name.trim(),
      recipient_contact: form.recipient_contact,
      recipient_address: form.recipient_address,
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      toast.error("Please fill all required fields");
      return;
    }
    setSaving(true);
    try {
      let receiptLink = form.receiptLink;
      if (form.mode_of_payment === "ONLINE" && receiptFile) {
        receiptLink = await uploadFile(receiptFile, "transvidan");
        update("receiptLink", receiptLink);
      }
      const payload = buildPayload();
      if (form.mode_of_payment === "ONLINE" && receiptLink) {
        (payload as any).payment_receipt_link = receiptLink;
      }
      if (isEdit && id) {
        await dispatch(updateMesenCollection(id, payload));
        toast.success("Record updated");
        navigate(`/transvidhan/mesen/view/${id}`);
      } else {
        const res = await dispatch(createMesenCollection(payload)) as any;
        const newId = res?.data?.id ?? res?.data?._id;
        toast.success("Record created");
        if (newId) navigate(`/transvidhan/mesen/view/${newId}`);
        else navigate("/transvidhan/mesen");
      }
    } catch (err: any) {
      toast.error(err?.message ?? "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const sectionTabs = [
    { id: "cell-condition", label: "Cell Condition", icon: Thermometer },
    { id: "patient", label: "Patient Details", icon: User },
    ...(form.transplant_type === "allogenic" ? [{ id: "donor", label: "Donor Details", icon: BadgeCheck }] : []),
    { id: "hospital", label: "Hospital & Doctor", icon: Building2 },
    { id: "attendant", label: "Attendant Details", icon: UserCheck },
    { id: "medical", label: "Medical Information", icon: Activity },
    { id: "part-b", label: "Part B - Additional", icon: ClipboardEdit },
    ...(form.cell_condition === "minus_80_celsius" ? [{ id: "recipient", label: "Recipient Details", icon: Users }] : []),
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col p-3 sm:p-4 lg:p-6 space-y-4 animate-fade-in">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate("/transvidhan/mesen")} className="h-8 w-8 sm:h-10 sm:w-10">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-lg sm:text-2xl font-bold">{isEdit ? "Edit Mesen Record" : "Create Mesen Record"}</h1>
      </div>

      <form onSubmit={handleSubmit} className="flex-1 flex flex-col justify-between gap-4">
        <SideTabsLayout tabs={sectionTabs} activeTab={activeTab} onTabChange={setActiveTab}>
          <div className={activeTab === "cell-condition" ? "" : "hidden"}>
            <Card className="border-0 shadow-sm">
          <CardHeader className="bg-cyan-500/5 border-b p-3 sm:p-4 lg:p-6">
            <CardTitle className="flex items-center gap-2 sm:gap-3 text-cyan-700 text-sm sm:text-base lg:text-lg">
              <div className="p-1 sm:p-1.5 bg-cyan-100 rounded-lg">
                <Thermometer className="h-4 w-4 sm:h-5 sm:w-5 text-cyan-600" />
              </div>
              <span>Cell condition</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4 space-y-3">
            <Label>
              Storage / transport chain <span className="text-destructive">*</span>
            </Label>
            <RadioGroup
              value={form.cell_condition}
              onValueChange={(v) => {
                update("cell_condition", v as MesenCellCondition);
                if (errors.cell_condition) setErrors((prev) => ({ ...prev, cell_condition: "" }));
              }}
              className="flex flex-col sm:flex-row gap-4 sm:gap-8"
              disabled={isEdit}
            >
              <label className="flex items-center gap-2 cursor-pointer">
                <RadioGroupItem value="2_8_celsius" id="cc-28" />
                <Label htmlFor="cc-28" className="font-normal cursor-pointer">
                  2–8 °C
                </Label>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <RadioGroupItem value="minus_80_celsius" id="cc-80" />
                <Label htmlFor="cc-80" className="font-normal cursor-pointer">
                  −80 °C
                </Label>
              </label>
            </RadioGroup>
            {errors.cell_condition && <p className="text-xs text-destructive">{errors.cell_condition}</p>}
            <p className="text-xs text-muted-foreground">
              2–8 °C: collect patient and hospital details. −80 °C: additionally collect recipient details; cells, billing, and
              dispatch stay the same below.
            </p>
          </CardContent>
        </Card>
          </div>

        <div className="space-y-4 sm:space-y-6">
          {/* Patient Details */}
          <div className={activeTab === "patient" ? "" : "hidden"}>
          <Card className="border-0 shadow-sm">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-50 border-b p-3 sm:p-4 lg:p-6">
              <CardTitle className="flex items-center gap-2 sm:gap-3 text-blue-700 text-sm sm:text-base lg:text-lg">
                <div className="p-1 sm:p-1.5 bg-blue-100 rounded-lg">
                  <User className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600" />
                </div>
                <span>Patient Details</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 sm:space-y-6 p-4 sm:p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                <div className="space-y-2">
                  <Label>First Name <span className="text-destructive">*</span></Label>
                  <Input
                    value={form.patient_name}
                    onChange={(e) => update("patient_name", e.target.value)}
                    placeholder="Enter first name"
                    maxLength={100}
                  />
                  {errors.patient_name && <p className="text-sm text-destructive mt-1">{errors.patient_name}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Middle Name</Label>
                  <Input
                    value={form.patient_middle_name}
                    onChange={(e) => update("patient_middle_name", e.target.value)}
                    placeholder="Enter middle name"
                    maxLength={100}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Last Name <span className="text-destructive">*</span></Label>
                  <Input
                    value={form.patient_last_name}
                    onChange={(e) => update("patient_last_name", e.target.value)}
                    placeholder="Enter last name"
                    maxLength={100}
                  />
                  {errors.patient_last_name && <p className="text-sm text-destructive mt-1">{errors.patient_last_name}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="space-y-2">
                  <Label>Date of Birth</Label>
                  <Input
                    type="date"
                    value={form.patient_dob}
                    onChange={(e) => update("patient_dob", e.target.value)}
                    className="h-9 sm:h-10 text-sm"
                    max={new Date().toISOString().split('T')[0]}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Age in Years <span className="text-destructive">*</span></Label>
                  <Input
                    inputMode="numeric"
                    placeholder="Enter age in years"
                    value={form.age}
                    onChange={(e) => update("age", e.target.value.replace(/\D/g, "").slice(0, 3))}
                    maxLength={3}
                  />
                  {errors.age && <p className="text-xs sm:text-sm text-destructive mt-1">{errors.age}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="space-y-2">
                  <Label>Contact Number <span className="text-destructive">*</span></Label>
                  <div className="flex items-center">
                    <span className="inline-flex items-center px-2 sm:px-3 rounded-l-md border border-r-0 border-input bg-muted text-muted-foreground text-xs sm:text-sm h-9 sm:h-10">
                      +91
                    </span>
                    <Input
                      type="tel"
                      placeholder="9876543210"
                      value={form.contact_number}
                      onChange={handleContactNumberChange}
                      maxLength={10}
                      className="rounded-l-none"
                    />
                  </div>
                  {errors.contact_number && <p className="text-sm text-destructive mt-1">{errors.contact_number}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Email ID</Label>
                  <Input
                    type="email"
                    placeholder="patient@example.com"
                    value={form.patient_email}
                    onChange={(e) => update("patient_email", e.target.value)}
                    maxLength={100}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Gender <span className="text-destructive">*</span></Label>
                <Select value={form.gender} onValueChange={(value) => update("gender", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
                {errors.gender && <p className="text-sm text-destructive mt-1">{errors.gender}</p>}
              </div>

              <div className="space-y-2">
                <Label>Transplant type <span className="text-destructive">*</span></Label>
                <RadioGroup
                  value={form.transplant_type}
                  onValueChange={(value) => update("transplant_type", value)}
                  className="flex flex-col sm:flex-row gap-3 sm:gap-8"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="autologous" id="transplant-autologous" />
                    <Label htmlFor="transplant-autologous" className="font-normal cursor-pointer">
                      Autologous
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="allogenic" id="transplant-allogenic" />
                    <Label htmlFor="transplant-allogenic" className="font-normal cursor-pointer">
                      Allogenic
                    </Label>
                  </div>
                </RadioGroup>
                {errors.transplant_type && <p className="text-sm text-destructive mt-1">{errors.transplant_type}</p>}
              </div>

              <div className="space-y-2">
                <Label>Address</Label>
                <AddressInput
                  address={form.address}
                  onChange={(addr) => update("address", addr)}
                  prefix="patient"
                  required={false}
                />
                {errors.address && <p className="text-sm text-destructive mt-1">{errors.address}</p>}
              </div>
            </CardContent>
          </Card>
          </div>

          {/* Donor Details — shown only for Allogenic transplant */}
          {form.transplant_type === "allogenic" && (
            <div className={activeTab === "donor" ? "" : "hidden"}>
            <Card className="border-0 shadow-sm">
              <CardHeader className="bg-emerald-500/5 border-b p-3 sm:p-4 lg:p-6">
                <CardTitle className="flex items-center gap-2 sm:gap-3 text-emerald-600 text-sm sm:text-base lg:text-lg">
                  <div className="p-1 sm:p-1.5 bg-emerald-100 rounded-lg">
                    <BadgeCheck className="h-4 w-4 sm:h-5 sm:w-5 text-emerald-600" />
                  </div>
                  <span>Donor Details</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 sm:space-y-6 p-4 sm:p-6">
                <div className="space-y-2">
                  <Label>Donor Name</Label>
                  <Input
                    placeholder="Enter donor's full name"
                    value={form.donor_name}
                    onChange={(e) => update("donor_name", e.target.value)}
                    maxLength={100}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div className="space-y-2">
                    <Label>Date of Birth</Label>
                    <Input
                      type="date"
                      value={form.donor_dob}
                      onChange={(e) => update("donor_dob", e.target.value)}
                      className="h-9 sm:h-10 text-sm"
                      max={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Relationship with Patient</Label>
                    <Input
                      placeholder="e.g., Sibling, Parent, Unrelated"
                      value={form.donor_relationship}
                      onChange={(e) => update("donor_relationship", e.target.value)}
                      maxLength={100}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Gender</Label>
                  <Select value={form.donor_gender} onValueChange={(value) => update("donor_gender", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div className="space-y-2">
                    <Label>Email ID</Label>
                    <Input
                      type="email"
                      placeholder="donor@example.com"
                      value={form.donor_email}
                      onChange={(e) => update("donor_email", e.target.value)}
                      maxLength={100}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Contact Number</Label>
                    <div className="flex items-center">
                      <span className="inline-flex items-center px-2 sm:px-3 rounded-l-md border border-r-0 border-input bg-muted text-muted-foreground text-xs sm:text-sm h-9 sm:h-10">
                        +91
                      </span>
                      <Input
                        type="tel"
                        placeholder="9876543210"
                        value={form.donor_contact}
                        onChange={(e) => update("donor_contact", e.target.value.replace(/\D/g, "").slice(0, 10))}
                        maxLength={10}
                        className="rounded-l-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Address</Label>
                  <AddressInput
                    address={form.donor_address}
                    onChange={(addr) => update("donor_address", addr)}
                    prefix="donor"
                    required={false}
                  />
                </div>
              </CardContent>
            </Card>
            </div>
          )}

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
            <CardContent className="space-y-4 sm:space-y-6 p-4 sm:p-6">
              <div className="space-y-2">
                <Label>Doctor's Name</Label>
                <Input
                  placeholder="Enter doctor's full name"
                  value={form.doctor_name}
                  onChange={(e) => update("doctor_name", e.target.value)}
                  maxLength={100}
                />
                {errors.doctor_name && <p className="text-sm text-destructive mt-1">{errors.doctor_name}</p>}
              </div>

              <div className="space-y-2">
                <Label>Hospital Name</Label>
                <Input
                  placeholder="Enter hospital name"
                  value={form.hospital_name}
                  onChange={(e) => update("hospital_name", e.target.value)}
                  maxLength={100}
                />
                {errors.hospital_name && <p className="text-sm text-destructive mt-1">{errors.hospital_name}</p>}
              </div>

              <div className="space-y-2">
                <Label>Doctor Contact Number</Label>
                <div className="flex items-center">
                  <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-input bg-muted text-muted-foreground text-sm h-10">
                    +91
                  </span>
                  <Input
                    type="tel"
                    placeholder="1112345678"
                    value={form.hospital_contact_no}
                    onChange={handleHospitalContactChange}
                    maxLength={10}
                    className="rounded-l-none"
                  />
                </div>
                {errors.hospital_contact_no && <p className="text-sm text-destructive mt-1">{errors.hospital_contact_no}</p>}
              </div>

              <div className="space-y-2">
                <Label>Hospital Address</Label>
                <AddressInput
                  address={form.hospital_address}
                  onChange={(addr) => update("hospital_address", addr)}
                  prefix="hospital"
                  required={false}
                />
                {errors.hospital_address && <p className="text-sm text-destructive mt-1">{errors.hospital_address}</p>}
              </div>
            </CardContent>
          </Card>
          </div>

          {/* Patient Attendant Details */}
          <div className={activeTab === "attendant" ? "" : "hidden"}>
          <Card className="border-0 shadow-sm">
            <CardHeader className="bg-fuchsia-500/5 border-b p-3 sm:p-4 lg:p-6">
              <CardTitle className="flex items-center gap-2 sm:gap-3 text-fuchsia-700 text-sm sm:text-base lg:text-lg">
                <div className="p-1 sm:p-1.5 bg-fuchsia-100 rounded-lg">
                  <UserCheck className="h-4 w-4 sm:h-5 sm:w-5 text-fuchsia-600" />
                </div>
                <span>Patient Attendant Details</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 sm:space-y-6 p-4 sm:p-6">
              <div className="space-y-2">
                <Label>Attendant Name</Label>
                <Input
                  placeholder="Enter attendant's full name"
                  value={form.attender_name}
                  onChange={(e) => update("attender_name", e.target.value)}
                  maxLength={100}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="space-y-2">
                  <Label>Relationship with Patient</Label>
                  <Input
                    placeholder="e.g., Family Member, Friend"
                    value={form.attendant_relationship}
                    onChange={(e) => update("attendant_relationship", e.target.value)}
                    maxLength={100}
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
            <CardContent className="space-y-4 sm:space-y-6 p-4 sm:p-6">
              <div className="space-y-2">
                <Label>Condition of the Patient</Label>
                <Textarea
                  placeholder="Describe patient's current medical condition, diagnosis, and relevant medical history"
                  rows={4}
                  value={form.patient_condition}
                  onChange={(e) => update("patient_condition", e.target.value)}
                  maxLength={500}
                />
              </div>

              <div className="space-y-2">
                <Label>Diagnosis</Label>
                <Textarea
                  value={form.diagnosis}
                  onChange={(e) => update("diagnosis", e.target.value)}
                  rows={4}
                  placeholder="Diagnosis details"
                  maxLength={500}
                />
                {errors.diagnosis && <p className="text-sm text-destructive mt-1">{errors.diagnosis}</p>}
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
            <CardContent className="space-y-4 sm:space-y-6 p-4 sm:p-6">
              <div className="space-y-2">
                <Label>Doctor Name</Label>
                <Input
                  placeholder="Enter doctor's full name"
                  value={form.part_b_doctor_name}
                  onChange={(e) => update("part_b_doctor_name", e.target.value)}
                  maxLength={100}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="space-y-2">
                  <Label>Doctor Mobile</Label>
                  <div className="flex items-center">
                    <span className="inline-flex items-center px-2 sm:px-3 rounded-l-md border border-r-0 border-input bg-muted text-muted-foreground text-xs sm:text-sm h-9 sm:h-10">
                      +91
                    </span>
                    <Input
                      type="tel"
                      value={form.part_b_doctor_mobile}
                      onChange={(e) => update("part_b_doctor_mobile", e.target.value.replace(/\D/g, "").slice(0, 10))}
                      maxLength={10}
                      className="rounded-l-none"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Doctor Landline</Label>
                  <Input
                    type="tel"
                    value={form.part_b_landline}
                    onChange={(e) => update("part_b_landline", e.target.value.replace(/\D/g, "").slice(0, 15))}
                    maxLength={15}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Doctor Address</Label>
                <AddressInput
                  address={form.part_b_doctor_address}
                  onChange={(addr) => update("part_b_doctor_address", addr)}
                  prefix="doc2"
                  required={false}
                />
              </div>

              <div className="space-y-2 mt-6 border-t pt-6">
                <Label>Hospital Name</Label>
                <Input
                  placeholder="Enter hospital name"
                  value={form.part_b_hospital_name}
                  onChange={(e) => update("part_b_hospital_name", e.target.value)}
                  maxLength={100}
                />
              </div>

              <div className="space-y-2">
                <Label>Hospital Contact</Label>
                <div className="flex items-center">
                  <span className="inline-flex items-center px-2 sm:px-3 rounded-l-md border border-r-0 border-input bg-muted text-muted-foreground text-xs sm:text-sm h-9 sm:h-10">
                    +91
                  </span>
                  <Input
                    type="tel"
                    value={form.part_b_hospital_contact}
                    onChange={(e) => update("part_b_hospital_contact", e.target.value.replace(/\D/g, "").slice(0, 10))}
                    maxLength={10}
                    className="rounded-l-none"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Hospital Address</Label>
                <AddressInput
                  address={form.part_b_hospital_address}
                  onChange={(addr) => update("part_b_hospital_address", addr)}
                  prefix="hosp2"
                  required={false}
                />
              </div>

              <div className="space-y-2 mt-6 border-t pt-6">
                <Label>Pickup and Drop same location</Label>
                <RadioGroup
                  value={form.is_pickup_drop_same}
                  onValueChange={(value) => update("is_pickup_drop_same", value)}
                  className="flex gap-4"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="yes" id="pickup-yes" />
                    <Label htmlFor="pickup-yes">Yes</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="no" id="pickup-no" />
                    <Label htmlFor="pickup-no">No</Label>
                  </div>
                </RadioGroup>
              </div>

              {form.is_pickup_drop_same === "no" && (
                <div className="space-y-2">
                  <Label>Pickup Address</Label>
                  <AddressInput
                    address={form.pickup_address}
                    onChange={(addr) => update("pickup_address", addr)}
                    prefix="pickup"
                    required={false}
                  />
                </div>
              )}
            </CardContent>
          </Card>
          </div>
        </div>
        {/* Render minus 80 elements below */}

        {form.cell_condition === "minus_80_celsius" && (
          <div className={activeTab === "recipient" ? "" : "hidden"}>
          <Card className="border-0 shadow-sm">
            <CardHeader className="bg-violet-500/5 border-b p-3 sm:p-4 lg:p-6">
              <CardTitle className="flex items-center gap-2 sm:gap-3 text-violet-700 text-sm sm:text-base lg:text-lg">
                <div className="p-1 sm:p-1.5 bg-violet-100 rounded-lg">
                  <Users className="h-4 w-4 sm:h-5 sm:w-5 text-violet-600" />
                </div>
                <span>Recipient details</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Recipient name <span className="text-destructive">*</span></Label>
                  <Input
                    value={form.recipient_name}
                    onChange={(e) => update("recipient_name", e.target.value)}
                    placeholder="Full name"
                    maxLength={100}
                    className={errors.recipient_name ? "border-destructive" : ""}
                  />
                  {errors.recipient_name && <p className="text-xs text-destructive">{errors.recipient_name}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Recipient contact <span className="text-destructive">*</span></Label>
                  <div className="flex items-center">
                    <span className="inline-flex items-center px-2 sm:px-3 rounded-l-md border border-r-0 border-input bg-muted text-muted-foreground text-xs sm:text-sm h-9 sm:h-10">
                      +91
                    </span>
                    <Input
                      value={form.recipient_contact}
                      onChange={handleRecipientContactChange}
                      placeholder="10-digit mobile"
                      maxLength={10}
                      className={`rounded-l-none h-9 sm:h-10 ${errors.recipient_contact ? "border-destructive" : ""}`}
                    />
                  </div>
                  {errors.recipient_contact && <p className="text-xs text-destructive">{errors.recipient_contact}</p>}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Recipient address <span className="text-destructive">*</span></Label>
                <AddressInput
                  address={form.recipient_address}
                  onChange={(a) => update("recipient_address", a as Address)}
                  prefix="recipient"
                  errors={errors}
                />
                {errors.recipient_address && <p className="text-xs text-destructive">{errors.recipient_address}</p>}
              </div>
            </CardContent>
          </Card>
          </div>
        )}
        </SideTabsLayout>

        <div className="sticky bottom-0 z-30 -mx-3 sm:-mx-4 lg:-mx-6 -mb-3 sm:-mb-4 lg:-mb-6 mt-auto border-t bg-background/95 backdrop-blur px-3 sm:px-4 lg:px-6 py-3">
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" className="h-10" onClick={() => navigate("/transvidhan/mesen")}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving} className="h-10 sm:w-48">
              {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
              Save
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
