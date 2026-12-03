import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/redux/store";
import {
  generateProcedureAccountabilityPdf,
  getProcedureCase,

  updateProcedureCase,
} from "@/redux/Action/action";
import { ArrowLeft, Plus, Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SharedSampleReceivedPAR, validatePAR } from "./SharedSampleReceivedPAR"
import { ProcedureStepHeader } from "./ProcedureStepHeader";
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
  const { selected: caseData, detailsLoading } = useSelector((s: RootState) => s.procedure);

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

  const [parData, setParData] = useState<Record<string, any>>({});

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

  // Auto-calculate Cryopreservation Expiry Date from payment_package_duration
  useEffect(() => {
    if (isViewOnly && parData.cryopreservation_expiry_date) return;
    if (!paymentDuration) return;
    const base = new Date();
    base.setHours(0, 0, 0, 0);
    if (Number.isNaN(base.getTime())) return;

    const max = parseMaxDuration(paymentDuration);
    if (!max) return;

    const computed =
      max.unit === "years"
        ? formatYMD(addYears(base, max.value))
        : formatYMD(addDays(base, max.value));

    if (computed && computed !== parData.cryopreservation_expiry_date) {
      setParData((prev) => ({ ...prev, cryopreservation_expiry_date: computed }));
    }
  }, [parData.cryopreservation_expiry_date, isViewOnly, paymentDuration]);





  useEffect(() => {
    if (caseId) dispatch(getProcedureCase(caseId));
  }, [dispatch, caseId]);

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

    if (Object.keys(par).length > 0 && Object.keys(parData).length === 0) {
      setParData({
        ...par,
        total_cassettes_cryo_preserved: (caseData as any).total_cassettes_cryo_preserved
      });
    }
  }, [caseData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!caseId || !caseData) {
      toast.error("Case not found. Please open from a patient.");
      navigate("/transvidhan");
      return;
    }

    if (isViewOnly) {
      navigate(`/transvidhan/procedure/workflow/product-retrieval/${caseId}`);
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

    const parError = validatePAR((caseData as any)?.payment_package_type || (caseData as any)?.payment_package_name, parData);
    if (parError) {
      toast.error(parError);
      return;
    }

    try {
      // Advance to next step
      await dispatch(
        updateProcedureCase(caseId, {
          sample_collection_datetime: joinDateTime(collectionDate, collectionTime),
          sample_received_datetime: joinDateTime(receivedDate, receivedTime),
          sample_received_by: receivedBy.trim(),
          sample_processed_datetime: joinDateTime(processedDate, processedTime),
          total_cassettes_cryo_preserved: Number(parData.total_cassettes_cryo_preserved || 0),
          remaining_cassettes_cryo_preserved: Number(parData.total_cassettes_cryo_preserved || 0),

          product_accountability_record: {
            ...parData,
          },

          enrollment_step: "sample-processing",
          status: "sample-processing",
        } as any) as any
      );

      // Generate Product Accountability PDF at Step 2 and persist link.
      try {
        const packageType = (caseData as any)?.payment_package_type || (caseData as any)?.payment_package_name;
        const pdfRes = (await dispatch(generateProcedureAccountabilityPdf(caseId, packageType) as any)) as any;
        const link = pdfRes?.data?.link as string | undefined;
        if (link) {
          await dispatch(updateProcedureCase(caseId, { accountability_sheet_link: link } as any) as any);
        }
      } catch (e: any) {
        // Do not block progression if PDF generation fails
        toast.error(e?.message || "Failed to generate Product Accountability Record PDF");
      }

      toast.success("Sample received details saved");
      navigate(`/transvidhan/procedure/workflow/product-retrieval/${caseId}`);
    } catch (err: any) {
      toast.error(err?.message || "Failed to save sample received details");
    }
  };
  return (
    <div className="min-h-screen p-3 sm:p-4 lg:p-8 space-y-4 sm:space-y-6 animate-fade-in">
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
            <BreadcrumbPage className="text-xs sm:text-sm">Workflow - Sample Received</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex flex-col gap-2 sm:gap-3">
        <div className="flex items-start sm:items-center gap-3 sm:gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(`/transvidhan/procedure/workflow/payment/${caseId}`)}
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
        <ProcedureStepHeader current={2} caseId={caseId} caseData={caseData as any} />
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

            <SharedSampleReceivedPAR
              packageName={(caseData as any)?.payment_package_type || (caseData as any)?.payment_package_name}
              value={parData}
              onChange={setParData}
              disabled={detailsLoading || isViewOnly}
            />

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
