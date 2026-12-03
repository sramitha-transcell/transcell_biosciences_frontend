import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useDispatch } from "react-redux";
import { createSalesExecutive } from "@/redux/Action/action";
import type { AppDispatch } from "@/redux/store";
import { uploadFile } from "@/services/api/fileUpload"; // Import the upload service

export default function CreateSalesExecutive() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const dispatch = useDispatch<AppDispatch>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null); // State for the file object
  
  // Get today's date in YYYY-MM-DD format for max date restriction
  const todayDate = new Date().toISOString().split('T')[0];
  const [formData, setFormData] = useState({
    full_name: "",
    chp_code: "",
    territory: "",
    join_date: "",
    primary_phone: "",
    alternative_phone: "",
    email_address: "",
    streetNo: "",
    block: "",
    area: "",
    city: "",
    state: "",
    pincode: "",
    aadhaar: "",
    pan: "",
    passport_photo: "", // This will hold the URL after upload
    // Payment packages (as simple string inputs, coerced to numbers on submit)
    emerald_amount: "",
    sapphire_amount: "",
    diamond_amount: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate phone numbers (10 digits)
    const phoneRegex = /^\d{10}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const aadhaarRegex = /^\d{12}$/;
    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/i;

    const errors: string[] = [];

    if (!phoneRegex.test(formData.primary_phone)) {
      errors.push("Primary phone must be exactly 10 digits.");
    }
    if (formData.alternative_phone && !phoneRegex.test(formData.alternative_phone)) {
      errors.push("Alternative phone must be exactly 10 digits (if provided).");
    }
    if (formData.email_address.length > 355) {
      errors.push("Email address must be 355 characters or less.");
    }
    if (!emailRegex.test(formData.email_address)) {
      errors.push("Enter a valid email address.");
    }
    if (!aadhaarRegex.test(formData.aadhaar)) {
      errors.push("Aadhaar number must be exactly 12 digits.");
    }
    if (!panRegex.test(formData.pan)) {
      errors.push("PAN number must be 10 characters (e.g., ABCDE1234F). Use uppercase letters.");
    }

    // Validate payment packages (mandatory and numeric, minimum 10,000)
    const pkgErrors: string[] = [];
    const isEmpty = (v: unknown) => v === undefined || v === null || String(v).trim() === "";
    const isNum = (v: unknown) => !Number.isNaN(Number(v));
    const MIN_AMOUNT = 10000;

    if (isEmpty(formData.emerald_amount) || !isNum(formData.emerald_amount)) {
      pkgErrors.push("Enter Emerald amount (numbers only).");
    } else if (Number(formData.emerald_amount) < MIN_AMOUNT) {
      pkgErrors.push(`Emerald amount must be at least ₹${MIN_AMOUNT.toLocaleString()}.`);
    }

    if (isEmpty(formData.sapphire_amount) || !isNum(formData.sapphire_amount)) {
      pkgErrors.push("Enter Sapphire (Life Time) amount (numbers only).");
    } else if (Number(formData.sapphire_amount) < MIN_AMOUNT) {
      pkgErrors.push(`Sapphire (Life Time) amount must be at least ₹${MIN_AMOUNT.toLocaleString()}.`);
    }

    if (isEmpty(formData.diamond_amount) || !isNum(formData.diamond_amount)) {
      pkgErrors.push("Enter Diamond (Life Time and Genomics) amount (numbers only).");
    } else if (Number(formData.diamond_amount) < MIN_AMOUNT) {
      pkgErrors.push(`Diamond (Life Time and Genomics) amount must be at least ₹${MIN_AMOUNT.toLocaleString()}.`);
    }

    if (pkgErrors.length > 0) {
      errors.push(...pkgErrors);
    }

    if (!photoFile) {
      errors.push("Passport photograph is required.");
    }

    if (errors.length > 0) {
      toast({
        title: "Validation Error",
        description: errors.join(" "),
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    let photoUrl = "";

    try {
      // 1. Upload file first
      toast({ title: "Uploading photo..." });
      photoUrl = await uploadFile(photoFile, 'documents');

      // 2. Prepare data and dispatch
      const paymentPackages = {
        emerald: Number(formData.emerald_amount || 0),
        sapphire: Number(formData.sapphire_amount || 0),
        diamond: Number(formData.diamond_amount || 0),
      };

      const { emerald_amount, sapphire_amount, diamond_amount, ...rest } = formData as any;

      const finalFormData = {
        ...rest,
        passport_photo: photoUrl,
        payment_packages: paymentPackages,
        address: {
          street_no: formData.streetNo,
          block: formData.block,
          area: formData.area,
          city: formData.city,
          state: formData.state,
          postal_code: formData.pincode,
          full_address: `${formData.streetNo} ${formData.block} ${formData.area} ${formData.city} ${formData.state} ${formData.pincode}`.trim(),
        },
      };

      toast({ title: "Creating executive..." });
      await dispatch(createSalesExecutive(finalFormData));

      toast({
        title: "Success",
        description: "Sales executive created successfully",
      });
      navigate("/settings/sales-executives");

    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create sales executive",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="p-3 sm:p-4 lg:p-8 space-y-4 sm:space-y-6 animate-fade-in">
      {/* Breadcrumb */}
      <div className="text-xs sm:text-sm text-muted-foreground">
        <Link to="/settings" className="hover:text-foreground">Settings</Link> &gt; 
        <Link to="/settings/sales-executives" className="hover:text-foreground"> Sales Executives</Link> &gt; 
        <span className="text-foreground font-medium"> Create</span>
      </div>

      {/* Header */}
      <div className="flex items-start sm:items-center gap-3 sm:gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="h-8 w-8 sm:h-10 sm:w-10 shrink-0">
          <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
        </Button>
        <div>
          <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-foreground">Create Sales Executive</h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">Add a new sales executive</p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
        {/* Personal Information */}
        <Card>
          <CardHeader className="p-3 sm:p-4 lg:p-6">
            <CardTitle className="text-sm sm:text-base lg:text-lg">Personal Information</CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 lg:p-6 pt-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="full_name" className="text-xs sm:text-sm">Full Name <span className="text-red-500">*</span></Label>
                <Input
                  id="full_name"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                  required
                  placeholder="Enter full name"
                  disabled={isSubmitting}
                  className="h-9 sm:h-10 text-sm"
                />
              </div>

              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="chp_code" className="text-xs sm:text-sm">CHP Code <span className="text-red-500">*</span></Label>
                <Input
                  id="chp_code"
                  name="chp_code"
                  value={formData.chp_code}
                  onChange={handleChange}
                  required
                  placeholder="e.g., CHP001"
                  disabled={isSubmitting}
                  className="h-9 sm:h-10 text-sm"
                />
              </div>

              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="territory" className="text-xs sm:text-sm">Territory <span className="text-red-500">*</span></Label>
                <Input
                  id="territory"
                  name="territory"
                  value={formData.territory}
                  onChange={handleChange}
                  required
                  placeholder="e.g., Mumbai Central"
                  disabled={isSubmitting}
                  className="h-9 sm:h-10 text-sm"
                />
              </div>

              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="join_date" className="text-xs sm:text-sm">Join Date <span className="text-red-500">*</span></Label>
                <Input
                  id="join_date"
                  name="join_date"
                  type="date"
                  value={formData.join_date}
                  onChange={handleChange}
                  required
                  disabled={isSubmitting}
                  max={todayDate}
                  className="h-9 sm:h-10 text-sm"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card>
          <CardHeader className="p-3 sm:p-4 lg:p-6">
            <CardTitle className="text-sm sm:text-base lg:text-lg">Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 lg:p-6 pt-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="primary_phone" className="text-xs sm:text-sm">Primary Phone <span className="text-red-500">*</span></Label>
                <Input
                  id="primary_phone"
                  name="primary_phone"
                  value={formData.primary_phone}
                  onChange={handleChange}
                  required
                  placeholder="XXXXXXXXXX"
                  maxLength={10}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  disabled={isSubmitting}
                  className="h-9 sm:h-10 text-sm"
                />
              </div>

              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="alternative_phone" className="text-xs sm:text-sm">Alternative Phone</Label>
                <Input
                  id="alternative_phone"
                  name="alternative_phone"
                  value={formData.alternative_phone}
                  onChange={handleChange}
                  placeholder="XXXXXXXXXX"
                  maxLength={10}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  disabled={isSubmitting}
                  className="h-9 sm:h-10 text-sm"
                />
              </div>

              <div className="space-y-1.5 sm:space-y-2 sm:col-span-2">
                <Label htmlFor="email_address" className="text-xs sm:text-sm">Email Address <span className="text-red-500">*</span></Label>
                <Input
                  id="email_address"
                  name="email_address"
                  type="email"
                  value={formData.email_address}
                  onChange={handleChange}
                  required
                  placeholder="email@example.com"
                  disabled={isSubmitting}
                  className="h-9 sm:h-10 text-sm"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Address Information */}
        <Card>
          <CardHeader className="p-3 sm:p-4 lg:p-6">
            <CardTitle className="text-sm sm:text-base lg:text-lg">Address Information</CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 lg:p-6 pt-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="streetNo" className="text-xs sm:text-sm">Street No.</Label>
                <Input
                  id="streetNo"
                  name="streetNo"
                  value={formData.streetNo}
                  onChange={handleChange}
                  placeholder="Enter street number"
                  maxLength={100}
                  disabled={isSubmitting}
                  className="h-9 sm:h-10 text-sm"
                />
              </div>
              
              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="block" className="text-xs sm:text-sm">Block</Label>
                <Input
                  id="block"
                  name="block"
                  value={formData.block}
                  onChange={handleChange}
                  placeholder="Enter block/sector"
                  maxLength={50}
                  disabled={isSubmitting}
                  className="h-9 sm:h-10 text-sm"
                />
              </div>
              
              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="area" className="text-xs sm:text-sm">Area</Label>
                <Input
                  id="area"
                  name="area"
                  value={formData.area}
                  onChange={handleChange}
                  placeholder="Enter area/locality"
                  maxLength={100}
                  disabled={isSubmitting}
                  className="h-9 sm:h-10 text-sm"
                />
              </div>
              
              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="city" className="text-xs sm:text-sm">City <span className="text-red-500">*</span></Label>
                <Input
                  id="city"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  required
                  placeholder="Enter city"
                  maxLength={50}
                  disabled={isSubmitting}
                  className="h-9 sm:h-10 text-sm"
                />
              </div>
              
              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="state" className="text-xs sm:text-sm">State <span className="text-red-500">*</span></Label>
                <Input
                  id="state"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  required
                  placeholder="Enter state"
                  maxLength={50}
                  disabled={isSubmitting}
                  className="h-9 sm:h-10 text-sm"
                />
              </div>
              
              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="pincode" className="text-xs sm:text-sm">Pincode <span className="text-red-500">*</span></Label>
                <Input
                  id="pincode"
                  name="pincode"
                  value={formData.pincode}
                  onChange={handleChange}
                  required
                  placeholder="6-digit pincode"
                  maxLength={6}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  disabled={isSubmitting}
                  className="h-9 sm:h-10 text-sm"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Payment Packages */}
        <Card>
          <CardHeader className="p-3 sm:p-4 lg:p-6">
            <CardTitle className="text-sm sm:text-base lg:text-lg">Payment Packages</CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 lg:p-6 pt-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="emerald_amount" className="text-xs sm:text-sm">Emerald (₹)</Label>
                <Input
                  id="emerald_amount"
                  name="emerald_amount"
                  type="number"
                  min={10000}
                  step="1"
                  required
                  value={formData.emerald_amount}
                  onChange={handleChange}
                  placeholder="10000"
                  disabled={isSubmitting}
                  className="h-9 sm:h-10 text-sm"
                />
              </div>

              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="sapphire_amount" className="text-xs sm:text-sm">Sapphire (Life Time) (₹)</Label>
                <Input
                  id="sapphire_amount"
                  name="sapphire_amount"
                  type="number"
                  min={10000}
                  step="1"
                  required
                  value={formData.sapphire_amount}
                  onChange={handleChange}
                  placeholder="10000"
                  disabled={isSubmitting}
                  className="h-9 sm:h-10 text-sm"
                />
              </div>

              <div className="space-y-1.5 sm:space-y-2 sm:col-span-2 lg:col-span-1">
                <Label htmlFor="diamond_amount" className="text-xs sm:text-sm">Diamond (Life Time and Genomics) (₹)</Label>
                <Input
                  id="diamond_amount"
                  name="diamond_amount"
                  type="number"
                  min={10000}
                  step="1"
                  required
                  value={formData.diamond_amount}
                  onChange={handleChange}
                  placeholder="10000"
                  disabled={isSubmitting}
                  className="h-9 sm:h-10 text-sm"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Documents (Mandatory) */}
        <Card>
          <CardHeader className="p-3 sm:p-4 lg:p-6">
            <CardTitle className="text-sm sm:text-base lg:text-lg">Documents (Mandatory)</CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 lg:p-6 pt-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="aadhaar" className="text-xs sm:text-sm">Aadhaar Number <span className="text-red-500">*</span></Label>
                <Input
                  id="aadhaar"
                  name="aadhaar"
                  value={formData.aadhaar}
                  onChange={handleChange}
                  required
                  placeholder="12-digit Aadhaar number"
                  maxLength={12}
                  disabled={isSubmitting}
                  className="h-9 sm:h-10 text-sm"
                />
              </div>

              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="pan" className="text-xs sm:text-sm">PAN Number <span className="text-red-500">*</span></Label>
                <Input
                  id="pan"
                  name="pan"
                  value={formData.pan}
                  onChange={handleChange}
                  required
                  placeholder="10-character PAN"
                  maxLength={10}
                  style={{ textTransform: 'uppercase' }}
                  disabled={isSubmitting}
                  className="h-9 sm:h-10 text-sm"
                />
              </div>

              <div className="space-y-1.5 sm:space-y-2 sm:col-span-2">
                <Label htmlFor="passport_photo_upload" className="text-xs sm:text-sm">Passport Size Photograph <span className="text-red-500">*</span></Label>
                <Input
                  id="passport_photo_upload"
                  name="passport_photo_upload"
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setPhotoFile(file); // Store the file object
                    }
                  }}
                  required
                  disabled={isSubmitting}
                  className="h-9 sm:h-10 text-sm"
                />
                {photoFile && (
                  <p className="text-xs sm:text-sm text-muted-foreground">Selected: {photoFile.name}</p>
                )}
                <p className="text-xs sm:text-sm text-muted-foreground">Upload a passport-size photograph</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
          <Button type="submit" disabled={isSubmitting} className="h-9 sm:h-10 text-sm">
            {isSubmitting ? "Creating..." : "Create Executive"}
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate(-1)} disabled={isSubmitting} className="h-9 sm:h-10 text-sm">
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}