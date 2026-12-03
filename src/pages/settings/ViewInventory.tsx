import { useState, useEffect } from "react";
import { useNavigate, Link, useParams } from "react-router-dom";
import { ArrowLeft, Edit, Phone, Mail, User, MessageSquare, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useDispatch, useSelector } from "react-redux";
import { getInventory } from "@/redux/Action/action";
import type { AppDispatch } from "@/redux/store";
import type { RootState } from "@/redux/Reducer/root-reducer";
import type { Inventory } from "@/services/types";

export default function ViewInventory() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const dispatch = useDispatch<AppDispatch>();
  const inventory = useSelector((state: RootState) => state.inventory?.selected);
  const [loading, setLoading] = useState(true);

  // Get user role
  const { user: reduxUser } = useSelector((state: RootState) => state.auth);
  const user = reduxUser || (() => {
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

  if (!inventory) {
    return (
      <div className="p-3 sm:p-4 lg:p-8 animate-fade-in">
        <div className="text-center py-8 sm:py-12">
          <h3 className="text-base sm:text-lg font-semibold mb-2">Inventory not found</h3>
          <p className="text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">The inventory item you're looking for doesn't exist.</p>
          <Link to="/settings/inventory">
            <Button className="h-9 sm:h-10 text-sm">Back to Inventory</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-3 sm:p-4 lg:p-8 space-y-4 sm:space-y-6 animate-fade-in">
      {/* Breadcrumb */}
      <div className="text-xs sm:text-sm text-muted-foreground">
        <Link to="/settings" className="hover:text-foreground">Settings</Link> &gt; 
        <Link to="/settings/inventory" className="hover:text-foreground"> Inventory</Link> &gt; 
        <span className="text-foreground font-medium"> View Inventory</span>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-start sm:items-center gap-3 sm:gap-4">
          <Link to="/settings/inventory">
            <Button variant="ghost" size="icon" className="h-8 w-8 sm:h-10 sm:w-10 shrink-0">
              <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-foreground">Inventory Details</h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">View inventory information</p>
          </div>
        </div>
        {!isAdmin && (
          <Link to={`/settings/inventory/edit/${inventory.id}`} className="w-full sm:w-auto">
            <Button variant="outline" className="w-full sm:w-auto h-9 sm:h-10 text-sm">
              <Edit className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
              Edit
            </Button>
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Main Information */}
        <div className="lg:col-span-2 space-y-4 sm:space-y-6">
          <Card>
            <CardHeader className="p-3 sm:p-4 lg:p-6">
              <CardTitle className="flex items-center gap-1.5 sm:gap-2 text-sm sm:text-base lg:text-lg">
                <User className="h-4 w-4 sm:h-5 sm:w-5" />
                Personal Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 sm:space-y-4 p-3 sm:p-4 lg:p-6 pt-0">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="text-xs sm:text-sm font-medium text-muted-foreground">Name</label>
                  <p className="text-sm sm:text-base font-medium">{inventory.name}</p>
                </div>
                <div>
                  <label className="text-xs sm:text-sm font-medium text-muted-foreground">Role</label>
                  <div className="mt-0.5 sm:mt-1">
                    <Badge variant="secondary" className="text-xs">{inventory.role}</Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="p-3 sm:p-4 lg:p-6">
              <CardTitle className="flex items-center gap-1.5 sm:gap-2 text-sm sm:text-base lg:text-lg">
                <MessageSquare className="h-4 w-4 sm:h-5 sm:w-5" />
                Feedback
              </CardTitle>
            </CardHeader>
            <CardContent className="p-3 sm:p-4 lg:p-6 pt-0">
              <div className="bg-muted/50 rounded-lg p-3 sm:p-4">
                <p className="text-xs sm:text-sm whitespace-pre-wrap">{inventory.feedback}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-4 sm:space-y-6">
          <Card>
            <CardHeader className="p-3 sm:p-4 lg:p-6">
              <CardTitle className="flex items-center gap-1.5 sm:gap-2 text-sm sm:text-base lg:text-lg">
                <Phone className="h-4 w-4 sm:h-5 sm:w-5" />
                Contact Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 sm:space-y-4 p-3 sm:p-4 lg:p-6 pt-0">
              <div>
                <label className="text-xs sm:text-sm font-medium text-muted-foreground">Mobile Number</label>
                <p className="text-sm sm:text-base">{inventory.mobile}</p>
              </div>
              <div>
                <label className="text-xs sm:text-sm font-medium text-muted-foreground">Email Address</label>
                <p className="text-sm sm:text-base break-all">{inventory.email}</p>
              </div>
            </CardContent>
          </Card>

          </div>
      </div>
    </div>
  );
}
