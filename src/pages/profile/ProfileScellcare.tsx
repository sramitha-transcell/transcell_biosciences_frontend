import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { User, Camera, X, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { useDispatch, useSelector } from "react-redux";
import { getScellcareLead, updateScellcareLead, listHospitals } from "@/redux/Action/action";
import { uploadFile } from "@/services/api/fileUpload";
import { useAuth } from "@/contexts/AuthContext";
import type { AppDispatch } from "@/redux/store";
import type { RootState } from "@/redux/Reducer/root-reducer";
import type { ScellcareLead } from "@/services/types";

export default function ProfileScellcare() {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { updateUser } = useAuth();
  const { selected: scellcareLead } = useSelector((state: RootState) => state.scellcare);
  
  const [isLoading, setIsLoading] = useState(true);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [leadId, setLeadId] = useState<number | string | null>(null);
  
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
    enrollmentDate: "",
    remarks: "",
    profile_image: ""
  });
  
  const [previewImage, setPreviewImage] = useState<string>("");
  const hospitalList = useSelector((state: RootState) => state.hospital.list);

  // Get user ID from auth_user (this should be the lead ID for SCELLCARE_LEAD)
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("auth_user") || sessionStorage.getItem("auth_user");
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        setLeadId(parsedUser?.id);
      }
    } catch (error) {
      console.error("Failed to parse user from storage:", error);
      toast.error("Failed to load user information");
    }
  }, []);

  // Fetch hospitals on mount
  useEffect(() => {
    dispatch(listHospitals({ per_page: -1 }) as any);
  }, [dispatch]);

  // Fetch scellcare lead data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        
        // Fetch scellcare lead data
        if (leadId) {
          const leadResponse = await dispatch(getScellcareLead(leadId) as any);
          if (leadResponse?.data) {
            const leadData = leadResponse.data;
            
            // Find hospital if exists
            let hospitalData = null;
            if (leadData.hospital_info?.name) {
              hospitalData = hospitalList?.find((h: any) => 
                h.hospital_name === leadData.hospital_info.name
              );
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
                streetNo: hospitalData?.hospital_address?.street_no || leadData.hospital_info?.street_no || "",
                block: hospitalData?.hospital_address?.block || leadData.hospital_info?.block || "",
                area: hospitalData?.hospital_address?.area || leadData.hospital_info?.area || "",
                city: hospitalData?.hospital_address?.city || leadData.hospital_info?.city || "",
                state: hospitalData?.hospital_address?.state || leadData.hospital_info?.state || "",
                pincode: hospitalData?.hospital_address?.postal_code || leadData.hospital_info?.pincode || "",
                phone: hospitalData?.hospital_primary_phone || leadData.hospital_info?.phone || "",
                email: hospitalData?.hospital_email || leadData.hospital_info?.email || "",
              },
              leadType: leadData.lead_type || "",
              teleCallingRequired: leadData.tele_calling_required || "",
              enrollmentDate: leadData.enrollment_date || "",
              remarks: leadData.remarks || "",
              profile_image: leadData.profile_image || ""
            });
            setPreviewImage(leadData.profile_image || "");
          }
        }
      } catch (error: any) {
        console.error("Failed to fetch data:", error);
        toast.error(error.message || "Failed to load profile data");
      } finally {
        setIsLoading(false);
      }
    };

    if (leadId) {
      fetchData();
    }
  }, [leadId, dispatch, hospitalList]);

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image size should be less than 5MB");
        return;
      }
      
      if (!file.type.startsWith('image/')) {
        toast.error("Please select a valid image file");
        return;
      }

      try {
        setIsUploadingImage(true);
        
        // Show preview immediately
        const reader = new FileReader();
        reader.onloadend = () => {
          setPreviewImage(reader.result as string);
        };
        reader.readAsDataURL(file);
        
        // Upload image
        const imageUrl = await uploadFile(file, 'profile');
        
        // Update scellcare lead with profile_image
        if (!leadId) {
          toast.error("Lead ID not found");
          return;
        }
        
        await dispatch(updateScellcareLead(leadId, { profile_image: imageUrl } as any) as any);
        
        // Update local state
        setFormData(prev => ({ ...prev, profile_image: imageUrl }));
        
        // Update auth context
        updateUser({ profile_image: imageUrl });
        
        toast.success("Profile image updated successfully");
      } catch (error: any) {
        console.error("Failed to upload profile image:", error);
        toast.error(error.message || "Failed to upload profile image");
        setPreviewImage(formData.profile_image || "");
      } finally {
        setIsUploadingImage(false);
      }
    }
  };

  const handleRemoveImage = async () => {
    try {
      if (!leadId) {
        toast.error("Lead ID not found");
        return;
      }
      
      setPreviewImage("");
      setFormData(prev => ({ ...prev, profile_image: "" }));
      
      // Update scellcare lead with empty profile_image
      await dispatch(updateScellcareLead(leadId, { profile_image: "" } as any) as any);
      
      // Update auth context
      updateUser({ profile_image: "" });
      
      toast.success("Profile image removed successfully");
    } catch (error: any) {
      console.error("Failed to remove profile image:", error);
      toast.error(error.message || "Failed to remove profile image");
    }
  };

  const handleEdit = () => {
    if (leadId) {
      navigate(`/scellcare/edit/${leadId}`);
    }
  };

  if (isLoading) {
    return (
      <div className="p-4 lg:p-8 space-y-6 animate-fade-in">
        <div className="flex items-center justify-center h-[60vh]">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-muted-foreground">Loading profile...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-8 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">My Profile</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-1">
            View your profile information
          </p>
        </div>
        <Button onClick={handleEdit} className="w-full sm:w-auto">
          <Edit className="w-4 h-4 mr-2" />
          Edit Profile
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Picture Card */}
        <Card className="lg:col-span-1 lg:sticky lg:top-6 lg:self-start">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <User className="w-4 h-4 sm:w-5 sm:h-5" />
              Profile Picture
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 pt-0 pb-4">
            <div className="flex flex-col items-center text-center space-y-2">
              <div className="relative group">
                <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden border-4 border-background shadow-lg">
                  {isUploadingImage ? (
                    <div className="w-full h-full flex items-center justify-center bg-black/20">
                      <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    </div>
                  ) : previewImage ? (
                    <img 
                      src={previewImage} 
                      alt="Profile" 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-12 h-12 sm:w-16 sm:h-16 text-primary" />
                  )}
                </div>
                <label 
                  htmlFor="profile-image"
                  className={`absolute inset-0 rounded-full bg-black/50 flex items-center justify-center transition-opacity cursor-pointer ${
                    isUploadingImage ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                  }`}
                  style={{ width: 'inherit', height: 'inherit' }}
                >
                  {isUploadingImage ? (
                    <div className="text-white text-xs text-center px-2">Uploading...</div>
                  ) : (
                    <Camera className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
                  )}
                </label>
                <input
                  id="profile-image"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  disabled={isUploadingImage}
                  className="hidden"
                />
              </div>
              <div className="space-y-0.5">
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Upload a new profile picture
                </p>
                <p className="text-xs text-muted-foreground">
                  JPG, PNG or GIF (Max 5MB)
                </p>
              </div>
            </div>

            {previewImage && (
              <div className="flex justify-center pt-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRemoveImage}
                  className="text-destructive hover:text-destructive text-xs sm:text-sm"
                >
                  <X className="w-3 h-3 sm:w-4 sm:h-4 mr-1.5 sm:mr-2" />
                  Remove Image
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Profile Information */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Lead Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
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
                        readOnly
                        className="bg-gray-50"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="motherDob">Date of Birth</Label>
                      <Input
                        id="motherDob"
                        name="motherDob"
                        type="date"
                        value={formData.motherDob}
                        readOnly
                        className="bg-gray-50"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="motherAge">Age in Years</Label>
                      <Input
                        id="motherAge"
                        name="motherAge"
                        type="number"
                        value={formData.motherAge}
                        readOnly
                        placeholder="Auto-calculated"
                        className="bg-gray-50"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Father's/Husband's Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="fatherName">
                        Father Name/Husband Name <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="fatherName"
                        name="fatherName"
                        value={formData.fatherName}
                        readOnly
                        className="bg-gray-50"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="fatherDob">Date of Birth</Label>
                      <Input
                        id="fatherDob"
                        name="fatherDob"
                        type="date"
                        value={formData.fatherDob}
                        readOnly
                        className="bg-gray-50"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="fatherAge">Age in Years</Label>
                      <Input
                        id="fatherAge"
                        name="fatherAge"
                        type="number"
                        value={formData.fatherAge}
                        readOnly
                        placeholder="Auto-calculated"
                        className="bg-gray-50"
                      />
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
                          readOnly
                          className="rounded-l-none bg-gray-50"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="alternateContact">Alternate Contact Details</Label>
                      <div className="flex items-center">
                        <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500 text-sm h-10">
                          +91
                        </span>
                        <Input
                          id="alternateContact"
                          name="alternateContact"
                          type="tel"
                          value={formData.alternateContact}
                          readOnly
                          className="rounded-l-none bg-gray-50"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Id</Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        value={formData.email}
                        readOnly
                        className="bg-gray-50"
                      />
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
                        readOnly
                        className="bg-gray-50"
                      />
                    </div>
                  </div>
                </div>

                {/* Address */}
                <div className="space-y-4">
                  <Label>Address for Communication <span className="text-red-500">*</span></Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="streetNo">Street No. <span className="text-red-500">*</span></Label>
                      <Input
                        id="streetNo"
                        name="streetNo"
                        value={formData.streetNo}
                        readOnly
                        className="bg-gray-50"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="block">Block <span className="text-red-500">*</span></Label>
                      <Input
                        id="block"
                        name="block"
                        value={formData.block}
                        readOnly
                        className="bg-gray-50"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="area">Area <span className="text-red-500">*</span></Label>
                      <Input
                        id="area"
                        name="area"
                        value={formData.area}
                        readOnly
                        className="bg-gray-50"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="city">City <span className="text-red-500">*</span></Label>
                      <Input
                        id="city"
                        name="city"
                        value={formData.city}
                        readOnly
                        className="bg-gray-50"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="state">State <span className="text-red-500">*</span></Label>
                      <Input
                        id="state"
                        name="state"
                        value={formData.state}
                        readOnly
                        className="bg-gray-50"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="pincode">Pincode <span className="text-red-500">*</span></Label>
                      <Input
                        id="pincode"
                        name="pincode"
                        type="text"
                        value={formData.pincode}
                        readOnly
                        className="bg-gray-50"
                      />
                    </div>
                  </div>
                </div>

                {/* Hospital Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Hospital Information</h3>
                  <div className="p-4 border rounded-lg bg-gray-50 border-gray-200">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="hospitalName">Hospital Name</Label>
                        <Input
                          id="hospitalName"
                          name="hospitalInfo.name"
                          value={formData.hospitalInfo.name}
                          readOnly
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
                            readOnly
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
                          readOnly
                          className="bg-gray-50"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Lead Details */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Lead Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="leadType">Lead Type</Label>
                      <Select
                        value={formData.leadType}
                        disabled
                      >
                        <SelectTrigger className="bg-gray-50">
                          <SelectValue placeholder="Select lead type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="in-person">In person counseling</SelectItem>
                          <SelectItem value="social-media">Social media</SelectItem>
                          <SelectItem value="referral">Referral</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="teleCallingRequired">Tele Calling Required</Label>
                      <Select
                        value={formData.teleCallingRequired}
                        disabled
                      >
                        <SelectTrigger className="bg-gray-50">
                          <SelectValue placeholder="Select option" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="yes">Yes</SelectItem>
                          <SelectItem value="no">No</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="remarks">Remarks (if any)</Label>
                    <Textarea
                      id="remarks"
                      name="remarks"
                      value={formData.remarks}
                      readOnly
                      rows={3}
                      className="bg-gray-50"
                    />
                  </div>
                </div>

              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
