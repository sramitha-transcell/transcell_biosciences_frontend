import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Calendar, CreditCard, User, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "@/redux/store";
import { getPayoutDetails } from "@/redux/Action/action";

export default function ViewPayout() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [payout, setPayout] = useState<any | null>(null);
  const [showImagePreview, setShowImagePreview] = useState(false);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const res: any = await (dispatch(getPayoutDetails(id) as any) as Promise<any>);
        setPayout(res?.data ?? null);
      } catch (e: any) {
        setError(e?.message || "Failed to load payout");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [dispatch, id]);

  const category = useMemo(
    () => String(payout?.category || "").toUpperCase() || "-",
    [payout]
  );

  const toTitle = (key: string) =>
    key
      .replace(/_/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase())
      .trim();

  const formatAmount = (amount?: number) => {
    if (typeof amount !== "number") return "-";
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount);
  };

  // Only for main "Amount" display (API returns paise here)
  const formatPayoutAmount = (amount?: number) => {
    if (typeof amount !== "number") return "-";
    return formatAmount(amount / 100);
  };

  const formatDate = (iso?: string) => {
    if (!iso) return "-";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "-";
    return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  };

  const formatTime = (iso?: string) => {
    if (!iso) return "-";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "-";
    return d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
  };

  const formatValue = (key: string, value: any) => {
    if (value === null || typeof value === "undefined" || value === "") return "—";

    if (typeof value === "number") {
      const k = key.toLowerCase();
      if (k.includes("amount") || k.includes("fee")) return formatAmount(value);
      return String(value);
    }

    if (typeof value === "boolean") return value ? "Yes" : "No";

    if (typeof value === "string") {
      const k = key.toLowerCase();
      if (k.endsWith("at") || k.includes("date") || k.includes("time")) {
        // keep raw ISO display friendly if possible
        const d = new Date(value);
        if (!Number.isNaN(d.getTime()) && value.includes("T")) {
          return `${formatDate(value)} ${formatTime(value)}`.trim();
        }
      }
      return value;
    }

    try {
      return JSON.stringify(value);
    } catch {
      return String(value);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "paid":
      case "completed":
        return "bg-success/10 text-success hover:bg-success/20";
      case "pending":
        return "bg-warning/10 text-warning hover:bg-warning/20";
      case "failed":
        return "bg-destructive/10 text-destructive hover:bg-destructive/20";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen p-4 lg:p-8 flex items-center justify-center">
        <p className="text-sm text-muted-foreground">Loading payout...</p>
      </div>
    );
  }

  if (error || !payout) {
    return (
      <div className="min-h-screen p-4 lg:p-8 space-y-4">
        <div className="text-sm text-muted-foreground">
          <Link to="/settings" className="hover:text-foreground">Settings</Link> &gt;{" "}
          <Link to="/settings/payouts" className="hover:text-foreground">Payouts</Link> &gt;{" "}
          <span className="text-foreground font-medium">View Transaction</span>
        </div>
        <div className="space-y-3">
          <p className="text-destructive text-sm">{error || "Payout not found"}</p>
          <Button variant="outline" onClick={() => navigate("/settings/payouts")}>
            Back to Payouts
          </Button>
        </div>
      </div>
    );
  }

  const transactionId = payout.payment_transaction_id || (payout.id ? `#${payout.id}` : "-");
  const paymentStatus = payout.payment_status || "-";
  const amount = payout.amount;
  const paymentType = payout.payment_type || payout.payment_mode || "-";
  const paymentStage = payout.payment_stage || "-";
  const clientId = payout.client_unique_id || "-";
  const createdAt = payout.createdAt;
  const createdByName = payout.created_by_name || "-";
  const createdByEmail = payout.created_by_email || "-";
  const createdByMobile = payout.created_by_mobile || "-";
  const paidByName = payout.paid_by_name || "-";
  const paidByEmail = payout.paid_by_email || "-";
  const paidByMobile = payout.paid_by_mobile || "-";
  const paymentPackage = payout.payment_package || "-";
  const packageAmount = payout.package_amount;
  const paymentPackageDuration = payout.payment_package_duration;
  const paymentReceiptLink =
    payout.payment_receipt_link ||
    payout.payment_details?.payment_receipt_link ||
    payout.initial_payment_details?.payment_receipt_link ||
    payout.doctor_collection_charge_payment_details?.payment_receipt_link ||
    "";

  const salesExecutiveName = payout.sales_executive_full_name;
  const salesExecutivePhone = payout.sales_executive_primary_phone;
  const salesExecutiveEmail = payout.sales_executive_email_address;

  const transAdditionalPackageAmount = payout.additional_package_amount;
  const transPaymentAdditionalPackageAmount = payout.payment_additional_package_amount;
  const transFinalPaymentAmount = payout.final_payment_amount;
  const transPaymentActualFinalAmount = payout.payment_actual_final_amount;

  const shownKeys = new Set<string>([
    "payment_transaction_id",
    "id",
    "createdAt",
    "payment_status",
    "amount",
    "payment_type",
    "payment_mode",
    "client_unique_id",
    "category",
    "created_by_name",
    "created_by_email",
    "created_by_mobile",
    "paid_by_name",
    "paid_by_email",
    "paid_by_mobile",
    "payment_package",
    "package_amount",
    "upi_id",
    // category-specific keys shown below
    "payment_package_duration",
    "sales_executive_full_name",
    "sales_executive_primary_phone",
    "sales_executive_email_address",
    "additional_package_amount",
    "payment_additional_package_amount",
    "final_payment_amount",
    "payment_actual_final_amount",
  ]);

  const additionalEntries = Object.entries(
    payout && typeof payout === "object" ? payout : {}
  )
    .filter(([k]) => !shownKeys.has(k))
    .sort(([a], [b]) => a.localeCompare(b));

  return (
    <div className="min-h-screen p-4 lg:p-8 space-y-6 animate-fade-in">
      {/* Breadcrumb */}
      <div className="text-sm text-muted-foreground">
        <Link to="/settings" className="hover:text-foreground">Settings</Link> &gt;{" "}
        <Link to="/settings/payouts" className="hover:text-foreground">Payouts</Link> &gt;{" "}
        <span className="text-foreground font-medium">View Transaction</span>
      </div>

      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => navigate("/settings/payouts")}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Transaction Details</h1>
          <p className="text-sm text-muted-foreground mt-1">Transaction ID: {transactionId}</p>
        </div>
      </div>

      {/* Transaction Information */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Details */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-primary" />
              Payment Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Transaction ID</p>
                <p className="font-medium text-foreground">{transactionId}</p>
              </div>
            </div>

            <Separator />

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Date
                </p>
                <p className="font-medium">{formatDate(createdAt)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Time</p>
                <p className="font-medium">{formatTime(createdAt)}</p>
              </div>
            </div>

            <Separator />

            <div>
              <p className="text-sm text-muted-foreground">Payment Status</p>
              <Badge className={`${getStatusColor(paymentStatus)} mt-1`}>
                {paymentStatus}
              </Badge>
            </div>

            <Separator />

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Amount</p>
                <p className="text-2xl font-bold text-foreground">{formatPayoutAmount(amount)}</p>
              </div>
            </div>

            <Separator />

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Payment Type</p>
                <p className="font-medium">{paymentType}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Payment Stage</p>
                <p className="font-medium">
                  {String(paymentStage)
                    .split("_")
                    .filter(Boolean)
                    .map((part: string) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
                    .join(" ") || "-"}
                </p>
              </div>
            </div>

            {payout?.upi_id && (
              <>
                <Separator />
                <div>
                  <p className="text-sm text-muted-foreground">UPI ID</p>
                  <p className="font-medium">{String(payout.upi_id)}</p>
                </div>
              </>
            )}

            {paymentReceiptLink && (
              <>
                <Separator />
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Payment Receipt</p>
                  <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="w-full sm:w-auto"
                      onClick={() => {
                        setImagePreviewUrl(paymentReceiptLink);
                        setShowImagePreview(true);
                      }}
                    >
                      View Receipt
                    </Button>
                    {/* <span className="text-xs text-muted-foreground break-all">{paymentReceiptLink}</span> */}
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Client & Category Details */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5 text-primary" />
              Client & Category Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1 text-sm">
              <p className="text-muted-foreground">Paid By</p>
              <p className="font-medium text-foreground">{paidByName}</p>
              {paidByEmail !== "-" && <p className="text-muted-foreground text-xs">{paidByEmail}</p>}
              {paidByMobile !== "-" && <p className="text-muted-foreground text-xs">{paidByMobile}</p>}
            </div>

            <Separator />

            <div>
              <p className="text-sm text-muted-foreground">Client ID</p>
              <p className="font-medium">{clientId}</p>
            </div>

            <Separator />

            <div>
              <p className="text-sm text-muted-foreground">Category</p>
              <Badge variant="outline" className="mt-1">{category}</Badge>
            </div>

            <Separator />

            <div>
              <p className="text-sm text-muted-foreground flex items-center gap-2 mb-2">
                <FileText className="h-4 w-4" />
                Package
              </p>
              <p className="font-medium text-sm">
                {paymentPackage}{" "}
                {typeof packageAmount === "number" && `(${formatAmount(packageAmount)})`}
              </p>
              {paymentPackageDuration && (
                <p className="text-xs text-muted-foreground mt-1">
                  Duration: {String(paymentPackageDuration)}
                </p>
              )}
            </div>

            <Separator />

            <div className="space-y-1 text-sm">
              <p className="text-muted-foreground">Created By</p>
              <p className="font-medium">{createdByName}</p>
              <p className="text-muted-foreground text-xs">{createdByEmail}</p>
              <p className="text-muted-foreground text-xs">{createdByMobile}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Category-specific details */}
      {category === "SCELLCARE" && (salesExecutiveName || salesExecutivePhone || salesExecutiveEmail) && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Sales Executive Details</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Name</p>
              <p className="font-medium">{salesExecutiveName || "—"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Phone</p>
              <p className="font-medium">{salesExecutivePhone || "—"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Email</p>
              <p className="font-medium">{salesExecutiveEmail || "—"}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {category === "TRANSVIDHAN" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">TransVidhan Payment Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* <div>
              <p className="text-sm text-muted-foreground">Package Amount</p>
              <p className="font-medium">{formatValue("package_amount", packageAmount)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Additional Package Amount</p>
              <p className="font-medium">{formatValue("additional_package_amount", transAdditionalPackageAmount)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Payment Additional Package Amount</p>
              <p className="font-medium">{formatValue("payment_additional_package_amount", transPaymentAdditionalPackageAmount)}</p>
            </div> */}

            <div>
              <p className="text-sm text-muted-foreground">Actual Final Amount</p>
              <p className="font-medium">{formatValue("payment_actual_final_amount", transPaymentActualFinalAmount)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Final Payment Amount</p>
              <p className="font-medium">{formatValue("final_payment_amount", transFinalPaymentAmount)}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Show all remaining fields */}
      {/* {additionalEntries.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Additional Details</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {additionalEntries.map(([k, v]) => (
              <div key={k} className="min-w-0">
                <p className="text-sm text-muted-foreground">{toTitle(k)}</p>
                <p className="font-medium break-words">{formatValue(k, v)}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )} */}

      {/* Action Buttons */}
      <div className="flex gap-3">
        <Button variant="outline" onClick={() => navigate("/settings/payouts")}>
          Back to Payouts
        </Button>
      </div>

      <Dialog open={showImagePreview} onOpenChange={setShowImagePreview}>
        <DialogContent className="w-[95vw] sm:w-full max-w-2xl p-0 bg-white rounded-lg flex flex-col items-center justify-center" style={{ maxHeight: '95vh', height: 'auto', overflow: 'visible' }}>
          <div className="w-full flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 px-3 sm:px-4 pt-3 sm:pt-4">
            <DialogTitle className="text-base sm:text-lg">Document Preview</DialogTitle>
            <div className="flex gap-2 items-start w-full sm:w-auto">
              <Button
                onClick={() => window.open(imagePreviewUrl || "", "_blank")}
                disabled={!imagePreviewUrl}
                variant="secondary"
                size="sm"
                className="flex-1 sm:flex-none text-xs sm:text-sm sm:ml-2"
                style={{ marginRight: 30 }}
              >
                Open in New Tab
              </Button>
            </div>
          </div>
          <div className="flex justify-center items-center w-full p-3 sm:p-4" style={{ minHeight: "200px", maxHeight: "70vh" }}>
            {imagePreviewUrl && (
              imagePreviewUrl.toLowerCase().includes('.pdf') ? (
                <iframe
                  src={imagePreviewUrl}
                  title="Document preview"
                  className="w-full rounded-lg shadow-lg"
                  style={{ height: '65vh', display: 'block', margin: '0 auto', background: '#f8f8f8' }}
                />
              ) : (
                <img
                  src={imagePreviewUrl}
                  alt="Document preview"
                  className="max-h-[50vh] sm:max-h-[65vh] max-w-full h-auto w-auto rounded-lg shadow-lg object-contain"
                  style={{ display: "block", margin: "0 auto", background: "#f8f8f8" }}
                  onError={(e) => {
                    e.currentTarget.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300'%3E%3Crect fill='%23f0f0f0' width='400' height='300'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23999' font-family='sans-serif' font-size='18'%3EImage not available%3C/text%3E%3C/svg%3E";
                  }}
                />
              )
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
