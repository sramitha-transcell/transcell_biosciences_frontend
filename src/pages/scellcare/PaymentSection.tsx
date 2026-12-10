import { format, startOfDay } from "date-fns";
import { CalendarIcon, Check, Phone, Upload, FileCheck, X, Eye, Loader2, Download, Clock, MapPin, Info, Pencil } from "lucide-react";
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

const PaymentSection = () => {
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

  if (!showPaymentTab) {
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
      {/* Payment Process - Show if package completed */}
      {/* For roles other than SCELLCARE_LEAD: if completed, only ADMIN can view */}
      {(
        ((isScellcareLead && packageCompleted)) ||
        adminStageVisibility.payment ||
        (isSalesExecutive && packageCompleted) ||
        ((isAdmin && isDirectEnrollmentLead && packageCompleted)) ||
        (canViewCompletedStages && paymentCompleted)
      ) && (
        <Card ref={paymentRef} className={paymentCompleted ? "border-green-200 bg-green-50/30 dark:bg-green-950/10" : ""}>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2">
              Payment Process
              {paymentCompleted && (
                <>
                  <Check className="w-5 h-5 text-green-500" />
                  <span className="text-xs font-normal text-green-600 dark:text-green-400 ml-auto">(Completed - View Only)</span>
                </>
              )}
            </CardTitle>
            {isSalesExecutive && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => navigate(`/scellcare/workflow/${id}/edit-payment`)}
                className="gap-1.5"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit Payment
              </Button>
            )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4 md:space-y-6 p-4 md:p-6">
            {/* Payment Summary */}
            <div className="space-y-3 md:space-y-4">
              <h3 className="text-base sm:text-lg font-semibold border-b pb-2 text-primary">Payment Summary</h3>
              <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/30">
                <CardContent className="pt-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-primary">Approved Package:</span>
                    <span className="font-medium">
                      {packageType === "emerald" ? "💎 Emerald" :
                       packageType === "sapphire" ? "💠 Sapphire" :
                       "💎 Diamond"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-primary">Approved Amount:</span>
                    <span className="font-bold text-xl">
                      ₹{Number((currentLead as any)?.package_amount_requested ?? finalPrice ?? 0).toLocaleString("en-IN")}
                    </span>
                  </div>
                  {(() => {
                    const leadPaymentStatus = (currentLead as any)?.payment_status || "NOT-PAID";
                    const leadPaymentType = (currentLead as any)?.payment_type;
                    const leadRemainingAmount = (currentLead as any)?.remaining_amount;
                    const finalPriceNum = Number(
                      (currentLead as any)?.package_amount_requested ?? finalPrice ?? 0
                    );
                    const remainingAmountNum =
                      leadRemainingAmount !== undefined && leadRemainingAmount !== null
                        ? Number(leadRemainingAmount)
                        : (leadPaymentType === "PAY_LATER" ? finalPriceNum : 0);
                    const isPaymentStage =
                      String(currentLead?.status || "").trim().toLowerCase() === "payment";
                    const hasRemaining = Number.isFinite(remainingAmountNum) && remainingAmountNum > 0;
                    
                    if (
                      (isPaymentStage && hasRemaining) ||
                      leadPaymentStatus === "PAID" ||
                      leadPaymentStatus === "PARTIALLY_PAID" ||
                      leadPaymentType === "PAY_LATER"
                    ) {
                      const paidAmount = Math.max(0, finalPriceNum - remainingAmountNum);
                      return (
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-primary">Paid Amount:</span>
                          <span className="font-bold text-lg text-green-600 dark:text-green-400">₹{paidAmount.toLocaleString("en-IN")}</span>
                        </div>
                      );
                    }
                    return null;
                  })()}
                  {(() => {
                    const leadPaymentStatus = (currentLead as any)?.payment_status || "NOT-PAID";
                    const leadPaymentType = (currentLead as any)?.payment_type;
                    const leadRemainingAmount = (currentLead as any)?.remaining_amount;
                    const finalPriceNum = Number(
                      (currentLead as any)?.package_amount_requested ?? finalPrice ?? 0
                    );
                    const remainingAmountNum =
                      leadRemainingAmount !== undefined && leadRemainingAmount !== null
                        ? Number(leadRemainingAmount)
                        : (leadPaymentType === "PAY_LATER" ? finalPriceNum : 0);
                    const isPaymentStage =
                      String(currentLead?.status || "").trim().toLowerCase() === "payment";
                    
                    if (
                      ((isPaymentStage && remainingAmountNum > 0) ||
                        leadPaymentStatus === "PARTIALLY_PAID" ||
                        leadPaymentType === "PAY_LATER") &&
                      remainingAmountNum > 0
                    ) {
                      return (
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-primary">Remaining Amount:</span>
                          <span className="font-bold text-lg text-orange-600 dark:text-orange-400">₹{remainingAmountNum.toLocaleString("en-IN")}</span>
                        </div>
                      );
                    }
                    return null;
                  })()}
                  {(() => {
                    const leadPaymentType = (currentLead as any)?.payment_type;
                    const emiDetails = (currentLead as any)?.emi_payment_details;
                    
                    if (leadPaymentType === "PAID_VIA_EMI" && emiDetails) {
                      return (
                        <div className="pt-3 mt-3 border-t border-primary/20 space-y-2">
                          <p className="font-semibold text-sm text-primary">EMI Details:</p>
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <div>
                              <span className="text-muted-foreground">Amount:</span>
                              <span className="font-medium ml-2">₹{Number(emiDetails.amount || 0).toLocaleString("en-IN")}</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Loan ID:</span>
                              <span className="font-medium ml-2">{emiDetails.loan_id}</span>
                            </div>
                            <div className="col-span-2">
                              <span className="text-muted-foreground">Date:</span>
                              <span className="font-medium ml-2">{emiDetails.date}</span>
                            </div>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  })()}
                </CardContent>
              </Card>
            </div>

            {(() => {
              if (isSalesExecutive && !isDirectEnrollmentLead) {
                return null;
              }
              const leadPaymentType = (currentLead as any)?.payment_type;
              const leadPaymentStatus = (currentLead as any)?.payment_status || "NOT-PAID";
              const leadRemainingAmount = (currentLead as any)?.remaining_amount;
              const hasRemainingAmount = leadRemainingAmount !== undefined && leadRemainingAmount !== null && Number(leadRemainingAmount) > 0;
              const isPayLaterDirectEnrollmentRemaining =
                !!(currentLead as any)?.is_direct_enrollment &&
                leadPaymentType === "PAY_LATER" &&
                hasRemainingAmount;
              
              // Skip payment selection if FULL_PAYMENT + PAID
              if (leadPaymentType === "FULL_PAYMENT" && leadPaymentStatus === "PAID") {
                return null;
              }
              
              // Show remaining payment section if PARTIALLY_PAID + PARTIAL_PAYMENT + remaining_amount > 0
              if (
                ((leadPaymentStatus === "PARTIALLY_PAID" || leadPaymentStatus === "PAID") &&
                  (leadPaymentType === "PARTIAL_PAYMENT" || leadPaymentType === "PAID_VIA_EMI") &&
                  hasRemainingAmount) ||
                isPayLaterDirectEnrollmentRemaining
              ) {
                // Pay Remaining Amount should show only for the scellcare_lead role
                if (!isScellcareLead) {
                  return null;
                }
                const finalPriceNum = Number(finalPrice || 0);
                const remainingNum = Number(leadRemainingAmount || 0);
                const paidAmountNum = Math.max(0, finalPriceNum - remainingNum);
                const isFirstPayLaterPayment =
                  isPayLaterDirectEnrollmentRemaining && paidAmountNum === 0;
                const effectivePartialAmount = isFirstPayLaterPayment ? "10000" : partialAmount;
                return (
                  <div className="space-y-3 md:space-y-4">
                    <h3 className="text-base sm:text-lg font-semibold border-b pb-2 text-primary">Pay Remaining Amount</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                      <div className="space-y-2">
                        <Label className="text-sm sm:text-base">Remaining Amount <span className="text-red-500">*</span></Label>
                        <Input
                          type="number"
                          value={remainingAmount}
                          onChange={(e) => {
                            const value = e.target.value;
                            setRemainingAmount(value);
                            clearError("remainingAmount");
                          }}
                          disabled={true}
                          placeholder="Remaining amount"
                          className="h-9 bg-muted"
                        />
                        {errors.remainingAmount && (
                          <p className="text-sm text-red-500 mt-1">{errors.remainingAmount}</p>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label className="text-sm sm:text-base">Partial Amount <span className="text-red-500">*</span></Label>
                        <Input
                          type="number"
                          value={effectivePartialAmount}
                          onChange={(e) => {
                            if (isFirstPayLaterPayment) return;
                            const value = e.target.value;
                            if (Number(value) > 0 || value === "") {
                              setPartialAmount(value);
                              clearError("partialAmount");
                              
                              // Validate if partialAmount > remainingAmount
                              const partialNum = Number(value);
                              const remainingNum = Number(remainingAmount || 0);
                              if (value !== "" && partialNum > remainingNum) {
                                setErrors((prev) => ({ ...prev, partialAmount: "Partial amount cannot be greater than remaining amount" }));
                                toast.error("Partial amount cannot be greater than remaining amount");
                              } else {
                                setErrors((prev) => {
                                  const next = { ...prev };
                                  if (next.partialAmount === "Partial amount cannot be greater than remaining amount") {
                                    delete next.partialAmount;
                                  }
                                  return next;
                                });
                              }
                            }
                          }}
                          disabled={isFirstPayLaterPayment}
                          placeholder="Enter partial amount"
                          min={1}
                          className={`h-9 ${errors.partialAmount ? "border-red-500" : ""}`}
                        />
                        {errors.partialAmount && (
                          <p className="text-sm text-red-500 mt-1">{errors.partialAmount}</p>
                        )}
                      </div>
                    </div>
                    {(() => {
                      const partialNum = Number(effectivePartialAmount || 0);
                      const remainingNum = Number(remainingAmount || 0);
                      const isPartialGreaterThanRemaining = partialNum > remainingNum;
                      
                      if (isPartialGreaterThanRemaining) {
                        return (
                          <div className="flex justify-end">
                            <p className="text-sm text-red-500">Partial amount cannot be greater than remaining amount</p>
                          </div>
                        );
                      }
                      
                      return (
                        <div className="flex justify-end">
                          <Button 
                            onClick={() => {
                              // Validate before payment
                              if (!effectivePartialAmount || Number(effectivePartialAmount) <= 0) {
                                setErrors((prev) => ({ ...prev, partialAmount: "Partial amount must be greater than 0" }));
                                toast.error("Partial amount must be greater than 0");
                                return;
                              }
                              if (Number(effectivePartialAmount) > Number(remainingAmount)) {
                                setErrors((prev) => ({ ...prev, partialAmount: "Partial amount cannot be greater than remaining amount" }));
                                toast.error("Partial amount cannot be greater than remaining amount");
                                return;
                              }
                              setPaymentType("partial");
                              handleRazorpayPayment(isFirstPayLaterPayment ? 10000 : undefined);
                            }}
                            disabled={!effectivePartialAmount || Number(effectivePartialAmount) <= 0 || Number(effectivePartialAmount) > Number(remainingAmount)}
                            size="sm"
                            className="w-auto"
                          >
                            Pay Amount
                          </Button>
                        </div>
                      );
                    })()}
                  </div>
                );
              }
              
              // Show normal payment type selection (existing partial payment flow)
              // Don't show Payment Type if payment_status is "PAID"
              if (leadPaymentStatus === "PAID") {
                return null;
              }
              
              return (
                <>
                  <div className="space-y-3 sm:space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                      <div className="space-y-3">
                        <Label className="font-semibold text-xs sm:text-sm">Payment Type <span className="text-red-500">*</span></Label>
                        <RadioGroup 
                          value={paymentType} 
                          onValueChange={(value) => {
                            setPaymentType(value);
                            clearError("paymentType");
                            if (value !== "emi") {
                              setErrors((prev) => {
                                const next = { ...prev };
                                delete next.emiAmount;
                                delete next.emiLoanId;
                                delete next.emiDate;
                                return next;
                              });
                            }
                          }} 
                          disabled={paymentCompleted}
                          className={errors.paymentType ? "rounded-lg border border-red-500 p-2" : ""}
                        >
                          {!shouldShowOnlyDirectEnrollmentPaymentOptionsForRole && (
                            <div className="flex items-center space-x-2 p-2 rounded-lg border hover:bg-accent/50 transition-colors">
                              <RadioGroupItem value="partial" id="partial" />
                              <Label htmlFor="partial" className="cursor-pointer flex-1 text-sm">📊 Partial Payment</Label>
                            </div>
                          )}
                          {!shouldShowOnlyDirectEnrollmentPaymentOptionsForRole && (
                            <div className="flex items-center space-x-2 p-2 rounded-lg border hover:bg-accent/50 transition-colors">
                              <RadioGroupItem value="full" id="full" />
                              <Label htmlFor="full" className="cursor-pointer flex-1 text-sm">✅ Full Payment</Label>
                            </div>
                          )}
                          
                          {canUseDirectEnrollmentPaymentOptions && (
                            <div className="flex items-center space-x-2 p-2 rounded-lg border hover:bg-accent/50 transition-colors">
                              <RadioGroupItem value="emi" id="emi" />
                              <Label htmlFor="emi" className="cursor-pointer flex-1 text-sm">🏦 Paid via EMI</Label>
                            </div>
                          )}
                          {canUseDirectEnrollmentPaymentOptions && (
                            <div className="flex items-center space-x-2 p-2 rounded-lg border hover:bg-accent/50 transition-colors">
                              <RadioGroupItem value="pay_later" id="pay_later" />
                              <Label htmlFor="pay_later" className="cursor-pointer flex-1 text-sm">🕒 Pay Later</Label>
                            </div>
                          )}
                        </RadioGroup>
                        {errors.paymentType && (
                          <p className="text-sm text-red-500 mt-1">{errors.paymentType}</p>
                        )}
                      </div>

                      <div className="space-y-3 flex items-end">
                        {!paymentCompleted && paymentType === "full" && (
                          <Button
                            onClick={() => handleRazorpayPayment()}
                            size="sm"
                            className="w-full sm:w-auto text-xs sm:text-sm"
                            disabled={
                              !paymentType ||
                              Number((currentLead as any)?.remaining_amount ?? finalPrice ?? 0) <= 0
                            }
                          >
                            Pay Now
                          </Button>
                        )}
                        {!paymentCompleted && paymentType === "pay_later" && (
                          <Button
                            onClick={handlePayLater}
                            size="sm"
                            className="w-full sm:w-auto text-xs sm:text-sm"
                          >
                            Continue to Paramedic Assignment
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>

                  {paymentType === "emi" && canUseDirectEnrollmentPaymentOptions && (
                    <div className="space-y-3 md:space-y-4">
                      {(() => {
                        const maxEmiAmount = Number(
                          (currentLead as any)?.remaining_amount ??
                          (currentLead as any)?.package_amount_requested ??
                          finalPrice ??
                          0
                        );
                        return (
                          <p className="text-xs text-muted-foreground">
                            EMI amount cannot exceed payable amount: ₹{Math.max(0, maxEmiAmount).toLocaleString("en-IN")}
                          </p>
                        );
                      })()}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
                        <div className="space-y-2">
                          <Label className="text-sm sm:text-base">EMI Amount <span className="text-red-500">*</span></Label>
                          <Input
                            type="number"
                            value={emiAmount}
                            onChange={(e) => {
                              const value = e.target.value;
                              const maxEmiAmount = Number(
                                (currentLead as any)?.remaining_amount ??
                                (currentLead as any)?.package_amount_requested ??
                                finalPrice ??
                                0
                              );
                              setEmiAmount(value);
                              if (value !== "" && Number(value) > maxEmiAmount) {
                                setErrors((prev) => ({
                                  ...prev,
                                  emiAmount: "EMI amount cannot be greater than payable amount",
                                }));
                              } else {
                                clearError("emiAmount");
                              }
                            }}
                            placeholder="Enter EMI amount"
                            className={`h-9 ${errors.emiAmount ? "border-red-500" : ""}`}
                            disabled={paymentCompleted}
                          />
                          {errors.emiAmount && <p className="text-sm text-red-500 mt-1">{errors.emiAmount}</p>}
                        </div>
                        <div className="space-y-2">
                          <Label className="text-sm sm:text-base">Loan ID <span className="text-red-500">*</span></Label>
                          <Input
                            value={emiLoanId}
                            onChange={(e) => {
                              setEmiLoanId(e.target.value);
                              clearError("emiLoanId");
                            }}
                            placeholder="Enter loan ID"
                            className={`h-9 ${errors.emiLoanId ? "border-red-500" : ""}`}
                            disabled={paymentCompleted}
                          />
                          {errors.emiLoanId && <p className="text-sm text-red-500 mt-1">{errors.emiLoanId}</p>}
                        </div>
                        <div className="space-y-2">
                          <Label className="text-sm sm:text-base">Date <span className="text-red-500">*</span></Label>
                          <Input
                            type="date"
                            value={emiDate}
                            onChange={(e) => {
                              setEmiDate(e.target.value);
                              clearError("emiDate");
                            }}
                            className={`h-9 ${errors.emiDate ? "border-red-500" : ""}`}
                            disabled={paymentCompleted}
                          />
                          {errors.emiDate && <p className="text-sm text-red-500 mt-1">{errors.emiDate}</p>}
                        </div>
                      </div>
                      {!paymentCompleted &&
                        emiAmount.trim() !== "" &&
                        Number(emiAmount) > 0 &&
                        Number(emiAmount) <=
                          Number(
                            (currentLead as any)?.remaining_amount ??
                            (currentLead as any)?.package_amount_requested ??
                            finalPrice ??
                            0
                          ) &&
                        emiLoanId.trim() !== "" &&
                        emiDate && (
                          <div className="flex justify-end">
                            <Button
                              onClick={handlePaidViaEmi}
                              size="sm"
                              className="w-full sm:w-auto text-xs sm:text-sm"
                            >
                              Save EMI Payment
                            </Button>
                          </div>
                        )}
                    </div>
                  )}

                  {paymentType === "partial" && (
                    <div className="space-y-3 md:space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                        <div className="space-y-2">
                          <Label className="text-sm sm:text-base">Actual Amount</Label>
                          <Input
                            type="number"
                            value={String(Number((currentLead as any)?.remaining_amount ?? finalPrice ?? 0))}
                            disabled
                            placeholder="Actual amount"
                            className="h-9 bg-muted"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-sm sm:text-base">Partial Amount <span className="text-red-500">*</span></Label>
                          <Input
                            type="number"
                            value={partialAmount}
                            onChange={(e) => {
                              setPartialAmount(e.target.value);
                              clearError("partialAmount");
                            }}
                            disabled={
                              paymentCompleted || 
                              ((currentLead as any)?.payment_status === "PAID") ||
                              ((currentLead as any)?.payment_status === "NOT-PAID")
                            }
                            placeholder="Enter partial amount"
                            className={`h-9 ${errors.partialAmount ? "border-red-500" : ""}`}
                          />
                          {errors.partialAmount && (
                            <p className="text-sm text-red-500 mt-1">{errors.partialAmount}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex justify-end">
                        <Button 
                          onClick={() => handleRazorpayPayment()}
                          disabled={paymentCompleted || !partialAmount || Number(partialAmount) <= 0}
                          size="sm"
                          className="w-auto"
                        >
                          Initiate Partial Payment
                        </Button>
                      </div>
                    </div>
                  )}
                </>
              );
            })()}
            
            {/* {paymentType === "full" && !paymentCompleted && (
              <div className="flex justify-end">
                <Button 
                  onClick={handleInitiatePayment} 
                  disabled={paymentCompleted}
                  size="sm"
                  className="w-auto"
                >
                  Proceed to Document Collection
                </Button>
              </div>
            )} */}

            {/* Payment History */}
            {paymentHistory.length > 0 && (
              <div className="space-y-3 md:space-y-4">
                <h3 className="text-base sm:text-lg font-semibold border-b pb-2 text-primary">Payment History</h3>
                <div className="rounded-lg border overflow-x-auto">
                  <table className="w-full min-w-[500px]">
                    <thead className="bg-primary/10">
                      <tr>
                        <th className="p-2 sm:p-3 text-left font-semibold text-xs sm:text-sm">Date</th>
                        <th className="p-2 sm:p-3 text-left font-semibold text-xs sm:text-sm">Mode</th>
                        <th className="p-2 sm:p-3 text-left font-semibold text-xs sm:text-sm">Amount</th>
                        <th className="p-2 sm:p-3 text-left font-semibold text-xs sm:text-sm">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paymentHistory.map((payment, index) => (
                        <tr key={index} className="border-t hover:bg-accent/20 transition-colors">
                          <td className="p-2 sm:p-3 text-xs sm:text-sm">{payment.date}</td>
                          <td className="p-2 sm:p-3 text-xs sm:text-sm">{payment.mode}</td>
                          <td className="p-2 sm:p-3 font-semibold text-xs sm:text-sm">₹{payment.amount}</td>
                          <td className="p-2 sm:p-3">
                            <span className="px-2 py-1 bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 rounded-md text-xs font-medium">
                              {payment.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Receipt Section */}
            {/* {paymentCompleted && (
              <div className="space-y-3 md:space-y-4">
                <h3 className="text-base sm:text-lg font-semibold border-b pb-2 text-primary">Payment Receipt</h3>
                <Card className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 border-green-300 dark:border-green-700">
                  <CardContent className="pt-4 space-y-3">
                    <div className="flex items-center justify-center mb-2">
                      <Check className="w-12 h-12 text-green-600 dark:text-green-400" />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-primary">Transaction ID:</span>
                      <span className="font-mono font-medium">{transactionId}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-primary">Date:</span>
                      <span>{paymentDate ? format(paymentDate, "PPP") : "N/A"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-primary">Amount:</span>
                      <span className="font-bold text-xl text-green-600 dark:text-green-400">₹{finalPrice}</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )} */}

          </CardContent>
        </Card>
      )}

    </>
  );
};

export default PaymentSection;