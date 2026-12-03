import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/redux/store";
import { getTransvidanCase, updateTransvidanCase } from "@/redux/Action/action";
import { ArrowLeft, Save, Upload, X, Plus, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { ThreeStepHeader } from "./TransvidhanStepHeader";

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

// Allow up to 5 digits before decimal and 2 digits after.
// Only digits and a single '.' are allowed, and value cannot start with '.'.
const sanitizeVolumeInput = (value: string): string => {
  let v = value.replace(/[^0-9.]/g, "");
  if (v.startsWith(".")) v = v.slice(1);
  if (!v) return v;

  const dotIndex = v.indexOf(".");
  const hasTrailingDot = dotIndex !== -1 && dotIndex === v.length - 1;

  const parts = v.split(".");
  const intRaw = parts[0] ?? "";
  const decimalsRaw = parts.slice(1).join("");

  const intPart = intRaw.slice(0, 5);
  const decPart = decimalsRaw.slice(0, 2);

  if (hasTrailingDot && decPart.length === 0) {
    return intPart ? `${intPart}.` : "";
  }

  return decPart ? `${intPart}.${decPart}` : intPart;
};

export default function ThreeStepProductRetrieval() {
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

  const isViewOnly = useMemo(() => {
    if (isTransvidanHospital) return true;
    const status = (caseData as any)?.status;
    const remaining = (caseData as any)?.remaining_cassettes_cryo_preserved;
    return status === "product-shipment" && Number(remaining) === 0;
  }, [caseData, isTransvidanHospital]);

  const isProductRetrievalDone = useMemo(() => {
    const status = (caseData as any)?.status;
    const step = (caseData as any)?.enrollment_step;
    return status === "product-shipment" || step === "product-shipment" || status === "completed" || step === "completed";
  }, [caseData]);

  const [retrievalDate, setRetrievalDate] = useState("");
  const [retrievalTime, setRetrievalTime] = useState("");

  const [deliveryHospitalDemographics, setDeliveryHospitalDemographics] = useState("");
  const [doctorDemographics, setDoctorDemographics] = useState("");

  const [totalCassettesDispatched, setTotalCassettesDispatched] = useState<string>("");
  const [logisticsDetails, setLogisticsDetails] = useState("");

  const [notes, setNotes] = useState("");
  const [docFile, setDocFile] = useState<File | null>(null);
  const [docName, setDocName] = useState("");

  const todayDate = useMemo(() => formatYMD(new Date()), []);

  const totalCryoPreserved = Number((caseData as any)?.total_cassettes_cryo_preserved);
  const [volumePerBagMlList, setVolumePerBagMlList] = useState<string[]>([]);
  const [newVolumePerBagMl, setNewVolumePerBagMl] = useState<string>("");

  useEffect(() => {
    if (caseId) dispatch(getTransvidanCase(caseId));
  }, [dispatch, caseId]);

  useEffect(() => {
    if (isTransvidanHospital && caseData) {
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
      const isSampleReceivedDone = downstreamSteps.includes(step) || downstreamSteps.includes(status);
      if (!isSampleReceivedDone) {
        toast.error("Sample collection is not done yet. Please wait until Sample Received details are completed.");
        navigate(`/transvidhan/patient-view/${caseId}`);
      }
    }
  }, [isTransvidanHospital, caseData, navigate, caseId]);

  useEffect(() => {
    if (!caseData) return;

    const pr = (caseData as any).product_retrieval_details || {};
    const dt = splitDateTime(pr.product_retrieval_datetime);
    if (!retrievalDate && dt.date) setRetrievalDate(dt.date);
    if (!retrievalTime && dt.time) setRetrievalTime(dt.time);

    if (!deliveryHospitalDemographics && pr.delivery_hospital_details_demographics)
      setDeliveryHospitalDemographics(pr.delivery_hospital_details_demographics);
    if (!doctorDemographics && pr.doctor_details_demographics)
      setDoctorDemographics(pr.doctor_details_demographics);

    if (!totalCassettesDispatched && typeof (caseData as any).total_cassettes_dispatched === "number")
      setTotalCassettesDispatched(String((caseData as any).total_cassettes_dispatched));
    if (!logisticsDetails && pr.logistics_details) setLogisticsDetails(pr.logistics_details);

    if (volumePerBagMlList.length === 0) {
      const list = pr.volume_per_bag_ml_list as number[] | undefined;
      if (Array.isArray(list) && list.length > 0) {
        setVolumePerBagMlList(list.map((n) => String(n)));
      } else if (pr.volume_per_bag_ml != null) {
        setVolumePerBagMlList([String(pr.volume_per_bag_ml)]);
      }
    }
  }, [
    caseData,
    retrievalDate,
    retrievalTime,
    deliveryHospitalDemographics,
    doctorDemographics,
    totalCassettesDispatched,
    logisticsDetails,
    volumePerBagMlList,
  ]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!caseId || !caseData) {
      toast.error("Case not found. Please open from a patient.");
      navigate("/transvidhan");
      return;
    }

    if (isViewOnly) {
      navigate(`/transvidhan/patient-view/${caseId}`);
      return;
    }

    const dispatchedCount = Number(totalCassettesDispatched);

    if (!retrievalDate || !retrievalTime) {
      toast.error("Please enter date and time.");
      return;
    }

    // Prevent past dates for retrieval
    // if (retrievalDate < todayDate) {
    //   toast.error("Retrieval date cannot be in the past.");
    //   return;
    // }

    if (!deliveryHospitalDemographics.trim()) {
      toast.error("Delivery hospital details demographics is required.");
      return;
    }
    if (!doctorDemographics.trim()) {
      toast.error("Doctor detail demographics is required.");
      return;
    }

    if (totalCassettesDispatched === "" || Number.isNaN(dispatchedCount) || dispatchedCount < 0) {
      toast.error("Please enter no of cassettes dispatched.");
      return;
    }

    if (!logisticsDetails.trim()) {
      toast.error("Logistics details is required.");
      return;
    }

    // Can't dispatch more than what we have cryo preserved (from Step 2)
    if (!Number.isFinite(totalCryoPreserved) || totalCryoPreserved < 0) {
      toast.error("Total cassettes cryo preserved is missing. Please complete Step 2 first.");
      return;
    }
    if (dispatchedCount > totalCryoPreserved) {
      toast.error(`No of cassettes dispatched cannot be greater than total cassettes cryo preserved (${totalCryoPreserved}).`);
      return;
    }

    const remainingAfterDispatch = totalCryoPreserved - dispatchedCount;
    const nonEmptyVolumes = volumePerBagMlList.filter((v) => v.trim() !== "");

    try {
      if (docFile) {
        await uploadFile(docFile, "transvidan");
      }

      // Finish the 3-step flow by moving forward in the existing backend stage model.
      await dispatch(
        updateTransvidanCase(caseId, {
          total_cassettes_dispatched: dispatchedCount,
          remaining_cassettes_cryo_preserved: remainingAfterDispatch,
          product_retrieval_details: {
            product_retrieval_datetime: joinDateTime(retrievalDate, retrievalTime),
            delivery_hospital_details_demographics: deliveryHospitalDemographics.trim(),
            doctor_details_demographics: doctorDemographics.trim(),
            logistics_details: logisticsDetails.trim(),
            ...(nonEmptyVolumes.length
              ? {
                  volume_per_bag_ml: Number(nonEmptyVolumes[0]),
                  volume_per_bag_ml_list: nonEmptyVolumes.map((v) => Number(v)),
                }
              : {}),
          },

          enrollment_step: "product-shipment",
          status: "product-shipment",
        } as any) as any
      );

      toast.success("Product retrieval details saved");
      navigate(`/transvidhan/patient-view/${caseId}`);
    } catch (err: any) {
      toast.error(err?.message || "Failed to save product retrieval details");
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
            <BreadcrumbPage className="text-xs sm:text-sm">Workflow - Product Retrieval</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex flex-col gap-2 sm:gap-3">
        <div className="flex items-start sm:items-center gap-3 sm:gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(isTransvidanHospital ? `/transvidhan/workflow/payment/${caseId}` : `/transvidhan/workflow/sample-received/${caseId}`)}
            className="h-8 w-8 sm:h-10 sm:w-10 shrink-0"
          >
            <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
          </Button>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-foreground">
              Product Retrieval Details
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">Step 3 of 3</p>
          </div>
        </div>
        <ThreeStepHeader current={3} caseId={caseId} caseData={caseData as any} />
      </div>

      {isTransvidanHospital && !isProductRetrievalDone ? (
        <Card className="mx-auto border-primary/10 shadow-sm">
          <CardContent className="p-8 sm:p-16 flex flex-col items-center justify-center text-center">
            <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center mb-4 sm:mb-6">
              <Clock className="h-8 w-8 text-primary animate-pulse" />
            </div>
            <h2 className="text-lg sm:text-xl font-semibold mb-2 text-foreground">
              Product Retrieval Pending
            </h2>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              This step has not been completed yet. Once the retrieval details are updated by the processing team, you will be able to view them here.
            </p>
          </CardContent>
        </Card>
      ) : (
      <Card className="mx-auto border-primary/10 shadow-sm">
        <CardHeader className="border-b bg-gradient-to-r from-primary/5 to-transparent p-3 sm:p-4 lg:p-6">
          <CardTitle className="text-base sm:text-lg">Product Retrieval</CardTitle>
        </CardHeader>
        <CardContent className="p-3 sm:p-4 lg:p-6 pt-4 sm:pt-6">
          <div className="mb-4 sm:mb-6">
            <div className="overflow-hidden rounded-xl border bg-gradient-to-r from-primary/5 to-transparent shadow-sm">
              <div className="px-3 sm:px-4 py-2 sm:py-3 border-b bg-background/60 backdrop-blur">
                <p className="text-xs sm:text-sm font-semibold text-foreground">Cassettes Summary</p>
                <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5">
                  Quick view of total preserved, dispatched, and remaining cassettes.
                </p>
              </div>

              <div className="p-3 sm:p-4">
                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                  <div className="rounded-lg border bg-background p-2 sm:p-4 shadow-sm">
                    <p className="text-[10px] sm:text-xs text-muted-foreground">Total cryo preserved</p>
                    <p className="mt-0.5 sm:mt-1 text-lg sm:text-2xl lg:text-3xl font-semibold text-foreground leading-none">
                      {typeof (caseData as any)?.total_cassettes_cryo_preserved === "number"
                        ? (caseData as any).total_cassettes_cryo_preserved
                        : "—"}
                    </p>
                  </div>
                  <div className="rounded-lg border bg-background p-2 sm:p-4 shadow-sm">
                    <p className="text-[10px] sm:text-xs text-muted-foreground">Dispatched</p>
                    <p className="mt-0.5 sm:mt-1 text-lg sm:text-2xl lg:text-3xl font-semibold text-foreground leading-none">
                      {typeof (caseData as any)?.total_cassettes_dispatched === "number"
                        ? (caseData as any).total_cassettes_dispatched
                        : "—"}
                    </p>
                  </div>
                  <div className="rounded-lg border bg-background p-2 sm:p-4 shadow-sm">
                    <p className="text-[10px] sm:text-xs text-muted-foreground">Remaining</p>
                    <p className="mt-0.5 sm:mt-1 text-lg sm:text-2xl lg:text-3xl font-semibold text-foreground leading-none">
                      {typeof (caseData as any)?.remaining_cassettes_cryo_preserved === "number"
                        ? (caseData as any).remaining_cassettes_cryo_preserved
                        : "—"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
            <div className="rounded-lg border bg-muted/20 p-3 sm:p-4">
              <p className="text-xs sm:text-sm font-semibold text-foreground">Dispatch Timeline</p>
              <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1">Date and time of product retrieval.</p>
              <div className="mt-3 sm:mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 lg:gap-6">
                <div className="space-y-1.5 sm:space-y-2">
                  <Label className="text-xs sm:text-sm">
                    Date <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    type="date"
                    value={retrievalDate}
                    onChange={(e) => setRetrievalDate(e.target.value)}
                    disabled={detailsLoading || isViewOnly}
                    /* min={todayDate} */
                    className="h-9 sm:h-10 text-sm"
                  />
                </div>
                <div className="space-y-1.5 sm:space-y-2">
                  <Label className="text-xs sm:text-sm">
                    Time <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    type="time"
                    value={retrievalTime}
                    onChange={(e) => setRetrievalTime(e.target.value)}
                    disabled={detailsLoading || isViewOnly}
                    className="h-9 sm:h-10 text-sm"
                  />
                </div>
                <div className="space-y-1.5 sm:space-y-2 sm:col-span-2">
                  <Label className="text-xs sm:text-sm">
                    Delivery Hospital details demographics <span className="text-destructive">*</span>
                  </Label>
                  <Textarea
                    value={deliveryHospitalDemographics}
                    onChange={(e) => setDeliveryHospitalDemographics(e.target.value)}
                    rows={3}
                    disabled={detailsLoading || isViewOnly}
                    placeholder="Enter full hospital details (name, location, address, contact, etc.)"
                    className="text-sm min-h-[80px] sm:min-h-[100px]"
                  />
                </div>
                <div className="space-y-1.5 sm:space-y-2 sm:col-span-2">
                  <Label className="text-xs sm:text-sm">
                    Doctor detail demographics <span className="text-destructive">*</span>
                  </Label>
                  <Textarea
                    value={doctorDemographics}
                    onChange={(e) => setDoctorDemographics(e.target.value)}
                    rows={3}
                    disabled={detailsLoading || isViewOnly}
                    placeholder="Enter full doctor details (name, mobile, address, etc.)"
                    className="text-sm min-h-[80px] sm:min-h-[100px]"
                  />
                </div>
                <div className="space-y-1.5 sm:space-y-2">
                  <Label className="text-xs sm:text-sm">
                    No of cassettes dispatched <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    type="number"
                    value={totalCassettesDispatched}
                    onChange={(e) => {
                      const value = e.target.value;
                      const numericValue = Number(value);

                      if (
                        !Number.isNaN(numericValue) &&
                        Number.isFinite(totalCryoPreserved) &&
                        totalCryoPreserved >= 0 &&
                        numericValue > totalCryoPreserved
                      ) {
                        toast.error(
                          `No of cassettes dispatched cannot be greater than total cassettes cryo preserved (${totalCryoPreserved}).`
                        );
                        setTotalCassettesDispatched(String(totalCryoPreserved));
                        return;
                      }

                      setTotalCassettesDispatched(value);
                    }}
                    placeholder="0"
                    disabled={detailsLoading || isViewOnly}
                    min={0}
                    className="h-9 sm:h-10 text-sm"
                  />
                </div>
                <div className="space-y-1.5 sm:space-y-2 sm:col-span-2">
                  <Label className="text-xs sm:text-sm">
                    Volume / Bag (mL)
                  </Label>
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
                <div className="space-y-1.5 sm:space-y-2 sm:col-span-2">
                  <Label className="text-xs sm:text-sm">
                    Logistics details <span className="text-destructive">*</span>
                  </Label>
                  <Textarea
                    value={logisticsDetails}
                    onChange={(e) => setLogisticsDetails(e.target.value)}
                    rows={2}
                    disabled={detailsLoading || isViewOnly}
                    placeholder="Courier / tracking / ice packs / box no / remarks"
                    className="text-sm min-h-[60px] sm:min-h-[80px]"
                  />
                </div>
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
      )}
    </div>
  );
}
