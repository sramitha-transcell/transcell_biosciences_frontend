import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { User, Camera, Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { useDispatch, useSelector } from "react-redux";
import { getProfile, updateProfile } from "@/redux/Action/action";
import { uploadFile } from "@/services/api/fileUpload";
import { useAuth } from "@/contexts/AuthContext";
import type { AppDispatch } from "@/redux/store";
import type { RootState } from "@/redux/Reducer/root-reducer";

export default function ProfileDefault() {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const authLoading = useSelector((state: RootState) => state.auth.loading);
  const authUser = useSelector((state: RootState) => state.auth.user);
  const { updateUser } = useAuth();
  
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [profileData, setProfileData] = useState<any>(null);
  const [formData, setFormData] = useState({
    user_name: "",
    profile_image: ""
  });
  const [previewImage, setPreviewImage] = useState<string>("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [originalUsername, setOriginalUsername] = useState<string>("");

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setIsLoading(true);
      const response = await dispatch(getProfile() as any);
      if (response?.data) {
        setProfileData(response.data);
        const username = response.data.username || "";
        setFormData({
          user_name: username,
          profile_image: response.data.profile_image || ""
        });
        setOriginalUsername(username);
        setPreviewImage(response.data.profile_image || "");
      }
    } catch (error: any) {
      console.error("Failed to fetch profile:", error);
      toast.error(error.message || "Failed to load profile data");
    } finally {
      setIsLoading(false);
    }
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
        setSelectedFile(file);
        
        // Show preview immediately
        const reader = new FileReader();
        reader.onloadend = () => {
          setPreviewImage(reader.result as string);
        };
        reader.readAsDataURL(file);
        
        // Upload image immediately
        const imageUrl = await uploadFile(file, 'profile');
        
        // Update backend
        await dispatch(updateProfile({ profile_image: imageUrl }) as any);
        
        // Update local state
        if (profileData) {
          setProfileData(prev => ({
            ...prev,
            profile_image: imageUrl
          }));
        }
        
        setFormData(prev => ({ ...prev, profile_image: imageUrl }));
        setSelectedFile(null);
        
        // Update auth context to reflect changes in sidebar immediately
        updateUser({ profile_image: imageUrl });
        
        toast.success("Profile image updated successfully");
      } catch (error: any) {
        console.error("Failed to upload profile image:", error);
        toast.error(error.message || "Failed to upload profile image");
        
        // Reset preview on error
        setPreviewImage(profileData?.profile_image || "");
        setSelectedFile(null);
      } finally {
        setIsUploadingImage(false);
      }
    }
  };

  const handleRemoveImage = async () => {
    try {
      setSelectedFile(null);
      setPreviewImage("");
      setFormData(prev => ({ ...prev, profile_image: "" }));
      
      // Also update backend to remove the image
      await dispatch(updateProfile({ profile_image: "" }) as any);
      
      // Update local state to reflect the change
      if (profileData) {
        setProfileData(prev => ({
          ...prev,
          profile_image: ""
        }));
      }
      
      // Update auth context to reflect changes in sidebar immediately
      updateUser({ profile_image: "" });
      
      toast.success("Profile image removed successfully");
    } catch (error: any) {
      console.error("Failed to remove profile image:", error);
      toast.error(error.message || "Failed to remove profile image");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setIsUpdating(true);
      
      // Only update username
      const updateData: any = {
        user_name: formData.user_name.trim()
      };

      const response = await dispatch(updateProfile(updateData) as any);
      
      if (response?.data) {
        toast.success("Username updated successfully");
        
        // Update local state
        setProfileData(prev => ({
          ...prev,
          user_name: updateData.user_name
        }));
        
        // Update original username
        setOriginalUsername(updateData.user_name);
        
        // Update auth context to reflect changes in sidebar immediately
        updateUser({ name: updateData.user_name });
      }
    } catch (error: any) {
      console.error("Failed to update username:", error);
      toast.error(error.message || "Failed to update username");
    } finally {
      setIsUpdating(false);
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Profile Settings</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-1">
            Manage your user_name and profile picture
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
          <CardContent className="space-y-2 pt-0 pb-4">
            <div className="flex flex-col items-center text-center space-y-2">
              <div className="relative group">
                <div className="w-32 h-32 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden border-4 border-background shadow-lg">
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
                    <User className="w-16 h-16 text-primary" />
                  )}
                </div>
                <label 
                  htmlFor="profile-image"
                  className={`absolute inset-0 w-32 h-32 rounded-full bg-black/50 flex items-center justify-center transition-opacity cursor-pointer ${
                    isUploadingImage ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                  }`}
                >
                  {isUploadingImage ? (
                    <div className="text-white text-xs text-center px-2">Uploading...</div>
                  ) : (
                    <Camera className="w-8 h-8 text-white" />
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
                <p className="text-sm text-muted-foreground">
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
                  className="text-destructive hover:text-destructive"
                >
                  <X className="w-4 h-4 mr-2" />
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
              <CardTitle>Profile Information</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input 
                      id="email"
                      value={profileData?.email || ""} 
                      disabled 
                      className="bg-muted"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input 
                      id="phone"
                      value={profileData?.mobile_number || ""} 
                      disabled 
                      className="bg-muted"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="user_name">Username</Label>
                  <Input
                    id="user_name"
                    type="text"
                    placeholder="Enter a unique username"
                    value={formData.user_name}
                    onChange={(e) => setFormData(prev => ({ ...prev, user_name: e.target.value }))}
                    className="h-12"
                  />
                  <p className="text-xs text-muted-foreground">
                    This username will be displayed during login and must be unique
                  </p>
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate("/dashboard")}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={isUpdating || isUploadingImage || formData.user_name.trim() === originalUsername}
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

          {/* Account Information */}
          <Card>
            <CardHeader>
              <CardTitle>Account Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Full Name</Label>
                  <Input 
                    value={`${profileData?.first_name || ""} ${profileData?.last_name || ""}`.trim() || authUser?.name || ""} 
                    disabled 
                    className="bg-muted"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Username</Label>
                  <Input 
                    value={profileData?.username || ""} 
                    disabled 
                    className="bg-muted"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Email Address</Label>
                  <Input 
                    value={profileData?.email || ""} 
                    disabled 
                    className="bg-muted"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Phone Number</Label>
                  <Input 
                    value={profileData?.mobile_number || ""} 
                    disabled 
                    className="bg-muted"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Role</Label>
                  <Input 
                    value={typeof profileData?.role === 'object' && profileData?.role ? profileData.role.name || "" : profileData?.role || ""} 
                    disabled 
                    className="bg-muted"
                  />
                </div>
                <div className="space-y-2">
                  <Label>User ID</Label>
                  <Input 
                    value={profileData?.id?.toString() || ""} 
                    disabled 
                    className="bg-muted"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
