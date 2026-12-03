import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/redux/store";
import { getTransvidanCase, updateTransvidanCase } from "@/redux/Action/action";
import { ArrowLeft, Upload, CheckCircle2, Clock, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { toast } from "sonner";
import { uploadFile } from "@/services/api/fileUpload";

const processingStages = [
  {
    id: 1,
    title: "Received at Transcell Facility",
    key: "received",
  },
  {
    id: 2,
    title: "Under Processing (GMP Logs)",
    key: "processing",
  },
  {
    id: 3,
    title: "Product Ready for QC",
    key: "qc_ready",
  },
  {
    id: 4,
    title: "Product COA Generated",
    key: "coa_generated",
  },
];

export default function SampleProcessing() {
  const navigate = useNavigate();
  const { id: caseId } = useParams<{ id: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const { selected: caseData, detailsLoading } = useSelector(
    (state: RootState) => state.transvidan
  );

  const [formData, setFormData] = useState({
    processingNotes: "",
    qcResults: "",
    coaNumber: "",
    batchNumber: "",
  });
  const [coaFile, setCoaFile] = useState<File | null>(null);
  const [coaPreview, setCoaPreview] = useState<string | null>(null);

  useEffect(() => {
    if (caseId) {
      dispatch(getTransvidanCase(caseId));
    }
  }, [dispatch, caseId]);

  useEffect(() => {
    if (caseData) {
      setFormData({
        processingNotes: "",
        qcResults: "",
        coaNumber: "",
        batchNumber: "",
      });
    }
  }, [caseData]);

  const getStageStatus = (stageKey: string) => {
    // Determine stage status based on enrollment_step
    if (!caseData?.enrollment_step) return "pending";
    
    const stepOrder = [
      "sample-tracking",
      "sample-processing", 
      "product-shipment",
      "follow-up-1",
      "follow-up-2", 
      "follow-up-3"
    ];
    
    const currentStepIndex = stepOrder.indexOf(caseData.enrollment_step);
    const stageOrder = ["received", "processing", "qc_ready", "coa_generated"];
    const stageIndex = stageOrder.indexOf(stageKey);
    
    if (currentStepIndex > stepOrder.indexOf("sample-processing")) {
      return "completed";
    } else if (currentStepIndex === stepOrder.indexOf("sample-processing")) {
      return stageIndex <= 1 ? "completed" : stageIndex === 2 ? "in-progress" : "pending";
    }
    
    return "pending";
  };

  const getStageTimestamp = (stageKey: string) => {
    const status = getStageStatus(stageKey);
    if (status === "completed") {
      return caseData?.updatedAt?.split('T')[0] || "-";
    }
    return status === "in-progress" ? "In Progress" : "-";
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return (
          <Badge className="bg-green-100 text-green-800 border-green-200">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Completed
          </Badge>
        );
      case "in-progress":
        return (
          <Badge className="bg-blue-100 text-blue-800 border-blue-200">
            <Clock className="h-3 w-3 mr-1" />
            In Progress
          </Badge>
        );
      default:
        return <Badge variant="outline">Pending</Badge>;
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
      const maxSize = 10 * 1024 * 1024; // 10MB
      
      if (!allowedTypes.includes(file.type)) {
        toast.error("Only PDF, JPG, JPEG, and PNG files are allowed.");
        return;
      }
      
      if (file.size > maxSize) {
        toast.error("File size must be less than 10MB.");
        return;
      }
      
      setCoaFile(file);
      setCoaPreview(file.name);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!caseId || !caseData) {
      toast.error("Case not found. Please start from patient enrollment.");
      navigate("/transvidhan");
      return;
    }

    try {
      let coaUrl = "";
      if (coaFile) {
        coaUrl = await uploadFile(coaFile, "transvidan");
      }

      const payload = {
        enrollment_step: "product-shipment" as const,
        status: "product-shipment",
      };

      await dispatch(updateTransvidanCase(caseId, payload));
      toast.success("Sample processing completed successfully!");
      setTimeout(() => {
        navigate(`/transvidhan/product-shipment/${caseId}`);
      }, 1000);
    } catch (error: any) {
      toast.error(error.message || "Failed to save processing details");
    }
  };

  if (detailsLoading || !caseData) {
    return (
      <div className="min-h-screen p-4 lg:p-8 space-y-6 animate-fade-in">
        <div className="text-center py-12">
          <p className="text-muted-foreground">Loading case details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 lg:p-8 space-y-6 animate-fade-in">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/transvidhan">TransVidhan</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Sample Processing</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate(`/transvidhan/sample-tracking/${caseId}`)}
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Sample Processing</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Track sample processing and quality control
          </p>
        </div>
      </div>

      {/* Processing Timeline */}
      <Card>
        <CardHeader>
          <CardTitle>Processing Timeline</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {processingStages.map((stage) => {
              const status = getStageStatus(stage.key);
              const timestamp = getStageTimestamp(stage.key);
              
              return (
                <div key={stage.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${
                      status === "completed" ? "bg-green-500" : 
                      status === "in-progress" ? "bg-blue-500" : "bg-gray-300"
                    }`} />
                    <div>
                      <h3 className="font-medium">{stage.title}</h3>
                      <p className="text-sm text-muted-foreground">{timestamp}</p>
                    </div>
                  </div>
                  {getStatusBadge(status)}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Processing Details Form */}
      <Card>
        <CardHeader>
          <CardTitle>Processing Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="batchNumber">Batch Number</Label>
                <Input
                  id="batchNumber"
                  value={formData.batchNumber}
                  onChange={(e) => setFormData(prev => ({ ...prev, batchNumber: e.target.value }))}
                  placeholder="Enter batch number"
                  disabled={detailsLoading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="coaNumber">COA Number</Label>
                <Input
                  id="coaNumber"
                  value={formData.coaNumber}
                  onChange={(e) => setFormData(prev => ({ ...prev, coaNumber: e.target.value }))}
                  placeholder="Enter COA number"
                  disabled={detailsLoading}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="processingNotes">Processing Notes</Label>
              <Textarea
                id="processingNotes"
                value={formData.processingNotes}
                onChange={(e) => setFormData(prev => ({ ...prev, processingNotes: e.target.value }))}
                placeholder="Enter processing notes and observations"
                rows={3}
                disabled={detailsLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="qcResults">QC Results</Label>
              <Textarea
                id="qcResults"
                value={formData.qcResults}
                onChange={(e) => setFormData(prev => ({ ...prev, qcResults: e.target.value }))}
                placeholder="Enter quality control results"
                rows={3}
                disabled={detailsLoading}
              />
            </div>

            <div className="space-y-2">
              <Label>Upload COA Document</Label>
              <input
                type="file"
                id="coaUpload"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileChange}
                className="hidden"
                disabled={detailsLoading}
              />
              <div 
                className="border-2 border-dashed border-border rounded-lg p-4 text-center hover:border-primary/50 transition-colors cursor-pointer"
                onClick={() => document.getElementById('coaUpload')?.click()}
              >
                <Upload className="h-6 w-6 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground mb-2">
                  Upload Certificate of Analysis
                </p>
                <Button type="button" variant="outline" size="sm" disabled={detailsLoading}>
                  <Upload className="h-4 w-4 mr-2" />
                  Browse Files
                </Button>
              </div>
              {coaPreview && (
                <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded">
                  <p className="text-sm text-green-800">
                    <FileText className="h-4 w-4 inline mr-1" />
                    Selected: {coaPreview}
                  </p>
                </div>
              )}
            </div>

            <div className="flex gap-3 pt-4">
              <Button type="submit" disabled={detailsLoading}>
                Complete Processing & Continue
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate(`/transvidhan/sample-tracking/${caseId}`)}
                disabled={detailsLoading}
              >
                Back
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
