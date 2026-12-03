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

const SampleCollectionSection = () => {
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

  if (!showSampleCollectionTab) {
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
      {/* Sample Collection - Show only for SCELLCARE_TECHNICAL when paramedic completed */}
      {((isScellcareTechnical && paramedicCompleted) || adminStageVisibility.sample || (canViewCompletedStages && sampleCollectionCompleted)) && (
        <Card ref={sampleCollectionRef} className={(sampleCollectionCompleted && technicalDataSaved) ? "border-green-200 bg-green-50/30 dark:bg-green-950/10" : ""}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Sample Collection
              {sampleCollectionCompleted && (
                <>
                  <Check className="w-5 h-5 text-green-500" />
                  <span className="text-xs font-normal text-blue-600 dark:text-blue-400 ml-auto">
                    {canViewCompletedStages || technicalDataSaved || currentLead?.status === "Generated PDF" ? "(Completed - View Only)" : "(Completed - Editable)"}
                  </span>
                </>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3 sm:space-y-4">
              <h3 className="text-base sm:text-lg font-semibold border-b pb-2 text-primary">Sample Collection Details</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="space-y-2">
                  <Label className="font-semibold text-sm sm:text-base">Date Of Delivery <span className="text-red-500">*</span></Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className={`w-full justify-start h-9 ${errors.dateOfDelivery ? "border-red-500" : ""}`} 
                        disabled={canViewCompletedStages || (sampleCollectionCompleted && technicalDataSaved) || currentLead?.status === "Generated PDF"}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {dateOfDelivery ? format(dateOfDelivery, "PPP") : "Pick a date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar 
                        mode="single" 
                        selected={dateOfDelivery} 
                        onSelect={(date) => {
                          setDateOfDelivery(date);
                          clearError("dateOfDelivery");
                        }} 
                        disabled={(date) => date > new Date()}
                        initialFocus 
                        className="pointer-events-auto" 
                      />
                    </PopoverContent>
                  </Popover>
                  {errors.dateOfDelivery && (
                    <p className="text-sm text-red-500 mt-1">{errors.dateOfDelivery}</p>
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
                    disabled={canViewCompletedStages || (sampleCollectionCompleted && technicalDataSaved) || currentLead?.status === "Generated PDF"}
                    className={`h-9 text-sm sm:text-base ${errors.timeOfDelivery ? "border-red-500" : ""}`}
                  />
                  {errors.timeOfDelivery && (
                    <p className="text-xs sm:text-sm text-red-500 mt-1">{errors.timeOfDelivery}</p>
                  )}
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <Label className="font-semibold text-sm sm:text-base">Time Interval between delivery and cord Blood collection in Minutes <span className="text-red-500">*</span></Label>
                  <Input
                    type="number"
                    value={timeInterval}
                    onChange={(e) => {
                      setTimeInterval(e.target.value);
                      clearError("timeInterval");
                    }}
                    disabled={canViewCompletedStages || (sampleCollectionCompleted && technicalDataSaved) || currentLead?.status === "Generated PDF"}
                    placeholder="Enter time in minutes"
                    className={`h-9 ${errors.timeInterval ? "border-red-500" : ""}`}
                  />
                  {errors.timeInterval && (
                    <p className="text-sm text-red-500 mt-1">{errors.timeInterval}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label className="font-semibold text-sm sm:text-base">Nature of Delivery <span className="text-red-500">*</span></Label>
                  <RadioGroup 
                    value={natureOfDelivery} 
                    onValueChange={(value) => {
                      setNatureOfDelivery(value);
                      clearError("natureOfDelivery");
                    }} 
                    disabled={canViewCompletedStages || (sampleCollectionCompleted && technicalDataSaved) || currentLead?.status === "Generated PDF"}
                    className={errors.natureOfDelivery ? "rounded-lg border border-red-500 p-2" : ""}
                  >
                    <div className="flex items-center space-x-2 p-2 rounded-lg border">
                      <RadioGroupItem value="normal" id="pregnancy-normal" />
                      <Label htmlFor="pregnancy-normal" className="cursor-pointer flex-1">Normal</Label>
                    </div>
                    <div className="flex items-center space-x-2 p-2 rounded-lg border">
                      <RadioGroupItem value="caesarean" id="pregnancy-caesarean" />
                      <Label htmlFor="pregnancy-caesarean" className="cursor-pointer flex-1">Caesarean</Label>
                    </div>
                  </RadioGroup>
                  {errors.natureOfPregnancy && (
                    <p className="text-sm text-red-500 mt-1">{errors.natureOfPregnancy}</p>
                  )}
                </div>


                <div className="space-y-2 sm:col-span-2">
                  <Label className="font-semibold text-sm sm:text-base">Nature of Collection of cord blood and cord tissue <span className="text-red-500">*</span></Label>
                  <RadioGroup 
                    value={natureOfCollection} 
                    onValueChange={(value) => {
                      setNatureOfCollection(value);
                      clearError("natureOfCollection");
                    }} 
                    disabled={canViewCompletedStages || (sampleCollectionCompleted && technicalDataSaved) || currentLead?.status === "Generated PDF"}
                    className={errors.natureOfCollection ? "rounded-lg border border-red-500 p-2" : ""}
                  >
                    <div className="flex items-center space-x-2 p-2 rounded-lg border">
                      <RadioGroupItem value="before" id="collection-before" />
                      <Label htmlFor="collection-before" className="cursor-pointer flex-1">Before Placental Delivery</Label>
                    </div>
                    <div className="flex items-center space-x-2 p-2 rounded-lg border">
                      <RadioGroupItem value="after" id="collection-after" />
                      <Label htmlFor="collection-after" className="cursor-pointer flex-1">After Placental Delivery</Label>
                    </div>
                  </RadioGroup>
                  {errors.natureOfCollection && (
                    <p className="text-sm text-red-500 mt-1">{errors.natureOfCollection}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label className="font-semibold text-sm sm:text-base">Gender of Baby <span className="text-red-500">*</span></Label>
                  <RadioGroup 
                    value={sexOfBaby} 
                    onValueChange={(value) => {
                      setSexOfBaby(value);
                      clearError("sexOfBaby");
                    }} 
                    disabled={canViewCompletedStages || (sampleCollectionCompleted && technicalDataSaved) || currentLead?.status === "Generated PDF"}
                    className={errors.sexOfBaby ? "rounded-lg border border-red-500 p-2" : ""}
                  >
                    <div className="flex items-center space-x-2 p-2 rounded-lg border">
                      <RadioGroupItem value="male" id="sex-male" />
                      <Label htmlFor="sex-male" className="cursor-pointer flex-1">Male</Label>
                    </div>
                    <div className="flex items-center space-x-2 p-2 rounded-lg border">
                      <RadioGroupItem value="female" id="sex-female" />
                      <Label htmlFor="female" className="cursor-pointer flex-1">Female</Label>
                    </div>
                  </RadioGroup>
                  {errors.sexOfBaby && (
                    <p className="text-sm text-red-500 mt-1">{errors.sexOfBaby}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label className="font-semibold text-sm sm:text-base">Weight of the baby in Kgs <span className="text-red-500">*</span></Label>
                   <Input
                    type="text" // Use text to allow manual decimal control
                    inputMode="decimal" // Hint for mobile keyboards
                    value={babyWeight}
                    onChange={handleBabyWeightChange} // Use custom handler
                    disabled={canViewCompletedStages || (sampleCollectionCompleted && technicalDataSaved) || currentLead?.status === "Generated PDF"}
                    placeholder="e.g., 3.2 or 4"
                    className={`h-9 ${errors.babyWeight ? "border-red-500" : ""}`}
                  />
                  {errors.babyWeight && (
                    <p className="text-sm text-red-500 mt-1">{errors.babyWeight}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label className="font-semibold text-sm sm:text-base">Hospital Name<span className="text-red-500">*</span></Label>
                  <Input
                    value={deliveryHospitalName}
                    onChange={(e) => {
                      setDeliveryHospitalName(e.target.value);
                      clearError("deliveryHospitalName");
                    }}
                    disabled={canViewCompletedStages || (sampleCollectionCompleted && technicalDataSaved) || currentLead?.status === "Generated PDF"}
                    placeholder="Enter hospital name"
                    className={`h-9 ${errors.deliveryHospitalName ? "border-red-500" : ""}`}
                  />
                  {errors.deliveryHospitalName && (
                    <p className="text-sm text-red-500 mt-1">{errors.deliveryHospitalName}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label className="font-semibold text-sm sm:text-base">Hospital City <span className="text-red-500">*</span></Label>
                  <Input
                    value={hospitalCity}
                    onChange={(e) => {
                      setHospitalCity(e.target.value);
                      clearError("hospitalCity");
                    }}
                    disabled={canViewCompletedStages || (sampleCollectionCompleted && technicalDataSaved) || currentLead?.status === "Generated PDF"}
                    placeholder="Enter hospital city"
                    className={`h-9 ${errors.hospitalCity ? "border-red-500" : ""}`}
                  />
                  {errors.hospitalCity && (
                    <p className="text-sm text-red-500 mt-1">{errors.hospitalCity}</p>
                  )}
                </div>

              </div>

              {!canViewCompletedStages && !((sampleCollectionCompleted && technicalDataSaved) || currentLead?.status === "Generated PDF") && (
                <div className="flex justify-end">
                  <Button
                    onClick={handleProceedToTechnicalTeam}
                    size="sm"
                    className="w-auto"
                  >
                    {sampleCollectionCompleted ? "Update & Proceed" : "Proceed to Technical Team Processing"}
                  </Button>
                </div>
              )}

              {sampleCollectionCompleted && (
                <Card className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 border-green-300 dark:border-green-700">
                  <CardContent className="pt-4">
                    <div className="flex items-center gap-3">
                      <Check className="w-8 h-8 text-green-600 dark:text-green-400" />
                      <div>
                        <p className="font-semibold text-green-800 dark:text-green-400">Sample Collection Complete</p>
                        <p className="text-sm text-green-700 dark:text-green-500">Mail sent to Technical & Sales Head</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </CardContent>
        </Card>
      )}

    </>
  );
};

export default SampleCollectionSection;