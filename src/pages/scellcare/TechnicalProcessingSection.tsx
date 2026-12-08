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

const TechnicalProcessingSection = () => {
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

  if (!showTechnicalProcessingTab) {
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
      {/* Technical Team Processing - Show only for SCELLCARE_TECHNICAL when sample collection is completed */}
      {((isScellcareTechnical && sampleCollectionCompleted) || adminStageVisibility.technical || (canViewCompletedStages && technicalDataSaved)) && (
        <Card ref={technicalProcessingRef}>
          <CardHeader className="p-4 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle className="flex flex-wrap items-center gap-2 text-base sm:text-lg md:text-xl">
                <span className="break-words">Technical Team Processing - Certificate Data</span>
                {reportGenerated && <Check className="w-4 h-4 sm:w-5 sm:h-5 text-green-500 shrink-0" />}
              </CardTitle>
              {reportGenerated && (
                <div className="flex flex-wrap items-center gap-2">
                  {isScellcareTechnical && (
                  <Button 
                    onClick={() => {
                      technicalEditOverrideRef.current = true;
                      setTechnicalDataSaved(false);
                      setReportGenerated(false);
                      setReportLink(null);
                      setErrors({}); // Clear errors when editing
                      setCurrentLead((prev) =>
                        prev
                          ? {
                              ...prev,
                              technical_processing: {
                                ...(prev.technical_processing || {}),
                                report_generated: false,
                                report_link: undefined,
                              },
                              technical_report_link: undefined,
                            }
                          : prev
                      );
                    }}
                    variant="outline"
                    size="sm"
                    className="w-auto text-xs sm:text-sm"
                  >
                    Edit
                  </Button>
                  )}
                  {/* {reportLink && (
                    <Button
                      variant="secondary"
                      size="sm"
                      className="w-auto"
                      onClick={() => window.open(reportLink, "_blank", "noopener,noreferrer")}
                    >
                      View Report
                    </Button>
                  )} */}
                  {isScellcareTechnical && (
                  <Button 
                    onClick={handleGeneratePDF}
                    size="sm"
                    className="w-auto text-xs sm:text-sm"
                    disabled={reportGenerationLoading}
                  >
                    {reportGenerationLoading ? (
                      <span className="flex items-center gap-2">
                        <Loader2 className="h-3 w-3 sm:h-4 sm:w-4 animate-spin" />
                        <span className="hidden xs:inline">Regenerating...</span>
                        <span className="xs:hidden">...</span>
                      </span>
                    ) : (
                      <span>
                        <span className="hidden xs:inline">Regenerate Report</span>
                        <span className="xs:hidden">Regenerate</span>
                      </span>
                    )}
                  </Button>
                  )}
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-6">

              {/* Sample Reception at Lab */}
              <div className="space-y-3 sm:space-y-4">
                <h3 className="text-base sm:text-lg font-semibold border-b pb-2 text-primary">Sample received at lab</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div className="space-y-2">
                    <Label className="font-semibold text-sm sm:text-base">Date & Time <span className="text-red-500">*</span></Label>
                    <Input
                      type="datetime-local"
                      value={sampleReceivedDateTime}
                      onChange={(e) => {
                        setSampleReceivedDateTime(e.target.value);
                        clearError("sampleReceivedDateTime");
                      }}
                      disabled={canViewCompletedStages || isTechnicalViewMode}
                      className={`h-9 ${errors.sampleReceivedDateTime ? "border-red-500" : ""}`}
                    />
                    {errors.sampleReceivedDateTime && (
                      <p className="text-sm text-red-500 mt-1">{errors.sampleReceivedDateTime}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="font-semibold text-sm sm:text-base">Received by <span className="text-red-500">*</span></Label>
                    <Input
                      value={receivedBy}
                      onChange={(e) => {
                        setReceivedBy(e.target.value);
                        clearError("receivedBy");
                      }}
                      disabled={canViewCompletedStages || isTechnicalViewMode}
                      placeholder="Enter receiver name"
                      className={`h-9 ${errors.receivedBy ? "border-red-500" : ""}`}
                    />
                    {errors.receivedBy && (
                      <p className="text-sm text-red-500 mt-1">{errors.receivedBy}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="font-semibold text-sm sm:text-base">Source received by <span className="text-red-500">*</span></Label>
                    <Input
                      value={sourceReceivedBy}
                      onChange={(e) => {
                        setSourceReceivedBy(e.target.value);
                        clearError("sourceReceivedBy");
                      }}
                      disabled={canViewCompletedStages || isTechnicalViewMode}
                      placeholder="Enter source name"
                      className={`h-9 ${errors.sourceReceivedBy ? "border-red-500" : ""}`}
                    />
                    {errors.sourceReceivedBy && (
                      <p className="text-sm text-red-500 mt-1">{errors.sourceReceivedBy}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="font-semibold text-sm sm:text-base">Sample Temperature <span className="text-red-500">*</span></Label>
                    <Input
                      value={kitboxTemperature}
                      onChange={(e) => {
                        setKitboxTemperature(e.target.value);
                        clearError("kitboxTemperature");
                      }}
                      disabled={canViewCompletedStages || isTechnicalViewMode}
                      placeholder="e.g., 2-8°C"
                      className={`h-9 ${errors.kitboxTemperature ? "border-red-500" : ""}`}
                    />
                    {errors.kitboxTemperature && (
                      <p className="text-sm text-red-500 mt-1">{errors.kitboxTemperature}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label className="font-semibold text-sm sm:text-base">Kitbox Number <span className="text-red-500">*</span></Label>
                    <Input
                      value={kitboxNumber}
                      onChange={(e) => {
                        const alphanumericOnly = e.target.value.replace(/[^a-zA-Z0-9]/g, "").slice(0, 12);
                        setKitboxNumber(alphanumericOnly);
                        clearError("kitboxNumber");
                      }}
                      disabled={canViewCompletedStages || isTechnicalViewMode}
                      placeholder="Enter 12-digit alphanumeric kitbox number"
                      maxLength={12}
                      className={`h-9 ${errors.kitboxNumber ? "border-red-500" : ""}`}
                    />
                    {errors.kitboxNumber && (
                      <p className="text-sm text-red-500 mt-1">{errors.kitboxNumber}</p>
                    )}
                  </div>
                </div>

                <div className={`space-y-3 sm:space-y-4 ${(errors.contents || errors.receivedVolume) ? "rounded-lg border border-red-500 p-3" : ""}`}>
                  <h4 className="text-sm sm:text-md font-semibold">Contents <span className="text-red-500">*</span></h4>
                  <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="bloodBag"
                        checked={bloodBag}
                        onChange={(e) => {
                          setBloodBag(e.target.checked);
                          clearError("contents");
                        }}
                        disabled={canViewCompletedStages || isTechnicalViewMode}
                        className="h-4 w-4"
                      />
                      <Label htmlFor="bloodBag" className="cursor-pointer">Blood sample</Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="gelPacks"
                        checked={gelPacks}
                        onChange={(e) => {
                          setGelPacks(e.target.checked);
                          clearError("contents");
                        }}
                        disabled={canViewCompletedStages || isTechnicalViewMode}
                        className="h-4 w-4"
                      />
                      <Label htmlFor="gelPacks" className="cursor-pointer">Gel Packs</Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="cordTissue"
                        checked={cordTissue}
                        onChange={(e) => {
                          setCordTissue(e.target.checked);
                          clearError("contents");
                        }}
                        disabled={canViewCompletedStages || isTechnicalViewMode}
                        className="h-4 w-4"
                      />
                      <Label htmlFor="cordTissue" className="cursor-pointer">Cord Tissue</Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="maternalBlood"
                        checked={maternalBlood}
                        onChange={(e) => {
                          setMaternalBlood(e.target.checked);
                          clearError("contents");
                        }}
                        disabled={canViewCompletedStages || isTechnicalViewMode}
                        className="h-4 w-4"
                      />
                      <Label htmlFor="maternalBlood" className="cursor-pointer">Maternal Blood</Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="checklistDulyFilled"
                        checked={checklistDulyFilled}
                        onChange={(e) => {
                          setChecklistDulyFilled(e.target.checked);
                          clearError("contents");
                        }}
                        disabled={canViewCompletedStages || isTechnicalViewMode}
                        className="h-4 w-4"
                      />
                      <Label htmlFor="checklistDulyFilled" className="cursor-pointer">Checklist duly filled</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="edta"
                        checked={edta}
                        onChange={(e) => {
                          setEdta(e.target.checked);
                          clearError("contents");
                        }}
                        disabled={canViewCompletedStages || isTechnicalViewMode}
                        className="h-4 w-4"
                      />
                      <Label htmlFor="edta" className="cursor-pointer">EDTA</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="serumVial"
                        checked={serumVial}
                        onChange={(e) => {
                          setSerumVial(e.target.checked);
                          clearError("contents");
                        }}
                        disabled={canViewCompletedStages || isTechnicalViewMode}
                        className="h-4 w-4"
                      />
                      <Label htmlFor="serumVial" className="cursor-pointer">Serum Vial</Label>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="font-semibold text-sm sm:text-base">Received volume <span className="text-red-500">*</span></Label>
                    <Input
                      value={receivedVolume}
                      onChange={(e) => {
                        setReceivedVolume(e.target.value);
                        clearError("receivedVolume");
                        if (bloodBag || gelPacks || cordTissue || maternalBlood || checklistDulyFilled || edta || serumVial) clearError("contents");
                      }}
                      disabled={canViewCompletedStages || isTechnicalViewMode}
                      placeholder="Enter received volume"
                      className={`h-9 max-w-xs ${errors.receivedVolume ? "border-red-500" : ""}`}
                    />
                    {errors.receivedVolume && (
                      <p className="text-sm text-red-500 mt-1">{errors.receivedVolume}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="font-semibold text-sm sm:text-base">Sample - Accepted or Rejected <span className="text-red-500">*</span></Label>
                    <RadioGroup 
                      value={sampleStatus} 
                      onValueChange={(value: 'accepted' | 'rejected') => {
                        setSampleStatus(value);
                        clearError("sampleStatus");
                      }} 
                      disabled={canViewCompletedStages || isTechnicalViewMode}
                      className={`flex gap-4 ${errors.sampleStatus ? "border border-red-500 rounded-lg p-2" : ""}`}
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="accepted" id="sample-accepted" />
                        <Label htmlFor="sample-accepted" className="cursor-pointer">Accepted</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="rejected" id="sample-rejected" />
                        <Label htmlFor="sample-rejected" className="cursor-pointer">Rejected</Label>
                      </div>
                    </RadioGroup>
                    {errors.sampleStatus && (
                      <p className="text-sm text-red-500 mt-1">{errors.sampleStatus}</p>
                    )}
                  </div>
                  {errors.contents && (
                    <p className="text-sm text-red-500 mt-1">{errors.contents}</p>
                  )}
                </div>
              </div>
              
              {/* Basic Certificate Information */}
              <div className="space-y-3 sm:space-y-4">
                <h3 className="text-base sm:text-lg font-semibold border-b pb-2 text-primary">Certificate Information</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div className="space-y-2">
                    <Label className="font-semibold text-sm sm:text-base">Mother Name <span className="text-red-500">*</span></Label>
                    <Input
                      value={motherName}
                      onChange={(e) => {
                        setMotherName(e.target.value);
                        clearError("motherName");
                      }}
                      disabled={canViewCompletedStages || isTechnicalViewMode}
                      placeholder="Enter mother's name"
                      className={`h-9 ${errors.motherName ? "border-red-500" : ""}`}
                    />
                    {errors.motherName && (
                      <p className="text-sm text-red-500 mt-1">{errors.motherName}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="font-semibold text-sm sm:text-base">Father Name <span className="text-red-500">*</span></Label>
                    <Input
                      value={fatherName}
                      onChange={(e) => {
                        setFatherName(e.target.value);
                        clearError("fatherName");
                      }}
                      disabled={canViewCompletedStages || isTechnicalViewMode}
                      placeholder="Enter father's name"
                      className={`h-9 ${errors.fatherName ? "border-red-500" : ""}`}
                    />
                    {errors.fatherName && (
                      <p className="text-sm text-red-500 mt-1">{errors.fatherName}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="font-semibold text-sm sm:text-base">Sample Received Date <span className="text-red-500">*</span></Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className={`w-full justify-start h-9 ${errors.sampleProcessedDate ? "border-red-500" : ""}`} 
                          disabled={canViewCompletedStages || isTechnicalViewMode}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {sampleReceivedDate ? format(sampleReceivedDate, "PPP") : "Pick a date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar 
                          mode="single" 
                          selected={sampleReceivedDate} 
                          onSelect={(date) => {
                            setSampleReceivedDate(date);
                            clearError("sampleReceivedDate");
                          }} 
                          disabled={(date) => date > new Date()}
                          initialFocus 
                          className="pointer-events-auto" 
                        />
                      </PopoverContent>
                    </Popover>
                    {errors.sampleReceivedDate && (
                      <p className="text-sm text-red-500 mt-1">{errors.sampleReceivedDate}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="font-semibold text-sm sm:text-base">Sample Processed Date <span className="text-red-500">*</span></Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className={`w-full justify-start h-9 ${errors.sampleProcessedDate ? "border-red-500" : ""}`} 
                          disabled={canViewCompletedStages || isTechnicalViewMode}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {sampleProcessedDate ? format(sampleProcessedDate, "PPP") : "Pick a date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar 
                          mode="single" 
                          selected={sampleProcessedDate} 
                          onSelect={(date) => {
                            setSampleProcessedDate(date);
                            clearError("sampleProcessedDate");
                          }} 
                          disabled={(date) => date > new Date()}
                          initialFocus 
                          className="pointer-events-auto" 
                        />
                      </PopoverContent>
                    </Popover>
                    {errors.sampleProcessedDate && (
                      <p className="text-sm text-red-500 mt-1">{errors.sampleProcessedDate}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="font-semibold text-sm sm:text-base">CD34+ Cell Count/uL <span className="text-red-500">*</span></Label>
                    <Input
                      type="number"
                      value={cd34CellCount}
                      onChange={(e) => {
                        setCd34CellCount(e.target.value);
                        clearError("cd34CellCount");
                      }}
                      disabled={canViewCompletedStages || isTechnicalViewMode}
                      placeholder="e.g., 33"
                      className={`h-9 ${errors.cd34CellCount ? "border-red-500" : ""}`}
                    />
                    {errors.cd34CellCount && (
                      <p className="text-sm text-red-500 mt-1">{errors.cd34CellCount}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="font-semibold text-sm sm:text-base">Viability of CD34+ Cells (%) <span className="text-red-500">*</span></Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={cd34Viability}
                      onChange={(e) => {
                        setCd34Viability(e.target.value);
                        clearError("cd34Viability");
                      }}
                      disabled={canViewCompletedStages || isTechnicalViewMode}
                      placeholder="e.g., 89.42%"
                      className={`h-9 ${errors.cd34Viability ? "border-red-500" : ""}`}
                    />
                    {errors.cd34Viability && (
                      <p className="text-sm text-red-500 mt-1">{errors.cd34Viability}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="font-semibold text-sm sm:text-base">Cryopreservation Date <span className="text-red-500">*</span></Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className={`w-full justify-start h-9 ${errors.cryopreservationDate ? "border-red-500" : ""}`} 
                          disabled={canViewCompletedStages || isTechnicalViewMode}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {cryopreservationDate ? format(cryopreservationDate, "PPP") : "Pick a date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar 
                          mode="single" 
                          selected={cryopreservationDate} 
                          onSelect={(date) => {
                            setCryopreservationDate(date);
                            clearError("cryopreservationDate");
                            // Clear remarks error when date changes
                            if (errors.cryopreservationRemarks) {
                              clearError("cryopreservationRemarks");
                            }
                          }} 
                          disabled={(date) => date > new Date()}
                          initialFocus 
                          className="pointer-events-auto" 
                        />
                      </PopoverContent>
                    </Popover>
                    {errors.cryopreservationDate && (
                      <p className="text-sm text-red-500 mt-1">{errors.cryopreservationDate}</p>
                    )}
                  </div>

                  {/* Cryopreservation Remarks - Show if more than 72 hours from sample_collected_date_time */}
                  {(() => {
                    const hasRemarks = (currentLead as any)?.technical_processing?.cryopreservation_remarks;
                    
                    // If in view mode and remarks exist, show them (regardless of other conditions)
                    if (isTechnicalViewMode && hasRemarks) {
                      return (
                        <div className="space-y-2 p-4 bg-muted/30 rounded-lg border">
                          <Label className="font-semibold text-sm sm:text-base">
                            Cryopreservation Remarks
                          </Label>
                          <div className="bg-background rounded-md p-3 border">
                            <p className="text-sm text-foreground whitespace-pre-wrap">
                              {(currentLead as any).technical_processing.cryopreservation_remarks}
                            </p>
                          </div>
                        </div>
                      );
                    }
                    
                    // For editing mode: if remarks exist, always show the field for editing
                    if (hasRemarks && !isTechnicalViewMode) {
                      return (
                        <div className="space-y-2 p-4 bg-muted/30 border rounded-lg">
                          <Label className="font-semibold text-sm sm:text-base">
                            Remarks for Delay (More than 72 hours)
                          </Label>
                          <Textarea
                            value={cryopreservationRemarks}
                            onChange={(e) => {
                              setCryopreservationRemarks(e.target.value);
                              clearError("cryopreservationRemarks");
                            }}
                            disabled={canViewCompletedStages || isTechnicalViewMode}
                            placeholder="Please explain why the cryopreservation is more than 72 hours from sample collection date..."
                            rows={4}
                            maxLength={500}
                            className={errors.cryopreservationRemarks ? "border-red-500" : ""}
                          />
                          {errors.cryopreservationRemarks && (
                            <p className="text-sm text-red-500 mt-1">{errors.cryopreservationRemarks}</p>
                          )}
                          <p className="text-xs text-muted-foreground">{cryopreservationRemarks.length}/500 characters</p>
                        </div>
                      );
                    }
                    
                    // For editing mode, check 72-hour condition only if status is "Technical Processing" and sample_collected_date_time exists
                    if (currentLead?.status !== "Technical Processing" || !(currentLead as any)?.sample_collected_date_time) {
                      return null;
                    }

                    const sampleCollectedDateTime = new Date((currentLead as any).sample_collected_date_time);
                    const currentTime = new Date();
                    const selectedCryoDate = cryopreservationDate;
                    
                    // Calculate 72 hours in milliseconds
                    const seventyTwoHours = 72 * 60 * 60 * 1000;
                    
                    // Check if current time is more than 72 hours from sample_collected_date_time
                    const timeDiffFromCollection = currentTime.getTime() - sampleCollectedDateTime.getTime();
                    const isCurrentTimeMoreThan72Hrs = timeDiffFromCollection > seventyTwoHours;
                    
                    // Check if selected cryopreservation date is more than 72 hours from sample_collected_date_time
                    let isSelectedDateMoreThan72Hrs = false;
                    if (selectedCryoDate) {
                      const selectedDateStart = new Date(selectedCryoDate);
                      selectedDateStart.setHours(0, 0, 0, 0);
                      const collectionDateStart = new Date(sampleCollectedDateTime);
                      collectionDateStart.setHours(0, 0, 0, 0);
                      const dateDiff = selectedDateStart.getTime() - collectionDateStart.getTime();
                      isSelectedDateMoreThan72Hrs = dateDiff > seventyTwoHours;
                    }
                    
                    const showRemarks = isCurrentTimeMoreThan72Hrs || isSelectedDateMoreThan72Hrs;
                    
                    // If 72-hour condition is not met, don't show the field
                    if (!showRemarks) return null;
                    
                    // Determine if remarks are required (only when 72-hour condition is met)
                    const isRemarksRequired = showRemarks;
                    
                    return (
                      <div className={`space-y-2 p-4 ${showRemarks ? 'bg-yellow-50/50 dark:bg-yellow-950/10 border border-yellow-200 dark:border-yellow-800' : 'bg-muted/30 border'} rounded-lg`}>
                        <Label className="font-semibold text-sm sm:text-base">
                          Remarks for Delay (More than 72 hours) {isRemarksRequired && <span className="text-red-500">*</span>}
                        </Label>
                        {showRemarks && (
                          <p className="text-xs text-muted-foreground mb-2">
                            {isCurrentTimeMoreThan72Hrs && isSelectedDateMoreThan72Hrs
                              ? "Current time and selected date are more than 72 hours from sample collection date. Please provide remarks."
                              : isCurrentTimeMoreThan72Hrs
                              ? "Current time is more than 72 hours from sample collection date. Please provide remarks."
                              : "Selected cryopreservation date is more than 72 hours from sample collection date. Please provide remarks."}
                          </p>
                        )}
                        <Textarea
                          value={cryopreservationRemarks}
                          onChange={(e) => {
                            setCryopreservationRemarks(e.target.value);
                            clearError("cryopreservationRemarks");
                          }}
                          disabled={canViewCompletedStages || isTechnicalViewMode}
                          placeholder="Please explain why the cryopreservation is more than 72 hours from sample collection date..."
                          rows={4}
                          maxLength={500}
                          className={errors.cryopreservationRemarks ? "border-red-500" : ""}
                        />
                        {errors.cryopreservationRemarks && (
                          <p className="text-sm text-red-500 mt-1">{errors.cryopreservationRemarks}</p>
                        )}
                        <p className="text-xs text-muted-foreground">{cryopreservationRemarks.length}/500 characters</p>
                      </div>
                    );
                  })()}

                  <div className="space-y-2">
                    <Label className="font-semibold text-sm sm:text-base">Cryopreservation Expiry <span className="text-red-500">*</span></Label>
                    <Input
                      value={cryopreservationExpiry}
                      onChange={(e) => {
                        setCryopreservationExpiry(e.target.value);
                        clearError("cryopreservationExpiry");
                      }}
                      disabled={true}
                      placeholder="e.g., Life Time Of The Baby"
                      className={`h-9 ${errors.cryopreservationExpiry ? "border-red-500" : ""}`}
                    />
                    {errors.cryopreservationExpiry && (
                      <p className="text-sm text-red-500 mt-1">{errors.cryopreservationExpiry}</p>
                    )}
                  </div>
                </div>
              </div>

              

              {/* Maternal & Cord Blood Screening */}
              <div className="space-y-3 sm:space-y-4">
                <h3 className="text-base sm:text-lg font-semibold border-b pb-2 text-primary">Maternal & Cord Blood Screening</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
                  <div className="space-y-2">
                    <Label className="font-semibold text-sm sm:text-base">HIV I & II <span className="text-red-500">*</span></Label>
                    <Select
                      value={hivTest} 
                      onValueChange={(value) => {
                        setHivTest(value);
                        clearError("hivTest");
                      }} 
                      disabled={canViewCompletedStages || isTechnicalViewMode}
                    >
                      <SelectTrigger
                        className={`h-9 ${errors.hivTest ? "border-red-500" : ""} ${
                          hivTest === "reactive"
                            ? "text-red-600 font-bold"
                            : hivTest === "non-reactive"
                              ? "text-emerald-600 font-bold"
                              : ""
                        }`}
                      >
                        <SelectValue placeholder="Select result" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="reactive">Reactive</SelectItem>
                        <SelectItem value="non-reactive">Non-Reactive</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.hivTest && (
                      <p className="text-sm text-red-500 mt-1">{errors.hivTest}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="font-semibold text-sm sm:text-base">HBsAg <span className="text-red-500">*</span></Label>
                    <Select
                      value={hbsagTest} 
                      onValueChange={(value) => {
                        setHbsagTest(value);
                        clearError("hbsagTest");
                      }} 
                      disabled={canViewCompletedStages || isTechnicalViewMode}
                    >
                      <SelectTrigger
                        className={`h-9 ${errors.hbsagTest ? "border-red-500" : ""} ${
                          hbsagTest === "positive" ? "text-red-600 font-bold" : hbsagTest === "negative" ? "text-emerald-600 font-bold" : ""
                        }`}
                      >
                        <SelectValue placeholder="Select result" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="positive">Positive</SelectItem>
                        <SelectItem value="negative">Negative</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.hbsagTest && (
                      <p className="text-sm text-red-500 mt-1">{errors.hbsagTest}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="font-semibold text-sm sm:text-base">HCV <span className="text-red-500">*</span></Label>
                    <Select
                      value={hcvTest} 
                      onValueChange={(value) => {
                        setHcvTest(value);
                        clearError("hcvTest");
                      }} 
                      disabled={canViewCompletedStages || isTechnicalViewMode}
                    >
                      <SelectTrigger
                        className={`h-9 ${errors.hcvTest ? "border-red-500" : ""} ${
                          hcvTest === "positive" ? "text-red-600 font-bold" : hcvTest === "negative" ? "text-emerald-600 font-bold" : ""
                        }`}
                      >
                        <SelectValue placeholder="Select result" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="positive">Positive</SelectItem>
                        <SelectItem value="negative">Negative</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.hcvTest && (
                      <p className="text-sm text-red-500 mt-1">{errors.hcvTest}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="font-semibold text-sm sm:text-base">VDRL <span className="text-red-500">*</span></Label>
                    <Select
                      value={vdrlTest} 
                      onValueChange={(value) => {
                        setVdrlTest(value);
                        clearError("vdrlTest");
                      }} 
                      disabled={canViewCompletedStages || isTechnicalViewMode}
                    >
                      <SelectTrigger className={`h-9 ${errors.vdrlTest ? "border-red-500" : ""} ${
                          vdrlTest === "reactive" ? "text-red-600 font-bold" : vdrlTest === "non-reactive" ? "text-emerald-600 font-bold" : ""
                        }`}>
                        <SelectValue placeholder="Select result" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="reactive">Reactive</SelectItem>
                        <SelectItem value="non-reactive">Non-Reactive</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.vdrlTest && (
                      <p className="text-sm text-red-500 mt-1">{errors.vdrlTest}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="font-semibold text-sm sm:text-base">CMV IgM <span className="text-red-500">*</span></Label>
                    <Select
                      value={cmvIgMTest} 
                      onValueChange={(value) => {
                        setCmvIgMTest(value);
                        clearError("cmvIgMTest");
                      }} 
                      disabled={canViewCompletedStages || isTechnicalViewMode}
                    >
                      <SelectTrigger
                        className={`h-9 ${errors.cmvIgMTest ? "border-red-500" : ""} ${
                          cmvIgMTest === "positive" ? "text-red-600 font-bold" : cmvIgMTest === "negative" ? "text-emerald-600 font-bold" : ""
                        }`}
                      >
                        <SelectValue placeholder="Select result" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="positive">Positive</SelectItem>
                        <SelectItem value="negative">Negative</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.cmvIgMTest && (
                      <p className="text-sm text-red-500 mt-1">{errors.cmvIgMTest}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="font-semibold text-sm sm:text-base">HTLV <span className="text-red-500">*</span></Label>
                    <Select
                      value={htlvTest} 
                      onValueChange={(value) => {
                        setHtlvTest(value);
                        clearError("htlvTest");
                      }} 
                      disabled={canViewCompletedStages || isTechnicalViewMode}
                    >
                      <SelectTrigger
                        className={`h-9 ${errors.htlvTest ? "border-red-500" : ""} ${
                          htlvTest === "positive" ? "text-red-600 font-bold" : htlvTest === "negative" ? "text-emerald-600 font-bold" : ""
                        }`}
                      >
                        <SelectValue placeholder="Select result" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="positive">Positive</SelectItem>
                        <SelectItem value="negative">Negative</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.htlvTest && (
                      <p className="text-sm text-red-500 mt-1">{errors.htlvTest}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="font-semibold text-sm sm:text-base">Malaria Antigen <span className="text-red-500">*</span></Label>
                    <Select
                      value={malariaTest} 
                      onValueChange={(value) => {
                        setMalariaTest(value);
                        clearError("malariaTest");
                      }} 
                      disabled={canViewCompletedStages || isTechnicalViewMode}
                    >
                      <SelectTrigger
                        className={`h-9 ${errors.malariaTest ? "border-red-500" : ""} ${
                          malariaTest === "positive" ? "text-red-600 font-bold" : malariaTest === "negative" ? "text-emerald-600 font-bold" : ""
                        }`}
                      >
                        <SelectValue placeholder="Select result" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="positive">Positive</SelectItem>
                        <SelectItem value="negative">Negative</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.malariaTest && (
                      <p className="text-sm text-red-500 mt-1">{errors.malariaTest}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="font-semibold text-sm sm:text-base">Pre Sterility Test <span className="text-red-500">*</span></Label>
                    <Select
                      value={preSterilityTest} 
                      onValueChange={(value) => {
                        setPreSterilityTest(value);
                        clearError("preSterilityTest");
                      }} 
                      disabled={canViewCompletedStages || isTechnicalViewMode}
                    >
                      <SelectTrigger
                        className={`h-9 ${errors.preSterilityTest ? "border-red-500" : ""} ${
                          preSterilityTest === "sterile" ? "text-emerald-600 font-bold" : preSterilityTest === "non-sterile" ? "text-red-600 font-bold" : ""
                        }`}
                      >
                        <SelectValue placeholder="Select result" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="sterile">Sterile</SelectItem>
                        <SelectItem value="non-sterile">Non-Sterile</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.preSterilityTest && (
                      <p className="text-sm text-red-500 mt-1">{errors.preSterilityTest}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="font-semibold text-sm sm:text-base">Post Sterility Test <span className="text-red-500">*</span></Label>
                    <Select
                      value={postSterilityTest} 
                      onValueChange={(value) => {
                        setPostSterilityTest(value);
                        clearError("postSterilityTest");
                      }} 
                      disabled={canViewCompletedStages || isTechnicalViewMode}
                    >
                      <SelectTrigger
                        className={`h-9 ${errors.postSterilityTest ? "border-red-500" : ""} ${
                          postSterilityTest === "sterile" ? "text-emerald-600 font-bold" : postSterilityTest === "non-sterile" ? "text-red-600 font-bold" : ""
                        }`}
                      >
                        <SelectValue placeholder="Select result" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="sterile">Sterile</SelectItem>
                        <SelectItem value="non-sterile">Non-Sterile</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.postSterilityTest && (
                      <p className="text-sm text-red-500 mt-1">{errors.postSterilityTest}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="font-semibold text-sm sm:text-base">Total Cell Count /uL <span className="text-red-500">*</span></Label>
                    <Input
                      type="number"
                      value={totalCellCount}
                      onChange={(e) => {
                        setTotalCellCount(e.target.value);
                        clearError("totalCellCount");
                      }}
                      disabled={canViewCompletedStages || isTechnicalViewMode}
                      placeholder="e.g., 22,500"
                      className={`h-9 ${errors.totalCellCount ? "border-red-500" : ""}`}
                    />
                    {errors.totalCellCount && (
                      <p className="text-sm text-red-500 mt-1">{errors.totalCellCount}</p>
                    )}
                  </div>
                </div>

                {/* Interpretation Remarks */}
                <div className="space-y-2 mt-4">
                  <Label className="font-semibold text-sm sm:text-base">Remarks (Interpretation)</Label>
                  <Textarea
                    value={interpretationRemarks}
                    onChange={(e) => {
                      setInterpretationRemarks(e.target.value);
                      clearError("interpretationRemarks");
                    }}
                    disabled={canViewCompletedStages || isTechnicalViewMode}
                    placeholder="Enter interpretation remarks..."
                    rows={4}
                    maxLength={1000}
                    className={errors.interpretationRemarks ? "border-red-500" : ""}
                  />
                  {errors.interpretationRemarks && (
                    <p className="text-sm text-red-500 mt-1">{errors.interpretationRemarks}</p>
                  )}
                  <p className="text-xs text-muted-foreground">{interpretationRemarks.length}/1000 characters</p>
                </div>
              </div>

              {/* Sample Accountability & Storage Details */}
              <div className="space-y-3 sm:space-y-4">
                <h3 className="text-base sm:text-lg font-semibold border-b pb-2 text-primary">Sample Accountability & Storage Details</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div className="space-y-2">
                    <Label className="font-semibold text-sm sm:text-base">Collected Cord Blood Volume <span className="text-red-500">*</span></Label>
                    <Input
                      value={collectedVolume}
                      onChange={(e) => {
                        setCollectedVolume(e.target.value);
                        clearError("collectedVolume");
                      }}
                      disabled={canViewCompletedStages || isTechnicalViewMode}
                      placeholder="e.g., 30ML"
                      className={`h-9 ${errors.collectedVolume ? "border-red-500" : ""}`}
                    />
                    {errors.collectedVolume && (
                      <p className="text-sm text-red-500 mt-1">{errors.collectedVolume}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="font-semibold text-sm sm:text-base">Final Storage Product Volume <span className="text-red-500">*</span></Label>
                    <Input
                      value={finalStorageVolume}
                      onChange={(e) => {
                        setFinalStorageVolume(e.target.value);
                        clearError("finalStorageVolume");
                      }}
                      disabled={canViewCompletedStages || isTechnicalViewMode}
                      placeholder="e.g., 30 ML"
                      className={`h-9 ${errors.finalStorageVolume ? "border-red-500" : ""}`}
                    />
                    {errors.finalStorageVolume && (
                      <p className="text-sm text-red-500 mt-1">{errors.finalStorageVolume}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="font-semibold text-sm sm:text-base">Product Storage Plan <span className="text-red-500">*</span></Label>
                    <Input
                      value={(() => {
                        const pkg = String(packageType || (currentLead as any)?.payment_package || "").toLowerCase();
                        if (pkg === "emerald") return "💎 Emerald";
                        if (pkg === "sapphire") return "💠 Sapphire";
                        if (pkg === "diamond") return "💎 Diamond";
                        return storagePlan;
                      })()}
                      disabled={true}
                      placeholder="e.g., 💎 Emerald"
                      className={`h-9 ${errors.storagePlan ? "border-red-500" : ""}`}
                    />
                    {errors.storagePlan && (
                      <p className="text-sm text-red-500 mt-1">{errors.storagePlan}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="font-semibold text-sm sm:text-base">Cryopreservation Tank No. <span className="text-red-500">*</span></Label>
                    <Input
                      value={storageTankNo}
                      onChange={(e) => {
                        setStorageTankNo(e.target.value);
                        clearError("storageTankNo");
                      }}
                      disabled={canViewCompletedStages || isTechnicalViewMode}
                      placeholder="e.g., 2"
                      className={`h-9 ${errors.storageTankNo ? "border-red-500" : ""}`}
                    />
                    {errors.storageTankNo && (
                      <p className="text-sm text-red-500 mt-1">{errors.storageTankNo}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="font-semibold text-sm sm:text-base">Cryopreservation Quadrant No. <span className="text-red-500">*</span></Label>
                    <Input
                      value={storageQuadrantNo}
                      onChange={(e) => {
                        setStorageQuadrantNo(e.target.value);
                        clearError("storageQuadrantNo");
                      }}
                      disabled={canViewCompletedStages || isTechnicalViewMode}
                      placeholder="e.g., A"
                      className={`h-9 ${errors.storageQuadrantNo ? "border-red-500" : ""}`}
                    />
                    {errors.storageQuadrantNo && (
                      <p className="text-sm text-red-500 mt-1">{errors.storageQuadrantNo}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="font-semibold text-sm sm:text-base">Cryopreservation Frame No. <span className="text-red-500">*</span></Label>
                    <Input
                      value={storageFrameNo}
                      onChange={(e) => {
                        setStorageFrameNo(e.target.value);
                        clearError("storageFrameNo");
                      }}
                      disabled={canViewCompletedStages || isTechnicalViewMode}
                      placeholder="e.g., 3"
                      className={`h-9 ${errors.storageFrameNo ? "border-red-500" : ""}`}
                    />
                    {errors.storageFrameNo && (
                      <p className="text-sm text-red-500 mt-1">{errors.storageFrameNo}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="font-semibold text-sm sm:text-base">Cryopreservation Slot No. <span className="text-red-500">*</span></Label>
                    <Input
                      value={storageSlotNo}
                      onChange={(e) => {
                        setStorageSlotNo(e.target.value);
                        clearError("storageSlotNo");
                      }}
                      disabled={canViewCompletedStages || isTechnicalViewMode}
                      placeholder="e.g., 1"
                      className={`h-9 ${errors.storageSlotNo ? "border-red-500" : ""}`}
                    />
                    {errors.storageSlotNo && (
                      <p className="text-sm text-red-500 mt-1">{errors.storageSlotNo}</p>
                    )}
                  </div>
                </div>
              </div>

              {!technicalDataSaved ? (
                <div className="flex justify-end">
                  <Button 
                    onClick={handleSaveTechnicalData}
                    size="sm"
                    className="w-auto"
                  >
                    Save
                  </Button>
                </div>
              ) : !reportGenerated ? (
                isScellcareTechnical ? (
                  <div className="flex justify-end gap-2">
                    <Button 
                      onClick={() => {
                        technicalEditOverrideRef.current = true;
                        setTechnicalDataSaved(false);
                        setErrors({}); // Clear errors when editing
                      }}
                      variant="outline"
                      size="sm"
                      className="w-auto"
                    >
                      Edit
                    </Button>
                    <Button 
                      onClick={handleGeneratePDF}
                      size="sm"
                      className="w-auto"
                      disabled={reportGenerationLoading}
                    >
                      {reportGenerationLoading ? (
                        <span className="flex items-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Generating...
                        </span>
                      ) : (
                        "Generate PDF"
                      )}
                    </Button>
                  </div>
                ) : null
              ) : (
                <div className="space-y-4">
                  <Card className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 border-green-300 dark:border-green-700">
                    <CardContent className="pt-4">
                      <div className="flex items-center gap-3">
                        <Check className="w-8 h-8 text-green-600 dark:text-green-400" />
                        <div>
                          <p className="font-semibold text-green-800 dark:text-green-400">Report Generated Successfully</p>
                          <p className="text-sm text-green-700 dark:text-green-500">Report has been sent to sales and client</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

    </>
  );
};

export default TechnicalProcessingSection;