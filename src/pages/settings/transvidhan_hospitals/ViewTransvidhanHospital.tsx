import { useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { ArrowLeft, Building2, Phone, Mail, MapPin, Loader2, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useToast } from "@/hooks/use-toast";
import { useDispatch, useSelector } from "react-redux";
import { getTransvidhanHospital } from "@/redux/Action/action";
import type { RootState } from "@/redux/Reducer/root-reducer";
import type { AppDispatch } from "@/redux/store";

export default function ViewTransvidhanHospital() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const dispatch = useDispatch<AppDispatch>();
  const loading = useSelector((state: RootState) => state.transvidhanHospital.loading);
  const hospitalData = useSelector((state: RootState) => state.transvidhanHospital.selected);

  useEffect(() => {
    if (!id) return;
    // @ts-ignore - thunk typing
    dispatch(getTransvidhanHospital(id))
      .catch(() => {
        toast({
          title: "Error",
          description: "Failed to load hospital details",
          variant: "destructive",
        });
        navigate("/settings/transvidhan-hospitals");
      });
  }, [id, navigate, toast, dispatch]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!hospitalData) {
    return null;
  }

  return (
    <div className="p-3 sm:p-4 lg:p-8 space-y-4 sm:space-y-6 animate-fade-in">
      {/* Breadcrumb */}
      <div className="text-xs sm:text-sm text-muted-foreground">
        <Link to="/settings" className="hover:text-foreground">Settings</Link>
        {" > "}
        <Link to="/settings/transvidhan-hospitals" className="hover:text-foreground">Transvidhan Hospitals</Link>
        {" > "}
        <span className="text-foreground font-medium">Transvidhan Hospital Details</span>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-start sm:items-center gap-3 sm:gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate("/settings/transvidhan-hospitals")} className="h-8 w-8 sm:h-10 sm:w-10 shrink-0">
            <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
          </Button>
          <div>
            <div className="flex items-center gap-2 sm:gap-3">
              <Building2 className="h-6 w-6 sm:h-8 sm:w-8 text-primary shrink-0" />
              <div>
                <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-foreground">{hospitalData.hospital_name}</h1>
                <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">ID: {hospitalData._id}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Tabs defaultValue="information" className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-6 bg-muted/50 p-1">
          <TabsTrigger value="information" className="text-xs sm:text-sm rounded-md transition-all">Information</TabsTrigger>
          <TabsTrigger value="address" className="text-xs sm:text-sm rounded-md transition-all">Address</TabsTrigger>
          <TabsTrigger value="pricing" className="text-xs sm:text-sm rounded-md transition-all">Pricing</TabsTrigger>
        </TabsList>

        <TabsContent value="information" className="mt-0 focus-visible:outline-none">
          {/* Transvidhan Hospital Information */}
          <Card className="border-primary/10 shadow-sm transition-all hover:border-primary/20">
            <CardHeader className="p-4 lg:p-6 bg-muted/30 border-b">
              <CardTitle className="flex items-center gap-2 text-sm sm:text-base lg:text-lg">
                <Building2 className="h-5 w-5 text-primary" />
                Transvidhan Hospital Information
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 p-4 lg:p-6">
              <div className="sm:col-span-2">
                <p className="text-xs sm:text-sm text-muted-foreground font-medium">First Name (Hospital Name)</p>
                <p className="font-semibold text-sm sm:text-base text-foreground mt-1">{hospitalData.hospital_name || "Not available"}</p>
              </div>
              
              <div className="sm:col-span-2">
                <p className="text-xs sm:text-sm text-muted-foreground font-medium flex items-center gap-1.5 sm:gap-2">
                  <Mail className="h-4 w-4 text-primary/70" />
                  Email
                </p>
                <p className="font-semibold text-sm sm:text-base text-foreground mt-1 break-all">{hospitalData.hospital_email || "Not available"}</p>
              </div>

              <div>
                <p className="text-xs sm:text-sm text-muted-foreground font-medium flex items-center gap-1.5 sm:gap-2">
                  <Phone className="h-4 w-4 text-primary/70" />
                  Primary Phone
                </p>
                <p className="font-semibold text-sm sm:text-base text-foreground mt-1">{hospitalData.hospital_primary_phone || "Not available"}</p>
              </div>

              <div>
                <p className="text-xs sm:text-sm text-muted-foreground font-medium flex items-center gap-1.5 sm:gap-2">
                  <Phone className="h-4 w-4 text-primary/70" />
                  Alternate Phone
                </p>
                <p className="font-semibold text-sm sm:text-base text-foreground mt-1">{hospitalData.hospital_alternate_phone || "Not available"}</p>
              </div>

              <div className="sm:col-span-2">
                <p className="text-xs sm:text-sm text-muted-foreground font-medium">Departments</p>
                <div className="flex flex-wrap gap-2 mt-2">
                  {hospitalData.departments ? (
                    hospitalData.departments.split(',').map((dept: string, index: number) => (
                      <Badge key={index} variant="secondary" className="font-medium bg-primary/10 text-primary hover:bg-primary/20">
                        {dept.trim()}
                      </Badge>
                    ))
                  ) : (
                    <p className="font-semibold text-sm sm:text-base text-foreground">Not specified</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="address" className="mt-0 focus-visible:outline-none">
          {/* Address Details */}
          <Card className="border-primary/10 shadow-sm transition-all hover:border-primary/20">
            <CardHeader className="p-4 lg:p-6 bg-muted/30 border-b">
              <CardTitle className="flex items-center gap-2 text-sm sm:text-base lg:text-lg">
                <MapPin className="h-5 w-5 text-primary" />
                Address Details
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 p-4 lg:p-6">
              <div className="sm:col-span-2">
                <p className="text-xs sm:text-sm text-muted-foreground font-medium">Street No.</p>
                <p className="font-semibold text-sm sm:text-base text-foreground mt-1">{hospitalData.hospital_address?.street_no || '-'}</p>
              </div>
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground font-medium">Block</p>
                <p className="font-semibold text-sm sm:text-base text-foreground mt-1">{hospitalData.hospital_address?.block || '-'}</p>
              </div>
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground font-medium">Area</p>
                <p className="font-semibold text-sm sm:text-base text-foreground mt-1">{hospitalData.hospital_address?.area || '-'}</p>
              </div>
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground font-medium">City</p>
                <p className="font-semibold text-sm sm:text-base text-foreground mt-1">{hospitalData.hospital_address?.city || '-'}</p>
              </div>
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground font-medium">State</p>
                <p className="font-semibold text-sm sm:text-base text-foreground mt-1">{hospitalData.hospital_address?.state || '-'}</p>
              </div>
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground font-medium">Pincode</p>
                <p className="font-semibold text-sm sm:text-base text-foreground mt-1">{hospitalData.hospital_address?.postal_code || '-'}</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pricing" className="mt-0 focus-visible:outline-none">
          {/* Procedure Pricing */}
          <Card className="border-primary/10 shadow-sm transition-all hover:border-primary/20">
            <CardHeader className="p-4 lg:p-6 bg-muted/30 border-b">
              <CardTitle className="flex items-center gap-2 text-sm sm:text-base lg:text-lg">
                <CreditCard className="h-5 w-5 text-primary" />
                Procedure Pricing Details
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 lg:p-6">
              <Accordion type="single" collapsible className="w-full" defaultValue="cryo">
                
                {/* CRYO Packages */}
                <AccordionItem value="cryo" className="border-b-0 mb-4 bg-card border rounded-lg overflow-hidden shadow-sm">
                  <AccordionTrigger className="px-4 py-3 hover:bg-muted/50 transition-colors text-sm font-semibold">
                    CRYO Records Pricing
                  </AccordionTrigger>
                  <AccordionContent className="px-4 pt-2 pb-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {['nano', 'micro', 'mini', 'medium', 'large', 'excel', 'extra'].map((type) => (
                        <div key={type} className="p-4 rounded-lg bg-muted/30 border border-border/50 space-y-3 transition-colors hover:border-primary/20">
                          <h4 className="text-xs font-bold text-primary tracking-wider uppercase">{type}</h4>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <p className="text-xs text-muted-foreground font-medium">100ml Amount (₹)</p>
                              <p className="font-semibold text-sm mt-1">
                                {hospitalData[`${type}_100ml_amount` as keyof typeof hospitalData] ?? '-'}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-muted-foreground font-medium">Additional (₹)</p>
                              <p className="font-semibold text-sm mt-1">
                                {hospitalData[`${type}_additional_amount` as keyof typeof hospitalData] ?? '-'}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>

                {/* Pregen Packages */}
                <AccordionItem value="pregen" className="border-b-0 mb-4 bg-card border rounded-lg overflow-hidden shadow-sm">
                  <AccordionTrigger className="px-4 py-3 hover:bg-muted/50 transition-colors text-sm font-semibold">
                    Pregen Records Pricing
                  </AccordionTrigger>
                  <AccordionContent className="px-4 pt-2 pb-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-4 rounded-lg bg-muted/30 border border-border/50">
                      <div>
                        <p className="text-xs text-muted-foreground font-medium">Whole Genome/Exome Amount (₹)</p>
                        <p className="font-semibold text-sm sm:text-base mt-1">{hospitalData.whole_genome_amount ?? '-'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground font-medium">Condition Specific Amount (₹)</p>
                        <p className="font-semibold text-sm sm:text-base mt-1">{hospitalData.condition_specific_amount ?? '-'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground font-medium">Paediatric Panel Amount (₹)</p>
                        <p className="font-semibold text-sm sm:text-base mt-1">{hospitalData.paediatric_panel_amount ?? '-'}</p>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                {/* Procedure Packages */}
                <AccordionItem value="procedure" className="border-b-0 bg-card border rounded-lg overflow-hidden shadow-sm">
                  <AccordionTrigger className="px-4 py-3 hover:bg-muted/50 transition-colors text-sm font-semibold">
                    Procedure Pricing
                  </AccordionTrigger>
                  <AccordionContent className="px-4 pt-4 pb-4 space-y-6">
                    
                    {/* CD34+ Package */}
                    <div className="p-4 rounded-lg bg-muted/30 border border-border/50 space-y-3 transition-colors hover:border-primary/20">
                      <h3 className="text-sm font-bold text-primary">TRAN-CD34+</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-muted-foreground font-medium">Actual Amount (₹)</p>
                          <p className="font-semibold text-sm sm:text-base mt-1">{hospitalData.cd34_actual_amount ?? '-'}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground font-medium">Final Amount (₹)</p>
                          <p className="font-semibold text-sm sm:text-base mt-1">{hospitalData.cd34_final_amount ?? '-'}</p>
                        </div>
                      </div>
                    </div>
                    
                    {/* TCR Package */}
                    <div className="p-4 rounded-lg bg-muted/30 border border-border/50 space-y-3 transition-colors hover:border-primary/20">
                      <h3 className="text-sm font-bold text-primary">TRAN-TCR alpha / Beta T cell Depletion</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-muted-foreground font-medium">Actual Amount (₹)</p>
                          <p className="font-semibold text-sm sm:text-base mt-1">{hospitalData.tcr_actual_amount ?? '-'}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground font-medium">Final Amount (₹)</p>
                          <p className="font-semibold text-sm sm:text-base mt-1">{hospitalData.tcr_final_amount ?? '-'}</p>
                        </div>
                      </div>
                    </div>

                  </AccordionContent>
                </AccordionItem>

                {/* Mesen Packages */}
                <AccordionItem value="mesen" className="border-b-0 bg-card border rounded-lg overflow-hidden shadow-sm mt-4">
                  <AccordionTrigger className="px-4 py-3 hover:bg-muted/50 transition-colors text-sm font-semibold">
                    Mesen Pricing
                  </AccordionTrigger>
                  <AccordionContent className="px-4 pt-4 pb-4 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 rounded-lg bg-muted/30 border border-border/50">
                      <div>
                        <p className="text-xs text-muted-foreground font-medium">Autologous Amount (₹)</p>
                        <p className="font-semibold text-sm sm:text-base mt-1">{hospitalData.mesen_autologous_amount ?? '-'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground font-medium">Allogenic Amount (₹)</p>
                        <p className="font-semibold text-sm sm:text-base mt-1">{hospitalData.mesen_allogenic_amount ?? '-'}</p>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row justify-end gap-2 sm:gap-3">
        <Button variant="outline" onClick={() => navigate("/settings/transvidhan-hospitals")} className="h-9 sm:h-10 text-sm">
          Back to List
        </Button>
        <Button onClick={() => navigate(`/settings/transvidhan-hospitals/edit/${id}`)} className="h-9 sm:h-10 text-sm">
          Edit Transvidhan Hospital
        </Button>
      </div>
    </div>
  );
}
