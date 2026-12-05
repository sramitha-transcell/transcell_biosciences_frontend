import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, User, Phone, Mail, Calendar, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { AddressInput } from "@/components/AddressInput";
import { addressToFormFields, formFieldsToAddress, parseStringAddress } from "@/lib/addressUtils";
import { toast } from "sonner";
import type {
  CreatePregenClientPayload,
  PregenClient,
  PregenAddress,
} from "@/services/types";
import { getStagePath } from "./workflowConfig";
import { PregenWorkflowTabs } from "./PregenWorkflowTabs";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/redux/store";
import {
  clearSelectedPregenClient,
  createPregenClient,
  getPregenClient,
  updatePregenClient,
} from "@/redux/Action/action";

type FormData = {
  firstName: string;
  middleName: string;
  lastName: string;
  dob: string;
  gender: string;
  mobileNumber: string;
  alternateNumber: string;
  email: string;
  address: PregenAddress;
};

type FormErrors = {
  [key: string]: string;
};

const DEFAULT_FORM: FormData = {
  firstName: "",
  middleName: "",
  lastName: "",
  dob: "",
  gender: "",
  mobileNumber: "",
  alternateNumber: "",
  email: "",
  address: {
    street_no: "",
    block: "",
    area: "",
    city: "",
    state: "",
    pincode: "",
  },
};

const normalizePhone = (value?: string) =>
  value ? value.replace(/^\+?91/, "").replace(/\D/g, "") : "";

const formatPhone = (value?: string) => {
  if (!value) return undefined;
  const digitsOnly = value.replace(/\D/g, "");
  if (!digitsOnly) return undefined;
  if (digitsOnly.startsWith("91") && digitsOnly.length === 12) {
    return `+${digitsOnly}`;
  }
  if (digitsOnly.startsWith("91") && digitsOnly.length === 10) {
    return `+${digitsOnly}`;
  }
  if (digitsOnly.startsWith("91") && digitsOnly.length > 12) {
    return `+${digitsOnly.slice(0, 12)}`;
  }
  return digitsOnly.startsWith("+91")
    ? digitsOnly
    : `+91${digitsOnly.slice(-10)}`;
};

