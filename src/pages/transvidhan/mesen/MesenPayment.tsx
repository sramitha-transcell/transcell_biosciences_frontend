import { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Save, Loader2, Upload } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/redux/store";
import { getMesenCollection, updateMesenCollection, getTransvidhanHospital, listPregenPaymentTypes } from "@/redux/Action/action";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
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

export default function MesenPayment() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { selected, detailsLoading } = useSelector((state: RootState) => state.mesen);
  const { user: reduxUser } = useSelector((s: RootState) => (s as any).auth || { user: null });

  const [saving, setSaving] = useState(false);
  const [sourceOfCells, setSourceOfCells] = useState("");
  const [typeOfCells, setTypeOfCells] = useState("");
  const [costPerMillion, setCostPerMillion] = useState("");
  const [noOfMillion, setNoOfMillion] = useState("");
  const [totalCells, setTotalCells] = useState("");
  const [cost, setCost] = useState("");

  const [paymentMode, setPaymentMode] = useState<"CASH" | "ONLINE" | "PAY_LATER" | "">("");
  const [cashRemarks, setCashRemarks] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [transactionDate, setTransactionDate] = useState("");
  const [transactionTime, setTransactionTime] = useState("");
  const [receiptLink, setReceiptLink] = useState("");
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptName, setReceiptName] = useState("");

  const [modeOfDispatch, setModeOfDispatch] = useState("");
  const [dateOfDispatch, setDateOfDispatch] = useState("");

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [hospitalData, setHospitalData] = useState<any>(null);

  const createdByRole = ((selected as any)?.created_by_role || (selected as any)?.source || "").toUpperCase();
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
    if (id) dispatch(getMesenCollection(id));
  }, [dispatch, id]);

  useEffect(() => {
    const fetchHospital = async () => {
      const createdById = (selected as any)?.created_by_id;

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

    if (selected) {
      fetchHospital();
    }
  }, [selected, dispatch, userRole, reduxUser, isCreatedByAdminOrTech]);

  const [activePaymentTypes, setActivePaymentTypes] = useState([
    { payment_type_name: "Autologous", amount: 1800 },
    { payment_type_name: "Allogenic", amount: 1600 }
  ]);

  useEffect(() => {
    if (isCreatedByAdminOrTech) {
      const fetchPaymentTypes = async () => {
        try {
          const res: any = await dispatch(listPregenPaymentTypes({ category_type: "Mesen", page_no: 1, per_page: 100 }) as any);
          if (res?.meta?.status && res.data) {
            setActivePaymentTypes(prev => prev.map(pt => {
              const matched = res.data.find((a: any) => a.payment_type_name?.toLowerCase() === pt.payment_type_name.toLowerCase());
              return matched ? { ...pt, amount: Number(matched.amount || pt.amount) } : pt;
            }));
          }
        } catch (error) {
          console.error("Failed to fetch mesen payment types", error);
        }
      };
      fetchPaymentTypes();
    }
  }, [dispatch, isCreatedByAdminOrTech]);

  useEffect(() => {
    if (selected) {
      setSourceOfCells(selected.source_of_cells || "");
      setTypeOfCells(selected.type_of_cells || "");
      
      let initialCostPerMillion = selected.cost_per_one_million_cells != null ? String(selected.cost_per_one_million_cells) : "";
      if (!initialCostPerMillion && selected.transplant_type) {
        if (isCreatedByAdminOrTech) {
           const match = activePaymentTypes.find(pt => pt.payment_type_name.toLowerCase() === selected.transplant_type?.toLowerCase());
           if (match) initialCostPerMillion = String(match.amount);
        } else if (hospitalData) {
           if (selected.transplant_type === "autologous") initialCostPerMillion = String(hospitalData.mesen_autologous_amount || 1800);
           if (selected.transplant_type === "allogenic") initialCostPerMillion = String(hospitalData.mesen_allogenic_amount || 1600);
        } else {
           initialCostPerMillion = selected.transplant_type === "autologous" ? "1800" : selected.transplant_type === "allogenic" ? "1600" : "";
        }
      }
      setCostPerMillion(initialCostPerMillion);
      
      setNoOfMillion(selected.no_of_million_cells_required != null ? String(selected.no_of_million_cells_required) : "");
      setTotalCells(selected.total_cells != null ? String(selected.total_cells) : "");
      setCost(selected.cost != null ? String(selected.cost) : "");

      setPaymentMode(selected.mode_of_payment as any || "");
      setCashRemarks((selected as any).cash_remarks || "");
      setTransactionId(selected.payment_transaction_id || "");

      if (selected.payment_transaction_datetime) {
        const dt = new Date(selected.payment_transaction_datetime);
        if (!isNaN(dt.getTime())) {
          setTransactionDate(dt.toISOString().slice(0, 10));
          setTransactionTime(dt.toISOString().slice(11, 16));
        }
      }

      setReceiptLink(selected.payment_receipt_link || "");
      setModeOfDispatch(selected.mode_of_dispatch || "");
      setDateOfDispatch(selected.date_of_dispatch || "");
    }
  }, [selected, hospitalData, activePaymentTypes, isCreatedByAdminOrTech]);

  // Derived values for placeholders
  const calcCost = costPerMillion && noOfMillion ? Number(costPerMillion) * Number(noOfMillion) : null;
  const calcTotalCells = noOfMillion ? Number(noOfMillion) * 1_000_000 : null;

  const validate = () => {
    const e: Record<string, string> = {};
    if (!sourceOfCells.trim()) e.source_of_cells = "Source of cells is required";
    if (!typeOfCells.trim()) e.type_of_cells = "Type of cells is required";
    if (!costPerMillion.trim()) e.cost_per_one_million_cells = "Cost per 1 million cells is required";
    if (!noOfMillion.trim()) e.no_of_million_cells_required = "No of million cells required is required";
    if (!totalCells.trim() && !calcTotalCells) e.total_cells = "Total cells is required";
    if (!cost.trim() && !calcCost) e.cost = "Cost is required";
    if (!paymentMode) e.mode_of_payment = "Mode of payment is required";
    if (!modeOfDispatch.trim()) e.mode_of_dispatch = "Mode of dispatch is required";
    if (!dateOfDispatch.trim()) e.date_of_dispatch = "Date of dispatch is required";

    if (paymentMode === "ONLINE") {
      if (!transactionId.trim()) e.transactionId = "Transaction ID is required";
      if (!transactionDate.trim()) e.transactionDate = "Date is required";
      if (!transactionTime.trim()) e.transactionTime = "Time is required";
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || !id) {
      if (Object.keys(errors).length > 0) toast.error("Please fill all required fields");
      return;
    }

    setSaving(true);
    try {
      let finalReceiptLink = receiptLink;
      if (paymentMode === "ONLINE" && receiptFile) {
        finalReceiptLink = await uploadFile(receiptFile, "transvidan");
        setReceiptLink(finalReceiptLink);
      }

      const txDatetime =
        paymentMode === "ONLINE" && transactionDate && transactionTime
          ? `${transactionDate}T${transactionTime}:00.000Z`
          : undefined;

      const payload: any = {
        source_of_cells: sourceOfCells.trim() || undefined,
        type_of_cells: typeOfCells.trim() || undefined,
        cost_per_one_million_cells: costPerMillion ? Number(costPerMillion) : undefined,
        no_of_million_cells_required: noOfMillion ? Number(noOfMillion) : undefined,
        total_cells: totalCells ? Number(totalCells) : (calcTotalCells ?? undefined),
        cost: cost ? Number(cost) : (calcCost ?? undefined),
        payment_status: paymentMode === "PAY_LATER" ? "PAY_LATER" : "PAID",
        mode_of_payment: paymentMode || undefined,
        mode_of_dispatch: modeOfDispatch.trim() || undefined,
        date_of_dispatch: dateOfDispatch || undefined,
        cash_remarks: paymentMode === "CASH" ? cashRemarks.trim() || undefined : undefined,
      };

      if (paymentMode === "ONLINE") {
        payload.payment_transaction_id = transactionId.trim() || undefined;
        payload.payment_transaction_datetime = txDatetime;
        payload.payment_receipt_link = finalReceiptLink || undefined;
      }

      await dispatch(updateMesenCollection(id, payload));
      toast.success("Billing & dispatch details updated successfully");
      navigate(`/transvidhan/mesen/view/${id}`);
    } catch (err: any) {
      toast.error(err?.message || "Failed to save details");
    } finally {
      setSaving(false);
    }
  };

  if (detailsLoading || !selected) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="min-h-screen p-3 sm:p-4 lg:p-8 space-y-4 sm:space-y-6 animate-fade-in bg-slate-50/50">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild><Link to="/transvidhan" className="text-xs sm:text-sm">TransVidhan</Link></BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink asChild><Link to="/transvidhan/mesen" className="text-xs sm:text-sm">Mesen</Link></BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="text-xs sm:text-sm">Workflow</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 bg-white p-3 sm:p-4 rounded-lg shadow-sm border">
        <div className="flex items-start sm:items-center gap-3 sm:gap-4">
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigate(`/transvidhan/mesen/view/${id}`)}
            className="border-slate-200 h-8 w-8 sm:h-10 sm:w-10 shrink-0"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-slate-800">Cells, Billing & Dispatch</h1>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs sm:text-sm bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full font-medium">
                Record ID: {selected.id || (selected as any)._id}
              </span>
            </div>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader className="border-b">
            <CardTitle className="text-base sm:text-lg">Billing & Dispatch Details</CardTitle>
          </CardHeader>
          <CardContent className="pt-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Source of Cells <span className="text-destructive">*</span></Label>
                <Input
                  value={sourceOfCells}
                  onChange={(e) => setSourceOfCells(e.target.value)}
                  placeholder="e.g. Bone marrow"
                  maxLength={100}
                  className={errors.source_of_cells ? "border-destructive" : ""}
                />
                {errors.source_of_cells && <p className="text-xs text-destructive">{errors.source_of_cells}</p>}
              </div>
              <div className="space-y-2">
                <Label>Type of Cells <span className="text-destructive">*</span></Label>
                <Input
                  value={typeOfCells}
                  onChange={(e) => setTypeOfCells(e.target.value)}
                  placeholder="e.g. Mesenchymal stem cells"
                  maxLength={100}
                  className={errors.type_of_cells ? "border-destructive" : ""}
                />
                {errors.type_of_cells && <p className="text-xs text-destructive">{errors.type_of_cells}</p>}
              </div>
              <div className="space-y-2">
                <Label>Cost Per 1 Million cells <span className="text-destructive">*</span></Label>
                <Input
                  type="number"
                  value={costPerMillion}
                  onChange={(e) => setCostPerMillion(e.target.value)}
                  className={errors.cost_per_one_million_cells ? "border-destructive" : ""}
                  disabled
                />
                {errors.cost_per_one_million_cells && <p className="text-xs text-destructive">{errors.cost_per_one_million_cells}</p>}
              </div>
              <div className="space-y-2">
                <Label>No of Million Cells Required <span className="text-destructive">*</span></Label>
                <Input
                  type="number"
                  value={noOfMillion}
                  onChange={(e) => setNoOfMillion(e.target.value)}
                  className={errors.no_of_million_cells_required ? "border-destructive" : ""}
                />
                {errors.no_of_million_cells_required && <p className="text-xs text-destructive">{errors.no_of_million_cells_required}</p>}
              </div>
              <div className="space-y-2">
                <Label>Total Cells <span className="text-destructive">*</span></Label>
                <Input
                  type="number"
                  value={calcTotalCells != null ? String(calcTotalCells) : totalCells}
                  onChange={(e) => setTotalCells(e.target.value)}
                  placeholder={calcTotalCells != null ? String(calcTotalCells) : ""}
                  className={errors.total_cells ? "border-destructive" : ""}
                  disabled
                />
                {errors.total_cells && <p className="text-xs text-destructive">{errors.total_cells}</p>}
              </div>
              <div className="space-y-2">
                <Label>Cost <span className="text-destructive">*</span></Label>
                <Input
                  type="number"
                  value={calcCost != null ? String(calcCost) : cost}
                  onChange={(e) => setCost(e.target.value)}
                  placeholder={calcCost != null ? String(calcCost) : ""}
                  className={errors.cost ? "border-destructive" : ""}
                  disabled
                />
                {errors.cost && <p className="text-xs text-destructive">{errors.cost}</p>}
              </div>
            </div>

            <div className="space-y-2 pt-4">
              <Label>Mode of payment <span className="text-destructive">*</span></Label>
              <RadioGroup
                value={paymentMode}
                onValueChange={(v) => setPaymentMode(v as any)}
                className="flex gap-4"
              >
                <label className="flex items-center gap-2 cursor-pointer">
                  <RadioGroupItem value="CASH" />
                  <span>Cash</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <RadioGroupItem value="ONLINE" />
                  <span>Online</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <RadioGroupItem value="PAY_LATER" />
                  <span>Pay Later</span>
                </label>
              </RadioGroup>
              {errors.mode_of_payment && <p className="text-xs text-destructive">{errors.mode_of_payment}</p>}
            </div>

            {paymentMode === "CASH" && (
              <div className="rounded-md border p-4 space-y-3 bg-muted/20">
                <div className="space-y-2">
                  <Label className="text-xs">Remarks</Label>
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
              <div className="rounded-md border p-4 space-y-3 bg-muted/20">
                <Label>Online payment details</Label>
                <div className="space-y-2">
                  <Label className="text-xs">Transaction ID <span className="text-destructive">*</span></Label>
                  <Input
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    placeholder="Transaction ID / UTR"
                    maxLength={100}
                    className={`bg-background ${errors.transactionId ? "border-destructive" : ""}`}
                  />
                  {errors.transactionId && <p className="text-xs text-destructive">{errors.transactionId}</p>}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label className="text-xs">Date <span className="text-destructive">*</span></Label>
                    <Input
                      type="date"
                      value={transactionDate}
                      onChange={(e) => setTransactionDate(e.target.value)}
                      className={`bg-background ${errors.transactionDate ? "border-destructive" : ""}`}
                    />
                    {errors.transactionDate && <p className="text-xs text-destructive">{errors.transactionDate}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs">Time <span className="text-destructive">*</span></Label>
                    <Input
                      type="time"
                      value={transactionTime}
                      onChange={(e) => setTransactionTime(e.target.value)}
                      className={`bg-background ${errors.transactionTime ? "border-destructive" : ""}`}
                    />
                    {errors.transactionTime && <p className="text-xs text-destructive">{errors.transactionTime}</p>}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">Transaction Receipt</Label>
                  <input
                    type="file"
                    id="mesen-receipt-workflow"
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      setReceiptFile(f ?? null);
                      setReceiptName(f?.name ?? "");
                    }}
                  />
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => document.getElementById("mesen-receipt-workflow")?.click()}
                      className="bg-background"
                    >
                      <Upload className="h-4 w-4 mr-1" /> Choose File
                    </Button>
                    <span className="text-sm text-muted-foreground truncate">
                      {receiptName || (receiptLink ? "Receipt uploaded" : "No file")}
                    </span>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-2 pt-2">
              <Label>Mode of dispatch <span className="text-destructive">*</span></Label>
              <Input
                value={modeOfDispatch}
                onChange={(e) => setModeOfDispatch(e.target.value)}
                placeholder="e.g. Cold chain vehicle, courier reference"
                maxLength={200}
                className={errors.mode_of_dispatch ? "border-destructive" : ""}
              />
              {errors.mode_of_dispatch && <p className="text-xs text-destructive">{errors.mode_of_dispatch}</p>}
            </div>
            <div className="space-y-2">
              <Label>Date of dispatch <span className="text-destructive">*</span></Label>
              <Input
                type="date"
                value={dateOfDispatch}
                onChange={(e) => setDateOfDispatch(e.target.value)}
                className={errors.date_of_dispatch ? "border-destructive" : ""}
              />
              {errors.date_of_dispatch && <p className="text-xs text-destructive">{errors.date_of_dispatch}</p>}
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-3">
          <Button type="submit" disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
            Save Details
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate(`/transvidhan/mesen/view/${id}`)}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
