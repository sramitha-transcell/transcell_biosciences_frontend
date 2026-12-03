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

const DocumentsSection = () => {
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

  if (!showDocumentsTab) {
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
      {/* Document Collection - Show if payment completed - ALWAYS EDITABLE */}
      {/* For roles other than SCELLCARE_LEAD: if completed, only ADMIN can view */}
      {(((isScellcareLead && paymentCompleted)) || adminStageVisibility.documents || (canViewCompletedStages && documentsCompleted)) && (
        <Card ref={documentsRef}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Document Collection
              {documentsCompleted && (
                <>
                  <Check className="w-5 h-5 text-green-500" />
                  <span className="text-xs font-normal text-blue-600 dark:text-blue-400 ml-auto">(Completed - View Only)</span>
                </>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3 sm:space-y-4">
              <h3 className="text-base sm:text-lg font-semibold border-b pb-2 text-primary">Required Documents</h3>
              
              {/* Document Upload List */}
              <div className="space-y-4">
                {/* Aadhaar Cards - Side by Side */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  {[
                    { key: 'aadhaarFather', label: 'Aadhaar Card (Father)' },
                    { key: 'aadhaarMother', label: 'Aadhaar Card (Mother)' },
                  ].map((doc) => {
                    const docData = documents[doc.key as keyof typeof documents];
                    const hasError = errors[doc.key] && !docData.uploaded; // Show error only if not uploaded
                    
                    return (
                      <div key={doc.key} className={`flex flex-col gap-3 p-4 rounded-lg border-2 transition-all ${
                        docData.uploaded 
                          ? 'bg-green-50 dark:bg-green-950/20 border-green-300 dark:border-green-700' 
                          : hasError ? 'border-red-500' : 'bg-muted/30 border-dashed'
                      }`}>
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-sm">{doc.label} <span className="text-red-500">*</span></span> 
                            {docData.uploaded ? (
                              <FileCheck className="w-4 h-4 text-green-600 dark:text-green-400" />
                            ) : (
                              <span className="text-xs px-2 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400 rounded">Pending</span>
                            )}
                          </div>
                          {docData.uploaded && (
                            <div className="mt-1 space-y-1">
                              <p className="text-xs text-muted-foreground font-mono">{docData.file?.name || "Uploaded"}</p>
                            </div>
                          )}
                           {hasError && <p className="text-sm text-red-500 mt-1">{errors[doc.key]}</p>}
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              if (!canEditDocuments) return;
                              const input = document.createElement('input');
                              input.type = 'file';
                              input.accept = 'image/*,.pdf';
                              input.onchange = (e) => {
                                const file = (e.target as HTMLInputElement).files?.[0];
                                if (file) handleFileUpload(doc.key as keyof typeof documents, file);
                              };
                              input.click();
                            }}
                            className="gap-2 flex-1"
                            disabled={!canEditDocuments}
                          >
                            <Upload className="w-4 h-4" />
                            {docData.uploaded ? 'Re-upload' : 'Upload'}
                          </Button>
                          {docData.uploaded && docData.fileLink && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setImagePreviewUrl(docData.fileLink);
                                setShowImagePreview(true);
                              }}
                              title="View document"
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                          )}
                          {docData.uploaded && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                if (!canEditDocuments) return;
                                handleRemoveFile(doc.key as keyof typeof documents);
                              }}
                              title="Remove document"
                              disabled={!canEditDocuments}
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Photo - Single Field */}
                <div className="space-y-4">
                  {[
                    { key: 'photo', label: 'Capture a photo' },
                  ].map((doc) => {
                    const docData = documents[doc.key as keyof typeof documents];
                     const hasError = errors[doc.key] && !docData.uploaded; // Show error only if not uploaded
                    
                    return (
                      <div key={doc.key} className={`flex flex-col gap-3 p-4 rounded-lg border-2 transition-all ${
                        docData.uploaded 
                          ? 'bg-green-50 dark:bg-green-950/20 border-green-300 dark:border-green-700' 
                           : hasError ? 'border-red-500' : 'bg-muted/30 border-dashed'
                      }`}>
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-sm">{doc.label} <span className="text-red-500">*</span></span>
                            {docData.uploaded ? (
                              <FileCheck className="w-4 h-4 text-green-600 dark:text-green-400" />
                            ) : (
                              <span className="text-xs px-2 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400 rounded">Pending</span>
                            )}
                          </div>
                          {docData.uploaded && (
                            <div className="mt-1 space-y-1">
                              <p className="text-xs text-muted-foreground font-mono">{docData.file?.name || "Uploaded"}</p>
                            </div>
                          )}
                           {hasError && <p className="text-sm text-red-500 mt-1">{errors[doc.key]}</p>}
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              if (!canEditDocuments) return;
                              const input = document.createElement('input');
                              input.type = 'file';
                              input.accept = 'image/*'; // Photos only
                              input.onchange = (e) => {
                                const file = (e.target as HTMLInputElement).files?.[0];
                                if (file) handleFileUpload(doc.key as keyof typeof documents, file);
                              };
                              input.click();
                            }}
                            className="gap-2 flex-1"
                            disabled={!canEditDocuments}
                          >
                            <Upload className="w-4 h-4" />
                            {docData.uploaded ? 'Re-upload' : 'Upload'}
                          </Button>
                          {docData.uploaded && docData.fileLink && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setImagePreviewUrl(docData.fileLink);
                                setShowImagePreview(true);
                              }}
                              title="View photo"
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                          )}
                          {docData.uploaded && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                if (!canEditDocuments) return;
                                handleRemoveFile(doc.key as keyof typeof documents);
                              }}
                              title="Remove photo"
                              disabled={!canEditDocuments}
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Signed Client Agreement - Full Width */}
                {[{ key: 'clientAgreement', label: 'Signed Client Agreement' }].map((doc) => {
                  const docData = documents[doc.key as keyof typeof documents];
                   const hasError = errors[doc.key] && !docData.uploaded; // Show error only if not uploaded
                  
                  return (
                    <div key={doc.key} className={`flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-lg border-2 transition-all ${
                      docData.uploaded 
                        ? 'bg-green-50 dark:bg-green-950/20 border-green-300 dark:border-green-700' 
                         : hasError ? 'border-red-500' : 'bg-muted/30 border-dashed'
                    }`}>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          {canNavigateToAgreement ? (
                            <Button
                              variant="link"
                              className="p-0 h-auto font-semibold text-primary hover:text-primary/80"
                              onClick={() => navigate(`/scellcare/workflow/${id}/agreement`)}
                            >
                              {doc.label} <span className="text-red-500">*</span>
                            </Button>
                          ) : (
                            <span className="font-semibold text-sm">
                              {doc.label} <span className="text-red-500">*</span>
                            </span>
                          )}
                          {docData.uploaded ? (
                            <FileCheck className="w-5 h-5 text-green-600 dark:text-green-400" />
                          ) : (
                            <span className="text-xs px-2 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400 rounded">Pending</span>
                          )}
                        </div>
                        {docData.uploaded && (
                          <div className="mt-1 space-y-1">
                            {/* <p className="text-xs text-muted-foreground">Uploaded: {docData.timestamp}</p> */}
                          </div>
                        )}
                        {hasError && <p className="text-sm text-red-500 mt-1">{errors[doc.key]}</p>}
                      </div>
                       {(canNavigateToAgreement || agreementFullySignedOnLead) && (
                        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigate(`/scellcare/workflow/${id}/agreement`)}
                            className="gap-2 w-full sm:w-auto"
                          >
                            {docData.uploaded ? 'Edit Agreement' : 'Sign Now'}
                          </Button>
                          {isAdmin && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={handleRegenerateAgreement}
                              disabled={isGeneratingPDF}
                              className="gap-2 w-full sm:w-auto text-amber-600 border-amber-600 hover:bg-amber-50"
                            >
                              {isGeneratingPDF ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                "Regenerate Agreement"
                              )}
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {canEditDocuments && (
                <div className="flex justify-end mt-6">
                  <Button 
                    onClick={handleProceedToParamedic}
                    size="sm"
                    className="w-auto"
                    disabled={isGeneratingPDF}
                  >
                    {isGeneratingPDF ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent border-r-transparent border-b-transparent animate-spin rounded-full mr-2"></div>
                        Generating PDF...
                      </>
                    ) : (
                      "Proceed to Paramedic Assignment"
                    )}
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

export default DocumentsSection;