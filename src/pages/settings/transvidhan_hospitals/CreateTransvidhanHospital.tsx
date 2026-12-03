import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Building2, MapPin, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useToast } from "@/hooks/use-toast";
import { useDispatch } from "react-redux";
import { createTransvidhanHospital } from "@/redux/Action/action";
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

export default function CreateTransvidhanHospital() {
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
    hospital_email: "",
    hospital_primary_phone: "",
    hospital_alternate_phone: "",
    departments: "",
    cd34_actual_amount: "",
    cd34_final_amount: "",
    tcr_actual_amount: "",
    tcr_final_amount: "",
    nano_100ml_amount: "",
    nano_additional_amount: "",
    micro_100ml_amount: "",
    micro_additional_amount: "",
    mini_100ml_amount: "",
    mini_additional_amount: "",
    medium_100ml_amount: "",
    medium_additional_amount: "",
    large_100ml_amount: "",
    large_additional_amount: "",
    excel_100ml_amount: "",
    excel_additional_amount: "",
    extra_100ml_amount: "",
    extra_additional_amount: "",
    whole_genome_amount: "",
    condition_specific_amount: "",
    paediatric_panel_amount: "",
    mesen_autologous_amount: "",
    mesen_allogenic_amount: "",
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

    if (!validateEmail(formData.hospital_email)) {
      newErrors.hospital_email = ValidationMessages.email;
    }

    if (!formData.hospital_primary_phone || formData.hospital_primary_phone.trim() === '' || !validatePhone(formData.hospital_primary_phone)) {
      newErrors.hospital_primary_phone = ValidationMessages.phone;
    }

    if (formData.hospital_alternate_phone && formData.hospital_alternate_phone.trim() !== '' && !validatePhone(formData.hospital_alternate_phone)) {
      newErrors.hospital_alternate_phone = ValidationMessages.phone;
    }
    
    if (formData.departments && formData.departments.trim() !== '' && !validateMinLength(formData.departments, 2)) {
      newErrors.departments = ValidationMessages.minLength(2);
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
      const transvidhanData = {
        hospital_name: formData.hospital_name,
        hospital_address: {
          street_no: formData.streetNo,
          block: formData.block,
          area: formData.area,
          city: formData.city,
          state: formData.state,
          postal_code: formData.pincode,
        },
        hospital_email: formData.hospital_email,
        hospital_primary_phone: formData.hospital_primary_phone,
        hospital_alternate_phone: formData.hospital_alternate_phone,
        departments: formData.departments,
        cd34_actual_amount: formData.cd34_actual_amount ? Number(formData.cd34_actual_amount) : undefined,
        cd34_final_amount: formData.cd34_final_amount ? Number(formData.cd34_final_amount) : undefined,
        tcr_actual_amount: formData.tcr_actual_amount ? Number(formData.tcr_actual_amount) : undefined,
        tcr_final_amount: formData.tcr_final_amount ? Number(formData.tcr_final_amount) : undefined,
        nano_100ml_amount: formData.nano_100ml_amount ? Number(formData.nano_100ml_amount) : undefined,
        nano_additional_amount: formData.nano_additional_amount ? Number(formData.nano_additional_amount) : undefined,
        micro_100ml_amount: formData.micro_100ml_amount ? Number(formData.micro_100ml_amount) : undefined,
        micro_additional_amount: formData.micro_additional_amount ? Number(formData.micro_additional_amount) : undefined,
        mini_100ml_amount: formData.mini_100ml_amount ? Number(formData.mini_100ml_amount) : undefined,
        mini_additional_amount: formData.mini_additional_amount ? Number(formData.mini_additional_amount) : undefined,
        medium_100ml_amount: formData.medium_100ml_amount ? Number(formData.medium_100ml_amount) : undefined,
        medium_additional_amount: formData.medium_additional_amount ? Number(formData.medium_additional_amount) : undefined,
        large_100ml_amount: formData.large_100ml_amount ? Number(formData.large_100ml_amount) : undefined,
        large_additional_amount: formData.large_additional_amount ? Number(formData.large_additional_amount) : undefined,
        excel_100ml_amount: formData.excel_100ml_amount ? Number(formData.excel_100ml_amount) : undefined,
        excel_additional_amount: formData.excel_additional_amount ? Number(formData.excel_additional_amount) : undefined,
        extra_100ml_amount: formData.extra_100ml_amount ? Number(formData.extra_100ml_amount) : undefined,
        extra_additional_amount: formData.extra_additional_amount ? Number(formData.extra_additional_amount) : undefined,
        whole_genome_amount: formData.whole_genome_amount ? Number(formData.whole_genome_amount) : undefined,
        condition_specific_amount: formData.condition_specific_amount ? Number(formData.condition_specific_amount) : undefined,
        paediatric_panel_amount: formData.paediatric_panel_amount ? Number(formData.paediatric_panel_amount) : undefined,
        mesen_autologous_amount: formData.mesen_autologous_amount ? Number(formData.mesen_autologous_amount) : undefined,
        mesen_allogenic_amount: formData.mesen_allogenic_amount ? Number(formData.mesen_allogenic_amount) : undefined,
      };

      const response = await (dispatch(createTransvidhanHospital(transvidhanData)) as any);

      toast({
        title: "Success",
        description: response?.meta?.message || "Transvidhan Hospital created successfully",
      });
      navigate("/settings/transvidhan-hospitals");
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
        <Link to="/settings/transvidhan-hospitals" className="hover:text-foreground"> Transvidhan Hospitals</Link> &gt; 
        <span className="text-foreground font-medium"> Create</span>
      </div>

      {/* Header */}
      <div className="flex items-start sm:items-center gap-3 sm:gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="h-8 w-8 sm:h-10 sm:w-10 shrink-0">
          <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
        </Button>
        <div>
          <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-foreground">Create Transvidhan Hospital</h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">Add a new hospital</p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
        <Tabs defaultValue="information" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6 bg-muted/50 p-1">
            <TabsTrigger value="information" className="text-xs sm:text-sm rounded-md transition-all">Information</TabsTrigger>
            <TabsTrigger value="address" className="text-xs sm:text-sm rounded-md transition-all">Address</TabsTrigger>
            <TabsTrigger value="pricing" className="text-xs sm:text-sm rounded-md transition-all">Pricing</TabsTrigger>
          </TabsList>
          
          <TabsContent value="information" className="mt-0 focus-visible:outline-none">
            <Card className="border-primary/10 shadow-sm transition-all hover:border-primary/20">
              <CardHeader className="p-4 lg:p-6 bg-muted/30 border-b">
                <CardTitle className="text-sm sm:text-base lg:text-lg flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-primary" />
                  Transvidhan Hospital Information
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 lg:p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  <div className="space-y-1.5 sm:space-y-2 sm:col-span-2">
                    <Label htmlFor="hospital_name" className="text-xs sm:text-sm font-medium">First Name (Hospital Name) <span className="text-red-500">*</span></Label>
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
                      
                      placeholder="Enter first name"
                      className={`h-9 sm:h-10 text-sm focus-visible:ring-primary/20 ${errors.hospital_name ? "border-red-500 focus-visible:ring-red-500/20" : ""}`}
                    />
                {errors.hospital_name && (
                  <p className="text-xs sm:text-sm text-red-500">{errors.hospital_name}</p>
                )}
                  </div>

                  <div className="space-y-1.5 sm:space-y-2 sm:col-span-2">
                    <Label htmlFor="hospital_email" className="text-xs sm:text-sm font-medium">Email <span className="text-red-500">*</span></Label>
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
                      
                      placeholder="hospital@example.com"
                      className={`h-9 sm:h-10 text-sm focus-visible:ring-primary/20 ${errors.hospital_email ? "border-red-500 focus-visible:ring-red-500/20" : ""}`}
                    />
                {errors.hospital_email && (
                  <p className="text-xs sm:text-sm text-red-500">{errors.hospital_email}</p>
                )}
                  </div>

                  <div className="space-y-1.5 sm:space-y-2">
                    <Label htmlFor="hospital_primary_phone" className="text-xs sm:text-sm font-medium">Primary Phone <span className="text-red-500">*</span></Label>
                    <Input
                      id="hospital_primary_phone"
                      name="hospital_primary_phone"
                      value={formData.hospital_primary_phone}
                      onChange={(e) => {
                        const digitsOnly = e.target.value.replace(/\D/g, "");
                        const processedValue = digitsOnly.substring(0, 10);
                        setFormData({ ...formData, hospital_primary_phone: processedValue });
                        clearError("hospital_primary_phone");
                      }}
                      onBlur={() => {
                        if (!formData.hospital_primary_phone || !validatePhone(formData.hospital_primary_phone)) {
                          setError("hospital_primary_phone", ValidationMessages.phone);
                        }
                      }}
                      
                      placeholder="10-digit number"
                      maxLength={10}
                      className={`h-9 sm:h-10 text-sm focus-visible:ring-primary/20 ${errors.hospital_primary_phone ? "border-red-500 focus-visible:ring-red-500/20" : ""}`}
                    />
                {errors.hospital_primary_phone && (
                  <p className="text-xs sm:text-sm text-red-500">{errors.hospital_primary_phone}</p>
                )}
                  </div>

                  <div className="space-y-1.5 sm:space-y-2">
                    <Label htmlFor="hospital_alternate_phone" className="text-xs sm:text-sm font-medium">Alternate Phone</Label>
                    <Input
                      id="hospital_alternate_phone"
                      name="hospital_alternate_phone"
                      value={formData.hospital_alternate_phone}
                      onChange={(e) => {
                        const digitsOnly = e.target.value.replace(/\D/g, "");
                        const processedValue = digitsOnly.substring(0, 10);
                        setFormData({ ...formData, hospital_alternate_phone: processedValue });
                        clearError("hospital_alternate_phone");
                      }}
                      onBlur={() => {
                        if (formData.hospital_alternate_phone && !validatePhone(formData.hospital_alternate_phone)) {
                          setError("hospital_alternate_phone", ValidationMessages.phone);
                        }
                      }}
                      placeholder="10-digit number"
                      maxLength={10}
                      className={`h-9 sm:h-10 text-sm focus-visible:ring-primary/20 ${errors.hospital_alternate_phone ? "border-red-500 focus-visible:ring-red-500/20" : ""}`}
                    />
                {errors.hospital_alternate_phone && (
                  <p className="text-xs sm:text-sm text-red-500">{errors.hospital_alternate_phone}</p>
                )}
                  </div>

                  <div className="space-y-1.5 sm:space-y-2 sm:col-span-2">
                    <Label htmlFor="departments" className="text-xs sm:text-sm font-medium">Departments</Label>
                    <Input
                      id="departments"
                      name="departments"
                      value={formData.departments}
                      onChange={handleChange}
                      placeholder="e.g., Cardiology, Neurology, Orthopedics"
                      className={`h-9 sm:h-10 text-sm focus-visible:ring-primary/20 ${errors.departments ? "border-red-500 focus-visible:ring-red-500/20" : ""}`}
                    />
                  </div>
                  {errors.departments && (
                    <p className="text-xs sm:text-sm text-red-500">{errors.departments}</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="address" className="mt-0 focus-visible:outline-none">
            <Card className="border-primary/10 shadow-sm transition-all hover:border-primary/20">
              <CardHeader className="p-4 lg:p-6 bg-muted/30 border-b">
                <CardTitle className="text-sm sm:text-base lg:text-lg flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  Address Details
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 lg:p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  <div className="space-y-1.5 sm:space-y-2 sm:col-span-2">
                    <Label htmlFor="streetNo" className="text-xs sm:text-sm font-medium">Street No. <span className="text-red-500">*</span></Label>
                    <Input
                      id="streetNo"
                      name="streetNo"
                      value={formData.streetNo}
                      onChange={handleChange}
                      placeholder="Enter street number"
                      maxLength={100}
                      className={`h-9 sm:h-10 text-sm focus-visible:ring-primary/20 ${errors.streetNo ? "border-red-500 focus-visible:ring-red-500/20" : ""}`}
                    />
                    {errors.streetNo && (
                      <p className="text-xs sm:text-sm text-red-500">{errors.streetNo}</p>
                    )}
                  </div>
                  
                  <div className="space-y-1.5 sm:space-y-2">
                    <Label htmlFor="block" className="text-xs sm:text-sm font-medium">Block <span className="text-red-500">*</span></Label>
                    <Input
                      id="block"
                      name="block"
                      value={formData.block}
                      onChange={handleChange}
                      placeholder="Enter block/sector"
                      maxLength={50}
                      className={`h-9 sm:h-10 text-sm focus-visible:ring-primary/20 ${errors.block ? "border-red-500 focus-visible:ring-red-500/20" : ""}`}
                    />
                    {errors.block && (
                      <p className="text-xs sm:text-sm text-red-500">{errors.block}</p>
                    )}
                  </div>
                  
                  <div className="space-y-1.5 sm:space-y-2">
                    <Label htmlFor="area" className="text-xs sm:text-sm font-medium">Area <span className="text-red-500">*</span></Label>
                    <Input
                      id="area"
                      name="area"
                      value={formData.area}
                      onChange={handleChange}
                      placeholder="Enter area/locality"
                      maxLength={100}
                      className={`h-9 sm:h-10 text-sm focus-visible:ring-primary/20 ${errors.area ? "border-red-500 focus-visible:ring-red-500/20" : ""}`}
                    />
                    {errors.area && (
                      <p className="text-xs sm:text-sm text-red-500">{errors.area}</p>
                    )}
                  </div>
                  
                  <div className="space-y-1.5 sm:space-y-2">
                    <Label htmlFor="city" className="text-xs sm:text-sm font-medium">City <span className="text-red-500">*</span></Label>
                    <Input
                      id="city"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      placeholder="Enter city"
                      maxLength={50}
                      className={`h-9 sm:h-10 text-sm focus-visible:ring-primary/20 ${errors.city ? "border-red-500 focus-visible:ring-red-500/20" : ""}`}
                    />
                    {errors.city && (
                      <p className="text-xs sm:text-sm text-red-500">{errors.city}</p>
                    )}
                  </div>
                  
                  <div className="space-y-1.5 sm:space-y-2">
                    <Label htmlFor="state" className="text-xs sm:text-sm font-medium">State <span className="text-red-500">*</span></Label>
                    <Input
                      id="state"
                      name="state"
                      value={formData.state}
                      onChange={handleChange}
                      placeholder="Enter state"
                      maxLength={50}
                      className={`h-9 sm:h-10 text-sm focus-visible:ring-primary/20 ${errors.state ? "border-red-500 focus-visible:ring-red-500/20" : ""}`}
                    />
                    {errors.state && (
                      <p className="text-xs sm:text-sm text-red-500">{errors.state}</p>
                    )}
                  </div>
                  
                  <div className="space-y-1.5 sm:space-y-2">
                    <Label htmlFor="pincode" className="text-xs sm:text-sm font-medium">Pincode <span className="text-red-500">*</span></Label>
                    <Input
                      id="pincode"
                      name="pincode"
                      value={formData.pincode}
                      onChange={handleChange}
                      placeholder="6-digit pincode"
                      maxLength={6}
                      inputMode="numeric"
                      pattern="[0-9]*"
                      className={`h-9 sm:h-10 text-sm focus-visible:ring-primary/20 ${errors.pincode ? "border-red-500 focus-visible:ring-red-500/20" : ""}`}
                    />
                    {errors.pincode && (
                      <p className="text-xs sm:text-sm text-red-500">{errors.pincode}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="pricing" className="mt-0 focus-visible:outline-none">
            <Card className="border-primary/10 shadow-sm transition-all hover:border-primary/20">
              <CardHeader className="p-4 lg:p-6 bg-muted/30 border-b">
                <CardTitle className="text-sm sm:text-base lg:text-lg flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-primary" />
                  Procedure Pricing Details
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 lg:p-6">
                <Accordion type="single" collapsible className="w-full" defaultValue="cryo">
                  
                  {/* CRYO Packages */}
                  <AccordionItem value="cryo" className="border-b-0 mb-4 bg-card border rounded-lg overflow-hidden shadow-sm">
                    <AccordionTrigger className="px-4 py-3 hover:bg-muted/50 transition-colors text-sm font-semibold">
                      CRYO Records Pricing
                    </AccordionTrigger>
                    <AccordionContent className="px-4 pt-2 pb-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {['nano', 'micro', 'mini', 'medium', 'large', 'excel', 'extra'].map((type) => (
                          <div key={type} className="p-4 rounded-lg bg-muted/30 border border-border/50 space-y-3 transition-colors hover:border-primary/20">
                            <h4 className="text-xs font-bold text-primary tracking-wider uppercase">{type}</h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div className="space-y-1.5">
                                <Label htmlFor={`${type}_100ml_amount`} className="text-xs">100ml Amount (₹)</Label>
                                <Input
                                  id={`${type}_100ml_amount`}
                                  name={`${type}_100ml_amount`}
                                  type="number"
                                  value={formData[`${type}_100ml_amount` as keyof typeof formData] as string}
                                  onChange={handleChange}
                                  placeholder="0"
                                  className="h-8 text-sm focus-visible:ring-primary/20"
                                />
                              </div>
                              <div className="space-y-1.5">
                                <Label htmlFor={`${type}_additional_amount`} className="text-xs">Additional (₹)</Label>
                                <Input
                                  id={`${type}_additional_amount`}
                                  name={`${type}_additional_amount`}
                                  type="number"
                                  value={formData[`${type}_additional_amount` as keyof typeof formData] as string}
                                  onChange={handleChange}
                                  placeholder="0"
                                  className="h-8 text-sm focus-visible:ring-primary/20"
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </AccordionContent>
                  </AccordionItem>

                  {/* Pregen Packages */}
                  <AccordionItem value="pregen" className="border-b-0 mb-4 bg-card border rounded-lg overflow-hidden shadow-sm">
                    <AccordionTrigger className="px-4 py-3 hover:bg-muted/50 transition-colors text-sm font-semibold">
                      Pregen Records Pricing
                    </AccordionTrigger>
                    <AccordionContent className="px-4 pt-2 pb-4">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-lg bg-muted/30 border border-border/50">
                        <div className="space-y-1.5">
                          <Label htmlFor="whole_genome_amount" className="text-xs font-medium">Whole Genome/Exome Amount (₹)</Label>
                          <Input
                            id="whole_genome_amount"
                            name="whole_genome_amount"
                            type="number"
                            value={formData.whole_genome_amount}
                            onChange={handleChange}
                            placeholder="0"
                            className="h-9 text-sm focus-visible:ring-primary/20"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label htmlFor="condition_specific_amount" className="text-xs font-medium">Condition Specific Amount (₹)</Label>
                          <Input
                            id="condition_specific_amount"
                            name="condition_specific_amount"
                            type="number"
                            value={formData.condition_specific_amount}
                            onChange={handleChange}
                            placeholder="0"
                            className="h-9 text-sm focus-visible:ring-primary/20"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label htmlFor="paediatric_panel_amount" className="text-xs font-medium">Paediatric Panel Amount (₹)</Label>
                          <Input
                            id="paediatric_panel_amount"
                            name="paediatric_panel_amount"
                            type="number"
                            value={formData.paediatric_panel_amount}
                            onChange={handleChange}
                            placeholder="0"
                            className="h-9 text-sm focus-visible:ring-primary/20"
                          />
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>

                  {/* Procedure Packages */}
                  <AccordionItem value="procedure" className="border-b-0 bg-card border rounded-lg overflow-hidden shadow-sm">
                    <AccordionTrigger className="px-4 py-3 hover:bg-muted/50 transition-colors text-sm font-semibold">
                      Procedure Pricing
                    </AccordionTrigger>
                    <AccordionContent className="px-4 pt-4 pb-4 space-y-6">
                      
                      {/* CD34+ Package */}
                      <div className="p-4 rounded-lg bg-muted/30 border border-border/50 space-y-3 transition-colors hover:border-primary/20">
                        <h3 className="text-sm font-bold text-primary">TRAN-CD34+</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <Label htmlFor="cd34_actual_amount" className="text-xs font-medium">Actual Amount (₹)</Label>
                            <Input
                              id="cd34_actual_amount"
                              name="cd34_actual_amount"
                              type="number"
                              value={formData.cd34_actual_amount}
                              onChange={handleChange}
                              placeholder="e.g. 800000"
                              className="h-9 text-sm focus-visible:ring-primary/20"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label htmlFor="cd34_final_amount" className="text-xs font-medium">Final Amount (₹)</Label>
                            <Input
                              id="cd34_final_amount"
                              name="cd34_final_amount"
                              type="number"
                              value={formData.cd34_final_amount}
                              onChange={handleChange}
                              placeholder="e.g. 800000"
                              className="h-9 text-sm focus-visible:ring-primary/20"
                            />
                          </div>
                        </div>
                      </div>
                      
                      {/* TCR Package */}
                      <div className="p-4 rounded-lg bg-muted/30 border border-border/50 space-y-3 transition-colors hover:border-primary/20">
                        <h3 className="text-sm font-bold text-primary">TRAN-TCR alpha / Beta T cell Depletion</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <Label htmlFor="tcr_actual_amount" className="text-xs font-medium">Actual Amount (₹)</Label>
                            <Input
                              id="tcr_actual_amount"
                              name="tcr_actual_amount"
                              type="number"
                              value={formData.tcr_actual_amount}
                              onChange={handleChange}
                              placeholder="e.g. 1000000"
                              className="h-9 text-sm focus-visible:ring-primary/20"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label htmlFor="tcr_final_amount" className="text-xs font-medium">Final Amount (₹)</Label>
                            <Input
                              id="tcr_final_amount"
                              name="tcr_final_amount"
                              type="number"
                              value={formData.tcr_final_amount}
                              onChange={handleChange}
                              placeholder="e.g. 1000000"
                              className="h-9 text-sm focus-visible:ring-primary/20"
                            />
                          </div>
                        </div>
                      </div>

                    </AccordionContent>
                  </AccordionItem>

                  {/* Mesen Packages */}
                  <AccordionItem value="mesen" className="border-b-0 bg-card border rounded-lg overflow-hidden shadow-sm mt-4">
                    <AccordionTrigger className="px-4 py-3 hover:bg-muted/50 transition-colors text-sm font-semibold">
                      Mesen Pricing
                    </AccordionTrigger>
                    <AccordionContent className="px-4 pt-4 pb-4 space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-lg bg-muted/30 border border-border/50">
                        <div className="space-y-1.5">
                          <Label htmlFor="mesen_autologous_amount" className="text-xs font-medium">Autologous Amount (₹)</Label>
                          <Input
                            id="mesen_autologous_amount"
                            name="mesen_autologous_amount"
                            type="number"
                            value={formData.mesen_autologous_amount}
                            onChange={handleChange}
                            placeholder="0"
                            className="h-9 text-sm focus-visible:ring-primary/20"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label htmlFor="mesen_allogenic_amount" className="text-xs font-medium">Allogenic Amount (₹)</Label>
                          <Input
                            id="mesen_allogenic_amount"
                            name="mesen_allogenic_amount"
                            type="number"
                            value={formData.mesen_allogenic_amount}
                            onChange={handleChange}
                            placeholder="0"
                            className="h-9 text-sm focus-visible:ring-primary/20"
                          />
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 justify-end pt-2">
          <Button type="button" variant="outline" onClick={() => navigate(-1)} className="h-9 sm:h-10 text-sm w-full sm:w-auto">
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting} className="h-9 sm:h-10 text-sm w-full sm:w-auto">
            {isSubmitting ? "Creating..." : "Create Transvidhan Hospital"}
          </Button>
        </div>
      </form>
    </div>
  );
}
