import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/redux/store";
import {
  generateTransvidanAccountabilityPdf,
  getTransvidanCase,
  updateTransvidanCase,
} from "@/redux/Action/action";
import { ArrowLeft, Plus, Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ThreeStepHeader } from "./TransvidhanStepHeader";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { toast } from "sonner";

const splitDateTime = (iso?: string) => {
  if (!iso) return { date: "", time: "" };
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return { date: "", time: "" };
  const date = d.toISOString().slice(0, 10);
  const time = d.toISOString().slice(11, 16);
  return { date, time };
};

const joinDateTime = (date: string, time: string) => {
  if (!date || !time) return undefined;
  return `${date}T${time}:00.000Z`;
};

const pad2 = (n: number) => String(n).padStart(2, "0");
const formatYMD = (d: Date) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;

const addDays = (d: Date, days: number) => {
  const out = new Date(d);
  out.setDate(out.getDate() + days);
  return out;
};

const addYears = (d: Date, years: number) => {
  const out = new Date(d);
  out.setFullYear(out.getFullYear() + years);
  return out;
};

// Allow up to 5 digits before decimal and 2 digits after.
// Only digits and a single '.' are allowed, and value cannot start with '.'.
const sanitizeVolumeInput = (value: string): string => {
  // Keep only digits and dots
  let v = value.replace(/[^0-9.]/g, "");
  // Disallow starting with '.'
  if (v.startsWith(".")) v = v.slice(1);
  if (!v) return v;

  // Detect a trailing '.' with no decimals yet so we can preserve it
  const dotIndex = v.indexOf(".");
  const hasTrailingDot = dotIndex !== -1 && dotIndex === v.length - 1;

  const parts = v.split(".");
  const intRaw = parts[0] ?? "";
  const decimalsRaw = parts.slice(1).join(""); // merge any extra dots part

  const intPart = intRaw.slice(0, 5);
  const decPart = decimalsRaw.slice(0, 2);

  if (hasTrailingDot && decPart.length === 0) {
    // User typed e.g. "1." — keep the dot while no decimals yet
    return intPart ? `${intPart}.` : "";
  }

  return decPart ? `${intPart}.${decPart}` : intPart;
};

// returns max duration like {unit:"years", value:3} from "1-3 Years"
const parseMaxDuration = (duration?: string) => {
  if (!duration) return null;
  const s = duration
    .trim()
    .toLowerCase()
    // normalize dash variants like 31–90
    .replace(/[–—]/g, "-")
    .replace(/\s+/g, " ");

  const uptoDays = s.match(/up\s*to\s*(\d+)\s*days?/) || s.match(/upto\s*(\d+)\s*days?/);
  if (uptoDays) return { unit: "days" as const, value: Number(uptoDays[1]) };
  const rangeDays = s.match(/(\d+)\s*-\s*(\d+)\s*days?/);
  if (rangeDays) return { unit: "days" as const, value: Number(rangeDays[2]) };
  const singleDays = s.match(/(^| )(\d+)\s*days?( |$)/);
  if (singleDays) return { unit: "days" as const, value: Number(singleDays[2]) };
  const rangeYears = s.match(/(\d+)\s*-\s*(\d+)\s*years?/);
  if (rangeYears) return { unit: "years" as const, value: Number(rangeYears[2]) };
  const singleYears = s.match(/(\d+)\s*years?/);
  if (singleYears) return { unit: "years" as const, value: Number(singleYears[1]) };

  // fallback: "31-90" without unit (assume days)
  const rangeNoUnit = s.match(/(\d+)\s*-\s*(\d+)/);
  if (rangeNoUnit) return { unit: "days" as const, value: Number(rangeNoUnit[2]) };

  // fallback: pick max number and infer unit from text
  const nums = Array.from(s.matchAll(/\d+/g))
    .map((m) => Number(m[0]))
    .filter((n) => Number.isFinite(n));
  if (nums.length > 0) {
    const max = Math.max(...nums);
    return { unit: s.includes("year") ? ("years" as const) : ("days" as const), value: max };
  }
  return null;
};

