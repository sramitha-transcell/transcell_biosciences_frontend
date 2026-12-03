import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/redux/store";
import { getProcedureCase, updateProcedureCase, getTransvidhanHospital, listPregenPaymentTypes } from "@/redux/Action/action";
import { ArrowLeft, Save, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ProcedureStepHeader } from "./ProcedureStepHeader";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { uploadFile } from "@/services/api/fileUpload";
import { toast } from "sonner";

export default function ProcedurePayment() {
  const navigate = useNavigate();
  const { id: caseId } = useParams<{ id: string }>();
  const dispatch = useDispatch<AppDispatch>();

  const { selected: caseData } = useSelector((s: RootState) => s.procedure);
  const { user: reduxUser } = useSelector((s: RootState) => (s as any).auth || { user: null });

  const [selectedPackageId, setSelectedPackageId] = useState<number | null>(null);
  const [finalAmount, setFinalAmount] = useState<number | null>(null);
  const [partialAmount, setPartialAmount] = useState<number | null>(null);
  const [paymentType, setPaymentType] = useState<"FULL_PAYMENT" | "PARTIAL_PAYMENT" | "PAY_LATER" | "">("");
  const [paymentMode, setPaymentMode] = useState<"CASH" | "ONLINE" | "">("");
  const [onlineMode, setOnlineMode] = useState<"UPI" | "NET_BANKING" | "CREDIT_CARD" | "DEBIT_CARD" | "">("");
  const [transactionId, setTransactionId] = useState<string>("");
  const [transactionDate, setTransactionDate] = useState<string>("");
  const [transactionTime, setTransactionTime] = useState<string>("");
  const [transactionStatus, setTransactionStatus] = useState<"SUCCESS" | "PENDING" | "FAILED" | "">("");
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptName, setReceiptName] = useState<string>("");
  const [receiptLink, setReceiptLink] = useState<string>("");
  const [transactionNotes, setTransactionNotes] = useState<string>("");
  const [cashRemarks, setCashRemarks] = useState<string>("");
  const [hospitalData, setHospitalData] = useState<any>(null);

  const [activePaymentTypes, setActivePaymentTypes] = useState([
    {
      id: 1,
      payment_type_name: "TRAN-CD34+",
      description: "Processing Cost",
      amount: 800000,
    },
    {
      id: 2,
      payment_type_name: "TRAN-TCR alpha / Beta T cell Depletion",
      description: "Processing Cost",
      amount: 1000000,
    }
  ]);

  const createdByRole = ((caseData as any)?.created_by_role || (caseData as any)?.source || "").toUpperCase();
  const isCreatedByAdminOrTech = createdByRole === "ADMIN" || createdByRole === "TRANSVIDHAN_TECHNICAL";

  const userRole = useMemo(() => {
    const fromRedux = (reduxUser as any)?.role;
    const normalize = (role: any) => {
      if (!role) return "";
      if (typeof role === "string") return role;
      if (typeof role === "object") return role.code || role.name || "";
      return "";
    };
    const roleFromRedux = normalize(fromRedux);
    if (roleFromRedux) return roleFromRedux;
    try {
      const storedUser = localStorage.getItem("auth_user") || sessionStorage.getItem("auth_user");
      if (!storedUser) return "";
      const parsed = JSON.parse(storedUser);
      return normalize(parsed?.role);
    } catch {
      return "";
    }
  }, [reduxUser]);

  const canOverrideAmount = isCreatedByAdminOrTech && (userRole === "ADMIN" || userRole === "MASTER" || userRole === "TRANSVIDHAN_TECHNICAL");

  useEffect(() => {
    const fetchHospital = async () => {
      const createdById = (caseData as any)?.created_by_id;

      let hospitalIdToFetch = null;
      if (userRole === "TRANSVIDHAN_HOSPITAL" && reduxUser?._id) {
        hospitalIdToFetch = reduxUser._id;
      } else if (!isCreatedByAdminOrTech && createdById) {
        hospitalIdToFetch = createdById;
      }

      if (hospitalIdToFetch) {
        try {
          const res = await dispatch(getTransvidhanHospital(hospitalIdToFetch) as any);
          if (res?.data) {
            setHospitalData(res.data);
          }
        } catch (err) {
          console.error("Failed to fetch hospital details", err);
        }
      }
    };
    if (caseData) {
      fetchHospital();
    }
  }, [caseData, dispatch, userRole, reduxUser, isCreatedByAdminOrTech]);

  useEffect(() => {
    if (isCreatedByAdminOrTech) {
      const fetchPaymentTypes = async () => {
        try {
          const res: any = await dispatch(listPregenPaymentTypes({ category_type: "Procedure", page_no: 1, per_page: 100 }) as any);
          if (res?.meta?.status && res.data) {
            setActivePaymentTypes(prev => prev.map(pt => {
              const matched = res.data.find((a: any) => a.payment_type_name === pt.payment_type_name);
              return matched ? { ...pt, amount: Number(matched.amount || pt.amount) } : pt;
            }));
          }
        } catch (error) {
          console.error("Failed to fetch procedure payment types", error);
        }
      };
      fetchPaymentTypes();
    }
  }, [dispatch, isCreatedByAdminOrTech]);

  const selectedRow = useMemo(() => {
    if (!selectedPackageId) return null;
    return activePaymentTypes.find((r) => r.id === selectedPackageId) || null;
  }, [activePaymentTypes, selectedPackageId]);

  const selectedPrice = useMemo(() => {
    if (!selectedRow) return 0;
    if (isCreatedByAdminOrTech) {
      return Number(selectedRow.amount || 0);
    } else if (hospitalData) {
      if (selectedRow.id === 1) return Number(hospitalData.cd34_actual_amount || 0);
      if (selectedRow.id === 2) return Number(hospitalData.tcr_actual_amount || 0);
    }
    return Number(selectedRow.amount || 0);
  }, [selectedRow, isCreatedByAdminOrTech, hospitalData]);

  // Sync default finalAmount when a package is selected or hospital data arrives
  useEffect(() => {
    if (!(caseData as any)?.payment_final_amount) {
      if (selectedPackageId) {
        let defaultFinal = selectedPrice;
        if (!isCreatedByAdminOrTech && hospitalData) {
          if (selectedPackageId === 1) defaultFinal = Number(hospitalData.cd34_final_amount || selectedPrice);
          else if (selectedPackageId === 2) defaultFinal = Number(hospitalData.tcr_final_amount || selectedPrice);
        }
        setFinalAmount(defaultFinal);
      }
    }
  }, [selectedPrice, caseData, isCreatedByAdminOrTech, hospitalData, selectedPackageId]);

  const isInitialPaymentDone = useMemo(() => {
    const step = (caseData as any)?.enrollment_step as string | undefined;
    const doneSteps = new Set([
      "work-orders",
      "sample-tracking",
      "sample-processing",
      "product-shipment",
      "follow-up-1",
      "follow-up-2",
      "follow-up-3",
      "completed",
    ]);
    const hasPackage = Boolean((caseData as any)?.payment_package_id);
    const hasPaymentType = Boolean((caseData as any)?.payment_type);
    return (hasPackage || hasPaymentType) && (!!step ? doneSteps.has(step) : false);
  }, [caseData]);

  const isPaymentFullyPaid = useMemo(() => {
    return (caseData as any)?.payment_status === "PAID" || (caseData as any)?.fully_paid === true;
  }, [caseData]);

  const isSampleReceivedDone = useMemo(() => {
    const status = (caseData as any)?.status;
    const step = (caseData as any)?.enrollment_step;
    const downstreamSteps = [
      "sample-processing",
      "product-shipment",
      "follow-up-1",
      "follow-up-2",
      "follow-up-3",
      "completed"
    ];
    return downstreamSteps.includes(step) || downstreamSteps.includes(status);
  }, [caseData]);

  const isFormComplete = useMemo(() => {
    if (!isInitialPaymentDone) {
      if (!selectedPackageId) return false;
      if (!finalAmount) return false;
    }
    if (!paymentType) return false;

    // PAY_LATER: no payment mode or amount needed
    if (paymentType === "PAY_LATER") return true;

    // FULL_PAYMENT / PARTIAL_PAYMENT: need payment mode
    if (!paymentMode) return false;

    // PARTIAL_PAYMENT: need a valid partial amount
    if (paymentType === "PARTIAL_PAYMENT") {
      const maxAmount = isInitialPaymentDone ? Number((caseData as any)?.pending_amount || 0) : (finalAmount ?? selectedPrice);
      if (!partialAmount || partialAmount <= 0 || partialAmount >= maxAmount) return false;
    }

    if (paymentMode === "CASH") return true;
    // ONLINE: required fields
    return Boolean(transactionId.trim() && transactionDate && transactionTime);
  }, [isInitialPaymentDone, caseData, paymentType, paymentMode, transactionDate, transactionId, transactionTime, finalAmount, partialAmount, selectedPrice, selectedPackageId]);

  useEffect(() => {
    if (caseId) dispatch(getProcedureCase(caseId));
  }, [dispatch, caseId]);

  // Prefill payment fields when revisiting
  useEffect(() => {
    if (!caseData) return;

    const initialDone = (caseData as any)?.enrollment_step && (caseData as any)?.payment_package_id;
    const fullyPaid = (caseData as any)?.payment_status === "PAID" || (caseData as any)?.fully_paid === true;

    if (initialDone && !fullyPaid) {
      return;
    }

    const pt = (caseData as any).payment_type as "FULL_PAYMENT" | "PARTIAL_PAYMENT" | "PAY_LATER" | undefined;
    if (pt && !paymentType) setPaymentType(pt);

    const pm = (caseData as any).payment_mode as "CASH" | "ONLINE" | undefined;
    if (pm && !paymentMode) setPaymentMode(pm);

    if ((caseData as any).payment_package_id && !selectedPackageId) {
      setSelectedPackageId(Number((caseData as any).payment_package_id));
    }

    if ((caseData as any).payment_actual_final_amount != null && finalAmount == null) {
      setFinalAmount(Number((caseData as any).payment_actual_final_amount));
    } else if ((caseData as any).payment_final_amount != null && finalAmount == null) {
      setFinalAmount(Number((caseData as any).payment_final_amount));
    }

    if ((caseData as any).payment_online_mode && !onlineMode) setOnlineMode((caseData as any).payment_online_mode);
    if ((caseData as any).payment_transaction_id && !transactionId) setTransactionId((caseData as any).payment_transaction_id);
    if ((caseData as any).payment_transaction_status && !transactionStatus) {
      setTransactionStatus((caseData as any).payment_transaction_status);
    }
    if ((caseData as any).payment_receipt_link && !receiptLink) {
      setReceiptLink((caseData as any).payment_receipt_link);
    }
    if ((caseData as any).payment_transaction_notes && !transactionNotes) {
      setTransactionNotes((caseData as any).payment_transaction_notes);
    }
    if ((caseData as any).cash_remarks && !cashRemarks) {
      setCashRemarks((caseData as any).cash_remarks);
    }

    const dt = (caseData as any).payment_transaction_datetime;
    if (dt && (!transactionDate || !transactionTime)) {
      const d = new Date(dt);
      if (!Number.isNaN(d.getTime())) {
        if (!transactionDate) setTransactionDate(d.toISOString().slice(0, 10));
        if (!transactionTime) setTransactionTime(d.toISOString().slice(11, 16));
      }
    }
  }, [
    caseData,
    paymentType,
    paymentMode,
    selectedPackageId,
    finalAmount,
    partialAmount,
    onlineMode,
    transactionId,
    transactionDate,
    transactionTime,
    transactionStatus,
    receiptLink,
    transactionNotes,
    cashRemarks,
  ]);

  // Static procedure payment types used instead of dispatch(listPregenPaymentTypes)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!caseId || !caseData) {
      toast.error("Case not found. Please open from a patient.");
      navigate("/transvidhan");
      return;
    }

    if (isInitialPaymentDone && isPaymentFullyPaid) {
      if (userRole === "TRANSVIDHAN_HOSPITAL") {
        if (isSampleReceivedDone) {
          navigate(`/transvidhan/procedure/workflow/product-retrieval/${caseId}`);
        } else {
          navigate(`/transvidhan/procedure/view/${caseId}`);
        }
      } else {
        navigate(`/transvidhan/procedure/workflow/sample-received/${caseId}`);
      }
      return;
    }

    if (!isInitialPaymentDone && !selectedPackageId) {
      toast.error("Please select a package.");
      return;
    }

    const isPayLater = paymentType === "PAY_LATER";

    if (!isPayLater && !paymentMode) {
      toast.error("Please select payment mode (Cash / Online).");
      return;
    }

    const totalPayableAmount = isInitialPaymentDone
      ? Number((caseData as any)?.pending_amount || 0)
      : (finalAmount ?? selectedPrice);

    const negotiatedTotalAmount = isInitialPaymentDone
      ? Number((caseData as any)?.payment_actual_final_amount || 0)
      : (finalAmount ?? selectedPrice);

    let resolvedTransactionAmount: number;
    if (isPayLater) {
      resolvedTransactionAmount = 0;
    } else if (paymentType === "PARTIAL_PAYMENT") {
      resolvedTransactionAmount = partialAmount ?? 0;
      if (!Number.isFinite(resolvedTransactionAmount) || resolvedTransactionAmount <= 0) {
        toast.error("Partial payment amount must be greater than 0.");
        return;
      }
      if (resolvedTransactionAmount >= totalPayableAmount) {
        toast.error(`Partial amount must be less than the pending amount (₹${totalPayableAmount.toLocaleString()}). Use Full Payment instead.`);
        return;
      }
    } else {
      resolvedTransactionAmount = totalPayableAmount;

      if (!Number.isFinite(resolvedTransactionAmount) || resolvedTransactionAmount <= 0) {
        toast.error("Final amount must be greater than 0.");
        return;
      }
      if (resolvedTransactionAmount > totalPayableAmount) {
        toast.error(`Final amount cannot exceed pending amount (₹${totalPayableAmount.toLocaleString()})`);
        return;
      }
    }

    if (!isPayLater && paymentMode === "ONLINE") {
      if (!transactionId.trim()) {
        toast.error("Please enter Transaction ID.");
        return;
      }
      if (!transactionDate || !transactionTime) {
        toast.error("Please enter transaction date & time.");
        return;
      }
    }

    try {
      let uploadedReceiptLink = receiptLink;
      if (!isPayLater && paymentMode === "ONLINE" && receiptFile) {
        uploadedReceiptLink = await uploadFile(receiptFile, "procedure");
        setReceiptLink(uploadedReceiptLink);
      }

      const txDatetime =
        !isPayLater && paymentMode === "ONLINE" && transactionDate && transactionTime
          ? `${transactionDate}T${transactionTime}:00.000Z`
          : undefined;

      const firstPkgId = selectedPackageId;
      const firstPkg = firstPkgId
        ? activePaymentTypes.find((p) => p.id === firstPkgId) || null
        : null;

      const totalPackageAmount = selectedPrice;
      const negotiatedAmount = finalAmount ?? totalPackageAmount;

      let paymentStatus: string;
      let pendingAmount: number;
      if (isPayLater) {
        paymentStatus = "PAYMENT_PENDING";
        pendingAmount = totalPayableAmount;
      } else if (paymentType === "PARTIAL_PAYMENT") {
        paymentStatus = "PARTIALLY_PAID";
        pendingAmount = totalPayableAmount - resolvedTransactionAmount;
      } else {
        paymentStatus = "PAID";
        pendingAmount = 0;
      }

      const newPaymentObj = {
        amount: resolvedTransactionAmount,
        payment_mode: isPayLater ? undefined : paymentMode,
        payment_type: paymentType,
        payment_online_mode: !isPayLater && paymentMode === "ONLINE" && onlineMode ? (onlineMode as any) : undefined,
        transaction_id: !isPayLater && paymentMode === "ONLINE" ? transactionId.trim() : undefined,
        transaction_datetime: !isPayLater && paymentMode === "ONLINE" ? txDatetime : undefined,
        transaction_status: !isPayLater && paymentMode === "ONLINE" && transactionStatus ? (transactionStatus as any) : undefined,
        receipt_link: !isPayLater && paymentMode === "ONLINE" && uploadedReceiptLink ? uploadedReceiptLink : undefined,
        transaction_notes: !isPayLater && paymentMode === "ONLINE" ? transactionNotes.trim() || undefined : undefined,
        cash_remarks: !isPayLater && paymentMode === "CASH" ? cashRemarks.trim() || undefined : undefined,
      };

      const payloadToUpdate: any = isInitialPaymentDone ? {
        status: isPayLater ? "payment-pending" : paymentType === "PARTIAL_PAYMENT" ? "partially-paid" : "payment-completed",
        payment_status: paymentStatus,
        fully_paid: paymentType === "FULL_PAYMENT",
        pending_amount: pendingAmount,
        payment_history: [...((caseData as any)?.payment_history || []), newPaymentObj]
      } : {
        enrollment_step: "work-orders",
        status: isPayLater ? "payment-pending" : paymentType === "PARTIAL_PAYMENT" ? "partially-paid" : "payment-completed",
        payment_status: paymentStatus,
        payment_type: paymentType,
        fully_paid: paymentType === "FULL_PAYMENT",
        pending_amount: pendingAmount,
        // payment_package_id: firstPkg?.id,
        // payment_package_type: firstPkg?.payment_type_name || undefined,
        // payment_package_name: firstPkg?.description || undefined,
        // payment_package_amount: firstPkg ? Number(firstPkg.amount || 0) : undefined,
        // payment_actual_final_amount: totalPackageAmount, 
        payment_final_amount: negotiatedAmount,
        payment_mode: isPayLater ? undefined : paymentMode,
        payment_online_mode: !isPayLater && paymentMode === "ONLINE" && onlineMode ? (onlineMode as any) : undefined,
        payment_transaction_id: !isPayLater && paymentMode === "ONLINE" ? transactionId.trim() : undefined,
        payment_transaction_datetime: !isPayLater && paymentMode === "ONLINE" ? txDatetime : undefined,
        payment_transaction_status:
          !isPayLater && paymentMode === "ONLINE" && transactionStatus ? (transactionStatus as any) : undefined,
        payment_receipt_link:
          !isPayLater && paymentMode === "ONLINE" && uploadedReceiptLink ? uploadedReceiptLink : undefined,
        payment_transaction_notes: !isPayLater && paymentMode === "ONLINE" ? transactionNotes.trim() || undefined : undefined,
        cash_remarks: !isPayLater && paymentMode === "CASH" ? cashRemarks.trim() || undefined : undefined,
        payment_history: [...((caseData as any)?.payment_history || []), newPaymentObj]
      };

      await dispatch(updateProcedureCase(caseId, payloadToUpdate) as any);
      toast.success("Payment selection saved");
      if (userRole === "TRANSVIDHAN_HOSPITAL") {
        if (isSampleReceivedDone) {
          navigate(`/transvidhan/procedure/workflow/product-retrieval/${caseId}`);
        } else {
          navigate(`/transvidhan/procedure/view/${caseId}`);
        }
      } else {
        navigate(`/transvidhan/procedure/workflow/sample-received/${caseId}`);
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to save payment selection");
    }
  };

  return (
    <div className="px-3 py-3 sm:px-4 sm:py-4 lg:px-8 lg:py-6 space-y-4 sm:space-y-6 animate-fade-in max-w-[1600px] mx-auto">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild><Link to="/transvidhan/procedure" className="text-xs sm:text-sm">Procedure</Link></BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink asChild><Link to={`/transvidhan/procedure/view/${caseId}`} className="text-xs sm:text-sm">Procedure Case</Link></BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="text-xs sm:text-sm">Workflow - Payment</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex flex-col gap-2 sm:gap-3">
        <div className="flex items-start sm:items-center gap-3 sm:gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(`/transvidhan/procedure/view/${caseId}`)}
            className="h-8 w-8 sm:h-10 sm:w-10 shrink-0"
          >
            <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
          </Button>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-foreground">Payment</h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">Step 1 of 3</p>
          </div>
        </div>
        <ProcedureStepHeader current={1} caseId={caseId} caseData={caseData as any} />
      </div>

      <Card className="mx-auto overflow-hidden border-primary/10 shadow-sm">
        <CardHeader className="border-b bg-gradient-to-r from-primary/5 to-transparent p-3 sm:p-4 lg:p-6">
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-base sm:text-lg">Payment Selection</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-3 sm:p-4 lg:p-6 pt-4 sm:pt-6">
          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">

            {/* Package Allocation has been moved to Procedure Details view */}
            {!isInitialPaymentDone && !selectedPackageId && (
              <div className="bg-destructive/10 text-destructive p-3 rounded-md text-sm border border-destructive/20">
                Package not allocated! Please go back to the Procedure Details page and allocate a package before making a payment.
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 pt-2">
              <div className="space-y-1">
                <Label className="text-xs sm:text-sm">Allocated Package</Label>
                <Input
                  type="text"
                  value={(caseData as any)?.payment_package_type || selectedRow?.payment_type_name || "None"}
                  disabled={true}
                  className="h-8 sm:h-9 text-xs sm:text-sm bg-muted"
                />
                <p className="text-[10px] sm:text-xs text-muted-foreground">
                  Selected package type
                </p>
              </div>

              <div className="space-y-1">
                <Label className="text-xs sm:text-sm">Actual Amount</Label>
                <Input
                  type="text"
                  value={isInitialPaymentDone ? `₹${Number((caseData as any)?.payment_actual_final_amount || 0).toLocaleString()}` : (selectedPrice ? `₹${selectedPrice.toLocaleString()}` : "")}
                  disabled={true}
                  className="h-8 sm:h-9 text-xs sm:text-sm bg-muted"
                />
                <p className="text-[10px] sm:text-xs text-muted-foreground">
                  Actual package amount
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
              <div className="space-y-1">
                <Label className="text-xs sm:text-sm">Final Amount</Label>
                <Input
                  type="number"
                  value={
                    isInitialPaymentDone
                      ? String((caseData as any)?.payment_final_amount ?? "")
                      : String(finalAmount ?? "")
                  }
                  onChange={(e) => {
                    if (isInitialPaymentDone) return;
                    const val = Number(e.target.value);
                    const maxAmount = selectedPrice;
                    if (val > maxAmount) {
                      toast.error(`Negotiated amount cannot exceed the actual amount (₹${maxAmount.toLocaleString()})`);
                      return;
                    }
                    setFinalAmount(val || null);
                  }}
                  disabled={isInitialPaymentDone || !canOverrideAmount}
                  className={`h-8 sm:h-9 text-xs sm:text-sm ${(isInitialPaymentDone || !canOverrideAmount) ? "bg-muted" : ""}`}
                  placeholder="Enter final total amount"
                />
                <p className="text-[10px] sm:text-xs text-muted-foreground">
                  {isInitialPaymentDone
                    ? "Saved negotiated amount"
                    : "Negotiated final amount"}
                </p>
              </div>
            </div>

            {isInitialPaymentDone ? (
              <Card className="overflow-hidden border-primary/20 shadow-sm">
                <CardHeader className="bg-primary/5 border-b p-3 sm:p-4">
                  <CardTitle className="text-sm sm:text-base">Payment Summary</CardTitle>
                </CardHeader>
                <CardContent className="p-3 sm:p-4 space-y-3 sm:space-y-4">
                  {/* General Summary */}
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 sm:gap-3 text-sm">
                    <div className="rounded-md border bg-background p-2 sm:p-3">
                      <p className="text-[10px] sm:text-xs text-muted-foreground">Total Package Amount</p>
                      <p className="font-medium text-xs sm:text-sm">
                        ₹{Number((caseData as any)?.payment_actual_final_amount || 0).toLocaleString()}
                      </p>
                    </div>
                    <div className="rounded-md border bg-background p-2 sm:p-3">
                      <p className="text-[10px] sm:text-xs text-muted-foreground">Payment Type</p>
                      <p className="font-medium text-xs sm:text-sm">{(caseData as any)?.payment_type?.replace(/_/g, ' ') || "—"}</p>
                    </div>
                    <div className="rounded-md border bg-background p-2 sm:p-3">
                      <p className="text-[10px] sm:text-xs text-muted-foreground">Status</p>
                      <p className="font-medium text-xs sm:text-sm">
                        {(caseData as any)?.fully_paid ? "Fully Paid" : ((caseData as any)?.payment_status || "—")}
                      </p>
                    </div>
                    {Number((caseData as any)?.pending_amount || 0) > 0 && (
                      <div className="rounded-md border bg-background p-2 sm:p-3">
                        <p className="text-[10px] sm:text-xs text-muted-foreground">Pending Amount</p>
                        <p className="font-medium text-xs sm:text-sm text-destructive">
                          ₹{Number((caseData as any)?.pending_amount).toLocaleString()}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Payment History */}
                  {Array.isArray((caseData as any)?.payment_history) && (caseData as any).payment_history.length > 0 ? (
                    <div className="space-y-2">
                      <p className="text-xs sm:text-sm font-semibold text-foreground border-b pb-1">
                        Payment History
                      </p>
                      <div className="space-y-2 sm:space-y-3">
                        {((caseData as any).payment_history as any[]).map((hist, idx) => (
                          <div key={idx} className="rounded-md border bg-muted/10 p-2 sm:p-3 text-sm">
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
                              <div>
                                <p className="text-[10px] sm:text-xs text-muted-foreground">Amount Paid</p>
                                <p className="font-medium text-xs sm:text-sm">₹{Number(hist.amount || 0).toLocaleString()}</p>
                              </div>
                              <div>
                                <p className="text-[10px] sm:text-xs text-muted-foreground">Mode</p>
                                <p className="font-medium text-xs sm:text-sm">{hist.payment_mode || "—"}</p>
                              </div>
                              {hist.payment_mode === "ONLINE" && (
                                <>
                                  <div className="col-span-2">
                                    <p className="text-[10px] sm:text-xs text-muted-foreground">Transaction ID</p>
                                    <p className="font-medium text-xs sm:text-sm break-all">{hist.transaction_id || "—"}</p>
                                  </div>
                                  <div>
                                    <p className="text-[10px] sm:text-xs text-muted-foreground">Date & Time</p>
                                    <p className="font-medium text-xs sm:text-sm">
                                      {hist.transaction_datetime ? new Date(hist.transaction_datetime).toLocaleString() : "—"}
                                    </p>
                                  </div>
                                  <div>
                                    <p className="text-[10px] sm:text-xs text-muted-foreground">Receipt</p>
                                    {hist.receipt_link ? (
                                      <a href={hist.receipt_link} target="_blank" rel="noopener noreferrer" className="text-primary underline text-xs sm:text-sm">View receipt</a>
                                    ) : (
                                      <p className="font-medium text-xs sm:text-sm">—</p>
                                    )}
                                  </div>
                                </>
                              )}
                              {hist.payment_mode === "CASH" && (
                                <div className="col-span-2">
                                  <p className="text-[10px] sm:text-xs text-muted-foreground">Remarks</p>
                                  <p className="font-medium text-xs sm:text-sm break-all">{hist.cash_remarks || "—"}</p>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    // Backward compatibility block
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 text-sm">
                        <div className="rounded-md border bg-background p-2 sm:p-3">
                          <p className="text-[10px] sm:text-xs text-muted-foreground">Payment Mode</p>
                          <p className="font-medium text-xs sm:text-sm">{(caseData as any)?.payment_mode || "—"}</p>
                        </div>
                        {(caseData as any)?.payment_mode === "ONLINE" ? (
                          <div className="rounded-md border bg-background p-2 sm:p-3">
                            <p className="text-[10px] sm:text-xs text-muted-foreground">Transaction ID</p>
                            <p className="font-medium text-xs sm:text-sm break-all">{(caseData as any)?.payment_transaction_id || "—"}</p>
                          </div>
                        ) : null}
                        {(caseData as any)?.payment_mode === "CASH" ? (
                          <div className="rounded-md border bg-background p-2 sm:p-3">
                            <p className="text-[10px] sm:text-xs text-muted-foreground">Remarks</p>
                            <p className="font-medium text-xs sm:text-sm break-all">{(caseData as any)?.cash_remarks || (caseData as any)?.remarks || "—"}</p>
                          </div>
                        ) : null}
                      </div>
                      {(caseData as any)?.payment_mode === "ONLINE" ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 text-sm">
                          <div className="rounded-md border bg-background p-2 sm:p-3">
                            <p className="text-[10px] sm:text-xs text-muted-foreground">Date & Time</p>
                            <p className="font-medium text-xs sm:text-sm">
                              {(caseData as any)?.payment_transaction_datetime
                                ? new Date((caseData as any).payment_transaction_datetime).toLocaleString()
                                : "—"}
                            </p>
                          </div>
                          <div className="rounded-md border bg-background p-2 sm:p-3">
                            <p className="text-[10px] sm:text-xs text-muted-foreground">Receipt</p>
                            {(caseData as any)?.payment_receipt_link ? (
                              <a
                                href={(caseData as any).payment_receipt_link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-primary underline text-xs sm:text-sm"
                              >
                                View receipt
                              </a>
                            ) : (
                              <p className="font-medium text-xs sm:text-sm">—</p>
                            )}
                          </div>
                        </div>
                      ) : null}
                    </>
                  )}
                </CardContent>
              </Card>
            ) : null}

            {(!isInitialPaymentDone || !isPaymentFullyPaid) ? (
              <Card className="overflow-hidden border-primary/20 shadow-sm">
                <CardHeader className="bg-primary/5 border-b p-3 sm:p-4">
                  <CardTitle className="text-sm sm:text-base">
                    {isInitialPaymentDone ? "Add Payment" : "Payment Options"}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-3 sm:p-4 space-y-4">
                  <RadioGroup
                    value={paymentType}
                    onValueChange={(val) => {
                      setPaymentType(val as any);
                      if (val === "FULL_PAYMENT") {
                        setPartialAmount(null);
                      }
                    }}
                    className="flex flex-wrap gap-4 sm:gap-6"
                    disabled={!selectedPackageId && !isInitialPaymentDone}
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="FULL_PAYMENT" id="pt-full" disabled={!selectedPackageId && !isInitialPaymentDone} />
                      <Label htmlFor="pt-full" className={`text-xs sm:text-sm ${!selectedPackageId && !isInitialPaymentDone ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}>Full Payment</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="PARTIAL_PAYMENT" id="pt-partial" disabled={!selectedPackageId && !isInitialPaymentDone} />
                      <Label htmlFor="pt-partial" className={`text-xs sm:text-sm ${!selectedPackageId && !isInitialPaymentDone ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}>Partial Payment</Label>
                    </div>
                    {!isInitialPaymentDone && (
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="PAY_LATER" id="pt-later" disabled={!selectedPackageId && !isInitialPaymentDone} />
                        <Label htmlFor="pt-later" className={`text-xs sm:text-sm ${!selectedPackageId && !isInitialPaymentDone ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}>Pay Later</Label>
                      </div>
                    )}
                  </RadioGroup>

                  {paymentType === "PARTIAL_PAYMENT" && (
                    <div className="space-y-1 sm:max-w-xs animate-in fade-in slide-in-from-top-1">
                      <Label className="text-xs sm:text-sm">
                        Partial Amount <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        type="number"
                        min="1"
                        value={partialAmount || ""}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          const maxAmount = isInitialPaymentDone
                            ? Number((caseData as any)?.pending_amount || 0)
                            : (finalAmount ?? selectedPrice);

                          if (val >= maxAmount) {
                            toast.error(`Partial amount must be less than the pending amount (₹${maxAmount.toLocaleString()}). Use Full Payment instead.`);
                            return;
                          }
                          setPartialAmount(val || null);
                        }}
                        className="h-8 sm:h-9 text-xs sm:text-sm"
                        placeholder="Enter partial amount"
                      />
                      <p className="text-[10px] sm:text-xs text-muted-foreground">
                        Max allowable: ₹{isInitialPaymentDone ? Number((caseData as any)?.pending_amount || 0).toLocaleString() : (finalAmount ?? selectedPrice).toLocaleString()}
                      </p>
                    </div>
                  )}

                  {(paymentType === "FULL_PAYMENT" || paymentType === "PARTIAL_PAYMENT") && (
                    <div className="space-y-3 sm:space-y-4 pt-3 sm:pt-4 border-t animate-in fade-in slide-in-from-top-1">
                      <Label className="text-xs sm:text-sm font-semibold">Payment Mode <span className="text-destructive">*</span></Label>
                      <RadioGroup
                        value={paymentMode}
                        onValueChange={(val) => setPaymentMode(val as any)}
                        className="flex flex-wrap gap-4 sm:gap-6"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="CASH" id="pm-cash" />
                          <Label htmlFor="pm-cash" className="text-xs sm:text-sm cursor-pointer">Cash</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="ONLINE" id="pm-online" />
                          <Label htmlFor="pm-online" className="text-xs sm:text-sm cursor-pointer">Online</Label>
                        </div>
                      </RadioGroup>

                      {paymentMode === "CASH" && (
                        <div className="mt-3 sm:mt-4 space-y-3 sm:space-y-4 p-3 sm:p-4 rounded-md border bg-muted/20 animate-in fade-in slide-in-from-top-1">
                          <div className="space-y-1">
                            <Label className="text-xs sm:text-sm">Remarks</Label>
                            <Input
                              value={cashRemarks}
                              onChange={(e) => setCashRemarks(e.target.value)}
                              placeholder="Enter remarks for cash payment"
                              className="h-8 sm:h-9 text-xs sm:text-sm bg-background"
                            />
                          </div>
                        </div>
                      )}

                      {paymentMode === "ONLINE" && (
                        <div className="mt-3 sm:mt-4 space-y-3 sm:space-y-4 p-3 sm:p-4 rounded-md border bg-muted/20 animate-in fade-in slide-in-from-top-1">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                            <div className="space-y-1">
                              <Label className="text-xs sm:text-sm">
                                Transaction ID <span className="text-destructive">*</span>
                              </Label>
                              <Input
                                value={transactionId}
                                onChange={(e) => setTransactionId(e.target.value)}
                                placeholder="Enter transaction ID"
                                className="h-8 sm:h-9 text-xs sm:text-sm bg-background"
                              />
                            </div>
                            <div className="space-y-1">
                              <Label className="text-xs sm:text-sm">Status</Label>
                              <Select value={transactionStatus} onValueChange={(v: any) => setTransactionStatus(v)}>
                                <SelectTrigger className="h-8 sm:h-9 text-xs sm:text-sm bg-background">
                                  <SelectValue placeholder="Select status" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="SUCCESS">Success</SelectItem>
                                  <SelectItem value="PENDING">Pending</SelectItem>
                                  <SelectItem value="FAILED">Failed</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                            <div className="space-y-1">
                              <Label className="text-xs sm:text-sm">
                                Date <span className="text-destructive">*</span>
                              </Label>
                              <Input
                                type="date"
                                value={transactionDate}
                                onChange={(e) => setTransactionDate(e.target.value)}
                                max={new Date().toISOString().split('T')[0]}
                                className="h-8 sm:h-9 text-xs sm:text-sm bg-background"
                              />
                            </div>
                            <div className="space-y-1">
                              <Label className="text-xs sm:text-sm">
                                Time <span className="text-destructive">*</span>
                              </Label>
                              <Input
                                type="time"
                                value={transactionTime}
                                onChange={(e) => setTransactionTime(e.target.value)}
                                className="h-8 sm:h-9 text-xs sm:text-sm bg-background"
                              />
                            </div>
                          </div>

                          <div className="space-y-1">
                            <Label className="text-xs sm:text-sm">Transaction Receipt</Label>
                            <input
                              type="file"
                              id="paymentReceipt"
                              accept=".pdf,.jpg,.jpeg,.png"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0] || null;
                                setReceiptFile(f);
                                setReceiptName(f?.name || "");
                              }}
                            />
                            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 items-start sm:items-center">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => document.getElementById("paymentReceipt")?.click()}
                                className="h-7 sm:h-8 text-xs sm:text-sm bg-background"
                              >
                                <Upload className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                                Choose File
                              </Button>
                              <span className="text-[10px] sm:text-sm text-muted-foreground truncate max-w-full">
                                {receiptName || (receiptLink ? "Receipt already uploaded" : "No file selected")}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : null}

            {(!isInitialPaymentDone || !isPaymentFullyPaid) ? (
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                <Button
                  type="submit"
                  className="flex-1 sm:flex-none h-9 sm:h-10 text-sm"
                  disabled={!isFormComplete}
                >
                  <Save className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
                  Save
                </Button>
              </div>
            ) : null}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
