import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/redux/store";
import { updateTransvidanCase } from "@/redux/Action/action";
import type { UpdateTransvidanPayload, Address } from "@/services/types";
import { uploadFile } from "@/services/api/fileUpload";
import {
  ArrowLeft,
  Save,
  Upload,
  User,
  Users,
  Building2,
  FileText,
  Activity,
  BadgeCheck,
  ClipboardEdit,
  Truck,
} from "lucide-react";
import { SideTabsLayout } from "@/components/SideTabsLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { AddressInput } from "@/components/AddressInput";
import { addressToFormFields, formFieldsToAddress, parseStringAddress } from "@/lib/addressUtils";
import { toast } from "sonner";

// Define a type for the errors
type FormErrors = {
  [key: string]: string | undefined;
};

interface PatientEditFormProps {
  caseData?: any;
  onSave?: (formData: any) => void;
  loading?: boolean;
}

export default function PatientEditForm({ 
  caseData: externalCaseData, 
  onSave: externalOnSave,
  loading: externalLoading 
}: PatientEditFormProps = {}) {
  const dispatch = useDispatch<AppDispatch>();
  const { selected: existingCase, detailsLoading } = useSelector(
    (state: RootState) => state.transvidan
  );
  
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [activeTab, setActiveTab] = useState("patient");
  const [medicalRecordsFiles, setMedicalRecordsFiles] = useState<File[]>([]);
  const [medicalRecordsPreviews, setMedicalRecordsPreviews] = useState<string[]>([]);

  // Populate form data when in edit mode
  useEffect(() => {
    if (externalCaseData) {
      setFormData({
        patientFirstName: externalCaseData.first_name || "",
        patientMiddleName: externalCaseData.middle_name || "",
        patientLastName: externalCaseData.last_name || "",
        patientDOB: externalCaseData.date_of_birth || "",
        patientAge: externalCaseData.age?.toString() || "",
        patientContact: externalCaseData.mobile_number || "",
        patientEmail: externalCaseData.email || "",
        patientGender: externalCaseData.gender || "",
        patientAddress: typeof externalCaseData.address === "object"
          ? externalCaseData.address
          : parseStringAddress(externalCaseData.address || ""),
        nomineeName: externalCaseData.nominee_details ? 
          `${externalCaseData.nominee_details.first_name} ${externalCaseData.nominee_details.last_name}`.trim() : "",
        nomineeDOB: externalCaseData.nominee_details?.date_of_birth || "",
        nomineeRelationship: externalCaseData.nominee_details?.relationship_with_patient || "",
        nomineeGender: externalCaseData.nominee_details?.gender || "",
        nomineeEmail: externalCaseData.nominee_details?.email || "",
        nomineeContact: externalCaseData.nominee_details?.contact_number || "",
        nomineeAddress: typeof externalCaseData.nominee_details?.address === "object"
          ? externalCaseData.nominee_details.address
          : parseStringAddress(externalCaseData.nominee_details?.address || ""),
        doctorName: externalCaseData.hospital_details?.doctor_name || "",
        hospitalName: externalCaseData.hospital_details?.name || "",
        hospitalContact: externalCaseData.hospital_details?.contact_number || "",
        hospitalAddress: typeof externalCaseData.hospital_details?.address === "object"
          ? externalCaseData.hospital_details.address
          : parseStringAddress(externalCaseData.hospital_details?.address || ""),
        patientCondition: externalCaseData.medical_information?.patient_condition || "",
        donorName: externalCaseData.donor_details ? 
          `${externalCaseData.donor_details.first_name || ""} ${externalCaseData.donor_details.last_name || ""}`.trim() : "",
        donorDOB: externalCaseData.donor_details?.date_of_birth || "",
        donorRelationship: externalCaseData.donor_details?.relationship_with_patient || "",
        donorGender: externalCaseData.donor_details?.gender || "",
        donorEmail: externalCaseData.donor_details?.email || "",
        donorContact: externalCaseData.donor_details?.contact_number || "",
        donorAddress: typeof externalCaseData.donor_details?.address === "object"
          ? externalCaseData.donor_details.address
          : parseStringAddress(externalCaseData.donor_details?.address || ""),
        partBDoctorName: externalCaseData.doctor2_details?.name || "",
        partBDoctorMobile: externalCaseData.doctor2_details?.mobile_number || "",
        partBLandline: externalCaseData.doctor2_details?.landline_number || "",
        partBDoctorAddress: typeof externalCaseData.doctor2_details?.address === "object"
          ? externalCaseData.doctor2_details.address
          : parseStringAddress(externalCaseData.doctor2_details?.address || ""),
        partBHospitalName: externalCaseData.hospital2_details?.name || "",
        partBHospitalContact: externalCaseData.hospital2_details?.contact_number || "",
        partBHospitalAddress: typeof externalCaseData.hospital2_details?.address === "object"
          ? externalCaseData.hospital2_details.address
          : parseStringAddress(externalCaseData.hospital2_details?.address || ""),
        isPickupDropSame: externalCaseData.is_pickup_drop_same ? "yes" : "no",
        pickupAddress: typeof externalCaseData.pickup_address === "object"
          ? externalCaseData.pickup_address
          : parseStringAddress(externalCaseData.pickup_address || ""),
        attendantName: externalCaseData.attendant_details?.name || "",
        attendantContact: externalCaseData.attendant_details?.contact_number || "",
        attendantRelationship: externalCaseData.attendant_details?.relationship_with_patient || "",
      });
      setTermsAccepted(externalCaseData.terms_accepted || false);
      
      // Set existing medical records preview
      if (externalCaseData.medical_information?.medical_records?.length > 0) {
        setMedicalRecordsPreviews(externalCaseData.medical_information.medical_records);
      }
    } else if (existingCase) {
      // Handle regular edit mode
      setFormData({
        patientFirstName: existingCase.first_name || "",
        patientMiddleName: existingCase.middle_name || "",
        patientLastName: existingCase.last_name || "",
        patientDOB: existingCase.date_of_birth || "",
        patientAge: existingCase.age?.toString() || "",
        patientContact: existingCase.mobile_number || "",
        patientEmail: existingCase.email || "",
        patientGender: existingCase.gender || "",
        patientAddress: typeof existingCase.address === "object"
          ? existingCase.address
          : parseStringAddress(existingCase.address || ""),
        nomineeName: existingCase.nominee_details ? 
          `${existingCase.nominee_details.first_name} ${existingCase.nominee_details.last_name}`.trim() : "",
        nomineeDOB: existingCase.nominee_details?.date_of_birth || "",
        nomineeRelationship: existingCase.nominee_details?.relationship_with_patient || "",
        nomineeGender: existingCase.nominee_details?.gender || "",
        nomineeEmail: existingCase.nominee_details?.email || "",
        nomineeContact: existingCase.nominee_details?.contact_number || "",
        nomineeAddress: typeof existingCase.nominee_details?.address === "object"
          ? existingCase.nominee_details.address
          : parseStringAddress(existingCase.nominee_details?.address || ""),
        doctorName: existingCase.hospital_details?.doctor_name || "",
        hospitalName: existingCase.hospital_details?.name || "",
        hospitalContact: existingCase.hospital_details?.contact_number || "",
        hospitalAddress: typeof existingCase.hospital_details?.address === "object"
          ? existingCase.hospital_details.address
          : parseStringAddress(existingCase.hospital_details?.address || ""),
        patientCondition: existingCase.medical_information?.patient_condition || "",
        donorName: existingCase.donor_details ? 
          `${existingCase.donor_details.first_name || ""} ${existingCase.donor_details.last_name || ""}`.trim() : "",
        donorDOB: existingCase.donor_details?.date_of_birth || "",
        donorRelationship: existingCase.donor_details?.relationship_with_patient || "",
        donorGender: existingCase.donor_details?.gender || "",
        donorEmail: existingCase.donor_details?.email || "",
        donorContact: existingCase.donor_details?.contact_number || "",
        donorAddress: typeof existingCase.donor_details?.address === "object"
          ? existingCase.donor_details.address
          : parseStringAddress(existingCase.donor_details?.address || ""),
        partBDoctorName: existingCase.doctor2_details?.name || "",
        partBDoctorMobile: existingCase.doctor2_details?.mobile_number || "",
        partBLandline: existingCase.doctor2_details?.landline_number || "",
        partBDoctorAddress: typeof existingCase.doctor2_details?.address === "object"
          ? existingCase.doctor2_details.address
          : parseStringAddress(existingCase.doctor2_details?.address || ""),
        partBHospitalName: existingCase.hospital2_details?.name || "",
        partBHospitalContact: existingCase.hospital2_details?.contact_number || "",
        partBHospitalAddress: typeof existingCase.hospital2_details?.address === "object"
          ? existingCase.hospital2_details.address
          : parseStringAddress(existingCase.hospital2_details?.address || ""),
        isPickupDropSame: existingCase.is_pickup_drop_same ? "yes" : "no",
        pickupAddress: typeof existingCase.pickup_address === "object"
          ? existingCase.pickup_address
          : parseStringAddress(existingCase.pickup_address || ""),
        attendantName: existingCase.attendant_details?.name || "",
        attendantContact: existingCase.attendant_details?.contact_number || "",
        attendantRelationship: existingCase.attendant_details?.relationship_with_patient || "",
      });
      setTermsAccepted(existingCase.terms_accepted || false);
      
      // Set existing medical records preview
      if (existingCase.medical_information?.medical_records?.length > 0) {
        setMedicalRecordsPreviews(existingCase.medical_information.medical_records);
      }
    }
  }, [externalCaseData, existingCase]);

  // Use a single state object for form data
  const [formData, setFormData] = useState({
    patientFirstName: "",
    patientMiddleName: "",
    patientLastName: "",
    patientDOB: "",
    patientAge: "",
    patientContact: "",
    patientEmail: "",
    patientGender: "",
    patientAddress: {
      street_no: "",
      block: "",
      area: "",
      city: "",
      state: "",
      pincode: "",
    } as Address,
    nomineeName: "",
    nomineeDOB: "",
    nomineeRelationship: "",
    nomineeGender: "",
    nomineeEmail: "",
    nomineeContact: "",
    nomineeAddress: {
      street_no: "",
      block: "",
      area: "",
      city: "",
      state: "",
      pincode: "",
    } as Address,
    doctorName: "",
    hospitalName: "",
    hospitalContact: "",
    hospitalAddress: {
      street_no: "",
      block: "",
      area: "",
      city: "",
      state: "",
      pincode: "",
    } as Address,
    patientCondition: "",
    attendantName: "",
    attendantContact: "",
    attendantRelationship: "",
    donorName: "",
    donorDOB: "",
    donorRelationship: "",
    donorGender: "",
    donorEmail: "",
    donorContact: "",
    donorAddress: {
      street_no: "",
      block: "",
      area: "",
      city: "",
      state: "",
      pincode: "",
    } as Address,
    partBDoctorName: "",
    partBDoctorMobile: "",
    partBLandline: "",
    partBDoctorAddress: {
      street_no: "",
      block: "",
      area: "",
      city: "",
      state: "",
      pincode: "",
    } as Address,
    partBHospitalName: "",
    partBHospitalContact: "",
    partBHospitalAddress: {
      street_no: "",
      block: "",
      area: "",
      city: "",
      state: "",
      pincode: "",
    } as Address,
    isPickupDropSame: "",
    pickupAddress: {
      street_no: "",
      block: "",
      area: "",
      city: "",
      state: "",
      pincode: "",
    } as Address,
  });

  // State for errors
  const [errors, setErrors] = useState<FormErrors>({});

  const calculateAge = (dob: string) => {
    if (!dob) return "";
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }
    return age.toString();
  };

  const handleDOBChange = (dob: string) => {
    const age = calculateAge(dob);
    setFormData((prev) => ({
      ...prev,
      patientDOB: dob,
      patientAge: age,
    }));
    clearError("patientDOB");
  };

  // Handler for address field changes
  const handleAddressChange = (
    field: "patientAddress" | "nomineeAddress" | "hospitalAddress" | "donorAddress" | "partBDoctorAddress" | "partBHospitalAddress" | "pickupAddress",
    address: Address
  ) => {
    setFormData((prev) => ({ ...prev, [field]: address }));
    clearError(field);
  };

  // Generic handler for form inputs
  const handleChange = (
    field: keyof typeof formData,
    value: string
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    clearError(field);
  };

  // Generic handler for select components
  const handleSelectChange = (
    field: keyof typeof formData,
    value: string
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    clearError(field);
  };

  // Handler for medical records file upload
  const handleMedicalRecordsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      // Check file type and size for each file
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
      const maxSize = 10 * 1024 * 1024; // 10MB
      
      const invalidFiles = files.filter(file => 
        !allowedTypes.includes(file.type) || file.size > maxSize
      );
      
      if (invalidFiles.length > 0) {
        setErrors((prev) => ({ 
          ...prev, 
          medicalRecords: "Only PDF, JPG, JPEG, and PNG files under 10MB are allowed." 
        }));
        return;
      }
      
      // Append newly selected files to any already selected ones
      setMedicalRecordsFiles((prev) => [...prev, ...files]);
      clearError("medicalRecords");
    }
  };

  // Handler to remove a medical record file
  const handleRemoveMedicalRecord = (index: number) => {
    setMedicalRecordsFiles(prev => prev.filter((_, i) => i !== index));
  };

  // Handler to remove an existing medical record (from backend)
  const handleRemoveExistingMedicalRecord = (index: number) => {
    setMedicalRecordsPreviews(prev => prev.filter((_, i) => i !== index));
  };

  // Clear a specific error
  const clearError = (field: string) => {
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  // --- Validation ---
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    const phoneRegex = /^\d{10}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // Helper functions for validation
    const checkRequired = (field: keyof typeof formData, name: string) => {
      const value = formData[field];
      
      // Handle Address objects
      if (typeof value === 'object' && value !== null) {
        const address = value as Record<string, string>;
        // Check that ALL fields are filled (not empty and not just whitespace)
        const allFieldsFilled = Object.values(address).every(v => v && v.trim() !== '');
        if (!allFieldsFilled) {
          newErrors[field] = `${name} is required (all fields must be filled).`;
        }
      } else if (typeof value === 'string') {
        // Handle string fields
        if (!value || value.trim() === '') {
          newErrors[field] = `${name} is required.`;
        }
      } else if (!value) {
        // Handle other falsy values
        newErrors[field] = `${name} is required.`;
      }
    };

    const checkLength = (
      field: keyof typeof formData,
      name: string,
      maxLength: number
    ) => {
      const value = formData[field];
      // Skip Address type fields for length check
      if (typeof value === 'object') return;
      if (value && (value as string).length > maxLength) {
        newErrors[field] = `${name} cannot exceed ${maxLength} characters.`;
      }
    };

    const checkPhone = (field: keyof typeof formData, name: string) => {
      checkRequired(field, name);
      const value = formData[field];
      // Skip Address type fields
      if (typeof value === 'object') return;
      if (value && !phoneRegex.test(value as string)) {
        newErrors[field] = `${name} must be exactly 10 digits.`;
      }
    };

    const checkEmail = (field: keyof typeof formData, name: string) => {
      checkRequired(field, name);
      const value = formData[field];
      // Skip Address type fields
      if (typeof value === 'object') return;
      if (value && !emailRegex.test(value as string)) {
        newErrors[field] = `${name} is not a valid email address.`;
      }
    };

    // Patient Details
    checkRequired("patientFirstName", "First Name");
    checkLength("patientFirstName", "First Name", 100);
    checkLength("patientMiddleName", "Middle Name", 100);
    checkRequired("patientLastName", "Last Name");
    checkLength("patientLastName", "Last Name", 100);
    // DOB is optional
    checkPhone("patientContact", "Contact Number");
    // Email is optional - only validate format if provided
    const patientEmailValue = formData.patientEmail;
    if (patientEmailValue && typeof patientEmailValue === 'string' && patientEmailValue.trim() !== '') {
      if (!emailRegex.test(patientEmailValue)) {
        newErrors.patientEmail = "Email ID is not a valid email address.";
      }
    }
    checkRequired("patientGender", "Gender");

    // Nominee Details removed (not mandatory / not part of edit flow)

    // Hospital & Doctor (all optional)
    checkLength("doctorName", "Doctor's Name", 100);
    checkLength("hospitalName", "Hospital Name", 100);
    if (formData.hospitalContact) {
      const value = formData.hospitalContact;
      // Skip Address type fields
      if (typeof value !== "object" && !phoneRegex.test(value as string)) {
        newErrors.hospitalContact = `Doctor Contact must be exactly 10 digits.`;
      }
    }

    // Attendant (all optional)
    if (formData.attendantName) {
      checkLength("attendantName", "Attendant Name", 100);
    }
    if (formData.attendantContact) {
      const value = formData.attendantContact;
      if (typeof value !== "object" && !phoneRegex.test(value as string)) {
        newErrors.attendantContact = "Attendant Contact must be exactly 10 digits.";
      }
    }
    if (formData.attendantRelationship) {
      checkLength("attendantRelationship", "Attendant Relationship", 100);
    }

    // Medical Info (all optional)
    if (formData.patientCondition) {
      checkLength("patientCondition", "Condition of the Patient", 500);
    }

    // Donor Details (all optional)
    if (formData.donorName) {
      checkLength("donorName", "Donor Name", 100);
    }
    if (formData.donorRelationship) {
      checkLength("donorRelationship", "Relationship", 100);
    }
    if (formData.donorDOB) {
      // keep as simple presence check already handled by value, but no error if empty
    }
    if (formData.donorEmail) {
      checkEmail("donorEmail", "Email ID");
    }
    if (formData.donorContact) {
      checkPhone("donorContact", "Contact Number");
    }
    if (formData.donorAddress && !isAddressEmpty(formData.donorAddress)) {
      checkLength("donorAddress", "Address", 500);
    }

    // Part B - Additional Doctor & Hospital Details (all optional)
    if (formData.partBDoctorName) {
      checkLength("partBDoctorName", "Doctor Name (Part B)", 100);
    }
    if (formData.partBDoctorMobile) {
      checkPhone("partBDoctorMobile", "Doctor Mobile (Part B)");
    }
    if (formData.partBDoctorAddress && !isAddressEmpty(formData.partBDoctorAddress)) {
      checkLength("partBDoctorAddress", "Doctor Address (Part B)", 500);
    }
    if (formData.partBHospitalName) {
      checkLength("partBHospitalName", "Hospital Name (Part B)", 100);
    }
    if (formData.partBHospitalAddress && !isAddressEmpty(formData.partBHospitalAddress)) {
      checkLength("partBHospitalAddress", "Hospital Address (Part B)", 500);
    }
    if (formData.partBHospitalContact) {
      checkPhone("partBHospitalContact", "Hospital Contact (Part B)");
    }
    // Pickup choice and address now fully optional – no required checks

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  // --- End Validation ---

  const isAddressEmpty = (addr: any) => {
    if (!addr || typeof addr !== "object") return true;
    return Object.values(addr).every((v) => !v || String(v).trim() === "");
  };

  const handleSaveDraft = async () => {
    try {
      // Upload medical records files if present
      const uploadedMedicalRecords: string[] = [];
      
      // Upload new files
      for (const file of medicalRecordsFiles) {
        const url = await uploadFile(file, "transvidan");
        uploadedMedicalRecords.push(url);
      }
      
      // Combine with existing medical records
      const allMedicalRecords = [...medicalRecordsPreviews, ...uploadedMedicalRecords];

      const ageNum =
        formData.patientAge && Number.isFinite(Number(formData.patientAge))
          ? Number(formData.patientAge)
          : undefined;

      // Map form data to API payload structure
      const payload = {
        first_name: formData.patientFirstName,
        middle_name: formData.patientMiddleName || undefined,
        last_name: formData.patientLastName,
        date_of_birth: formData.patientDOB,
        ...(typeof ageNum === "number" ? { age: ageNum } : {}),
        mobile_number: formData.patientContact,
        email: formData.patientEmail,
        gender: formData.patientGender,
        address: formData.patientAddress,
        // doctor_details: {
        //   name: formData.doctorName,
        //   mobile_number: "",
        //   landline_number: "",
        //   address: "",
        // },
        ...(formData.hospitalName ||
        formData.doctorName ||
        formData.hospitalContact ||
        !isAddressEmpty(formData.hospitalAddress)
          ? {
              hospital_details: {
                name: formData.hospitalName || undefined,
                doctor_name: formData.doctorName || undefined,
                contact_number: formData.hospitalContact || undefined,
                address: isAddressEmpty(formData.hospitalAddress) ? undefined : formData.hospitalAddress,
              },
            }
          : {}),
        medical_information: {
          patient_condition: formData.patientCondition,
          medical_records: allMedicalRecords,
        },
        attendant_details: {
          name: formData.attendantName,
          contact_number: formData.attendantContact,
          relationship_with_patient: formData.attendantRelationship,
        },
        donor_details: {
          first_name: formData.donorName ? formData.donorName.split(" ")[0] : "",
          last_name: formData.donorName ? formData.donorName.split(" ").slice(1).join(" ") || formData.donorName : "",
          date_of_birth: formData.donorDOB,
          relationship_with_patient: formData.donorRelationship,
          gender: formData.donorGender,
          email: formData.donorEmail,
          contact_number: formData.donorContact,
          address: formData.donorAddress,
        },
        doctor2_details: {
          name: formData.partBDoctorName,
          mobile_number: formData.partBDoctorMobile,
          landline_number: formData.partBLandline,
          address: formData.partBDoctorAddress,
        },
        hospital2_details: {
          name: formData.partBHospitalName,
          contact_number: formData.partBHospitalContact,
          address: formData.partBHospitalAddress,
        },
        is_pickup_drop_same: formData.isPickupDropSame === "yes",
        ...(formData.isPickupDropSame === "no" && { pickup_address: formData.pickupAddress }),
        terms_accepted: termsAccepted,
      };

      if (externalOnSave) {
        // Edit mode - call external save handler
        await externalOnSave(payload);
        toast.success("Draft saved successfully!");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save draft");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      toast.error("Please correct the errors in the form.");
      return;
    }

    try {
      // Upload medical records files if present
      const uploadedMedicalRecords: string[] = [];
      
      // Upload new files
      for (const file of medicalRecordsFiles) {
        const url = await uploadFile(file, "transvidan");
        uploadedMedicalRecords.push(url);
      }
      
      // Combine with existing medical records
      const allMedicalRecords = [...medicalRecordsPreviews, ...uploadedMedicalRecords];

      const ageNum =
        formData.patientAge && Number.isFinite(Number(formData.patientAge))
          ? Number(formData.patientAge)
          : undefined;

      // Map form data to API payload structure
      const payload = {
        first_name: formData.patientFirstName,
        middle_name: formData.patientMiddleName || undefined,
        last_name: formData.patientLastName,
        date_of_birth: formData.patientDOB,
        ...(typeof ageNum === "number" ? { age: ageNum } : {}),
        mobile_number: formData.patientContact,
        email: formData.patientEmail,
        gender: formData.patientGender,
        address: formData.patientAddress,
        // doctor_details: {
        //   name: formData.doctorName,
        //   mobile_number: "",
        //   landline_number: "",
        //   address: {
        //     street_no: "",
        //     block: "",
        //     area: "",
        //     city: "",
        //     state: "",
        //     pincode: "",
        //   },
        // },
        ...(formData.hospitalName ||
        formData.doctorName ||
        formData.hospitalContact ||
        !isAddressEmpty(formData.hospitalAddress)
          ? {
              hospital_details: {
                name: formData.hospitalName || undefined,
                doctor_name: formData.doctorName || undefined,
                contact_number: formData.hospitalContact || undefined,
                address: isAddressEmpty(formData.hospitalAddress) ? undefined : formData.hospitalAddress,
              },
            }
          : {}),
        medical_information: {
          patient_condition: formData.patientCondition,
          medical_records: allMedicalRecords,
        },
        attendant_details: {
          name: formData.attendantName,
          contact_number: formData.attendantContact,
          relationship_with_patient: formData.attendantRelationship,
        },
        donor_details: {
          first_name: formData.donorName.split(" ")[0] || "",
          last_name: formData.donorName.split(" ").slice(1).join(" ") || formData.donorName,
          date_of_birth: formData.donorDOB,
          relationship_with_patient: formData.donorRelationship,
          gender: formData.donorGender,
          email: formData.donorEmail,
          contact_number: formData.donorContact,
          address: formData.donorAddress,
        },
        doctor2_details: {
          name: formData.partBDoctorName,
          mobile_number: formData.partBDoctorMobile,
          landline_number: formData.partBLandline,
          address: formData.partBDoctorAddress,
        },
        hospital2_details: {
          name: formData.partBHospitalName,
          contact_number: formData.partBHospitalContact,
          address: formData.partBHospitalAddress,
        },
        is_pickup_drop_same: formData.isPickupDropSame === "yes",
        ...(formData.isPickupDropSame === "no" && { pickup_address: formData.pickupAddress }),
        terms_accepted: termsAccepted,
      };

      if (externalOnSave) {
        // External save handler (for embedded usage) - delegate success/error to parent
        await externalOnSave(payload);
      } else if (existingCase?.id) {
        // Standard edit mode - call API
        try {
          const response: any = await dispatch(
            updateTransvidanCase(existingCase.id, payload as any)
          );

          if (response?.meta?.status === false) {
            // Backend returned a logical error (e.g. "User Already Exists")
            toast.error(response.meta.message || "Failed to update patient");
            return;
          }

          toast.success(response?.meta?.message || "Patient updated successfully!");
        } catch (error) {
          const errorMsg = error instanceof Error ? error.message : "Failed to update patient";
          toast.error(errorMsg);
          throw error;
        }
      } else {
        toast.error("No case ID found for update");
      }
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : "Failed to update patient";
      toast.error(errorMsg);
    }
  };

  if (externalLoading || detailsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      {/* Form */}
      <form onSubmit={handleSubmit} className="flex-1 flex flex-col justify-between gap-4">
        <SideTabsLayout
          tabs={[
            { id: "patient", label: "Patient Details", icon: User },
            { id: "hospital", label: "Hospital & Doctor", icon: Building2 },
            { id: "medical", label: "Medical Information", icon: Activity },
            { id: "donor", label: "Donor Details", icon: BadgeCheck },
            { id: "part-b", label: "Part B Details", icon: ClipboardEdit },
            { id: "pickup", label: "Pickup Details", icon: Truck },
          ]}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        >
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
                <Label htmlFor="patientFirstName">
                  First Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="patientFirstName"
                  placeholder="Enter first name"
                  value={formData.patientFirstName}
                  onChange={(e) =>
                    handleChange("patientFirstName", e.target.value)
                  }
                  maxLength={100}
                />
                {errors.patientFirstName && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.patientFirstName}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="patientMiddleName">Middle Name</Label>
                <Input
                  id="patientMiddleName"
                  placeholder="Enter middle name"
                  value={formData.patientMiddleName}
                  onChange={(e) =>
                    handleChange("patientMiddleName", e.target.value)
                  }
                  maxLength={100}
                />
                {errors.patientMiddleName && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.patientMiddleName}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="patientLastName">
                  Last Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="patientLastName"
                  placeholder="Enter last name"
                  value={formData.patientLastName}
                  onChange={(e) =>
                    handleChange("patientLastName", e.target.value)
                  }
                  maxLength={100}
                />
                {errors.patientLastName && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.patientLastName}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="space-y-2">
                <Label htmlFor="patientDOB" className="text-sm">
                  Date of Birth
                </Label>
                <Input
                  id="patientDOB"
                  type="date"
                  value={formData.patientDOB}
                  onChange={(e) => handleDOBChange(e.target.value)}
                />
                {errors.patientDOB && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.patientDOB}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="patientAge">
                  Age in Years
                </Label>
                <Input
                  id="patientAge"
                  placeholder="Auto-calculated from DOB"
                  value={formData.patientAge}
                  readOnly
                  className="bg-muted"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="space-y-2">
                <Label htmlFor="patientContact" className="text-sm">
                  Contact Number <span className="text-red-500">*</span>
                </Label>
                <div className="flex items-center">
                  <span className="inline-flex items-center px-2 sm:px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500 text-xs sm:text-sm h-9 sm:h-10">
                    +91
                  </span>
                  <Input
                    id="patientContact"
                    type="tel"
                    placeholder="9876543210"
                    value={formData.patientContact}
                    onChange={(e) =>
                      handleChange("patientContact", e.target.value)
                    }
                    maxLength={10}
                    className="rounded-l-none"
                  />
                </div>
                {errors.patientContact && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.patientContact}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="patientEmail">
                  Email ID
                </Label>
                <Input
                  id="patientEmail"
                  type="email"
                  placeholder="patient@example.com"
                  value={formData.patientEmail}
                  onChange={(e) =>
                    handleChange("patientEmail", e.target.value)
                  }
                  maxLength={100}
                />
                {errors.patientEmail && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.patientEmail}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="patientGender">
                Gender <span className="text-red-500">*</span>
              </Label>
              <Select
                value={formData.patientGender}
                onValueChange={(value) =>
                  handleSelectChange("patientGender", value)
                }
              >
                <SelectTrigger id="patientGender">
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
              {errors.patientGender && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.patientGender}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label>
                Address
              </Label>
              <AddressInput
                address={formData.patientAddress}
                onChange={(addr) => handleAddressChange("patientAddress", addr)}
                errors={errors}
                prefix="patientAddress"
              />
              {errors.patientAddress && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.patientAddress}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Nominee Details removed as requested */}
        {/* <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              Nominee Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="nomineeName">
                  Nominee Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="nomineeName"
                  placeholder="Enter nominee full name"
                  value={formData.nomineeName}
                  onChange={(e) =>
                    handleChange("nomineeName", e.target.value)
                  }
                  maxLength={100}
                />
                {errors.nomineeName && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.nomineeName}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="nomineeDOB">
                  Date of Birth <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="nomineeDOB"
                  type="date"
                  value={formData.nomineeDOB}
                  onChange={(e) =>
                    handleChange("nomineeDOB", e.target.value)
                  }
                />
                {errors.nomineeDOB && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.nomineeDOB}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="nomineeRelationship">
                  Relationship <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="nomineeRelationship"
                  placeholder="e.g., Spouse, Son, Daughter"
                  value={formData.nomineeRelationship}
                  onChange={(e) =>
                    handleChange("nomineeRelationship", e.target.value)
                  }
                  maxLength={100}
                />
                {errors.nomineeRelationship && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.nomineeRelationship}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="nomineeGender">
                  Gender <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={formData.nomineeGender}
                  onValueChange={(value) =>
                    handleSelectChange("nomineeGender", value)
                  }
                >
                  <SelectTrigger id="nomineeGender">
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
                {errors.nomineeGender && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.nomineeGender}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="nomineeEmail">
                  Email ID <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="nomineeEmail"
                  type="email"
                  placeholder="nominee@example.com"
                  value={formData.nomineeEmail}
                  onChange={(e) =>
                    handleChange("nomineeEmail", e.target.value)
                  }
                  maxLength={100}
                />
                {errors.nomineeEmail && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.nomineeEmail}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="nomineeContact">
                  Contact Number <span className="text-red-500">*</span>
                </Label>
                <div className="flex items-center">
                  <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500 text-sm h-10">
                    +91
                  </span>
                  <Input
                    id="nomineeContact"
                    type="tel"
                    placeholder="9876543210"
                    value={formData.nomineeContact}
                    onChange={(e) =>
                      handleChange("nomineeContact", e.target.value)
                    }
                    maxLength={10}
                    className="rounded-l-none"
                  />
                </div>
                {errors.nomineeContact && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.nomineeContact}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label>
                Address <span className="text-red-500">*</span>
              </Label>
              <AddressInput
                address={formData.nomineeAddress}
                onChange={(addr) => handleAddressChange("nomineeAddress", addr)}
                errors={errors}
                prefix="nomineeAddress"
              />
              {errors.nomineeAddress && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.nomineeAddress}
                </p>
              )}
            </div>
          </CardContent>
        </Card> */}

        {/* Hospital & Doctor Details */}
        </div>
        <div className={activeTab === "hospital" ? "" : "hidden"}>
        <Card className="border-0 shadow-sm">
          <CardHeader className="bg-sky-500/5 border-b p-3 sm:p-4 lg:p-6">
            <CardTitle className="flex items-center gap-2 sm:gap-3 text-sky-700 text-sm sm:text-base lg:text-lg">
              <div className="p-1 sm:p-1.5 bg-sky-100 rounded-lg">
                <Building2 className="h-4 w-4 sm:h-5 sm:w-5 text-sky-600" />
              </div>
              <span>Hospital & Doctor Details</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 sm:space-y-6 p-4 sm:p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="space-y-2">
                <Label htmlFor="doctorName">
                  Doctor's Name
                </Label>
                <Input
                  id="doctorName"
                  placeholder="Enter doctor's full name"
                  value={formData.doctorName}
                  onChange={(e) =>
                    handleChange("doctorName", e.target.value)
                  }
                  maxLength={100}
                />
                {errors.doctorName && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.doctorName}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="hospitalName">
                  Hospital Name
                </Label>
                <Input
                  id="hospitalName"
                  placeholder="Enter hospital name"
                  value={formData.hospitalName}
                  onChange={(e) =>
                    handleChange("hospitalName", e.target.value)
                  }
                  maxLength={100}
                />
                {errors.hospitalName && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.hospitalName}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="space-y-2">
                <Label htmlFor="hospitalContact" className="text-sm">
                  Doctor Contact Number
                </Label>
                <div className="flex items-center">
                  <span className="inline-flex items-center px-2 sm:px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500 text-xs sm:text-sm h-9 sm:h-10">
                    +91
                  </span>
                  <Input
                    id="hospitalContact"
                    type="tel"
                    placeholder="9876543210"
                    value={formData.hospitalContact}
                    onChange={(e) =>
                      handleChange("hospitalContact", e.target.value)
                    }
                    maxLength={10}
                    className="rounded-l-none h-9 sm:h-10 text-sm"
                  />
                </div>
                {errors.hospitalContact && (
                  <p className="text-xs sm:text-sm text-red-500 mt-1">
                    {errors.hospitalContact}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label>
                Hospital Address
              </Label>
              <AddressInput
                address={formData.hospitalAddress}
                onChange={(addr) => handleAddressChange("hospitalAddress", addr)}
                errors={errors}
                prefix="hospitalAddress"
                required={false}
              />
              {errors.hospitalAddress && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.hospitalAddress}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Medical Information */}
        </div>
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
            <Label htmlFor="patientCondition">
              Condition of the Patient
            </Label>
              <Textarea
                id="patientCondition"
                placeholder="Describe the patient's current medical condition..."
                rows={4}
                value={formData.patientCondition}
                onChange={(e) =>
                  handleChange("patientCondition", e.target.value)
                }
                maxLength={500}
              />
              {errors.patientCondition && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.patientCondition}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Medical Records</Label>
              <Input
                type="file"
                multiple
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleMedicalRecordsChange}
              />
              <p className="text-xs text-muted-foreground">
                Upload PDF, JPG, JPEG, or PNG files (max 10MB each)
              </p>
              {errors.medicalRecords && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.medicalRecords}
                </p>
              )}
              
              {/* Display existing medical records */}
              {medicalRecordsPreviews.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium">Existing Medical Records:</p>
                  {medicalRecordsPreviews.map((url, index) => (
                    <div key={index} className="flex items-center justify-between p-2 border rounded">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-blue-600" />
                        <a 
                          href={url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-blue-700 hover:text-blue-900 underline text-sm font-medium"
                        >
                          View Medical Record {index + 1}
                        </a>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleRemoveExistingMedicalRecord(index)}
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                </div>
              )}
              
              {/* Display new medical records */}
              {medicalRecordsFiles.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium">New Medical Records:</p>
                  {medicalRecordsFiles.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-2 border rounded">
                      <span className="text-sm truncate">{file.name}</span>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleRemoveMedicalRecord(index)}
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Donor Details */}
        </div>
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
          <CardContent className="space-y-4 sm:space-y-6 p-4 sm:p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            <div className="space-y-2">
              <Label htmlFor="donorName">
                Donor Name
              </Label>
                <Input
                  id="donorName"
                  placeholder="Enter donor full name"
                  value={formData.donorName}
                  onChange={(e) =>
                    handleChange("donorName", e.target.value)
                  }
                  maxLength={100}
                />
                {errors.donorName && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.donorName}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="donorDOB">
                  Date of Birth
                </Label>
                <Input
                  id="donorDOB"
                  type="date"
                  value={formData.donorDOB}
                  onChange={(e) =>
                    handleChange("donorDOB", e.target.value)
                  }
                />
                {errors.donorDOB && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.donorDOB}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="donorRelationship">
                  Relationship
                </Label>
                <Input
                  id="donorRelationship"
                  placeholder="e.g., Sibling, Parent, Child"
                  value={formData.donorRelationship}
                  onChange={(e) =>
                    handleChange("donorRelationship", e.target.value)
                  }
                  maxLength={100}
                />
                {errors.donorRelationship && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.donorRelationship}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              <div className="space-y-2">
                <Label htmlFor="donorGender" className="text-sm">
                  Gender
                </Label>
                <Select
                  value={formData.donorGender}
                  onValueChange={(value) =>
                    handleSelectChange("donorGender", value)
                  }
                >
                  <SelectTrigger id="donorGender">
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
                {errors.donorGender && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.donorGender}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="donorEmail">
                  Email ID
                </Label>
                <Input
                  id="donorEmail"
                  type="email"
                  placeholder="donor@example.com"
                  value={formData.donorEmail}
                  onChange={(e) =>
                    handleChange("donorEmail", e.target.value)
                  }
                  maxLength={100}
                />
                {errors.donorEmail && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.donorEmail}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="donorContact">
                  Contact Number
                </Label>
                <div className="flex items-center">
                  <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500 text-sm h-10">
                    +91
                  </span>
                  <Input
                    id="donorContact"
                    type="tel"
                    placeholder="9876543210"
                    value={formData.donorContact}
                    onChange={(e) =>
                      handleChange("donorContact", e.target.value)
                    }
                    maxLength={10}
                    className="rounded-l-none"
                  />
                </div>
                {errors.donorContact && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.donorContact}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label>
                Address
              </Label>
              <AddressInput
                address={formData.donorAddress}
                onChange={(addr) => handleAddressChange("donorAddress", addr)}
                errors={errors}
                prefix="donorAddress"
                required={false}
              />
              {errors.donorAddress && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.donorAddress}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Part B Details */}
        </div>
        <div className={activeTab === "part-b" ? "" : "hidden"}>
        <Card className="border-0 shadow-sm">
          <CardHeader className="bg-indigo-500/5 border-b p-3 sm:p-4 lg:p-6">
            <CardTitle className="flex items-center gap-2 text-indigo-600 text-sm sm:text-base lg:text-lg">
              <ClipboardEdit className="h-4 w-4 sm:h-5 sm:w-5" />
              <span>Part B Details</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 sm:space-y-6 p-4 sm:p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="space-y-2">
                <Label htmlFor="partBDoctorName">
                  Doctor Name (Part B)
                </Label>
                <Input
                  id="partBDoctorName"
                  placeholder="Enter Part B doctor's name"
                  value={formData.partBDoctorName}
                  onChange={(e) =>
                    handleChange("partBDoctorName", e.target.value)
                  }
                  maxLength={100}
                />
                {errors.partBDoctorName && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.partBDoctorName}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="partBDoctorMobile">
                  Doctor Mobile (Part B)
                </Label>
                <div className="flex items-center">
                  <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500 text-sm h-10">
                    +91
                  </span>
                  <Input
                    id="partBDoctorMobile"
                    type="tel"
                    placeholder="9876543210"
                    value={formData.partBDoctorMobile}
                    onChange={(e) =>
                      handleChange("partBDoctorMobile", e.target.value)
                    }
                    maxLength={10}
                    className="rounded-l-none"
                  />
                </div>
                {errors.partBDoctorMobile && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.partBDoctorMobile}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="space-y-2">
                <Label htmlFor="partBLandline" className="text-sm">
                  Landline (Part B)
                </Label>
                <Input
                  id="partBLandline"
                  placeholder="Enter landline number"
                  value={formData.partBLandline}
                  onChange={(e) =>
                    handleChange("partBLandline", e.target.value)
                  }
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>
                Doctor Address (Part B)
              </Label>
              <AddressInput
                address={formData.partBDoctorAddress}
                onChange={(addr) => handleAddressChange("partBDoctorAddress", addr)}
                errors={errors}
                prefix="partBDoctorAddress"
                required={false}
              />
              {errors.partBDoctorAddress && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.partBDoctorAddress}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="space-y-2">
                <Label htmlFor="partBHospitalName" className="text-sm">
                  Hospital Name (Part B)
                </Label>
                <Input
                  id="partBHospitalName"
                  placeholder="Enter Part B hospital name"
                  value={formData.partBHospitalName}
                  onChange={(e) =>
                    handleChange("partBHospitalName", e.target.value)
                  }
                  maxLength={100}
                />
                {errors.partBHospitalName && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.partBHospitalName}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="partBHospitalContact">
                  Hospital Contact (Part B)
                </Label>
                <div className="flex items-center">
                  <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500 text-sm h-10">
                    +91
                  </span>
                  <Input
                    id="partBHospitalContact"
                    type="tel"
                    placeholder="9876543210"
                    value={formData.partBHospitalContact}
                    onChange={(e) =>
                      handleChange("partBHospitalContact", e.target.value)
                    }
                    maxLength={10}
                    className="rounded-l-none"
                  />
                </div>
                {errors.partBHospitalContact && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.partBHospitalContact}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label>
                Hospital Address (Part B)
              </Label>
              <AddressInput
                address={formData.partBHospitalAddress}
                onChange={(addr) => handleAddressChange("partBHospitalAddress", addr)}
                errors={errors}
                prefix="partBHospitalAddress"
                required={false}
              />
              {errors.partBHospitalAddress && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.partBHospitalAddress}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Pickup Details */}
        </div>
        <div className={activeTab === "pickup" ? "" : "hidden"}>
        <Card className="border-0 shadow-sm">
          <CardHeader className="bg-fuchsia-500/5 border-b p-3 sm:p-4 lg:p-6">
            <CardTitle className="flex items-center gap-2 sm:gap-3 text-fuchsia-700 text-sm sm:text-base lg:text-lg">
              <div className="p-1 sm:p-1.5 bg-fuchsia-100 rounded-lg">
                <Truck className="h-4 w-4 sm:h-5 sm:w-5 text-fuchsia-600" />
              </div>
              <span>Pickup Details</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 sm:space-y-6 p-4 sm:p-6">
            <div className="space-y-2">
              <Label>
                Pickup/Drop Same Location
              </Label>
              <RadioGroup
                value={formData.isPickupDropSame}
                onValueChange={(value) =>
                  handleSelectChange("isPickupDropSame", value)
                }
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="yes" id="yes" />
                  <Label htmlFor="yes">Yes</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="no" id="no" />
                  <Label htmlFor="no">No</Label>
                </div>
              </RadioGroup>
              {errors.isPickupDropSame && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.isPickupDropSame}
                </p>
              )}
            </div>

            {formData.isPickupDropSame === "no" && (
              <div className="space-y-2">
                <Label>
                  Pickup Address
                </Label>
                <AddressInput
                  address={formData.pickupAddress}
                  onChange={(addr) => handleAddressChange("pickupAddress", addr)}
                  errors={errors}
                  prefix="pickupAddress"
                  required={false}
                />
                {errors.pickupAddress && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.pickupAddress}
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
        </div>
        </SideTabsLayout>

        {/* Fixed Bottom Action Bar */}
        <div className="sticky bottom-0 z-30 -mx-3 sm:-mx-4 lg:-mx-6 -mb-3 sm:-mb-4 lg:-mb-6 mt-auto border-t bg-background/95 backdrop-blur px-3 sm:px-4 lg:px-6 py-3">
          <div className="flex flex-col sm:flex-row justify-end gap-2 sm:gap-3">
            <Button
              type="button"
              variant="outline"
              className="w-full sm:w-auto h-10 text-sm"
              onClick={handleSaveDraft}
            >
              <Save className="h-4 w-4 mr-2" />
              Save Draft
            </Button>
            <Button type="submit" className="w-full sm:w-64 h-10 text-sm">
              Update Patient
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
