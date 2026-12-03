import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { User, Camera, Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { useDispatch, useSelector } from "react-redux";
import { getPregenClient, updatePregenClient } from "@/redux/Action/action";
import { uploadFile } from "@/services/api/fileUpload";
import { useAuth } from "@/contexts/AuthContext";
import type { AppDispatch } from "@/redux/store";
import type { RootState } from "@/redux/Reducer/root-reducer";
import type { PregenClient } from "@/services/types/pregen";

export default function ProfilePregenEdit() {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { updateUser } = useAuth();
  const { selected: pregenClient, detailsLoading } = useSelector((state: RootState) => state.pregen);
  
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [clientId, setClientId] = useState<number | string | null>(null);
  
  const [formData, setFormData] = useState({
    first_name: "",
    middle_name: "",
    last_name: "",
    dob: "",
    gender: "",
    mobile_number: "",
    alternate_number: "",
    email: "",
    street_no: "",
    block: "",
    area: "",
    city: "",
    state: "",
    pincode: "",
    profile_image: ""
  });
  
  const [previewImage, setPreviewImage] = useState<string>("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Get user ID from auth_user
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("auth_user") || sessionStorage.getItem("auth_user");
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        setClientId(parsedUser?.id);
      }
    } catch (error) {
      console.error("Failed to parse user from storage:", error);
      toast.error("Failed to load user information");
    }
  }, []);

  // Fetch pregen client data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        
        // Fetch pregen client data
        if (clientId) {
          await dispatch(getPregenClient(clientId) as any);
        }
      } catch (error: any) {
        console.error("Failed to fetch data:", error);
        toast.error(error.message || "Failed to load profile data");
      } finally {
        setIsLoading(false);
      }
    };

    if (clientId) {
      fetchData();
    }
  }, [clientId, dispatch]);

  // Update form data when pregen client loads
  useEffect(() => {
    if (pregenClient) {
      setFormData({
        first_name: pregenClient.first_name || "",
        middle_name: pregenClient.middle_name || "",
        last_name: pregenClient.last_name || "",
        dob: pregenClient.dob ? pregenClient.dob.split('T')[0] : "",
        gender: pregenClient.gender || "",
        mobile_number: pregenClient.mobile_number || "",
        alternate_number: pregenClient.alternate_number || "",
        email: pregenClient.email || "",
        street_no: pregenClient.address?.street_no || "",
        block: pregenClient.address?.block || "",
        area: pregenClient.address?.area || "",
        city: pregenClient.address?.city || "",
        state: pregenClient.address?.state || "",
        pincode: pregenClient.address?.pincode || "",
        profile_image: (pregenClient as any).profile_image || ""
      });
      setPreviewImage((pregenClient as any).profile_image || "");
    }
  }, [pregenClient]);

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePhone = (phone: string) => {
    return /^\d{10}$/.test(phone);
  };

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
        
        // Update pregen client with profile_image
        if (!clientId) {
          toast.error("Client ID not found");
          return;
        }
        
        await dispatch(updatePregenClient(clientId, { profile_image: imageUrl } as any) as any);
        
        // Update local state
        setFormData(prev => ({ ...prev, profile_image: imageUrl }));
        
        // Update auth context
        updateUser({ profile_image: imageUrl });
        window.dispatchEvent(new CustomEvent("profileUpdated"));
        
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
      if (!clientId) {
        toast.error("Client ID not found");
        return;
      }
      
      setPreviewImage("");
      setFormData(prev => ({ ...prev, profile_image: "" }));
      
      // Update pregen client with empty profile_image
      await dispatch(updatePregenClient(clientId, { profile_image: "" } as any) as any);
      
      // Update auth context
      updateUser({ profile_image: "" });
      window.dispatchEvent(new CustomEvent("profileUpdated"));
      
      toast.success("Profile image removed successfully");
    } catch (error: any) {
      console.error("Failed to remove profile image:", error);
      toast.error(error.message || "Failed to remove profile image");
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const newErrors: Record<string, string> = {};
    
    // Validation
    if (!formData.first_name.trim()) {
      newErrors.first_name = "First name is required";
    }
    if (!formData.last_name.trim()) {
      newErrors.last_name = "Last name is required";
    }
    if (!formData.mobile_number.trim()) {
      newErrors.mobile_number = "Mobile number is required";
    } else if (!validatePhone(formData.mobile_number)) {
      newErrors.mobile_number = "Phone number must be exactly 10 digits";
    }
    if (formData.alternate_number && !validatePhone(formData.alternate_number)) {
      newErrors.alternate_number = "Phone number must be exactly 10 digits";
    }
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!validateEmail(formData.email)) {
      newErrors.email = "Invalid email address";
    }
    if (!formData.street_no.trim()) {
      newErrors.street_no = "Street number is required";
    }
    if (!formData.block.trim()) {
      newErrors.block = "Block is required";
    }
    if (!formData.area.trim()) {
      newErrors.area = "Area is required";
    }
    if (!formData.city.trim()) {
      newErrors.city = "City is required";
    }
    if (!formData.state.trim()) {
      newErrors.state = "State is required";
    }
    if (!formData.pincode.trim()) {
      newErrors.pincode = "Pincode is required";
    } else if (!/^\d{6}$/.test(formData.pincode)) {
      newErrors.pincode = "Pincode must be 6 digits";
    }
    
    setErrors(newErrors);
    
    if (Object.keys(newErrors).length > 0) {
      toast.error("Please fill in all required fields correctly");
      return;
    }
    
    try {
      setIsUpdating(true);
      
      if (!clientId) {
        toast.error("Client ID not found");
        return;
      }
      
      // Update pregen client
      const pregenPayload: Partial<PregenClient> = {
        first_name: formData.first_name,
        middle_name: formData.middle_name || undefined,
        last_name: formData.last_name,
        dob: formData.dob || undefined,
        gender: formData.gender || undefined,
        mobile_number: formData.mobile_number,
        alternate_number: formData.alternate_number || undefined,
        email: formData.email,
        address: {
          street_no: formData.street_no,
          block: formData.block,
          area: formData.area,
          city: formData.city,
          state: formData.state,
          pincode: formData.pincode,
        }
      };
      
      await dispatch(updatePregenClient(clientId, pregenPayload) as any);
      
      toast.success("Profile updated successfully");
      navigate("/profile");
    } catch (error: any) {
      console.error("Failed to update profile:", error);
      toast.error(error.message || "Failed to update profile");
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading || detailsLoading) {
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
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Edit Profile</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-1">
            Update your profile information
          </p>
        </div>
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
          <CardContent className="space-y-3 pt-0">
            <div className="flex flex-col items-center text-center space-y-3">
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
              <div className="space-y-1">
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Upload a new profile picture
                </p>
                <p className="text-xs text-muted-foreground">
                  JPG, PNG or GIF (Max 5MB)
                </p>
              </div>
            </div>

            {previewImage && (
              <div className="flex justify-center pt-1">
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
              <CardTitle>Personal Information</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="first_name">
                      First Name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="first_name"
                      name="first_name"
                      value={formData.first_name}
                      onChange={handleChange}
                      placeholder="Enter first name"
                      className={errors.first_name ? "border-red-500" : ""}
                    />
                    {errors.first_name && (
                      <p className="text-sm text-red-500 mt-1">{errors.first_name}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="middle_name">Middle Name</Label>
                    <Input
                      id="middle_name"
                      name="middle_name"
                      value={formData.middle_name}
                      onChange={handleChange}
                      placeholder="Enter middle name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="last_name">
                      Last Name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="last_name"
                      name="last_name"
                      value={formData.last_name}
                      onChange={handleChange}
                      placeholder="Enter last name"
                      className={errors.last_name ? "border-red-500" : ""}
                    />
                    {errors.last_name && (
                      <p className="text-sm text-red-500 mt-1">{errors.last_name}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="dob">Date of Birth</Label>
                    <Input
                      id="dob"
                      name="dob"
                      type="date"
                      value={formData.dob}
                      onChange={handleChange}
                      max={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="gender">Gender</Label>
                    <Select
                      value={formData.gender}
                      onValueChange={(value) => handleSelectChange("gender", value)}
                    >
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
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="mobile_number">
                      Mobile Number <span className="text-red-500">*</span>
                    </Label>
                    <div className="flex items-center">
                      <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500 text-sm h-10">
                        +91
                      </span>
                      <Input
                        id="mobile_number"
                        name="mobile_number"
                        type="tel"
                        value={formData.mobile_number}
                        onChange={handleChange}
                        placeholder="XXXXXXXXXX"
                        maxLength={10}
                        className={`rounded-l-none ${errors.mobile_number ? "border-red-500" : ""}`}
                      />
                    </div>
                    {errors.mobile_number && (
                      <p className="text-sm text-red-500 mt-1">{errors.mobile_number}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="alternate_number">Alternate Number</Label>
                    <div className="flex items-center">
                      <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500 text-sm h-10">
                        +91
                      </span>
                      <Input
                        id="alternate_number"
                        name="alternate_number"
                        type="tel"
                        value={formData.alternate_number}
                        onChange={handleChange}
                        placeholder="XXXXXXXXXX"
                        maxLength={10}
                        className={`rounded-l-none ${errors.alternate_number ? "border-red-500" : ""}`}
                      />
                    </div>
                    {errors.alternate_number && (
                      <p className="text-sm text-red-500 mt-1">{errors.alternate_number}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">
                    Email <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="email@example.com"
                    className={errors.email ? "border-red-500" : ""}
                  />
                  {errors.email && (
                    <p className="text-sm text-red-500 mt-1">{errors.email}</p>
                  )}
                </div>

                <div className="space-y-4">
                  <Label>
                    Address <span className="text-red-500">*</span>
                  </Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="street_no">Street No. <span className="text-red-500">*</span></Label>
                      <Input
                        id="street_no"
                        name="street_no"
                        value={formData.street_no}
                        onChange={handleChange}
                        placeholder="Enter street number"
                        className={errors.street_no ? "border-red-500" : ""}
                      />
                      {errors.street_no && (
                        <p className="text-sm text-red-500 mt-1">{errors.street_no}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="block">Block <span className="text-red-500">*</span></Label>
                      <Input
                        id="block"
                        name="block"
                        value={formData.block}
                        onChange={handleChange}
                        placeholder="Enter block"
                        className={errors.block ? "border-red-500" : ""}
                      />
                      {errors.block && (
                        <p className="text-sm text-red-500 mt-1">{errors.block}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="area">Area <span className="text-red-500">*</span></Label>
                      <Input
                        id="area"
                        name="area"
                        value={formData.area}
                        onChange={handleChange}
                        placeholder="Enter area"
                        className={errors.area ? "border-red-500" : ""}
                      />
                      {errors.area && (
                        <p className="text-sm text-red-500 mt-1">{errors.area}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="city">City <span className="text-red-500">*</span></Label>
                      <Input
                        id="city"
                        name="city"
                        value={formData.city}
                        onChange={handleChange}
                        placeholder="Enter city"
                        className={errors.city ? "border-red-500" : ""}
                      />
                      {errors.city && (
                        <p className="text-sm text-red-500 mt-1">{errors.city}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="state">State <span className="text-red-500">*</span></Label>
                      <Input
                        id="state"
                        name="state"
                        value={formData.state}
                        onChange={handleChange}
                        placeholder="Enter state"
                        className={errors.state ? "border-red-500" : ""}
                      />
                      {errors.state && (
                        <p className="text-sm text-red-500 mt-1">{errors.state}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="pincode">Pincode <span className="text-red-500">*</span></Label>
                      <Input
                        id="pincode"
                        name="pincode"
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={formData.pincode}
                        onChange={handleChange}
                        placeholder="Enter 6-digit pincode"
                        maxLength={6}
                        className={errors.pincode ? "border-red-500" : ""}
                      />
                      {errors.pincode && (
                        <p className="text-sm text-red-500 mt-1">{errors.pincode}</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate("/profile")}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={isUpdating || isUploadingImage}
                  >
                    {isUpdating ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                        Updating...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        Save Changes
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
