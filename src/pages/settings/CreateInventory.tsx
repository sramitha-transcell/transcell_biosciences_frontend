import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useDispatch, useSelector } from "react-redux";
import { createInventory, getProfile } from "@/redux/Action/action";
import type { AppDispatch } from "@/redux/store";
import type { Inventory } from "@/services/types";
import type { RootState } from "@/redux/Reducer/root-reducer";

export default function CreateInventory() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const dispatch = useDispatch<AppDispatch>();
  const currentUser = useSelector((state: RootState) => state.auth.user);
  const authState = useSelector((state: RootState) => state.auth);
  
  // Get user role and redirect if Admin
  const user = currentUser || (() => {
    try {
      const storedUser = localStorage.getItem("auth_user") || sessionStorage.getItem("auth_user");
      return storedUser ? JSON.parse(storedUser) : null;
    } catch {
      return null;
    }
  })();

  const userRole = (() => {
    if (!user) return "";
    if (typeof user.role === 'string') return user.role;
    return (user.role as any).code || "";
  })();

  const isAdmin = userRole === "ADMIN" || userRole === "MASTER";

  // Redirect Admin users away from this page
  useEffect(() => {
    if (isAdmin) {
      toast({
        title: "Access Denied",
        description: "Admin users cannot create inventory items",
        variant: "destructive"
      });
      navigate("/settings/inventory");
    }
  }, [isAdmin, navigate, toast]);

  // Don't render anything for Admin users
  if (isAdmin) {
    return null;
  }
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authRestored, setAuthRestored] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    email: "",
    feedback: "",
    role: "",
  });

  // Restore auth state from token on component mount (only once)
  useEffect(() => {
    const token = sessionStorage.getItem("auth_token") || localStorage.getItem("auth_token");
    if (token && !authState.isAuthenticated && !authState.loading && !authRestored) {
      console.log("Found token, attempting to restore auth state");
      setAuthRestored(true);
      // Dispatch a profile fetch to restore user data
      dispatch(getProfile() as any);
    }
  }, [dispatch, authState.isAuthenticated, authState.loading, authRestored]);

  // Auto-fill role from current user
  useEffect(() => {
    if (currentUser?.role) {
      // Handle role as object (from backend) or string (fallback)
      let roleCode = "";
      if (typeof currentUser.role === 'object' && currentUser.role !== null) {
        roleCode = (currentUser.role as any).code || (currentUser.role as any).name || "";
      } else if (typeof currentUser.role === 'string') {
        roleCode = currentUser.role;
      }
      
      setFormData(prev => ({
        ...prev,
        role: roleCode
      }));
    }
  }, [currentUser]);

  // Show loading state while checking authentication
  if (authState.loading) {
    return (
      <div className="p-4 lg:p-8 animate-fade-in">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Checking authentication...</p>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    const phoneRegex = /^\d{10}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const errors: string[] = [];

    if (!formData.name.trim()) {
      errors.push("Name is required.");
    }

    if (!formData.mobile.trim()) {
      errors.push("Mobile number is required.");
    } else if (!phoneRegex.test(formData.mobile.replace(/\s/g, ""))) {
      errors.push("Please enter a valid 10-digit mobile number.");
    }

    if (!formData.email.trim()) {
      errors.push("Email is required.");
    } else if (!emailRegex.test(formData.email)) {
      errors.push("Please enter a valid email address.");
    }

    if (!formData.feedback.trim()) {
      errors.push("Feedback is required.");
    }

    if (!formData.role) {
      errors.push("Role information is required.");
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

    try {
      const inventoryData: Inventory = {
        name: formData.name,
        mobile: formData.mobile,
        email: formData.email,
        feedback: formData.feedback,
        role: formData.role,
      };

      await dispatch(createInventory(inventoryData) as any);
      
      toast({
        title: "Success",
        description: "Inventory created successfully!",
      });

      navigate("/settings/inventory");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create inventory",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div className="p-4 lg:p-8 space-y-6 animate-fade-in">
      {/* Breadcrumb */}
      <div className="text-sm text-muted-foreground">
        <Link to="/settings" className="hover:text-foreground">Settings</Link> &gt; 
        <Link to="/settings/inventory" className="hover:text-foreground"> Inventory</Link> &gt; 
        <span className="text-foreground font-medium"> Create Inventory</span>
      </div>

      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to="/settings/inventory">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Create New Inventory</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-1">Add a new inventory item to the system</p>
        </div>
      </div>

      {/* Form */}
      <Card className="mx-auto">
        <CardHeader>
          <CardTitle>Create New Inventory</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name <span className="text-red-500">*</span></Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  placeholder="Enter name"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="mobile">Mobile Number <span className="text-red-500">*</span></Label>
                <Input
                  id="mobile"
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={formData.mobile}
                  onChange={(e) => handleInputChange("mobile", e.target.value.replace(/\D/g, ""))}
                  placeholder="Enter 10-digit mobile number"
                  maxLength={10}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email Address <span className="text-red-500">*</span></Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  placeholder="Enter email address"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="role">Role <span className="text-red-500">*</span></Label>
                <Input
                  id="role"
                  value={formData.role}
                  readOnly
                  className="bg-muted"
                />
                <p className="text-xs text-muted-foreground">Role is automatically assigned based on your user profile</p>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="feedback">Feedback <span className="text-red-500">*</span></Label>
              <Textarea
                id="feedback"
                value={formData.feedback}
                onChange={(e) => handleInputChange("feedback", e.target.value)}
                placeholder="Enter feedback"
                rows={4}
                required
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Link to="/settings/inventory">
                <Button variant="outline" disabled={isSubmitting}>
                  Cancel
                </Button>
              </Link>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Creating..." : "Create Inventory"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
