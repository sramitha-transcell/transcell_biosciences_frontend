import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "@/redux/store";
import { getScellcareLead, getSalesExecutive, clientUpdateScellcareLead } from "@/redux/Action/action";
import { uploadFile } from "@/services/api/fileUpload";
import { toast } from "sonner";
import {
  ArrowLeft,
  CreditCard,
  IndianRupee,
  Loader2,
  Package,
  RefreshCw,
  RotateCcw,
  Save,
  Stethoscope,
  Upload,
  Eye,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

const CHARGE_MODES = [
  { value: "ONLINE", label: "Online" },
  { value: "CASH", label: "Cash" },
];

export default function EditPayment() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [leadData, setLeadData] = useState<any>(null);

  // Package & Negotiation
  const [packageType, setPackageType] = useState("");
  const [packageAmount, setPackageAmount] = useState("");
  const [finalAmount, setFinalAmount] = useState("");
  const [execPackages, setExecPackages] = useState<{
    emerald?: number;
    sapphire?: number;
    diamond?: number;
  } | null>(null);

  // Initial Payment / Collection Charge
  const [initialChargeMode, setInitialChargeMode] = useState("");
  const [initialChargeAmount, setInitialChargeAmount] = useState("");
  const [initialChargeTxnId, setInitialChargeTxnId] = useState("");
  const [initialChargeDate, setInitialChargeDate] = useState("");
  const [initialChargeTime, setInitialChargeTime] = useState("");
  const [initialChargeReceiptLink, setInitialChargeReceiptLink] = useState("");
  const [isUploadingInitialReceipt, setIsUploadingInitialReceipt] = useState(false);

  // Doctor Collection Charges
  const [doctorChargeMode, setDoctorChargeMode] = useState("");
  const [doctorChargeAmount, setDoctorChargeAmount] = useState("");
  const [doctorChargeTxnId, setDoctorChargeTxnId] = useState("");
  const [doctorChargeDate, setDoctorChargeDate] = useState("");
  const [doctorChargeTime, setDoctorChargeTime] = useState("");
  const [doctorChargeReceiptLink, setDoctorChargeReceiptLink] = useState("");
  const [isUploadingDoctorReceipt, setIsUploadingDoctorReceipt] = useState(false);

  // Payment Type (EMI <-> Pay Later)
  const [currentPaymentType, setCurrentPaymentType] = useState("");
  const [switchEmiToPayLater, setSwitchEmiToPayLater] = useState(false);
  const [isEditingEmi, setIsEditingEmi] = useState(false);
  const [emiRemovalTarget, setEmiRemovalTarget] = useState<"PAY_LATER" | "INITIAL_PAYMENT">("PAY_LATER");
  const [switchPayLaterToEmi, setSwitchPayLaterToEmi] = useState(false);
  const [isEditingPayLater, setIsEditingPayLater] = useState(false);
  const [payLaterStatus, setPayLaterStatus] = useState("");
  const [payLaterPaidAmount, setPayLaterPaidAmount] = useState("");
  const [payLaterRemovalTarget, setPayLaterRemovalTarget] = useState<"EMI" | "INITIAL_PAYMENT">("EMI");
  const [emiAmount, setEmiAmount] = useState("");
  const [emiLoanId, setEmiLoanId] = useState("");
  const [emiDate, setEmiDate] = useState("");

  const hydrateFromLead = (data: any) => {
    if (!data) return;
    setPackageType(data.payment_package || "");
    setPackageAmount(
      data.package_amount !== undefined && data.package_amount !== null
        ? String(data.package_amount)
        : ""
    );
    setFinalAmount(
      data.package_amount_requested !== undefined && data.package_amount_requested !== null
        ? String(data.package_amount_requested)
        : data.package_amount !== undefined && data.package_amount !== null
          ? String(data.package_amount)
          : ""
    );

    // Initial payment details (matches ScellCareWorkflowContext.hydrateOptionalPackageChargesFromLead)
    const initDetails = data.initial_payment_details || data.initial_collection_charge_payment_details || {};
    setInitialChargeMode(
      data.initial_payment_mode || data.initial_collection_charge_mode || initDetails.payment_mode || ""
    );
    const initAmt =
      data.initial_payment_amount != null
        ? data.initial_payment_amount
        : initDetails.payment_amount;
    setInitialChargeAmount(
      initAmt !== undefined && initAmt !== null && String(initAmt) !== ""
        ? String(initAmt)
        : ""
    );
    setInitialChargeTxnId(
      data.initial_payment_transaction_id ||
        initDetails.payment_transaction_id ||
        initDetails.transaction_id ||
        ""
    );
    const initDt =
      data.initial_payment_transaction_datetime ||
      initDetails.payment_transaction_datetime;
    if (initDt) {
      const d = new Date(initDt);
      if (!Number.isNaN(d.getTime())) {
        setInitialChargeDate(d.toISOString().slice(0, 10));
        setInitialChargeTime(d.toISOString().slice(11, 16));
      }
    } else {
      setInitialChargeDate(initDetails.payment_date || "");
      setInitialChargeTime(initDetails.payment_time || "");
    }
    setInitialChargeReceiptLink(
      data.initial_payment_receipt_link ||
        initDetails.payment_receipt_link ||
        initDetails.receipt_link ||
        ""
    );

    // Doctor collection charge details
    const docDetails = data.doctor_collection_charge_payment_details || {};
    setDoctorChargeMode(
      data.doctor_collection_charge_mode ||
        data.doctor_collection_payment_mode ||
        docDetails.payment_mode ||
        ""
    );
    const docAmt =
      data.doctor_collection_payment_amount != null
        ? data.doctor_collection_payment_amount
        : docDetails.payment_amount;
    setDoctorChargeAmount(
      docAmt !== undefined && docAmt !== null && String(docAmt) !== ""
        ? String(docAmt)
        : ""
    );
    setDoctorChargeTxnId(
      data.doctor_collection_payment_transaction_id ||
        docDetails.payment_transaction_id ||
        docDetails.transaction_id ||
        ""
    );
    const docDt =
      data.doctor_collection_payment_transaction_datetime ||
      docDetails.payment_transaction_datetime;
    if (docDt) {
      const d2 = new Date(docDt);
      if (!Number.isNaN(d2.getTime())) {
        setDoctorChargeDate(d2.toISOString().slice(0, 10));
        setDoctorChargeTime(d2.toISOString().slice(11, 16));
      }
    } else {
      setDoctorChargeDate(docDetails.payment_date || "");
      setDoctorChargeTime(docDetails.payment_time || "");
    }
    setDoctorChargeReceiptLink(
      data.doctor_collection_payment_receipt_link ||
        docDetails.payment_receipt_link ||
        docDetails.receipt_link ||
        ""
    );

    // Payment type
    const payType = data.payment_type || "";
    setCurrentPaymentType(payType);
    setSwitchEmiToPayLater(false);
    setIsEditingEmi(false);
    setEmiRemovalTarget("PAY_LATER");
    setSwitchPayLaterToEmi(false);
    setIsEditingPayLater(false);
    setPayLaterStatus(data.payment_status || "NOT-PAID");
    setPayLaterPaidAmount(
      data.paid_amount !== undefined && data.paid_amount !== null
        ? String(data.paid_amount)
        : "0"
    );
    setPayLaterRemovalTarget("EMI");
    const emiDetails = data.emi_payment_details || {};
    setEmiAmount(
      emiDetails.amount !== undefined && emiDetails.amount !== null
        ? String(emiDetails.amount)
        : ""
    );
    setEmiLoanId(emiDetails.loan_id ? String(emiDetails.loan_id) : "");
    setEmiDate(emiDetails.date ? String(emiDetails.date).slice(0, 10) : "");
  };

  useEffect(() => {
    const fetchLead = async () => {
      if (!id) {
        setIsLoading(false);
        return;
      }
      try {
        setIsLoading(true);
        const response = await (dispatch(getScellcareLead(id)) as any);
        const data = response?.data;
        if (data) {
          setLeadData(data);
          hydrateFromLead(data);

          // Fetch assigned sales executive packages for dropdown prices
          if (data.assigned_sales_executive) {
            try {
              const execRes: any = await (dispatch(
                getSalesExecutive(Number(data.assigned_sales_executive))
              ) as any);
              const execData = execRes?.data || {};
              const pkg =
                execData.payment_packages || execData.payment__packages || null;
              if (pkg) {
                setExecPackages({
                  emerald:
                    typeof pkg.emerald === "number"
                      ? pkg.emerald
                      : Number(pkg.emerald) || undefined,
                  sapphire:
                    typeof pkg.sapphire === "number"
                      ? pkg.sapphire
                      : Number(pkg.sapphire) || undefined,
                  diamond:
                    typeof pkg.diamond === "number"
                      ? pkg.diamond
                      : Number(pkg.diamond) || undefined,
                });
              }
            } catch {
              // ignore executive package lookup failure
            }
          }
        }
      } catch (error) {
        console.error("Failed to fetch lead:", error);
        toast.error("Failed to load payment details");
      } finally {
        setIsLoading(false);
      }
    };

    fetchLead();
  }, [id, dispatch]);

  const handleReceiptUpload = async (
    target: "initial" | "doctor",
    file: File
  ) => {
    const setUploading =
      target === "initial"
        ? setIsUploadingInitialReceipt
        : setIsUploadingDoctorReceipt;
    const setLink =
      target === "initial"
        ? setInitialChargeReceiptLink
        : setDoctorChargeReceiptLink;

    try {
      setUploading(true);
      const url = await uploadFile(file, "documents");
      setLink(url);
      toast.success("Receipt uploaded successfully");
    } catch (error: any) {
      toast.error(error?.message || "Failed to upload receipt");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Determine which sections actually changed compared to leadData
    const origPackage = leadData?.payment_package || "";
    const origPackageAmt =
      leadData?.package_amount !== undefined && leadData?.package_amount !== null
        ? String(leadData.package_amount)
        : "";
    const origFinalAmtRaw =
      leadData?.package_amount_requested !== undefined && leadData?.package_amount_requested !== null
        ? leadData.package_amount_requested
        : leadData?.package_amount;
    const origFinalAmt =
      origFinalAmtRaw !== undefined && origFinalAmtRaw !== null ? String(origFinalAmtRaw) : "";

    const origInitDetails =
      leadData?.initial_payment_details || leadData?.initial_collection_charge_payment_details || {};
    const origInitMode =
      leadData?.initial_payment_mode ||
      leadData?.initial_collection_charge_mode ||
      origInitDetails.payment_mode ||
      "";
    const origInitAmtRaw =
      leadData?.initial_payment_amount != null
        ? leadData.initial_payment_amount
        : origInitDetails.payment_amount;
    const origInitAmt =
      origInitAmtRaw !== undefined && origInitAmtRaw !== null && String(origInitAmtRaw) !== ""
        ? String(origInitAmtRaw)
        : "";
    const origInitTxnId =
      leadData?.initial_payment_transaction_id ||
      origInitDetails.payment_transaction_id ||
      origInitDetails.transaction_id ||
      "";
    const origInitDt =
      leadData?.initial_payment_transaction_datetime ||
      origInitDetails.payment_transaction_datetime;
    let origInitDate = origInitDetails.payment_date || "";
    let origInitTime = origInitDetails.payment_time || "";
    if (origInitDt) {
      const d = new Date(origInitDt);
      if (!Number.isNaN(d.getTime())) {
        origInitDate = d.toISOString().slice(0, 10);
        origInitTime = d.toISOString().slice(11, 16);
      }
    }
    const origInitReceipt =
      leadData?.initial_payment_receipt_link ||
      origInitDetails.payment_receipt_link ||
      origInitDetails.receipt_link ||
      "";

    const origDocDetails = leadData?.doctor_collection_charge_payment_details || {};
    const origDocMode =
      leadData?.doctor_collection_charge_mode ||
      leadData?.doctor_collection_payment_mode ||
      origDocDetails.payment_mode ||
      "";
    const origDocAmtRaw =
      leadData?.doctor_collection_payment_amount != null
        ? leadData.doctor_collection_payment_amount
        : origDocDetails.payment_amount;
    const origDocAmt =
      origDocAmtRaw !== undefined && origDocAmtRaw !== null && String(origDocAmtRaw) !== ""
        ? String(origDocAmtRaw)
        : "";
    const origDocTxnId =
      leadData?.doctor_collection_payment_transaction_id ||
      origDocDetails.payment_transaction_id ||
      origDocDetails.transaction_id ||
      "";
    const origDocDt =
      leadData?.doctor_collection_payment_transaction_datetime ||
      origDocDetails.payment_transaction_datetime;
    let origDocDate = origDocDetails.payment_date || "";
    let origDocTime = origDocDetails.payment_time || "";
    if (origDocDt) {
      const d2 = new Date(origDocDt);
      if (!Number.isNaN(d2.getTime())) {
        origDocDate = d2.toISOString().slice(0, 10);
        origDocTime = d2.toISOString().slice(11, 16);
      }
    }
    const origDocReceipt =
      leadData?.doctor_collection_payment_receipt_link ||
      origDocDetails.payment_receipt_link ||
      origDocDetails.receipt_link ||
      "";

    const packageChanged = packageType !== origPackage;
    const packageAmountChanged = packageAmount !== origPackageAmt;
    const finalAmountChanged = finalAmount !== origFinalAmt;
    const initialChanged =
      initialChargeMode !== origInitMode ||
      initialChargeAmount !== origInitAmt ||
      initialChargeTxnId !== origInitTxnId ||
      initialChargeDate !== origInitDate ||
      initialChargeTime !== origInitTime ||
      initialChargeReceiptLink !== origInitReceipt;
    const doctorChanged =
      doctorChargeMode !== origDocMode ||
      doctorChargeAmount !== origDocAmt ||
      doctorChargeTxnId !== origDocTxnId ||
      doctorChargeDate !== origDocDate ||
      doctorChargeTime !== origDocTime ||
      doctorChargeReceiptLink !== origDocReceipt;
    const origEmiDetails = leadData?.emi_payment_details || {};
    const origEmiAmt =
      origEmiDetails.amount !== undefined && origEmiDetails.amount !== null
        ? String(origEmiDetails.amount)
        : "";
    const origEmiLoanId = origEmiDetails.loan_id ? String(origEmiDetails.loan_id) : "";
    const origEmiDate = origEmiDetails.date ? String(origEmiDetails.date).slice(0, 10) : "";

    const emiDetailsChanged =
      isCurrentlyEmi &&
      !switchEmiToPayLater &&
      (emiAmount !== origEmiAmt ||
        emiLoanId.trim() !== origEmiLoanId ||
        emiDate !== origEmiDate);

    const payLaterEdited =
      isCurrentlyPayLater &&
      !switchPayLaterToEmi &&
      isEditingPayLater &&
      (payLaterStatus !== (leadData?.payment_status || "NOT-PAID") ||
        payLaterPaidAmount !==
          (leadData?.paid_amount !== undefined && leadData?.paid_amount !== null
            ? String(leadData.paid_amount)
            : "0"));

    const conversionChanged =
      (isCurrentlyPayLater && switchPayLaterToEmi) ||
      (isCurrentlyEmi && switchEmiToPayLater);

    if (
      (isCurrentlyPayLater && switchPayLaterToEmi && payLaterRemovalTarget === "EMI") ||
      (isCurrentlyEmi && !switchEmiToPayLater && emiDetailsChanged)
    ) {
      if (!emiAmount || Number(emiAmount) <= 0) {
        toast.error("Please enter a valid EMI amount.");
        return;
      }
      if (!emiLoanId.trim()) {
        toast.error("Please enter the EMI Loan ID.");
        return;
      }
      if (!emiDate) {
        toast.error("Please select the EMI Date.");
        return;
      }
    }
    if (initialChanged && initialChargeMode === "ONLINE") {
      if (!initialChargeAmount || Number(initialChargeAmount) <= 0) {
        toast.error("Please enter a valid Initial Payment amount.");
        return;
      }
      if (!initialChargeTxnId.trim()) {
        toast.error("Please enter Initial Payment Transaction ID.");
        return;
      }
      if (!initialChargeDate || !initialChargeTime) {
        toast.error("Please enter Initial Payment Date and Time.");
        return;
      }
    }
    if (doctorChanged && doctorChargeMode === "ONLINE") {
      if (!doctorChargeAmount || Number(doctorChargeAmount) <= 0) {
        toast.error("Please enter a valid Doctor Collection Charge amount.");
        return;
      }
      if (!doctorChargeTxnId.trim()) {
        toast.error("Please enter Doctor Collection Transaction ID.");
        return;
      }
      if (!doctorChargeDate || !doctorChargeTime) {
        toast.error("Please enter Doctor Collection Date and Time.");
        return;
      }
    }
    if (isNegativeRemaining) {
      toast.error("Remaining amount cannot be less than ₹0.");
      return;
    }
    if (isInitialLowered) {
      toast.error(
        `Initial payment amount cannot be less than ₹${originalInitialAmount.toLocaleString("en-IN")}.`
      );
      return;
    }
    if (isDoctorLowered) {
      toast.error(
        `Doctor collection charge amount cannot be less than ₹${originalDoctorAmount.toLocaleString("en-IN")}.`
      );
      return;
    }
    if (exceedsOriginalRemaining) {
      toast.error(
        `Remaining amount (₹${previewRemaining.toLocaleString("en-IN")}) cannot be greater than the current remaining amount (₹${originalRemaining.toLocaleString("en-IN")}).`
      );
      return;
    }

    setIsSaving(true);
    try {
      const payload: Record<string, any> = {};

      if (packageChanged && packageType) {
        payload.payment_package = packageType;
      }
      if (packageAmountChanged && packageAmount !== "") {
        payload.package_amount = Number(packageAmount);
      }
      if (finalAmountChanged && finalAmount !== "") {
        payload.package_amount_requested = Number(finalAmount);
      }

      if (initialChanged) {
        if (initialChargeMode === "CASH") {
          const amt =
            initialChargeAmount.trim() && Number(initialChargeAmount) > 0
              ? Number(initialChargeAmount)
              : undefined;
          payload.initial_payment_mode = "CASH";
          payload.initial_payment_details = {
            payment_mode: "CASH",
            ...(amt != null ? { payment_amount: amt } : {}),
          };
        } else if (initialChargeMode) {
          payload.initial_payment_mode = initialChargeMode;
          payload.initial_payment_details = {
            payment_mode: initialChargeMode,
            ...(initialChargeAmount.trim() ? { payment_amount: Number(initialChargeAmount) } : {}),
            ...(initialChargeTxnId.trim()
              ? { payment_transaction_id: initialChargeTxnId.trim() }
              : {}),
            ...(initialChargeDate && initialChargeTime
              ? { payment_transaction_datetime: `${initialChargeDate}T${initialChargeTime}:00.000Z` }
              : initialChargeDate
                ? { payment_transaction_datetime: `${initialChargeDate}T00:00:00.000Z` }
                : {}),
            ...(initialChargeReceiptLink ? { payment_receipt_link: initialChargeReceiptLink } : {}),
          };
        }
      }

      if (doctorChanged) {
        if (doctorChargeMode === "CASH") {
          const amt =
            doctorChargeAmount.trim() && Number(doctorChargeAmount) > 0
              ? Number(doctorChargeAmount)
              : undefined;
          payload.doctor_collection_charge_mode = "CASH";
          payload.doctor_collection_charge_payment_details = {
            payment_mode: "CASH",
            ...(amt != null ? { payment_amount: amt } : {}),
          };
        } else if (doctorChargeMode) {
          payload.doctor_collection_charge_mode = doctorChargeMode;
          payload.doctor_collection_charge_payment_details = {
            payment_mode: doctorChargeMode,
            ...(doctorChargeAmount.trim() ? { payment_amount: Number(doctorChargeAmount) } : {}),
            ...(doctorChargeTxnId.trim()
              ? { payment_transaction_id: doctorChargeTxnId.trim() }
              : {}),
            ...(doctorChargeDate && doctorChargeTime
              ? { payment_transaction_datetime: `${doctorChargeDate}T${doctorChargeTime}:00.000Z` }
              : doctorChargeDate
                ? { payment_transaction_datetime: `${doctorChargeDate}T00:00:00.000Z` }
                : {}),
            ...(doctorChargeReceiptLink ? { payment_receipt_link: doctorChargeReceiptLink } : {}),
          };
        }
      }

      if (isCurrentlyPayLater && switchPayLaterToEmi) {
        if (payLaterRemovalTarget === "EMI") {
          const emiAmt = Number(emiAmount);
          payload.payment_type = "PAID_VIA_EMI";
          payload.payment_status = previewRemaining === 0 ? "PAID" : "PARTIALLY_PAID";
          payload.paid_amount = emiAmt;
          payload.emi_payment_details = {
            amount: emiAmt,
            loan_id: emiLoanId.trim(),
            date: emiDate,
          };
        } else {
          payload.payment_type = null;
          payload.payment_status = previewRemaining === 0 ? "PAID" : "NOT-PAID";
        }
      } else if (isCurrentlyEmi && switchEmiToPayLater) {
        payload.paid_amount = 0;
        payload.emi_payment_details = null;
        if (emiRemovalTarget === "PAY_LATER") {
          payload.payment_type = "PAY_LATER";
          payload.payment_status = previewRemaining === 0 ? "PAID" : "NOT-PAID";
        } else {
          payload.payment_type = null;
          payload.payment_status = previewRemaining === 0 ? "PAID" : "NOT-PAID";
        }
      } else if (emiDetailsChanged) {
        const emiAmt = Number(emiAmount);
        payload.payment_status = previewRemaining === 0 ? "PAID" : "PARTIALLY_PAID";
        payload.paid_amount = emiAmt;
        payload.emi_payment_details = {
          amount: emiAmt,
          loan_id: emiLoanId.trim(),
          date: emiDate,
        };
      } else if (payLaterEdited) {
        payload.payment_status = payLaterStatus;
        payload.paid_amount = Number(payLaterPaidAmount || 0);
      }

      if (
        conversionChanged ||
        emiDetailsChanged ||
        payLaterEdited ||
        packageChanged ||
        packageAmountChanged ||
        finalAmountChanged ||
        initialChanged ||
        doctorChanged
      ) {
        if (!hasOriginalRemaining || previewRemaining !== originalRemaining) {
          payload.remaining_amount = previewRemaining;
        }
      }

      if (Object.keys(payload).length === 0) {
        toast.info("No changes to save.");
        return;
      }

      console.log("Edit Payment Payload:", payload);
      const response = await (dispatch(clientUpdateScellcareLead(id!, payload)) as any);
      toast.success(response?.meta?.message || "Payment details updated successfully.");
      navigate(`/scellcare/workflow/${id}/payment`);
    } catch (error: any) {
      console.error("Failed to update payment details:", error);
      toast.error(error?.message || "Failed to update payment details.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const parsedFinal = Number(finalAmount || 0);
  const parsedInitial = Number(initialChargeAmount || 0);
  const parsedDoctor = Number(doctorChargeAmount || 0);
  const isCurrentlyEmi = currentPaymentType === "PAID_VIA_EMI";
  const isCurrentlyPayLater = currentPaymentType === "PAY_LATER";
  const existingPaidAmount = Number(
    isCurrentlyEmi
      ? leadData?.emi_payment_details?.amount ?? leadData?.paid_amount ?? 0
      : leadData?.paid_amount ?? 0
  );
  const effectivePaidDeduction =
    isCurrentlyEmi && switchEmiToPayLater
      ? 0
      : isCurrentlyEmi && !switchEmiToPayLater
        ? Number(emiAmount || 0)
        : isCurrentlyPayLater && switchPayLaterToEmi && payLaterRemovalTarget === "EMI"
          ? existingPaidAmount + Number(emiAmount || 0)
          : isCurrentlyPayLater && !switchPayLaterToEmi && isEditingPayLater
            ? Number(payLaterPaidAmount || 0)
            : existingPaidAmount;
  const rawRemaining =
    parsedFinal - parsedInitial - parsedDoctor - effectivePaidDeduction;
  const isNegativeRemaining = rawRemaining < 0;
  const previewRemaining = rawRemaining;
  const hasOriginalRemaining =
    leadData?.remaining_amount !== undefined &&
    leadData?.remaining_amount !== null &&
    String(leadData?.remaining_amount) !== "";
  const originalRemaining = hasOriginalRemaining
    ? Number(leadData.remaining_amount)
    : previewRemaining;
  const isPackageChanged = packageType !== (leadData?.payment_package || "");
  const originalInitialAmount = Number(
    leadData?.initial_payment_amount ??
      leadData?.initial_payment_details?.payment_amount ??
      leadData?.initial_collection_charge_payment_details?.payment_amount ??
      0
  );
  const originalDoctorAmount = Number(
    leadData?.doctor_collection_payment_amount ??
      leadData?.doctor_collection_charge_payment_details?.payment_amount ??
      0
  );
  const isInitialLowered = parsedInitial < originalInitialAmount;
  const isDoctorLowered = parsedDoctor < originalDoctorAmount;
  const exceedsOriginalRemaining =
    hasOriginalRemaining &&
    !isPackageChanged &&
    !(isCurrentlyEmi && switchEmiToPayLater) &&
    previewRemaining > originalRemaining;

  return (
    <div className="container mx-auto max-w-5xl p-3 sm:p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => navigate(`/scellcare/workflow/${id}/payment`)}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-foreground">
              Edit Payment Details
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              {leadData?.mother_name ? `Client: ${leadData.mother_name}` : "Update package, charges & payment mode"}
              {leadData?.client_unique_id ? ` • ${leadData.client_unique_id}` : ""}
            </p>
          </div>
        </div>
        {currentPaymentType && (
          <Badge variant="outline" className="w-fit text-xs sm:text-sm">
            Current Payment Type: {currentPaymentType}
          </Badge>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 1. Package Type & Negotiation Amount */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Package className="h-5 w-5 text-primary" />
              Package & Negotiation Details
            </CardTitle>
            <CardDescription>
              Update the selected package tier and negotiated amount.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="packageType" className="font-semibold">
                Package Type
              </Label>
              <Select
                value={packageType}
                onValueChange={(val) => {
                  setPackageType(val);
                  const pkgPrice = execPackages?.[val as "emerald" | "sapphire" | "diamond"];
                  if (pkgPrice !== undefined) {
                    setPackageAmount(String(pkgPrice));
                  }
                }}
              >
                <SelectTrigger id="packageType" className="h-9">
                  <SelectValue placeholder="Select package type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="emerald">
                    💎 Emerald
                    {execPackages?.emerald !== undefined
                      ? ` — ₹${Number(execPackages.emerald).toLocaleString("en-IN")}`
                      : ""}
                  </SelectItem>
                  <SelectItem value="sapphire">
                    💠 Sapphire
                    {execPackages?.sapphire !== undefined
                      ? ` — ₹${Number(execPackages.sapphire).toLocaleString("en-IN")}`
                      : ""}
                  </SelectItem>
                  <SelectItem value="diamond">
                    💎 Diamond
                    {execPackages?.diamond !== undefined
                      ? ` — ₹${Number(execPackages.diamond).toLocaleString("en-IN")}`
                      : ""}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="packageAmount" className="font-semibold">
                Package Amount (₹)
              </Label>
              <div className="relative">
                <IndianRupee className="h-4 w-4 text-muted-foreground absolute left-3 top-2.5" />
                <Input
                  id="packageAmount"
                  type="number"
                  value={packageAmount}
                  readOnly
                  disabled
                  placeholder="Package amount"
                  className="h-9 pl-8 bg-muted/50"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="finalAmount" className="font-semibold">
                Final Amount (₹)
              </Label>
              <div className="relative">
                <IndianRupee className="h-4 w-4 text-muted-foreground absolute left-3 top-2.5" />
                <Input
                  id="finalAmount"
                  type="number"
                  min="0"
                  value={finalAmount}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val !== "") {
                      const nextRemaining =
                        Number(val) - parsedInitial - parsedDoctor - (
                          isCurrentlyEmi && switchEmiToPayLater
                            ? 0
                            : isCurrentlyEmi && !switchEmiToPayLater
                              ? Number(emiAmount || 0)
                              : isCurrentlyPayLater && switchPayLaterToEmi && payLaterRemovalTarget === "EMI"
                                ? existingPaidAmount + Number(emiAmount || 0)
                                : existingPaidAmount
                        );
                      if (
                        hasOriginalRemaining &&
                        !isPackageChanged &&
                        !(isCurrentlyEmi && switchEmiToPayLater) &&
                        nextRemaining > originalRemaining
                      ) {
                        return;
                      }
                    }
                    setFinalAmount(val);
                  }}
                  placeholder="Enter final amount"
                  className="h-9 pl-8"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 2. Initial Payment (Collection Charge) */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <CreditCard className="h-5 w-5 text-primary" />
              Initial Payment Details
            </CardTitle>
            <CardDescription>
              Modify initial collection payment mode, amount, transaction details, and receipt.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label className="font-semibold">Payment Mode</Label>
              <Select
                value={initialChargeMode}
                onValueChange={(val) => {
                  setInitialChargeMode(val);
                  if (val !== "ONLINE") {
                    setInitialChargeTxnId("");
                    setInitialChargeDate("");
                    setInitialChargeTime("");
                    setInitialChargeReceiptLink("");
                  }
                }}
              >
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="Select mode" />
                </SelectTrigger>
                <SelectContent>
                  {CHARGE_MODES.map((m) => (
                    <SelectItem key={m.value} value={m.value}>
                      {m.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {(initialChargeMode === "CASH" || initialChargeMode === "ONLINE") && (
              <div className="space-y-2">
                <Label className="font-semibold">Amount (₹)</Label>
                <Input
                  type="number"
                  min={originalInitialAmount}
                  value={initialChargeAmount}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val !== "") {
                      const nextRemaining =
                        parsedFinal - Number(val) - parsedDoctor - effectivePaidDeduction;
                      if (nextRemaining < 0) return;
                    }
                    setInitialChargeAmount(val);
                  }}
                  placeholder="Enter amount"
                  className={`h-9 ${isInitialLowered ? "border-red-500" : ""}`}
                />
                {isInitialLowered && (
                  <p className="text-xs text-red-600">
                    Cannot be less than ₹{originalInitialAmount.toLocaleString("en-IN")}
                  </p>
                )}
              </div>
            )}

            {initialChargeMode === "ONLINE" && (
              <>
                <div className="space-y-2">
                  <Label className="font-semibold">
                    Transaction ID <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    value={initialChargeTxnId}
                    onChange={(e) => setInitialChargeTxnId(e.target.value)}
                    placeholder="Enter transaction ID"
                    className="h-9"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="font-semibold">
                    Payment Date <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    type="date"
                    value={initialChargeDate}
                    onChange={(e) => setInitialChargeDate(e.target.value)}
                    className="h-9"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="font-semibold">
                    Payment Time <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    type="time"
                    value={initialChargeTime}
                    onChange={(e) => setInitialChargeTime(e.target.value)}
                    className="h-9"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="font-semibold">Receipt</Label>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isUploadingInitialReceipt}
                      onClick={() => {
                        const input = document.createElement("input");
                        input.type = "file";
                        input.accept = "image/*,.pdf";
                        input.onchange = (ev) => {
                          const file = (ev.target as HTMLInputElement).files?.[0];
                          if (file) handleReceiptUpload("initial", file);
                        };
                        input.click();
                      }}
                      className="h-9 flex-1 gap-1.5"
                    >
                      {isUploadingInitialReceipt ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Upload className="h-4 w-4" />
                      )}
                      {initialChargeReceiptLink ? "Re-upload" : "Upload"}
                    </Button>
                    {initialChargeReceiptLink && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-9"
                        onClick={() => window.open(initialChargeReceiptLink, "_blank", "noopener,noreferrer")}
                        title="View receipt"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* 3. Doctor Collection Charges */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Stethoscope className="h-5 w-5 text-primary" />
              Doctor Collection Charges
            </CardTitle>
            <CardDescription>
              Modify doctor collection charge mode, amount, transaction details, and receipt.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label className="font-semibold">Payment Mode</Label>
              <Select
                value={doctorChargeMode}
                onValueChange={(val) => {
                  setDoctorChargeMode(val);
                  if (val !== "ONLINE") {
                    setDoctorChargeTxnId("");
                    setDoctorChargeDate("");
                    setDoctorChargeTime("");
                    setDoctorChargeReceiptLink("");
                  }
                }}
              >
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="Select mode" />
                </SelectTrigger>
                <SelectContent>
                  {CHARGE_MODES.map((m) => (
                    <SelectItem key={m.value} value={m.value}>
                      {m.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {(doctorChargeMode === "CASH" || doctorChargeMode === "ONLINE") && (
              <div className="space-y-2">
                <Label className="font-semibold">Amount (₹)</Label>
                <Input
                  type="number"
                  min={originalDoctorAmount}
                  value={doctorChargeAmount}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val !== "") {
                      const nextRemaining =
                        parsedFinal - parsedInitial - Number(val) - effectivePaidDeduction;
                      if (nextRemaining < 0) return;
                    }
                    setDoctorChargeAmount(val);
                  }}
                  placeholder="Enter amount"
                  className={`h-9 ${isDoctorLowered ? "border-red-500" : ""}`}
                />
                {isDoctorLowered && (
                  <p className="text-xs text-red-600">
                    Cannot be less than ₹{originalDoctorAmount.toLocaleString("en-IN")}
                  </p>
                )}
              </div>
            )}

            {doctorChargeMode === "ONLINE" && (
              <>
                <div className="space-y-2">
                  <Label className="font-semibold">
                    Transaction ID <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    value={doctorChargeTxnId}
                    onChange={(e) => setDoctorChargeTxnId(e.target.value)}
                    placeholder="Enter transaction ID"
                    className="h-9"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="font-semibold">
                    Payment Date <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    type="date"
                    value={doctorChargeDate}
                    onChange={(e) => setDoctorChargeDate(e.target.value)}
                    className="h-9"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="font-semibold">
                    Payment Time <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    type="time"
                    value={doctorChargeTime}
                    onChange={(e) => setDoctorChargeTime(e.target.value)}
                    className="h-9"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="font-semibold">Receipt</Label>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isUploadingDoctorReceipt}
                      onClick={() => {
                        const input = document.createElement("input");
                        input.type = "file";
                        input.accept = "image/*,.pdf";
                        input.onchange = (ev) => {
                          const file = (ev.target as HTMLInputElement).files?.[0];
                          if (file) handleReceiptUpload("doctor", file);
                        };
                        input.click();
                      }}
                      className="h-9 flex-1 gap-1.5"
                    >
                      {isUploadingDoctorReceipt ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Upload className="h-4 w-4" />
                      )}
                      {doctorChargeReceiptLink ? "Re-upload" : "Upload"}
                    </Button>
                    {doctorChargeReceiptLink && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-9"
                        onClick={() => window.open(doctorChargeReceiptLink, "_blank", "noopener,noreferrer")}
                        title="View receipt"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* 4. Payment Mode Change (EMI <-> Pay Later) */}
        {isCurrentlyEmi && (
          <Card className={switchEmiToPayLater ? "border-primary/60 bg-primary/5" : ""}>
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                    <RefreshCw className="h-5 w-5 text-primary" />
                    EMI Details &amp; Conversion
                  </CardTitle>
                  <CardDescription>
                    Edit EMI details below or enable Remove EMI to switch to Pay Later or Initial Payment.
                  </CardDescription>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  {!switchEmiToPayLater && (
                    <Button
                      type="button"
                      variant={isEditingEmi ? "default" : "outline"}
                      size="sm"
                      onClick={() => setIsEditingEmi((prev) => !prev)}
                      className="h-8"
                    >
                      {isEditingEmi ? "Done Editing" : "Edit EMI"}
                    </Button>
                  )}
                  <div className="flex items-center gap-2">
                    <Label htmlFor="switchEmiToPayLater" className="text-xs sm:text-sm font-medium cursor-pointer">
                      Remove EMI
                    </Label>
                    <Switch
                      id="switchEmiToPayLater"
                      checked={switchEmiToPayLater}
                      onCheckedChange={(checked) => {
                        setSwitchEmiToPayLater(checked);
                        if (checked) setIsEditingEmi(false);
                      }}
                    />
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-0 space-y-4">
              {!switchEmiToPayLater ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="editEmiAmount" className="font-semibold">
                      EMI Amount (₹) <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="editEmiAmount"
                      type="number"
                      min="0"
                      value={emiAmount}
                      disabled={!isEditingEmi}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val !== "") {
                          const nextRemaining =
                            parsedFinal - parsedInitial - parsedDoctor - Number(val);
                          if (nextRemaining < 0) return;
                        }
                        setEmiAmount(val);
                      }}
                      placeholder="Enter EMI amount"
                      className="h-9"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="editEmiLoanId" className="font-semibold">
                      Loan ID <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="editEmiLoanId"
                      value={emiLoanId}
                      disabled={!isEditingEmi}
                      onChange={(e) => setEmiLoanId(e.target.value)}
                      placeholder="Enter loan ID"
                      className="h-9"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="editEmiDate" className="font-semibold">
                      EMI Date <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="editEmiDate"
                      type="date"
                      value={emiDate}
                      disabled={!isEditingEmi}
                      onChange={(e) => setEmiDate(e.target.value)}
                      className="h-9"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <Label className="font-semibold text-sm">After Removing EMI</Label>
                  <Select
                    value={emiRemovalTarget}
                    onValueChange={(val) =>
                      setEmiRemovalTarget(val as "PAY_LATER" | "INITIAL_PAYMENT")
                    }
                  >
                    <SelectTrigger className="h-9 max-w-xs">
                      <SelectValue placeholder="Select option" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PAY_LATER">Convert to Pay Later</SelectItem>
                      <SelectItem value="INITIAL_PAYMENT">Use Initial Payment (Clear EMI)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {isCurrentlyPayLater && (
          <Card className={switchPayLaterToEmi ? "border-primary/60 bg-primary/5" : ""}>
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                    <RefreshCw className="h-5 w-5 text-primary" />
                    Pay Later Details &amp; Conversion
                  </CardTitle>
                  <CardDescription>
                    Current payment type is Pay Later. Enable Remove Pay Later to switch to EMI or Initial Payment.
                  </CardDescription>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  {!switchPayLaterToEmi && (
                    <Button
                      type="button"
                      variant={isEditingPayLater ? "default" : "outline"}
                      size="sm"
                      onClick={() => setIsEditingPayLater((prev) => !prev)}
                      className="h-8"
                    >
                      {isEditingPayLater ? "Done Editing" : "Edit Pay Later"}
                    </Button>
                  )}
                  <div className="flex items-center gap-2">
                    <Label htmlFor="switchPayLaterToEmi" className="text-xs sm:text-sm font-medium cursor-pointer">
                      Remove Pay Later
                    </Label>
                    <Switch
                      id="switchPayLaterToEmi"
                      checked={switchPayLaterToEmi}
                      onCheckedChange={(checked) => {
                        setSwitchPayLaterToEmi(checked);
                        if (checked) setIsEditingPayLater(false);
                      }}
                    />
                  </div>
                </div>
              </div>
            </CardHeader>
            {!switchPayLaterToEmi && isEditingPayLater && (
              <CardContent className="pt-0">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="font-semibold">Payment Status</Label>
                    <Select value={payLaterStatus} onValueChange={setPayLaterStatus}>
                      <SelectTrigger className="h-9">
                        <SelectValue placeholder="Select payment status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="NOT-PAID">NOT-PAID</SelectItem>
                        <SelectItem value="PARTIALLY_PAID">PARTIALLY_PAID</SelectItem>
                        <SelectItem value="PAID">PAID</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="font-semibold">Paid Amount (₹)</Label>
                    <Input
                      type="number"
                      min="0"
                      value={payLaterPaidAmount}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val !== "") {
                          const nextRemaining =
                            parsedFinal - parsedInitial - parsedDoctor - Number(val);
                          if (nextRemaining < 0) return;
                        }
                        setPayLaterPaidAmount(val);
                      }}
                      placeholder="Enter paid amount"
                      className="h-9"
                    />
                  </div>
                </div>
              </CardContent>
            )}
            {switchPayLaterToEmi && (
              <CardContent className="pt-0 space-y-4">
                <div className="space-y-2">
                  <Label className="font-semibold text-sm">After Removing Pay Later</Label>
                  <Select
                    value={payLaterRemovalTarget}
                    onValueChange={(val) =>
                      setPayLaterRemovalTarget(val as "EMI" | "INITIAL_PAYMENT")
                    }
                  >
                    <SelectTrigger className="h-9 max-w-xs">
                      <SelectValue placeholder="Select option" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="EMI">Convert to EMI</SelectItem>
                      <SelectItem value="INITIAL_PAYMENT">Use Initial Payment (Clear Pay Later)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {payLaterRemovalTarget === "EMI" && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="emiAmount" className="font-semibold">
                        EMI Amount (₹) <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="emiAmount"
                        type="number"
                        min="0"
                        value={emiAmount}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val !== "") {
                            const nextRemaining =
                              parsedFinal -
                              parsedInitial -
                              parsedDoctor -
                              (existingPaidAmount + Number(val));
                            if (nextRemaining < 0) return;
                          }
                          setEmiAmount(val);
                        }}
                        placeholder="Enter EMI amount"
                        className="h-9"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="emiLoanId" className="font-semibold">
                        Loan ID <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="emiLoanId"
                        value={emiLoanId}
                        onChange={(e) => setEmiLoanId(e.target.value)}
                        placeholder="Enter loan ID"
                        className="h-9"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="emiDate" className="font-semibold">
                        EMI Date <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="emiDate"
                        type="date"
                        value={emiDate}
                        onChange={(e) => setEmiDate(e.target.value)}
                        className="h-9"
                      />
                    </div>
                  </div>
                )}
              </CardContent>
            )}
          </Card>
        )}

        {/* Remaining Amount */}
        <Card className={(exceedsOriginalRemaining || isNegativeRemaining) ? "border-red-500 bg-red-50/40 dark:bg-red-950/10" : "bg-muted/30"}>
          <CardContent className="p-4 space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-foreground">Remaining Amount</p>
                <p className="text-xs text-muted-foreground">
                  {isCurrentlyEmi && switchEmiToPayLater
                    ? `Final Amount − Initial Payment − Doctor Collection Charges (EMI ₹${existingPaidAmount.toLocaleString("en-IN")} reversed to Pay Later)`
                    : effectivePaidDeduction > 0
                      ? `Final Amount − Initial Payment − Doctor Collection Charges − Paid Amount (₹${effectivePaidDeduction.toLocaleString("en-IN")})`
                      : "Final Amount − Initial Payment − Doctor Collection Charges"}
                </p>
              </div>
              <div className="text-right">
                <p className={`text-lg sm:text-xl font-bold ${(exceedsOriginalRemaining || isNegativeRemaining) ? "text-red-600" : "text-primary"}`}>
                  {previewRemaining < 0 ? `-₹${Math.abs(previewRemaining).toLocaleString("en-IN")}` : `₹${previewRemaining.toLocaleString("en-IN")}`}
                </p>
                {hasOriginalRemaining && (
                  <p className="text-xs text-muted-foreground">
                    Current Remaining: ₹{originalRemaining.toLocaleString("en-IN")}
                  </p>
                )}
              </div>
            </div>
            {isNegativeRemaining && (
              <p className="text-xs sm:text-sm text-red-600 font-medium">
                Remaining amount cannot be less than ₹0.
              </p>
            )}
            {exceedsOriginalRemaining && (
              <p className="text-xs sm:text-sm text-red-600 font-medium">
                Remaining amount cannot exceed the current remaining amount (₹{originalRemaining.toLocaleString("en-IN")}).
              </p>
            )}
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate(`/scellcare/workflow/${id}/payment`)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              hydrateFromLead(leadData);
              toast.info("Reset to original record details");
            }}
            disabled={!leadData}
            className="gap-2"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </Button>
          <Button type="submit" disabled={isSaving || exceedsOriginalRemaining || isNegativeRemaining || isInitialLowered || isDoctorLowered} className="gap-2">
            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Changes
          </Button>
        </div>
      </form>
    </div>
  );
}
