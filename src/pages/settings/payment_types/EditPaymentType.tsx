import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Save, Loader2, CreditCard, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useDispatch } from "react-redux";
import { getPaymentTypeById, updatePaymentType } from "@/redux/Action/action";
import type { AppDispatch } from "@/redux/store";

export default function EditPaymentType() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const dispatch = useDispatch<AppDispatch>();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [originalData, setOriginalData] = useState<any>(null);
  const [formData, setFormData] = useState({
    payment_type_name: "",
    description: "",
    bag_type: "",
    category_type: "",
    amount: "",
    duration: "",
    is_active: true,
  });

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        if (!id) return;
        const response: any = await dispatch(getPaymentTypeById(id));
        if (response?.meta?.status && response.data) {
          const pt = response.data;
          const initialData = {
            payment_type_name: pt.payment_type_name || "",
            description: pt.description || "",
            bag_type: pt.bag_type || "",
            category_type: pt.category_type || "",
            amount: pt.amount !== null && pt.amount !== undefined ? String(pt.amount) : "",
            duration: pt.duration !== "null" ? pt.duration || "" : "",
            is_active: pt.is_active ?? true,
          };
          setFormData(initialData);
          setOriginalData(initialData);
        } else {
          throw new Error("Failed to load payment type details.");
        }
      } catch (error: any) {
        toast({
          title: "Error",
          description: error?.message || "Failed to fetch details",
          variant: "destructive",
        });
        navigate("/settings/payment-types");
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [dispatch, id, navigate, toast]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;

    try {
      setSubmitting(true);
      
      const payload: any = {};
      if (originalData) {
        Object.keys(formData).forEach((key) => {
          const k = key as keyof typeof formData;
          if (formData[k] !== originalData[k]) {
            if (k === "amount") {
              payload[k] = formData[k] ? Number(formData[k]) : null;
            } else {
              payload[k] = formData[k];
            }
          }
        });
      }

      if (Object.keys(payload).length === 0) {
        toast({ title: "Info", description: "No changes detected." });
        navigate(`/settings/payment-types/view/${id}`);
        return;
      }

      const response: any = await dispatch(updatePaymentType(id, payload));
      if (response?.meta?.status) {
        toast({
          title: "Success",
          description: "Payment type updated successfully",
        });
        navigate(`/settings/payment-types/view/${id}`);
      } else {
        throw new Error(response?.meta?.message || "Failed to update payment type");
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.message || "An error occurred during update",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-3 sm:p-4 lg:p-8 space-y-4 sm:space-y-6 animate-fade-in">
      {/* Breadcrumb */}
      <div className="text-xs sm:text-sm text-muted-foreground">
        <Link to="/settings" className="hover:text-foreground">Settings</Link> &gt;{" "}
        <Link to="/settings/payment-types" className="hover:text-foreground">Payment Types</Link> &gt;{" "}
        <Link to={`/settings/payment-types/view/${id}`} className="hover:text-foreground">{formData.payment_type_name}</Link> &gt;{" "}
        <span className="text-foreground font-medium">Edit</span>
      </div>

      {/* Header */}
      <div className="flex items-start sm:items-center gap-3 sm:gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="h-8 w-8 sm:h-10 sm:w-10 shrink-0">
          <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
        </Button>
        <div>
          <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-foreground">Edit Payment Type</h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">Update details for ID: {id}</p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          <Card className="border-primary/10 shadow-sm transition-all hover:border-primary/20">
            <CardHeader className="p-4 lg:p-6 bg-muted/30 border-b">
              <CardTitle className="text-sm sm:text-base lg:text-lg flex items-center gap-2">
                <Info className="h-5 w-5 text-primary" />
                Basic Information
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 lg:p-6 space-y-4">
              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="payment_type_name" className="text-xs sm:text-sm font-medium">Name <span className="text-red-500">*</span></Label>
                <Input
                  id="payment_type_name"
                  name="payment_type_name"
                  value={formData.payment_type_name}
                  onChange={handleChange}
                  required
                  placeholder="e.g. NANO"
                  className="h-9 sm:h-10 text-sm focus-visible:ring-primary/20"
                />
              </div>
              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="description" className="text-xs sm:text-sm font-medium">Description</Label>
                <Input
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Enter description"
                  className="h-9 sm:h-10 text-sm focus-visible:ring-primary/20"
                />
              </div>
              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="category_type" className="text-xs sm:text-sm font-medium">Category</Label>
                <Input
                  id="category_type"
                  name="category_type"
                  value={formData.category_type === "Transvidhan" ? "Cryo" : formData.category_type}
                  onChange={(e) => {
                    let val = e.target.value;
                    if (val === "Cryo") val = "Transvidhan";
                    setFormData((prev) => ({ ...prev, category_type: val }));
                  }}
                  placeholder="e.g. Cryo"
                  className="h-9 sm:h-10 text-sm focus-visible:ring-primary/20"
                />
              </div>
              <div className="space-y-1.5 sm:space-y-2">
                <Label htmlFor="bag_type" className="text-xs sm:text-sm font-medium">Bag Type</Label>
                <Input
                  id="bag_type"
                  name="bag_type"
                  value={formData.bag_type}
                  onChange={handleChange}
                  placeholder="e.g. 100ml"
                  className="h-9 sm:h-10 text-sm focus-visible:ring-primary/20"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-primary/10 shadow-sm transition-all hover:border-primary/20">
            <CardHeader className="p-4 lg:p-6 bg-muted/30 border-b">
              <CardTitle className="text-sm sm:text-base lg:text-lg flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-primary" />
                Financial & Status
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 lg:p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5 sm:space-y-2">
                  <Label htmlFor="amount" className="text-xs sm:text-sm font-medium">Amount (₹) <span className="text-red-500">*</span></Label>
                  <Input
                    id="amount"
                    name="amount"
                    type="number"
                    value={formData.amount}
                    onChange={handleChange}
                    required
                    placeholder="0"
                    className="h-9 sm:h-10 text-sm focus-visible:ring-primary/20"
                  />
                </div>
                <div className="space-y-1.5 sm:space-y-2">
                  <Label htmlFor="duration" className="text-xs sm:text-sm font-medium">Duration</Label>
                  <Input
                    id="duration"
                    name="duration"
                    value={formData.duration}
                    onChange={handleChange}
                    placeholder="e.g. 1-3 Years"
                    className="h-9 sm:h-10 text-sm focus-visible:ring-primary/20"
                  />
                </div>
              </div>
              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg mt-4 border border-border/50">
                <div className="space-y-0.5">
                  <Label htmlFor="is_active" className="text-sm font-medium">Active Status</Label>
                  <p className="text-xs text-muted-foreground">Toggle to enable or disable this payment type</p>
                </div>
                <Switch
                  id="is_active"
                  checked={formData.is_active}
                  onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, is_active: checked }))}
                />
              </div>
            </CardContent>
          </Card>
        </div>
        
        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 justify-end pt-2">
          <Button type="button" variant="outline" onClick={() => navigate(-1)} className="h-9 sm:h-10 text-sm w-full sm:w-auto">
            Cancel
          </Button>
          <Button type="submit" disabled={submitting} className="h-9 sm:h-10 text-sm w-full sm:w-auto">
            {submitting ? "Saving..." : "Save Changes"}
            {!submitting && <Save className="w-4 h-4 ml-2" />}
          </Button>
        </div>
      </form>
    </div>
  );
}
