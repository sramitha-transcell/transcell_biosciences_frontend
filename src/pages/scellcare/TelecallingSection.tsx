import { format, startOfDay } from "date-fns";
import { CalendarIcon, Check, Phone, Upload, FileCheck, X, Eye, Loader2, Download, Clock, MapPin, Info } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { toast } from "sonner";
import { updateScellcareLead } from "@/redux/Action/action";
import {
  useScellCareWorkflow,
  stageOrder,
  DOCUMENTS_STAGE_INDEX,
  PARAMEDIC_ASSIGNMENT_STAGE_INDEX,
  PACKAGE_APPROVAL_STAGE_INDEX,
} from "./ScellCareWorkflowContext";

const TelecallingSection = () => {
  const {
    id, navigate, dispatch, currentLead, setCurrentLead,
    isGeneratingPDF, currentStageIndex, normalizedLeadStageIndex,
    telecallingRef, packageRef, paymentRef, documentsRef, paramedicRef, sampleCollectionRef, technicalProcessingRef,
    errors, setErrors,
    telecallingCompleted, setTelecallingCompleted,
    salesEngagementCompleted, setSalesEngagementCompleted,
    packageCompleted, setPackageCompleted,
    paymentCompleted, setPaymentCompleted,
    documentsCompleted, setDocumentsCompleted,
    paramedicCompleted, setParamedicCompleted,
    sampleCollectionCompleted, setSampleCollectionCompleted,
    reportGenerated, setReportGenerated,
    reportGenerationLoading, reportInfo, reportLink, setReportLink,
    technicalEditOverrideRef, isTechnicalViewMode, remainingAmountValue, hasRemainingPaymentDue,
    handleViewReportClick, handleDownloadAgreementClick,
    userRole, currentUserId,
    isScellcareLead, isSalesExecutive, isLeadCreatedBySalesExecutive,
    isSalesHead, isCounsellor, isTerritoryManager, canViewCompletedStages,
    isScellcareTechnical, isAdmin, isLeadRejected,
    shouldShowTelecalling, telecallingRequired, isDirectEnrollmentLead,
    canUseDirectEnrollmentPaymentOptions, shouldShowOnlyDirectEnrollmentPaymentOptionsForRole,
    technicalDataSaved, setTechnicalDataSaved,
    adminStageVisibility, canEditDocuments, agreementFullySignedOnLead, canNavigateToAgreement,
    phoneNumber, setPhoneNumber, callOutcome, setCallOutcome,
    followUpDate, setFollowUpDate, salesExecutive, setSalesExecutive,
    selectedExecutiveName, setSelectedExecutiveName, selectedExecutivePackages, setSelectedExecutivePackages,
    telecallingRemarks, setTelecallingRemarks,
    showScheduleModal, setShowScheduleModal, appointmentDate, setAppointmentDate,
    appointmentTime, setAppointmentTime, appointmentPlace, setAppointmentPlace,
    appointmentType, setAppointmentType,
    salesExecLoading, salesExecList, salesExecSearch, setSalesExecSearch,
    packageType, setPackageType, finalPrice, setFinalPrice,
    approvalStatus, setApprovalStatus, amountApprovalStatus, setAmountApprovalStatus,
    priceEdited, setPriceEdited, isEditingPackage, setIsEditingPackage,
    initialChargeMode, setInitialChargeMode, initialChargeAmount, setInitialChargeAmount,
    initialChargeTxnId, setInitialChargeTxnId, initialChargeDate, setInitialChargeDate,
    initialChargeTime, setInitialChargeTime, initialChargeReceiptFile, setInitialChargeReceiptFile,
    initialChargeReceiptName, setInitialChargeReceiptName, initialChargeReceiptLink, setInitialChargeReceiptLink,
    doctorChargeMode, setDoctorChargeMode, doctorChargeAmount, setDoctorChargeAmount,
    doctorChargeTxnId, setDoctorChargeTxnId, doctorChargeDate, setDoctorChargeDate,
    doctorChargeTime, setDoctorChargeTime, doctorChargeReceiptFile, setDoctorChargeReceiptFile,
    doctorChargeReceiptName, setDoctorChargeReceiptName, doctorChargeReceiptLink, setDoctorChargeReceiptLink,
    packageSectionLocked, hydrateOptionalPackageChargesFromLead,
    clientStatusRemarks, setClientStatusRemarks, showRejectRemarks, setShowRejectRemarks,
    computeStoragePlan, formatDateForApi, selectedPackageAmount,
    initialChargeDeduction, doctorChargeDeduction, wouldRemainingBecomeNegative,
    paymentMethod, setPaymentMethod, paymentType, setPaymentType,
    paidAmount, setPaidAmount, partialAmount, setPartialAmount,
    remainingAmount, setRemainingAmount, emiAmount, setEmiAmount,
    emiLoanId, setEmiLoanId, emiDate, setEmiDate,
    paymentHistory, setPaymentHistory, transactionId, setTransactionId,
    paymentDate, setPaymentDate,
    documents, setDocuments, documentsLocked, setDocumentsLocked,
    imagePreviewUrl, setImagePreviewUrl, showImagePreview, setShowImagePreview,
    deliveryDate, setDeliveryDate, hospitalName, setHospitalName,
    paramedicName, setParamedicName, paramedicEmail, setParamedicEmail,
    contactNumber1, setContactNumber1, contactNumber2, setContactNumber2,
    smsSent, setSmsSent, obstetricianName, setObstetricianName,
    doctorName, setDoctorName, hospitalLocation, setHospitalLocation,
    kitboxNumber, setKitboxNumber, timeOfDelivery, setTimeOfDelivery,
    sampleDispatchMethod, setSampleDispatchMethod, sampleDispatchDetails, setSampleDispatchDetails,
    dateOfDelivery, setDateOfDelivery, sampleCollectionTimeOfDelivery, setSampleCollectionTimeOfDelivery,
    timeInterval, setTimeInterval, natureOfDelivery, setNatureOfDelivery,
    natureOfCollection, setNatureOfCollection, sexOfBaby, setSexOfBaby,
    babyWeight, setBabyWeight, deliveryHospitalName, setDeliveryHospitalName,
    hospitalCity, setHospitalCity, motherName, setMotherName,
    fatherName, setFatherName, clientUniqueId, setClientUniqueId,
    sampleProcessedDate, setSampleProcessedDate, sampleReceivedDate, setSampleReceivedDate,
    cd34CellCount, setCd34CellCount, cd34Viability, setCd34Viability,
    cryopreservationDate, setCryopreservationDate, cryopreservationExpiry, setCryopreservationExpiry,
    cryopreservationRemarks, setCryopreservationRemarks,
    hivTest, setHivTest, hbsagTest, setHbsagTest, hcvTest, setHcvTest,
    vdrlTest, setVdrlTest, cmvIgMTest, setCmvIgMTest, htlvTest, setHtlvTest,
    interpretationRemarks, setInterpretationRemarks, malariaTest, setMalariaTest,
    preSterilityTest, setPreSterilityTest, postSterilityTest, setPostSterilityTest,
    totalCellCount, setTotalCellCount, collectedVolume, setCollectedVolume,
    finalStorageVolume, setFinalStorageVolume, storagePlan, setStoragePlan,
    storageTankNo, setStorageTankNo, storageQuadrantNo, setStorageQuadrantNo,
    storageFrameNo, setStorageFrameNo, storageSlotNo, setStorageSlotNo,
    sampleReceivedDateTime, setSampleReceivedDateTime, receivedBy, setReceivedBy,
    sourceReceivedBy, setSourceReceivedBy, kitboxTemperature, setKitboxTemperature,
    bloodBag, setBloodBag, gelPacks, setGelPacks, cordTissue, setCordTissue,
    maternalBlood, setMaternalBlood, checklistDulyFilled, setChecklistDulyFilled,
    edta, setEdta, serumVial, setSerumVial, sampleStatus, setSampleStatus,
    receivedVolume, setReceivedVolume,
    validatePhone, validateEmail, clearError,
    handleCallLead, handleScheduleAppointment, handleReceiptUpload,
    loadScript, handleRazorpayPayment, handlePayLater, handlePaidViaEmi,
    handleMarkTelecallingDone, handleFileUpload, handleRemoveFile,
    handleProceedToParamedic, handleRegenerateAgreement,
    handleProceedToSampleCollection, handleProceedToTechnicalTeam,
    handleBabyWeightChange, handleSaveTechnicalData, handleGeneratePDF,
    buildOptionalPackageChargePayload, handleSendForApproval,
    handleApprove, handleInitiatePayment, handleSaveDraft,
    navigateToTab, resolveDefaultTab,
    showTelecallingTab, showPackageTab, showPaymentTab,
    showDocumentsTab, showParamedicTab, showSampleCollectionTab, showTechnicalProcessingTab,
  } = useScellCareWorkflow();

  if (!showTelecallingTab) {
    return (
      <Card>
        <CardContent className="p-6 text-center space-y-3">
          <p className="text-muted-foreground text-sm">
            This section is not available at the current workflow stage or for your role.
          </p>
          <Button variant="outline" size="sm" onClick={() => navigateToTab(resolveDefaultTab())}>
            Go to Current Stage
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      {/* Show client status message when client_status is accepted or rejected */}
      {isSalesExecutive && 
       telecallingCompleted && 
       (currentLead as any)?.assigned_sales_executive &&
       ((currentLead as any)?.client_status === "accepted" || (currentLead as any)?.client_status === "rejected") && (
        <Card className={`mb-6 ${
          (currentLead as any)?.client_status === "accepted"
            ? "border-green-300 bg-green-50 dark:bg-green-950/20"
            : "border-red-300 bg-red-50 dark:bg-red-950/20"
        }`}>
          <CardContent className="p-4 md:p-6">
            <div className={`flex items-center gap-3 ${
              (currentLead as any)?.client_status === "accepted"
                ? "text-green-800 dark:text-green-300"
                : "text-red-800 dark:text-red-300"
            }`}>
              {(currentLead as any)?.client_status === "accepted" ? (
                <>
                  <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/50 flex items-center justify-center">
                    <Check className="h-6 w-6 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <p className="text-base sm:text-lg font-semibold">
                      Client Status: Accepted
                    </p>
                    <p className="text-xs sm:text-sm text-green-700 dark:text-green-400 mt-1">
                      The client has been approved and can proceed with the service.
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/50 flex items-center justify-center">
                    <X className="h-6 w-6 text-red-600 dark:text-red-400" />
                  </div>
                  <div>
                    <p className="text-base sm:text-lg font-semibold">
                      Client Status: Rejected
                    </p>
                    <p className="text-xs sm:text-sm text-red-700 dark:text-red-400 mt-1">
                      The client has been rejected and will not proceed with the service.
                    </p>
                  </div>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Status Cards for SALES_EXECUTIVE - Show only after telecalling is completed and client is accepted */}
      {false && isSalesExecutive && currentLead && telecallingCompleted && (currentLead as any)?.client_status === "accepted" && (!packageCompleted || !paymentCompleted || !documentsCompleted) && (
        <div className="mb-6">
          <Card className="border-2 max-w-2xl mx-auto">
            <CardContent className="p-6 text-center space-y-4">
              <div className="flex justify-center">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
                  (!packageCompleted || !paymentCompleted || !documentsCompleted) 
                    ? "bg-yellow-100 dark:bg-yellow-900/30" 
                    : "bg-green-100 dark:bg-green-900/30"
                }`}>
                  {(!packageCompleted || !paymentCompleted || !documentsCompleted) ? (
                    <Clock className="h-8 w-8 text-yellow-600 dark:text-yellow-400" />
                  ) : (
                    <Check className="h-8 w-8 text-green-600 dark:text-green-400" />
                  )}
                </div>
              </div>
              <div>
                {!packageCompleted ? (
                  <>
                    <h3 className="text-lg font-bold text-foreground mb-2">
                      Package Approval Pending
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Package approval, payment, and document collection are currently pending. Please wait for these steps to be completed.
                    </p>
                    <div className="space-y-2 text-left max-w-md mx-auto">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
                        <span className="text-sm">Package Approval</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
                        <span className="text-sm">Payment</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
                        <span className="text-sm">Documents</span>
                      </div>
                    </div>
                  </>
                ) : !paymentCompleted ? (
                  <>
                    <h3 className="text-lg font-bold text-foreground mb-2">
                      Payment Pending
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Payment and document collection are currently pending. Please wait for these steps to be completed.
                    </p>
                    <div className="space-y-2 text-left max-w-md mx-auto">
                      <div className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-green-600 dark:text-green-400" />
                        <span className="text-sm">Package Approval (Completed)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
                        <span className="text-sm">Payment</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
                        <span className="text-sm">Documents</span>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <h3 className="text-lg font-bold text-foreground mb-2">
                      Documents Pending
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Document collection is currently pending. Please wait for the documents to be completed.
                    </p>
                    <div className="space-y-2 text-left max-w-md mx-auto">
                      <div className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-green-600 dark:text-green-400" />
                        <span className="text-sm">Package Approval (Completed)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-green-600 dark:text-green-400" />
                        <span className="text-sm">Payment (Completed)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
                        <span className="text-sm">Documents</span>
                      </div>
                    </div>
                  </>
                )}
              </div>
              <Button 
                variant="outline" 
                onClick={() => navigate("/scellcare")}
                className="w-full mt-4"
              >
                Back to List
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Rejected Status Card for SCELLCARE_LEAD and SALES_EXECUTIVE */}
      {((isScellcareLead || isSalesExecutive) && isLeadRejected) && (
        <div className="mb-6">
          <Card className="border-2 border-red-200 max-w-2xl mx-auto">
            <CardContent className="p-6 text-center space-y-4">
              <div className="flex justify-center">
                <div className="w-16 h-16 rounded-full flex items-center justify-center bg-red-100 dark:bg-red-900/30">
                  <X className="h-8 w-8 text-red-600 dark:text-red-400" />
                </div>
              </div>
              <div>
                <h3 className="text-lg font-bold text-red-600 dark:text-red-400 mb-2">
                  Lead Rejected
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  This lead has been rejected.
                </p>
                {(() => {
                  const clientStatusRemarks = (currentLead as any)?.client_status_remarks;
                  const callRemarks = (currentLead as any)?.call_remarks;
                  const remarksToShow = clientStatusRemarks || callRemarks;
                  
                  if (!remarksToShow) return null;
                  
                  return (
                    <div className="space-y-2 text-left max-w-md mx-auto">
                      <div className="flex items-start gap-2">
                        <span className="text-sm font-semibold text-foreground">Remarks:</span>
                      </div>
                      <div className="bg-muted/50 rounded-lg p-3">
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                          {remarksToShow}
                        </p>
                      </div>
                    </div>
                  );
                })()}
              </div>
              {/* <Button 
                variant="outline" 
                onClick={() => navigate("/scellcare")}
                className="w-full mt-4"
              >
                Back to List
              </Button> */}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Telecalling Section - Show for ADMIN/TELE_CALLER and SALES_EXECUTIVE when lead was created by SALES_EXECUTIVE */}
      {shouldShowTelecalling && (
      <Card ref={telecallingRef} className={
        isLeadRejected 
          ? "border-red-200 bg-red-50/30 dark:bg-red-950/10" 
          : telecallingCompleted 
            ? "border-green-200 bg-green-50/30 dark:bg-green-950/10" 
            : ""
      }>
        <CardHeader>
          <div className="space-y-2">
            <CardTitle className="flex items-center gap-2">
              {telecallingRequired ? "Telecalling & Sales Engagement" : "Sales Engagement"}
              {isLeadRejected ? (
                <>
                  <X className="w-5 h-5 text-red-500" />
                  <span className="text-xs font-normal text-red-600 dark:text-red-400 ml-auto">(Rejected - View Only)</span>
                </>
              ) : telecallingCompleted && (
                <>
                  <Check className="w-5 h-5 text-green-500" />
                  <span className="text-xs font-normal text-green-600 dark:text-green-400 ml-auto">(Completed - View Only)</span>
                </>
              )}
            </CardTitle>
            {isLeadRejected && (currentLead as any)?.client_status_remarks && (
              <div className="mt-2 p-3 rounded-md bg-red-50/50 dark:bg-red-950/20 border border-red-200 dark:border-red-800">
                <p className="text-xs font-semibold text-red-700 dark:text-red-300 mb-1">Rejection Remarks:</p>
                <p className="text-xs text-red-600 dark:text-red-400 whitespace-pre-wrap">
                  {(currentLead as any).client_status_remarks}
                </p>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4 md:space-y-6 p-4 md:p-6">
          {/* Section 1: Cold Calling Data Insertion - Only show if telecalling is required */}
          {telecallingRequired && (
          <div className="space-y-3 md:space-y-4">
            <h3 className="text-base sm:text-lg font-semibold border-b pb-2 text-primary">Cold Calling Data Insertion</h3>
            
            {/* Phone Number with Call Button */}
            <div className="space-y-2">
              <Label className="font-semibold text-sm sm:text-base">Phone Number <span className="text-red-500">*</span></Label>
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="flex-1 space-y-1">
                  <div className="flex items-center">
                    <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500 text-sm h-9">
                      +91
                    </span>
                    <Input
                      value={currentLead?.mobile_number || ""}
                      readOnly
                      disabled
                      placeholder="9876543210"
                      className="flex-1 h-9 rounded-l-none bg-muted cursor-not-allowed"
                    />
                  </div>
                  {errors.phoneNumber && (
                    <p className="text-sm text-red-500 mt-1">{errors.phoneNumber}</p>
                  )}
                </div>
                <Button 
                  onClick={handleCallLead}
                  disabled={telecallingCompleted || isLeadRejected}
                  size="sm"
                  className="gap-2 w-full sm:w-auto h-9"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call Lead</span>
                </Button>
              </div>
            </div>

            {/* Source of Data removed as per requirement */}

            <div className="space-y-2">
              <Label className="font-semibold text-sm sm:text-base">Call Outcome <span className="text-red-500">*</span></Label>
              <RadioGroup 
                value={callOutcome} 
                onValueChange={(value) => {
                  setCallOutcome(value);
                  clearError("callOutcome");
                }} 
                disabled={telecallingCompleted || isLeadRejected}
                className={errors.callOutcome ? "rounded-lg border border-red-500 p-2" : ""}
              >
                <div className="flex items-center space-x-2 p-2 sm:p-3 rounded-lg border hover:bg-accent/50 transition-colors">
                  <RadioGroupItem value="interested" id="interested" />
                  <Label htmlFor="interested" className="cursor-pointer flex-1 text-sm sm:text-base">Interested</Label>
                </div>
                <div className="flex items-center space-x-2 p-2 sm:p-3 rounded-lg border hover:bg-accent/50 transition-colors">
                  <RadioGroupItem value="rejected" id="rejected" />
                  <Label htmlFor="rejected" className="cursor-pointer flex-1 text-sm sm:text-base">Rejected</Label>
                </div>
                <div className="flex items-center space-x-2 p-2 sm:p-3 rounded-lg border hover:bg-accent/50 transition-colors">
                  <RadioGroupItem value="follow-up" id="follow-up" />
                  <Label htmlFor="follow-up" className="cursor-pointer flex-1 text-sm sm:text-base">Follow-up</Label>
                </div>
              </RadioGroup>
              {errors.callOutcome && (
                <p className="text-sm text-red-500 mt-1">{errors.callOutcome}</p>
              )}
            </div>
          </div>
          )}

          {/* Follow-up History - Show if follow_up_details exists (show first, recent first) */}
          {Array.isArray((currentLead as any)?.follow_up_details) && (currentLead as any)?.follow_up_details?.length > 0 && (
            <div className="space-y-4 p-4 bg-muted/30 rounded-lg border">
              <h3 className="text-lg font-semibold border-b pb-2 text-primary">Follow-up History</h3>
              <div 
                className={`space-y-3 ${(currentLead as any).follow_up_details.length > 2 ? 'max-h-[400px] overflow-y-auto pr-2' : ''}`}
              >
                {[...(currentLead as any).follow_up_details].reverse().map((followUp: any, index: number) => {
                  const originalIndex = (currentLead as any).follow_up_details.length - 1 - index;
                  return (
                    <Card key={originalIndex} className="bg-background">
                      <CardContent className="pt-4 space-y-2">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-muted-foreground">Entry #{originalIndex + 1}</span>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            {followUp.follow_up_updated_date && (
                              <span>
                                Updated: {format(new Date(followUp.follow_up_updated_date), "PPP 'at' p")}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="space-y-1">
                          {followUp.follow_up_date && (
                            <div className="flex items-center gap-2">
                              <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                              <span className="text-sm font-medium">Follow-up Date:</span>
                              <span className="text-sm">{format(new Date(followUp.follow_up_date), "PPP")}</span>
                            </div>
                          )}
                          {followUp.follow_up_remarks && (
                            <div className="mt-2 pt-2 border-t">
                              <p className="text-xs font-semibold text-muted-foreground mb-1">Remarks:</p>
                              <p className="text-sm text-foreground whitespace-pre-wrap">{followUp.follow_up_remarks}</p>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}


          {/* Section 2: Received Client Data Follow-up */}
          {callOutcome === "follow-up" && (
            <div className="space-y-4 p-4 bg-accent/20 rounded-lg border">
              <h3 className="text-lg font-semibold border-b pb-2 text-primary">Follow-up Details</h3>
              <div className="space-y-2">
                <Label className="font-semibold">Follow-up Date <span className="text-red-500">*</span></Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className={`w-full justify-start h-9 ${errors.followUpDate ? "border-red-500" : ""}`} 
                        disabled={telecallingCompleted}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {followUpDate ? format(followUpDate, "PPP") : "Pick a date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar 
                        mode="single" 
                        selected={followUpDate} 
                        onSelect={(date) => {
                          setFollowUpDate(date);
                          clearError("followUpDate");
                        }} 
                        disabled={(date) =>
                          date < new Date(new Date().setHours(0, 0, 0, 0)) || telecallingCompleted || isLeadRejected
                        }
                        initialFocus 
                        className="pointer-events-auto" 
                      />
                    </PopoverContent>
                  </Popover>
                  {errors.followUpDate && (
                    <p className="text-sm text-red-500 mt-1">{errors.followUpDate}</p>
                  )}
              </div>
            </div>
          )}

          {/* Section 3: Scheduling and Allocation (show when interested OR when telecalling is not required) */}
          {(callOutcome === "interested" || !telecallingRequired) && (
          <div className="space-y-4">
            <h3 className="text-sm sm:text-base md:text-lg font-semibold border-b pb-2 text-primary">
              {isDirectEnrollmentLead
                ? "Redirection/Allocation to the respective Sales Executive"
                : "Scheduling the appointment of client and redirection/Allocation to the respective Sales Executive"}
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="space-y-2">
                <Label className="font-semibold">Allocate to Sales Executive <span className="text-red-500">*</span></Label>
                <Select 
                  value={salesExecutive} 
                  onValueChange={(value) => {
                    setSalesExecutive(value);
                    // Best-effort immediate name update from current list
                    const se = salesExecList?.find((x: any) => String(x.id) === String(value));
                    setSelectedExecutiveName(se?.full_name || "");
                    clearError("salesExecutive");
                  }} 
                  disabled={
                    telecallingCompleted ||
                    isLeadRejected ||
                    (isLeadCreatedBySalesExecutive && isSalesExecutive)
                  }
                >
                  <SelectTrigger className={`h-9 ${errors.salesExecutive ? "border-red-500" : ""}`}>
                    <SelectValue placeholder="Select executive" />
                  </SelectTrigger>
                  <SelectContent>
                    <div className="p-2 sticky top-0 bg-white">
                      <Input
                        placeholder="Search executive name..."
                        value={salesExecSearch}
                        onChange={(e) => setSalesExecSearch(e.target.value)}
                        className="h-8"
                      />
                    </div>
                    {salesExecLoading && (
                      <SelectItem value="loading" disabled>Loading...</SelectItem>
                    )}
                    {!salesExecLoading && salesExecList?.length === 0 && (
                      <SelectItem value="none" disabled>No executives found</SelectItem>
                    )}
                    {!salesExecLoading && salesExecList?.map((se: any) => (
                      <SelectItem key={se.id} value={String(se.id)}>
                        {se.full_name || `Executive #${se.id}`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.salesExecutive && (
                  <p className="text-sm text-red-500 mt-1">{errors.salesExecutive}</p>
                )}
              </div>

              {!isDirectEnrollmentLead && (
                <div className="flex items-end">
                  {!telecallingCompleted ? (
                    <Button onClick={() => setShowScheduleModal(true)} disabled={isLeadRejected} size="sm" className="w-full h-9">
                      Schedule Appointment
                    </Button>
                  ) : (
                    (isAdmin || isSalesExecutive || userRole === "TELE_CALLER") && (
                      <Button onClick={() => setShowScheduleModal(true)} disabled={isLeadRejected} variant="outline" size="sm" className="w-full h-9">
                        Reschedule Appointment
                      </Button>
                    )
                  )}
                </div>
              )}
            </div>
          </div>
          )}

          {/* Section 4: Allocated To Executive Name, Place, Date and Time */}
          {(callOutcome === "interested" || !telecallingRequired) && appointmentDate && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold border-b pb-2 text-primary">Allocated To Executive Name, Place, Date and Time</h3>
              <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
                <CardContent className="pt-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-primary">Executive Name:</span>
                    <span>{selectedExecutiveName || salesExecutive}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-primary">Place:</span>
                    <span>{appointmentPlace}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-primary">Date:</span>
                    <span>{format(appointmentDate, "PPP")}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-primary">Time:</span>
                    <span>{appointmentTime}</span>
                  </div>

                  {/* Appointment History (Compact) */}
                  {Array.isArray((currentLead as any)?.appointment_history) && (currentLead as any)?.appointment_history?.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-primary/20">
                      <p className="text-sm font-semibold text-primary mb-2 flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5" />
                        Appointment History
                      </p>
                      <div className="space-y-2 max-h-40 overflow-y-auto pr-2 custom-scrollbar">
                        {[...(currentLead as any).appointment_history].reverse().map((appointment: any, idx: number) => (
                          <div key={idx} className="text-[11px] sm:text-xs bg-white/50 dark:bg-black/20 p-2 rounded border border-primary/10">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-0.5">
                              <div className="flex gap-1.5 flex-wrap">
                                <span className="font-semibold text-primary shrink-0">Schedule:</span>
                                <span className="text-muted-foreground">{format(new Date(appointment.appointment_date), "MMM d, yyyy")} at {appointment.appointment_time}</span>
                              </div>
                              <div className="flex gap-1.5 flex-wrap md:justify-end">
                                <span className="font-semibold text-primary shrink-0">Created:</span>
                                <span className="text-muted-foreground">
                                  {appointment.created_at ? format(new Date(appointment.created_at), "MMM d, yyyy 'at' p") : "N/A"}
                                </span>
                              </div>
                              <div className="flex gap-1.5 flex-wrap">
                                <span className="font-semibold text-primary shrink-0">Type:</span>
                                <span className="text-muted-foreground capitalize">{appointment.appointment_type?.replace('-', ' ')}</span>
                              </div>
                              <div className="flex gap-1.5 flex-wrap md:justify-end">
                                <span className="font-semibold text-primary shrink-0">Place:</span>
                                <span className="text-muted-foreground truncate max-w-[150px]">{appointment.appointment_place}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          <div className="space-y-2">
            <Label className="font-semibold">Remarks{callOutcome === 'rejected' && <span className="text-red-500"> *</span>}</Label>
            <Textarea
              value={telecallingRemarks}
              onChange={(e) => {
                setTelecallingRemarks(e.target.value);
                clearError("telecallingRemarks");
              }}
              disabled={telecallingCompleted || isLeadRejected}
              rows={4}
              maxLength={500}
              placeholder="Enter any additional remarks..."
              className={errors.telecallingRemarks ? "border-red-500" : ""}
            />
            {errors.telecallingRemarks ? (
              <p className="text-sm text-red-500 mt-1">{errors.telecallingRemarks}</p>
            ) : (
              <p className="text-xs text-muted-foreground">{telecallingRemarks.length}/500 characters</p>
            )}
          </div>

          {/* Hide action buttons when lead is rejected */}
          {!isLeadRejected && (
            <div className="flex flex-col sm:flex-row gap-2">
              <Button variant="outline" onClick={handleSaveDraft} disabled={telecallingCompleted} size="sm" className="w-full sm:w-auto">
                Save Draft
              </Button>
              <Button onClick={handleMarkTelecallingDone} disabled={telecallingCompleted} size="sm" className="flex-1">
                Save
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
      )}

      {/* Client Status Card for SALES_EXECUTIVE - Show after telecalling is completed, only if client_status is not accepted */}
      {isSalesExecutive && 
       telecallingCompleted && 
       (currentLead as any)?.assigned_sales_executive &&
       (currentLead as any)?.client_status !== "accepted" && (
        <Card className="border-blue-200 bg-blue-50/30 dark:bg-blue-950/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Client Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 md:space-y-6 p-4 md:p-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <p className="text-sm font-medium">
                  Client Status Decision
                </p>
                <p className="text-sm text-muted-foreground">
                  Please select the client status. This will update the lead record and determine the next steps in the workflow.
                </p>
                <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                  <p>• <strong>Accepted:</strong> Client has been approved and can proceed with the service</p>
                  <p>• <strong>Rejected:</strong> Client does not meet the requirements or has declined the service</p>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  onClick={async () => {
                    try {
                      await (dispatch(updateScellcareLead(id!, {
                        client_status: "accepted",
                        status: "Package Approval"
                      })) as any);
                      setCurrentLead((prev) => prev ? ({ ...prev, client_status: "accepted", status: "Package Approval" } as any) : prev);
                      setShowRejectRemarks(false);
                      setClientStatusRemarks("");
                      toast.success("Client status updated to Accepted");
                      navigateToTab("package");
                    } catch (error: any) {
                      toast.error(error?.message || "Failed to update client status");
                    }
                  }}
                  variant={(currentLead as any)?.client_status === "accepted" ? "default" : "outline"}
                  className={`flex-1 ${
                    (currentLead as any)?.client_status === "accepted" 
                      ? "bg-green-600 hover:bg-green-700 text-white" 
                      : ""
                  }`}
                  disabled={(currentLead as any)?.client_status === "accepted"}
                >
                  <Check className="w-4 h-4 mr-2" />
                  Accepted
                </Button>
                <Button
                  onClick={() => {
                    if ((currentLead as any)?.client_status === "rejected") {
                      return;
                    }
                    setShowRejectRemarks(true);
                  }}
                  variant={(currentLead as any)?.client_status === "rejected" ? "default" : "outline"}
                  className={`flex-1 ${
                    (currentLead as any)?.client_status === "rejected" 
                      ? "bg-red-600 hover:bg-red-700 text-white" 
                      : ""
                  }`}
                  disabled={(currentLead as any)?.client_status === "rejected"}
                >
                  <X className="w-4 h-4 mr-2" />
                  Rejected
                </Button>
              </div>
              
              {/* Remarks field for rejection */}
              {showRejectRemarks && (currentLead as any)?.client_status !== "rejected" && (
                <div className="space-y-2 mt-4 p-4 border border-red-200 rounded-lg bg-red-50/30 dark:bg-red-950/10">
                  <Label className="font-semibold text-sm">
                    Remarks for Rejection <span className="text-red-500">*</span>
                  </Label>
                  <Textarea
                    value={clientStatusRemarks}
                    onChange={(e) => {
                      setClientStatusRemarks(e.target.value);
                      clearError("clientStatusRemarks");
                    }}
                    placeholder="Please provide remarks for rejecting this client..."
                    rows={4}
                    maxLength={500}
                    className={errors.clientStatusRemarks ? "border-red-500" : ""}
                  />
                  {errors.clientStatusRemarks && (
                    <p className="text-sm text-red-500 mt-1">{errors.clientStatusRemarks}</p>
                  )}
                  <p className="text-xs text-muted-foreground">{clientStatusRemarks.length}/500 characters</p>
                  <div className="flex flex-col sm:flex-row gap-2 mt-3">
                    <Button
                      onClick={async () => {
                        const newErrors: Record<string, string> = {};
                        if (!clientStatusRemarks.trim()) {
                          newErrors.clientStatusRemarks = "Remarks are required when rejecting a client";
                          setErrors(newErrors);
                          toast.error("Please provide remarks for rejection");
                          return;
                        }
                        if (clientStatusRemarks.length > 500) {
                          newErrors.clientStatusRemarks = "Remarks must be 500 characters or less";
                          setErrors(newErrors);
                          toast.error("Remarks must be 500 characters or less");
                          return;
                        }
                        
                        try {
                          await (dispatch(updateScellcareLead(id!, {
                            client_status: "rejected",
                            status: "Rejected",
                            client_status_remarks: clientStatusRemarks.trim()
                          })) as any);
                          setCurrentLead((prev) => prev ? ({ ...prev, client_status: "rejected", status: "Rejected", client_status_remarks: clientStatusRemarks.trim() } as any) : prev);
                          setShowRejectRemarks(false);
                          toast.success("Client status updated to Rejected");
                        } catch (error: any) {
                          toast.error(error?.message || "Failed to update client status");
                        }
                      }}
                      variant="destructive"
                      className="flex-1"
                      size="sm"
                    >
                      Confirm Rejection
                    </Button>
                    <Button
                      onClick={() => {
                        setShowRejectRemarks(false);
                        setClientStatusRemarks((currentLead as any)?.client_status_remarks || "");
                        clearError("clientStatusRemarks");
                      }}
                      variant="outline"
                      className="flex-1"
                      size="sm"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}

              {(currentLead as any)?.client_status && (
                <div className="mt-4 p-3 rounded-md bg-muted">
                  <p className="text-sm font-medium">
                    Current Status: <span className="capitalize">{(currentLead as any).client_status}</span>
                  </p>
                  {(currentLead as any)?.client_status === "rejected" && (currentLead as any)?.client_status_remarks && (
                    <div className="mt-2 pt-2 border-t">
                      <p className="text-xs font-semibold text-foreground mb-1">Rejection Remarks:</p>
                      <p className="text-xs text-muted-foreground whitespace-pre-wrap">
                        {(currentLead as any).client_status_remarks}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* For SCELLCARE_LEAD: Show waiting message if status is "new" and tele_calling_required is "yes" or "no" */}
      {isScellcareLead && currentLead?.status === "new" && ((currentLead as any)?.tele_calling_required === "yes" || (currentLead as any)?.tele_calling_required === "no") && (
        <Card className="border-yellow-200 bg-yellow-50/30 dark:bg-yellow-950/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {((currentLead as any)?.tele_calling_required === "no" || (currentLead as any)?.is_direct_enrollment) 
                ? "Waiting for Sales Engagement" 
                : "Waiting for Telecalling & Sales Engagement"}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 md:p-6">
            <div className="flex items-center gap-3 text-yellow-800 dark:text-yellow-400">
              <Loader2 className="h-5 w-5 animate-spin" />
              <p className="text-sm sm:text-base">
                {((currentLead as any)?.tele_calling_required === "no")
                  ? "This lead is waiting for the Sales Engagement step to be completed by an Admin or Tele Caller."
                  : "This lead is waiting for the Telecalling & Sales Engagement step to be completed by an Admin or Tele Caller."}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* For SCELLCARE_LEAD: Show waiting message if status is "Sales Engagement" */}
      {isScellcareLead && currentLead?.status === "Sales Engagement" && (
        <Card className="border-yellow-200 bg-yellow-50/30 dark:bg-yellow-950/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Waiting for Sales Engagement
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 md:p-6">
            <div className="flex items-center gap-3 text-yellow-800 dark:text-yellow-400">
              <Loader2 className="h-5 w-5 animate-spin" />
              <p className="text-sm sm:text-base">
                Sales executive will update the client status. Please wait for the status update.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* For SCELLCARE_LEAD: package is handled by SALES_EXECUTIVE */}
      {isScellcareLead && currentLead?.status === "Package Approval" && (
        <Card className="border-yellow-200 bg-yellow-50/30 dark:bg-yellow-950/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Waiting for Package Setup
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 md:p-6">
            <div className="flex items-center gap-3 text-yellow-800 dark:text-yellow-400">
              <Loader2 className="h-5 w-5 animate-spin" />
              <p className="text-sm sm:text-base">
                Sales Executive is setting up the payment package. You can view it here once it is finalized.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* For SALES_EXECUTIVE: Show waiting message if status is "new" and telecalling is not completed */}
      {isSalesExecutive && currentLead?.status === "new" && !telecallingCompleted && !isLeadCreatedBySalesExecutive && (
        <Card className="border-yellow-200 bg-yellow-50/30 dark:bg-yellow-950/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {((currentLead as any)?.tele_calling_required === "no") 
                ? "Waiting for Sales Engagement" 
                : "Waiting for Telecalling & Sales Engagement"}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 md:p-6">
            <div className="flex items-center gap-3 text-yellow-800 dark:text-yellow-400">
              <Loader2 className="h-5 w-5 animate-spin" />
              <p className="text-sm sm:text-base">
                {((currentLead as any)?.tele_calling_required === "no")
                  ? "This lead is waiting for the Sales Engagement step to be completed by an Admin or Tele Caller."
                  : "This lead is waiting for the Telecalling & Sales Engagement step to be completed by an Admin or Tele Caller."}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* For SALES_HEAD / COUNSELLOR / TERRITORY_MANAGER: Show waiting message if status is "new" or "Telecalling & Sales" */}
      {canViewCompletedStages && (currentLead?.status === "new" || currentLead?.status === "Telecalling & Sales") && (
        <Card className="border-yellow-200 bg-yellow-50/30 dark:bg-yellow-950/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {((currentLead as any)?.tele_calling_required === "no" || (currentLead as any)?.is_direct_enrollment)
                ? "Waiting for Sales Engagement"
                : "Waiting for Telecalling & Sales Engagement"}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 md:p-6">
            <div className="flex items-center gap-3 text-yellow-800 dark:text-yellow-400">
              <Loader2 className="h-5 w-5 animate-spin" />
              <p className="text-sm sm:text-base">
                {((currentLead as any)?.tele_calling_required === "no" || (currentLead as any)?.is_direct_enrollment)
                  ? "This lead is waiting for the Sales Engagement step to be completed by an Admin or Tele Caller."
                  : "This lead is waiting for the Telecalling & Sales Engagement step to be completed by an Admin or Tele Caller."}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
};

export default TelecallingSection;