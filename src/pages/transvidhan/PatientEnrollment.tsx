import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/redux/store";
import { createEnrollmentCase, updateEnrollmentCase, getEnrollmentCase, clearSelectedEnrollmentCase } from "@/redux/Action/action";
import type { CreateEnrollmentPayload, UpdateEnrollmentPayload, Address } from "@/services/types";
import { uploadFile } from "@/services/api/fileUpload";
import {
  ArrowLeft,
  Save,
  Upload,
  User,
  Users,
  Building2,
  FileText,
  UserCheck,
  Activity,
  ClipboardEdit,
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

function hasMeaningfulDonorDetails(d: unknown): boolean {
  if (!d || typeof d !== "object") return false;
  const donor = d as Record<string, unknown>;
  if (donor.first_name || donor.middle_name || donor.last_name) return true;
  if (donor.contact_number || donor.email || donor.date_of_birth || donor.gender || donor.relationship_with_patient)
    return true;
  const addr = donor.address;
  if (addr && typeof addr === "object") {
    return Object.values(addr as Record<string, unknown>).some(
      (v) => v !== undefined && v !== null && String(v).trim() !== "",
    );
  }
  return false;
}

// Define a type for the errors
type FormErrors = {
  [key: string]: string | undefined;
};

interface PatientEnrollmentProps {
  editMode?: boolean;
  caseData?: any;
  onSave?: (formData: any) => void;
  loading?: boolean;
}

export default function PatientEnrollment({ 
  editMode = false, 
  caseData: externalCaseData, 
  onSave: externalOnSave,
  loading: externalLoading 
}: PatientEnrollmentProps = {}) {
  const navigate = useNavigate();
  const { id: caseId } = useParams<{ id: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const [activeTab, setActiveTab] = useState("patient");
  const { selected: existingCase, detailsLoading } = useSelector(
    (state: RootState) => state.enrollment
  );
  
  const isEditMode = !!caseId;
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [medicalRecordsFiles, setMedicalRecordsFiles] = useState<File[]>([]);
  const [medicalRecordsPreviews, setMedicalRecordsPreviews] = useState<string[]>([]);

  // Fetch data if editing
  useEffect(() => {
    if (caseId) {
      dispatch(getEnrollmentCase(caseId));
    } else {
      dispatch(clearSelectedEnrollmentCase());
    }
  }, [dispatch, caseId]);

  // Populate form data when in edit mode
  useEffect(() => {
    if (editMode && externalCaseData) {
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
        transplantType:
          (externalCaseData.transplant_type as "autologous" | "allogenic" | undefined) ||
          (hasMeaningfulDonorDetails(externalCaseData.donor_details) ? "allogenic" : "autologous"),
      });
      setTermsAccepted(externalCaseData.terms_accepted || false);
      
      // Set existing medical records preview
      if (externalCaseData.medical_information?.medical_records?.length > 0) {
        setMedicalRecordsPreviews(externalCaseData.medical_information.medical_records);
      }
    } else if (isEditMode && existingCase && caseId) {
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
        transplantType:
          (existingCase.transplant_type as "autologous" | "allogenic" | undefined) ||
          (hasMeaningfulDonorDetails(existingCase.donor_details) ? "allogenic" : "autologous"),
      });
      setTermsAccepted(existingCase.terms_accepted || false);
      
      // Set existing medical records preview
      if (existingCase.medical_information?.medical_records?.length > 0) {
        setMedicalRecordsPreviews(existingCase.medical_information.medical_records);
      }
    } else if (editMode && !externalCaseData) {
      // Edit mode but data not loaded yet - don't reset the form
      return;
    } else if (!isEditMode && !editMode && !externalCaseData) {
      // Reset form when creating new case - already initialized with address objects
      setFormData((prev) => prev);
      setTermsAccepted(false);
      setMedicalRecordsPreviews([]);
    }
  }, [editMode, externalCaseData, existingCase]);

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
    // Patient Address fields
    patientAddress: {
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
    // Hospital Address fields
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
    // Donor Address fields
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
    // Part B Doctor Address fields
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
    // Part B Hospital Address fields
    partBHospitalAddress: {
      street_no: "",
      block: "",
      area: "",
      city: "",
      state: "",
      pincode: "",
    } as Address,
    isPickupDropSame: "",
    // Pickup Address fields
    pickupAddress: {
      street_no: "",
      block: "",
      area: "",
      city: "",
      state: "",
      pincode: "",
    } as Address,
    transplantType: "" as "" | "autologous" | "allogenic",
  });

  // State for errors
  const [errors, setErrors] = useState<FormErrors>({});

  const handleDOBChange = (dob: string) => {
    setFormData((prev) => ({
      ...prev,
      patientDOB: dob,
    }));
    clearError("patientDOB");
  };

  // Handler for address field changes
  const handleAddressChange = (
    field: "patientAddress" | "hospitalAddress" | "donorAddress" | "partBDoctorAddress" | "partBHospitalAddress" | "pickupAddress",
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
      } else if (typeof value === "string") {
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
      if (typeof value === "string" && value && value.length > maxLength) {
        newErrors[field] = `${name} cannot exceed ${maxLength} characters.`;
      }
    };

    const checkPhone = (field: keyof typeof formData, name: string) => {
      checkRequired(field, name);
      const value = formData[field];
      if (typeof value === "string" && value && !phoneRegex.test(value)) {
        newErrors[field] = `${name} must be exactly 10 digits.`;
      }
    };

    const checkEmail = (field: keyof typeof formData, name: string) => {
      const value = formData[field];
      if (typeof value === "string" && value) {
        if (!emailRegex.test(value)) {
          newErrors[field] = `${name} is not a valid email address.`;
        }
      }
    };

    // Patient Details
    checkRequired("patientFirstName", "First Name");
    checkLength("patientFirstName", "First Name", 100);
    checkLength("patientMiddleName", "Middle Name", 100);
    checkRequired("patientLastName", "Last Name");
    checkLength("patientLastName", "Last Name", 100);
    checkPhone("patientContact", "Contact Number");
    checkEmail("patientEmail", "Email ID");
    checkRequired("patientGender", "Gender");

    const ageStr = formData.patientAge.trim();
    if (!ageStr) {
      newErrors.patientAge = "Age is required.";
    } else if (!/^\d+$/.test(ageStr)) {
      newErrors.patientAge = "Age must be a whole number.";
    } else {
      const ageNum = parseInt(ageStr, 10);
      if (ageNum < 0 || ageNum > 150) {
        newErrors.patientAge = "Age must be between 0 and 150.";
      }
    }

    if (!formData.transplantType) {
      newErrors.transplantType = "Please select Autologous or Allogenic.";
    }

    // Hospital & Doctor (all optional)
    checkLength("doctorName", "Doctor's Name", 100);
    checkLength("hospitalName", "Hospital Name", 100);
    if (formData.hospitalContact) {
      const value = formData.hospitalContact;
      if (typeof value === "string" && !phoneRegex.test(value)) {
        newErrors.hospitalContact = `Doctor Contact must be exactly 10 digits.`;
      }
    }

    // Attendant (all optional)
    if (formData.attendantName) {
      checkLength("attendantName", "Attendant Name", 100);
    }
    if (formData.attendantContact) {
      const value = formData.attendantContact;
      if (typeof value === "string" && !phoneRegex.test(value)) {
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
    // Medical records upload now optional – only file-type/size validation happens elsewhere

    // Donor Details (all optional)
    if (formData.donorName) {
      checkLength("donorName", "Donor Name", 100);
    }
    if (formData.donorRelationship) {
      checkLength("donorRelationship", "Relationship", 100);
    }
    // DOB, gender, address are fully optional – no required checks
    if (formData.donorEmail) {
      checkEmail("donorEmail", "Email ID");
    }
    if (formData.donorContact) {
      const value = formData.donorContact;
      if (typeof value === "string" && !phoneRegex.test(value)) {
        newErrors.donorContact = "Contact Number must be exactly 10 digits.";
      }
    }

    // Part B - Additional Doctor & Hospital Details (all optional, with light format checks)
    if (formData.partBDoctorName) {
      checkLength("partBDoctorName", "Doctor Name (Part B)", 100);
    }
    if (formData.partBDoctorMobile) {
      const value = formData.partBDoctorMobile;
      if (typeof value === "string" && !phoneRegex.test(value)) {
        newErrors.partBDoctorMobile = "Doctor Mobile (Part B) must be exactly 10 digits.";
      }
    }
    if (formData.partBHospitalName) {
      checkLength("partBHospitalName", "Hospital Name (Part B)", 100);
    }
    if (formData.partBHospitalContact) {
      const value = formData.partBHospitalContact;
      if (typeof value === "string" && !phoneRegex.test(value)) {
        newErrors.partBHospitalContact = "Hospital Contact (Part B) must be exactly 10 digits.";
      }
    }
    // Addresses and pickup fields are fully optional – no required checks
    
    if (!isEditMode && !termsAccepted) {
        newErrors.terms = "You must accept the terms and conditions.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  // --- End Validation ---

  // Helper function to check if address is empty
  const isAddressEmpty = (addr: Address | undefined): boolean => {
    if (!addr || typeof addr !== "object") return true;
    return Object.values(addr).every((v) => !v || String(v).trim() === "");
  };

  // Helper function to build nested object only if it has values
  const buildNestedObject = (obj: Record<string, any>): Record<string, any> | undefined => {
    const filtered: Record<string, any> = {};
    let hasValues = false;

    for (const [key, value] of Object.entries(obj)) {
      if (value !== undefined && value !== null && value !== "") {
        if (typeof value === "object" && !Array.isArray(value)) {
          // For address objects, check if not empty
          if (!isAddressEmpty(value as Address)) {
            filtered[key] = value;
            hasValues = true;
          }
        } else if (Array.isArray(value)) {
          // For arrays, include if not empty
          if (value.length > 0) {
            filtered[key] = value;
            hasValues = true;
          }
        } else {
          filtered[key] = value;
          hasValues = true;
        }
      }
    }

    return hasValues ? filtered : undefined;
  };

  // Helper function to remove undefined values from payload
  const cleanPayload = (obj: any): any => {
    if (Array.isArray(obj)) {
      return obj.map(cleanPayload);
    } else if (obj !== null && typeof obj === "object") {
      const cleaned: any = {};
      for (const [key, value] of Object.entries(obj)) {
        if (value !== undefined) {
          const cleanedValue = cleanPayload(value);
          if (cleanedValue !== undefined) {
            cleaned[key] = cleanedValue;
          }
        }
      }
      return Object.keys(cleaned).length > 0 ? cleaned : undefined;
    }
    return obj;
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

      // Map form data to API payload structure - only include fields with values
      const payload: any = {
        first_name: formData.patientFirstName,
        last_name: formData.patientLastName,
        mobile_number: formData.patientContact,
        gender: formData.patientGender,
        terms_accepted: termsAccepted,
      };

      if (formData.transplantType) {
        payload.transplant_type = formData.transplantType;
      }

      // Only include address if it's not empty
      if (!isAddressEmpty(formData.patientAddress)) {
        payload.address = formData.patientAddress;
      }

      // Conditionally add optional fields
      if (formData.patientMiddleName?.trim()) {
        payload.middle_name = formData.patientMiddleName;
      }
      if (formData.patientDOB) {
        payload.date_of_birth = formData.patientDOB;
      }
      if (typeof ageNum === "number") {
        payload.age = ageNum;
      }
      if (formData.patientEmail?.trim()) {
        payload.email = formData.patientEmail;
      }

      // Hospital details - only include if at least one field has value
      const hospitalDetails = buildNestedObject({
        name: formData.hospitalName?.trim() || undefined,
        doctor_name: formData.doctorName?.trim() || undefined,
        contact_number: formData.hospitalContact?.trim() || undefined,
        address: !isAddressEmpty(formData.hospitalAddress) ? formData.hospitalAddress : undefined,
      });
      if (hospitalDetails) {
        payload.hospital_details = hospitalDetails;
      }

      // Medical information - only include if at least one field has value
      const medicalInfo = buildNestedObject({
        patient_condition: formData.patientCondition?.trim() || undefined,
        medical_records: allMedicalRecords.length > 0 ? allMedicalRecords : undefined,
      });
      if (medicalInfo) {
        payload.medical_information = medicalInfo;
      }

      // Attendant details - only include if at least one field has value
      const attendantDetails = buildNestedObject({
        name: formData.attendantName?.trim() || undefined,
        contact_number: formData.attendantContact?.trim() || undefined,
        relationship_with_patient: formData.attendantRelationship?.trim() || undefined,
      });
      if (attendantDetails) {
        payload.attendant_details = attendantDetails;
      }

      // Donor details — only when Allogenic is selected
      const donorFirstName = formData.donorName?.trim() ? formData.donorName.split(" ")[0] : undefined;
      const donorLastName = formData.donorName?.trim() 
        ? formData.donorName.split(" ").slice(1).join(" ") || formData.donorName 
        : undefined;
      if (formData.transplantType === "allogenic") {
        const donorDetails = buildNestedObject({
          first_name: donorFirstName,
          last_name: donorLastName,
          date_of_birth: formData.donorDOB || undefined,
          relationship_with_patient: formData.donorRelationship?.trim() || undefined,
          gender: formData.donorGender || undefined,
          email: formData.donorEmail?.trim() || undefined,
          contact_number: formData.donorContact?.trim() || undefined,
          address: !isAddressEmpty(formData.donorAddress) ? formData.donorAddress : undefined,
        });
        if (donorDetails) {
          payload.donor_details = donorDetails;
        }
      }

      // Doctor2 details - only include if at least one field has value
      const doctor2Details = buildNestedObject({
        name: formData.partBDoctorName?.trim() || undefined,
        mobile_number: formData.partBDoctorMobile?.trim() || undefined,
        landline_number: formData.partBLandline?.trim() || undefined,
        address: !isAddressEmpty(formData.partBDoctorAddress) ? formData.partBDoctorAddress : undefined,
      });
      if (doctor2Details) {
        payload.doctor2_details = doctor2Details;
      }

      // Hospital2 details - only include if at least one field has value
      const hospital2Details = buildNestedObject({
        name: formData.partBHospitalName?.trim() || undefined,
        contact_number: formData.partBHospitalContact?.trim() || undefined,
        address: !isAddressEmpty(formData.partBHospitalAddress) ? formData.partBHospitalAddress : undefined,
      });
      if (hospital2Details) {
        payload.hospital2_details = hospital2Details;
      }

      // Pickup details
      payload.is_pickup_drop_same = formData.isPickupDropSame === "yes";
      if (formData.isPickupDropSame === "no" && !isAddressEmpty(formData.pickupAddress)) {
        payload.pickup_address = formData.pickupAddress;
      }

      // Clean payload to remove undefined values
      const cleanedPayload = cleanPayload(payload);

      if (editMode && externalOnSave) {
        // Edit mode - call external save handler
        await externalOnSave(cleanedPayload);
        toast.success("Draft saved successfully!");
      } else if (isEditMode && caseId) {
        // Update existing case
        await dispatch(updateEnrollmentCase(caseId, cleanedPayload as UpdateEnrollmentPayload));
        toast.success("Draft saved successfully!");
      } else {
        // Create new case
        await dispatch(createEnrollmentCase(cleanedPayload as CreateEnrollmentPayload));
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

    if (!termsAccepted) {
      toast.error("Please accept the terms and conditions");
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

      // Map form data to API payload structure - only include fields with values
      const payload: any = {
        first_name: formData.patientFirstName,
        last_name: formData.patientLastName,
        mobile_number: formData.patientContact,
        gender: formData.patientGender,
        terms_accepted: termsAccepted,
      };

      if (formData.transplantType) {
        payload.transplant_type = formData.transplantType;
      }

      // Only include address if it's not empty
      if (!isAddressEmpty(formData.patientAddress)) {
        payload.address = formData.patientAddress;
      }

      // Conditionally add optional fields
      if (formData.patientMiddleName?.trim()) {
        payload.middle_name = formData.patientMiddleName;
      }
      if (formData.patientDOB) {
        payload.date_of_birth = formData.patientDOB;
      }
      if (typeof ageNum === "number") {
        payload.age = ageNum;
      }
      if (formData.patientEmail?.trim()) {
        payload.email = formData.patientEmail;
      }

      // Hospital details - only include if at least one field has value
      const hospitalDetails = buildNestedObject({
        name: formData.hospitalName?.trim() || undefined,
        doctor_name: formData.doctorName?.trim() || undefined,
        contact_number: formData.hospitalContact?.trim() || undefined,
        address: !isAddressEmpty(formData.hospitalAddress) ? formData.hospitalAddress : undefined,
      });
      if (hospitalDetails) {
        payload.hospital_details = hospitalDetails;
      }

      // Medical information - only include if at least one field has value
      const medicalInfo = buildNestedObject({
        patient_condition: formData.patientCondition?.trim() || undefined,
        medical_records: allMedicalRecords.length > 0 ? allMedicalRecords : undefined,
      });
      if (medicalInfo) {
        payload.medical_information = medicalInfo;
      }

      // Attendant details - only include if at least one field has value
      const attendantDetails = buildNestedObject({
        name: formData.attendantName?.trim() || undefined,
        contact_number: formData.attendantContact?.trim() || undefined,
        relationship_with_patient: formData.attendantRelationship?.trim() || undefined,
      });
      if (attendantDetails) {
        payload.attendant_details = attendantDetails;
      }

      // Donor details — only when Allogenic is selected
      const donorFirstName = formData.donorName?.trim() ? formData.donorName.split(" ")[0] : undefined;
      const donorLastName = formData.donorName?.trim() 
        ? formData.donorName.split(" ").slice(1).join(" ") || formData.donorName 
        : undefined;
      if (formData.transplantType === "allogenic") {
        const donorDetails = buildNestedObject({
          first_name: donorFirstName,
          last_name: donorLastName,
          date_of_birth: formData.donorDOB || undefined,
          relationship_with_patient: formData.donorRelationship?.trim() || undefined,
          gender: formData.donorGender || undefined,
          email: formData.donorEmail?.trim() || undefined,
          contact_number: formData.donorContact?.trim() || undefined,
          address: !isAddressEmpty(formData.donorAddress) ? formData.donorAddress : undefined,
        });
        if (donorDetails) {
          payload.donor_details = donorDetails;
        }
      }

      // Doctor2 details - only include if at least one field has value
      const doctor2Details = buildNestedObject({
        name: formData.partBDoctorName?.trim() || undefined,
        mobile_number: formData.partBDoctorMobile?.trim() || undefined,
        landline_number: formData.partBLandline?.trim() || undefined,
        address: !isAddressEmpty(formData.partBDoctorAddress) ? formData.partBDoctorAddress : undefined,
      });
      if (doctor2Details) {
        payload.doctor2_details = doctor2Details;
      }

      // Hospital2 details - only include if at least one field has value
      const hospital2Details = buildNestedObject({
        name: formData.partBHospitalName?.trim() || undefined,
        contact_number: formData.partBHospitalContact?.trim() || undefined,
        address: !isAddressEmpty(formData.partBHospitalAddress) ? formData.partBHospitalAddress : undefined,
      });
      if (hospital2Details) {
        payload.hospital2_details = hospital2Details;
      }

      // Pickup details
      payload.is_pickup_drop_same = formData.isPickupDropSame === "yes";
      if (formData.isPickupDropSame === "no" && !isAddressEmpty(formData.pickupAddress)) {
        payload.pickup_address = formData.pickupAddress;
      }

      // Clean payload to remove undefined values
      const cleanedPayload = cleanPayload(payload);

      if (editMode && externalOnSave) {
        // Edit mode - call external save handler
        await externalOnSave(cleanedPayload);
      } else if (isEditMode && caseId) {
        // Update existing case
        const res = await dispatch(updateEnrollmentCase(caseId, cleanedPayload as UpdateEnrollmentPayload));
        toast.success("Patient case updated successfully!");
        navigate(`/transvidhan/enrollment-view/${res.data?.id || res.data?._id || caseId}`);
      } else {
        // Create new case
        const res = await dispatch(createEnrollmentCase(cleanedPayload as CreateEnrollmentPayload));
        toast.success("Patient enrolled successfully!");
        navigate(`/transvidhan/enrollment-view/${res.data?.id || res.data?._id}`);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save case");
    }
  };

  const isMandatoryComplete =
    Boolean(formData.patientFirstName?.trim()) &&
    Boolean(formData.patientLastName?.trim()) &&
    /^\d{10}$/.test(formData.patientContact || "") &&
    Boolean(formData.patientGender) &&
    /^\d+$/.test((formData.patientAge || "").trim()) &&
    parseInt((formData.patientAge || "").trim(), 10) >= 0 &&
    parseInt((formData.patientAge || "").trim(), 10) <= 150 &&
    Boolean(formData.transplantType) &&
    (isEditMode || termsAccepted);

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col bg-background p-3 sm:p-4 lg:p-6 space-y-4 animate-fade-in">
      {/* Header */}
      <div className="flex items-start sm:items-center gap-3 sm:gap-4">
        <Link to="/transvidhan/enrollments">
          <Button variant="ghost" size="icon" className="h-8 w-8 sm:h-10 sm:w-10 shrink-0">
            <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
          </Button>
        </Link>
        <div className="min-w-0">
          <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-foreground">
            Patient Enrollment
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Register new patient for HSCT personalization
          </p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="flex-1 flex flex-col justify-between gap-4">
        <SideTabsLayout
          tabs={[
            { id: "patient", label: "Patient Details", icon: User },
            ...(formData.transplantType === "allogenic" ? [{ id: "donor", label: "Donor Details", icon: Users }] : []),
            { id: "hospital", label: "Hospital & Doctor", icon: Building2 },
            { id: "attendant", label: "Attendant Details", icon: UserCheck },
            { id: "medical", label: "Medical Information", icon: Activity },
            { id: "part-b", label: "Part B - Additional", icon: ClipboardEdit },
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
                  className="h-9 sm:h-10 text-sm"
                  max={new Date().toISOString().split('T')[0]}
                />
                {errors.patientDOB && (
                  <p className="text-xs sm:text-sm text-red-500 mt-1">
                    {errors.patientDOB}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="patientAge" className="text-sm">
                  Age in Years <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="patientAge"
                  type="text"
                  inputMode="numeric"
                  placeholder="Enter age in years"
                  value={formData.patientAge}
                  onChange={(e) =>
                    handleChange("patientAge", e.target.value.replace(/\D/g, "").slice(0, 3))
                  }
                  maxLength={3}
                  className="h-9 sm:h-10 text-sm"
                />
                {errors.patientAge && (
                  <p className="text-xs sm:text-sm text-red-500 mt-1">{errors.patientAge}</p>
                )}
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
                Transplant type <span className="text-red-500">*</span>
              </Label>
              <RadioGroup
                value={formData.transplantType || undefined}
                onValueChange={(value) => {
                  handleSelectChange("transplantType", value);
                  clearError("transplantType");
                }}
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
              {errors.transplantType && (
                <p className="text-sm text-red-500 mt-1">{errors.transplantType}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Address</Label>
              <AddressInput
                address={formData.patientAddress}
                onChange={(addr) => handleAddressChange("patientAddress", addr)}
                errors={errors}
                prefix="patientAddress"
                required={false}
              />
              {errors.patientAddress && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.patientAddress}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Donor Details — shown only for Allogenic transplant */}
        </div>
        {formData.transplantType === "allogenic" && (
        <div className={activeTab === "donor" ? "" : "hidden"}>
        <Card className="border-0 shadow-sm">
          <CardHeader className="bg-emerald-500/5 border-b p-3 sm:p-4 lg:p-6">
            <CardTitle className="flex items-center gap-2 sm:gap-3 text-emerald-600 text-sm sm:text-base lg:text-lg">
              <div className="p-1 sm:p-1.5 bg-emerald-100 rounded-lg">
                <Users className="h-4 w-4 sm:h-5 sm:w-5 text-emerald-600" />
              </div>
              <span>Donor Details</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 sm:space-y-6 p-4 sm:p-6">
            <div className="space-y-2">
              <Label htmlFor="donorName">
                Donor Name
              </Label>
              <Input
                id="donorName"
                placeholder="Enter donor's full name"
                value={formData.donorName}
                onChange={(e) => handleChange("donorName", e.target.value)}
                maxLength={100}
              />
              {errors.donorName && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.donorName}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="space-y-2">
                <Label htmlFor="donorDOB" className="text-sm">
                  Date of Birth
                </Label>
                <Input
                  id="donorDOB"
                  type="date"
                  value={formData.donorDOB}
                  onChange={(e) => handleChange("donorDOB", e.target.value)}
                  className="h-9 sm:h-10 text-sm"
                  max={new Date().toISOString().split('T')[0]}
                />
                {errors.donorDOB && (
                  <p className="text-xs sm:text-sm text-red-500 mt-1">
                    {errors.donorDOB}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="donorRelationship" className="text-sm">
                  Relationship with Patient
                </Label>
                <Input
                  id="donorRelationship"
                  placeholder="e.g., Sibling, Parent, Unrelated"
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

            <div className="space-y-2">
              <Label htmlFor="donorGender">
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="space-y-2">
                <Label htmlFor="donorEmail" className="text-sm">
                  Email ID
                </Label>
                <Input
                  id="donorEmail"
                  type="email"
                  placeholder="donor@example.com"
                  value={formData.donorEmail}
                  onChange={(e) => handleChange("donorEmail", e.target.value)}
                  maxLength={100}
                  className="h-9 sm:h-10 text-sm"
                />
                {errors.donorEmail && (
                  <p className="text-xs sm:text-sm text-red-500 mt-1">
                    {errors.donorEmail}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="donorContact" className="text-sm">
                  Contact Number
                </Label>
                <div className="flex items-center">
                  <span className="inline-flex items-center px-2 sm:px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500 text-xs sm:text-sm h-9 sm:h-10">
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
              <span>Hospital & Doctor Details</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 sm:space-y-6 p-4 sm:p-6">
            <div className="space-y-2">
              <Label htmlFor="doctorName">
              Doctor's Name
              </Label>
              <Input
                id="doctorName"
                placeholder="Enter doctor's full name"
                value={formData.doctorName}
                onChange={(e) => handleChange("doctorName", e.target.value)}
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
                onChange={(e) => handleChange("hospitalName", e.target.value)}
                maxLength={100}
              />
              {errors.hospitalName && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.hospitalName}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="hospitalContact">
              Doctor Contact Number
              </Label>
              <div className="flex items-center">
                  <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500 text-sm h-10">
                    +91
                  </span>
                <Input
                  id="hospitalContact"
                  type="tel"
                  placeholder="1112345678"
                  value={formData.hospitalContact}
                  onChange={(e) =>
                    handleChange("hospitalContact", e.target.value)
                  }
                  maxLength={10}
                  className="rounded-l-none"
                />
              </div>
              {errors.hospitalContact && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.hospitalContact}
                </p>
              )}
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

        {/* Nominee Details (Removed as requested)
            Keeping the previous UI code commented instead of deleting.
        */}
        {/*
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              Nominee Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            // ... nominee fields were here ...
          </CardContent>
        </Card>
        */}

        {/* Patient Attendant Details */}
        </div>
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
              <Label htmlFor="attendantName">
                Attendant Name
              </Label>
              <Input
                id="attendantName"
                placeholder="Enter attendant's full name"
                value={formData.attendantName}
                onChange={(e) => handleChange("attendantName", e.target.value)}
                maxLength={100}
              />
              {errors.attendantName && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.attendantName}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="space-y-2">
                <Label htmlFor="attendantContact" className="text-sm">
                  Contact Number
                </Label>
                <div className="flex items-center">
                  <span className="inline-flex items-center px-2 sm:px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500 text-xs sm:text-sm h-9 sm:h-10">
                    +91
                  </span>
                  <Input
                    id="attendantContact"
                    type="tel"
                    placeholder="9876543210"
                    value={formData.attendantContact}
                    onChange={(e) =>
                      handleChange("attendantContact", e.target.value)
                    }
                    maxLength={10}
                    className="rounded-l-none h-9 sm:h-10 text-sm"
                  />
                </div>
                {errors.attendantContact && (
                  <p className="text-xs sm:text-sm text-red-500 mt-1">
                    {errors.attendantContact}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="attendantRelationship" className="text-sm">
                  Relationship with Patient
                </Label>
                <Input
                  id="attendantRelationship"
                  placeholder="e.g., Family Member, Friend"
                  value={formData.attendantRelationship}
                  onChange={(e) =>
                    handleChange("attendantRelationship", e.target.value)
                  }
                  maxLength={100}
                />
                {errors.attendantRelationship && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.attendantRelationship}
                  </p>
                )}
              </div>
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
                placeholder="Describe patient's current medical condition, diagnosis, and relevant medical history"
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
              <Label className="text-sm">
                Upload Medical Records
              </Label>
              <input
                type="file"
                id="medicalRecordsUpload"
                accept=".pdf,.jpg,.jpeg,.png"
                multiple
                onChange={handleMedicalRecordsChange}
                className="hidden"
                disabled={detailsLoading || externalLoading}
              />
              <div 
                className="border-2 border-dashed border-border rounded-lg p-4 sm:p-6 text-center hover:border-primary/50 transition-colors cursor-pointer"
                onClick={() => document.getElementById('medicalRecordsUpload')?.click()}
              >
                <Upload className="h-6 w-6 sm:h-8 sm:w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-xs sm:text-sm text-muted-foreground mb-2 sm:mb-3">
                  Upload patient's medical records, test reports, and prescriptions
                </p>
                <Button type="button" variant="outline" size="sm" disabled={detailsLoading || externalLoading} className="h-8 text-xs sm:text-sm">
                  <Upload className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
                  Browse Files
                </Button>
              </div>
              {/* Display existing medical records */}
              {medicalRecordsPreviews.length > 0 && (
                <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded">
                  <p className="text-sm text-green-800 mb-2">
                    <FileText className="h-4 w-4 inline mr-1" />
                    {editMode ? "Current Medical Records:" : "Existing Records:"}
                  </p>
                  {medicalRecordsPreviews.map((record, index) => (
                    <div key={index} className="flex items-center justify-between py-1">
                      {record.startsWith('http') ? (
                        <a 
                          href={record} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 underline text-sm flex-1"
                        >
                          View Medical Record {index + 1}
                        </a>
                      ) : (
                        <p className="text-xs text-green-700 flex-1">{record}</p>
                      )}
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveExistingMedicalRecord(index)}
                        className="text-red-500 hover:text-red-700"
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              {/* Display new uploaded files */}
              {medicalRecordsFiles.length > 0 && (
                <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded">
                  <p className="text-sm text-blue-800 mb-2">
                    <Upload className="h-4 w-4 inline mr-1" />
                    New Files to Upload:
                  </p>
                  {medicalRecordsFiles.map((file, index) => (
                    <div key={index} className="flex items-center justify-between py-1">
                      <p className="text-xs text-blue-700 flex-1">{file.name}</p>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveMedicalRecord(index)}
                        className="text-red-500 hover:text-red-700"
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              {editMode && medicalRecordsPreviews.length > 0 && (
                <p className="text-xs text-muted-foreground mt-2">
                  You can upload additional files or remove existing ones
                </p>
              )}
              {errors.medicalRecords && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.medicalRecords}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Part B - Additional Details */}
        </div>
        <div className={activeTab === "part-b" ? "" : "hidden"}>
        <Card className="border-0 shadow-sm">
          <CardHeader className="bg-indigo-500/5 border-b p-3 sm:p-4 lg:p-6">
            <CardTitle className="flex items-center gap-2 text-indigo-600 text-sm sm:text-base lg:text-lg">
              <ClipboardEdit className="h-4 w-4 sm:h-5 sm:w-5" />
              <span className="truncate">Part B - Additional Doctor & Hospital Details</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 sm:space-y-6 p-4 sm:p-6">
            <div className="space-y-2">
              <Label htmlFor="partBDoctorName">
                Doctor Name
              </Label>
              <Input
                id="partBDoctorName"
                placeholder="Enter doctor's full name"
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="space-y-2">
                <Label htmlFor="partBDoctorMobile" className="text-sm">
                  Doctor Mobile Number
                </Label>
                <div className="flex items-center">
                  <span className="inline-flex items-center px-2 sm:px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500 text-xs sm:text-sm h-9 sm:h-10">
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
                    className="rounded-l-none h-9 sm:h-10 text-sm"
                  />
                </div>
                {errors.partBDoctorMobile && (
                  <p className="text-xs sm:text-sm text-red-500 mt-1">
                    {errors.partBDoctorMobile}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="partBLandline" className="text-sm">Landline Number</Label>
                <Input
                  id="partBLandline"
                  placeholder="011 1234 5678"
                  value={formData.partBLandline}
                  onChange={(e) =>
                    handleChange("partBLandline", e.target.value)
                  }
                  maxLength={15}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>
                Doctor Address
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

            <div className="space-y-2">
              <Label htmlFor="partBHospitalName">
                Hospital Name
              </Label>
              <Input
                id="partBHospitalName"
                placeholder="Enter hospital name"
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
              <Label>
                Hospital Address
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

            <div className="space-y-2">
              <Label htmlFor="partBHospitalContact" className="text-sm">
                Hospital Contact Details
              </Label>
              <div className="flex items-center">
                  <span className="inline-flex items-center px-2 sm:px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500 text-xs sm:text-sm h-9 sm:h-10">
                    +91
                  </span>
                <Input
                  id="partBHospitalContact"
                  type="tel"
                  placeholder="1112345678"
                  value={formData.partBHospitalContact}
                  onChange={(e) =>
                    handleChange("partBHospitalContact", e.target.value)
                  }
                  maxLength={10}
                  className="rounded-l-none h-9 sm:h-10 text-sm"
                />
              </div>
              {errors.partBHospitalContact && (
                <p className="text-xs sm:text-sm text-red-500 mt-1">
                  {errors.partBHospitalContact}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="isPickupDropSame">
                Is pickup & Drop location same?
              </Label>
              <Select
                value={formData.isPickupDropSame}
                onValueChange={(value) =>
                  handleSelectChange("isPickupDropSame", value)
                }
              >
                <SelectTrigger id="isPickupDropSame">
                  <SelectValue placeholder="Select option" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="yes">Yes</SelectItem>
                  <SelectItem value="no">No</SelectItem>
                </SelectContent>
              </Select>
              {errors.isPickupDropSame && (
                <p className="text-sm text-red-500 mt-1">
                  {errors.isPickupDropSame}
                </p>
              )}
            </div>

            {formData.isPickupDropSame === "no" && (
              <div className="space-y-2 animate-fade-in">
                <Label>
                  Address of the Pickup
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
          <div className={`flex flex-col sm:flex-row sm:items-center gap-3 ${isEditMode ? "justify-end" : "justify-between"}`}>
            {!isEditMode && (
            <div className="flex-1 min-w-0">
              <div className="flex items-start space-x-2 sm:space-x-3">
                <Checkbox
                  id="terms"
                  checked={termsAccepted}
                  onCheckedChange={(checked) => {
                    setTermsAccepted(checked as boolean);
                    clearError("terms");
                  }}
                  className="mt-0.5"
                />
                <div className="space-y-0.5">
                  <Label
                    htmlFor="terms"
                    className="text-xs sm:text-sm font-medium leading-none cursor-pointer peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    I accept the terms and conditions{" "}
                    <span className="text-red-500">*</span>
                  </Label>
                  <p className="text-[11px] sm:text-xs text-muted-foreground">
                    I hereby declare that all the information provided above is
                    true and accurate to the best of my knowledge. I consent to
                    the processing of this data for medical treatment purposes.
                  </p>
                </div>
              </div>
              {errors.terms && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.terms}
                </p>
              )}
            </div>
            )}
            <Button
              type="submit"
              disabled={!isMandatoryComplete}
              className="w-full sm:w-64 h-10 text-sm shrink-0"
            >
              {isEditMode ? "Update Patient" : "Enroll Patient & Continue"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
