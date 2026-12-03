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

const ParamedicSection = () => {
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

  if (!showParamedicTab) {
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
      {/* Paramedic Assignment - Show only for SALES_EXECUTIVE when documents completed */}
      {((isSalesExecutive && documentsCompleted) || adminStageVisibility.paramedic || (canViewCompletedStages && paramedicCompleted)) && (
        <Card ref={paramedicRef} className={(paramedicCompleted && sampleCollectionCompleted) ? "border-green-200 bg-green-50/30 dark:bg-green-950/10" : ""}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Paramedic Assignment
              {paramedicCompleted && (
                <>
                  <Check className="w-5 h-5 text-green-500" />
                  <span className="text-xs font-normal text-blue-600 dark:text-blue-400 ml-auto">
                    {sampleCollectionCompleted ? "(Completed - View Only)" : "(Completed - Editable)"}
                  </span>
                </>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3 sm:space-y-4">
              <h3 className="text-base sm:text-lg font-semibold border-b pb-2 text-primary">Paramedic Assignment Details</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="space-y-2">
                  <Label className="font-semibold text-sm sm:text-base">Delivery Due Date <span className="text-red-500">*</span></Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className={`w-full justify-start h-9 ${errors.deliveryDate ? "border-red-500" : ""}`} 
                        disabled={canViewCompletedStages || (paramedicCompleted && sampleCollectionCompleted)}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {deliveryDate ? format(deliveryDate, "PPP") : "Pick a date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar 
                        mode="single" 
                        selected={deliveryDate} 
                        onSelect={(date) => {
                          setDeliveryDate(date);
                          clearError("deliveryDate");
                        }} 
                        // Earlier behavior (future dates only):
                        // disabled={(date) => date < startOfDay(new Date())}
                        initialFocus 
                        className="pointer-events-auto" 
                      />
                    </PopoverContent>
                  </Popover>
                  {errors.deliveryDate && (
                    <p className="text-sm text-red-500 mt-1">{errors.deliveryDate}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label className="font-semibold text-sm sm:text-base">Time of Delivery <span className="text-red-500">*</span></Label>
                  <Input
                    type="time"
                    value={timeOfDelivery}
                    onChange={(e) => {
                      setTimeOfDelivery(e.target.value);
                      clearError("timeOfDelivery");
                    }}
                    disabled={canViewCompletedStages || (paramedicCompleted && sampleCollectionCompleted)}
                    className={`h-9 text-sm sm:text-base ${errors.timeOfDelivery ? "border-red-500" : ""}`}
                  />
                  {errors.timeOfDelivery && (
                    <p className="text-xs sm:text-sm text-red-500 mt-1">{errors.timeOfDelivery}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label className="font-semibold text-sm sm:text-base">Paramedic Name <span className="text-red-500">*</span></Label>
                  <Input
                    value={paramedicName}
                    onChange={(e) => {
                      setParamedicName(e.target.value);
                      clearError("paramedicName");
                    }}
                    disabled={canViewCompletedStages || (paramedicCompleted && sampleCollectionCompleted)}
                    placeholder="Enter paramedic name"
                    className={`h-9 ${errors.paramedicName ? "border-red-500" : ""}`}
                  />
                  {errors.paramedicName && (
                    <p className="text-sm text-red-500 mt-1">{errors.paramedicName}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label className="font-semibold text-sm sm:text-base">Paramedic Email <span className="text-red-500">*</span></Label>
                  <Input
                    type="email"
                    value={paramedicEmail}
                    onChange={(e) => {
                      setParamedicEmail(e.target.value);
                      clearError("paramedicEmail");
                    }}
                    disabled={canViewCompletedStages || (paramedicCompleted && sampleCollectionCompleted)}
                    placeholder="paramedic@example.com"
                    className={`h-9 ${errors.paramedicEmail ? "border-red-500" : ""}`}
                  />
                  {errors.paramedicEmail && (
                    <p className="text-sm text-red-500 mt-1">{errors.paramedicEmail}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label className="font-semibold text-sm sm:text-base">Paramedic Contact Number <span className="text-red-500">*</span></Label>
                  <div className="flex items-center">
                    <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500 text-sm h-9">
                      +91
                    </span>
                    <Input
                      value={contactNumber1}
                      onChange={(e) => {
                        const digitsOnly = e.target.value.replace(/\D/g, "");
                        const processedValue = digitsOnly.substring(0, 10);
                        setContactNumber1(processedValue);
                        clearError("contactNumber1");
                      }}
                      disabled={canViewCompletedStages || (paramedicCompleted && sampleCollectionCompleted)}
                      placeholder="9876543210"
                      maxLength={10}
                      className={`h-9 rounded-l-none ${errors.contactNumber1 ? "border-red-500" : ""}`}
                    />
                  </div>
                  {errors.contactNumber1 && (
                    <p className="text-sm text-red-500 mt-1">{errors.contactNumber1}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label className="font-semibold text-sm sm:text-base">Doctor Name <span className="text-red-500">*</span></Label>
                  <Input
                    value={doctorName}
                    onChange={(e) => {
                      setDoctorName(e.target.value);
                      clearError("doctorName");
                    }}
                    disabled={canViewCompletedStages || (paramedicCompleted && sampleCollectionCompleted)}
                    placeholder="Enter doctor name"
                    className={`h-9 ${errors.doctorName ? "border-red-500" : ""}`}
                  />
                  {errors.doctorName && (
                    <p className="text-sm text-red-500 mt-1">{errors.doctorName}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label className="font-semibold text-sm sm:text-base">Hospital Name <span className="text-red-500">*</span></Label>
                  <Input
                    value={hospitalName}
                    onChange={(e) => {
                      setHospitalName(e.target.value);
                      clearError("hospitalName");
                    }}
                    disabled={canViewCompletedStages || (paramedicCompleted && sampleCollectionCompleted)}
                    placeholder="Enter hospital name"
                    className={`h-9 ${errors.hospitalName ? "border-red-500" : ""}`}
                  />
                  {errors.hospitalName && (
                    <p className="text-sm text-red-500 mt-1">{errors.hospitalName}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label className="font-semibold text-sm sm:text-base">Location of Hospital <span className="text-red-500">*</span></Label>
                  <Input
                    value={hospitalLocation}
                    onChange={(e) => {
                      setHospitalLocation(e.target.value);
                      clearError("hospitalLocation");
                    }}
                    disabled={canViewCompletedStages || (paramedicCompleted && sampleCollectionCompleted)}
                    placeholder="Enter hospital location"
                    className={`h-9 ${errors.hospitalLocation ? "border-red-500" : ""}`}
                  />
                  {errors.hospitalLocation && (
                    <p className="text-sm text-red-500 mt-1">{errors.hospitalLocation}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label className="font-semibold text-sm sm:text-base">Kitbox Number <span className="text-red-500">*</span></Label>
                  <Input
                    value={kitboxNumber}
                    onChange={(e) => {
                      setKitboxNumber(e.target.value);
                      clearError("kitboxNumber");
                    }}
                    disabled={canViewCompletedStages || (paramedicCompleted && sampleCollectionCompleted)}
                    placeholder="Enter 10-digit alphanumeric kitbox number"
                    maxLength={10}
                    className={`h-9 ${errors.kitboxNumber ? "border-red-500" : ""}`}
                  />
                  {errors.kitboxNumber && (
                    <p className="text-sm text-red-500 mt-1">{errors.kitboxNumber}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label className="font-semibold text-sm sm:text-base">Obstetrician Name <span className="text-red-500">*</span></Label>
                  <Input
                    value={obstetricianName}
                    onChange={(e) => {
                      setObstetricianName(e.target.value);
                      clearError("obstetricianName");
                    }}
                    disabled={canViewCompletedStages || (paramedicCompleted && sampleCollectionCompleted)}
                    placeholder="Enter obstetrician name"
                    className={`h-9 ${errors.obstetricianName ? "border-red-500" : ""}`}
                  />
                  {errors.obstetricianName && (
                    <p className="text-sm text-red-500 mt-1">{errors.obstetricianName}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label className="font-semibold text-sm sm:text-base">Sample Dispatch Method <span className="text-red-500">*</span></Label>
                  <Select value={sampleDispatchMethod} onValueChange={(value) => {
                    setSampleDispatchMethod(value);
                    clearError("sampleDispatchMethod");
                  }} disabled={canViewCompletedStages || (paramedicCompleted && sampleCollectionCompleted)}>
                    <SelectTrigger className={`h-9 ${errors.sampleDispatchMethod ? "border-red-500" : ""}`}>
                      <SelectValue placeholder="Select dispatch method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="by-road">By Road</SelectItem>
                      <SelectItem value="by-air">By Air</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.sampleDispatchMethod && (
                    <p className="text-sm text-red-500 mt-1">{errors.sampleDispatchMethod}</p>
                  )}
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <Label className="font-semibold text-sm sm:text-base">Sample Dispatch Details</Label>
                  <Textarea
                    value={sampleDispatchDetails}
                    onChange={(e) => {
                      setSampleDispatchDetails(e.target.value);
                      clearError("sampleDispatchDetails");
                    }}
                    disabled={canViewCompletedStages || (paramedicCompleted && sampleCollectionCompleted)}
                    placeholder="Enter dispatch details (courier name, tracking number, etc.)"
                    rows={3}
                    className={errors.sampleDispatchDetails ? "border-red-500" : ""}
                  />
                  {errors.sampleDispatchDetails && (
                    <p className="text-sm text-red-500 mt-1">{errors.sampleDispatchDetails}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label className="font-semibold text-sm sm:text-base">Contact Number 2</Label>
                  <div className="flex items-center">
                    <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500 text-sm h-9">
                      +91
                    </span>
                    <Input
                      value={contactNumber2}
                      onChange={(e) => {
                        const digitsOnly = e.target.value.replace(/\D/g, "");
                        const processedValue = digitsOnly.substring(0, 10);
                        setContactNumber2(processedValue);
                        clearError("contactNumber2");
                      }}
                      disabled={canViewCompletedStages || (paramedicCompleted && sampleCollectionCompleted)}
                      placeholder="9876543210 (Optional)"
                      maxLength={10}
                      className={`h-9 rounded-l-none ${errors.contactNumber2 ? "border-red-500" : ""}`}
                    />
                  </div>
                  {errors.contactNumber2 && (
                    <p className="text-sm text-red-500 mt-1">{errors.contactNumber2}</p>
                  )}
                </div>
              </div>

              {smsSent && (
                <Card className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 border-green-300 dark:border-green-700">
                  <CardContent className="pt-4">
                    <div className="flex items-center gap-3">
                      <Check className="w-8 h-8 text-green-600 dark:text-green-400" />
                      <div>
                        <p className="font-semibold text-green-800 dark:text-green-400">SMS Sent Successfully</p>
                        <p className="text-sm text-green-700 dark:text-green-500">SMS sent to the Paramedic and Client</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {!canViewCompletedStages && !(paramedicCompleted && sampleCollectionCompleted) && (
                <div className="flex justify-end">
                  <Button
                    onClick={handleProceedToSampleCollection}
                    size="sm"
                    className="w-auto"
                  >
                    {paramedicCompleted ? "Update & Proceed" : "Proceed to Sample Collection"}
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

    </>
  );
};

export default ParamedicSection;