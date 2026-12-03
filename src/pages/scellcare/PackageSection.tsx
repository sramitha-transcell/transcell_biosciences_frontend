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

const PackageSection = () => {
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

  if (!showPackageTab) {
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
      {/* Payment Package Selection & Approval
         - Editable only for SALES_EXECUTIVE
         - Read-only for SCELLCARE_LEAD once package step is completed
      */}
      {(() => {
        if (currentLead?.status === "Sales Engagement") {
          return false;
        }
        if (isSalesExecutive) {
          return telecallingCompleted && (currentLead as any)?.client_status === "accepted";
        }
        if (isScellcareLead) {
          const currentStatus = String(currentLead?.status || "").trim().toLowerCase();
          return currentStatus !== "package approval" && packageCompleted;
        }
        if (isAdmin) {
          return adminStageVisibility.package;
        }
        if (canViewCompletedStages) {
          return packageCompleted;
        }
        return false;
      })() && (
        <Card ref={packageRef} className={packageCompleted ? "border-green-200 bg-green-50/30 dark:bg-green-950/10" : ""}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                Payment Package Selection & Approval
                {packageCompleted && (
                  <>
                    <Check className="w-5 h-5 text-green-500" />
                    <span className="text-xs font-normal text-green-600 dark:text-green-400">(Completed - View Only)</span>
                  </>
                )}
              </CardTitle>
              {isSalesExecutive && (
                <div className="flex items-center gap-2">
                  {String(amountApprovalStatus).toUpperCase() === "APPROVED" && 
                   !isEditingPackage && 
                   !packageCompleted &&
                   currentLead?.status === "Package Approval" && (
                    <Button
                      onClick={() => setIsEditingPackage(true)}
                      variant="outline"
                      size="sm"
                      className="h-8"
                    >
                      Edit
                    </Button>
                  )}
                  {isEditingPackage && (
                    <Button
                      onClick={() => {
                        setIsEditingPackage(false);
                        // Reset to original values from lead
                        const leadPaymentPackage = (currentLead as any)?.payment_package;
                        if (leadPaymentPackage) {
                          setPackageType(leadPaymentPackage);
                        }
                        const leadRequested = (currentLead as any)?.package_amount_requested;
                        const leadAmount = (currentLead as any)?.package_amount;
                        if (leadRequested !== undefined && leadRequested !== null && String(leadRequested) !== "") {
                          setFinalPrice(String(leadRequested));
                        } else if (leadAmount !== undefined && leadAmount !== null && String(leadAmount) !== "") {
                          setFinalPrice(String(leadAmount));
                        }
                        setPriceEdited(false);
                        hydrateOptionalPackageChargesFromLead(currentLead);
                      }}
                      variant="outline"
                      size="sm"
                      className="h-8"
                    >
                      Cancel
                    </Button>
                  )}
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4 md:space-y-6 p-4 md:p-6">
            <div className="space-y-3 md:space-y-4">
              <Label className="font-semibold text-base sm:text-lg">Payment Package Type <span className="text-red-500">*</span></Label>
              {packageCompleted && !isEditingPackage ? (
                <div className="rounded-lg border border-primary/40 bg-primary/5 p-3">
                  <p className="text-xs text-muted-foreground mb-1">Selected Payment Package</p>
                  <p className="font-medium text-sm">
                    {packageType === "emerald" && "💎 Emerald"}
                    {packageType === "sapphire" && "💠 Sapphire"}
                    {packageType === "diamond" && "💎 Diamond"}
                    {(() => {
                      const amt =
                        packageType === "emerald"
                          ? selectedExecutivePackages?.emerald
                          : packageType === "sapphire"
                            ? selectedExecutivePackages?.sapphire
                            : selectedExecutivePackages?.diamond;
                      return amt !== undefined
                        ? ` — ₹${Number(amt).toLocaleString("en-IN")}`
                        : "";
                    })()}
                  </p>
                </div>
              ) : (
                <RadioGroup 
                  value={packageType} 
                  onValueChange={(value) => {
                    setPackageType(value);
                    setPriceEdited(false);
                    clearError("packageType");
                  }} 
                  disabled={
                    !isSalesExecutive ||
                    packageCompleted
                  }
                  className={errors.packageType ? "rounded-lg border border-red-500 p-2" : ""}
                >
                  <>
                    <div className="flex items-center space-x-2 p-2 sm:p-3 rounded-lg border-2 border-emerald-500/30 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 transition-colors">
                      <RadioGroupItem value="emerald" id="emerald" />
                      <Label htmlFor="emerald" className="cursor-pointer flex-1 font-medium text-sm">
                        💎 Emerald
                        {selectedExecutivePackages?.emerald !== undefined
                          ? ` — ₹${Number(selectedExecutivePackages.emerald).toLocaleString("en-IN")}`
                          : ""}
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2 p-2 sm:p-3 rounded-lg border-2 border-blue-500/30 hover:bg-blue-50 dark:hover:bg-blue-950/20 transition-colors">
                      <RadioGroupItem value="sapphire" id="sapphire" />
                      <Label htmlFor="sapphire" className="cursor-pointer flex-1 font-medium text-sm">
                        💠 Sapphire
                        {selectedExecutivePackages?.sapphire !== undefined
                          ? ` — ₹${Number(selectedExecutivePackages.sapphire).toLocaleString("en-IN")}`
                          : ""}
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2 p-2 sm:p-3 rounded-lg border-2 border-purple-500/30 hover:bg-purple-50 dark:hover:bg-purple-950/20 transition-colors">
                      <RadioGroupItem value="diamond" id="diamond" />
                      <Label htmlFor="diamond" className="cursor-pointer flex-1 font-medium text-sm">
                        💎 Diamond
                        {selectedExecutivePackages?.diamond !== undefined
                          ? ` — ₹${Number(selectedExecutivePackages.diamond).toLocaleString("en-IN")}`
                          : ""}
                      </Label>
                    </div>
                  </>
                </RadioGroup>
              )}
              {errors.packageType && (
                <p className="text-sm text-red-500 mt-1">{errors.packageType}</p>
              )}
            </div>

            <div className="space-y-6 border-t pt-4 md:pt-6">
              {/* Selected package amount (negotiable) */}
              <div className="space-y-2">
                <Label className="font-semibold text-sm sm:text-base">Selected Package Amount <span className="text-red-500">*</span></Label>
                <div className="flex flex-col sm:flex-row sm:items-end gap-2">
                  <div className="relative flex-1">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">₹</span>
                    <Input
                      type="number"
                      value={
                        normalizedLeadStageIndex > PACKAGE_APPROVAL_STAGE_INDEX &&
                        (currentLead as any)?.package_amount_requested !== undefined &&
                        (currentLead as any)?.package_amount_requested !== null
                          ? String((currentLead as any)?.package_amount_requested)
                          : finalPrice
                      }
                      onChange={(e) => {
                        const value = e.target.value;
                        setPriceEdited(true);
                        if (value === "") {
                          setFinalPrice("");
                          clearError("finalPrice");
                          return;
                        }
                        const digitsOnly = value.replace(/\D/g, "");
                        const trimmed = digitsOnly.slice(0, 10);
                        setFinalPrice(trimmed);
                        clearError("finalPrice");
                      }}
                      inputMode="numeric"
                      pattern="\d*"
                      disabled={
                        !isSalesExecutive ||
                        packageCompleted
                      }
                      placeholder="Enter selected package amount"
                      className={`pl-8 h-9 text-sm sm:text-base ${errors.finalPrice ? "border-red-500" : ""}`}
                    />
                  </div>
                  {(() => {
                    const upperAmtStatus = String(amountApprovalStatus || "").toUpperCase();
                    const hasAmtStatus = upperAmtStatus !== "";
                    const isRejected = upperAmtStatus === "REJECTED";
                    const isApproved = upperAmtStatus === "APPROVED";
                    const allowEditFlow = isApproved && isEditingPackage;
                    const finalPriceNum = Number(finalPrice || 0);
                    const packageAmountNum = Number(selectedPackageAmount || 0);

                    const canSendForApproval =
                      isSalesExecutive &&
                      !packageCompleted &&
                      approvalStatus === "pending" &&
                      selectedPackageAmount !== undefined &&
                      finalPrice !== "" &&
                      finalPriceNum >= 0 &&
                      priceEdited &&
                      finalPriceNum < packageAmountNum &&
                      finalPriceNum < 10000 &&
                      (!hasAmtStatus || isRejected || allowEditFlow);

                    if (!canSendForApproval) return null;
                    return (
                      <Button
                        onClick={handleSendForApproval}
                        size="sm"
                        className="w-full sm:w-auto h-9"
                      >
                        Send for Approval
                      </Button>
                    );
                  })()}
                  {amountApprovalStatus !== "" && (
                    <div className="w-full sm:w-auto sm:min-w-[220px] rounded-lg border border-primary/20 bg-primary/5 p-2.5">
                      <Label className="font-semibold text-xs">Approval Status</Label>
                      <div className="flex items-center gap-2 mt-1.5">
                        {(() => {
                          const s = String(amountApprovalStatus).toUpperCase();
                          if (s === "PENDING") {
                            return (
                              <span className="px-3 py-1 rounded-lg text-xs font-semibold shadow-sm bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400">
                                Pending
                              </span>
                            );
                          }
                          if (s === "REJECTED") {
                            return (
                              <span className="px-3 py-1 rounded-lg text-xs font-semibold shadow-sm bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400">
                                Rejected
                              </span>
                            );
                          }
                          return (
                            <span className="px-3 py-1 rounded-lg text-xs font-semibold shadow-sm bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                              {String(amountApprovalStatus).charAt(0).toUpperCase() + String(amountApprovalStatus).slice(1).toLowerCase()}
                            </span>
                          );
                        })()}
                      </div>
                      {String(amountApprovalStatus).toUpperCase() === "PENDING" && (
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-2">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"/></svg>
                          Waiting for the Amount Approval
                        </p>
                      )}
                      {String(amountApprovalStatus).toUpperCase() === "REJECTED" &&
                       (selectedPackageAmount === undefined || finalPrice === "" || Number(finalPrice) !== Number(selectedPackageAmount)) && (
                        <p className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1 mt-2">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"/></svg>
                          Amount approval is rejected. Change the amount.
                        </p>
                      )}
                    </div>
                  )}
                </div>
                {errors.finalPrice && (
                  <p className="text-xs sm:text-sm text-red-500 mt-1">{errors.finalPrice}</p>
                )}
              </div>

              {packageType && (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-start">
                  <div className="rounded-xl border border-primary/20 bg-card p-3 md:p-4 space-y-3 shadow-sm h-fit">
                    <Label className="font-semibold text-sm sm:text-base flex items-center justify-between pb-2 border-b">
                      Initial payment <span className="text-muted-foreground font-normal">(optional)</span>
                    </Label>
                    <RadioGroup
                      value={initialChargeMode || "__none__"}
                      onValueChange={(v) => {
                        const m = v === "__none__" ? "" : (v as "CASH" | "ONLINE");
                        setInitialChargeMode(m);
                        if (m !== "ONLINE") {
                          setInitialChargeTxnId("");
                          setInitialChargeDate("");
                          setInitialChargeTime("");
                          setInitialChargeReceiptFile(null);
                          setInitialChargeReceiptName("");
                        }
                        if (m === "") {
                          setInitialChargeAmount("");
                        }
                      }}
                      disabled={packageSectionLocked}
                      className="space-y-2"
                    >
                      <label className="flex items-center gap-2 cursor-pointer rounded-md border bg-background px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-900/40 transition-colors">
                        <RadioGroupItem value="__none__" id="initial-charge-none" />
                        <span className="text-sm">Not recorded</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer rounded-md border border-emerald-200/70 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/10 px-3 py-2 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 transition-colors">
                        <RadioGroupItem value="CASH" id="initial-charge-cash" />
                        <span className="text-sm">Cash</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer rounded-md border border-blue-200/70 dark:border-blue-800/70 bg-blue-50/40 dark:bg-blue-950/10 px-3 py-2 hover:bg-blue-50 dark:hover:bg-blue-950/20 transition-colors">
                        <RadioGroupItem value="ONLINE" id="initial-charge-online" />
                        <span className="text-sm">Online transaction</span>
                      </label>
                    </RadioGroup>

                    {initialChargeMode === "CASH" || initialChargeMode === "ONLINE" ? (
                      <div className="space-y-1 max-w-md rounded-lg border bg-muted/20 p-3">
                        <Label className="text-xs sm:text-sm">
                          Amount <span className="text-red-500">*</span>
                        </Label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">₹</span>
                          <Input
                            type="number"
                            value={initialChargeAmount}
                            onChange={(e) => {
                              const nextValue = e.target.value.replace(/\D/g, "").slice(0, 12);
                              if (wouldRemainingBecomeNegative(nextValue, doctorChargeAmount)) {
                                toast.error("Final price cannot become negative.");
                                setErrors((prev) => ({ ...prev, finalPrice: "Final amount cannot be negative after deductions" }));
                                return;
                              }
                              setInitialChargeAmount(nextValue);
                              clearError("finalPrice");
                            }}
                            disabled={packageSectionLocked}
                            placeholder="0"
                            className="pl-8 h-9 text-sm"
                          />
                        </div>
                      </div>
                    ) : null}

                    {initialChargeMode === "ONLINE" ? (
                      <div className="rounded-lg border border-blue-200/50 dark:border-blue-800/40 bg-blue-50/30 dark:bg-blue-950/10 p-3 space-y-3">
                        <div className="space-y-1">
                          <Label className="text-xs sm:text-sm">
                            Transaction ID <span className="text-red-500">*</span>
                          </Label>
                          <Input
                            value={initialChargeTxnId}
                            onChange={(e) => setInitialChargeTxnId(e.target.value)}
                            placeholder="Transaction ID / UTR / Ref No."
                            disabled={packageSectionLocked}
                            className="h-9 text-sm"
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <Label className="text-xs sm:text-sm">Date <span className="text-red-500">*</span></Label>
                            <Input
                              type="date"
                              value={initialChargeDate}
                              onChange={(e) => setInitialChargeDate(e.target.value)}
                              max={new Date().toISOString().split("T")[0]}
                              disabled={packageSectionLocked}
                              className="h-9 text-sm"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs sm:text-sm">Time <span className="text-red-500">*</span></Label>
                            <Input
                              type="time"
                              value={initialChargeTime}
                              onChange={(e) => setInitialChargeTime(e.target.value)}
                              disabled={packageSectionLocked}
                              className="h-9 text-sm"
                            />
                          </div>
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs sm:text-sm">Transaction receipt</Label>
                          <input
                            type="file"
                            id="scellcareInitialReceipt"
                            accept=".pdf,.jpg,.jpeg,.png"
                            className="hidden"
                            disabled={packageSectionLocked}
                            onChange={async (e) => {
                              const f = e.target.files?.[0] || null;
                              setInitialChargeReceiptFile(f);
                              setInitialChargeReceiptName(f?.name || "");
                              if (f) {
                                await handleReceiptUpload(f, "initial");
                              }
                            }}
                          />
                          <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-8 text-xs"
                              disabled={packageSectionLocked}
                              onClick={() => document.getElementById("scellcareInitialReceipt")?.click()}
                            >
                              <Upload className="h-3.5 w-3.5 mr-1.5" />
                              Choose file
                            </Button>
                            <div className="flex items-center gap-2 max-w-full">
                              <span className="text-xs text-muted-foreground truncate max-w-full">
                                {initialChargeReceiptName || (initialChargeReceiptLink ? "Receipt already on file" : "No file selected")}
                              </span>
                              {initialChargeMode === "ONLINE" && initialChargeReceiptLink && (
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  className="h-8 w-8 p-0"
                                  onClick={() => {
                                    setImagePreviewUrl(initialChargeReceiptLink);
                                    setShowImagePreview(true);
                                  }}
                                  title="View initial payment receipt"
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : null}
                  </div>

                  <div className="rounded-xl border border-primary/20 bg-card p-3 md:p-4 space-y-3 shadow-sm h-fit">
                    <Label className="font-semibold text-sm sm:text-base flex items-center justify-between pb-2 border-b">
                      Doctor collection charges <span className="text-muted-foreground font-normal">(optional)</span>
                    </Label>
                    <RadioGroup
                      value={doctorChargeMode || "__none__"}
                      onValueChange={(v) => {
                        const m = v === "__none__" ? "" : (v as "CASH" | "ONLINE");
                        setDoctorChargeMode(m);
                        if (m !== "ONLINE") {
                          setDoctorChargeTxnId("");
                          setDoctorChargeDate("");
                          setDoctorChargeTime("");
                          setDoctorChargeReceiptFile(null);
                          setDoctorChargeReceiptName("");
                        }
                        if (m === "") {
                          setDoctorChargeAmount("");
                        }
                      }}
                      disabled={packageSectionLocked}
                      className="space-y-2"
                    >
                      <label className="flex items-center gap-2 cursor-pointer rounded-md border bg-background px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-900/40 transition-colors">
                        <RadioGroupItem value="__none__" id="doctor-charge-none" />
                        <span className="text-sm">Not recorded</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer rounded-md border border-emerald-200/70 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/10 px-3 py-2 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 transition-colors">
                        <RadioGroupItem value="CASH" id="doctor-charge-cash" />
                        <span className="text-sm">Cash</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer rounded-md border border-blue-200/70 dark:border-blue-800/70 bg-blue-50/40 dark:bg-blue-950/10 px-3 py-2 hover:bg-blue-50 dark:hover:bg-blue-950/20 transition-colors">
                        <RadioGroupItem value="ONLINE" id="doctor-charge-online" />
                        <span className="text-sm">Online transaction</span>
                      </label>
                    </RadioGroup>

                    {doctorChargeMode === "CASH" || doctorChargeMode === "ONLINE" ? (
                      <div className="space-y-1 max-w-md rounded-lg border bg-muted/20 p-3">
                        <Label className="text-xs sm:text-sm">
                          Amount <span className="text-red-500">*</span>
                        </Label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">₹</span>
                          <Input
                            type="number"
                            value={doctorChargeAmount}
                            onChange={(e) => {
                              const nextValue = e.target.value.replace(/\D/g, "").slice(0, 12);
                              if (wouldRemainingBecomeNegative(initialChargeAmount, nextValue)) {
                                toast.error("Final price cannot become negative.");
                                setErrors((prev) => ({ ...prev, finalPrice: "Final amount cannot be negative after deductions" }));
                                return;
                              }
                              setDoctorChargeAmount(nextValue);
                              clearError("finalPrice");
                            }}
                            disabled={packageSectionLocked}
                            placeholder="0"
                            className="pl-8 h-9 text-sm"
                          />
                        </div>
                      </div>
                    ) : null}

                    {doctorChargeMode === "ONLINE" ? (
                      <div className="rounded-lg border border-blue-200/50 dark:border-blue-800/40 bg-blue-50/30 dark:bg-blue-950/10 p-3 space-y-3">
                        <div className="space-y-1">
                          <Label className="text-xs sm:text-sm">
                            Transaction ID <span className="text-red-500">*</span>
                          </Label>
                          <Input
                            value={doctorChargeTxnId}
                            onChange={(e) => setDoctorChargeTxnId(e.target.value)}
                            placeholder="Transaction ID / UTR / Ref No."
                            disabled={packageSectionLocked}
                            className="h-9 text-sm"
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <Label className="text-xs sm:text-sm">Date <span className="text-red-500">*</span></Label>
                            <Input
                              type="date"
                              value={doctorChargeDate}
                              onChange={(e) => setDoctorChargeDate(e.target.value)}
                              max={new Date().toISOString().split("T")[0]}
                              disabled={packageSectionLocked}
                              className="h-9 text-sm"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs sm:text-sm">Time <span className="text-red-500">*</span></Label>
                            <Input
                              type="time"
                              value={doctorChargeTime}
                              onChange={(e) => setDoctorChargeTime(e.target.value)}
                              disabled={packageSectionLocked}
                              className="h-9 text-sm"
                            />
                          </div>
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs sm:text-sm">Transaction receipt</Label>
                          <input
                            type="file"
                            id="scellcareDoctorReceipt"
                            accept=".pdf,.jpg,.jpeg,.png"
                            className="hidden"
                            disabled={packageSectionLocked}
                            onChange={async (e) => {
                              const f = e.target.files?.[0] || null;
                              setDoctorChargeReceiptFile(f);
                              setDoctorChargeReceiptName(f?.name || "");
                              if (f) {
                                await handleReceiptUpload(f, "doctor");
                              }
                            }}
                          />
                          <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-8 text-xs"
                              disabled={packageSectionLocked}
                              onClick={() => document.getElementById("scellcareDoctorReceipt")?.click()}
                            >
                              <Upload className="h-3.5 w-3.5 mr-1.5" />
                              Choose file
                            </Button>
                            <div className="flex items-center gap-2 max-w-full">
                              <span className="text-xs text-muted-foreground truncate max-w-full">
                                {doctorChargeReceiptName || (doctorChargeReceiptLink ? "Receipt already on file" : "No file selected")}
                              </span>
                              {doctorChargeMode === "ONLINE" && doctorChargeReceiptLink && (
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  className="h-8 w-8 p-0"
                                  onClick={() => {
                                    setImagePreviewUrl(doctorChargeReceiptLink);
                                    setShowImagePreview(true);
                                  }}
                                  title="View doctor charge receipt"
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>
              )}
            </div>

            {packageType && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 border-t pt-4">
                <div className="space-y-3">
                  {(() => {
                    const isAfterPackageApproval =
                      normalizedLeadStageIndex > PACKAGE_APPROVAL_STAGE_INDEX;
                    const packageAmountRequested = Number(
                      (currentLead as any)?.package_amount_requested || 0
                    );
                    const initialPaymentAmount = Number(
                      (currentLead as any)?.initial_payment_details?.payment_amount || 0
                    );
                    const doctorCollectionAmount = Number(
                      (currentLead as any)?.doctor_collection_charge_payment_details?.payment_amount || 0
                    );

                    const negotiatedBase =
                      finalPrice !== ""
                        ? Number(finalPrice || 0)
                        : selectedPackageAmount != null
                          ? Number(selectedPackageAmount)
                          : 0;

                    const computedRemaining = isAfterPackageApproval
                      ? packageAmountRequested - initialPaymentAmount - doctorCollectionAmount
                      : negotiatedBase - initialChargeDeduction - doctorChargeDeduction;
                    const remainingAfterCharges = Math.max(
                      0,
                      computedRemaining
                    );
                    return (
                      <div className="space-y-1">
                        <Label className="font-semibold text-xs sm:text-sm">Remaining Amount</Label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">₹</span>
                          <Input
                            type="text"
                            readOnly
                            value={
                              remainingAfterCharges
                                ? remainingAfterCharges.toLocaleString("en-IN")
                                : "0"
                            }
                            className="pl-8 h-9 text-sm sm:text-base bg-muted cursor-not-allowed"
                          />
                        </div>
                        <p className="text-[11px] text-muted-foreground">
                          Remaining Amount = Package Amount − Initial Payment − Doctor Collection Charges
                        </p>
                      </div>
                    );
                  })()}
                </div>

                <div className="flex items-end">
                  {(() => {
                    const upperAmtStatus = String(amountApprovalStatus || "").toUpperCase();
                    const hasAmtStatus = upperAmtStatus !== "";
                    const isRejected = upperAmtStatus === "REJECTED";
                    const isApproved = upperAmtStatus === "APPROVED";
                    // When editing approved package, allow same flow as starting
                    const allowEditFlow = isApproved && isEditingPackage;
                    const finalPriceNum = Number(finalPrice || 0);
                    const packageAmountNum = Number(selectedPackageAmount || 0);
                    
                    const canProceedDirect =
                      isSalesExecutive &&
                      !packageCompleted &&
                      selectedPackageAmount !== undefined &&
                      finalPrice !== "" &&
                      finalPriceNum >= 0 &&
                      finalPriceNum <= packageAmountNum &&
                      !errors.finalPrice &&
                      (
                        (!hasAmtStatus && !priceEdited) ||
                        (!hasAmtStatus && priceEdited && (finalPriceNum >= 10000 || finalPriceNum === packageAmountNum)) ||
                        (allowEditFlow && !priceEdited) ||
                        (allowEditFlow && finalPriceNum === packageAmountNum) ||
                        (allowEditFlow && finalPriceNum >= 10000) ||
                        (finalPriceNum === 0)
                      );
                    if (canProceedDirect) {
                      return (
                        <Button 
                          onClick={handleApprove} 
                          disabled={false}
                          size="sm"
                          className="w-auto h-9"
                        >
                          Assign Payment Package
                        </Button>
                      );
                    }
                    return null;
                  })()}
                </div>
              </div>
            )}

            
          </CardContent>
        </Card>
      )}

      {/* SALES_EXECUTIVE stage status card below package section */}
      {isSalesExecutive &&
        currentLead &&
        telecallingCompleted &&
        (currentLead as any)?.client_status === "accepted" &&
        (String(currentLead?.status || "").trim().toLowerCase() === "payment" ||
          String(currentLead?.status || "").trim().toLowerCase() === "documents") && (
          <div className="mb-6">
            <Card className="border-2 max-w-2xl mx-auto">
              <CardContent className="p-6 text-center space-y-4">
                <div className="flex justify-center">
                  <div className="w-16 h-16 rounded-full flex items-center justify-center bg-yellow-100 dark:bg-yellow-900/30">
                    <Clock className="h-8 w-8 text-yellow-600 dark:text-yellow-400" />
                  </div>
                </div>
                {String(currentLead?.status || "").trim().toLowerCase() === "payment" ? (
                  <>
                    <h3 className="text-lg font-bold text-foreground mb-2">Payment Pending</h3>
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
                    <h3 className="text-lg font-bold text-foreground mb-2">Documents Pending</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Document collection is currently pending. Please wait for the documents to be completed.
                    </p>
                    <div className="space-y-2 text-left max-w-md mx-auto">
                      {/* <div className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-green-600 dark:text-green-400" />
                        <span className="text-sm">Package Approval (Completed)</span>
                      </div> */}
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
                <Button variant="outline" onClick={() => navigate("/scellcare")} className="w-full mt-4">
                  Back to List
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

      {/* Sales Executive Approval Section - Show only for SALES_EXECUTIVE */}
      {isSalesHead &&
        (currentLead as any)?.package_amount &&
        (currentLead as any)?.package_amount_requested &&
        (currentLead as any)?.payment_package &&
        Number((currentLead as any)?.package_amount || 0) !== Number((currentLead as any)?.package_amount_requested || 0) && (
        <Card className="border-blue-200 bg-blue-50/30 dark:bg-blue-950/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Package Approval Request
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 md:space-y-6 p-4 md:p-6">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold border-b pb-2 text-primary">Package Details</h3>
              
              <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/30">
                <CardContent className="pt-4 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-muted-foreground">Payment Package</p>
                      <p className="text-lg font-semibold text-foreground capitalize">
                        {(() => {
                          const pkg = (currentLead as any)?.payment_package;
                          if (pkg === "emerald") return "💎 Emerald (21 Years)";
                          if (pkg === "sapphire") return "💠 Sapphire (Life Time)";
                          if (pkg === "diamond") return "💎 Diamond (Life Time and Genomics)";
                          return pkg || "N/A";
                        })()}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-muted-foreground">Package Amount</p>
                      <p className="text-lg font-semibold text-foreground">
                        ₹{Number((currentLead as any)?.package_amount || 0).toLocaleString("en-IN")}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-muted-foreground">Requested Amount</p>
                      <p className="text-lg font-semibold text-foreground">
                        ₹{Number((currentLead as any)?.package_amount_requested || 0).toLocaleString("en-IN")}
                      </p>
                    </div>
                  </div>
                  
                  {(() => {
                    const approvalStatus = String((currentLead as any)?.amount_approval_status || "").toUpperCase();
                    if (approvalStatus === "PENDING") {
                      return (
                        <div className="flex items-center gap-2 pt-2">
                          <span className="px-3 py-1.5 rounded-lg text-sm font-semibold bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400">
                            Pending Approval
                          </span>
                        </div>
                      );
                    }
                    if (approvalStatus === "APPROVED") {
                      return (
                        <div className="flex items-center gap-2 pt-2">
                          <Check className="w-5 h-5 text-green-600 dark:text-green-400" />
                          <span className="px-3 py-1.5 rounded-lg text-sm font-semibold bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                            Approved
                          </span>
                        </div>
                      );
                    }
                    if (approvalStatus === "REJECTED") {
                      return (
                        <div className="flex items-center gap-2 pt-2">
                          <X className="w-5 h-5 text-red-600 dark:text-red-400" />
                          <span className="px-3 py-1.5 rounded-lg text-sm font-semibold bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400">
                            Rejected
                          </span>
                        </div>
                      );
                    }
                    return null;
                  })()}
                </CardContent>
              </Card>

              {/* Approve/Reject Buttons - Only enabled when status is PENDING */}
              {String((currentLead as any)?.amount_approval_status || "").toUpperCase() === "PENDING" && (
                <div className="flex flex-col sm:flex-row gap-3 pt-4">
                  <Button
                    onClick={async () => {
                      try {
                        await (dispatch(updateScellcareLead(id!, {
                          amount_approval_status: "APPROVED",
                        } as Partial<ScellcareLead>)) as any);
                        const refreshedLead: any = await (dispatch(getScellcareLead(id!)) as any);
                        if (refreshedLead?.data) {
                          setCurrentLead(refreshedLead.data);
                        }
                        setAmountApprovalStatus("APPROVED");
                        toast.success("Package approved successfully");
                      } catch (error: any) {
                        toast.error(error?.message || "Failed to approve package");
                      }
                    }}
                    className="flex-1 bg-green-600 hover:bg-green-700"
                    size="lg"
                  >
                    <Check className="w-4 h-4 mr-2" />
                    Approve
                  </Button>
                  <Button
                    onClick={async () => {
                      try {
                        await (dispatch(updateScellcareLead(id!, {
                          amount_approval_status: "REJECTED",
                        } as Partial<ScellcareLead>)) as any);
                        const refreshedLead: any = await (dispatch(getScellcareLead(id!)) as any);
                        if (refreshedLead?.data) {
                          setCurrentLead(refreshedLead.data);
                        }
                        setAmountApprovalStatus("REJECTED");
                        toast.success("Package rejected");
                      } catch (error: any) {
                        toast.error(error?.message || "Failed to reject package");
                      }
                    }}
                    variant="destructive"
                    className="flex-1"
                    size="lg"
                  >
                    <X className="w-4 h-4 mr-2" />
                    Reject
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

export default PackageSection;