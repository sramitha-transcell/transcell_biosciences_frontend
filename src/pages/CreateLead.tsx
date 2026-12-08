import { useState, useEffect, useMemo } from "react";
import { useNavigate, Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { useDispatch, useSelector } from "react-redux";
import { createScellcareLead, getScellcareLead, updateScellcareLead, listHospitals, createHospital } from "@/redux/Action/action";
import type { AppDispatch } from "@/redux/store";
import type { RootState } from "@/redux/Reducer/root-reducer";
import type { Hospital } from "@/services/types/hospital";
import { useState as useStateHook } from "react";

export default function CreateLead() {
  const navigate = useNavigate();
  const { id } = useParams();
  const dispatch = useDispatch<AppDispatch>();
  
  // User role detection - same approach as ScellCare component
  const userRole = useMemo(() => {
    try {
      const storedUser = localStorage.getItem("auth_user") || sessionStorage.getItem("auth_user");
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        return parsedUser?.role && typeof parsedUser.role === 'object' ? parsedUser.role.code : parsedUser?.role;
      }
      return null;
    } catch (error) {
      console.error("Error parsing user from storage:", error);
      return null;
    }
  }, []);

  const isAdmin = userRole === "ADMIN" || userRole === "MASTER";
  console.log("Final userRole:", userRole);
  console.log("Is admin:", isAdmin);
  
  // Hospital related state
  const hospitalList = useSelector((state: RootState) => state.hospital.list);
  const hospitalLoading = useSelector((state: RootState) => state.hospital.loading);
  const [hospitalSearch, setHospitalSearch] = useState("");
  const [selectedHospital, setSelectedHospital] = useState<string>("");
  const [showNewHospitalForm, setShowNewHospitalForm] = useState(false);
  const [isHospitalAdminCreated, setIsHospitalAdminCreated] = useState<boolean | null>(null);
  const [hasInitialHospital, setHasInitialHospital] = useState(false);
  
  const [isSubmitting, setIsSubmitting] = useStateHook(false);
  const [isLoading, setIsLoading] = useState(!!id); // Loading if edit mode
  const [formData, setFormData] = useState({
    motherName: "",
    motherDob: "",
    motherAge: "",
    fatherName: "",
    fatherDob: "",
    fatherAge: "",
    contactNumber: "",
    alternateContact: "",
    email: "",
    streetNo: "",
    block: "",
    area: "",
    city: "",
    state: "",
    pincode: "",
    deliveryDueDate: "",
    hospitalInfo: {
      name: "",
      streetNo: "",
      block: "",
      area: "",
      city: "",
      state: "",
      pincode: "",
      phone: "",
      email: "",
    },
    leadType: "",
    teleCallingRequired: "",
    isDirectEnrollment: false,
    enrollmentDate: "",
    clientUniqueId: "",
    leadUniqueId: "",
    remarks: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Fetch hospitals on component mount
  useEffect(() => {
    dispatch(listHospitals({ per_page: -1 }) as any);
  }, [dispatch]);

  // Hospital selection handler
  const handleHospitalSelect = (value: string) => {
    if (value === "other") {
      setShowNewHospitalForm(true);
      setSelectedHospital("");
      setIsHospitalAdminCreated(null);
      // Clear hospital fields when switching to new hospital form
      setFormData(prev => ({
        ...prev,
        hospitalInfo: {
          name: "",
          streetNo: "",
          block: "",
          area: "",
          city: "",
          state: "",
          pincode: "",
          phone: "",
          email: "",
          departments: "",
          doctorName: "",
          doctorEmail: "",
          hospitalAlternatePhone: "",
          doctorPrimaryPhone: "",
          doctorAlternatePhone: "",
        }
      }));
    } else {
      setShowNewHospitalForm(false);
      setSelectedHospital(value);
      
      // Find selected hospital and populate form
      const hospital = hospitalList?.find((h: any) => String(h.id) === value);
      if (hospital) {
        setIsHospitalAdminCreated(hospital.isAdminCreated || false);
        setFormData(prev => ({
          ...prev,
          hospitalInfo: {
            name: hospital.hospital_name || "",
            streetNo: hospital.hospital_address?.street_no || "",
            block: hospital.hospital_address?.block || "",
            area: hospital.hospital_address?.area || "",
            city: hospital.hospital_address?.city || "",
            state: hospital.hospital_address?.state || "",
            pincode: hospital.hospital_address?.postal_code || "",
            phone: hospital.hospital_primary_phone || "",
            email: hospital.hospital_email || "",
          }
        }));
      }
    }
  };

  // Handle creating a new hospital
  const handleCreateHospital = async () => {
    // Clear previous errors
    setErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors.hospitalName;
      delete newErrors.hospitalAddress;
      delete newErrors.hospitalEmail;
      delete newErrors.hospitalPhone;
      return newErrors;
    });

    // Validate required fields
    const newErrors: Record<string, string> = {};
    
    if (!formData.hospitalInfo.name.trim()) {
      newErrors.hospitalName = "Hospital name is required";
    }
    
    if (!formData.hospitalInfo.streetNo.trim() && !formData.hospitalInfo.block.trim() && !formData.hospitalInfo.area.trim() && !formData.hospitalInfo.city.trim() && !formData.hospitalInfo.state.trim() && !formData.hospitalInfo.pincode.trim()) {
      newErrors.hospitalAddress = "All hospital address fields are required";
    }
    
    if (!formData.hospitalInfo.email.trim()) {
      newErrors.hospitalEmail = "Hospital email is required";
    } else if (!validateEmail(formData.hospitalInfo.email)) {
      newErrors.hospitalEmail = "Invalid hospital email address";
    }
    
    // Phone is optional - only validate if provided
    if (formData.hospitalInfo.phone && !validatePhone(formData.hospitalInfo.phone)) {
      newErrors.hospitalPhone = "Phone number must be exactly 10 digits";
    }

    // If there are validation errors, set them and return
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      const hospitalData: Partial<Hospital> = {
        hospital_name: formData.hospitalInfo.name,
        hospital_address: {
          street_no: formData.hospitalInfo.streetNo,
          block: formData.hospitalInfo.block,
          area: formData.hospitalInfo.area,
          city: formData.hospitalInfo.city,
          state: formData.hospitalInfo.state,
          postal_code: formData.hospitalInfo.pincode,
        },
        hospital_email: formData.hospitalInfo.email || "",
        hospital_primary_phone: formData.hospitalInfo.phone || "",
        isAdminCreated: false, // Mark as minimally created
      };

      const response = await dispatch(createHospital(hospitalData as any) as any);
      
      if (response?.data) {
        toast.success("Hospital created successfully");
        setShowNewHospitalForm(false);
        setSelectedHospital(String(response.data.id));
        
        // Refresh hospital list
        dispatch(listHospitals({ per_page: -1 }) as any);
        
        // Clear any hospital-related errors
        setErrors(prev => {
          const newErrors = { ...prev };
          delete newErrors.hospitalName;
          delete newErrors.hospitalAddress;
          delete newErrors.hospitalPhone;
          delete newErrors.hospitalEmail;
          return newErrors;
        });
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to create hospital");
    }
  };

  // Fetch lead data if in edit mode
  useEffect(() => {
    const fetchLeadData = async () => {
      if (!id) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const response = await (dispatch(getScellcareLead(id)) as any);
        const leadData = response.data;

        if (leadData) {
          const initialHasHospital = Boolean(leadData.hospital_info?.name);
          setHasInitialHospital(initialHasHospital);

          // Check if the hospital info exists and find if it's admin created
          let hospitalAdminStatus = false;
          let selectedHospitalId = "";
          if (leadData.hospital_info?.name) {
            const hospital = hospitalList?.find((h: any) => 
              h.hospital_name === leadData.hospital_info.name
            );
            if (hospital) {
              hospitalAdminStatus = hospital.isAdminCreated || false;
              selectedHospitalId = String(hospital.id);
              setSelectedHospital(selectedHospitalId);
            }
          }
          
          setIsHospitalAdminCreated(hospitalAdminStatus);
          
          // Get hospital data if found, otherwise use lead data
          let hospitalData = null;
          if (selectedHospitalId) {
            hospitalData = hospitalList?.find((h: any) => String(h.id) === selectedHospitalId);
          }
          
          setFormData({
            motherName: leadData.mother_name || "",
            motherDob: leadData.mother_dob || "",
            motherAge: leadData.mother_age || "",
            fatherName: leadData.father_name || "",
            fatherDob: leadData.father_dob || "",
            fatherAge: leadData.father_age || "",
            contactNumber: leadData.mobile_number || "",
            alternateContact: leadData.alternate_number || "",
            email: leadData.email || "",
            streetNo: leadData.address?.street_no || "",
            block: leadData.address?.block || "",
            area: leadData.address?.area || "",
            city: leadData.address?.city || "",
            state: leadData.address?.state || "",
            pincode: leadData.address?.postal_code || "",
            deliveryDueDate: leadData.delivery_due_date || "",
            hospitalInfo: {
              name: hospitalData?.hospital_name || leadData.hospital_info?.name || "",
              streetNo: hospitalData?.hospital_address?.street_no || leadData.hospital_info?.streetNo || leadData.hospital_info?.street_no || "",
              block: hospitalData?.hospital_address?.block || leadData.hospital_info?.block || "",
              area: hospitalData?.hospital_address?.area || leadData.hospital_info?.area || "",
              city: hospitalData?.hospital_address?.city || leadData.hospital_info?.city || "",
              state: hospitalData?.hospital_address?.state || leadData.hospital_info?.state || "",
              pincode: hospitalData?.hospital_address?.postal_code || leadData.hospital_info?.pincode || leadData.hospital_info?.postal_code || "",
              phone: hospitalData?.hospital_primary_phone || leadData.hospital_info?.phone || "",
              email: hospitalData?.hospital_email || leadData.hospital_info?.email || "",
            },
            leadType: leadData.lead_type || "",
            teleCallingRequired: leadData.tele_calling_required || "",
            isDirectEnrollment: !!leadData.is_direct_enrollment,
            enrollmentDate: leadData.enrollment_date || "",
            clientUniqueId: leadData.client_unique_id || "",
            leadUniqueId: leadData.lead_unique_id || "",
            remarks: leadData.remarks || "",
          });
        }
      } catch (error: any) {
        console.error("Failed to fetch lead:", error);
        toast.error("Failed to load lead data");
        navigate(-1);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLeadData();
  }, [id, dispatch, navigate]);

  // Sync selectedHospital once hospitalList finishes loading in edit mode
  useEffect(() => {
    if (!id || selectedHospital || showNewHospitalForm || !formData.hospitalInfo.name || !hospitalList?.length) {
      return;
    }
    const matchingHospital = hospitalList.find(
      (h: any) => h.hospital_name === formData.hospitalInfo.name
    );
    if (matchingHospital) {
      setSelectedHospital(String(matchingHospital.id));
      setIsHospitalAdminCreated(matchingHospital.isAdminCreated || false);
    }
  }, [id, hospitalList, formData.hospitalInfo.name, selectedHospital, showNewHospitalForm]);

  // Validation functions
  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePhone = (phone: string) => {
    // Check if exactly 10 digits and all are numbers
    return /^\d{10}$/.test(phone);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isSubmitting) return;

    const newErrors: Record<string, string> = {};

    // Mother's Information
    if (!formData.motherName.trim()) {
      newErrors.motherName = "Mother name is required";
    } else if (formData.motherName.length > 100) {
      newErrors.motherName = "Mother name must be 100 characters or less";
    }

    if (!formData.motherDob) {
      // Mother DOB is now optional
    }

    if (!formData.motherAge) {
      // Mother age is now optional
    } else if (
      isNaN(Number(formData.motherAge)) ||
      Number(formData.motherAge) < 15 ||
      Number(formData.motherAge) > 99
    ) {
      newErrors.motherAge = "Age must be a valid number (15-99)";
    }

    // Father's Information
    if (!formData.fatherName.trim()) {
      newErrors.fatherName = "Father/Husband name is required";
    } else if (formData.fatherName.length > 100) {
      newErrors.fatherName = "Father/Husband name must be 100 characters or less";
    }

    if (!formData.fatherDob) {
      // Father DOB is now optional
    }

    if (!formData.fatherAge) {
      // Father age is now optional
    } else if (
      isNaN(Number(formData.fatherAge)) ||
      Number(formData.fatherAge) < 15 ||
      Number(formData.fatherAge) > 99
    ) {
      newErrors.fatherAge = "Age must be a valid number (15-99)";
    }

    // Contact Information
    if (!formData.contactNumber.trim()) {
      newErrors.contactNumber = "Contact number is required";
    } else if (!validatePhone(formData.contactNumber)) {
      newErrors.contactNumber = "Phone number must be exactly 10 digits";
    }

    if (formData.alternateContact && !validatePhone(formData.alternateContact)) {
      newErrors.alternateContact = "Phone number must be exactly 10 digits";
    }

    if (!formData.email.trim()) {
      // Email is now optional
    } else if (!validateEmail(formData.email)) {
      newErrors.email = "Invalid email address";
    }

    // Address validation - all address fields are now optional
    if (formData.streetNo && formData.streetNo.length > 100) {
      newErrors.streetNo = "Street number must be 100 characters or less";
    }

    if (formData.block && formData.block.length > 50) {
      newErrors.block = "Block must be 50 characters or less";
    }

    if (formData.area && formData.area.length > 100) {
      newErrors.area = "Area must be 100 characters or less";
    }

    if (formData.city && formData.city.length > 50) {
      newErrors.city = "City must be 50 characters or less";
    }

    if (formData.state && formData.state.length > 50) {
      newErrors.state = "State must be 50 characters or less";
    }

    if (formData.pincode && !/^\d{6}$/.test(formData.pincode)) {
      newErrors.pincode = "Pincode must be 6 digits";
    }

    if (!formData.deliveryDueDate) {
      newErrors.deliveryDueDate = "Delivery due date is required";
    }

    // Hospital Information validation - Hospital is now optional
    // No validation required for hospital selection
    
    // For new hospital form, validate required fields
    if (showNewHospitalForm) {
      if (!formData.hospitalInfo.name.trim()) {
        newErrors.hospitalName = "Hospital name is required";
      } else if (formData.hospitalInfo.name.length > 100) {
        newErrors.hospitalName = "Hospital name must be 100 characters or less";
      }

      if (!formData.hospitalInfo.streetNo.trim() && !formData.hospitalInfo.block.trim() && !formData.hospitalInfo.area.trim() && !formData.hospitalInfo.city.trim() && !formData.hospitalInfo.state.trim() && !formData.hospitalInfo.pincode.trim()) {
        newErrors.hospitalAddress = "All hospital address fields are required";
      }

      if (formData.hospitalInfo.pincode && !/^\d{6}$/.test(formData.hospitalInfo.pincode)) {
        newErrors.hospitalAddress = "Hospital pincode must be 6 digits";
      }

      if (!formData.hospitalInfo.email.trim()) {
        newErrors.hospitalEmail = "Hospital email is required";
      } else if (!validateEmail(formData.hospitalInfo.email)) {
        newErrors.hospitalEmail = "Invalid hospital email address";
      }

      // Phone is optional - only validate if provided
      if (formData.hospitalInfo.phone && !validatePhone(formData.hospitalInfo.phone)) {
        newErrors.hospitalPhone = "Phone number must be exactly 10 digits";
      }
    }

    // Lead Details
    if (!formData.leadType) {
      newErrors.leadType = "Lead type is required";
    }

    if (!formData.teleCallingRequired) {
      newErrors.teleCallingRequired = "Tele calling status is required";
    }

    if (typeof formData.isDirectEnrollment !== "boolean") {
      newErrors.isDirectEnrollment = "Direct enrollment selection is required";
    }

    // if (formData.teleCallingRequired === "no" && !formData.enrollmentDate) {
    //   newErrors.enrollmentDate =
    //     "Enrollment date is required when tele calling is not required";
    // }

    if (formData.remarks && formData.remarks.length > 500) {
      newErrors.remarks = "Remarks must be 500 characters or less";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      toast.error("Please fill in all required fields correctly");
      return;
    }

    setIsSubmitting(true);

    try {
      const trimmedClientUniqueId = formData.clientUniqueId.trim();
      const trimmedLeadUniqueId = formData.leadUniqueId.trim();
      const hasHospitalInfo = Boolean(
        formData.hospitalInfo.name?.trim() ||
        formData.hospitalInfo.phone?.trim() ||
        formData.hospitalInfo.email?.trim() ||
        formData.hospitalInfo.streetNo?.trim() ||
        formData.hospitalInfo.block?.trim() ||
        formData.hospitalInfo.area?.trim() ||
        formData.hospitalInfo.city?.trim() ||
        formData.hospitalInfo.state?.trim() ||
        formData.hospitalInfo.pincode?.trim()
      );

      // Prepare payload according to backend schema
      const payload = {
        mother_name: formData.motherName,
        mother_dob: formData.motherDob,
        mother_age: formData.motherAge,
        father_name: formData.fatherName,
        father_dob: formData.fatherDob,
        father_age: formData.fatherAge,
        mobile_number: formData.contactNumber,
        alternate_number: formData.alternateContact || undefined,
        email: formData.email,
        address: formData.streetNo || formData.block || formData.area || formData.city || formData.state || formData.pincode ? {
          street_no: formData.streetNo || undefined,
          block: formData.block || undefined,
          area: formData.area || undefined,
          city: formData.city || undefined,
          state: formData.state || undefined,
          postal_code: formData.pincode || undefined,
        } : undefined,
        delivery_due_date: formData.deliveryDueDate,
        hospital_info: (selectedHospital || showNewHospitalForm || hasHospitalInfo) ? formData.hospitalInfo : undefined,
        lead_type: formData.leadType as 'in-person' | 'social-media' | 'referral' | 'other',
        tele_calling_required: formData.teleCallingRequired as 'yes' | 'no',
        is_direct_enrollment: formData.isDirectEnrollment,
        enrollment_date: formData.enrollmentDate || undefined,
        ...(trimmedClientUniqueId ? { client_unique_id: trimmedClientUniqueId } : {}),
        ...(trimmedLeadUniqueId ? { lead_unique_id: trimmedLeadUniqueId } : {}),
        remarks: formData.remarks || undefined,
      };

      let response;
      if (id) {
        // Edit mode - update existing lead
        response = await (dispatch(updateScellcareLead(id, payload)) as any);
        toast.success(response.meta.message || "Lead updated successfully!");
      } else {
        // Create mode - create new lead
        response = await (dispatch(createScellcareLead(payload)) as any);
        toast.success(response.meta.message || "Lead created successfully!");
      }
      
      navigate(-1);
    } catch (error: any) {
      const errorMessage = error?.message || `Failed to ${id ? 'update' : 'create'} lead. Please try again.`;
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    // Clear error for this field
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }

    let processedValue = value;

    // Auto-format phone numbers: only allow 10 digits
    if (
      name === "contactNumber" ||
      name === "alternateContact" ||
      name === "hospitalInfo.phone" ||
      name === "hospitalInfo.hospitalAlternatePhone" ||
      name === "hospitalInfo.doctorPrimaryPhone" ||
      name === "hospitalInfo.doctorAlternatePhone"
    ) {
      const digitsOnly = value.replace(/\D/g, "");
      processedValue = digitsOnly.substring(0, 10); // Only store max 10 digits
    }

    // Handle nested object properties for hospitalInfo
    if (name.startsWith("hospitalInfo.")) {
      const fieldName = name.split(".")[1];
      setFormData((prev) => ({
        ...prev,
        hospitalInfo: {
          ...prev.hospitalInfo,
          [fieldName]: processedValue,
        },
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: processedValue,
      }));
    }

    // Auto-calculate age from DOB
    if (name === "motherDob" || name === "fatherDob") {
      if (value) {
        const birthDate = new Date(value);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (
          monthDiff < 0 ||
          (monthDiff === 0 && today.getDate() < birthDate.getDate())
        ) {
          age--;
        }
        const ageField = name === "motherDob" ? "motherAge" : "fatherAge";
        setFormData((prev) => ({
          ...prev,
          [name]: value,
          [ageField]: age.toString(),
        }));
        // Clear age error if DOB is filled
        if (errors[ageField]) {
            setErrors((prev) => ({ ...prev, [ageField]: "" }));
        }
      } else {
        // Clear age if DOB is cleared
        const ageField = name === "motherDob" ? "motherAge" : "fatherAge";
        setFormData((prev) => ({
          ...prev,
          [name]: value,
          [ageField]: "",
        }));
      }
    }
  };

  const handleSelectChange = (name: string, value: string) => {
    // Clear error for this field
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  if (isLoading) {
    return (
      <div className="p-4 lg:p-8 space-y-6 animate-fade-in">
        <div className="flex items-center justify-center h-[60vh]">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-muted-foreground">Loading lead data...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-8 space-y-6 animate-fade-in">
      {/* Breadcrumb */}
      <div className="text-sm text-muted-foreground">
        <Link to="/scellcare" className="hover:text-foreground">
          ScellCare
        </Link>{" "}
        &gt; Lead List &gt;{" "}
        <span className="text-foreground font-medium">{id ? 'Edit Lead' : 'Create Lead'}</span>
      </div>

      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to="/scellcare">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
            {id ? 'Edit Lead' : 'Create New Lead'}
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-1">
            {id ? 'Update lead information' : 'Add a new lead to the system'}
          </p>
        </div>
      </div>

      {/* Form */}
      <Card className="mx-auto">
        <CardHeader>
          <CardTitle>Lead Information</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Parents Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Mother's Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="motherName">
                    Mother Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="motherName"
                    name="motherName"
                    value={formData.motherName}
                    onChange={handleChange}
                    placeholder="Enter mother's name"
                    maxLength={100}
                    className={errors.motherName ? "border-red-500" : ""}
                    disabled={!!id && !isAdmin} // Disabled in edit mode for non-admin users
                  />
                  {errors.motherName && (
                    <p className="text-sm text-red-500 mt-1">{errors.motherName}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="motherDob">
                    Date of Birth
                  </Label>
                  <Input
                    id="motherDob"
                    name="motherDob"
                    type="date"
                    value={formData.motherDob}
                    onChange={handleChange}
                    max={new Date().toISOString().split('T')[0]}
                    className={errors.motherDob ? "border-red-500" : ""}
                    disabled={!!id && !isAdmin} // Disabled in edit mode for non-admin users
                  />
                  {errors.motherDob && (
                    <p className="text-sm text-red-500 mt-1">{errors.motherDob}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="motherAge">
                    Age in Years
                  </Label>
                  <Input
                    id="motherAge"
                    name="motherAge"
                    type="number"
                    value={formData.motherAge}
                    onChange={handleChange}
                    readOnly
                    placeholder="Auto-calculated"
                    min="1"
                    max="99"
                    className={`bg-gray-50 ${errors.motherAge ? "border-red-500" : ""}`}
                    disabled={!!id && !isAdmin} // Disabled in edit mode for non-admin users
                  />
                  {errors.motherAge && (
                    <p className="text-sm text-red-500 mt-1">{errors.motherAge}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold">
                Father's/Husband's Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fatherName">
                    Father Name/Husband Name{" "}
                    <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="fatherName"
                    name="fatherName"
                    value={formData.fatherName}
                    onChange={handleChange}
                    placeholder="Enter father's/husband's name"
                    maxLength={100}
                    className={errors.fatherName ? "border-red-500" : ""}
                    disabled={!!id && !isAdmin} // Disabled in edit mode for non-admin users
                  />
                  {errors.fatherName && (
                    <p className="text-sm text-red-500 mt-1">{errors.fatherName}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fatherDob">
                    Date of Birth
                  </Label>
                  <Input
                    id="fatherDob"
                    name="fatherDob"
                    type="date"
                    value={formData.fatherDob}
                    onChange={handleChange}
                    max={new Date().toISOString().split('T')[0]}
                    className={errors.fatherDob ? "border-red-500" : ""}
                    disabled={!!id && !isAdmin} // Disabled in edit mode for non-admin users
                  />
                  {errors.fatherDob && (
                    <p className="text-sm text-red-500 mt-1">{errors.fatherDob}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fatherAge">
                    Age in Years
                  </Label>
                  <Input
                    id="fatherAge"
                    name="fatherAge"
                    type="number"
                    value={formData.fatherAge}
                    readOnly
                    placeholder="Auto-calculated"
                    min="1"
                    max="99"
                    className={`bg-gray-50 ${errors.fatherAge ? "border-red-500" : ""}`}
                    disabled={!!id && !isAdmin} // Disabled in edit mode for non-admin users
                  />
                  {errors.fatherAge && (
                    <p className="text-sm text-red-500 mt-1">{errors.fatherAge}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Contact Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Contact Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="contactNumber">
                    Contact Number <span className="text-red-500">*</span>
                  </Label>
                  <div className="flex items-center">
                    <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500 text-sm h-10">
                      +91
                    </span>
                    <Input
                      id="contactNumber"
                      name="contactNumber"
                      type="tel"
                      value={formData.contactNumber}
                      onChange={handleChange}
                      placeholder="Enter 10-digit mobile number"
                      maxLength={10}
                      className={`rounded-l-none ${
                        errors.contactNumber ? "border-red-500" : ""
                      }`}
                      disabled={!!id && !isAdmin} // Disabled in edit mode for non-admin users
                    />
                  </div>
                  {errors.contactNumber && (
                    <p className="text-sm text-red-500 mt-1">
                      {errors.contactNumber}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="alternateContact">
                    Alternate Contact Details
                  </Label>
                  <div className="flex items-center">
                    <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500 text-sm h-10">
                      +91
                    </span>
                    <Input
                      id="alternateContact"
                      name="alternateContact"
                      type="tel"
                      value={formData.alternateContact}
                      onChange={handleChange}
                      placeholder="Enter alternate mobile number"
                      maxLength={10}
                      className={`rounded-l-none ${
                        errors.alternateContact ? "border-red-500" : ""
                      }`}
                      disabled={!!id && !isAdmin} // Disabled in edit mode for non-admin users
                    />
                  </div>
                  {errors.alternateContact && (
                    <p className="text-sm text-red-500 mt-1">
                      {errors.alternateContact}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">
                    Email Id
                  </Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="email@example.com"
                    className={errors.email ? "border-red-500" : ""}
                    disabled={!!id && !isAdmin} // Disabled in edit mode for non-admin users
                  />
                  {errors.email && (
                    <p className="text-sm text-red-500 mt-1">{errors.email}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="deliveryDueDate">
                    Delivery Due Date <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="deliveryDueDate"
                    name="deliveryDueDate"
                    type="date"
                    value={formData.deliveryDueDate}
                    onChange={handleChange}
                    className={errors.deliveryDueDate ? "border-red-500" : ""}
                    disabled={!!id && !isAdmin} // Disabled in edit mode for non-admin users
                  />
                  {errors.deliveryDueDate && (
                    <p className="text-sm text-red-500 mt-1">
                      {errors.deliveryDueDate}
                    </p>
                  )}
                </div>
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="address">
                  Address for Communication 
                </Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="streetNo">Street No.</Label>
                    <Input
                      id="streetNo"
                      name="streetNo"
                      value={formData.streetNo}
                      onChange={handleChange}
                      placeholder="Enter street number"
                      maxLength={100}
                      className={errors.streetNo ? "border-red-500" : ""}
                    />
                    {errors.streetNo && (
                      <p className="text-sm text-red-500 mt-1">{errors.streetNo}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="block">Block</Label>
                    <Input
                      id="block"
                      name="block"
                      value={formData.block}
                      onChange={handleChange}
                      placeholder="Enter block/sector"
                      maxLength={50}
                      className={errors.block ? "border-red-500" : ""}
                    />
                    {errors.block && (
                      <p className="text-sm text-red-500 mt-1">{errors.block}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="area">Area</Label>
                    <Input
                      id="area"
                      name="area"
                      value={formData.area}
                      onChange={handleChange}
                      placeholder="Enter area/locality"
                      maxLength={100}
                      className={errors.area ? "border-red-500" : ""}
                    />
                    {errors.area && (
                      <p className="text-sm text-red-500 mt-1">{errors.area}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      placeholder="Enter city"
                      maxLength={50}
                      className={errors.city ? "border-red-500" : ""}
                    />
                    {errors.city && (
                      <p className="text-sm text-red-500 mt-1">{errors.city}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="state">State</Label>
                    <Input
                      id="state"
                      name="state"
                      value={formData.state}
                      onChange={handleChange}
                      placeholder="Enter state"
                      maxLength={50}
                      className={errors.state ? "border-red-500" : ""}
                    />
                    {errors.state && (
                      <p className="text-sm text-red-500 mt-1">{errors.state}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pincode">Pincode</Label>
                    <Input
                      id="pincode"
                      name="pincode"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={formData.pincode}
                      onChange={handleChange}
                      placeholder="Enter pincode"
                      maxLength={6}
                      className={errors.pincode ? "border-red-500" : ""}
                    />
                    {errors.pincode && (
                      <p className="text-sm text-red-500 mt-1">{errors.pincode}</p>
                    )}
                  </div>
                </div>
                {errors.streetNo && (
                  <p className="text-sm text-red-500 mt-1">{errors.streetNo}</p>
                )}
              </div>
            </div>

            {/* Hospital Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Hospital Information</h3>
              
              {/* Hospital Selection Dropdown */}
              <div className="space-y-2">
                <Label htmlFor="hospitalSelect">
                  Select Hospital
                </Label>
                <Select 
                  value={selectedHospital} 
                  onValueChange={handleHospitalSelect}
                  disabled={!!id && !isAdmin && hasInitialHospital} // Allow non-admin users to add hospital details in edit mode if none existed initially
                >
                  <SelectTrigger className={errors.hospitalName ? "border-red-500" : ""}>
                    <SelectValue placeholder="Search and select hospital..." />
                  </SelectTrigger>
                  <SelectContent>
                    <div className="p-2 sticky top-0 bg-white">
                      <Input
                        placeholder="Search hospital name..."
                        value={hospitalSearch}
                        onChange={(e) => setHospitalSearch(e.target.value)}
                        className="h-8"
                      />
                    </div>
                    <SelectItem value="other">+ Create New Hospital</SelectItem>
                    {hospitalLoading && (
                      <SelectItem value="loading" disabled>Loading...</SelectItem>
                    )}
                    {!hospitalLoading && hospitalList?.length === 0 && (
                      <SelectItem value="none" disabled>No hospitals found</SelectItem>
                    )}
                    {!hospitalLoading && hospitalList
                      ?.filter((hospital: any) => 
                        hospital.hospital_name.toLowerCase().includes(hospitalSearch.toLowerCase())
                      )
                      ?.map((hospital: any) => (
                        <SelectItem key={hospital.id} value={String(hospital.id)}>
                          {hospital.hospital_name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
                {errors.hospitalName && (
                  <p className="text-sm text-red-500 mt-1">{errors.hospitalName}</p>
                )}
              </div>

              {/* New Hospital Form - Only show when "Other" is selected */}
              {showNewHospitalForm && (
                <div className="space-y-4 p-4 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50">
                  <h4 className="text-md font-semibold text-gray-700">Create New Hospital</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="hospitalName">
                        Hospital Name <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="hospitalName"
                        name="hospitalInfo.name"
                        value={formData.hospitalInfo.name}
                        onChange={handleChange}
                        placeholder="Enter hospital name"
                        maxLength={100}
                        className={errors.hospitalName ? "border-red-500" : ""}
                      />
                      {errors.hospitalName && (
                        <p className="text-sm text-red-500 mt-1">{errors.hospitalName}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="hospitalPhone">
                        Phone Number
                      </Label>
                      <div className="flex items-center">
                        <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500 text-sm h-10">
                          +91
                        </span>
                        <Input
                          id="hospitalPhone"
                          name="hospitalInfo.phone"
                          type="tel"
                          value={formData.hospitalInfo.phone}
                          onChange={handleChange}
                          placeholder="9876543210"
                          maxLength={10}
                          className={`rounded-l-none ${errors.hospitalPhone ? "border-red-500" : ""}`}
                        />
                      </div>
                      {errors.hospitalPhone && (
                        <p className="text-sm text-red-500 mt-1">{errors.hospitalPhone}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="hospitalEmail">
                        Email Address <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="hospitalEmail"
                        name="hospitalInfo.email"
                        type="email"
                        value={formData.hospitalInfo.email}
                        onChange={handleChange}
                        placeholder="hospital@example.com"
                        className={errors.hospitalEmail ? "border-red-500" : ""}
                      />
                      {errors.hospitalEmail && (
                        <p className="text-sm text-red-500 mt-1">{errors.hospitalEmail}</p>
                      )}
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="hospitalStreetNo">Street No. <span className="text-red-500">*</span></Label>
                      <Input
                        id="hospitalStreetNo"
                        name="hospitalInfo.streetNo"
                        value={formData.hospitalInfo.streetNo}
                        onChange={handleChange}
                        placeholder="Enter street number"
                        maxLength={100}
                        className={errors.hospitalAddress ? "border-red-500" : ""}
                      />
                      {errors.hospitalAddress && (
                        <p className="text-sm text-red-500 mt-1">{errors.hospitalAddress}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="hospitalBlock">Block <span className="text-red-500">*</span></Label>
                      <Input
                        id="hospitalBlock"
                        name="hospitalInfo.block"
                        value={formData.hospitalInfo.block}
                        onChange={handleChange}
                        placeholder="Enter block/sector"
                        maxLength={50}
                        className={errors.hospitalAddress ? "border-red-500" : ""}
                      />
                      {errors.hospitalAddress && (
                        <p className="text-sm text-red-500 mt-1">{errors.hospitalAddress}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="hospitalArea">Area <span className="text-red-500">*</span></Label>
                      <Input
                        id="hospitalArea"
                        name="hospitalInfo.area"
                        value={formData.hospitalInfo.area}
                        onChange={handleChange}
                        placeholder="Enter area/locality"
                        maxLength={100}
                        className={errors.hospitalAddress ? "border-red-500" : ""}
                      />
                      {errors.hospitalAddress && (
                        <p className="text-sm text-red-500 mt-1">{errors.hospitalAddress}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="hospitalCity">City <span className="text-red-500">*</span></Label>
                      <Input
                        id="hospitalCity"
                        name="hospitalInfo.city"
                        value={formData.hospitalInfo.city}
                        onChange={handleChange}
                        placeholder="Enter city"
                        maxLength={50}
                        className={errors.hospitalAddress ? "border-red-500" : ""}
                      />
                      {errors.hospitalAddress && (
                        <p className="text-sm text-red-500 mt-1">{errors.hospitalAddress}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="hospitalState">State <span className="text-red-500">*</span></Label>
                      <Input
                        id="hospitalState"
                        name="hospitalInfo.state"
                        value={formData.hospitalInfo.state}
                        onChange={handleChange}
                        placeholder="Enter state"
                        maxLength={50}
                        className={errors.hospitalAddress ? "border-red-500" : ""}
                      />
                      {errors.hospitalAddress && (
                        <p className="text-sm text-red-500 mt-1">{errors.hospitalAddress}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="hospitalPincode">Pincode <span className="text-red-500">*</span></Label>
                      <Input
                        id="hospitalPincode"
                        name="hospitalInfo.pincode"
                        value={formData.hospitalInfo.pincode}
                        onChange={handleChange}
                        placeholder="6-digit pincode"
                        maxLength={6}
                        inputMode="numeric"
                        pattern="[0-9]*"
                        className={errors.hospitalAddress ? "border-red-500" : ""}
                      />
                      {errors.hospitalAddress && (
                        <p className="text-sm text-red-500 mt-1">{errors.hospitalAddress}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowNewHospitalForm(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="button"
                      onClick={handleCreateHospital}
                      disabled={!formData.hospitalInfo.name.trim()}
                    >
                      Create Hospital
                    </Button>
                  </div>
                </div>
              )}

              {/* Hospital Fields - Always read-only */}
              {selectedHospital && !showNewHospitalForm && (
                <div className="p-4 border rounded-lg bg-gray-50 border-gray-200">
                  <h4 className="text-md font-semibold mb-4 text-gray-800">
                    Selected Hospital (Read-Only)
                  </h4>
                  
                  {/* Minimal fields - always shown */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div className="space-y-2">
                      <Label htmlFor="hospitalName">Hospital Name</Label>
                      <Input
                        id="hospitalName"
                        name="hospitalInfo.name"
                        value={formData.hospitalInfo.name}
                        onChange={handleChange}
                        placeholder="Enter hospital name"
                        maxLength={100}
                        readOnly={true}
                        className="bg-gray-50"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="hospitalPhone">Hospital Phone</Label>
                      <div className="flex items-center">
                        <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500 text-sm h-10">
                          +91
                        </span>
                        <Input
                          id="hospitalPhone"
                          name="hospitalInfo.phone"
                          type="tel"
                          value={formData.hospitalInfo.phone}
                          onChange={handleChange}
                          placeholder="9876543210"
                          maxLength={10}
                          readOnly={true}
                          className="rounded-l-none bg-gray-50"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="hospitalEmail">Hospital Email</Label>
                      <Input
                        id="hospitalEmail"
                        name="hospitalInfo.email"
                        type="email"
                        value={formData.hospitalInfo.email}
                        onChange={handleChange}
                        placeholder="hospital@example.com"
                        readOnly={true}
                        className="bg-gray-50"
                      />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="hospitalStreetNo">Street No. <span className="text-red-500">*</span></Label>
                      <Input
                        id="hospitalStreetNo"
                        name="hospitalInfo.streetNo"
                        value={formData.hospitalInfo.streetNo}
                        onChange={handleChange}
                        placeholder="Enter street number"
                        maxLength={100}
                        readOnly={true}
                        className="bg-gray-50"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="hospitalBlock">Block <span className="text-red-500">*</span></Label>
                      <Input
                        id="hospitalBlock"
                        name="hospitalInfo.block"
                        value={formData.hospitalInfo.block}
                        onChange={handleChange}
                        placeholder="Enter block/sector"
                        maxLength={50}
                        readOnly={true}
                        className="bg-gray-50"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="hospitalArea">Area <span className="text-red-500">*</span></Label>
                      <Input
                        id="hospitalArea"
                        name="hospitalInfo.area"
                        value={formData.hospitalInfo.area}
                        onChange={handleChange}
                        placeholder="Enter area/locality"
                        maxLength={100}
                        readOnly={true}
                        className="bg-gray-50"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="hospitalCity">City <span className="text-red-500">*</span></Label>
                      <Input
                        id="hospitalCity"
                        name="hospitalInfo.city"
                        value={formData.hospitalInfo.city}
                        onChange={handleChange}
                        placeholder="Enter city"
                        maxLength={50}
                        readOnly={true}
                        className="bg-gray-50"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="hospitalState">State <span className="text-red-500">*</span></Label>
                      <Input
                        id="hospitalState"
                        name="hospitalInfo.state"
                        value={formData.hospitalInfo.state}
                        onChange={handleChange}
                        placeholder="Enter state"
                        maxLength={50}
                        readOnly={true}
                        className="bg-gray-50"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="hospitalPincode">Pincode <span className="text-red-500">*</span></Label>
                      <Input
                        id="hospitalPincode"
                        name="hospitalInfo.pincode"
                        value={formData.hospitalInfo.pincode}
                        onChange={handleChange}
                        placeholder="6-digit pincode"
                        maxLength={6}
                        inputMode="numeric"
                        pattern="[0-9]*"
                        readOnly={true}
                        className="bg-gray-50"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Lead Details */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Lead Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="leadType">
                    Lead Type <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={formData.leadType}
                    onValueChange={(value) =>
                      handleSelectChange("leadType", value)
                    }
                    disabled={!!id && !isAdmin} // Disabled in edit mode for non-admin users
                  >
                    <SelectTrigger
                      className={errors.leadType ? "border-red-500" : ""}
                    >
                      <SelectValue placeholder="Select lead type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="in-person">
                        In person counseling
                      </SelectItem>
                      <SelectItem value="social-media">Social media</SelectItem>
                      <SelectItem value="referral">Referral</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.leadType && (
                    <p className="text-sm text-red-500 mt-1">{errors.leadType}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label>
                    Direct Enrollment <span className="text-red-500">*</span>
                  </Label>
                  <RadioGroup
                    value={formData.isDirectEnrollment ? "yes" : "no"}
                    onValueChange={(value) =>
                      setFormData((prev) => {
                        const isDirectEnrollment = value === "yes";
                        return {
                          ...prev,
                          isDirectEnrollment,
                          teleCallingRequired: isDirectEnrollment ? "no" : prev.teleCallingRequired,
                        };
                      })
                    }
                    disabled={!!id}
                    className="flex items-center gap-6 pt-2"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="yes" id="isDirectEnrollmentYes" />
                      <Label htmlFor="isDirectEnrollmentYes">Yes</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="no" id="isDirectEnrollmentNo" />
                      <Label htmlFor="isDirectEnrollmentNo">No</Label>
                    </div>
                  </RadioGroup>
                  {!!id && (
                    <p className="text-xs text-muted-foreground">
                      Direct enrollment cannot be edited after lead creation.
                    </p>
                  )}
                  {errors.isDirectEnrollment && (
                    <p className="text-sm text-red-500 mt-1">{errors.isDirectEnrollment}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="teleCallingRequired">
                    Tele Calling Required <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={formData.teleCallingRequired}
                    onValueChange={(value) =>
                      handleSelectChange("teleCallingRequired", value)
                    }
                    disabled={!!id && !isAdmin} // Disabled in edit mode for non-admin users
                  >
                    <SelectTrigger
                      className={
                        errors.teleCallingRequired ? "border-red-500" : ""
                      }
                    >
                      <SelectValue placeholder="Select option" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="yes" disabled={formData.isDirectEnrollment}>Yes</SelectItem>
                      <SelectItem value="no">No</SelectItem>
                    </SelectContent>
                  </Select>
                  {formData.isDirectEnrollment && (
                    <p className="text-xs text-muted-foreground">
                      Tele calling is locked to "No" when direct enrollment is selected.
                    </p>
                  )}
                  {errors.teleCallingRequired && (
                    <p className="text-sm text-red-500 mt-1">
                      {errors.teleCallingRequired}
                    </p>
                  )}
                </div>
                {/* {formData.teleCallingRequired === "no" && (
                  <div className="space-y-2">
                    <Label htmlFor="enrollmentDate">
                      Enrollment Date <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="enrollmentDate"
                      name="enrollmentDate"
                      type="date"
                      value={formData.enrollmentDate}
                      onChange={handleChange}
                      className={errors.enrollmentDate ? "border-red-500" : ""}
                    />
                    {errors.enrollmentDate && (
                      <p className="text-sm text-red-500 mt-1">
                        {errors.enrollmentDate}
                      </p>
                    )}
                  </div>
                )} */}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="leadUniqueId">Lead Unique ID</Label>
                  <Input
                    id="leadUniqueId"
                    name="leadUniqueId"
                    value={formData.leadUniqueId}
                    onChange={handleChange}
                    placeholder="Enter lead unique ID"
                    disabled={!!id && !isAdmin}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="clientUniqueId">Client Unique ID</Label>
                  <Input
                    id="clientUniqueId"
                    name="clientUniqueId"
                    value={formData.clientUniqueId}
                    onChange={handleChange}
                    placeholder="Enter client unique ID"
                    disabled={!!id && !isAdmin}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="remarks">Remarks (if any)</Label>
                <Textarea
                  id="remarks"
                  name="remarks"
                  value={formData.remarks}
                  onChange={handleChange}
                  placeholder="Enter any additional remarks"
                  rows={3}
                  maxLength={500}
                  className={errors.remarks ? "border-red-500" : ""}
                  disabled={!!id && !isAdmin} // Disabled in edit mode for non-admin users
                />
                {errors.remarks && (
                  <p className="text-sm text-red-500 mt-1">{errors.remarks}</p>
                )}
                <p className="text-xs text-muted-foreground">
                  {formData.remarks.length}/500 characters
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <Button
                type="submit"
                className="w-full sm:w-auto sm:min-w-[140px]"
                disabled={isSubmitting}
              >
                {isSubmitting ? (id ? "Updating..." : "Saving...") : (id ? "Update Lead" : "Save Lead")}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full sm:w-auto sm:min-w-[140px]"
                onClick={() => navigate(-1)}
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
