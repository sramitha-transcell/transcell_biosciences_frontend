import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useDispatch } from "react-redux";
import { createHospital } from "@/redux/Action/action";
import type { AppDispatch } from "@/redux/store";
import {
  validatePhone,
  validateEmail,
  validateName,
  validateRequired,
  validateMinLength,
  ValidationMessages,
  extractAPIErrorMessage
} from "@/lib/validation";

export default function CreateHospital() {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formData, setFormData] = useState({
    hospital_name: "",
    streetNo: "",
    block: "",
    area: "",
    city: "",
    state: "",
    pincode: "",
    departments: "",
    doctor_name: "",
    doctor_email: "",
    hospital_primary_phone: "",
    hospital_alternate_phone: "",
    doctor_primary_phone: "",
    doctor_alternate_phone: "",
    hospital_email: "",
  });

  const clearError = (field: string) => {
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const setError = (field: string, message: string) => {
    setErrors((prev) => ({ ...prev, [field]: message }));
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!validateName(formData.hospital_name)) {
      newErrors.hospital_name = ValidationMessages.name;
    }

    if (!validateMinLength(formData.streetNo, 1) && !validateMinLength(formData.block, 1) && !validateMinLength(formData.area, 1) && !validateMinLength(formData.city, 1) && !validateMinLength(formData.state, 1) && !validateMinLength(formData.pincode, 1)) {
      newErrors.streetNo = "All hospital address fields are required";
    }

    // All other fields are optional - only validate if provided
    if (formData.departments && formData.departments.trim() !== '' && !validateMinLength(formData.departments, 2)) {
      newErrors.departments = ValidationMessages.minLength(2);
    }

    if (formData.doctor_name && formData.doctor_name.trim() !== '' && !validateName(formData.doctor_name)) {
      newErrors.doctor_name = ValidationMessages.name;
    }

    if (formData.doctor_email && formData.doctor_email.trim() !== '' && !validateEmail(formData.doctor_email)) {
      newErrors.doctor_email = ValidationMessages.email;
    }

    // Hospital email is mandatory
    if (!validateEmail(formData.hospital_email)) {
      newErrors.hospital_email = ValidationMessages.email;
    }

    if (formData.hospital_primary_phone && formData.hospital_primary_phone.trim() !== '' && !validatePhone(formData.hospital_primary_phone)) {
      newErrors.hospital_primary_phone = ValidationMessages.phone;
    }

    if (formData.hospital_alternate_phone && formData.hospital_alternate_phone.trim() !== '' && !validatePhone(formData.hospital_alternate_phone)) {
      newErrors.hospital_alternate_phone = ValidationMessages.phone;
    }

    if (formData.doctor_primary_phone && formData.doctor_primary_phone.trim() !== '' && !validatePhone(formData.doctor_primary_phone)) {
      newErrors.doctor_primary_phone = ValidationMessages.phone;
    }

    if (formData.doctor_alternate_phone && formData.doctor_alternate_phone.trim() !== '' && !validatePhone(formData.doctor_alternate_phone)) {
      newErrors.doctor_alternate_phone = ValidationMessages.phone;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast({
        title: "Validation Error",
        description: "Please fix the errors in the form",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Set isAdminCreated flag to true for full hospital creation
      const hospitalData = {
        ...formData,
        hospital_address: {
          street_no: formData.streetNo,
          block: formData.block,
          area: formData.area,
          city: formData.city,
          state: formData.state,
          postal_code: formData.pincode,
          full_address: `${formData.streetNo} ${formData.block} ${formData.area} ${formData.city} ${formData.state} ${formData.pincode}`.trim(),
        },
        isAdminCreated: true
      };

      const response = await (dispatch(createHospital(hospitalData)) as any);

      toast({
        title: "Success",
        description: response?.meta?.message || "Hospital created successfully",
      });
      navigate("/settings/hospitals");
    } catch (error: any) {
      const errorMessage = extractAPIErrorMessage(error);
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    clearError(name);
  };

  return (
    <div className="p-3 sm:p-4 lg:p-8 space-y-4 sm:space-y-6 animate-fade-in">
      {/* Breadcrumb */}
      <div className="text-xs sm:text-sm text-muted-foreground">
        <Link to="/settings" className="hover:text-foreground">Settings</Link> &gt; 
        <Link to="/settings/hospitals" className="hover:text-foreground"> Hospitals</Link> &gt; 
        <span className="text-foreground font-medium"> Create</span>
      </div>

      {/* Header */}
      <div className="flex items-start sm:items-center gap-3 sm:gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="h-8 w-8 sm:h-10 sm:w-10 shrink-0">
          <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
        </Button>
        <div>
          <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-foreground">Create Hospital</h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">Add a new hospital</p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
        {/* Hospital Information */}
        <Card>
          <CardHeader className="p-3 sm:p-4 lg:p-6">
            <CardTitle className="text-sm sm:text-base lg:text-lg">Hospital Information</CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 lg:p-6 pt-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="space-y-1.5 sm:space-y-2 sm:col-span-2">
                <Label htmlFor="hospital_name" className="text-xs sm:text-sm">Hospital Name <span className="text-red-500">*</span></Label>
                <Input
                  id="hospital_name"
                  name="hospital_name"
                  value={formData.hospital_name}
                  onChange={handleChange}
                  onBlur={() => {
                    if (formData.hospital_name && !validateName(formData.hospital_name)) {
                      setError("hospital_name", ValidationMessages.name);
                    }
                  }}
                  required
                  placeholder="Enter hospital name"
                  className={`h-9 sm:h-10 text-sm ${errors.hospital_name ? "border-red-500" : ""}`}
                />
                {errors.hospital_name && (
                  <p className="text-xs sm:text-sm text-red-500">{errors.hospital_name}</p>
                )}
              </div>

              <div className="space-y-1.5 sm:space-y-2 sm:col-span-2">
                <Label htmlFor="streetNo" className="text-xs sm:text-sm">Street No. <span className="text-red-500">*</span></Label>
                <Input
                  id="streetNo"
                  name="streetNo"
                  value={formData.streetNo}
                  onChange={handleChange}
                  placeholder="Enter street number"
                  maxLength={100}
                  className={`h-9 sm:h-10 text-sm ${errors.streetNo ? "border-red-500" : ""}`}
                />
                {errors.streetNo && (
                  <p className="text-xs sm:text-sm text-red-500">{errors.streetNo}</p>
                )}
              </div>
              
              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="block" className="text-xs sm:text-sm">Block <span className="text-red-500">*</span></Label>
                <Input
                  id="block"
                  name="block"
                  value={formData.block}
                  onChange={handleChange}
                  placeholder="Enter block/sector"
                  maxLength={50}
                  className={`h-9 sm:h-10 text-sm ${errors.block ? "border-red-500" : ""}`}
                />
                {errors.block && (
                  <p className="text-xs sm:text-sm text-red-500">{errors.block}</p>
                )}
              </div>
              
              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="area" className="text-xs sm:text-sm">Area <span className="text-red-500">*</span></Label>
                <Input
                  id="area"
                  name="area"
                  value={formData.area}
                  onChange={handleChange}
                  placeholder="Enter area/locality"
                  maxLength={100}
                  className={`h-9 sm:h-10 text-sm ${errors.area ? "border-red-500" : ""}`}
                />
                {errors.area && (
                  <p className="text-xs sm:text-sm text-red-500">{errors.area}</p>
                )}
              </div>
              
              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="city" className="text-xs sm:text-sm">City <span className="text-red-500">*</span></Label>
                <Input
                  id="city"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="Enter city"
                  maxLength={50}
                  className={`h-9 sm:h-10 text-sm ${errors.city ? "border-red-500" : ""}`}
                />
                {errors.city && (
                  <p className="text-xs sm:text-sm text-red-500">{errors.city}</p>
                )}
              </div>
              
              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="state" className="text-xs sm:text-sm">State <span className="text-red-500">*</span></Label>
                <Input
                  id="state"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  placeholder="Enter state"
                  maxLength={50}
                  className={`h-9 sm:h-10 text-sm ${errors.state ? "border-red-500" : ""}`}
                />
                {errors.state && (
                  <p className="text-xs sm:text-sm text-red-500">{errors.state}</p>
                )}
              </div>
              
              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="pincode" className="text-xs sm:text-sm">Pincode <span className="text-red-500">*</span></Label>
                <Input
                  id="pincode"
                  name="pincode"
                  value={formData.pincode}
                  onChange={handleChange}
                  placeholder="6-digit pincode"
                  maxLength={6}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  className={`h-9 sm:h-10 text-sm ${errors.pincode ? "border-red-500" : ""}`}
                />
                {errors.pincode && (
                  <p className="text-xs sm:text-sm text-red-500">{errors.pincode}</p>
                )}
              </div>

              <div className="space-y-1.5 sm:space-y-2 sm:col-span-2">
                <Label htmlFor="departments" className="text-xs sm:text-sm">Departments</Label>
                <Input
                  id="departments"
                  name="departments"
                  value={formData.departments}
                  onChange={handleChange}
                  placeholder="e.g., Cardiology, Neurology, Orthopedics"
                  className={`h-9 sm:h-10 text-sm ${errors.departments ? "border-red-500" : ""}`}
                />
                {errors.departments && (
                  <p className="text-xs sm:text-sm text-red-500">{errors.departments}</p>
                )}
              </div>

              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="hospital_email" className="text-xs sm:text-sm">Hospital Email <span className="text-red-500">*</span></Label>
                <Input
                  id="hospital_email"
                  name="hospital_email"
                  type="email"
                  value={formData.hospital_email}
                  onChange={handleChange}
                  onBlur={() => {
                    if (formData.hospital_email && !validateEmail(formData.hospital_email)) {
                      setError("hospital_email", ValidationMessages.email);
                    }
                  }}
                  required
                  placeholder="hospital@example.com"
                  className={`h-9 sm:h-10 text-sm ${errors.hospital_email ? "border-red-500" : ""}`}
                />
                {errors.hospital_email && (
                  <p className="text-xs sm:text-sm text-red-500">{errors.hospital_email}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Hospital Contact Numbers */}
        <Card>
          <CardHeader className="p-3 sm:p-4 lg:p-6">
            <CardTitle className="text-sm sm:text-base lg:text-lg">Hospital Contact Numbers</CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 lg:p-6 pt-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="hospital_primary_phone" className="text-xs sm:text-sm">Primary Phone</Label>
                <Input
                  id="hospital_primary_phone"
                  name="hospital_primary_phone"
                  value={formData.hospital_primary_phone}
                  onChange={handleChange}
                  onBlur={() => {
                    if (formData.hospital_primary_phone && !validatePhone(formData.hospital_primary_phone)) {
                      setError("hospital_primary_phone", ValidationMessages.phone);
                    }
                  }}
                  placeholder="10-digit number"
                  maxLength={10}
                  className={`h-9 sm:h-10 text-sm ${errors.hospital_primary_phone ? "border-red-500" : ""}`}
                />
                {errors.hospital_primary_phone && (
                  <p className="text-xs sm:text-sm text-red-500">{errors.hospital_primary_phone}</p>
                )}
              </div>

              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="hospital_alternate_phone" className="text-xs sm:text-sm">Alternate Phone</Label>
                <Input
                  id="hospital_alternate_phone"
                  name="hospital_alternate_phone"
                  value={formData.hospital_alternate_phone}
                  onChange={handleChange}
                  onBlur={() => {
                    if (formData.hospital_alternate_phone && !validatePhone(formData.hospital_alternate_phone)) {
                      setError("hospital_alternate_phone", ValidationMessages.phone);
                    }
                  }}
                  placeholder="10-digit number"
                  maxLength={10}
                  className={`h-9 sm:h-10 text-sm ${errors.hospital_alternate_phone ? "border-red-500" : ""}`}
                />
                {errors.hospital_alternate_phone && (
                  <p className="text-xs sm:text-sm text-red-500">{errors.hospital_alternate_phone}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Doctor Information */}
        <Card>
          <CardHeader className="p-3 sm:p-4 lg:p-6">
            <CardTitle className="text-sm sm:text-base lg:text-lg">Doctor Information</CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 lg:p-6 pt-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="doctor_name" className="text-xs sm:text-sm">Doctor Name</Label>
                <Input
                  id="doctor_name"
                  name="doctor_name"
                  value={formData.doctor_name}
                  onChange={handleChange}
                  onBlur={() => {
                    if (formData.doctor_name && !validateName(formData.doctor_name)) {
                      setError("doctor_name", ValidationMessages.name);
                    }
                  }}
                  placeholder="Dr. Full Name"
                  className={`h-9 sm:h-10 text-sm ${errors.doctor_name ? "border-red-500" : ""}`}
                />
                {errors.doctor_name && (
                  <p className="text-xs sm:text-sm text-red-500">{errors.doctor_name}</p>
                )}
              </div>

              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="doctor_email" className="text-xs sm:text-sm">Doctor Email</Label>
                <Input
                  id="doctor_email"
                  name="doctor_email"
                  type="email"
                  value={formData.doctor_email}
                  onChange={handleChange}
                  onBlur={() => {
                    if (formData.doctor_email && !validateEmail(formData.doctor_email)) {
                      setError("doctor_email", ValidationMessages.email);
                    }
                  }}
                  placeholder="doctor@example.com"
                  className={`h-9 sm:h-10 text-sm ${errors.doctor_email ? "border-red-500" : ""}`}
                />
                {errors.doctor_email && (
                  <p className="text-xs sm:text-sm text-red-500">{errors.doctor_email}</p>
                )}
              </div>

              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="doctor_primary_phone" className="text-xs sm:text-sm">Doctor Primary Phone</Label>
                <Input
                  id="doctor_primary_phone"
                  name="doctor_primary_phone"
                  value={formData.doctor_primary_phone}
                  onChange={handleChange}
                  onBlur={() => {
                    if (formData.doctor_primary_phone && !validatePhone(formData.doctor_primary_phone)) {
                      setError("doctor_primary_phone", ValidationMessages.phone);
                    }
                  }}
                  placeholder="10-digit number"
                  maxLength={10}
                  className={`h-9 sm:h-10 text-sm ${errors.doctor_primary_phone ? "border-red-500" : ""}`}
                />
                {errors.doctor_primary_phone && (
                  <p className="text-xs sm:text-sm text-red-500">{errors.doctor_primary_phone}</p>
                )}
              </div>

              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="doctor_alternate_phone" className="text-xs sm:text-sm">Doctor Alternate Phone</Label>
                <Input
                  id="doctor_alternate_phone"
                  name="doctor_alternate_phone"
                  value={formData.doctor_alternate_phone}
                  onChange={handleChange}
                  onBlur={() => {
                    if (formData.doctor_alternate_phone && !validatePhone(formData.doctor_alternate_phone)) {
                      setError("doctor_alternate_phone", ValidationMessages.phone);
                    }
                  }}
                  placeholder="10-digit number"
                  maxLength={10}
                  className={`h-9 sm:h-10 text-sm ${errors.doctor_alternate_phone ? "border-red-500" : ""}`}
                />
                {errors.doctor_alternate_phone && (
                  <p className="text-xs sm:text-sm text-red-500">{errors.doctor_alternate_phone}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
          <Button type="submit" disabled={isSubmitting} className="h-9 sm:h-10 text-sm">
            {isSubmitting ? "Creating..." : "Create Hospital"}
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate(-1)} className="h-9 sm:h-10 text-sm">
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
