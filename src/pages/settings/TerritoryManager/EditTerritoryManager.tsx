import { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { useDispatch, useSelector } from "react-redux";
import { updateTerritoryManager, getTerritoryManager, listSalesExecutives } from "@/redux/Action/action";
import type { AppDispatch } from "@/redux/store";
import type { RootState } from "@/redux/Reducer/root-reducer";
import type { SalesExecutive } from "@/services/types";

export default function EditTerritoryManager() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const dispatch = useDispatch<AppDispatch>();
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  
  const salesExecutivesList = useSelector((state: RootState) => state.salesExecutive.list) as SalesExecutive[];
  
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    mobile_number: "",
    streetNo: "",
    block: "",
    area: "",
    city: "",
    state: "",
    pincode: "",
  });
  
  const [assignedSalesExecutives, setAssignedSalesExecutives] = useState<string[]>([]);

  useEffect(() => {
    dispatch(listSalesExecutives({ is_active: true, per_page: 100 }));
  }, [dispatch]);

  useEffect(() => {
    const fetchManager = async () => {
      if (!id) return;
      try {
        const response: any = await dispatch(getTerritoryManager(id));
        if (response && response.data) {
          const manager = response.data;
          setFormData({
            name: manager.name || "",
            email: manager.email || "",
            mobile_number: manager.mobile_number || "",
            streetNo: manager.address?.street_no || "",
            block: manager.address?.block || "",
            area: manager.address?.area || "",
            city: manager.address?.city || "",
            state: manager.address?.state || "",
            pincode: manager.address?.postal_code || "",
          });
          setAssignedSalesExecutives(manager.assigned_sales_executives || []);
        }
      } catch (error) {
        toast({ title: "Error", description: "Failed to fetch territory manager details", variant: "destructive" });
        navigate("/settings/territory-managers");
      } finally {
        setLoading(false);
      }
    };
    fetchManager();
  }, [dispatch, id, navigate, toast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;

    const phoneRegex = /^\d{10}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const errors: string[] = [];

    if (!phoneRegex.test(formData.mobile_number)) {
      errors.push("Mobile number must be exactly 10 digits.");
    }
    if (!emailRegex.test(formData.email)) {
      errors.push("Enter a valid email address.");
    }

    if (errors.length > 0) {
      toast({ title: "Validation Error", description: errors.join(" "), variant: "destructive" });
      return;
    }

    setIsSubmitting(true);

    try {
      const finalFormData = {
        name: formData.name,
        email: formData.email,
        mobile_number: formData.mobile_number,
        assigned_sales_executives: assignedSalesExecutives,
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

      toast({ title: "Updating territory manager..." });
      await dispatch(updateTerritoryManager(id, finalFormData));

      toast({ title: "Success", description: "Territory manager updated successfully" });
      navigate("/settings/territory-managers");

    } catch (error: any) {
      toast({ title: "Error", description: error?.message || "Failed to update territory manager", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (name === "mobile_number" || name === "pincode") {
      setFormData({ ...formData, [name]: value.replace(/\D/g, '') });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSalesExecutiveToggle = (execId: string) => {
    setAssignedSalesExecutives(prev => 
      prev.includes(execId) ? prev.filter(item => item !== execId) : [...prev, execId]
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-3 sm:p-4 lg:p-8 space-y-4 sm:space-y-6 animate-fade-in">
      <div className="text-xs sm:text-sm text-muted-foreground">
        <Link to="/settings" className="hover:text-foreground">Settings</Link> &gt; 
        <Link to="/settings/territory-managers" className="hover:text-foreground"> Territory Managers</Link> &gt; 
        <span className="text-foreground font-medium"> Edit</span>
      </div>

      <div className="flex items-start sm:items-center gap-3 sm:gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="h-8 w-8 sm:h-10 sm:w-10 shrink-0">
          <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
        </Button>
        <div>
          <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-foreground">Edit Territory Manager</h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">Update territory manager information</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
        <Card>
          <CardHeader className="p-3 sm:p-4 lg:p-6">
            <CardTitle className="text-sm sm:text-base lg:text-lg">Personal Information</CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 lg:p-6 pt-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="name" className="text-xs sm:text-sm">Name <span className="text-red-500">*</span></Label>
                <Input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="Enter full name"
                  disabled={isSubmitting}
                  className="h-9 sm:h-10 text-sm"
                />
              </div>

              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="email" className="text-xs sm:text-sm">Email Address <span className="text-red-500">*</span></Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="email@example.com"
                  disabled={isSubmitting}
                  className="h-9 sm:h-10 text-sm"
                />
              </div>

              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="mobile_number" className="text-xs sm:text-sm">Mobile Number <span className="text-red-500">*</span></Label>
                <Input
                  id="mobile_number"
                  name="mobile_number"
                  value={formData.mobile_number}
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
            </div>
          </CardContent>
        </Card>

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

        <Card>
          <CardHeader className="p-3 sm:p-4 lg:p-6">
            <CardTitle className="text-sm sm:text-base lg:text-lg">Assigned Sales Executives</CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 lg:p-6 pt-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {salesExecutivesList.map((se) => (
                <div key={se.id} className="flex items-center space-x-2">
                  <Checkbox 
                    id={`se-${se.id}`} 
                    checked={assignedSalesExecutives.includes(se.id)} 
                    onCheckedChange={() => handleSalesExecutiveToggle(se.id)}
                    disabled={isSubmitting}
                  />
                  <Label htmlFor={`se-${se.id}`} className="text-sm cursor-pointer">
                    {se.full_name} ({se.chp_code})
                  </Label>
                </div>
              ))}
              {salesExecutivesList.length === 0 && (
                <div className="text-sm text-muted-foreground col-span-full">
                  No sales executives found.
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
          <Button type="submit" disabled={isSubmitting} className="h-9 sm:h-10 text-sm">
            {isSubmitting ? "Updating..." : "Update Territory Manager"}
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate(-1)} disabled={isSubmitting} className="h-9 sm:h-10 text-sm">
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
