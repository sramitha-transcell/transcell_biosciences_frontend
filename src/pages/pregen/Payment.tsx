import { useEffect, useState, useMemo } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ArrowLeft, CreditCard, CheckCircle2, Loader2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { toast } from "sonner";
import type { AppDispatch, RootState } from "@/redux/store";
import {
  clearSelectedPregenClient,
  getPregenClient,
  updatePregenClient,
  createRazorpayOrder,
  razorpayCallback,
  listPregenPaymentTypes,
} from "@/redux/Action/action";
import { getStagePath } from "./workflowConfig";
import { PregenWorkflowTabs } from "./PregenWorkflowTabs";
import type { PregenPaymentType } from "@/redux/Reducer/initialReducerState";

export default function Payment() {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { id: routeId } = useParams<{ id?: string }>();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const isWorkflowChild = location.pathname.startsWith("/pregen/workflow/");
  const clientId = routeId || searchParams.get("id") || "";
  const { selected, selectedId, detailsLoading, error } = useSelector(
    (state: RootState) => state.pregen
  );
  const { paymentTypes, paymentTypesLoading, paymentTypesError } = useSelector(
    (state: RootState) => state.pregen
  );
  const [isSaving, setIsSaving] = useState(false);

  const [selectedPaymentTypeId, setSelectedPaymentTypeId] = useState<string>("");

  const selectedPaymentType = useMemo(() => {
    return paymentTypes.find((pt) => String(pt.id) === String(selectedPaymentTypeId)) || null;
  }, [paymentTypes, selectedPaymentTypeId]);

  const selectedAmount = selectedPaymentType?.amount ?? 0;
  const packageName = selectedPaymentType?.payment_type_name || "Select Payment Option";

  // Get user role from localStorage
  const userRole = useMemo(() => {
    try {
      const storedUser = localStorage.getItem("auth_user") || sessionStorage.getItem("auth_user");
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        return parsedUser?.role;
      }
      return null;
    } catch (error) {
      console.error("Failed to parse user from storage:", error);
      return null;
    }
  }, []);

  // Check if user is PREGEN
  const isPregenUser = userRole === "PREGEN";

  const client =
    clientId && selected && String(selected.id) === clientId ? selected : null;

  // Razorpay integration helper
  const loadScript = async (src: string) => {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = src;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    }) as Promise<boolean>;
  };

  useEffect(() => {
    if (clientId) {
      if (!isWorkflowChild || !client) {
        dispatch(getPregenClient(clientId));
      }
    } else {
      dispatch(clearSelectedPregenClient());
    }
  }, [dispatch, clientId, isWorkflowChild, client]);

  useEffect(() => {
    // Default category_type is "Pregen", but passing explicitly keeps intent clear.
    dispatch(listPregenPaymentTypes({ category_type: "Pregen" }) as any);
  }, []);

  useEffect(() => {
    if (selectedPaymentTypeId) return;
    if (!paymentTypes || paymentTypes.length === 0) return;
    const firstActive = paymentTypes.find((x: PregenPaymentType) => x?.is_active) || paymentTypes[0];
    if (firstActive) setSelectedPaymentTypeId(String(firstActive.id));
  }, [paymentTypes, selectedPaymentTypeId]);

  const isClientLoading =
    detailsLoading &&
    (!selectedId || String(selectedId) === clientId ? !client : true);

  const handlePayment = async () => {
    if (!clientId) {
      toast.error("Missing client reference. Start from Enrollment.");
      return;
    }

    if (!selectedPaymentType) {
      toast.error("Please select a payment option");
      return;
    }

    if (!Number.isFinite(selectedAmount) || selectedAmount <= 0) {
      toast.error("Invalid amount for selected payment option");
      return;
    }

    try {
      setIsSaving(true);
      const toastId = toast.loading("Please wait...");

      // Create Razorpay order via Redux - fixed amount, PREGEN category
      const orderResponse: any = await dispatch(
        createRazorpayOrder({
          amount: Number(((selectedAmount * 100) as number).toPrecision(12)),
          category: "PREGEN",
        }) as any
      );

      if (orderResponse?.data?.id) {
        const isLoaded = await loadScript(
          "https://checkout.razorpay.com/v1/checkout.js"
        );
        if (!isLoaded) {
          toast.dismiss(toastId);
          toast.error("Razorpay SDK failed to load. Are you online?");
          return;
        }

        const razorKey = import.meta.env.VITE_RAZORPAY_KEY as string;
        const options: any = {
          key: razorKey,
          amount: orderResponse.data.amount,
          currency: orderResponse.data.currency,
          name:
            (client && `${client.first_name} ${client.last_name}`.trim()) ||
            "Pregen Client",
          description: packageName,
          order_id: orderResponse.data.id,
          handler: async (response: any) => {
            try {
              const callbackResponse: any = await dispatch(
                razorpayCallback({
                  payment_transaction_id: orderResponse.data.id,
                  razorpayPaymentId: response.razorpay_payment_id,
                  razorpayOrderId: orderResponse.data.id,
                  razorpaySignature: response.razorpay_signature,
                }) as any
              );

              if (callbackResponse?.meta?.status || callbackResponse?.success) {
                toast.success("Payment Successful!", { duration: 2000 });

                try {
                  await dispatch(
                    updatePregenClient(clientId, {
                      status: "Payment Completed",
                      payment_status: "completed",
                      enrollment_step: "health-check",
                      payment_amount: Number(selectedAmount),
                      payment_package_type: selectedPaymentType?.payment_type_name,
                    }) as any
                  );
                  // Navigate directly to health-check step after successful payment
                  navigate(getStagePath("health-check", clientId));
                } catch (updateError: any) {
                  console.error(
                    "Failed to update client payment status:",
                    updateError
                  );
                  toast.error(
                    "Payment captured but failed to update status. Please refresh."
                  );
                }
              } else {
                toast.error("Payment verification failed!", { duration: 2000 });
              }
            } catch (err) {
              console.error("Payment callback error:", err);
              toast.error("Payment verification failed!");
            } finally {
              setIsSaving(false);
            }
          },
          prefill: {
            name:
              (client && `${client.first_name} ${client.last_name}`.trim()) ||
              "",
            email: client?.email || "",
            contact:
              client?.mobile_number || client?.alternate_number || "",
          },
          theme: { color: "#4F46E5" },
          modal: {
            ondismiss: function () {
              toast.error("Payment cancelled");
              setIsSaving(false);
            },
          },
        };

        const rz = new (window as any).Razorpay(options);
        rz.open();
        toast.dismiss(toastId);
      } else {
        toast.dismiss(toastId);
        toast.error("Failed to initialize payment", { duration: 3000 });
        setIsSaving(false);
      }
    } catch (error) {
      console.error("Error in Razorpay payment:", error);
      toast.error("Failed to initialize payment");
      setIsSaving(false);
    }
  };

  const isPaymentDone = Boolean(
    client &&
      (client.payment_status === "completed" ||
        String(client.payment_status || "").toUpperCase() === "PAID" ||
        (client.enrollment_step &&
          client.enrollment_step !== "enrollment" &&
          client.enrollment_step !== "payment"))
  );

  // If payment is already completed, show payment details for all roles
  if (isPaymentDone && client) {
    const paidPackage = client.payment_package_type || "—";
    const rawAmount = Number(client.payment_amount);
    const paidAmount = Number.isFinite(rawAmount) && client.payment_amount !== undefined && client.payment_amount !== null && String(client.payment_amount) !== ""
      ? rawAmount
      : null;

    return (
      <div className={isWorkflowChild ? "space-y-4 sm:space-y-6" : "min-h-screen bg-background p-3 sm:p-4 lg:p-8 space-y-4 sm:space-y-6 animate-fade-in"}>
        {!isWorkflowChild && (
          <>
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link to="/pregen" className="text-xs sm:text-sm">Pregen / TransGENID</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage className="text-xs sm:text-sm">Payment</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>

            <div className="flex items-start sm:items-center gap-3 sm:gap-4">
              <Link to="/pregen">
                <Button variant="ghost" size="icon" className="h-8 w-8 sm:h-10 sm:w-10 shrink-0">
                  <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-foreground">
                  Enrollment Payment
                </h1>
                <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">
                  Genetic Counseling Workflow - Step 1 of 5
                </p>
              </div>
            </div>

            <PregenWorkflowTabs activeStage="payment" clientId={clientId} client={selected} />
          </>
        )}

        <div className="mx-auto flex items-center justify-center py-6 sm:py-10">
          <Card className="max-w-lg w-full mx-3 sm:mx-0 overflow-hidden border border-emerald-200/80 shadow-md">
            <div className="bg-gradient-to-r from-emerald-50 via-teal-50/70 to-emerald-50 border-b border-emerald-100 p-5 sm:p-6 text-center space-y-2">
              <div className="mx-auto w-14 h-14 rounded-full bg-emerald-100 ring-4 ring-emerald-50 flex items-center justify-center">
                <CheckCircle2 className="h-8 w-8 text-emerald-600" />
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600/10 px-3 py-0.5 text-xs font-semibold text-emerald-700">
                PAID
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-800">Payment Completed</h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Enrollment payment has been successfully processed.
              </p>
            </div>

            <CardContent className="p-5 sm:p-6 space-y-4">
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Payment Summary
                </p>
                <div className="flex items-center justify-between gap-3 text-sm border-b border-slate-200/70 pb-2.5">
                  <span className="text-slate-600">Package</span>
                  <span className="font-semibold text-slate-900 text-right">
                    {paidPackage}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-slate-600">Amount Paid</span>
                  <span className="text-base font-bold text-emerald-700">
                    {paidAmount !== null ? `₹${paidAmount.toLocaleString("en-IN")}` : "—"}
                  </span>
                </div>
              </div>

              {isPregenUser && (
                <Button
                  onClick={() => navigate(getStagePath("health-check", clientId))}
                  className="w-full h-10 text-sm"
                >
                  Continue to Health Check
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Check if user has PREGEN role
  if (!isPregenUser) {
    return (
      <div className={isWorkflowChild ? "space-y-4 sm:space-y-6" : "min-h-screen bg-background p-3 sm:p-4 lg:p-8 space-y-4 sm:space-y-6 animate-fade-in"}>
        {!isWorkflowChild && (
          <>
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link to="/pregen" className="text-xs sm:text-sm">Pregen / TransGENID</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage className="text-xs sm:text-sm">Payment</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>

            <div className="flex items-start sm:items-center gap-3 sm:gap-4">
              <Link to="/pregen">
                <Button variant="ghost" size="icon" className="h-8 w-8 sm:h-10 sm:w-10 shrink-0">
                  <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-foreground">
                  Enrollment Payment
                </h1>
                <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">
                  Genetic Counseling Workflow - Step 1 of 5
                </p>
              </div>
            </div>

            <PregenWorkflowTabs activeStage="payment" clientId={clientId} client={selected} />
          </>
        )}

        <div className="mx-auto flex items-center justify-center min-h-[300px] sm:min-h-[400px]">
          <Card className="max-w-md w-full mx-3 sm:mx-0">
            <CardContent className="p-4 sm:p-6 space-y-3 sm:space-y-4 text-center">
              <div className="mx-auto w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-yellow-100 dark:bg-yellow-900/20 flex items-center justify-center mb-2">
                <Clock className="h-7 w-7 sm:h-10 sm:w-10 text-yellow-600 dark:text-yellow-500" />
              </div>
              <h2 className="text-base sm:text-lg font-semibold">Payment Pending</h2>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Client payment is currently pending. Please wait for the payment to be completed.
              </p>
              <div className="flex flex-col gap-2 sm:gap-3 mt-4 sm:mt-6">
                <Button onClick={() => navigate("/pregen")} className="h-9 sm:h-10 text-sm">
                  Back to List
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!clientId) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-6 space-y-4">
            <p className="font-semibold text-lg text-foreground">
              Select a client to continue
            </p>
            <p className="text-sm text-muted-foreground">
              Please start from the enrollment step to create a client before
              recording the payment.
            </p>
            <Button onClick={() => navigate("/pregen/enrollment")}>
              Go to Enrollment
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isClientLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error && !client) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-6 space-y-4">
            <p className="text-lg font-semibold text-destructive">
              Failed to load client
            </p>
            <p className="text-sm text-muted-foreground">{error}</p>
            <Button onClick={() => navigate("/pregen")}>Back to list</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className={isWorkflowChild ? "space-y-4 sm:space-y-6" : "min-h-screen bg-background p-3 sm:p-4 lg:p-8 space-y-4 sm:space-y-6 animate-fade-in"}>
      {!isWorkflowChild && (
        <>
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link to="/pregen" className="text-xs sm:text-sm">Pregen / TransGENID</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage className="text-xs sm:text-sm">Payment</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          <div className="flex items-start sm:items-center gap-3 sm:gap-4">
            <Link to="/pregen">
              <Button variant="ghost" size="icon" className="h-8 w-8 sm:h-10 sm:w-10 shrink-0">
                <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-foreground">
                Enrollment Payment
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">
                Genetic Counseling Workflow - Step 1 of 5
              </p>
            </div>
          </div>

          <PregenWorkflowTabs activeStage="payment" clientId={clientId} client={selected} />
        </>
      )}

      <div className="mx-auto space-y-4 sm:space-y-6">
        <Card className="border-primary/20">
          <CardHeader className="bg-primary/5 p-4 sm:p-6">
            <CardTitle className="flex items-center justify-between text-base sm:text-lg">
              <span>Package Details</span>
              <CreditCard className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6">
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2">
                <div>
                  <p className="font-semibold text-sm sm:text-base text-foreground">
                    {packageName}
                  </p>
                  {client && (
                    <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                      Client: {client.first_name} {client.last_name}
                    </p>
                  )}
                  <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                    {selectedPaymentType?.description ||
                      "Select a payment option to continue with the enrollment payment."}
                  </p>
                </div>
              </div>

              <div className="pt-2">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs sm:text-sm font-medium text-foreground">Payment Options</p>
                  {paymentTypesLoading && (
                    <div className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs text-muted-foreground">
                      <Loader2 className="h-3 w-3 sm:h-3.5 sm:w-3.5 animate-spin" />
                      Loading...
                    </div>
                  )}
                </div>

                {paymentTypesError && (
                  <div className="mt-2 rounded-md border border-destructive/30 bg-destructive/5 p-2 sm:p-3 text-[10px] sm:text-xs text-destructive">
                    {paymentTypesError}
                  </div>
                )}

                {!paymentTypesLoading && !paymentTypesError && paymentTypes.length === 0 && (
                  <div className="mt-2 rounded-md border border-muted p-2 sm:p-3 text-[10px] sm:text-xs text-muted-foreground">
                    No payment options available.
                  </div>
                )}

                {paymentTypes.length > 0 && (
                  <RadioGroup
                    className="mt-2 sm:mt-3 space-y-2 sm:space-y-3"
                    value={selectedPaymentTypeId}
                    onValueChange={setSelectedPaymentTypeId}
                  >
                    {paymentTypes
                      .filter((x) => x?.is_active !== false)
                      .map((pt) => (
                        <div
                          key={pt.id}
                          className="flex items-start justify-between gap-2 sm:gap-3 rounded-md border p-2.5 sm:p-3"
                        >
                          <div className="flex items-start gap-2 sm:gap-3">
                            <RadioGroupItem value={String(pt.id)} id={`payment-type-${pt.id}`} className="mt-0.5" />
                            <div className="space-y-0.5 sm:space-y-1">
                              <Label
                                htmlFor={`payment-type-${pt.id}`}
                                className="font-medium text-xs sm:text-sm"
                              >
                                {pt.payment_type_name}
                              </Label>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-xs sm:text-sm font-semibold text-foreground">
                              ₹{Number(pt.amount || 0).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      ))}
                  </RadioGroup>
                )}
              </div>

              <div className="pt-3 sm:pt-4 border-t flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
                <div className="flex flex-col">
                  <span className="text-sm sm:text-lg font-semibold text-foreground">
                    Enrollment Fee
                  </span>
                  <span className="text-xl sm:text-2xl font-bold text-primary">
                    ₹{Number(selectedAmount || 0).toLocaleString()}
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                  <Button
                    onClick={handlePayment}
                    className="w-full sm:w-auto h-9 sm:h-10 text-sm"
                    disabled={isSaving || !selectedPaymentType || paymentTypesLoading}
                  >
                    {isSaving && (
                      <Loader2 className="mr-1.5 sm:mr-2 h-3.5 w-3.5 sm:h-4 sm:w-4 animate-spin" />
                    )}
                    Pay ₹{Number(selectedAmount || 0).toLocaleString()}
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full sm:w-auto h-9 sm:h-10 text-sm"
                    onClick={() => navigate("/pregen")}
                    disabled={isSaving}
                  >
                    Back
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

