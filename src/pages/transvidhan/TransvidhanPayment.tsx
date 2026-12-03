import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/redux/store";
import { bulkUpdatePregenPaymentDurations, getTransvidanCase, listPregenPaymentTypes, updateTransvidanCase, getTransvidhanHospital } from "@/redux/Action/action";
import { ArrowLeft, Save, Loader2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ThreeStepHeader } from "./TransvidhanStepHeader";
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

const formatDuration = (days?: number | null) => {
  if (!days) return "—";
  if (days < 31) return `Upto ${days} Days`;
  if (days === 90) return "31-90 Days";
  if (days === 180) return "91-180 Days";
  if (days === 365) return "181-365 Days";
  if (days >= 365) return `${days} Days`;
  return `${days} Days`;
};

export default function ThreeStepPayment() {
  const navigate = useNavigate();
  const { id: caseId } = useParams<{ id: string }>();
  const dispatch = useDispatch<AppDispatch>();

  // Use the existing paymentTypes slice stored under pregen (shared API endpoint).
  const { paymentTypes, paymentTypesLoading, paymentTypesError } = useSelector(
    (s: RootState) => s.pregen
  );
  const { selected: caseData } = useSelector((s: RootState) => s.transvidan);
  const { user: reduxUser } = useSelector((s: RootState) => (s as any).auth || { user: null });

  const [expandedServices, setExpandedServices] = useState<string[]>([]);
  const [selectedPackageId, setSelectedPackageId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [showPackages, setShowPackages] = useState<boolean>(true);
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
  const [totalBoxes, setTotalBoxes] = useState<number>(1);
  const [bagPackageIds, setBagPackageIds] = useState<Array<number | null>>([null]);
  const [showDurationDialog, setShowDurationDialog] = useState(false);
  const [durationEdits, setDurationEdits] = useState<Record<number, string>>({});
  const [durationErrors, setDurationErrors] = useState<Record<number, string>>({});
  const [savingDurations, setSavingDurations] = useState(false);
  const [hospitalData, setHospitalData] = useState<any>(null);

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

  useEffect(() => {
    const fetchHospital = async () => {
      const createdById = (caseData as any)?.created_by_id;

      let hospitalIdToFetch = null;
      if (userRole === "TRANSVIDHAN_HOSPITAL" && (reduxUser as any)?._id) {
        hospitalIdToFetch = (reduxUser as any)._id;
      } else if (!isCreatedByAdminOrTech && createdById) {
        hospitalIdToFetch = createdById;
      }

      if (hospitalIdToFetch) {
        try {
          const res: any = await dispatch(getTransvidhanHospital(hospitalIdToFetch) as any);
          if (res?.meta?.status && res.data) {
            setHospitalData(res.data);
          }
        } catch (error) {
          console.error("Failed to fetch hospital data", error);
        }
      }
    };

    if (caseData) {
      fetchHospital();
    }
  }, [caseData, dispatch, userRole, reduxUser, isCreatedByAdminOrTech]);

  const activePaymentTypes = useMemo(() => {
    const baseTypes = (paymentTypes || []).filter((x) => x?.is_active !== false);

    if (isCreatedByAdminOrTech || !hospitalData) {
      return baseTypes;
    }

    // Override amounts for hospital users
    return baseTypes.map((pt) => {
      const typeName = (pt.payment_type_name || "").toLowerCase();
      const is100ml = (pt as any)?.bag_type === "100ml";
      const isAdditional = (pt as any)?.bag_type === "Additional 100ml";

      // If neither, return as is (just in case there are other types)
      if (!is100ml && !isAdditional) return pt;

      let overrideAmount: number | undefined;

      const prefixMap: Record<string, string> = {
        "nano": "nano",
        "micro": "micro",
        "mini": "mini",
        "medium": "medium",
        "large": "large",
        "excel": "excel",
        "extra": "extra",
      };

      const matchedPrefix = Object.keys(prefixMap).find(k => typeName.includes(k));

      if (matchedPrefix) {
        const fieldName = is100ml ? `${matchedPrefix}_100ml_amount` : `${matchedPrefix}_additional_amount`;
        const val = hospitalData[fieldName];
        if (val !== undefined && val !== null) {
          overrideAmount = Number(val);
        }
      }

      return overrideAmount !== undefined ? { ...pt, amount: overrideAmount } : pt;
    });
  }, [paymentTypes, hospitalData, isCreatedByAdminOrTech]);

  // Filter packages by bag_type
  const bagType100mlPackages = useMemo(() => {
    return activePaymentTypes.filter((x) => (x as any)?.bag_type === "100ml");
  }, [activePaymentTypes]);

  const additional100mlPackages = useMemo(() => {
    return activePaymentTypes.filter((x) => (x as any)?.bag_type === "Additional 100ml");
  }, [activePaymentTypes]);

  // Filter out Additional 100ml packages from selectable packages (they're display-only)
  const selectablePaymentTypes = useMemo(() => {
    return activePaymentTypes.filter((x) => (x as any)?.bag_type !== "Additional 100ml");
  }, [activePaymentTypes]);

  const canOverrideAmount = userRole === "ADMIN" || userRole === "MASTER";

  const filteredPaymentTypes = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return selectablePaymentTypes;
    return selectablePaymentTypes.filter((x) => {
      const name = (x.payment_type_name || "").toLowerCase();
      const desc = (x.description || "").toLowerCase();
      return name.includes(q) || desc.includes(q);
    });
  }, [selectablePaymentTypes, searchTerm]);

  const serviceOptions = useMemo(() => {
    const uniq = new Set<string>();
    filteredPaymentTypes.forEach((x) => {
      if (x?.payment_type_name) uniq.add(x.payment_type_name);
    });
    return Array.from(uniq);
  }, [filteredPaymentTypes]);

  const groupedByService = useMemo(() => {
    const map = new Map<string, typeof activePaymentTypes>();

    // Add selectable packages
    filteredPaymentTypes.forEach((row) => {
      const key = row.payment_type_name || "Other";
      const existing = map.get(key) || [];
      existing.push(row);
      map.set(key, existing);
    });

    // Add Additional 100ml packages to the same service category as their corresponding 100ml packages
    additional100mlPackages.forEach((additionalPkg) => {
      // Find the service name from corresponding 100ml packages
      const corresponding100ml = bagType100mlPackages.find(
        (pkg) => pkg.payment_type_name === additionalPkg.payment_type_name
      );

      if (corresponding100ml) {
        const key = corresponding100ml.payment_type_name || "Other";
        const existing = map.get(key) || [];
        // Only add if not already in the list (avoid duplicates)
        if (!existing.find((p) => p.id === additionalPkg.id)) {
          existing.push(additionalPkg);
          map.set(key, existing);
        }
      } else {
        // If no corresponding 100ml found, add to "Other" or create a new category
        const key = additionalPkg.payment_type_name || "Other";
        const existing = map.get(key) || [];
        if (!existing.find((p) => p.id === additionalPkg.id)) {
          existing.push(additionalPkg);
          map.set(key, existing);
        }
      }
    });

    // stable order: serviceOptions first, then anything else
    const orderedKeys = [
      ...serviceOptions,
      ...Array.from(map.keys()).filter((k) => !serviceOptions.includes(k)),
    ];
    return orderedKeys
      .filter((k) => map.has(k))
      .map((k) => ({ service: k, rows: map.get(k)! }));
  }, [filteredPaymentTypes, serviceOptions, additional100mlPackages, bagType100mlPackages, activePaymentTypes]);

  const selectedRow = useMemo(() => {
    if (!selectedPackageId) return null;
    return activePaymentTypes.find((r) => r.id === selectedPackageId) || null;
  }, [activePaymentTypes, selectedPackageId]);

  const selectedService = selectedRow?.payment_type_name || "";
  const selectedPrice = selectedRow ? Number(selectedRow.amount || 0) : 0;
  const selectedDescription = selectedRow?.description || "";
  const selectedDuration =
    selectedRow?.duration ||
    // fallback if backend ever sends duration_days (older format)
    (typeof (selectedRow as any)?.duration_days === "number"
      ? formatDuration((selectedRow as any).duration_days)
      : "");

  // Check if selected package is a 100ml bag_type package
  const isSelected100mlPackage = useMemo(() => {
    return selectedRow && (selectedRow as any)?.bag_type === "100ml";
  }, [selectedRow]);

  const calculatedFinalAmount = useMemo(() => {
    const usageCount = new Map<number, number>();
    let total = 0;
    for (let i = 0; i < totalBoxes; i++) {
      const pkgId = bagPackageIds[i];
      if (!pkgId) continue;
      const pkg = selectablePaymentTypes.find((p) => p.id === pkgId);
      if (!pkg) continue;
      const base = Number(pkg.amount || 0);
      const used = (usageCount.get(pkgId) || 0) + 1;
      usageCount.set(pkgId, used);

      let amount = base;
      if (used > 1 && (pkg as any)?.bag_type === "100ml") {
        const additional = additional100mlPackages.find(
          (a) => a.payment_type_name === pkg.payment_type_name
        );
        if (additional) {
          amount = Number(additional.amount || 0);
        }
      }
      total += amount;
    }
    return total;
  }, [totalBoxes, bagPackageIds, selectablePaymentTypes, additional100mlPackages]);

  const bagPricingBreakdown = useMemo(() => {
    const usageCount = new Map<number, number>();
    return Array.from({ length: totalBoxes }).map((_, idx) => {
      const pkgId = bagPackageIds[idx];
      if (!pkgId) return { bagNo: idx + 1, packageId: null, packageLabel: "Not selected", amount: 0 };
      const pkg = selectablePaymentTypes.find((p) => p.id === pkgId);
      if (!pkg) return { bagNo: idx + 1, packageId: pkgId, packageLabel: "Unknown package", amount: 0 };
      const base = Number(pkg.amount || 0);
      const used = (usageCount.get(pkgId) || 0) + 1;
      usageCount.set(pkgId, used);
      let amount = base;
      if (used > 1 && (pkg as any)?.bag_type === "100ml") {
        const additional = additional100mlPackages.find(
          (a) => a.payment_type_name === pkg.payment_type_name
        );
        if (additional) amount = Number(additional.amount || 0);
      }
      return {
        bagNo: idx + 1,
        packageId: pkgId,
        packageLabel: `${pkg.payment_type_name} - ${pkg.description || "-"}`,
        amount,
      };
    });
  }, [totalBoxes, bagPackageIds, selectablePaymentTypes, additional100mlPackages]);

  // Update finalAmount when calculatedFinalAmount changes for 100ml packages
  useEffect(() => {
    if (calculatedFinalAmount !== null) {
      setFinalAmount(calculatedFinalAmount);
    }
  }, [calculatedFinalAmount]);

  const handleSelectRow = (row: (typeof activePaymentTypes)[number]) => {
    setSelectedPackageId(row.id);
    setBagPackageIds((prev) => {
      const next = [...prev];
      next[0] = row.id;
      return next;
    });
    // default final amount to package price when selecting a package
    setFinalAmount(Number(row.amount || 0));
    // UX: once selected, hide packages list (can be re-opened via "Change package")
    setShowPackages(false);
    if (row.payment_type_name && !expandedServices.includes(row.payment_type_name)) {
      setExpandedServices((prev) => [...prev, row.payment_type_name as string]);
    }
  };

  const handleBagPackageChange = (bagIndex: number, packageId: number) => {
    setBagPackageIds((prev) => {
      const next = [...prev];
      next[bagIndex] = packageId;
      return next;
    });
    if (bagIndex === 0) {
      setSelectedPackageId(packageId);
    }
  };

  const getDurationSummary = (rows: Array<(typeof activePaymentTypes)[number]>) => {
    const durations = rows
      .map((r) => r.duration)
      .filter((d): d is string => typeof d === "string" && d.trim().length > 0);

    if (durations.length === 0) return "—";

    const uniq = Array.from(new Set(durations));
    if (uniq.length === 1) return uniq[0];

    // Keep it compact for header
    return "Multiple";
  };

  useEffect(() => {
    if (caseId) dispatch(getTransvidanCase(caseId));
  }, [dispatch, caseId]);

  // Prefill payment fields when revisiting
  useEffect(() => {
    if (!caseData) return;

    const initialDone = (caseData as any)?.enrollment_step && (caseData as any)?.payment_package_id;
    const fullyPaid = (caseData as any)?.payment_status === "PAID" || (caseData as any)?.fully_paid === true;

    // Only prefill payment details if we are viewing past details, OR if it's the initial payment.
    // If initial payment is done but not fully paid, we want the form empty for the new payment.
    if (initialDone && !fullyPaid) {
      if ((caseData as any).total_bags != null && totalBoxes === 1) {
        setTotalBoxes(Number((caseData as any).total_bags));
      }
      return; // Skip prefilling payment fields for subsequent payments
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

    if ((caseData as any).total_bags != null && totalBoxes === 1) {
      setTotalBoxes(Number((caseData as any).total_bags));
    }

    const bagAlloc = (caseData as any).bag_package_allocations as
      | Array<{ bag_no?: number; package_id?: number }>
      | undefined;
    if (Array.isArray(bagAlloc) && bagAlloc.length > 0) {
      const sorted = [...bagAlloc].sort((a, b) => Number(a.bag_no || 0) - Number(b.bag_no || 0));
      const ids = sorted.map((x) => (x.package_id ? Number(x.package_id) : null));
      setBagPackageIds(ids);
      if (!selectedPackageId && ids[0]) setSelectedPackageId(ids[0]);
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
    totalBoxes,
    selectedPackageId,
  ]);

  useEffect(() => {
    setBagPackageIds((prev) => {
      const next = [...prev];
      if (next.length < totalBoxes) {
        // For newly added bags, keep package unselected by default.
        while (next.length < totalBoxes) next.push(null);
      } else if (next.length > totalBoxes) {
        next.length = totalBoxes;
      }
      return next;
    });
  }, [totalBoxes, selectedPackageId]);

  // Default behavior: if package is selected, keep the packages list hidden by default.
  useEffect(() => {
    if (selectedPackageId) {
      setShowPackages(false);
    } else {
      setShowPackages(true);
    }
  }, [selectedPackageId]);

  useEffect(() => {
    // fetch all payment types for Transvidhan (per_page big to avoid pagination handling)
    dispatch(listPregenPaymentTypes({ category_type: "Transvidhan", per_page: 50, page_no: 1 }) as any);
  }, [dispatch]);

  // Default UX: once packages are loaded, auto-open the first service (do NOT auto-select).
  useEffect(() => {
    if (paymentTypesLoading) return;
    if (selectedPackageId) return;
    if (expandedServices.length > 0) return;
    if (!activePaymentTypes || activePaymentTypes.length === 0) return;

    const first = activePaymentTypes[0];
    if (!first?.payment_type_name) return;
    setExpandedServices([first.payment_type_name]);
  }, [activePaymentTypes, expandedServices.length, paymentTypesLoading, selectedPackageId]);

  const parseDuration = (
    value: string
  ): { normalized: string | null; error: string | null } => {
    const raw = value.trim().replace(/\s+/g, " ");
    if (!raw) return { normalized: null, error: null };

    // Upto <N> Days  (case-insensitive, flexible spaces, N = 1–4 digits)
    const upto = raw.match(/^upto\s+(\d+)\s+days$/i);
    if (upto) {
      const nStr = upto[1];
      if (nStr.length === 0 || nStr.length > 4) {
        return {
          normalized: null,
          error: 'Upto days must be 1-4 digits (e.g., "Upto 30 Days")',
        };
      }
      const n = Number(nStr);
      if (!Number.isFinite(n) || n <= 0) {
        return {
          normalized: null,
          error: "Upto days must be greater than 0",
        };
      }
      return { normalized: `Upto ${n} Days`, error: null };
    }

    // <A>-<B> Days / Years (case-insensitive, flexible spaces around hyphen)
    const range = raw.match(/^(\d+)\s*-\s*(\d+)\s*(days|years)$/i);
    if (range) {
      const aStr = range[1];
      const bStr = range[2];
      const unitRaw = range[3].toLowerCase();

      if (unitRaw === "days") {
        if (
          aStr.length === 0 ||
          aStr.length > 4 ||
          bStr.length === 0 ||
          bStr.length > 4
        ) {
          return {
            normalized: null,
            error: 'Days range must be 1-4 digits on each side (e.g., "31-90 Days")',
          };
        }
      } else {
        if (
          aStr.length === 0 ||
          aStr.length > 3 ||
          bStr.length === 0 ||
          bStr.length > 3
        ) {
          return {
            normalized: null,
            error: 'Years range must be 1-3 digits on each side (e.g., "1-3 Years")',
          };
        }
      }

      const a = Number(aStr);
      const b = Number(bStr);
      if (!Number.isFinite(a) || !Number.isFinite(b)) {
        return { normalized: null, error: "Invalid numbers in range" };
      }
      if (a <= 0 || b <= 0) {
        return {
          normalized: null,
          error: "Range values must be greater than 0",
        };
      }
      if (a >= b) {
        return {
          normalized: null,
          error: "Start must be less than end (e.g., 3-5 not 5-3)",
        };
      }

      const unit = unitRaw === "days" ? "Days" : "Years";
      return { normalized: `${a}-${b} ${unit}`, error: null };
    }

    return {
      normalized: null,
      error: 'Invalid format. Use "Upto 30 Days", "31-90 Days", or "1-3 Years".',
    };
  };

  const allServices = useMemo(() => groupedByService.map((g) => g.service), [groupedByService]);
  const allOpen = expandedServices.length > 0 && expandedServices.length === allServices.length;
  const toggleAll = () => {
    setExpandedServices(allOpen ? [] : allServices);
  };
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
      if (!bagPackageIds.slice(0, totalBoxes).every((id) => !!id)) return false;
    }
    if (!paymentType) return false;

    // PAY_LATER: no payment mode or amount needed
    if (paymentType === "PAY_LATER") return true;

    // FULL_PAYMENT / PARTIAL_PAYMENT: need payment mode
    if (!paymentMode) return false;

    // PARTIAL_PAYMENT: need a valid partial amount
    if (paymentType === "PARTIAL_PAYMENT") {
      const maxAmount = isInitialPaymentDone ? Number((caseData as any)?.pending_amount || 0) : (finalAmount ?? calculatedFinalAmount ?? selectedPrice);
      if (!partialAmount || partialAmount <= 0 || partialAmount >= maxAmount) return false;
    }

    if (paymentMode === "CASH") return true;
    // ONLINE: required fields
    return Boolean(transactionId.trim() && transactionDate && transactionTime);
  }, [isInitialPaymentDone, caseData, paymentType, paymentMode, bagPackageIds, totalBoxes, transactionDate, transactionId, transactionTime, finalAmount, partialAmount, calculatedFinalAmount, selectedPrice]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!caseId || !caseData) {
      toast.error("Case not found. Please open from a patient.");
      navigate("/transvidhan");
      return;
    }

    // If this step is fully completed, keep it view-only and just move forward.
    if (isInitialPaymentDone && isPaymentFullyPaid) {
      if (userRole === "TRANSVIDHAN_HOSPITAL") {
        if (isSampleReceivedDone) {
          navigate(`/transvidhan/workflow/product-retrieval/${caseId}`);
        } else {
          navigate(`/transvidhan/patient-view/${caseId}`);
        }
      } else {
        navigate(`/transvidhan/workflow/sample-received/${caseId}`);
      }
      return;
    }

    if (!isInitialPaymentDone && !bagPackageIds.slice(0, totalBoxes).every((id) => !!id)) {
      toast.error("Please select package for all bags.");
      return;
    }

    const isPayLater = paymentType === "PAY_LATER";

    if (!isPayLater && !paymentMode) {
      toast.error("Please select payment mode (Cash / Online).");
      return;
    }

    const totalPayableAmount = isInitialPaymentDone
      ? Number((caseData as any)?.pending_amount || 0)
      : (finalAmount ?? calculatedFinalAmount ?? selectedPrice);

    const negotiatedTotalAmount = isInitialPaymentDone
      ? Number((caseData as any)?.payment_actual_final_amount || 0)
      : (finalAmount ?? calculatedFinalAmount ?? selectedPrice);

    // Resolve final amount based on payment type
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
      // FULL_PAYMENT - strict, no override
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
        uploadedReceiptLink = await uploadFile(receiptFile, "transvidan");
        setReceiptLink(uploadedReceiptLink);
      }

      const txDatetime =
        !isPayLater && paymentMode === "ONLINE" && transactionDate && transactionTime
          ? `${transactionDate}T${transactionTime}:00.000Z`
          : undefined;

      const firstPkgId = bagPackageIds[0] || selectedPackageId;
      const firstPkg = firstPkgId
        ? selectablePaymentTypes.find((p) => p.id === firstPkgId) || null
        : null;
      const bagAllocations = bagPricingBreakdown
        .filter((b) => b.packageId)
        .map((b) => {
          const pkg = selectablePaymentTypes.find((p) => p.id === b.packageId);
          return {
            bag_no: b.bagNo,
            package_id: b.packageId,
            amount_applied: b.amount,
            package_name: pkg?.payment_type_name || undefined,
          };
        });

      const totalPackageAmount = calculatedFinalAmount ?? selectedPrice;
      const negotiatedAmount = finalAmount ?? totalPackageAmount;

      // Derive payment_status and pending_amount based on payment type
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
        payment_package_id: firstPkg?.id,
        payment_package_type: firstPkg?.payment_type_name || undefined,
        payment_package_name: firstPkg?.description || undefined,
        payment_package_duration:
          firstPkg?.duration ||
          (typeof (firstPkg as any)?.duration_days === "number"
            ? formatDuration((firstPkg as any).duration_days)
            : undefined),
        payment_package_amount: firstPkg ? Number(firstPkg.amount || 0) : undefined,
        payment_actual_final_amount: totalPackageAmount, // total package amount
        payment_final_amount: negotiatedAmount, // negotiated amount
        payment_mode: isPayLater ? undefined : paymentMode, // legacy flat field
        payment_online_mode: !isPayLater && paymentMode === "ONLINE" && onlineMode ? (onlineMode as any) : undefined, // legacy flat field
        payment_transaction_id: !isPayLater && paymentMode === "ONLINE" ? transactionId.trim() : undefined, // legacy flat field
        payment_transaction_datetime: !isPayLater && paymentMode === "ONLINE" ? txDatetime : undefined, // legacy flat field
        payment_transaction_status:
          !isPayLater && paymentMode === "ONLINE" && transactionStatus ? (transactionStatus as any) : undefined, // legacy flat field
        payment_receipt_link:
          !isPayLater && paymentMode === "ONLINE" && uploadedReceiptLink ? uploadedReceiptLink : undefined, // legacy flat field
        payment_transaction_notes: !isPayLater && paymentMode === "ONLINE" ? transactionNotes.trim() || undefined : undefined, // legacy flat field
        cash_remarks: !isPayLater && paymentMode === "CASH" ? cashRemarks.trim() || undefined : undefined,
        total_bags: totalBoxes,
        bag_package_allocations: bagAllocations,
        // payment_actual_final_amount: totalPackageAmount,
        // payment_final_amount: negotiatedAmount,
        payment_history: [...((caseData as any)?.payment_history || []), newPaymentObj]
      };

      await dispatch(updateTransvidanCase(caseId, payloadToUpdate) as any);
      toast.success("Payment selection saved");
      if (userRole === "TRANSVIDHAN_HOSPITAL") {
        if (isSampleReceivedDone) {
          navigate(`/transvidhan/workflow/product-retrieval/${caseId}`);
        } else {
          navigate(`/transvidhan/patient-view/${caseId}`);
        }
      } else {
        navigate(`/transvidhan/workflow/sample-received/${caseId}`);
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
            <BreadcrumbLink href="/transvidhan" className="text-xs sm:text-sm">TransVidhan</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href={`/transvidhan/patient-view/${caseId}`} className="text-xs sm:text-sm">Patient</BreadcrumbLink>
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
            onClick={() => navigate(`/transvidhan/patient-view/${caseId}`)}
            className="h-8 w-8 sm:h-10 sm:w-10 shrink-0"
          >
            <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
          </Button>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-foreground">Payment</h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">Step 1 of 3</p>
          </div>
        </div>
        <ThreeStepHeader current={1} caseId={caseId} caseData={caseData as any} />
      </div>

      <Card className="mx-auto overflow-hidden border-primary/10 shadow-sm">
        <CardHeader className="border-b bg-gradient-to-r from-primary/5 to-transparent p-3 sm:p-4 lg:p-6">
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-base sm:text-lg">Payment Selection</CardTitle>
            {bagType100mlPackages.length > 0 && canOverrideAmount ? (
              <Button
                type="button"
                variant="outline"
                className="h-8 sm:h-9 text-xs sm:text-sm"
                onClick={() => setShowDurationDialog(true)}
              >
                Edit durations
              </Button>
            ) : null}
          </div>
        </CardHeader>
        <CardContent className="p-3 sm:p-4 lg:p-6 pt-4 sm:pt-6">
          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
            {/* Total Bags field - shown before package selection */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
              <div className="space-y-1">
                <Label className="text-xs sm:text-sm">
                  Total Bags <span className="text-destructive">*</span>
                </Label>
                <Input
                  type="number"
                  min="1"
                  value={isInitialPaymentDone ? ((caseData as any)?.total_bags ?? totalBoxes) : totalBoxes}
                  onChange={(e) => {
                    const value = Math.max(1, Number(e.target.value) || 1);
                    setTotalBoxes(value);
                  }}
                  disabled={isInitialPaymentDone}
                  className={`h-8 sm:h-9 text-xs sm:text-sm max-w-[200px] ${isInitialPaymentDone ? "bg-muted" : ""}`}
                  placeholder="Enter number of boxes"
                />
                <p className="text-[10px] sm:text-xs text-muted-foreground">
                  {isInitialPaymentDone
                    ? "Payment packages locked - boxes cannot be edited"
                    : "Enter the total number of boxes before selecting a package"}
                </p>
              </div>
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
                    const maxAmount = calculatedFinalAmount ?? selectedPrice;
                    if (val > maxAmount) {
                      toast.error(`Negotiated amount cannot exceed the calculated total (₹${maxAmount.toLocaleString()})`);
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
                    : `Calculated: ₹${(calculatedFinalAmount ?? selectedPrice).toLocaleString()}`}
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

                  {/* Show additional carry bag pricing when total_bags > 1 */}

                  {Array.isArray((caseData as any)?.bag_package_allocations) &&
                    (caseData as any).bag_package_allocations.length > 0 ? (
                    <div className="space-y-2">
                      <p className="text-xs sm:text-sm font-semibold text-foreground border-b pb-1">
                        Bag Package Allocations
                      </p>
                      <div className="rounded-md border overflow-x-auto">
                        <table className="w-full min-w-[420px] text-xs sm:text-sm">
                          <thead className="bg-muted/50">
                            <tr>
                              <th className="text-left p-2 sm:p-3 font-medium">Bag No</th>
                              <th className="text-left p-2 sm:p-3 font-medium">Package</th>
                              <th className="text-left p-2 sm:p-3 font-medium">Amount Applied</th>
                            </tr>
                          </thead>
                          <tbody>
                            {((caseData as any).bag_package_allocations as Array<any>)
                              .slice()
                              .sort((a, b) => Number(a?.bag_no || 0) - Number(b?.bag_no || 0))
                              .map((row, idx) => (
                                <tr key={row?._id || `${row?.bag_no || "bag"}-${idx}`} className="border-t">
                                  <td className="p-2 sm:p-3">{row?.bag_no ?? "-"}</td>
                                  <td className="p-2 sm:p-3">{row?.package_name || "-"}</td>
                                  <td className="p-2 sm:p-3 font-medium">
                                    ₹{Number(row?.amount_applied || 0).toLocaleString("en-IN")}
                                  </td>
                                </tr>
                              ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            ) : null}

            {(!isInitialPaymentDone || !isPaymentFullyPaid) ? (
              <Card className="overflow-hidden border-primary/20 shadow-sm">
                <CardHeader className="bg-primary/5 border-b p-3 sm:p-4">
                  <CardTitle className="text-sm sm:text-base">
                    {isInitialPaymentDone ? "Add Payment" : "Bag-wise Package Allocation"}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-3 sm:p-4">
                  {!isInitialPaymentDone && (
                    <div className="mt-4 sm:mt-6 space-y-3 rounded-md border bg-muted/20 p-3 sm:p-4">
                      <div className="flex items-center justify-between">
                        <p className="text-xs sm:text-sm font-semibold text-foreground">
                          Per-Bag Package Allocation <span className="text-destructive">*</span>
                        </p>
                        <p className="text-[10px] sm:text-xs text-muted-foreground">
                          Select package for each bag separately
                        </p>
                      </div>
                      {Array.from({ length: totalBoxes }).map((_, idx) => {
                        const pkgId = bagPackageIds[idx];
                        const selectedPkg = selectablePaymentTypes.find((p) => p.id === pkgId) || null;
                        const pricing = bagPricingBreakdown[idx];
                        const showDiscountTag =
                          selectedPkg &&
                          (selectedPkg as any).bag_type === "100ml" &&
                          pricing &&
                          Number(pricing.amount || 0) < Number(selectedPkg.amount || 0);
                        return (
                          <div key={`bag-${idx}`} className="rounded-md border bg-background p-2 sm:p-3 shadow-sm">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3 items-end">
                              <div className="space-y-1">
                                <Label className="text-xs sm:text-sm">Bag {idx + 1}</Label>
                                <Select
                                  value={pkgId ? String(pkgId) : ""}
                                  onValueChange={(v) => handleBagPackageChange(idx, Number(v))}
                                >
                                  <SelectTrigger className="h-8 sm:h-9 text-xs sm:text-sm">
                                    <SelectValue placeholder="Select package">
                                      {selectedPkg?.payment_type_name || ""}
                                    </SelectValue>
                                  </SelectTrigger>
                                  <SelectContent>
                                    {selectablePaymentTypes.map((row) => {
                                      const baseAmount = Number(row.amount || 0);
                                      const additional = (row as any)?.bag_type === "100ml"
                                        ? additional100mlPackages.find(
                                          (pkg) => pkg.payment_type_name === row.payment_type_name
                                        )
                                        : null;
                                      const additionalAmount = additional ? Number(additional.amount || 0) : null;
                                      return (
                                        <SelectItem key={row.id} value={String(row.id)}>
                                          {`${row.payment_type_name || "Package"} - ₹${baseAmount.toLocaleString()}${additionalAmount != null
                                            ? `, Additional bag - ₹${additionalAmount.toLocaleString()}`
                                            : ""
                                            }`}
                                        </SelectItem>
                                      );
                                    })}
                                  </SelectContent>
                                </Select>
                              </div>
                              <div className="space-y-1">
                                <p className="text-[10px] sm:text-xs text-muted-foreground">Applied amount</p>
                                <p className="text-sm sm:text-base font-semibold">
                                  ₹{Number(pricing?.amount || 0).toLocaleString()}
                                </p>
                              </div>
                              <div className="space-y-1">
                                <p className="text-[10px] sm:text-xs text-muted-foreground">Rule</p>
                                <p className="text-xs sm:text-sm">
                                  {showDiscountTag ? "Additional bag price applied" : "Full package price"}
                                </p>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                      <div className="rounded-md border border-primary/20 bg-primary/5 p-2 sm:p-3">
                        <p className="text-[10px] sm:text-xs text-muted-foreground">Calculated total</p>
                        <p className="text-base sm:text-lg font-semibold">₹{Number(calculatedFinalAmount || 0).toLocaleString()}</p>
                      </div>
                    </div>
                  )}

                  {(isInitialPaymentDone || bagPackageIds.slice(0, totalBoxes).some((id) => !!id)) && (
                    <>
                      <div className="mt-3 sm:mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                        <div className="rounded-md border bg-background p-2 sm:p-3">
                          <p className="text-[10px] sm:text-xs text-muted-foreground">
                            Payment Type <span className="text-destructive">*</span>
                          </p>
                          <RadioGroup
                            value={paymentType}
                            onValueChange={(v) => {
                              setPaymentType(v as any);
                              if (v === "PAY_LATER") {
                                setPaymentMode("");
                                setPartialAmount(null);
                              } else if (v === "FULL_PAYMENT") {
                                setPartialAmount(null);
                              } else if (v === "PARTIAL_PAYMENT") {
                                setPartialAmount(null);
                              }
                            }}
                            className="mt-1.5 sm:mt-2 space-y-1.5 sm:space-y-2"
                          >
                            <label className="flex items-center gap-2 cursor-pointer">
                              <RadioGroupItem value="FULL_PAYMENT" />
                              <span className="text-xs sm:text-sm">Full Payment</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                              <RadioGroupItem value="PARTIAL_PAYMENT" />
                              <span className="text-xs sm:text-sm">Partial Payment</span>
                            </label>
                            {!isInitialPaymentDone && (
                              <label className="flex items-center gap-2 cursor-pointer">
                                <RadioGroupItem value="PAY_LATER" />
                                <span className="text-xs sm:text-sm">Pay Later</span>
                              </label>
                            )}
                          </RadioGroup>
                        </div>
                        {(paymentType === "FULL_PAYMENT" || paymentType === "PARTIAL_PAYMENT") && (
                          <div className="rounded-md border bg-background p-2 sm:p-3">
                            <p className="text-[10px] sm:text-xs text-muted-foreground">
                              Payment Mode <span className="text-destructive">*</span>
                            </p>
                            <RadioGroup
                              value={paymentMode}
                              onValueChange={(v) => setPaymentMode(v as any)}
                              className="mt-1.5 sm:mt-2 space-y-1.5 sm:space-y-2"
                            >
                              <label className="flex items-center gap-2 cursor-pointer">
                                <RadioGroupItem value="CASH" />
                                <span className="text-xs sm:text-sm">Cash</span>
                              </label>
                              <label className="flex items-center gap-2 cursor-pointer">
                                <RadioGroupItem value="ONLINE" />
                                <span className="text-xs sm:text-sm">Online transaction</span>
                              </label>
                            </RadioGroup>
                          </div>
                        )}
                      </div>

                      {paymentType === "PARTIAL_PAYMENT" && (
                        <div className="mt-2 sm:mt-3 rounded-md border border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-800 p-2 sm:p-3">
                          <div className="space-y-1">
                            <Label className="text-xs sm:text-sm">
                              Partial Amount <span className="text-destructive">*</span>
                            </Label>
                            <Input
                              type="number"
                              min={1}
                              max={(isInitialPaymentDone ? Number((caseData as any)?.pending_amount || 0) : (finalAmount ?? calculatedFinalAmount ?? selectedPrice)) - 1}
                              value={partialAmount ?? ""}
                              onChange={(e) => {
                                const val = Number(e.target.value);
                                const maxAmount = isInitialPaymentDone ? Number((caseData as any)?.pending_amount || 0) : (finalAmount ?? calculatedFinalAmount ?? selectedPrice);
                                if (val >= maxAmount) {
                                  toast.error(`Partial amount must be less than total (₹${maxAmount.toLocaleString()})`);
                                  return;
                                }
                                setPartialAmount(val || null);
                              }}
                              placeholder={`Enter amount (max ₹${((isInitialPaymentDone ? Number((caseData as any)?.pending_amount || 0) : (finalAmount ?? calculatedFinalAmount ?? selectedPrice)) - 1).toLocaleString()})`}
                              className="h-8 sm:h-9 text-xs sm:text-sm"
                            />
                            <p className="text-[10px] sm:text-xs text-muted-foreground">
                              Pending to pay: ₹{(isInitialPaymentDone ? Number((caseData as any)?.pending_amount || 0) : (finalAmount ?? calculatedFinalAmount ?? selectedPrice)).toLocaleString()}
                              {partialAmount && partialAmount > 0 && partialAmount < (isInitialPaymentDone ? Number((caseData as any)?.pending_amount || 0) : (finalAmount ?? calculatedFinalAmount ?? selectedPrice))
                                ? ` · Remaining after this payment: ₹${((isInitialPaymentDone ? Number((caseData as any)?.pending_amount || 0) : (finalAmount ?? calculatedFinalAmount ?? selectedPrice)) - partialAmount).toLocaleString()}`
                                : ""}
                            </p>
                          </div>
                        </div>
                      )}

                      {paymentType === "PAY_LATER" && (
                        <div className="mt-2 sm:mt-3 rounded-md border border-blue-200 bg-blue-50 dark:bg-blue-950/20 dark:border-blue-800 p-2 sm:p-3">
                          <p className="text-xs sm:text-sm text-blue-700 dark:text-blue-300">
                            The amount of ₹{(isInitialPaymentDone ? Number((caseData as any)?.pending_amount || 0) : (finalAmount ?? calculatedFinalAmount ?? selectedPrice)).toLocaleString()} will remain pending.
                            You can complete payment later from the patient workflow.
                          </p>
                        </div>
                      )}

                      {paymentMode === "CASH" && (
                        <div className="mt-2 sm:mt-3 rounded-md border bg-background p-2 sm:p-3 space-y-2 sm:space-y-3">
                          <div className="space-y-1">
                            <Label className="text-xs sm:text-sm">Remarks</Label>
                            <Input
                              value={cashRemarks}
                              onChange={(e) => setCashRemarks(e.target.value)}
                              placeholder="Enter remarks for cash payment"
                              className="h-8 sm:h-9 text-xs sm:text-sm"
                            />
                          </div>
                        </div>
                      )}

                      {paymentMode === "ONLINE" && (
                        <div className="mt-2 sm:mt-3 rounded-md border bg-background p-2 sm:p-3 space-y-2 sm:space-y-3">
                          <div className="space-y-1">
                            <Label className="text-xs sm:text-sm">
                              Transaction ID <span className="text-destructive">*</span>
                            </Label>
                            <Input
                              value={transactionId}
                              onChange={(e) => setTransactionId(e.target.value)}
                              placeholder="Transaction ID / UTR / Ref No."
                              className="h-8 sm:h-9 text-xs sm:text-sm"
                            />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                            <div className="space-y-1">
                              <Label className="text-xs sm:text-sm">Amount</Label>
                              <Input
                                type="number"
                                value={String(
                                  paymentType === "PARTIAL_PAYMENT"
                                    ? (partialAmount ?? 0)
                                    : (isInitialPaymentDone ? Number((caseData as any)?.pending_amount || 0) : (finalAmount ?? calculatedFinalAmount ?? selectedPrice) ?? 0)
                                )}
                                disabled
                                className="bg-muted h-8 sm:h-9 text-xs sm:text-sm"
                              />
                              <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1">
                                Auto-filled from transaction amount.
                              </p>
                            </div>
                            {/* <div className="space-y-1">
                          <Label className="text-xs sm:text-sm">Status</Label>
                          <Select value={transactionStatus} onValueChange={(v) => setTransactionStatus(v as any)}>
                            <SelectTrigger className="h-8 sm:h-9 text-xs sm:text-sm">
                              <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="SUCCESS">Success</SelectItem>
                              <SelectItem value="PENDING">Pending</SelectItem>
                              <SelectItem value="FAILED">Failed</SelectItem>
                            </SelectContent>
                          </Select>
                        </div> */}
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
                                className="h-8 sm:h-9 text-xs sm:text-sm"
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
                                className="h-8 sm:h-9 text-xs sm:text-sm"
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
                                className="h-7 sm:h-8 text-xs sm:text-sm"
                              >
                                <Upload className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                                Choose File
                              </Button>
                              <span className="text-[10px] sm:text-sm text-muted-foreground truncate max-w-full">
                                {receiptName || (receiptLink ? "Receipt already uploaded" : "No file selected")}
                              </span>
                            </div>
                          </div>

                          {/* <div className="space-y-1">
                        <Label className="text-xs sm:text-sm">Notes (optional)</Label>
                        <Input
                          value={transactionNotes}
                          onChange={(e) => setTransactionNotes(e.target.value)}
                          placeholder="Bank / remarks"
                          className="h-8 sm:h-9 text-xs sm:text-sm"
                        />
                      </div> */}
                        </div>
                      )}
                    </>
                  )}
                </CardContent>
              </Card>
            ) : null}


            {(!isInitialPaymentDone || !isPaymentFullyPaid) ? (
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                <Button
                  type="submit"
                  className="flex-1 sm:flex-none h-9 sm:h-10 text-sm"
                  disabled={paymentTypesLoading || !isFormComplete}
                >
                  <Save className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
                  Save
                </Button>
              </div>
            ) : null}
          </form>
        </CardContent>
      </Card>

      <Dialog
        open={showDurationDialog}
        onOpenChange={(open) => {
          if (!savingDurations) {
            setShowDurationDialog(open);
          }
        }}
      >
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Edit payment durations</DialogTitle>
            <DialogDescription>
              Update duration for Transvidhan 100ml payment packages. Format must be like{" "}
              <span className="font-medium">"Upto 30 Days"</span>,{" "}
              <span className="font-medium">"31-90 Days"</span>, or{" "}
              <span className="font-medium">"1-3 Years"</span>.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 max-h-[60vh] overflow-y-auto text-xs sm:text-sm">
            {bagType100mlPackages.length === 0 ? (
              <p className="text-muted-foreground">No 100ml payment packages found.</p>
            ) : (
              bagType100mlPackages.map((row) => {
                const id = row.id as number;
                const originalDurationRaw =
                  (row as any).duration ||
                  (typeof (row as any).duration_days === "number"
                    ? formatDuration((row as any).duration_days)
                    : "");
                const value = durationEdits[id] ?? originalDurationRaw;
                const error = durationErrors[id];
                return (
                  <div key={id} className="space-y-1 border rounded-md p-2.5 sm:p-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-medium truncate">
                        {(row as any).payment_type_name || "Untitled package"}
                      </div>
                      {/* <span className="text-[10px] sm:text-xs px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                        ID: {id}
                      </span> */}
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] sm:text-xs">
                        Duration <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        value={value}
                        onChange={(e) => {
                          const next = e.target.value;
                          setDurationEdits((prev) => ({ ...prev, [id]: next }));
                          if (durationErrors[id]) {
                            setDurationErrors((prev) => {
                              const copy = { ...prev };
                              delete copy[id];
                              return copy;
                            });
                          }
                        }}
                        placeholder='e.g. "Upto 30 Days", "31-90 Days", "1-3 Years"'
                        maxLength={50}
                        className={error ? "border-destructive" : ""}
                      />
                      {error && <p className="text-[10px] sm:text-xs text-destructive">{error}</p>}
                    </div>
                  </div>
                );
              })
            )}
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowDurationDialog(false)}
              disabled={savingDurations}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={async () => {
                if (bagType100mlPackages.length === 0) {
                  setShowDurationDialog(false);
                  return;
                }
                const nextErrors: Record<number, string> = {};
                const normalizedById: Record<number, string> = {};
                bagType100mlPackages.forEach((row) => {
                  const id = row.id as number;
                  const originalDurationRaw =
                    (row as any).duration ||
                    (typeof (row as any).duration_days === "number"
                      ? formatDuration((row as any).duration_days)
                      : "");
                  const raw = (durationEdits[id] ?? originalDurationRaw).trim();
                  if (!raw) {
                    nextErrors[id] = "Duration is required";
                  } else {
                    const parsed = parseDuration(raw);
                    if (!parsed.normalized) {
                      nextErrors[id] =
                        parsed.error ||
                        'Invalid format. Use "Upto 30 Days", "31-90 Days", or "1-3 Years".';
                    } else {
                      normalizedById[id] = parsed.normalized;
                    }
                  }
                });
                if (Object.keys(nextErrors).length > 0) {
                  setDurationErrors(nextErrors);
                  toast.error("Please fix invalid durations before saving.");
                  return;
                }
                try {
                  setSavingDurations(true);
                  const payload: { id: number | string; duration: string }[] = [];
                  const addedAdditional = new Set<number | string>();

                  bagType100mlPackages.forEach((row) => {
                    const id = row.id as number | string;
                    const newDuration =
                      normalizedById[row.id as number] ||
                      parseDuration(durationEdits[row.id as number] ?? "").normalized ||
                      "";

                    const originalDurationRaw =
                      (row as any).duration ||
                      (typeof (row as any).duration_days === "number"
                        ? formatDuration((row as any).duration_days)
                        : "");
                    const originalDuration =
                      parseDuration(originalDurationRaw).normalized || originalDurationRaw;

                    // Only push 100ml record if duration actually changed
                    if (newDuration !== originalDuration) {
                      payload.push({ id, duration: newDuration });
                    }

                    const relatedAdditional = additional100mlPackages.find(
                      (pkg) => pkg.payment_type_name === row.payment_type_name
                    );
                    if (relatedAdditional && !addedAdditional.has(relatedAdditional.id)) {
                      const additionalOriginalRaw =
                        (relatedAdditional as any).duration ||
                        (typeof (relatedAdditional as any).duration_days === "number"
                          ? formatDuration((relatedAdditional as any).duration_days)
                          : "");
                      const additionalOriginal =
                        parseDuration(additionalOriginalRaw).normalized || additionalOriginalRaw;

                      // Only push related Additional 100ml if its duration would change
                      if (newDuration !== additionalOriginal) {
                        addedAdditional.add(relatedAdditional.id as number | string);
                        payload.push({
                          id: relatedAdditional.id,
                          duration: newDuration,
                        });
                      }
                    }
                  });

                  if (payload.length === 0) {
                    toast.success("No duration changes to save");
                    setShowDurationDialog(false);
                    setSavingDurations(false);
                    return;
                  }

                  await dispatch(bulkUpdatePregenPaymentDurations(payload) as any);
                  toast.success("Payment durations updated");
                  setShowDurationDialog(false);
                  // Refresh list to reflect latest durations
                  dispatch(
                    listPregenPaymentTypes({
                      category_type: "Transvidhan",
                      per_page: 50,
                      page_no: 1,
                    }) as any
                  );
                } catch (err: any) {
                  toast.error(err?.message || "Failed to update payment durations");
                } finally {
                  setSavingDurations(false);
                }
              }}
              disabled={savingDurations || bagType100mlPackages.length === 0}
            >
              {savingDurations && (
                <Loader2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2 animate-spin" />
              )}
              Save durations
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
