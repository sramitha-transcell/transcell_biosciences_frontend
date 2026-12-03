import { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useDispatch, useSelector } from "react-redux";
import { getHospital, updateHospital } from "@/redux/Action/action";
import type { RootState } from "@/redux/Reducer/root-reducer";
import type { AppDispatch } from "@/redux/store";

export default function EditHospital() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const dispatch = useDispatch<AppDispatch>();
  const selected = useSelector((state: RootState) => state.hospital.selected);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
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

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    // @ts-ignore - thunk typing
    dispatch(getHospital(parseInt(id)))
      .then(() => {
        // The details will be in state via reducer; but we need to populate formData
        // Fetch once directly too for consistency
        // No direct state access here; make another API call isn't ideal but keeps mapping consistent
        // However, we can simply rely on the resolved payload by firing getHospital and then reading from state in next render.
      })
      .catch(() => {
        toast({
          title: "Error",
          description: "Failed to load hospital details",
          variant: "destructive",
        });
        navigate("/settings/hospitals");
      })
      .finally(() => setLoading(false));
  }, [id, navigate, toast, dispatch]);

  // Populate form when selected changes via store
  useEffect(() => {
    if (!selected) return;
    setFormData({
      hospital_name: selected.hospital_name || "",
      streetNo: selected.hospital_address?.street_no || "",
      block: selected.hospital_address?.block || "",
      area: selected.hospital_address?.area || "",
      city: selected.hospital_address?.city || "",
      state: selected.hospital_address?.state || "",
      pincode: selected.hospital_address?.postal_code || "",
      departments: selected.departments || "",
      doctor_name: selected.doctor_name || "",
      doctor_email: selected.doctor_email || "",
      hospital_primary_phone: selected.hospital_primary_phone || "",
      hospital_alternate_phone: selected.hospital_alternate_phone || "",
      doctor_primary_phone: selected.doctor_primary_phone || "",
      doctor_alternate_phone: selected.doctor_alternate_phone || "",
      hospital_email: selected.hospital_email || "",
    });
  }, [selected]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    
    setIsSubmitting(true);

    try {
      // @ts-ignore - thunk typing
      await dispatch(updateHospital(parseInt(id), {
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
      }));
      toast({
        title: "Success",
        description: "Hospital updated successfully",
      });
      navigate(`/settings/hospitals/view/${id}`);
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update hospital",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-3 sm:p-4 lg:p-8 space-y-4 sm:space-y-6 animate-fade-in">
      {/* Breadcrumb */}
      <div className="text-xs sm:text-sm text-muted-foreground">
        <Link to="/settings" className="hover:text-foreground">Settings</Link> &gt; 
        <Link to="/settings/hospitals" className="hover:text-foreground"> Hospitals</Link> &gt; 
        <span className="text-foreground font-medium"> Edit</span>
      </div>

      {/* Header */}
      <div className="flex items-start sm:items-center gap-3 sm:gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(`/settings/hospitals/view/${id}`)} className="h-8 w-8 sm:h-10 sm:w-10 shrink-0">
          <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
        </Button>
        <div>
          <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-foreground">Edit Hospital</h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">Update hospital information (ID: {id})</p>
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
                  required
                  placeholder="Enter hospital name"
                  className="h-9 sm:h-10 text-sm"
                />
              </div>

              <div className="space-y-1.5 sm:space-y-2 sm:col-span-2">
                <Label htmlFor="streetNo" className="text-xs sm:text-sm">Street No.</Label>
                <Input
                  id="streetNo"
                  name="streetNo"
                  value={formData.streetNo}
                  onChange={handleChange}
                  placeholder="Enter street number"
                  maxLength={100}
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
                  className="h-9 sm:h-10 text-sm"
                />
              </div>
              
              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="city" className="text-xs sm:text-sm">City</Label>
                <Input
                  id="city"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="Enter city"
                  maxLength={50}
                  className="h-9 sm:h-10 text-sm"
                />
              </div>
              
              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="state" className="text-xs sm:text-sm">State</Label>
                <Input
                  id="state"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  placeholder="Enter state"
                  maxLength={50}
                  className="h-9 sm:h-10 text-sm"
                />
              </div>
              
              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="pincode" className="text-xs sm:text-sm">Pincode</Label>
                <Input
                  id="pincode"
                  name="pincode"
                  value={formData.pincode}
                  onChange={handleChange}
                  placeholder="6-digit pincode"
                  maxLength={6}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  className="h-9 sm:h-10 text-sm"
                />
              </div>

              <div className="space-y-1.5 sm:space-y-2 sm:col-span-2">
                <Label htmlFor="departments" className="text-xs sm:text-sm">Departments</Label>
                <Input
                  id="departments"
                  name="departments"
                  value={formData.departments}
                  onChange={handleChange}
                  placeholder="e.g., Cardiology, Neurology, Orthopedics"
                  className="h-9 sm:h-10 text-sm"
                />
              </div>

              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="hospital_email" className="text-xs sm:text-sm">Hospital Email <span className="text-red-500">*</span></Label>
                <Input
                  id="hospital_email"
                  name="hospital_email"
                  type="email"
                  value={formData.hospital_email}
                  onChange={handleChange}
                  required
                  placeholder="hospital@example.com"
                  className="h-9 sm:h-10 text-sm"
                />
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
                  onChange={(e) => {
                    const digitsOnly = e.target.value.replace(/\D/g, "");
                    const processedValue = digitsOnly.substring(0, 10);
                    setFormData({ ...formData, hospital_primary_phone: processedValue });
                  }}
                  placeholder="9876543210"
                  maxLength={10}
                  className="h-9 sm:h-10 text-sm"
                />
              </div>

              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="hospital_alternate_phone" className="text-xs sm:text-sm">Alternate Phone</Label>
                <Input
                  id="hospital_alternate_phone"
                  name="hospital_alternate_phone"
                  value={formData.hospital_alternate_phone}
                  onChange={(e) => {
                    const digitsOnly = e.target.value.replace(/\D/g, "");
                    const processedValue = digitsOnly.substring(0, 10);
                    setFormData({ ...formData, hospital_alternate_phone: processedValue });
                  }}
                  placeholder="9876543210"
                  maxLength={10}
                  className="h-9 sm:h-10 text-sm"
                />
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
                  placeholder="Dr. Full Name"
                  className="h-9 sm:h-10 text-sm"
                />
              </div>

              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="doctor_email" className="text-xs sm:text-sm">Doctor Email</Label>
                <Input
                  id="doctor_email"
                  name="doctor_email"
                  type="email"
                  value={formData.doctor_email}
                  onChange={handleChange}
                  placeholder="doctor@example.com"
                  className="h-9 sm:h-10 text-sm"
                />
              </div>

              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="doctor_primary_phone" className="text-xs sm:text-sm">Doctor Primary Phone</Label>
                <Input
                  id="doctor_primary_phone"
                  name="doctor_primary_phone"
                  value={formData.doctor_primary_phone}
                  onChange={(e) => {
                    const digitsOnly = e.target.value.replace(/\D/g, "");
                    const processedValue = digitsOnly.substring(0, 10);
                    setFormData({ ...formData, doctor_primary_phone: processedValue });
                  }}
                  placeholder="9876543210"
                  maxLength={10}
                  className="h-9 sm:h-10 text-sm"
                />
              </div>

              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="doctor_alternate_phone" className="text-xs sm:text-sm">Doctor Alternate Phone</Label>
                <Input
                  id="doctor_alternate_phone"
                  name="doctor_alternate_phone"
                  value={formData.doctor_alternate_phone}
                  onChange={(e) => {
                    const digitsOnly = e.target.value.replace(/\D/g, "");
                    const processedValue = digitsOnly.substring(0, 10);
                    setFormData({ ...formData, doctor_alternate_phone: processedValue });
                  }}
                  placeholder="9876543210"
                  maxLength={10}
                  className="h-9 sm:h-10 text-sm"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
          <Button type="submit" disabled={isSubmitting} className="h-9 sm:h-10 text-sm">
            {isSubmitting ? "Updating..." : "Update Hospital"}
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate(`/settings/hospitals/view/${id}`)} className="h-9 sm:h-10 text-sm">
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
