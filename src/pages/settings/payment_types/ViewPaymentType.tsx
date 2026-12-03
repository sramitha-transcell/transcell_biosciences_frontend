import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Edit, Loader2, CreditCard, Tag, Calendar, Activity, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useDispatch } from "react-redux";
import { getPaymentTypeById } from "@/redux/Action/action";
import type { AppDispatch } from "@/redux/store";

export default function ViewPaymentType() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const dispatch = useDispatch<AppDispatch>();
  const [paymentType, setPaymentType] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        if (!id) return;
        const response: any = await dispatch(getPaymentTypeById(id));
        if (response?.meta?.status && response.data) {
          setPaymentType(response.data);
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

  if (!paymentType) return null;

  return (
    <div className="p-3 sm:p-4 lg:p-8 space-y-4 sm:space-y-6 animate-fade-in">
      {/* Breadcrumb */}
      <div className="text-xs sm:text-sm text-muted-foreground">
        <Link to="/settings" className="hover:text-foreground">Settings</Link> &gt;{" "}
        <Link to="/settings/payment-types" className="hover:text-foreground">Payment Types</Link> &gt;{" "}
        <span className="text-foreground font-medium">View</span>
      </div>

      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3 sm:gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="h-8 w-8 sm:h-10 sm:w-10 shrink-0">
            <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
          </Button>
          <div>
            <div className="flex items-center gap-2 sm:gap-3">
              <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-foreground">
                {paymentType.payment_type_name}
              </h1>
              <Badge variant={paymentType.is_active ? "default" : "secondary"} className="mt-1">
                {paymentType.is_active ? "Active" : "Inactive"}
              </Badge>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">ID: {paymentType.id}</p>
          </div>
        </div>
        <Button onClick={() => navigate(`/settings/payment-types/edit/${paymentType.id}`)} className="h-9 sm:h-10 text-xs sm:text-sm shrink-0">
          <Edit className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
          Edit
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {/* Basic Information */}
        <Card className="border-primary/10 shadow-sm transition-all hover:border-primary/20 h-full">
          <CardHeader className="p-4 lg:p-6 bg-muted/30 border-b">
            <CardTitle className="text-sm sm:text-base lg:text-lg flex items-center gap-2">
              <Info className="h-4 w-4 text-primary" />
              Basic Details
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 lg:p-6 space-y-4">
            <div>
              <p className="text-xs sm:text-sm text-muted-foreground mb-1">Name</p>
              <p className="font-medium text-sm sm:text-base">{paymentType.payment_type_name}</p>
            </div>
            <div>
              <p className="text-xs sm:text-sm text-muted-foreground mb-1">Description</p>
              <p className="font-medium text-sm sm:text-base">{paymentType.description || "N/A"}</p>
            </div>
            <div>
              <p className="text-xs sm:text-sm text-muted-foreground mb-1">Category</p>
              <Badge variant="outline">
                {paymentType.category_type === "Transvidhan" ? "Cryo" : paymentType.category_type}
              </Badge>
            </div>
            {paymentType.bag_type && (
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground mb-1">Bag Type</p>
                <p className="font-medium text-sm sm:text-base">{paymentType.bag_type}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Financial Information */}
        <Card className="border-primary/10 shadow-sm transition-all hover:border-primary/20 h-full">
          <CardHeader className="p-4 lg:p-6 bg-muted/30 border-b">
            <CardTitle className="text-sm sm:text-base lg:text-lg flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-primary" />
              Financial & Duration
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 lg:p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground mb-1">Amount</p>
                <p className="font-bold text-lg sm:text-xl text-primary">₹{paymentType.amount?.toLocaleString()}</p>
              </div>
              {paymentType.actual_amount !== undefined && (
                <div>
                  <p className="text-xs sm:text-sm text-muted-foreground mb-1">Actual Amount</p>
                  <p className="font-bold text-lg sm:text-xl text-primary">₹{paymentType.actual_amount?.toLocaleString()}</p>
                </div>
              )}
            </div>
            <div className="pt-2">
              <p className="text-xs sm:text-sm text-muted-foreground mb-1 flex items-center gap-1">
                <Calendar className="h-3 w-3" /> Duration
              </p>
              <p className="font-medium text-sm sm:text-base">{paymentType.duration !== "null" ? paymentType.duration : "N/A"}</p>
            </div>
            <div className="grid grid-cols-2 gap-4 pt-4 border-t mt-4">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground mb-1">Created At</p>
                <p className="font-medium text-xs sm:text-sm">{new Date(paymentType.created_at).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground mb-1">Updated At</p>
                <p className="font-medium text-xs sm:text-sm">{new Date(paymentType.updatedAt || paymentType.updated_at).toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
