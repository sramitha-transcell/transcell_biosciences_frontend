import { useEffect } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/redux/store";
import { clearSelectedPregenClient, getPregenClient } from "@/redux/Action/action";
import { ArrowLeft, User, Phone, Mail, Calendar, MapPin, Eye, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AddressDisplay } from "@/components/AddressDisplay";
import { PregenWorkflowTabs } from "./PregenWorkflowTabs";

export default function ClientDetailsView() {
  const navigate = useNavigate();
  const location = useLocation();
  const { id: routeId } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const isWorkflowChild = location.pathname.startsWith("/pregen/workflow/");
  const clientId = routeId || searchParams.get("id") || "";
  const dispatch = useDispatch<AppDispatch>();
  const { selected, selectedId, detailsLoading, error } = useSelector(
    (state: RootState) => state.pregen
  );

  const client =
    clientId && selected && String(selected.id) === clientId ? selected : null;
  const isClientLoading =
    Boolean(clientId) &&
    detailsLoading &&
    (!selectedId || String(selectedId) === clientId ? !client : true);

  useEffect(() => {
    if (clientId) {
      if (!isWorkflowChild || !client) {
        dispatch(getPregenClient(clientId));
      }
    } else {
      dispatch(clearSelectedPregenClient());
    }
  }, [dispatch, clientId, isWorkflowChild, client]);

  if (!clientId) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-6 space-y-4">
            <p className="font-semibold text-lg text-foreground">No client selected</p>
            <Button onClick={() => navigate("/pregen")} className="w-full">
              Back to Pregen List
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isClientLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error && !client) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-6 space-y-4">
            <p className="text-lg font-semibold text-destructive">Unable to load client details</p>
            <p className="text-sm text-muted-foreground">{error}</p>
            <Button variant="outline" onClick={() => navigate("/pregen")} className="w-full">
              Back to Pregen List
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const formattedDob = client?.dob
    ? new Date(client.dob).toISOString().split("T")[0]
    : "—";

  return (
    <div className={isWorkflowChild ? "space-y-4 sm:space-y-6" : "min-h-screen bg-background p-3 sm:p-4 lg:p-8 space-y-4 sm:space-y-6 animate-fade-in"}>
      {!isWorkflowChild && (
        <>
          <div className="flex items-start sm:items-center gap-3 sm:gap-4">
            <Link to="/pregen">
              <Button variant="ghost" size="icon" className="h-8 w-8 sm:h-10 sm:w-10 shrink-0">
                <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
              </Button>
            </Link>
            <div className="flex-1 min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
                <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-foreground">
                  Client Details
                </h1>
                <div className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-0.5 sm:py-1 bg-muted rounded-md w-fit">
                  <Eye className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground" />
                  <span className="text-xs sm:text-sm text-muted-foreground font-medium">View Only</span>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">
                Genetic Counseling Workflow - Client Demographics
              </p>
            </div>
          </div>

          <PregenWorkflowTabs activeStage="enrollment" clientId={clientId} client={client} />
        </>
      )}

      <Card className="border-0 shadow-sm">
        <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-50 border-b p-3 sm:p-4 lg:p-6">
          <CardTitle className="flex items-center gap-2 sm:gap-3 text-blue-700 text-sm sm:text-base lg:text-lg">
            <div className="p-1 sm:p-1.5 bg-blue-100 rounded-lg">
              <User className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600" />
            </div>
            <span>Client Demographics</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 sm:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            <div className="space-y-1">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center gap-1">
                <User className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                First Name
              </p>
              <p className="text-sm sm:text-base font-medium">{client?.first_name || "—"}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground">Middle Name</p>
              <p className="text-sm sm:text-base font-medium">{client?.middle_name || "—"}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground">Last Name</p>
              <p className="text-sm sm:text-base font-medium">{client?.last_name || "—"}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                Date of Birth
              </p>
              <p className="text-sm sm:text-base font-medium">{formattedDob}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground">Gender</p>
              <p className="text-sm sm:text-base font-medium capitalize">{client?.gender || "—"}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center gap-1">
                <Phone className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                Mobile Number
              </p>
              <p className="text-sm sm:text-base font-medium">{client?.mobile_number || "—"}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center gap-1">
                <Phone className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                Alternate Number
              </p>
              <p className="text-sm sm:text-base font-medium">{client?.alternate_number || "—"}</p>
            </div>
            <div className="space-y-1 sm:col-span-2">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center gap-1">
                <Mail className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                Email
              </p>
              <p className="text-sm sm:text-base font-medium break-all">{client?.email || "—"}</p>
            </div>
            <div className="space-y-1 sm:col-span-2 lg:col-span-3">
              <p className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                Address
              </p>
              <div className="text-sm sm:text-base font-medium">
                <AddressDisplay address={client?.address} />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
