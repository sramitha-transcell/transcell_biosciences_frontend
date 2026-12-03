import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft, User, Phone, MapPin, Loader2, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { useDispatch, useSelector } from "react-redux";
import { getTerritoryManager, listSalesExecutives, deleteTerritoryManager } from "@/redux/Action/action";
import type { RootState } from "@/redux/Reducer/root-reducer";
import type { AppDispatch } from "@/redux/store";
import type { SalesExecutive } from "@/services/types";

export default function ViewTerritoryManager() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const dispatch = useDispatch<AppDispatch>();
  const [loading, setLoading] = useState(true);
  
  const managerData = useSelector((state: RootState) => state.territoryManager.selected);
  const salesExecutivesList = useSelector((state: RootState) => state.salesExecutive.list) as SalesExecutive[];
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    dispatch(listSalesExecutives({ is_active: true, per_page: 100 }));
  }, [dispatch]);

  useEffect(() => {
    if (!id) return;
    dispatch(getTerritoryManager(id))
      .then(() => setLoading(false))
      .catch(() => {
        toast({
          title: "Error",
          description: "Failed to load territory manager details",
          variant: "destructive",
        });
        navigate("/settings/territory-managers");
      });
  }, [id, navigate, toast, dispatch]);

  const handleDelete = async () => {
    if (!id) return;
    if (window.confirm("Are you sure you want to delete this territory manager?")) {
      setIsDeleting(true);
      try {
        await dispatch(deleteTerritoryManager(id));
        toast({ title: "Success", description: "Territory manager deleted successfully" });
        navigate("/settings/territory-managers");
      } catch (error: any) {
        toast({ title: "Error", description: error?.message || "Failed to delete territory manager", variant: "destructive" });
        setIsDeleting(false);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!managerData) {
    return null;
  }

  // Find assigned sales executives
  const assignedSEs = salesExecutivesList.filter(se => 
    managerData.assigned_sales_executives?.includes(se.id)
  );

  return (
    <div className="min-h-screen p-3 sm:p-4 lg:p-8 space-y-4 sm:space-y-6 animate-fade-in">
      <div className="text-xs sm:text-sm text-muted-foreground">
        <Link to="/settings" className="hover:text-foreground">Settings</Link> &gt;{" "}
        <Link to="/settings/territory-managers" className="hover:text-foreground">Territory Managers</Link> &gt;{" "}
        <span className="text-foreground font-medium">View Territory Manager</span>
      </div>

      <div className="flex items-start sm:items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-center gap-3 sm:gap-4">
          <Button variant="outline" size="icon" onClick={() => navigate("/settings/territory-managers")} className="h-8 w-8 sm:h-10 sm:w-10 shrink-0">
            <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
          </Button>
          <div>
            <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-foreground">Territory Manager Details</h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">ID: {managerData.id} {managerData.unique_id ? `| Unique ID: ${managerData.unique_id}` : ''}</p>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader className="p-3 sm:p-4 lg:p-6">
          <CardTitle className="flex items-center gap-2 text-sm sm:text-base lg:text-lg">
            <User className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
            Manager Details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 sm:space-y-4 p-3 sm:p-4 lg:p-6 pt-0">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <p className="text-xs sm:text-sm text-muted-foreground">Full Name</p>
              <p className="font-medium text-sm sm:text-base text-foreground">{managerData.name}</p>
            </div>
            <div>
              <p className="text-xs sm:text-sm text-muted-foreground">Email Address</p>
              <p className="font-medium text-sm sm:text-base text-foreground break-all">{managerData.email}</p>
            </div>
            <div>
              <p className="text-xs sm:text-sm text-muted-foreground flex items-center gap-1">
                <Phone className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> Mobile Number
              </p>
              <p className="font-medium text-sm sm:text-base text-foreground">{managerData.mobile_number}</p>
            </div>
          </div>

          <Separator />

          <div>
            <p className="text-xs sm:text-sm text-muted-foreground flex items-center gap-1.5 sm:gap-2 mb-2 sm:mb-3">
              <MapPin className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              Address Information
            </p>
            <div className="ml-4 sm:ml-6 space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="space-y-1 sm:space-y-2">
                  <p className="text-[10px] sm:text-xs text-muted-foreground">Street No.</p>
                  <p className="font-medium text-sm sm:text-base">{managerData.address?.street_no || '-'}</p>
                </div>
                <div className="space-y-1 sm:space-y-2">
                  <p className="text-[10px] sm:text-xs text-muted-foreground">Block</p>
                  <p className="font-medium text-sm sm:text-base">{managerData.address?.block || '-'}</p>
                </div>
                <div className="space-y-1 sm:space-y-2">
                  <p className="text-[10px] sm:text-xs text-muted-foreground">Area</p>
                  <p className="font-medium text-sm sm:text-base">{managerData.address?.area || '-'}</p>
                </div>
                <div className="space-y-1 sm:space-y-2">
                  <p className="text-[10px] sm:text-xs text-muted-foreground">City</p>
                  <p className="font-medium text-sm sm:text-base">{managerData.address?.city || '-'}</p>
                </div>
                <div className="space-y-1 sm:space-y-2">
                  <p className="text-[10px] sm:text-xs text-muted-foreground">State</p>
                  <p className="font-medium text-sm sm:text-base">{managerData.address?.state || '-'}</p>
                </div>
                <div className="space-y-1 sm:space-y-2">
                  <p className="text-[10px] sm:text-xs text-muted-foreground">Pincode</p>
                  <p className="font-medium text-sm sm:text-base">{managerData.address?.postal_code || '-'}</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="p-3 sm:p-4 lg:p-6">
          <CardTitle className="flex items-center gap-2 text-sm sm:text-base lg:text-lg">
            <Users className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
            Assigned Sales Executives ({assignedSEs.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-3 sm:p-4 lg:p-6 pt-0">
          {assignedSEs.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {assignedSEs.map(se => (
                <div key={se.id} className="p-3 bg-muted/30 rounded-md border text-sm">
                  <div className="font-medium">{se.full_name}</div>
                  <div className="text-muted-foreground text-xs mt-1">CHP Code: {se.chp_code}</div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No sales executives assigned.</p>
          )}
        </CardContent>
      </Card>

      <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
        <Link to={`/settings/territory-managers/${id}/edit`}>
          <Button className="w-full sm:w-auto h-9 sm:h-10 text-sm">Edit</Button>
        </Link>
        <Button variant="destructive" onClick={handleDelete} disabled={isDeleting} className="w-full sm:w-auto h-9 sm:h-10 text-sm">
          {isDeleting ? "Deleting..." : "Delete"}
        </Button>
        <Button variant="outline" onClick={() => navigate("/settings/territory-managers")} className="h-9 sm:h-10 text-sm">
          Back to List
        </Button>
      </div>
    </div>
  );
}
