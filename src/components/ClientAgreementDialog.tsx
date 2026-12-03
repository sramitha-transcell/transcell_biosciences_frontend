import { useState } from "react";
import { FileText, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { SignaturePad } from "@/components/SignaturePad";
import { toast } from "sonner";

interface ClientAgreementDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave?: () => void;
}

export const ClientAgreementDialog = ({
  open,
  onOpenChange,
  onSave,
}: ClientAgreementDialogProps) => {
  const [formData, setFormData] = useState({
    // Mother's Information
    motherFirstName: "",
    motherSurname: "",
    motherEDD: "",
    motherOccupation: "",
    motherResPhone: "",
    motherWorkPhone: "",
    motherCell1: "",
    motherCell2: "",
    motherEmail1: "",
    motherEmail2: "",
    scheduledCesarean: "",
    multipleBirths: "",
    multipleBirthsDetails: "",
    permanentAddress: "",
    houseAddress: "",
    city: "",
    state: "",
    postalCode: "",
    
    // Father's Information
    fatherFirstName: "",
    fatherMiddleName: "",
    fatherSurname: "",
    fatherOccupation: "",
    fatherResPhone: "",
    fatherWorkPhone: "",
    fatherCell: "",
    fatherEmail1: "",
    fatherEmail2: "",
    
    // Delivery Information
    deliveryHospitalName: "",
    deliveryHospitalLocation: "",
    deliveryHospitalContact: "",
    deliveryDoctorName: "",
    deliveryDoctorPhone: "",
    
    // Health Questionnaire
    healthyToday: "",
    pregnancyComplications: "",
    hivTest: "",
    hepatitisB: "",
    hepatitisC: "",
    syphilisTest: "",
  });

  const [consentChecked, setConsentChecked] = useState(false);
  const [signature, setSignature] = useState<string | null>(null);

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    if (!consentChecked) {
      toast.error("Please agree to the terms and conditions");
      return;
    }
    if (!signature) {
      toast.error("Please provide your signature");
      return;
    }
    
    toast.success("Client Agreement saved successfully!");
    onSave?.();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh] p-0">
        <DialogHeader className="px-6 pt-6 pb-4 border-b bg-gradient-to-r from-primary/5 to-primary/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <FileText className="h-6 w-6 text-primary" />
              </div>
              <div>
                <DialogTitle className="text-2xl font-bold">Client Agreement</DialogTitle>
                <DialogDescription className="text-sm mt-1">
                  Individual Account - Client Information & Health Questionnaire
                </DialogDescription>
              </div>
            </div>
          </div>
        </DialogHeader>

        <ScrollArea className="h-[calc(90vh-180px)] px-6">
          <div className="space-y-6 py-6">
            {/* Mother's Information */}
            <Card className="border-primary/20 bg-gradient-to-br from-background to-muted/20">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <div className="h-8 w-1 bg-primary rounded-full" />
                  1. Mother's Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Client Name (First Name)</Label>
                    <Input
                      value={formData.motherFirstName}
                      onChange={(e) => handleInputChange("motherFirstName", e.target.value)}
                      placeholder="Enter first name"
                    />
                  </div>
                  <div>
                    <Label>Surname</Label>
                    <Input
                      value={formData.motherSurname}
                      onChange={(e) => handleInputChange("motherSurname", e.target.value)}
                      placeholder="Enter surname"
                    />
                  </div>
                  <div>
                    <Label>Expected Date of Delivery (EDD)</Label>
                    <Input
                      type="date"
                      value={formData.motherEDD}
                      onChange={(e) => handleInputChange("motherEDD", e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Occupation</Label>
                    <Input
                      value={formData.motherOccupation}
                      onChange={(e) => handleInputChange("motherOccupation", e.target.value)}
                      placeholder="Enter occupation"
                    />
                  </div>
                  <div>
                    <Label>Telephone (Residence)</Label>
                    <Input
                      value={formData.motherResPhone}
                      onChange={(e) => handleInputChange("motherResPhone", e.target.value)}
                      placeholder="Enter residence phone"
                    />
                  </div>
                  <div>
                    <Label>Work Phone</Label>
                    <Input
                      value={formData.motherWorkPhone}
                      onChange={(e) => handleInputChange("motherWorkPhone", e.target.value)}
                      placeholder="Enter work phone"
                    />
                  </div>
                  <div>
                    <Label>Cell Phone 1</Label>
                    <Input
                      value={formData.motherCell1}
                      onChange={(e) => handleInputChange("motherCell1", e.target.value)}
                      placeholder="Enter cell phone 1"
                    />
                  </div>
                  <div>
                    <Label>Cell Phone 2</Label>
                    <Input
                      value={formData.motherCell2}
                      onChange={(e) => handleInputChange("motherCell2", e.target.value)}
                      placeholder="Enter cell phone 2"
                    />
                  </div>
                  <div>
                    <Label>Email 1</Label>
                    <Input
                      type="email"
                      value={formData.motherEmail1}
                      onChange={(e) => handleInputChange("motherEmail1", e.target.value)}
                      placeholder="Enter email 1"
                    />
                  </div>
                  <div>
                    <Label>Email 2</Label>
                    <Input
                      type="email"
                      value={formData.motherEmail2}
                      onChange={(e) => handleInputChange("motherEmail2", e.target.value)}
                      placeholder="Enter email 2"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div>
                    <Label>Scheduled Cesarean</Label>
                    <RadioGroup
                      value={formData.scheduledCesarean}
                      onValueChange={(value) => handleInputChange("scheduledCesarean", value)}
                      className="flex gap-4 mt-2"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="yes" id="cesarean-yes" />
                        <Label htmlFor="cesarean-yes" className="font-normal cursor-pointer">
                          YES
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="no" id="cesarean-no" />
                        <Label htmlFor="cesarean-no" className="font-normal cursor-pointer">
                          NO
                        </Label>
                      </div>
                    </RadioGroup>
                  </div>
                  <div>
                    <Label>Multiple Births</Label>
                    <RadioGroup
                      value={formData.multipleBirths}
                      onValueChange={(value) => handleInputChange("multipleBirths", value)}
                      className="flex gap-4 mt-2"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="yes" id="multiple-yes" />
                        <Label htmlFor="multiple-yes" className="font-normal cursor-pointer">
                          YES
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="no" id="multiple-no" />
                        <Label htmlFor="multiple-no" className="font-normal cursor-pointer">
                          NO
                        </Label>
                      </div>
                    </RadioGroup>
                  </div>
                </div>

                {formData.multipleBirths === "yes" && (
                  <div>
                    <Label>Please Specify</Label>
                    <Input
                      value={formData.multipleBirthsDetails}
                      onChange={(e) => handleInputChange("multipleBirthsDetails", e.target.value)}
                      placeholder="Specify details"
                    />
                  </div>
                )}

                <div>
                  <Label>Permanent Mailing Address</Label>
                  <Textarea
                    value={formData.permanentAddress}
                    onChange={(e) => handleInputChange("permanentAddress", e.target.value)}
                    placeholder="Enter permanent address"
                    rows={2}
                  />
                </div>

                <div>
                  <Label>House Address</Label>
                  <Textarea
                    value={formData.houseAddress}
                    onChange={(e) => handleInputChange("houseAddress", e.target.value)}
                    placeholder="Enter house address"
                    rows={2}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label>City / Town</Label>
                    <Input
                      value={formData.city}
                      onChange={(e) => handleInputChange("city", e.target.value)}
                      placeholder="Enter city"
                    />
                  </div>
                  <div>
                    <Label>State</Label>
                    <Input
                      value={formData.state}
                      onChange={(e) => handleInputChange("state", e.target.value)}
                      placeholder="Enter state"
                    />
                  </div>
                  <div>
                    <Label>Postal Code</Label>
                    <Input
                      value={formData.postalCode}
                      onChange={(e) => handleInputChange("postalCode", e.target.value)}
                      placeholder="Enter postal code"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Father's Information */}
            <Card className="border-primary/20 bg-gradient-to-br from-background to-muted/20">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <div className="h-8 w-1 bg-primary rounded-full" />
                  2. Father's Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label>First Name</Label>
                    <Input
                      value={formData.fatherFirstName}
                      onChange={(e) => handleInputChange("fatherFirstName", e.target.value)}
                      placeholder="Enter first name"
                    />
                  </div>
                  <div>
                    <Label>Middle Name</Label>
                    <Input
                      value={formData.fatherMiddleName}
                      onChange={(e) => handleInputChange("fatherMiddleName", e.target.value)}
                      placeholder="Enter middle name"
                    />
                  </div>
                  <div>
                    <Label>Surname</Label>
                    <Input
                      value={formData.fatherSurname}
                      onChange={(e) => handleInputChange("fatherSurname", e.target.value)}
                      placeholder="Enter surname"
                    />
                  </div>
                  <div>
                    <Label>Occupation</Label>
                    <Input
                      value={formData.fatherOccupation}
                      onChange={(e) => handleInputChange("fatherOccupation", e.target.value)}
                      placeholder="Enter occupation"
                    />
                  </div>
                  <div>
                    <Label>Telephone (Residence)</Label>
                    <Input
                      value={formData.fatherResPhone}
                      onChange={(e) => handleInputChange("fatherResPhone", e.target.value)}
                      placeholder="Enter residence phone"
                    />
                  </div>
                  <div>
                    <Label>Work Phone</Label>
                    <Input
                      value={formData.fatherWorkPhone}
                      onChange={(e) => handleInputChange("fatherWorkPhone", e.target.value)}
                      placeholder="Enter work phone"
                    />
                  </div>
                  <div>
                    <Label>Cell Phone</Label>
                    <Input
                      value={formData.fatherCell}
                      onChange={(e) => handleInputChange("fatherCell", e.target.value)}
                      placeholder="Enter cell phone"
                    />
                  </div>
                  <div>
                    <Label>Email 1</Label>
                    <Input
                      type="email"
                      value={formData.fatherEmail1}
                      onChange={(e) => handleInputChange("fatherEmail1", e.target.value)}
                      placeholder="Enter email 1"
                    />
                  </div>
                  <div>
                    <Label>Email 2</Label>
                    <Input
                      type="email"
                      value={formData.fatherEmail2}
                      onChange={(e) => handleInputChange("fatherEmail2", e.target.value)}
                      placeholder="Enter email 2"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Delivery Hospital Information */}
            <Card className="border-primary/20 bg-gradient-to-br from-background to-muted/20">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <div className="h-8 w-1 bg-primary rounded-full" />
                  3. Processing and Storage of Specimen
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Delivery Hospital Name</Label>
                    <Input
                      value={formData.deliveryHospitalName}
                      onChange={(e) => handleInputChange("deliveryHospitalName", e.target.value)}
                      placeholder="Enter hospital name"
                    />
                  </div>
                  <div>
                    <Label>Delivery Hospital Location</Label>
                    <Input
                      value={formData.deliveryHospitalLocation}
                      onChange={(e) => handleInputChange("deliveryHospitalLocation", e.target.value)}
                      placeholder="Enter location"
                    />
                  </div>
                  <div>
                    <Label>Contact Number</Label>
                    <Input
                      value={formData.deliveryHospitalContact}
                      onChange={(e) => handleInputChange("deliveryHospitalContact", e.target.value)}
                      placeholder="Enter contact number"
                    />
                  </div>
                  <div>
                    <Label>Attending Delivery Doctor's Name</Label>
                    <Input
                      value={formData.deliveryDoctorName}
                      onChange={(e) => handleInputChange("deliveryDoctorName", e.target.value)}
                      placeholder="Enter doctor's name"
                    />
                  </div>
                  <div>
                    <Label>Attending Delivery Doctor's Phone</Label>
                    <Input
                      value={formData.deliveryDoctorPhone}
                      onChange={(e) => handleInputChange("deliveryDoctorPhone", e.target.value)}
                      placeholder="Enter doctor's phone"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Health Questionnaire */}
            <Card className="border-primary/20 bg-gradient-to-br from-background to-muted/20">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <div className="h-8 w-1 bg-primary rounded-full" />
                  Health Questionnaire
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Answer YES or NO to the following questions by marking the corresponding box.
                </p>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                    <Label className="font-normal">Are you feeling healthy and well today?</Label>
                    <RadioGroup
                      value={formData.healthyToday}
                      onValueChange={(value) => handleInputChange("healthyToday", value)}
                      className="flex gap-4"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="yes" id="healthy-yes" />
                        <Label htmlFor="healthy-yes" className="font-normal cursor-pointer">YES</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="no" id="healthy-no" />
                        <Label htmlFor="healthy-no" className="font-normal cursor-pointer">NO</Label>
                      </div>
                    </RadioGroup>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                    <Label className="font-normal">Had any complications with this pregnancy?</Label>
                    <RadioGroup
                      value={formData.pregnancyComplications}
                      onValueChange={(value) => handleInputChange("pregnancyComplications", value)}
                      className="flex gap-4"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="yes" id="complications-yes" />
                        <Label htmlFor="complications-yes" className="font-normal cursor-pointer">YES</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="no" id="complications-no" />
                        <Label htmlFor="complications-no" className="font-normal cursor-pointer">NO</Label>
                      </div>
                    </RadioGroup>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                    <Label className="font-normal">Ever tested positive for HIV?</Label>
                    <RadioGroup
                      value={formData.hivTest}
                      onValueChange={(value) => handleInputChange("hivTest", value)}
                      className="flex gap-4"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="yes" id="hiv-yes" />
                        <Label htmlFor="hiv-yes" className="font-normal cursor-pointer">YES</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="no" id="hiv-no" />
                        <Label htmlFor="hiv-no" className="font-normal cursor-pointer">NO</Label>
                      </div>
                    </RadioGroup>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                    <Label className="font-normal">Ever had Hepatitis B?</Label>
                    <RadioGroup
                      value={formData.hepatitisB}
                      onValueChange={(value) => handleInputChange("hepatitisB", value)}
                      className="flex gap-4"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="yes" id="hepb-yes" />
                        <Label htmlFor="hepb-yes" className="font-normal cursor-pointer">YES</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="no" id="hepb-no" />
                        <Label htmlFor="hepb-no" className="font-normal cursor-pointer">NO</Label>
                      </div>
                    </RadioGroup>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                    <Label className="font-normal">Ever had Hepatitis C?</Label>
                    <RadioGroup
                      value={formData.hepatitisC}
                      onValueChange={(value) => handleInputChange("hepatitisC", value)}
                      className="flex gap-4"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="yes" id="hepc-yes" />
                        <Label htmlFor="hepc-yes" className="font-normal cursor-pointer">YES</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="no" id="hepc-no" />
                        <Label htmlFor="hepc-no" className="font-normal cursor-pointer">NO</Label>
                      </div>
                    </RadioGroup>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                    <Label className="font-normal">Ever tested positive for Syphilis?</Label>
                    <RadioGroup
                      value={formData.syphilisTest}
                      onValueChange={(value) => handleInputChange("syphilisTest", value)}
                      className="flex gap-4"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="yes" id="syphilis-yes" />
                        <Label htmlFor="syphilis-yes" className="font-normal cursor-pointer">YES</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="no" id="syphilis-no" />
                        <Label htmlFor="syphilis-no" className="font-normal cursor-pointer">NO</Label>
                      </div>
                    </RadioGroup>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Consent Section */}
            <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10">
              <CardContent className="p-6 space-y-4">
                <h3 className="font-semibold text-lg">Terms and Conditions</h3>
                <div className="space-y-3 text-sm text-muted-foreground max-h-48 overflow-y-auto p-4 bg-background/50 rounded-lg">
                  <p>
                    I hereby authorize Transcell Biosciences to collect, process, and store biological samples for the purposes of cord blood/tissue banking and related services.
                  </p>
                  <ul className="list-disc list-inside space-y-2 ml-2">
                    <li>All information provided is accurate and complete to the best of my knowledge.</li>
                    <li>I understand the collection, processing, and storage procedures explained to me.</li>
                    <li>I consent to the use of collected samples for quality control and research purposes, subject to ethical guidelines.</li>
                    <li>I have been informed about the storage duration, fees, and terms of service.</li>
                    <li>I understand my right to withdraw consent and the implications thereof.</li>
                  </ul>
                </div>

                <div className="flex items-start space-x-3 pt-4 border-t">
                  <Checkbox
                    id="agreement-consent"
                    checked={consentChecked}
                    onCheckedChange={(checked) => setConsentChecked(checked as boolean)}
                  />
                  <Label htmlFor="agreement-consent" className="font-medium cursor-pointer leading-relaxed">
                    I have read and understood the terms and conditions. I agree to participate and provide consent for the collection, processing, and storage of biological samples as described above.
                  </Label>
                </div>
              </CardContent>
            </Card>

            {/* Digital Signature */}
            <Card className="border-primary/20 bg-gradient-to-br from-background to-muted/20">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <div className="h-8 w-1 bg-primary rounded-full" />
                  Digital Signature
                </CardTitle>
              </CardHeader>
              <CardContent>
                <SignaturePad onSignatureSave={setSignature} enabledTabs={["draw", "upload"]} />
                {signature && (
                  <div className="mt-4 p-4 bg-muted/30 rounded-lg">
                    <p className="text-sm text-green-600 font-medium">✓ Signature captured successfully</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </ScrollArea>

        <div className="flex gap-3 px-6 py-4 border-t bg-muted/30">
          <Button
            onClick={handleSubmit}
            className="flex-1"
            disabled={!consentChecked || !signature}
          >
            Save Client Agreement
          </Button>
          <Button
            onClick={() => onOpenChange(false)}
            variant="outline"
          >
            Cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
