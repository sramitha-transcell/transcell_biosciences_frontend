import { useEffect, useMemo } from "react";
import { Outlet, useLocation, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/redux/store";
import { getPregenClient } from "@/redux/Action/action";
import type { PregenStage } from "@/services/types";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PregenWorkflowTabs } from "./PregenWorkflowTabs";

const PATH_TO_STAGE: Record<string, PregenStage> = {
  "client-details": "enrollment",
  enrollment: "enrollment",
  payment: "payment",
  "health-check": "health-check",
  "detailed-medical-history": "detailed-medical-history",
  "sample-collection": "sample-collection",
  report: "report",
};

export default function PregenWorkflowLayout() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  const { selected, detailsLoading } = useSelector(
    (state: RootState) => state.pregen
  );

  const client =
    id && selected && String(selected.id) === String(id) ? selected : null;

  useEffect(() => {
    if (id && !client) {
      dispatch(getPregenClient(id));
    }
  }, [dispatch, id, client]);

  const activeStage = useMemo<PregenStage>(() => {
    const segments = location.pathname.split("/").filter(Boolean);
    const last = segments[segments.length - 1] || "client-details";
    return PATH_TO_STAGE[last] || "enrollment";
  }, [location.pathname]);

  useEffect(() => {
    if (!id) return;
    const segments = location.pathname.split("/").filter(Boolean);
    const last = segments[segments.length - 1];
    if (!PATH_TO_STAGE[last || ""]) {
      navigate(`/pregen/workflow/${id}/client-details`, { replace: true });
    }
  }, [id, location.pathname, navigate]);

  if (!client && detailsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-3 sm:p-4 lg:p-8 space-y-4 sm:space-y-6">
      <div className="sticky top-16 z-30 -mx-3 sm:-mx-4 lg:-mx-8 px-3 sm:px-4 lg:px-8 pt-2 pb-2 bg-background/95 backdrop-blur border-b space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/pregen")}
              className="h-8 w-8 sm:h-10 sm:w-10 shrink-0"
            >
              <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
            </Button>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-2xl font-bold text-foreground truncate">
                Pregen Workflow
              </h1>
              {client && (
                <p className="text-xs sm:text-sm text-muted-foreground truncate">
                  {[client.first_name, client.middle_name, client.last_name]
                    .filter(Boolean)
                    .join(" ")}{" "}
                  {client.pregen_unique_id ? `• ${client.pregen_unique_id}` : ""}
                </p>
              )}
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/pregen")}
            className="shrink-0 text-xs sm:text-sm"
          >
            Back to List
          </Button>
        </div>

        <PregenWorkflowTabs
          activeStage={activeStage}
          clientId={id}
          client={client}
        />
      </div>

      <Outlet />
    </div>
  );
}
