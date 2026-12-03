import { useState, useEffect } from "react";
import { useNavigate, Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useDispatch, useSelector } from "react-redux";
import { updateInventory, getInventory } from "@/redux/Action/action";
import type { AppDispatch } from "@/redux/store";
import type { RootState } from "@/redux/Reducer/root-reducer";
import type { Inventory } from "@/services/types";

export default function EditInventory() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const dispatch = useDispatch<AppDispatch>();
  const currentUser = useSelector((state: RootState) => state.auth.user);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    email: "",
    feedback: "",
    role: "",
  });

  // Auto-fill role from current user
  useEffect(() => {
    if (currentUser?.role) {
      let roleName = "";
      if (typeof currentUser.role === 'object' && currentUser.role !== null) {
        roleName = (currentUser.role as any).name || (currentUser.role as any).code || "";
      } else if (typeof currentUser.role === 'string') {
        roleName = currentUser.role;
      }
      
      setFormData(prev => ({
        ...prev,
        role: roleName
      }));
    }
  }, [currentUser]);

  useEffect(() => {
    if (!id) return;
    
    const fetchInventory = async () => {
      try {
        // Use Redux action to fetch inventory details
        await dispatch(getInventory(Number(id)) as any);
      } catch (error: any) {
        toast({
          title: "Error",
          description: error.message || "Failed to fetch inventory details",
          variant: "destructive",
        });
        navigate("/settings/inventory");
      } finally {
        setLoading(false);
      }
    };

    fetchInventory();
  }, [id, dispatch, toast, navigate]);

  // Populate form data from Redux state when inventory is loaded
  const inventory = useSelector((state: RootState) => state.inventory?.selected);
  useEffect(() => {
    if (inventory && !loading) {
      setFormData({
        name: inventory.name,
        mobile: inventory.mobile,
        email: inventory.email,
        feedback: inventory.feedback,
        role: inventory.role,
      });
    }
  }, [inventory, loading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    const phoneRegex = /^\d{10}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const errors: string[] = [];

    if (!formData.name.trim()) {
      errors.push("Name is required.");
    }

    if (!phoneRegex.test(formData.mobile)) {
      errors.push("Mobile number must be exactly 10 digits.");
    }

    if (!emailRegex.test(formData.email)) {
      errors.push("Enter a valid email address.");
    }

    if (!formData.feedback.trim()) {
      errors.push("Feedback is required.");
    }

    if (!formData.role) {
      errors.push("Role is required.");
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
      const inventoryData: Partial<Inventory> = {
        name: formData.name,
        mobile: formData.mobile,
        email: formData.email,
        feedback: formData.feedback,
        role: formData.role,
      };

      await dispatch(updateInventory(Number(id), inventoryData) as any);
      
      toast({
        title: "Success",
        description: "Inventory updated successfully!",
      });

      navigate("/settings/inventory");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update inventory",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  if (loading) {
    return (
      <div className="p-3 sm:p-4 lg:p-8 animate-fade-in">
        <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
          <Skeleton className="h-8 w-8 sm:h-10 sm:w-10" />
          <Skeleton className="h-6 w-32 sm:h-8 sm:w-48" />
        </div>
        <Card>
          <CardHeader className="p-3 sm:p-4 lg:p-6">
            <Skeleton className="h-5 w-24 sm:h-6 sm:w-32" />
          </CardHeader>
          <CardContent className="space-y-3 sm:space-y-4 p-3 sm:p-4 lg:p-6 pt-0">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-3 sm:p-4 lg:p-8 space-y-4 sm:space-y-6 animate-fade-in">
      {/* Breadcrumb */}
      <div className="text-xs sm:text-sm text-muted-foreground">
        <Link to="/settings" className="hover:text-foreground">Settings</Link> &gt; 
        <Link to="/settings/inventory" className="hover:text-foreground"> Inventory</Link> &gt; 
        <span className="text-foreground font-medium"> Edit Inventory</span>
      </div>

      {/* Header */}
      <div className="flex items-start sm:items-center gap-3 sm:gap-4">
        <Link to="/settings/inventory">
          <Button variant="ghost" size="icon" className="h-8 w-8 sm:h-10 sm:w-10 shrink-0">
            <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-foreground">Edit Inventory</h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">Update inventory item information</p>
        </div>
      </div>

      {/* Form */}
      <Card className="mx-auto">
        <CardHeader className="p-3 sm:p-4 lg:p-6">
          <CardTitle className="text-sm sm:text-base lg:text-lg">Edit Inventory</CardTitle>
        </CardHeader>
        <CardContent className="p-3 sm:p-4 lg:p-6 pt-0">
          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="name" className="text-xs sm:text-sm">Name <span className="text-red-500">*</span></Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  placeholder="Enter name"
                  required
                  className="h-9 sm:h-10 text-sm"
                />
              </div>

              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="mobile" className="text-xs sm:text-sm">Mobile Number <span className="text-red-500">*</span></Label>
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
                  className="h-9 sm:h-10 text-sm"
                />
              </div>

              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="email" className="text-xs sm:text-sm">Email Address <span className="text-red-500">*</span></Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  placeholder="Enter email address"
                  required
                  className="h-9 sm:h-10 text-sm"
                />
              </div>

              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="role" className="text-xs sm:text-sm">Role <span className="text-red-500">*</span></Label>
                <Input
                  id="role"
                  value={formData.role}
                  readOnly
                  className="bg-muted h-9 sm:h-10 text-sm"
                />
                <p className="text-[10px] sm:text-xs text-muted-foreground">Role is automatically assigned based on your user profile</p>
              </div>
            </div>

            <div className="space-y-1.5 sm:space-y-2">
              <Label htmlFor="feedback" className="text-xs sm:text-sm">Feedback <span className="text-red-500">*</span></Label>
              <Textarea
                id="feedback"
                value={formData.feedback}
                onChange={(e) => handleInputChange("feedback", e.target.value)}
                placeholder="Enter feedback"
                rows={4}
                required
                className="text-sm min-h-[80px] sm:min-h-[100px]"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 pt-2 sm:pt-4">
              <Link to="/settings/inventory" className="w-full sm:w-auto">
                <Button variant="outline" disabled={isSubmitting} className="w-full sm:w-auto h-9 sm:h-10 text-sm">
                  Cancel
                </Button>
              </Link>
              <Button type="submit" disabled={isSubmitting} className="h-9 sm:h-10 text-sm">
                {isSubmitting ? "Updating..." : "Update Inventory"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
