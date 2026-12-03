import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/redux/store";
import { getTransvidanCase, updateTransvidanCase } from "@/redux/Action/action";
import { uploadFile } from "@/services/api/fileUpload";
import { ArrowLeft, Save, Upload, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner"; // Using sonner for consistency

type FormErrors = {
  courierPartner?: string;
  shipmentDate?: string;
  dateOfApplication?: string;
  infusionDetails?: string;
  responsibleDoctor?: string;
  facility?: string;
};

export default function ProductShipment() {
  const navigate = useNavigate();
  const { id: caseId } = useParams<{ id: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const { selected: existingCase, detailsLoading } = useSelector(
    (state: RootState) => state.transvidan
  );

  const [shipmentData, setShipmentData] = useState({
    courierPartner: "",
    shipmentDate: "",
    applicationDate: "",
    infusionDate: "",
    infusionTime: "",
    responsibleDoctor: "",
    facility: "",
    trackingId: "",
    infusionDetails: "",
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [showTrackingDialog, setShowTrackingDialog] = useState(false);
  const [shipmentFile, setShipmentFile] = useState<File | null>(null);
  const [shipmentPreview, setShipmentPreview] = useState<string | null>(null);

  useEffect(() => {
    if (caseId) {
      dispatch(getTransvidanCase(caseId));
    }
  }, [dispatch, caseId]);

  useEffect(() => {
    if (existingCase) {
      // Reset form when case loads
      setShipmentData({
        courierPartner: "",
        shipmentDate: "",
        applicationDate: "",
        infusionDate: "",
        infusionTime: "",
        responsibleDoctor: "",
        facility: "",
        trackingId: "",
        infusionDetails: "",
      });
    }
  }, [existingCase]);

  const handleShipmentChange = (
    field: keyof typeof shipmentData,
    value: string
  ) => {
    setShipmentData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setShipmentFile(file);
      const preview = URL.createObjectURL(file);
      setShipmentPreview(preview);
    }
  };

  const generateTrackingId = () => {
    const timestamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 15);
    const random = Math.floor(1000 + Math.random() * 9000);
    const trackingId = `SHP${timestamp}${random}`;
    setShipmentData((prev) => ({ ...prev, trackingId }));
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // Shipment Validation
    if (!shipmentData.courierPartner) {
      newErrors.courierPartner = "Courier Partner is required.";
    }
    if (!shipmentData.shipmentDate) {
      newErrors.shipmentDate = "Shipment Date is required.";
    }

    // Application Validation
    if (!shipmentData.applicationDate) {
      newErrors.dateOfApplication = "Date of Application is required.";
    }
    if (!shipmentData.infusionDetails) {
      newErrors.infusionDetails = "Infusion Details are required.";
    } else if (shipmentData.infusionDetails.length > 500) {
      newErrors.infusionDetails = "Cannot exceed 500 characters.";
    }
    if (!shipmentData.responsibleDoctor) {
      newErrors.responsibleDoctor = "Responsible Doctor is required.";
    } else if (shipmentData.responsibleDoctor.length > 100) {
      newErrors.responsibleDoctor = "Cannot exceed 100 characters.";
    }
    if (!shipmentData.facility) {
      newErrors.facility = "Facility is required.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      toast.error("Please correct the errors in the form.");
      return;
    }

    try {
      let shipmentUrl = "";
      if (shipmentFile) {
        shipmentUrl = await uploadFile(shipmentFile, "transvidan");
      }

      const payload = {
        enrollment_step: "product-shipment" as const,
        status: "product-shipment",
      };

      if (caseId && existingCase) {
        await dispatch(updateTransvidanCase(caseId, payload));
        toast.success("Product Shipment Details Saved", {
          description: `Tracking ID: ${shipmentData.trackingId}`,
        });
        setTimeout(() => {
          navigate(`/transvidhan/follow-up-1/${caseId}`);
        }, 1000);
      } else {
        toast.error("Case not found. Please start from patient enrollment.");
        navigate("/transvidhan");
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to save shipment details");
    }
  };

  return (
    <div className="min-h-screen p-4 lg:p-8 space-y-6 animate-fade-in">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/transvidhan">TransVidhan</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Product Shipment & Application</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate(`/transvidhan/sample-processing/${caseId}`)}
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
            Product Shipment & Application
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Track product delivery and application details
          </p>
        </div>
      </div>

      <div className="mx-auto space-y-6">
        {/* Status Progress Bar (No changes needed) */}
        <Card>
          {/* ... */}
        </Card>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Shipment Details */}
          <Card>
            <CardHeader>
              <CardTitle>Shipment Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="courierPartner">
                    Courier Partner <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={shipmentData.courierPartner}
                    onValueChange={(value) =>
                      handleShipmentChange("courierPartner", value)
                    }
                    disabled={detailsLoading}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select courier" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bluedart">BlueDart</SelectItem>
                      <SelectItem value="dhl">DHL Express</SelectItem>
                      <SelectItem value="fedex">FedEx</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.courierPartner && (
                    <p className="text-sm text-red-500 mt-1">
                      {errors.courierPartner}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="shipmentDate">
                    Shipment Date <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="shipmentDate"
                    type="date"
                    value={shipmentData.shipmentDate}
                    onChange={(e) =>
                      handleShipmentChange("shipmentDate", e.target.value)
                    }
                    disabled={detailsLoading}
                  />
                  {errors.shipmentDate && (
                    <p className="text-sm text-red-500 mt-1">
                      {errors.shipmentDate}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="trackingId">Tracking ID</Label>
                  <Input
                    id="trackingId"
                    value={shipmentData.trackingId}
                    disabled
                    className="bg-muted"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={generateTrackingId}
                  >
                    Generate Tracking ID
                  </Button>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="shipmentFile">Shipment File</Label>
                  <Input
                    id="shipmentFile"
                    type="file"
                    onChange={handleFileChange}
                  />
                  {shipmentPreview && (
                    <img
                      src={shipmentPreview}
                      alt="Shipment File Preview"
                      className="w-full h-48 object-cover"
                    />
                  )}
                </div>
              </div>

              <div className="p-4 border rounded-lg bg-muted/50">
                {/* ... (Live tracking status) */}
              </div>
            </CardContent>
          </Card>

          {/* Application Details */}
          <Card>
            <CardHeader>
              <CardTitle>Application Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="applicationDate">
                    Date of Application <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="applicationDate"
                    type="date"
                    value={shipmentData.applicationDate}
                    onChange={(e) =>
                      handleShipmentChange("applicationDate", e.target.value)
                    }
                    disabled={detailsLoading}
                  />
                  {errors.dateOfApplication && (
                    <p className="text-sm text-red-500 mt-1">
                      {errors.dateOfApplication}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="infusionDetails">
                    Infusion Details <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="infusionDetails"
                    placeholder="Enter infusion information"
                    value={shipmentData.infusionDetails}
                    onChange={(e) =>
                      handleShipmentChange("infusionDetails", e.target.value)
                    }
                    maxLength={500}
                    disabled={detailsLoading}
                  />
                  {errors.infusionDetails && (
                    <p className="text-sm text-red-500 mt-1">
                      {errors.infusionDetails}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="responsibleDoctor">
                    Responsible Doctor <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="responsibleDoctor"
                    placeholder="Doctor's name"
                    value={shipmentData.responsibleDoctor}
                    onChange={(e) =>
                      handleShipmentChange("responsibleDoctor", e.target.value)
                    }
                    maxLength={100}
                    disabled={detailsLoading}
                  />
                  {errors.responsibleDoctor && (
                    <p className="text-sm text-red-500 mt-1">
                      {errors.responsibleDoctor}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="facility">
                    Facility <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={shipmentData.facility}
                    onValueChange={(value) =>
                      handleShipmentChange("facility", value)
                    }
                    disabled={detailsLoading}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select facility" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="apollo">
                        Apollo Cancer Centre
                      </SelectItem>
                      <SelectItem value="tata">
                        Tata Memorial Hospital
                      </SelectItem>
                      <SelectItem value="fortis">
                        Fortis Cancer Institute
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.facility && (
                    <p className="text-sm text-red-500 mt-1">
                      {errors.facility}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex flex-col sm:flex-row gap-3">
            <Button type="submit" disabled={detailsLoading} className="flex-1 sm:flex-none">
              <Save className="h-4 w-4 mr-2" />
              Save & Continue to Follow-up
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate(`/transvidhan/sample-processing/${caseId}`)}
              className="flex-1 sm:flex-none"
            >
              Back
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
