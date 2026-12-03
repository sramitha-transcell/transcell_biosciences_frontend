import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { User, Phone, Mail, MapPin, FileText, CreditCard, Image as ImageIcon, Eye, Camera, X, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useDispatch, useSelector } from "react-redux";
import { getSalesExecutive, updateSalesExecutive } from "@/redux/Action/action";
import { uploadFile } from "@/services/api/fileUpload";
import { useAuth } from "@/contexts/AuthContext";
import type { RootState } from "@/redux/Reducer/root-reducer";
import type { AppDispatch } from "@/redux/store";
import { IndianRupee } from "lucide-react";

export default function ProfileSalesExecutive() {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { user, updateUser } = useAuth();
  const loading = useSelector((state: RootState) => state.salesExecutive.loading);
  const executiveData = useSelector((state: RootState) => state.salesExecutive.selected);
  
  const [isLoading, setIsLoading] = useState(true);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [executiveId, setExecutiveId] = useState<number | null>(null);
  
  // Image preview modal state
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [showImagePreview, setShowImagePreview] = useState(false);
  const [profileImage, setProfileImage] = useState<string>("");

  // Get user ID from auth_user
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("auth_user") || sessionStorage.getItem("auth_user");
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        setExecutiveId(parsedUser?.id);
      }
    } catch (error) {
      console.error("Failed to parse user from storage:", error);
      toast.error("Failed to load user information");
    }
  }, []);

  // Fetch sales executive data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        
        if (executiveId) {
          await dispatch(getSalesExecutive(executiveId) as any);
        }
      } catch (error: any) {
        console.error("Failed to fetch data:", error);
        toast.error(error.message || "Failed to load profile data");
      } finally {
        setIsLoading(false);
      }
    };

    if (executiveId) {
      fetchData();
    }
  }, [executiveId, dispatch]);

  // Update profile image when executive data loads
  useEffect(() => {
    if (executiveData) {
      // Use profile_image from user context or executive data
      const img = user?.profile_image || (executiveData as any)?.profile_image || "";
      setProfileImage(img);
    }
  }, [executiveData, user]);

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
          setProfileImage(reader.result as string);
        };
        reader.readAsDataURL(file);
        
        // Upload image
        const imageUrl = await uploadFile(file, 'profile');
        
        // Update sales executive with profile_image
        if (!executiveId) {
          toast.error("Executive ID not found");
          return;
        }
        
        await dispatch(updateSalesExecutive(executiveId, { profile_image: imageUrl } as any) as any);
        
        // Update local state
        setProfileImage(imageUrl);
        
        // Update auth context
        updateUser({ profile_image: imageUrl });
        window.dispatchEvent(new CustomEvent("profileUpdated"));
        
        toast.success("Profile image updated successfully");
      } catch (error: any) {
        console.error("Failed to upload profile image:", error);
        toast.error(error.message || "Failed to upload profile image");
        setProfileImage(user?.profile_image || "");
      } finally {
        setIsUploadingImage(false);
      }
    }
  };

  const handleRemoveImage = async () => {
    try {
      if (!executiveId) {
        toast.error("Executive ID not found");
        return;
      }
      
      setProfileImage("");
      
      // Update sales executive with empty profile_image
      await dispatch(updateSalesExecutive(executiveId, { profile_image: "" } as any) as any);
      
      // Update auth context
      updateUser({ profile_image: "" });
      window.dispatchEvent(new CustomEvent("profileUpdated"));
      
      toast.success("Profile image removed successfully");
    } catch (error: any) {
      console.error("Failed to remove profile image:", error);
      toast.error(error.message || "Failed to remove profile image");
    }
  };

  const handleEdit = () => {
    if (executiveId) {
      navigate(`/settings/sales-executives/edit/${executiveId}`, {
        state: { fromProfile: true }
      });
    }
  };

  if (isLoading || loading) {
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

  if (!executiveData) {
    return (
      <div className="p-4 lg:p-8 space-y-6 animate-fade-in">
        <div className="flex items-center justify-center h-[60vh]">
          <p className="text-muted-foreground">No profile data available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-8 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Profile</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-1">
            View your sales executive profile information
          </p>
        </div>
        <Button onClick={handleEdit}>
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
          <CardContent className="space-y-3 pt-0">
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="relative group">
                <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden border-4 border-background shadow-lg">
                  {isUploadingImage ? (
                    <div className="w-full h-full flex items-center justify-center bg-black/20">
                      <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    </div>
                  ) : profileImage ? (
                    <img 
                      src={profileImage} 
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

            {profileImage && (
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
          {/* Executive Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                Executive Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Full Name</p>
                  <p className="font-medium text-foreground">{executiveData.full_name}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">CHP Code</p>
                  <p className="font-medium text-foreground">{executiveData.chp_code}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Territory</p>
                  <p className="font-medium text-foreground">{executiveData.territory}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Join Date</p>
                  <p className="font-medium text-foreground">{new Date(executiveData.join_date).toLocaleDateString()}</p>
                </div>
              </div>

              <Separator />

              <div>
                <p className="text-sm text-muted-foreground flex items-center gap-2 mb-3">
                  <Phone className="h-4 w-4" />
                  Contact Information
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 ml-6">
                  <div>
                    <p className="text-xs text-muted-foreground">Primary Phone</p>
                    <p className="font-medium">{executiveData.primary_phone}</p>
                  </div>
                  {executiveData.alternative_phone && (
                    <div>
                      <p className="text-xs text-muted-foreground">Alternative Phone</p>
                      <p className="font-medium">{executiveData.alternative_phone}</p>
                    </div>
                  )}
                  <div className="md:col-span-2">
                    <p className="text-xs text-muted-foreground">Email Address</p>
                    <p className="font-medium">{executiveData.email_address}</p>
                  </div>
                </div>
              </div>

              <Separator />

              <div>
                <p className="text-sm text-muted-foreground flex items-center gap-2 mb-3">
                  <MapPin className="h-4 w-4" />
                  Address Information
                </p>
                <div className="ml-6 space-y-2">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <p className="text-xs text-muted-foreground">Street Name</p>
                      <p className="font-medium">{executiveData.address?.street_no || '-'}</p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-xs text-muted-foreground">Block</p>
                      <p className="font-medium">{executiveData.address?.block || '-'}</p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-xs text-muted-foreground">Area</p>
                      <p className="font-medium">{executiveData.address?.area || '-'}</p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-xs text-muted-foreground">City</p>
                      <p className="font-medium">{executiveData.address?.city || '-'}</p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-xs text-muted-foreground">State</p>
                      <p className="font-medium">{executiveData.address?.state || '-'}</p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-xs text-muted-foreground">Pincode</p>
                      <p className="font-medium">{executiveData.address?.postal_code || '-'}</p>
                    </div>
                  </div>
                </div>
              </div>

              <Separator />

              <div>
                <p className="text-sm text-muted-foreground flex items-center gap-2 mb-3">
                  <FileText className="h-4 w-4" />
                  Document Information
                </p>
                <div className="ml-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <CreditCard className="h-3 w-3" />
                      Aadhaar Number
                    </p>
                    <p className="font-medium">{executiveData.aadhaar}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <CreditCard className="h-3 w-3" />
                      PAN Number
                    </p>
                    <p className="font-medium">{executiveData.pan}</p>
                  </div>
                  <div className="md:col-span-2">
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <ImageIcon className="h-3 w-3" />
                      Passport Photo
                    </p>
                    {executiveData.passport_photo ? (
                      <Button
                        variant="link"
                        className="p-0 h-auto font-medium text-primary hover:underline flex items-center gap-2"
                        onClick={() => {
                          setImagePreviewUrl(executiveData.passport_photo || null);
                          setShowImagePreview(true);
                        }}
                      >
                        <Eye className="h-3 w-3" />
                        View Photo
                      </Button>
                    ) : (
                      <p className="font-medium text-muted-foreground">Not uploaded</p>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment Packages */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <IndianRupee className="h-5 w-5 text-primary" />
                Payment Packages
              </CardTitle>
            </CardHeader>
            <CardContent>
              {(() => {
                const pkg = (executiveData as any)?.payment__packages || (executiveData as any)?.payment_packages || {};
                const emerald = pkg?.emerald ?? 0;
                const sapphire = pkg?.sapphire ?? 0;
                const diamond = pkg?.diamond ?? 0;
                return (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Emerald (₹)</p>
                      <p className="font-medium">{Number(emerald).toLocaleString("en-IN")}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Sapphire (Life Time) (₹)</p>
                      <p className="font-medium">{Number(sapphire).toLocaleString("en-IN")}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Diamond (Life Time and Genomics) (₹)</p>
                      <p className="font-medium">{Number(diamond).toLocaleString("en-IN")}</p>
                    </div>
                  </div>
                );
              })()}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Image Preview Modal */}
      <Dialog open={showImagePreview} onOpenChange={setShowImagePreview}>
        <DialogContent className="w-full max-w-2xl p-0 bg-white rounded-lg flex flex-col items-center justify-center" style={{ maxHeight: '95vh', height: 'auto', overflow: 'visible' }}>
          <div className="w-full flex justify-between items-center px-4 pt-4">
            <DialogTitle className="text-lg">Passport Photo Preview</DialogTitle>
            <div className="flex gap-2 items-start">
              <Button 
                onClick={() => window.open(imagePreviewUrl || '', '_blank')}
                disabled={!imagePreviewUrl}
                variant="secondary"
                className="ml-2"
                style={{ marginRight: 30 }}
              >
                Open in New Tab
              </Button>
            </div>
          </div>
          <div className="flex justify-center items-center w-full p-4" style={{ minHeight: '300px', maxHeight: '70vh' }}>
            {imagePreviewUrl && (
              <img 
                src={imagePreviewUrl} 
                alt="Passport photo preview" 
                className="max-h-[65vh] max-w-full h-auto w-auto rounded-lg shadow-lg object-contain"
                style={{ display: 'block', margin: '0 auto', background: '#f8f8f8' }}
                onError={(e) => {
                  e.currentTarget.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300'%3E%3Crect fill='%23f0f0f0' width='400' height='300'/%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23999' font-family='sans-serif' font-size='18'%3EImage not available%3C/text%3E%3C/svg%3E";
                }}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
