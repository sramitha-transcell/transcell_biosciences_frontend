import { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/redux/store";
import { getTransvidanCase, updateTransvidanCase } from "@/redux/Action/action";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import PatientEditForm from "./PatientEditForm";

export default function PatientEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { selected: caseData, detailsLoading } = useSelector(
    (state: RootState) => state.transvidan
  );

  useEffect(() => {
    if (id) {
      dispatch(getTransvidanCase(id));
    }
  }, [dispatch, id]);

  const handleSave = async (formData: any) => {
    if (!id || !caseData) return;
    
    try {
      await dispatch(updateTransvidanCase(id, formData));
      // Don't navigate automatically - let the user stay on edit page
      // This allows for multiple draft saves without losing context
    } catch (error: any) {
      console.error("Failed to update patient:", error);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col p-3 sm:p-4 lg:p-6 space-y-4 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3 sm:gap-4">
        <Button variant="outline" size="icon" onClick={() => navigate(`/transvidhan`)} className="h-8 w-8 sm:h-10 sm:w-10 shrink-0">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-foreground">Edit Patient Details</h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Update patient information for HSCT personalization
          </p>
        </div>
      </div>

      {/* Patient Edit Form */}
      <PatientEditForm 
        caseData={caseData}
        onSave={handleSave}
        loading={detailsLoading}
      />
    </div>
  );
}