export default function ClientEnrollment() {
  const navigate = useNavigate();
  const location = useLocation();
  const isStandaloneEdit = location.pathname.endsWith("/edit");
  const isWorkflowChild = location.pathname.startsWith("/pregen/workflow/");
  const { id: routeId } = useParams<{ id: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const { selected, selectedId, detailsLoading, error: pregenError } = useSelector(
    (state: RootState) => state.pregen
  );
  const [searchParams] = useSearchParams();
  const clientId = routeId || searchParams.get("id");
  const isEditing = Boolean(clientId);

  const [formData, setFormData] = useState<FormData>(DEFAULT_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSaving, setIsSaving] = useState(false);

  const clientResponse =
    clientId && selected && String(selected.id) === clientId ? selected : null;
  const isClientLoading =
    Boolean(clientId) &&
    detailsLoading &&
    (!selectedId || String(selectedId) === clientId ? !clientResponse : true);

  useEffect(() => {
    if (clientId) {
      if (!isWorkflowChild || !clientResponse) {
        dispatch(getPregenClient(clientId));
      }
    } else {
      dispatch(clearSelectedPregenClient());
    }
  }, [dispatch, clientId, isWorkflowChild, clientResponse]);

  useEffect(() => {
    if (!clientResponse) return;
    setFormData({
      firstName: clientResponse.first_name || "",
      middleName: clientResponse.middle_name || "",
      lastName: clientResponse.last_name || "",
      dob: clientResponse.dob
        ? new Date(clientResponse.dob).toISOString().split("T")[0]
        : "",
      gender: clientResponse.gender || "",
      mobileNumber: normalizePhone(clientResponse.mobile_number),
      alternateNumber: normalizePhone(clientResponse.alternate_number),
      email: clientResponse.email || "",
      address: clientResponse.address 
        ? clientResponse.address 
        : DEFAULT_FORM.address,
    });
  }, [clientResponse]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    let processedValue = value;
    if (name === "mobileNumber" || name === "alternateNumber") {
      processedValue = value.replace(/\D/g, "");
    }
    setFormData((prev) => ({
      ...prev,
      [name]: processedValue,
    }));
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({
        ...prev,
        [name]: undefined,
      }));
    }
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({
        ...prev,
        [name]: undefined,
      }));
    }
  };

  const handleAddressChange = (address: PregenAddress) => {
    setFormData((prev) => ({
      ...prev,
      address,
    }));
    // Clear all address-related errors
    const addressFields = ['street_no', 'block', 'area', 'city', 'state', 'pincode'];
    setErrors((prev) => {
      const newErrors = { ...prev };
      addressFields.forEach(field => {
        delete newErrors[field as keyof FormErrors];
      });
      return newErrors;
    });
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    const phoneRegex = /^\d{10}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const pincodeRegex = /^\d{6}$/;

    if (!formData.firstName) {
      newErrors.firstName = "First name is required.";
    } else if (formData.firstName.length > 100) {
      newErrors.firstName = "First name cannot exceed 100 characters.";
    }

    if (!formData.lastName) {
      newErrors.lastName = "Last name is required.";
    } else if (formData.lastName.length > 100) {
      newErrors.lastName = "Last name cannot exceed 100 characters.";
    }

    if (formData.middleName && formData.middleName.length > 100) {
      newErrors.middleName = "Middle name cannot exceed 100 characters.";
    }

    if (!formData.dob) {
      newErrors.dob = "Date of birth is required.";
    }

    if (!formData.mobileNumber) {
      newErrors.mobileNumber = "Mobile number is required.";
    } else if (!phoneRegex.test(formData.mobileNumber)) {
      newErrors.mobileNumber = "Mobile number must be 10 digits.";
    }

    if (
      formData.alternateNumber &&
      !phoneRegex.test(formData.alternateNumber)
    ) {
      newErrors.alternateNumber = "Alternate number must be 10 digits.";
    }

    if (formData.email && !emailRegex.test(formData.email)) {
      newErrors.email = "Please enter a valid email address.";
    }

    // Validate address fields - only format validation, not required
    if (formData.address.pincode && !pincodeRegex.test(formData.address.pincode)) {
      newErrors['address_pincode'] = "Pincode must be exactly 6 digits.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      toast.error("Please correct the errors in the form.");
      return;
    }

    const payload: CreatePregenClientPayload = {
      first_name: formData.firstName.trim(),
      middle_name: formData.middleName.trim() || undefined,
      last_name: formData.lastName.trim(),
      dob: formData.dob ? new Date(formData.dob).toISOString() : undefined,
      gender: formData.gender || undefined,
      mobile_number: formatPhone(formData.mobileNumber) || "",
      alternate_number: formatPhone(formData.alternateNumber),
      email: formData.email.trim(),
      address: formFieldsToAddress({
        street_no: formData.address.street_no,
        block: formData.address.block,
        area: formData.address.area,
        city: formData.address.city,
        state: formData.address.state,
        pincode: formData.address.pincode,
      }) as PregenAddress,
      enrollment_step: "payment",
      status: "Payment Pending",
      source: "portal",
    };

    try {
      setIsSaving(true);
      if (isEditing && clientId) {
        await dispatch(updatePregenClient(clientId, payload) as any);
        toast.success("Client enrollment updated");
        navigate("/pregen");
      } else {
        const response = await dispatch(createPregenClient(payload) as any);
        const newId = response?.data?.id;
        toast.success("Client enrollment created");
        navigate("/pregen");
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to save enrollment details"
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (isEditing && isClientLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isEditing && pregenError && !clientResponse) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-6 space-y-4">
            <p className="text-lg font-semibold text-destructive">
              Failed to load client
            </p>
            <p className="text-sm text-muted-foreground">{pregenError}</p>
            <Button onClick={() => navigate("/pregen")}>Back to list</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className={isWorkflowChild ? "space-y-4 sm:space-y-6" : "min-h-screen bg-background p-4 lg:p-8 space-y-6 animate-fade-in"}>
      {!isWorkflowChild && (
        <>
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link to="/pregen">Pregen / TransGENID</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Client Enrollment</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          <div className="flex items-center gap-4">
            <Link to="/pregen">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
                Client Enrollment
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Genetic Counseling Workflow - Step 1 of 7
              </p>
            </div>
          </div>

          {!isStandaloneEdit && (
            <PregenWorkflowTabs activeStage="enrollment" clientId={clientId} client={clientResponse} />
          )}
        </>
      )}

      <Card className="mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5 text-primary" />
            Client Demographics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label htmlFor="firstName">
                  First Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="firstName"
                  name="firstName"
                  placeholder="Enter first name"
                  value={formData.firstName}
                  onChange={handleChange}
                  maxLength={100}
                  disabled={isSaving}
                />
                {errors.firstName && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.firstName}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="middleName">Middle Name</Label>
                <Input
                  id="middleName"
                  name="middleName"
                  placeholder="Enter middle name"
                  value={formData.middleName}
                  onChange={handleChange}
                  maxLength={100}
                  disabled={isSaving}
                />
                {errors.middleName && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.middleName}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="lastName">
                  Last Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="lastName"
                  name="lastName"
                  placeholder="Enter last name"
                  value={formData.lastName}
                  onChange={handleChange}
                  maxLength={100}
                  disabled={isSaving}
                />
                {errors.lastName && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.lastName}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="dob">
                  Date of Birth <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="dob"
                    name="dob"
                    type="date"
                    className="pl-10"
                    value={formData.dob}
                    onChange={handleChange}
                    disabled={isSaving}
                    max={new Date().toISOString().split('T')[0]}
                  />
                </div>
                {errors.dob && (
                  <p className="text-sm text-red-500 mt-1">{errors.dob}</p>
                )}
              </div>

              <div className="space-y-2 lg:col-span-2">
                <Label htmlFor="gender">
                  Gender
                </Label>
                <Select
                  value={formData.gender}
                  onValueChange={(value) => handleSelectChange("gender", value)}
                  disabled={isSaving}
                >
                  <SelectTrigger id="gender">
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
                {errors.gender && (
                  <p className="text-sm text-red-500 mt-1">{errors.gender}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="mobileNumber">
                  Mobile Number <span className="text-red-500">*</span>
                </Label>
                <div className="relative flex items-center">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" />
                  <span className="pl-10 pr-2 py-2 text-sm text-muted-foreground border border-r-0 rounded-l-md bg-muted">
                    +91
                  </span>
                  <Input
                    id="mobileNumber"
                    name="mobileNumber"
                    type="tel"
                    placeholder="XXXXXXXXXX"
                    className="rounded-l-none pl-2 flex-1 focus-visible:ring-offset-0 focus-visible:ring-1"
                    value={formData.mobileNumber}
                    onChange={handleChange}
                    maxLength={10}
                    disabled={isSaving}
                  />
                </div>
                {errors.mobileNumber && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.mobileNumber}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="alternateNumber">Alternate Number</Label>
                <div className="relative flex items-center">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" />
                  <span className="pl-10 pr-2 py-2 text-sm text-muted-foreground border border-r-0 rounded-l-md bg-muted">
                    +91
                  </span>
                  <Input
                    id="alternateNumber"
                    name="alternateNumber"
                    type="tel"
                    placeholder="XXXXXXXXXX"
                    className="rounded-l-none pl-2 flex-1 focus-visible:ring-offset-0 focus-visible:ring-1"
                    value={formData.alternateNumber}
                    onChange={handleChange}
                    maxLength={10}
                    disabled={isSaving}
                  />
                </div>
                {errors.alternateNumber && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.alternateNumber}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">
                  Email
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="email@example.com"
                    className="pl-10"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={isSaving}
                  />
                </div>
                {errors.email && (
                  <p className="text-sm text-red-500 mt-1">{errors.email}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label>
                Address
              </Label>
              <AddressInput
                address={formData.address}
                onChange={handleAddressChange}
                errors={errors}
                prefix="address"
                disabled={isSaving}
                required={false}
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t">
              <Button type="submit" className="w-full sm:flex-1" disabled={isSaving}>
                {isSaving && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Save
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

