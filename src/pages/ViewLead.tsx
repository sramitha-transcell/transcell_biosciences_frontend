import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Phone, Mail, MapPin, User, Calendar, FileText, Upload, CheckCircle2, Clock } from "lucide-react";
import { SignaturePad } from "@/components/SignaturePad";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";

const stages = [
  { id: "telecalling", label: "Telecalling", icon: Phone },
  { id: "sales", label: "Sales Engagement", icon: User },
  { id: "agreement", label: "Agreement & Payment", icon: FileText },
  { id: "collection", label: "Sample Collection", icon: Upload },
];

export default function ViewLead() {
  const { id } = useParams();
  const [activeStage, setActiveStage] = useState("telecalling");
  const [remarks, setRemarks] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [showPaymentSuccessModal, setShowPaymentSuccessModal] = useState(false);
  const [signature, setSignature] = useState<string | null>(null);
  const [approvedAmount, setApprovedAmount] = useState("");
  const [deliveryNature, setDeliveryNature] = useState("");
  const [collectionNature, setCollectionNature] = useState("");
  const [babySex, setBabySex] = useState("");

  const leadData = {
    name: "Rahul Sharma",
    phone: "+91 98765 43210",
    email: "rahul.s@email.com",
    address: "123, MG Road, Mumbai, Maharashtra - 400001",
    age: 32,
    barcode: "TCB2024001234",
  };

  const getStageLabel = (stageId: string) => {
    return stages.find(s => s.id === stageId)?.label || "Telecalling";
  };

  const handleSave = () => {
    toast.success("Information saved successfully!");
  };

  const handlePayment = () => {
    toast.success("Processing payment...");
    setTimeout(() => {
      setShowPaymentSuccessModal(true);
    }, 1500);
  };

  const handlePaymentSuccessClose = () => {
    setShowPaymentSuccessModal(false);
    setActiveStage("collection");
  };

  return (
    <div className="p-4 lg:p-8 space-y-6 animate-fade-in">
      {/* Breadcrumb */}
      <div className="text-sm text-muted-foreground">
        <Link to="/scellcare" className="hover:text-foreground">ScellCare</Link> &gt; Lead List &gt; <span className="text-foreground font-medium">View Lead</span>
      </div>

      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to="/scellcare">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">{leadData.name}</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-1">Lead ID: #{id} | Barcode: {leadData.barcode}</p>
        </div>
        <Badge variant="outline" className="hidden sm:flex">{getStageLabel(activeStage)}</Badge>
      </div>

      {/* Lead Info Card */}
      <Card>
        <CardHeader>
          <CardTitle>Contact Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Phone className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Phone</p>
                <p className="text-sm font-medium">{leadData.phone}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center">
                <Mail className="h-5 w-5 text-secondary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Email</p>
                <p className="text-sm font-medium">{leadData.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-success/10 flex items-center justify-center">
                <MapPin className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Location</p>
                <p className="text-sm font-medium">Mumbai, MH</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-warning/10 flex items-center justify-center">
                <User className="h-5 w-5 text-warning" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Age</p>
                <p className="text-sm font-medium">{leadData.age} years</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stage Progress */}
      <Card>
        <CardHeader>
          <CardTitle>Workflow Stages</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeStage} onValueChange={setActiveStage}>
            <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4">
              {stages.map((stage) => {
                const Icon = stage.icon;
                return (
                  <TabsTrigger key={stage.id} value={stage.id} className="flex items-center gap-2">
                    <Icon className="h-4 w-4" />
                    <span className="hidden sm:inline">{stage.label}</span>
                  </TabsTrigger>
                );
              })}
            </TabsList>

            {/* Stage 1: Telecalling */}
            <TabsContent value="telecalling" className="space-y-4 mt-6">
              <div className="space-y-4">
              <div className="space-y-2">
                <Label>Phone Number</Label>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <Input 
                    type="tel" 
                    defaultValue={leadData.phone}
                    placeholder="Enter phone number"
                    className="flex-1"
                  />
                  <Button onClick={() => window.open(`tel:${leadData.phone}`)} className="w-full sm:w-auto">
                    <Phone className="h-4 w-4 mr-2" />
                    Call Lead
                  </Button>
                </div>
              </div>

                <div className="space-y-2">
                  <Label>Call Status</Label>
                  <Select defaultValue="not-yet-called">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="not-yet-called">Not Yet Called</SelectItem>
                      <SelectItem value="interested">Interested</SelectItem>
                      <SelectItem value="not-interested">Not Interested</SelectItem>
                      <SelectItem value="not-reachable">Not Reachable</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Remarks</Label>
                  <Textarea
                    placeholder="Add your notes here..."
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    rows={4}
                  />
                </div>

                <Button onClick={() => setActiveStage("sales")} className="w-full md:w-auto">
                  Next
                </Button>
              </div>
            </TabsContent>

            {/* Stage 2: Sales Engagement */}
            <TabsContent value="sales" className="space-y-4 mt-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Schedule Meeting</Label>
                  <div className="flex flex-col sm:flex-row sm:items-end gap-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
                      <Input type="date" />
                      <Input type="time" />
                    </div>
                    <Button onClick={handleSave} className="w-full sm:w-auto">
                      <Calendar className="h-4 w-4 mr-2" />
                      <span className="hidden sm:inline">Schedule Meeting</span>
                      <span className="sm:hidden">Schedule</span>
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Select Sales Executive</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select sales executive" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="john-doe">John Doe</SelectItem>
                      <SelectItem value="jane-smith">Jane Smith</SelectItem>
                      <SelectItem value="mike-wilson">Mike Wilson</SelectItem>
                      <SelectItem value="sarah-johnson">Sarah Johnson</SelectItem>
                      <SelectItem value="robert-brown">Robert Brown</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Presentation Status</Label>
                  <Select defaultValue="scheduled">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="scheduled">Scheduled</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Select Package</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a package" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="basic">Basic Package - ₹50,000</SelectItem>
                      <SelectItem value="standard">Standard Package - ₹75,000</SelectItem>
                      <SelectItem value="premium">Premium Package - ₹1,00,000</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-4">
                  <Label className="text-base font-semibold">Document Uploads</Label>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="aadhar-father" className="text-sm">Aadhar Card (Father)</Label>
                      <Input id="aadhar-father" type="file" accept="image/*,.pdf" />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="aadhar-mother" className="text-sm">Aadhar Card (Mother)</Label>
                      <Input id="aadhar-mother" type="file" accept="image/*,.pdf" />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="photo-father" className="text-sm">Passport Photo (Father)</Label>
                      <Input id="photo-father" type="file" accept="image/*" />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="photo-mother" className="text-sm">Passport Photo (Mother)</Label>
                      <Input id="photo-mother" type="file" accept="image/*" />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="client-docs" className="text-sm">Client Documents</Label>
                      <Input id="client-docs" type="file" accept="image/*,.pdf" multiple />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <Label className="text-base font-semibold">Informed Consent Form</Label>
                  <Card className="bg-muted/30 border-primary/20">
                    <CardContent className="p-4">
                      <div className="border rounded-lg p-6 bg-background max-h-96 overflow-y-auto">
                        <div className="space-y-4 text-sm">
                          <div className="text-center font-bold text-base mb-6">INFORMED CONSENT FORM</div>
                          
                          <div className="flex gap-4 mb-4">
                            <div className="flex-1">
                              <span className="font-medium">Name: </span>
                              <span className="border-b border-dotted border-muted-foreground inline-block min-w-[200px]"></span>
                            </div>
                            <div>
                              <span className="font-medium">Date: </span>
                              <span className="border-b border-dotted border-muted-foreground inline-block min-w-[100px]"></span>
                            </div>
                            <div>
                              <span className="font-medium">Mobile No: </span>
                              <span className="border-b border-dotted border-muted-foreground inline-block min-w-[120px]"></span>
                            </div>
                          </div>

                          <p className="leading-relaxed">
                            I, <span className="border-b border-dotted border-muted-foreground inline-block min-w-[150px]"></span> (Client's name) aged <span className="border-b border-dotted border-muted-foreground inline-block min-w-[50px]"></span> (hereinafter mentioned to as "I" or "Me"), referred by Dr. <span className="border-b border-dotted border-muted-foreground inline-block min-w-[150px]"></span>, hereby authorize Transcell Oncologics Private Limited (hereinafter referred to as the "Company") to process the sample for HSCT/Cryostorage (hereinafter referred to as "Service").
                          </p>

                          <p className="font-medium mt-4">
                            By signing this declaration of consent, I acknowledge that I have read and understood all the terms stated herein below:
                          </p>

                          <ul className="space-y-3 list-none">
                            <li className="leading-relaxed">
                              • The transplant physician has fully and clearly explained the benefits and limitations of the Service provided by the Company. I have had an opportunity to discuss and clarify the risks and other concerns with the Service provided by the Company. I hereby agree to submit the sample for the process as recommended by my transplant physician.
                            </li>
                            <li className="leading-relaxed">
                              • I shall not hold the Company responsible or liable for the sample for any shortcoming during the Service. They have done their Service solely based on the medical information provided by my transplant physician and me.
                            </li>
                            <li className="leading-relaxed">
                              • I understand that though the Service provides generally accurate results, several sources of errors are possible due to the health condition and how the sample was collected, packed, and transported to the Company.
                            </li>
                            <li className="leading-relaxed">
                              • I understand that the Company is not a specimen banking facility; therefore, the sample shall be discarded after storage period if I fail to renew the storage period and shall not be available in the future.
                            </li>
                            <li className="leading-relaxed">
                              • I understand that my data, including but not limited to my name, age, address, symptoms, descriptions, etc. in possession of the Company, is in safe custody and an encrypted form, and I hereby provide my consent to the Company to store my data and information for review purpose.
                            </li>
                            <li className="leading-relaxed">
                              • I understand that the Company shall not disclose or hand over the samples/data to anyone other than me unless required by law or expressly authorized by me.
                            </li>
                            <li className="leading-relaxed">
                              • I herein agree that I retain a copy of this consent form for any future use that may arise.
                            </li>
                            <li className="leading-relaxed">
                              • I hereby give my free consent to the Company to proceed with the Service for the sample I provided.
                            </li>
                          </ul>

                          <div className="mt-6 pt-4 border-t border-muted-foreground/20">
                            <p className="font-medium">Signature of the Client/ Guardian in case of a minor</p>
                            <div className="border-b border-dotted border-muted-foreground inline-block min-w-[200px] h-6 mt-2"></div>
                          </div>

                          <div className="mt-6 p-4 bg-muted/50 rounded-lg">
                            <p className="font-medium mb-2">Service Note:</p>
                            <p className="text-xs leading-relaxed">
                              Hematopoietic Stem Cell Transplantation (HSCT) is required for clients with a particular disease(s). Hematopoietic stem cell (HSC) samples are either enriched or depleted for particular cell populations. After the procedure, HSCs were given back to the patient for transplantation or cryopreservation, based on the Client and transplant physician's request and confirmation.
                            </p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <div className="space-y-2">
                  <Label className="text-base font-semibold">Digital Signature</Label>
                  <SignaturePad onSignatureSave={setSignature} enabledTabs={["draw", "upload"]} />
                  {signature && (
                    <div className="mt-4 p-4 border rounded-lg bg-muted/50">
                      <p className="text-sm text-muted-foreground mb-2">Saved Signature:</p>
                      <img src={signature} alt="Saved signature" className="max-h-32 border rounded" />
                    </div>
                  )}
                </div>

                <Button onClick={() => setActiveStage("agreement")} className="w-full md:w-auto">
                  Next
                </Button>
              </div>
            </TabsContent>

            {/* Stage 3: Agreement & Payment */}
            <TabsContent value="agreement" className="space-y-4 mt-6">
              <Card className="bg-muted/50">
                <CardContent className="p-6">
                  <h3 className="font-semibold mb-4">Service Agreement</h3>
                  <div className="space-y-3 text-sm text-muted-foreground">
                    <p>
                      This agreement is made between Transcell Biosciences and the client for stem cell banking services. 
                      The client agrees to the terms and conditions outlined in the service package selected.
                    </p>
                    <p>
                      The service includes collection, processing, testing, and long-term storage of stem cells as per 
                      industry standards and regulatory guidelines. The client acknowledges understanding of the procedures, 
                      risks, and benefits associated with stem cell banking.
                    </p>
                    <p>
                      Payment terms and conditions apply as per the selected package. The client agrees to make payments 
                      as per the schedule agreed upon during the sales process.
                    </p>
                  </div>
                  <div className="flex items-center space-x-2 mt-4 pt-4 border-t border-border">
                    <Checkbox id="agreement" />
                    <Label 
                      htmlFor="agreement" 
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      I agree to the terms and conditions of the service agreement
                    </Label>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-muted/50">
                <CardContent className="p-6">
                  <h3 className="font-semibold mb-4">Approved Amount from Sales Head</h3>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="approvedAmount">Final Approved Price (Optional)</Label>
                      <Input
                        id="approvedAmount"
                        type="number"
                        placeholder="Enter approved amount"
                        value={approvedAmount}
                        onChange={(e) => setApprovedAmount(e.target.value)}
                      />
                      <p className="text-sm text-muted-foreground">
                        Leave blank to use package price. Enter custom amount if approved by sales head.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-muted/50">
                <CardContent className="p-6">
                  <h3 className="font-semibold mb-4">Payment Details</h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Package Selected:</span>
                      <span className="font-medium">Standard Package</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Package Amount:</span>
                      <span className="font-medium">₹75,000</span>
                    </div>
                    {approvedAmount && (
                      <div className="flex justify-between border-t pt-2">
                        <span className="text-muted-foreground">Approved Amount:</span>
                        <span className="font-medium text-primary">₹{parseInt(approvedAmount).toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex justify-between border-t pt-2">
                      <span className="text-muted-foreground font-semibold">Final Amount:</span>
                      <span className="font-bold text-primary">₹{approvedAmount ? parseInt(approvedAmount).toLocaleString() : "75,000"}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Select Payment Method</CardTitle>
                </CardHeader>
                <CardContent>
                  <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="space-y-4">
                    <div className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
                      <RadioGroupItem value="upi" id="upi" />
                      <Label htmlFor="upi" className="flex-1 cursor-pointer">
                        <div className="font-medium">UPI Payment</div>
                        <div className="text-sm text-muted-foreground">Pay using Google Pay, PhonePe, Paytm</div>
                      </Label>
                    </div>

                    <div className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
                      <RadioGroupItem value="card" id="card" />
                      <Label htmlFor="card" className="flex-1 cursor-pointer">
                        <div className="font-medium">Credit / Debit Card</div>
                        <div className="text-sm text-muted-foreground">Visa, Mastercard, Rupay accepted</div>
                      </Label>
                    </div>

                    <div className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
                      <RadioGroupItem value="netbanking" id="netbanking" />
                      <Label htmlFor="netbanking" className="flex-1 cursor-pointer">
                        <div className="font-medium">Net Banking</div>
                        <div className="text-sm text-muted-foreground">Pay via your bank account</div>
                      </Label>
                    </div>
                  </RadioGroup>

                  <div className="space-y-4 mt-6 pt-6 border-t">
                    <div className="space-y-2">
                      <Label>Payment Type</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Select payment type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="partial">Partial Payment</SelectItem>
                          <SelectItem value="full">Full Payment</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Payment Amount</Label>
                      <Input type="number" placeholder="Enter amount" />
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 mt-6">
                    <Button onClick={handlePayment} className="flex-1">
                      Process Payment
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full sm:w-auto"
                      onClick={() => setActiveStage("sales")}
                    >
                      Back
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Stage 4: Sample Collection */}
            <TabsContent value="collection" className="space-y-6 mt-6">
              {/* Cord Blood Collection Form */}
              <Card>
                <CardHeader>
                  <CardTitle>Cord Blood Collection Form</CardTitle>
                </CardHeader>
                <CardContent>
                  <form className="space-y-6">
                    {/* Basic Information */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="barcodeNo">Barcode No</Label>
                        <Input id="barcodeNo" type="text" placeholder="Enter barcode number" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="deliveryDate">Date of Delivery</Label>
                        <Input id="deliveryDate" type="date" />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="deliveryTime">Time of Delivery</Label>
                        <div className="flex gap-2">
                          <Input id="deliveryTime" type="time" className="flex-1" />
                          <RadioGroup defaultValue="am" className="flex gap-4">
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="am" id="time-am" />
                              <Label htmlFor="time-am">AM</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="pm" id="time-pm" />
                              <Label htmlFor="time-pm">PM</Label>
                            </div>
                          </RadioGroup>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="timeInterval">Time interval between delivery and cord blood collection (minutes)</Label>
                        <Input id="timeInterval" type="number" placeholder="Enter minutes" />
                      </div>
                    </div>

                    {/* Nature of Delivery */}
                    <div className="space-y-2">
                      <Label>Nature of Delivery</Label>
                      <RadioGroup value={deliveryNature} onValueChange={setDeliveryNature} className="flex flex-wrap gap-4">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="normal" id="normal" />
                          <Label htmlFor="normal">Normal</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="caesarean" id="caesarean" />
                          <Label htmlFor="caesarean">Caesarean</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="complicated" id="complicated" />
                          <Label htmlFor="complicated">Complicated</Label>
                        </div>
                      </RadioGroup>
                    </div>

                    {/* Nature of Collection */}
                    <div className="space-y-2">
                      <Label>Nature of collection of cord blood and cord tissue</Label>
                      <RadioGroup value={collectionNature} onValueChange={setCollectionNature} className="flex flex-wrap gap-4">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="before" id="before" />
                          <Label htmlFor="before">Before placental delivery</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="after" id="after" />
                          <Label htmlFor="after">After placental delivery</Label>
                        </div>
                      </RadioGroup>
                    </div>

                    {/* Sex of Baby */}
                    <div className="space-y-2">
                      <Label>Gender of the baby</Label>
                      <RadioGroup value={babySex} onValueChange={setBabySex} className="flex gap-4">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="male" id="male" />
                          <Label htmlFor="male">Male</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="female" id="female" />
                          <Label htmlFor="female">Female</Label>
                        </div>
                      </RadioGroup>
                    </div>

                    {/* Additional Information */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="babyWeight">Weight of the baby (kgs)</Label>
                        <Input id="babyWeight" type="number" step="0.01" placeholder="Enter weight" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="weekDelivery">Week in which delivery Occurred (week)</Label>
                        <Input id="weekDelivery" type="number" placeholder="Enter week number" />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="sampleReceivedDate">Sample Received Date</Label>
                        <Input id="sampleReceivedDate" type="date" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="sampleReceivedTime">Sample Received Time</Label>
                        <Input id="sampleReceivedTime" type="time" />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="hospitalName">Hospital Name & City</Label>
                      <Input id="hospitalName" type="text" placeholder="Enter hospital name and city" />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="obstetricianName">Obstetrician Name</Label>
                      <Input id="obstetricianName" type="text" placeholder="Enter obstetrician name" />
                    </div>

                    {/* Process Checklist */}
                    <div className="space-y-4 pt-4 border-t">
                      <h3 className="font-semibold text-lg">PROCESS CHECKLIST</h3>
                      
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 border rounded-lg">
                          <Label htmlFor="check1" className="flex-1">Blood mixed with anticoagulant</Label>
                          <div className="flex gap-6">
                            <div className="flex items-center space-x-2">
                              <Checkbox id="check1-yes" />
                              <Label htmlFor="check1-yes">Yes</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Checkbox id="check1-no" />
                              <Label htmlFor="check1-no">No</Label>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between p-3 border rounded-lg">
                          <Label htmlFor="check2" className="flex-1">Needle removed and discarded</Label>
                          <div className="flex gap-6">
                            <div className="flex items-center space-x-2">
                              <Checkbox id="check2-yes" />
                              <Label htmlFor="check2-yes">Yes</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Checkbox id="check2-no" />
                              <Label htmlFor="check2-no">No</Label>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between p-3 border rounded-lg">
                          <Label htmlFor="check3" className="flex-1">Knots on blood bag tubing tied securely</Label>
                          <div className="flex gap-6">
                            <div className="flex items-center space-x-2">
                              <Checkbox id="check3-yes" />
                              <Label htmlFor="check3-yes">Yes</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Checkbox id="check3-no" />
                              <Label htmlFor="check3-no">No</Label>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between p-3 border rounded-lg">
                          <Label htmlFor="check4" className="flex-1">Tubes sealed with parafilm</Label>
                          <div className="flex gap-6">
                            <div className="flex items-center space-x-2">
                              <Checkbox id="check4-yes" />
                              <Label htmlFor="check4-yes">Yes</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Checkbox id="check4-no" />
                              <Label htmlFor="check4-no">No</Label>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between p-3 border rounded-lg">
                          <Label htmlFor="check5" className="flex-1">Gel packs placed beside the blood bag</Label>
                          <div className="flex gap-6">
                            <div className="flex items-center space-x-2">
                              <Checkbox id="check5-yes" />
                              <Label htmlFor="check5-yes">Yes</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Checkbox id="check5-no" />
                              <Label htmlFor="check5-no">No</Label>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between p-3 border rounded-lg">
                          <Label htmlFor="check6" className="flex-1">Collected 25cms of cord tissue</Label>
                          <div className="flex gap-6">
                            <div className="flex items-center space-x-2">
                              <Checkbox id="check6-yes" />
                              <Label htmlFor="check6-yes">Yes</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Checkbox id="check6-no" />
                              <Label htmlFor="check6-no">No</Label>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <Button type="button" onClick={handleSave} className="w-full md:w-auto">
                      Save Collection Details
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {/* Step Indicator - Responsive */}
              <div className="relative">
                {/* Mobile: Vertical Layout */}
                <div className="flex flex-col sm:hidden space-y-4 mb-8">
                  {/* Collection */}
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                      <CheckCircle2 className="h-5 w-5 text-primary-foreground" />
                    </div>
                    <div className="flex-1">
                      <span className="text-sm font-medium">Collection</span>
                      <p className="text-xs text-muted-foreground">Completed</p>
                    </div>
                  </div>
                  
                  {/* Vertical Line */}
                  <div className="w-0.5 h-6 bg-primary ml-5" />

                  {/* Shipment */}
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                      <CheckCircle2 className="h-5 w-5 text-primary-foreground" />
                    </div>
                    <div className="flex-1">
                      <span className="text-sm font-medium">Shipment</span>
                      <p className="text-xs text-muted-foreground">Completed</p>
                    </div>
                  </div>
                  
                  {/* Vertical Line */}
                  <div className="w-0.5 h-6 bg-primary ml-5" />

                  {/* Testing */}
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                      <span className="text-primary-foreground font-semibold text-sm">3</span>
                    </div>
                    <div className="flex-1">
                      <span className="text-sm font-medium">Testing</span>
                      <p className="text-xs text-muted-foreground">In Progress</p>
                    </div>
                  </div>
                  
                  {/* Vertical Line */}
                  <div className="w-0.5 h-6 bg-muted ml-5" />

                  {/* Report Ready */}
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                      <span className="text-muted-foreground font-semibold text-sm">4</span>
                    </div>
                    <div className="flex-1">
                      <span className="text-sm font-medium text-muted-foreground">Report Ready</span>
                      <p className="text-xs text-muted-foreground">Pending</p>
                    </div>
                  </div>
                </div>

                {/* Desktop/Tablet: Horizontal Layout */}
                <div className="hidden sm:flex items-center justify-between mb-8">
                  {/* Collection */}
                  <div className="flex flex-col items-center flex-1">
                    <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center mb-2">
                      <CheckCircle2 className="h-6 w-6 text-primary-foreground" />
                    </div>
                    <span className="text-xs sm:text-sm font-medium text-center">Collection</span>
                  </div>

                  {/* Connecting Line */}
                  <div className="flex-1 h-0.5 bg-primary mx-2 -mt-6" />

                  {/* Shipment */}
                  <div className="flex flex-col items-center flex-1">
                    <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center mb-2">
                      <CheckCircle2 className="h-6 w-6 text-primary-foreground" />
                    </div>
                    <span className="text-xs sm:text-sm font-medium text-center">Shipment</span>
                  </div>

                  {/* Connecting Line */}
                  <div className="flex-1 h-0.5 bg-primary mx-2 -mt-6" />

                  {/* Testing */}
                  <div className="flex flex-col items-center flex-1">
                    <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center mb-2">
                      <span className="text-primary-foreground font-semibold">3</span>
                    </div>
                    <span className="text-xs sm:text-sm font-medium text-center">Testing</span>
                  </div>

                  {/* Connecting Line */}
                  <div className="flex-1 h-0.5 bg-muted mx-2 -mt-6" />

                  {/* Report Ready */}
                  <div className="flex flex-col items-center flex-1">
                    <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-2">
                      <span className="text-muted-foreground font-semibold">4</span>
                    </div>
                    <span className="text-xs sm:text-sm font-medium text-muted-foreground text-center">Report Ready</span>
                  </div>
                </div>
              </div>

              {/* Update Status Section */}
              <Card>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Update Status</Label>
                      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                        <Select defaultValue="testing">
                          <SelectTrigger className="flex-1">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="collection">Collection</SelectItem>
                            <SelectItem value="shipment">Shipment</SelectItem>
                            <SelectItem value="testing">Testing</SelectItem>
                            <SelectItem value="report-ready">Report Ready</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button onClick={handleSave} className="w-full sm:w-auto">
                          Update Status
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Upload Report Section */}
              <div className="space-y-2">
                <Label>Upload Final Report</Label>
                <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
                  <FileText className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">
                    Upload final test report for the client
                  </p>
                  <Button variant="outline" size="sm" className="mt-3">
                    Upload Report
                  </Button>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Payment Success Modal */}
      <Dialog open={showPaymentSuccessModal} onOpenChange={setShowPaymentSuccessModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="mx-auto w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mb-4">
              <CheckCircle2 className="h-10 w-10 text-success" />
            </div>
            <DialogTitle className="text-center text-xl">Payment Successful!</DialogTitle>
            <DialogDescription className="text-center space-y-2">
              <p>Your payment has been processed successfully.</p>
              <p className="text-sm text-muted-foreground mt-2">
                Notification sent to Finance Team.
              </p>
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-center mt-4">
            <Button onClick={handlePaymentSuccessClose}>Continue to Sample Collection</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