export default function ThreeStepSampleReceived() {
  const navigate = useNavigate();
  const { id: caseId } = useParams<{ id: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const { selected: caseData, detailsLoading } = useSelector((s: RootState) => s.transvidan);
  const { user: reduxUser } = useSelector((s: RootState) => (s as any).auth || { user: null });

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

  const isTransvidanHospital = userRole === "TRANSVIDHAN_HOSPITAL";

  const [collectionDate, setCollectionDate] = useState("");
  const [collectionTime, setCollectionTime] = useState("");
  const [receivedDate, setReceivedDate] = useState("");
  const [receivedTime, setReceivedTime] = useState("");
  const [receivedBy, setReceivedBy] = useState("");
  const [processedDate, setProcessedDate] = useState("");
  const [processedTime, setProcessedTime] = useState("");
  const [totalCassettesCryo, setTotalCassettesCryo] = useState<string>("");
  const [condition, setCondition] = useState("");
  // const [remainingCassettesCryo, setRemainingCassettesCryo] = useState<string>("");

  // Product Accountability Record fields (from the sheet)
  const [productCode, setProductCode] = useState("");
  const [sampleSource, setSampleSource] = useState("");
  const [apheresisDoneDate, setApheresisDoneDate] = useState("");
  const [initialSampleVolumeMl, setInitialSampleVolumeMl] = useState<string>("");
  const [viableCd45, setViableCd45] = useState<string>("");
  const [cd34PercentOfCd45, setCd34PercentOfCd45] = useState<string>("");
  const [totalCd34, setTotalCd34] = useState<string>("");
  const [viabilityCd34Percent, setViabilityCd34Percent] = useState<string>("");
  const [finalProductVolumeMl, setFinalProductVolumeMl] = useState<string>("");
  const [volumePerBagMlList, setVolumePerBagMlList] = useState<string[]>([]);
  const [newVolumePerBagMl, setNewVolumePerBagMl] = useState<string>("");
  const [cryoExpiryDate, setCryoExpiryDate] = useState("");

  const isViewOnly = useMemo(() => {
    const status = (caseData as any)?.status;
    const step = (caseData as any)?.enrollment_step;
    return (
      status === "sample-processing" ||
      status === "product-shipment" ||
      step === "sample-processing" ||
      step === "product-shipment"
    );
  }, [caseData]);

  // Get today's date in YYYY-MM-DD format for max date restriction
  const todayDate = useMemo(() => formatYMD(new Date()), []);
  const paymentDuration = useMemo(
    () => (caseData as any)?.payment_package_duration as string | undefined,
    [caseData]
  );

  useEffect(() => {
    if (caseId) dispatch(getTransvidanCase(caseId));
  }, [dispatch, caseId]);

  useEffect(() => {
    if (isTransvidanHospital && caseData) {
      navigate(`/transvidhan/patient-view/${caseId}`);
    }
  }, [isTransvidanHospital, caseData, navigate, caseId]);

  useEffect(() => {
    if (!caseData) return;

    const par = (caseData as any).product_accountability_record || {};
    const col = splitDateTime((caseData as any).sample_collection_datetime);
    const rec = splitDateTime((caseData as any).sample_received_datetime);
    const proc = splitDateTime((caseData as any).sample_processed_datetime);

    if (!collectionDate && col.date) setCollectionDate(col.date);
    if (!collectionTime && col.time) setCollectionTime(col.time);
    if (!receivedDate && rec.date) setReceivedDate(rec.date);
    if (!receivedTime && rec.time) setReceivedTime(rec.time);
    if (!processedDate && proc.date) setProcessedDate(proc.date);
    if (!processedTime && proc.time) setProcessedTime(proc.time);

    if (!receivedBy && (caseData as any).sample_received_by)
      setReceivedBy((caseData as any).sample_received_by);

    if (!totalCassettesCryo && typeof (caseData as any).total_cassettes_cryo_preserved === "number") {
      setTotalCassettesCryo(String((caseData as any).total_cassettes_cryo_preserved));
    }
    // if (!remainingCassettesCryo && typeof (caseData as any).remaining_cassettes_cryo_preserved === "number") {
    //   setRemainingCassettesCryo(String((caseData as any).remaining_cassettes_cryo_preserved));
    // }

    if (!productCode && par.product_code) setProductCode(par.product_code);
    if (!sampleSource && par.sample_source) setSampleSource(par.sample_source);
    if (!apheresisDoneDate && par.apheresis_done_date) setApheresisDoneDate(par.apheresis_done_date);
    if (!initialSampleVolumeMl && par.initial_sample_volume_ml != null) setInitialSampleVolumeMl(String(par.initial_sample_volume_ml));
    if (!viableCd45 && par.viable_cd45_count_cells_per_ul != null) setViableCd45(String(par.viable_cd45_count_cells_per_ul));
    if (!cd34PercentOfCd45 && par.cd34_percent_of_cd45 != null) setCd34PercentOfCd45(String(par.cd34_percent_of_cd45));
    if (!totalCd34 && par.total_cd34_count_cells_per_ul != null) setTotalCd34(String(par.total_cd34_count_cells_per_ul));
    if (!viabilityCd34Percent && par.viability_cd34_percent != null) setViabilityCd34Percent(String(par.viability_cd34_percent));
    if (!finalProductVolumeMl && par.final_product_volume_ml != null) setFinalProductVolumeMl(String(par.final_product_volume_ml));
    if (volumePerBagMlList.length === 0) {
      const list = (par as any).volume_per_bag_ml_list as number[] | undefined;
      if (Array.isArray(list) && list.length > 0) {
        setVolumePerBagMlList(list.map((n) => String(n)));
      } else if (par.volume_per_bag_ml != null) {
        setVolumePerBagMlList([String(par.volume_per_bag_ml)]);
      }
    }
    if (!cryoExpiryDate && par.cryopreservation_expiry_date) setCryoExpiryDate(par.cryopreservation_expiry_date);
  }, [
    caseData,
    collectionDate,
    collectionTime,
    receivedDate,
    receivedTime,
    processedDate,
    processedTime,
    receivedBy,
    totalCassettesCryo,
    // remainingCassettesCryo,
    productCode,
    sampleSource,
    apheresisDoneDate,
    initialSampleVolumeMl,
    viableCd45,
    cd34PercentOfCd45,
    totalCd34,
    viabilityCd34Percent,
    finalProductVolumeMl,
    volumePerBagMlList,
    cryoExpiryDate,
  ]);

  // Auto-calculate Cryopreservation Expiry Date from payment_package_duration (e.g., "1-3 Years")
  useEffect(() => {
    // In view-only mode we still allow computing if backend didn't store it yet,
    // but we never overwrite an existing stored value.
    if (isViewOnly && cryoExpiryDate) return;
    if (!paymentDuration) return;
    // Always compute immediately from package duration (base date = today).
    const base = new Date();
    base.setHours(0, 0, 0, 0);
    if (Number.isNaN(base.getTime())) return;

    const max = parseMaxDuration(paymentDuration);
    if (!max) return;

    const computed =
      max.unit === "years"
        ? formatYMD(addYears(base, max.value))
        : formatYMD(addDays(base, max.value));

    if (computed && computed !== cryoExpiryDate) {
      setCryoExpiryDate(computed);
    }
  }, [cryoExpiryDate, isViewOnly, paymentDuration]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!caseId || !caseData) {
      toast.error("Case not found. Please open from a patient.");
      navigate("/transvidhan");
      return;
    }

    if (isViewOnly) {
      navigate(`/transvidhan/workflow/product-retrieval/${caseId}`);
      return;
    }

    if (!collectionDate || !collectionTime) {
      toast.error("Please enter sample collection date and time.");
      return;
    }
    if (!receivedDate || !receivedTime) {
      toast.error("Please enter sample received date and time.");
      return;
    }
    if (!receivedBy.trim()) {
      toast.error("Please enter sample received by.");
      return;
    }
    if (!processedDate || !processedTime) {
      toast.error("Please enter sample processed date and time.");
      return;
    }
    if (totalCassettesCryo === "" || Number.isNaN(Number(totalCassettesCryo)) || Number(totalCassettesCryo) < 0) {
      toast.error("Please enter total no of cassettes cryo preserved.");
      return;
    }
    // if (
    //   remainingCassettesCryo === "" ||
    //   Number.isNaN(Number(remainingCassettesCryo)) ||
    //   Number(remainingCassettesCryo) < 0
    // ) {
    //   toast.error("Please enter remaining cassettes cryo preserved.");
    //   return;
    // }
    if (!productCode.trim()) {
      toast.error("Product code is required (Product Accountability Record).");
      return;
    }
    if (!sampleSource.trim()) {
      toast.error("Sample source is required (Product Accountability Record).");
      return;
    }
    if (!apheresisDoneDate) {
      toast.error("Apheresis done date is required (Product Accountability Record).");
      return;
    }
    const requiredNumbers: Array<[string, string]> = [
      ["Initial Sample Volume (mL)", initialSampleVolumeMl],
      ["Viable CD45 Count (Cells/μL)", viableCd45],
      ["CD34% of CD45 (%)", cd34PercentOfCd45],
      ["Total CD34 Count (Cells/μL)", totalCd34],
      ["Viability of CD34% (%)", viabilityCd34Percent],
      ["Final Product Volume (mL)", finalProductVolumeMl],
    ];
    for (const [label, val] of requiredNumbers) {
      const n = Number(val);
      if (val === "" || Number.isNaN(n)) {
        toast.error(`${label} is required (Product Accountability Record).`);
        return;
      }
    }

    const nonEmptyVolumes = volumePerBagMlList.filter((v) => v.trim() !== "");
    if (nonEmptyVolumes.length === 0) {
      toast.error("At least one Volume / Bag (mL) is required (Product Accountability Record).");
      return;
    }
    for (const v of nonEmptyVolumes) {
      const n = Number(v);
      if (v === "" || Number.isNaN(n)) {
        toast.error("All Volume / Bag (mL) values must be valid numbers.");
        return;
      }
      if (n <= 0) {
        toast.error("Volume / Bag (mL) values must be greater than 0.");
        return;
      }
    }
    if (!cryoExpiryDate) {
      toast.error("Cryopreservation expiry date is required (Product Accountability Record).");
      return;
    }

    try {
      // Advance to next step (using existing backend stage model)
      await dispatch(
        updateTransvidanCase(caseId, {
          sample_collection_datetime: joinDateTime(collectionDate, collectionTime),
          sample_received_datetime: joinDateTime(receivedDate, receivedTime),
          sample_received_by: receivedBy.trim(),
          sample_processed_datetime: joinDateTime(processedDate, processedTime),
          total_cassettes_cryo_preserved: Number(totalCassettesCryo),
          remaining_cassettes_cryo_preserved: Number(totalCassettesCryo),

          product_accountability_record: {
            product_code: productCode.trim(),
            sample_source: sampleSource.trim(),
            apheresis_done_date: apheresisDoneDate,
            initial_sample_volume_ml: Number(initialSampleVolumeMl),
            viable_cd45_count_cells_per_ul: Number(viableCd45),
            cd34_percent_of_cd45: Number(cd34PercentOfCd45),
            total_cd34_count_cells_per_ul: Number(totalCd34),
            viability_cd34_percent: Number(viabilityCd34Percent),
            final_product_volume_ml: Number(finalProductVolumeMl),
            volume_per_bag_ml: Number(nonEmptyVolumes[0]),
            volume_per_bag_ml_list: nonEmptyVolumes.map((v) => Number(v)),
            cryopreservation_expiry_date: cryoExpiryDate,
          },

          enrollment_step: "sample-processing",
          status: "sample-processing",
        } as any) as any
      );

      // Generate Product Accountability PDF at Step 2 and persist link.
      try {
        const pdfRes = (await dispatch(generateTransvidanAccountabilityPdf(caseId) as any)) as any;
        const link = pdfRes?.data?.link as string | undefined;
        if (link) {
          await dispatch(updateTransvidanCase(caseId, { accountability_sheet_link: link } as any) as any);
        }
      } catch (e: any) {
        // Do not block progression if PDF generation fails
        toast.error(e?.message || "Failed to generate Product Accountability Record PDF");
      }

      toast.success("Sample received details saved");
      navigate(`/transvidhan/workflow/product-retrieval/${caseId}`);
    } catch (err: any) {
      toast.error(err?.message || "Failed to save sample received details");
    }
  };

  return (
    <div className="min-h-screen p-3 sm:p-4 lg:p-8 space-y-4 sm:space-y-6 animate-fade-in">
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
            <BreadcrumbPage className="text-xs sm:text-sm">Workflow - Sample Received</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex flex-col gap-2 sm:gap-3">
        <div className="flex items-start sm:items-center gap-3 sm:gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(`/transvidhan/workflow/payment/${caseId}`)}
            className="h-8 w-8 sm:h-10 sm:w-10 shrink-0"
          >
            <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
          </Button>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-foreground">
              Sample Received Details
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">Step 2 of 3</p>
          </div>
        </div>
        <ThreeStepHeader current={2} caseId={caseId} caseData={caseData as any} />
      </div>

      <Card className="mx-auto border-primary/10 shadow-sm">
        <CardHeader className="border-b bg-gradient-to-r from-primary/5 to-transparent p-3 sm:p-4 lg:p-6">
          <CardTitle className="text-base sm:text-lg">Sample Received</CardTitle>
        </CardHeader>
        <CardContent className="p-3 sm:p-4 lg:p-6 pt-4 sm:pt-6">
          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
            <div className="rounded-lg border bg-muted/20 p-3 sm:p-4">
              <p className="text-xs sm:text-sm font-semibold text-foreground">Timeline</p>
              <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1">
                Sample collection, received, and processed timestamps.
              </p>

              <div className="mt-3 sm:mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 lg:gap-6">
                <div className="space-y-1.5 sm:space-y-2">
                  <Label className="text-xs sm:text-sm">
                    Sample Collection Date <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    type="date"
                    value={collectionDate}
                    onChange={(e) => setCollectionDate(e.target.value)}
                    disabled={detailsLoading || isViewOnly}
                    max={todayDate}
                    className="h-9 sm:h-10 text-sm"
                  />
                </div>
                <div className="space-y-1.5 sm:space-y-2">
                  <Label className="text-xs sm:text-sm">
                    Sample Collection Time <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    type="time"
                    value={collectionTime}
                    onChange={(e) => setCollectionTime(e.target.value)}
                    disabled={detailsLoading || isViewOnly}
                    className="h-9 sm:h-10 text-sm"
                  />
                </div>

                <div className="space-y-1.5 sm:space-y-2">
                  <Label className="text-xs sm:text-sm">
                    Sample Received Date <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    type="date"
                    value={receivedDate}
                    onChange={(e) => setReceivedDate(e.target.value)}
                    disabled={detailsLoading || isViewOnly}
                    max={todayDate}
                    className="h-9 sm:h-10 text-sm"
                  />
                </div>
                <div className="space-y-1.5 sm:space-y-2">
                  <Label className="text-xs sm:text-sm">
                    Sample Received Time <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    type="time"
                    value={receivedTime}
                    onChange={(e) => setReceivedTime(e.target.value)}
                    disabled={detailsLoading || isViewOnly}
                    className="h-9 sm:h-10 text-sm"
                  />
                </div>

                

                <div className="space-y-1.5 sm:space-y-2">
                  <Label className="text-xs sm:text-sm">
                    Sample Processed Date <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    type="date"
                    value={processedDate}
                    onChange={(e) => setProcessedDate(e.target.value)}
                    disabled={detailsLoading || isViewOnly}
                    max={todayDate}
                    className="h-9 sm:h-10 text-sm"
                  />
                </div>
                <div className="space-y-1.5 sm:space-y-2">
                  <Label className="text-xs sm:text-sm">
                    Sample Processed Time <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    type="time"
                    value={processedTime}
                    onChange={(e) => setProcessedTime(e.target.value)}
                    disabled={detailsLoading || isViewOnly}
                    className="h-9 sm:h-10 text-sm"
                  />
                </div>
                <div className="space-y-1.5 sm:space-y-2">
                  <Label className="text-xs sm:text-sm">
                    Sample Received By <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    value={receivedBy}
                    onChange={(e) => setReceivedBy(e.target.value)}
                    placeholder="Name"
                    disabled={detailsLoading || isViewOnly}
                    className="h-9 sm:h-10 text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-lg border bg-background p-3 sm:p-4 shadow-sm">
              <p className="text-xs sm:text-sm font-semibold text-foreground">Product Accountability Record</p>
              <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1">
                All fields below are mandatory (as per the accountability sheet).
              </p>
              <div className="mt-3 sm:mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 lg:gap-6">
                <div className="space-y-1.5 sm:space-y-2">
                  <Label className="text-xs sm:text-sm">
                    Total no of cassettes cryo preserved <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    type="number"
                    value={totalCassettesCryo}
                    onChange={(e) => setTotalCassettesCryo(e.target.value)}
                    placeholder="0"
                    disabled={detailsLoading || isViewOnly}
                    className="h-9 sm:h-10 text-sm"
                  />
                </div>
                {/* <div className="space-y-1.5 sm:space-y-2">
                  <Label className="text-xs sm:text-sm">
                    Remaining cassettes cryo preserved <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    type="number"
                    value={remainingCassettesCryo}
                    onChange={(e) => setRemainingCassettesCryo(e.target.value)}
                    placeholder="0"
                    disabled={detailsLoading || isViewOnly}
                    className="h-9 sm:h-10 text-sm"
                  />
                </div> */}
                <div className="space-y-1.5 sm:space-y-2">
                  <Label className="text-xs sm:text-sm">
                    Cryopreservation Expiry Date <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    type="date"
                    value={cryoExpiryDate}
                    disabled
                    className="bg-muted h-9 sm:h-10 text-sm"
                  />
                  <p className="text-[10px] sm:text-xs text-muted-foreground">
                    Auto-calculated from package duration ({(caseData as any)?.payment_package_duration || "—"}).
                  </p>
                </div>
                <div className="space-y-1.5 sm:space-y-2">
                  <Label className="text-xs sm:text-sm">
                    Product Code <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    value={productCode}
                    onChange={(e) => setProductCode(e.target.value)}
                    placeholder="e.g., HS0"
                    disabled={detailsLoading || isViewOnly}
                    className="h-9 sm:h-10 text-sm"
                  />
                </div>
                <div className="space-y-1.5 sm:space-y-2">
                  <Label className="text-xs sm:text-sm">
                    Sample Source <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    value={sampleSource}
                    onChange={(e) => setSampleSource(e.target.value)}
                    placeholder="e.g., Peripheral Blood Stem Cells Apheresis Product"
                    disabled={detailsLoading || isViewOnly}
                    className="h-9 sm:h-10 text-sm"
                  />
                </div>

                <div className="space-y-1.5 sm:space-y-2">
                  <Label className="text-xs sm:text-sm">
                    Apheresis done Date <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    type="date"
                    value={apheresisDoneDate}
                    onChange={(e) => setApheresisDoneDate(e.target.value)}
                    disabled={detailsLoading || isViewOnly}
                    max={todayDate}
                    className="h-9 sm:h-10 text-sm"
                  />
                </div>
                <div className="space-y-1.5 sm:space-y-2">
                  <Label className="text-xs sm:text-sm">
                    Initial Sample Volume (mL) <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    type="number"
                    value={initialSampleVolumeMl}
                    onChange={(e) => setInitialSampleVolumeMl(e.target.value)}
                    placeholder="mL"
                    disabled={detailsLoading || isViewOnly}
                    className="h-9 sm:h-10 text-sm"
                  />
                </div>

                <div className="space-y-1.5 sm:space-y-2">
                  <Label className="text-xs sm:text-sm">
                    Viable CD45 Count (Cells/μL) <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    type="number"
                    value={viableCd45}
                    onChange={(e) => setViableCd45(e.target.value)}
                    placeholder="Cells/μL"
                    disabled={detailsLoading || isViewOnly}
                    className="h-9 sm:h-10 text-sm"
                  />
                </div>
                <div className="space-y-1.5 sm:space-y-2">
                  <Label className="text-xs sm:text-sm">
                    CD34% of CD45 (%) <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    type="number"
                    value={cd34PercentOfCd45}
                    onChange={(e) => setCd34PercentOfCd45(e.target.value)}
                    placeholder="%"
                    disabled={detailsLoading || isViewOnly}
                    className="h-9 sm:h-10 text-sm"
                  />
                </div>

                <div className="space-y-1.5 sm:space-y-2">
                  <Label className="text-xs sm:text-sm">
                    Total CD34 Count (Cells/μL) <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    type="number"
                    value={totalCd34}
                    onChange={(e) => setTotalCd34(e.target.value)}
                    placeholder="Cells/μL"
                    disabled={detailsLoading || isViewOnly}
                    className="h-9 sm:h-10 text-sm"
                  />
                </div>
                <div className="space-y-1.5 sm:space-y-2">
                  <Label className="text-xs sm:text-sm">
                    Viability of CD34% (%) <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    type="number"
                    value={viabilityCd34Percent}
                    onChange={(e) => setViabilityCd34Percent(e.target.value)}
                    placeholder="%"
                    disabled={detailsLoading || isViewOnly}
                    className="h-9 sm:h-10 text-sm"
                  />
                </div>

                <div className="space-y-1.5 sm:space-y-2">
                  <Label className="text-xs sm:text-sm">
                    Final Product Volume (mL) <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    type="number"
                    value={finalProductVolumeMl}
                    onChange={(e) => setFinalProductVolumeMl(e.target.value)}
                    placeholder="mL"
                    disabled={detailsLoading || isViewOnly}
                    className="h-9 sm:h-10 text-sm"
                  />
                </div>

                <div className="space-y-1.5 sm:space-y-2">
                  <Label className="text-xs sm:text-sm">
                    Volume / Bag (mL) <span className="text-destructive">*</span>
                  </Label>
                  {/* chips showing added volumes */}
                  {volumePerBagMlList.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {volumePerBagMlList.map((val, idx) => (
                        <div
                          key={`${val}-${idx}`}
                          className="inline-flex items-center gap-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 text-xs"
                        >
                          <span>{val} mL</span>
                          {!isViewOnly && (
                            <button
                              type="button"
                              className="inline-flex items-center justify-center rounded-full hover:bg-emerald-100"
                              onClick={() =>
                                setVolumePerBagMlList((prev) =>
                                  prev.filter((_, i) => i !== idx)
                                )
                              }
                              disabled={detailsLoading}
                            >
                              <X className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                  {/* input + plus to add new volume */}
                  {!isViewOnly && (
                    <div className="mt-2 flex items-center gap-2">
                      <Input
                        type="text"
                        inputMode="decimal"
                        value={newVolumePerBagMl}
                        onChange={(e) => setNewVolumePerBagMl(sanitizeVolumeInput(e.target.value))}
                        placeholder="mL"
                        disabled={detailsLoading}
                        className="h-9 sm:h-10 text-sm max-w-[200px]"
                      />
                      <Button
                        type="button"
                        size="icon"
                        variant="outline"
                        className="h-8 w-8"
                        disabled={detailsLoading}
                        onClick={() => {
                          const raw = newVolumePerBagMl.trim();
                          const n = Number(raw);
                          if (!raw || Number.isNaN(n)) {
                            toast.error("Enter a valid Volume / Bag (mL) before adding.");
                            return;
                          }
                          if (n <= 0) {
                            toast.error("Volume / Bag (mL) must be greater than 0.");
                            return;
                          }
                          setVolumePerBagMlList((prev) => [...prev, raw]);
                          setNewVolumePerBagMl("");
                        }}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>

                {/* <div className="space-y-1.5 sm:space-y-2 sm:col-span-2">
                  <Label className="text-xs sm:text-sm">Condition (optional)</Label>
                  <Input
                    value={condition}
                    onChange={(e) => setCondition(e.target.value)}
                    placeholder="e.g., Cold chain intact"
                    disabled={detailsLoading || isViewOnly}
                    className="h-9 sm:h-10 text-sm"
                  />
                </div> */}
              </div>
            </div>

            {!isViewOnly ? (
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                <Button type="submit" disabled={detailsLoading} className="flex-1 sm:flex-none h-9 sm:h-10 text-sm">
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
