import { useEffect, useMemo, useState } from "react";
import { Users, DollarSign, Phone, PhoneOff, PhoneIncoming, FileText, Clock, CheckCircle2, CreditCard, AlertCircle, Calendar as CalendarIcon, Truck, X, Microscope, FlaskConical, ArrowRight, Activity } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { useDispatch, useSelector } from "react-redux";
import { getDashboardData, getPregenCountSummary, getTransvidanCountSummary, listBackendPayouts } from "@/redux/Action/action";
import type { RootState } from "@/redux/Reducer/root-reducer";
import type { AppDispatch } from "@/redux/store";
import { toast } from "sonner";
import { format } from "date-fns";
import type { DateRange } from "react-day-picker";
import { Link } from "react-router-dom";
import type { Payout } from "@/services/types";
import LeadDashboard from "./LeadDashboard";
import PregenDashboard from "./pregen/PregenDashboard";

// Helper function to format currency
const formatCurrency = (amount: number): string => {
  // if (amount >= 10000000) {
  //   return `₹${(amount / 10000000).toFixed(1)}Cr`;
  // } else if (amount >= 100000) {
  //   return `₹${(amount / 100000).toFixed(1)}L`;
  // } else if (amount >= 1000) {
  //   return `₹${(amount / 1000).toFixed(1)}K`;
  // }
  return `₹${amount.toLocaleString()}`;
};

// Helper function to format number with commas
const formatNumber = (num: number): string => {
  return num.toLocaleString();
};

const telecallingStats = [
  {
    title: "Total Calls Sent",
    value: "856",
    icon: Phone,
    color: "text-primary",
    bgColor: "bg-primary/5",
    progress: 100,
  },
  {
    title: "Interested",
    value: "428",
    icon: PhoneIncoming,
    color: "text-success",
    bgColor: "bg-success/5",
    progress: 50,
  },
  // {
  //   title: "Not Interested",
  //   value: "312",
  //   icon: PhoneOff,
  //   color: "text-destructive",
  //   bgColor: "bg-destructive/5",
  //   progress: 36,
  // },
];

export default function Dashboard() {
  const dispatch = useDispatch<AppDispatch>();
  const dashboardData = useSelector((state: RootState) => state.dashboard.data);
  const isLoading = useSelector((state: RootState) => state.dashboard.loading);
  const error = useSelector((state: RootState) => state.dashboard.error);
  
  const pregenCountSummaryData = useSelector((state: RootState) => state.pregenCountSummary.data);
  const isPregenCountLoading = useSelector((state: RootState) => state.pregenCountSummary.loading);
  const pregenCountError = useSelector((state: RootState) => state.pregenCountSummary.error);

  const reduxTransvidanCountSummaryData = useSelector((state: RootState) => state.transvidanCountSummary.data);
  const transvidanCountSummaryData = (dashboardData as any)?.transvidanCountSummaryData || reduxTransvidanCountSummaryData;
  const isTransvidanCountLoading = useSelector((state: RootState) => state.transvidanCountSummary.loading);
  const transvidanCountError = useSelector((state: RootState) => state.transvidanCountSummary.error);

  // Payouts data for accounts role
  const allPayouts = useSelector((state: RootState) => state.payouts.list) as Payout[];
  const payoutsLoading = useSelector((state: RootState) => state.payouts.loading);

  // Get user role to determine which dashboard to show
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

  const isAdmin = useMemo(() => userRole === "ADMIN" || userRole === "Master" || userRole === "MASTER", [userRole]);
  const isPregenTechnical = useMemo(() => userRole === "PREGEN_TECHNICAL" || userRole === "PREGEN_ADMIN", [userRole]);
  const isTelecaller = useMemo(() => userRole === "Tele caller" || userRole === "TELE_CALLER" || userRole === "TELECALLER", [userRole]);
  const isCounsellor = useMemo(() => userRole === "Counsellor" || userRole === "COUNSELLOR", [userRole]);
  const isScellcareTechnical = useMemo(() => userRole === "Scellcare Technical" || userRole === "SCELLCARE_TECHNICAL", [userRole]);
  const isSalesExecutive = useMemo(() => userRole === "Sales executive" || userRole === "SALES_EXECUTIVE", [userRole]);
  const isTransvidanTechnical = useMemo(() => userRole === "Transvidan Technical" || userRole === "TRANSVIDAN_TECHNICAL", [userRole]);
  const isTransvidanHospital =useMemo(() => userRole === "Transvidan Technical" || userRole === "TRANSVIDHAN_HOSPITAL", [userRole]);
  const isAccounts = useMemo(() => userRole === "ACCOUNTS" || userRole === "Accounts", [userRole]);

  // Date range state for ACCOUNTS role
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const showPregenData = useMemo(
    () => isAdmin || isPregenTechnical,
    [isAdmin, isPregenTechnical],
  );
  const showTransvidanData = useMemo(
    () => isAdmin || isTransvidanTechnical || isTransvidanHospital,
    [isAdmin, isTransvidanTechnical, isTransvidanHospital],
  );
  // Show LeadDashboard for SCELLCARE_LEAD role
  if (userRole === "SCELLCARE_LEAD") {
    return <LeadDashboard />;
  }

  // Show PregenDashboard for PREGEN role
  if (userRole === "PREGEN") {
    return <PregenDashboard />;
  }

  useEffect(() => {
    // Initial load - for ACCOUNTS, only fetch if dates are set, otherwise fetch without dates
    if (isAccounts && !dateRange?.from && !dateRange?.to) {
      dispatch(getDashboardData()).catch(() => {
        // Error handled via toast
      });
    } else if (!isAccounts) {
      dispatch(getDashboardData()).catch(() => {
        // Error handled via toast
      });
    }
    
    if (isAdmin || isPregenTechnical ) {
      dispatch(getPregenCountSummary()).catch(() => {
        // Error handled via toast
      });
    }
    if (isAdmin || isTransvidanTechnical) {
      dispatch(getTransvidanCountSummary()).catch(() => {
        // Error handled via toast
      });
    }
  }, [dispatch, isAdmin, isPregenTechnical, isAccounts]);

  // Auto-fetch when date range is complete for ACCOUNTS role
  useEffect(() => {
    if (isAccounts && dateRange?.from && dateRange?.to) {
      // Close the popover when both dates are selected
      setIsDatePickerOpen(false);
      
      const params = {
        from_date: format(dateRange.from, "yyyy-MM-dd"),
        to_date: format(dateRange.to, "yyyy-MM-dd"),
      };
      dispatch(getDashboardData(params)).catch(() => {
        // Error handled via toast
      });
      
      // Fetch payouts with date filter
      dispatch(
        listBackendPayouts({
          page_no: 1,
          per_page: 20,
          from_date: params.from_date,
          to_date: params.to_date,
        }),
      ).catch(() => {
        // Error handled via toast
      });
    }
  }, [dateRange, isAccounts, dispatch]);

  // Fetch payouts for accounts role (initial load without date filter)
  useEffect(() => {
    if (isAccounts && !dateRange?.from && !dateRange?.to) {
      dispatch(
        listBackendPayouts({
          page_no: 1,
          per_page: 20,
        }),
      ).catch(() => {
        // Error handled via toast
      });
    }
  }, [isAccounts, dateRange, dispatch]);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  useEffect(() => {
    if (pregenCountError) {
      toast.error(pregenCountError);
    }
  }, [pregenCountError]);

  useEffect(() => {
    if (transvidanCountError) {
      toast.error(transvidanCountError);
    }
  }, [transvidanCountError]);

  // Separate cards for ScellCare and Pregen (for accounts role)
  const scellcareCards = useMemo(() => {
    if (!isAccounts) return [];
    const accountsMetrics = (dashboardData as any)?.accountsMetrics;
    if (!accountsMetrics) return [];
    
    return [
      {
        title: "Total Scellcare Amount",
        value: formatCurrency(accountsMetrics.totalScellcareAmount || 0),
        icon: DollarSign,
        color: "text-blue-600 dark:text-blue-400",
        bgColor: "from-blue-50 to-blue-100/50 dark:from-blue-950/30 dark:to-blue-900/20",
        borderColor: "border-blue-200/50 dark:border-blue-800/50",
        iconBg: "bg-blue-500/20",
      },
      {
        title: "Scellcare Remaining Amount",
        value: formatCurrency(accountsMetrics.scellcareRemainingAmount || 0),
        icon: AlertCircle,
        color: "text-amber-600 dark:text-amber-400",
        bgColor: "from-amber-50 to-amber-100/50 dark:from-amber-950/30 dark:to-amber-900/20",
        borderColor: "border-amber-200/50 dark:border-amber-800/50",
        iconBg: "bg-amber-500/20",
      },
      {
        title: "Scellcare Completed",
        value: formatNumber(accountsMetrics.scellcareCompletedCount || 0),
        icon: CheckCircle2,
        color: "text-green-600 dark:text-green-400",
        bgColor: "from-green-50 to-green-100/50 dark:from-green-950/30 dark:to-green-900/20",
        borderColor: "border-green-200/50 dark:border-green-800/50",
        iconBg: "bg-green-500/20",
      },
      {
        title: "Scellcare Pending",
        value: formatNumber(accountsMetrics.scellcarePendingCount || 0),
        icon: AlertCircle,
        color: "text-amber-600 dark:text-amber-400",
        bgColor: "from-amber-50 to-amber-100/50 dark:from-amber-950/30 dark:to-amber-900/20",
        borderColor: "border-amber-200/50 dark:border-amber-800/50",
        iconBg: "bg-amber-500/20",
      },
    ];
  }, [dashboardData, isAccounts]);

  const pregenCards = useMemo(() => {
    if (!isAccounts) return [];
    const accountsMetrics = (dashboardData as any)?.accountsMetrics;
    if (!accountsMetrics) return [];
    
    return [
      {
        title: "Total Pregen Amount",
        value: formatCurrency(accountsMetrics.totalPregenAmount || 0),
        icon: DollarSign,
        color: "text-purple-600 dark:text-purple-400",
        bgColor: "from-purple-50 to-purple-100/50 dark:from-purple-950/30 dark:to-purple-900/20",
        borderColor: "border-purple-200/50 dark:border-purple-800/50",
        iconBg: "bg-purple-500/20",
      },
      {
        title: "Pregen Completed",
        value: formatNumber(accountsMetrics.pregenCompletedCount || 0),
        icon: CheckCircle2,
        color: "text-green-600 dark:text-green-400",
        bgColor: "from-green-50 to-green-100/50 dark:from-green-950/30 dark:to-green-900/20",
        borderColor: "border-green-200/50 dark:border-green-800/50",
        iconBg: "bg-green-500/20",
      },
      {
        title: "Pregen Pending",
        value: formatNumber(accountsMetrics.pregenPendingCount || 0),
        icon: AlertCircle,
        color: "text-amber-600 dark:text-amber-400",
        bgColor: "from-amber-50 to-amber-100/50 dark:from-amber-950/30 dark:to-amber-900/20",
        borderColor: "border-amber-200/50 dark:border-amber-800/50",
        iconBg: "bg-amber-500/20",
      },
    ];
  }, [dashboardData, isAccounts]);

  const transvidhanCards = useMemo(() => {
    if (!isAccounts) return [];
    const accountsMetrics = (dashboardData as any)?.accountsMetrics;
    if (!accountsMetrics) return [];

    return [
      {
        title: "Total Transvidhan Amount",
        value: formatCurrency(accountsMetrics.totalTransvidanAmount || 0),
        icon: DollarSign,
        color: "text-emerald-600 dark:text-emerald-400",
        bgColor: "from-emerald-50 to-emerald-100/50 dark:from-emerald-950/30 dark:to-emerald-900/20",
        borderColor: "border-emerald-200/50 dark:border-emerald-800/50",
        iconBg: "bg-emerald-500/20",
      },
      {
        title: "Transvidhan Completed",
        value: formatNumber(accountsMetrics.transvidanCompletedCount || 0),
        icon: CheckCircle2,
        color: "text-green-600 dark:text-green-400",
        bgColor: "from-green-50 to-green-100/50 dark:from-green-950/30 dark:to-green-900/20",
        borderColor: "border-green-200/50 dark:border-green-800/50",
        iconBg: "bg-green-500/20",
      },
      {
        title: "Transvidhan Pending",
        value: formatNumber(accountsMetrics.transvidanPendingCount || 0),
        icon: AlertCircle,
        color: "text-amber-600 dark:text-amber-400",
        bgColor: "from-amber-50 to-amber-100/50 dark:from-amber-950/30 dark:to-amber-900/20",
        borderColor: "border-amber-200/50 dark:border-amber-800/50",
        iconBg: "bg-amber-500/20",
      },
    ];
  }, [dashboardData, isAccounts]);

  const cellCards = useMemo(() => {
    if (!isAccounts) return [];
    const accountsMetrics = (dashboardData as any)?.accountsMetrics;
    if (!accountsMetrics) return [];

    return [
      {
        title: "Total Mesen Amount",
        value: formatCurrency(accountsMetrics.totalCellAmount || 0),
        icon: DollarSign,
        color: "text-fuchsia-600 dark:text-fuchsia-400",
        bgColor: "from-fuchsia-50 to-fuchsia-100/50 dark:from-fuchsia-950/30 dark:to-fuchsia-900/20",
        borderColor: "border-fuchsia-200/50 dark:border-fuchsia-800/50",
        iconBg: "bg-fuchsia-500/20",
      },
      {
        title: "Mesen Completed",
        value: formatNumber(accountsMetrics.cellCompletedCount || 0),
        icon: CheckCircle2,
        color: "text-green-600 dark:text-green-400",
        bgColor: "from-green-50 to-green-100/50 dark:from-green-950/30 dark:to-green-900/20",
        borderColor: "border-green-200/50 dark:border-green-800/50",
        iconBg: "bg-green-500/20",
      },
      {
        title: "Mesen Pending",
        value: formatNumber(accountsMetrics.cellPendingCount || 0),
        icon: AlertCircle,
        color: "text-amber-600 dark:text-amber-400",
        bgColor: "from-amber-50 to-amber-100/50 dark:from-amber-950/30 dark:to-amber-900/20",
        borderColor: "border-amber-200/50 dark:border-amber-800/50",
        iconBg: "bg-amber-500/20",
      },
    ];
  }, [dashboardData, isAccounts]);

  const procedureCards = useMemo(() => {
    if (!isAccounts) return [];
    const accountsMetrics = (dashboardData as any)?.accountsMetrics;
    if (!accountsMetrics) return [];

    return [
      {
        title: "Total Procedure Amount",
        value: formatCurrency(accountsMetrics.totalProcedureAmount || 0),
        icon: DollarSign,
        color: "text-rose-600 dark:text-rose-400",
        bgColor: "from-rose-50 to-rose-100/50 dark:from-rose-950/30 dark:to-rose-900/20",
        borderColor: "border-rose-200/50 dark:border-rose-800/50",
        iconBg: "bg-rose-500/20",
      },
      {
        title: "Procedure Completed",
        value: formatNumber(accountsMetrics.procedureCompletedCount || 0),
        icon: CheckCircle2,
        color: "text-green-600 dark:text-green-400",
        bgColor: "from-green-50 to-green-100/50 dark:from-green-950/30 dark:to-green-900/20",
        borderColor: "border-green-200/50 dark:border-green-800/50",
        iconBg: "bg-green-500/20",
      },
      {
        title: "Procedure Pending",
        value: formatNumber(accountsMetrics.procedurePendingCount || 0),
        icon: AlertCircle,
        color: "text-amber-600 dark:text-amber-400",
        bgColor: "from-amber-50 to-amber-100/50 dark:from-amber-950/30 dark:to-amber-900/20",
        borderColor: "border-amber-200/50 dark:border-amber-800/50",
        iconBg: "bg-amber-500/20",
      },
    ];
  }, [dashboardData, isAccounts]);

  // Summary strip cards for accounts (only Total Amount in top strip)
  const summaryStripCards = useMemo(() => {
    if (!isAccounts) return [];
    const accountsMetrics = (dashboardData as any)?.accountsMetrics;
    if (!accountsMetrics) return [];
    
    return [
      {
        title: "Total Amount",
        value: formatCurrency(accountsMetrics.totalAmount || 0),
        icon: DollarSign,
        color: "text-emerald-600 dark:text-emerald-400",
        bgColor: "from-emerald-50 to-emerald-100/50 dark:from-emerald-950/30 dark:to-emerald-900/20",
        borderColor: "border-emerald-200/50 dark:border-emerald-800/50",
        iconBg: "bg-emerald-500/20",
      },
    ];
  }, [dashboardData, isAccounts]);

  // Filter and get 5 Scellcare and 5 Pregen records
  const scellcarePayouts = useMemo(() => {
    if (!isAccounts) return [];
    return allPayouts
      .filter((payout) => payout.category?.toLowerCase() === "scellcare")
      .slice(0, 5);
  }, [allPayouts, isAccounts]);

  const pregenPayouts = useMemo(() => {
    if (!isAccounts) return [];
    return allPayouts
      .filter((payout) => payout.category?.toLowerCase() === "pregen")
      .slice(0, 5);
  }, [allPayouts, isAccounts]);

  const transvidanPayouts = useMemo(() => {
    if (!isAccounts) return [];
    return allPayouts
      .filter((payout) => payout.category?.toLowerCase() === "transvidhan")
      .slice(0, 5);
  }, [allPayouts, isAccounts]);

  const cellPayouts = useMemo(() => {
    if (!isAccounts) return [];
    return allPayouts
      .filter((payout) => payout.category?.toLowerCase() === "cell")
      .slice(0, 5);
  }, [allPayouts, isAccounts]);

  const procedurePayouts = useMemo(() => {
    if (!isAccounts) return [];
    return allPayouts
      .filter((payout) => payout.category?.toLowerCase() === "procedure")
      .slice(0, 5);
  }, [allPayouts, isAccounts]);

  // Helper function to format currency for payouts
  const formatPayoutCurrency = (amount: number): string => {
    if (typeof amount !== "number") return "-";
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount/ 100);
  };

  // Helper function to format date for payouts
  const formatPayoutDate = (isoString: string): string => {
    if (!isoString) return "-";
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return isoString;
    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Get status color for payout badges
  const getPayoutStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case "paid":
      case "completed":
        return "bg-emerald-500 text-white border-transparent hover:bg-emerald-600";
      case "pending":
        return "bg-amber-500 text-white border-transparent hover:bg-amber-600";
      case "failed":
      case "cancelled":
        return "bg-destructive text-white border-transparent hover:bg-destructive/90";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  // Build URL for "View More" button with date filter
  const getPayoutsUrl = () => {
    if (dateRange?.from && dateRange?.to) {
      const fromDate = format(dateRange.from, "yyyy-MM-dd");
      const toDate = format(dateRange.to, "yyyy-MM-dd");
      return `/payments?from_date=${fromDate}&to_date=${toDate}`;
    }
    return "/payments";
  };

  // Map API data to statsCards based on role
  const statsCards = useMemo(() => {
    const cards: any[] = [];

    if (!dashboardData) {
      return cards;
    }

    const {
      scellcareTechnicalMetrics,
      telecallerMetrics,
      counsellorMetrics,
      salesExecutiveMetrics,
    } = dashboardData as any;

    if (isAdmin || isPregenTechnical) {
      // Admin / Pregen Technical: keep existing global summary
      if (isAdmin) {
        cards.push({
          title: "Total Leads",
          value: formatNumber(dashboardData.totalLeads || 0),
          icon: Users,
          color: "text-blue-600 dark:text-blue-400",
          bgColor:
            "from-blue-50 to-blue-100/50 dark:from-blue-950/30 dark:to-blue-900/20",
          borderColor: "border-blue-200/50 dark:border-blue-800/50",
          iconBg: "bg-blue-500/20",
        });
      }

      if (showPregenData && pregenCountSummaryData) {
        cards.push({
          title: "Total Pregen Clients",
          value: formatNumber(pregenCountSummaryData.total || 0),
          icon: Users,
          color: "text-purple-600 dark:text-purple-400",
          bgColor:
            "from-purple-50 to-purple-100/50 dark:from-purple-950/30 dark:to-purple-900/20",
          borderColor: "border-purple-200/50 dark:border-purple-800/50",
          iconBg: "bg-purple-500/20",
        });
      }

      if (isAdmin) {
        // Keep "Total Transvidan Cases" also in the top cards (Admin only)
        cards.push({
          title: "Total Transvidan Cases",
          value: formatNumber(
            transvidanCountSummaryData?.totalTransvidanRecords ?? dashboardData.totalTransvidanRecords ?? 0
          ),
          icon: Users,
          color: "text-indigo-600 dark:text-indigo-400",
          bgColor: "from-indigo-50 to-indigo-100/50 dark:from-indigo-950/30 dark:to-indigo-900/20",
          borderColor: "border-indigo-200/50 dark:border-indigo-800/50",
          iconBg: "bg-indigo-500/20",
        });
      }

      if (isAdmin) {
        cards.push({
          title: "Total Amount",
          value: formatCurrency(dashboardData.totalPayoutAmount || 0),
          icon: DollarSign,
          color: "text-emerald-600 dark:text-emerald-400",
          bgColor:
            "from-emerald-50 to-emerald-100/50 dark:from-emerald-950/30 dark:to-emerald-900/20",
          borderColor: "border-emerald-200/50 dark:border-emerald-800/50",
          iconBg: "bg-emerald-500/20",
        });
      }

      return cards;
    }

    if (isScellcareTechnical && scellcareTechnicalMetrics) {
      cards.push({
        title: "Total Enrolments",
        value: formatNumber(scellcareTechnicalMetrics.totalEnrollments || 0),
        icon: Users,
        color: "text-blue-600 dark:text-blue-400",
        bgColor:
          "from-blue-50 to-blue-100/50 dark:from-blue-950/30 dark:to-blue-900/20",
        borderColor: "border-blue-200/50 dark:border-blue-800/50",
        iconBg: "bg-blue-500/20",
      });
      // cards.push({
      //   title: "Enrolled Amount",
      //   value: formatCurrency(scellcareTechnicalMetrics.enrolledAmount || 0),
      //   icon: DollarSign,
      //   color: "text-emerald-600 dark:text-emerald-400",
      //   bgColor:
      //     "from-emerald-50 to-emerald-100/50 dark:from-emerald-950/30 dark:to-emerald-900/20",
      //   borderColor: "border-emerald-200/50 dark:border-emerald-800/50",
      //   iconBg: "bg-emerald-500/20",
      // });
      // cards.push({
      //   title: "Received Amount",
      //   value: formatCurrency(scellcareTechnicalMetrics.receivedAmount || 0),
      //   icon: CreditCard,
      //   color: "text-green-600 dark:text-green-400",
      //   bgColor:
      //     "from-green-50 to-green-100/50 dark:from-green-950/30 dark:to-green-900/20",
      //   borderColor: "border-green-200/50 dark:border-green-800/50",
      //   iconBg: "bg-green-500/20",
      // });
      // cards.push({
      //   title: "Pending Amount",
      //   value: formatCurrency(scellcareTechnicalMetrics.pendingAmount || 0),
      //   icon: AlertCircle,
      //   color: "text-amber-600 dark:text-amber-400",
      //   bgColor:
      //     "from-amber-50 to-amber-100/50 dark:from-amber-950/30 dark:to-amber-900/20",
      //   borderColor: "border-amber-200/50 dark:border-amber-800/50",
      //   iconBg: "bg-amber-500/20",
      // });
      cards.push({
        title: "Reports Pending",
        value: formatNumber(scellcareTechnicalMetrics.reportsPending || 0),
        icon: AlertCircle,
        color: "text-amber-600 dark:text-amber-400",
        bgColor:
          "from-amber-50 to-amber-100/50 dark:from-amber-950/30 dark:to-amber-900/20",
        borderColor: "border-amber-200/50 dark:border-amber-800/50",
        iconBg: "bg-amber-500/20",
      });
      cards.push({
        title: "Upcoming Reports",
        value: formatNumber(scellcareTechnicalMetrics.upcomingReports || 0),
        icon: Clock,
        color: "text-indigo-600 dark:text-indigo-400",
        bgColor:
          "from-indigo-50 to-indigo-100/50 dark:from-indigo-950/30 dark:to-indigo-900/20",
        borderColor: "border-indigo-200/50 dark:border-indigo-800/50",
        iconBg: "bg-indigo-500/20",
      });
      cards.push({
        title: "Reports Generated",
        value: formatNumber(scellcareTechnicalMetrics.reportsGenerated || 0),
        icon: FileText,
        color: "text-green-600 dark:text-green-400",
        bgColor:
          "from-green-50 to-green-100/50 dark:from-green-950/30 dark:to-green-900/20",
        borderColor: "border-green-200/50 dark:border-green-800/50",
        iconBg: "bg-green-500/20",
      });

      return cards;
    }

    if (isTelecaller && telecallerMetrics) {
      cards.push({
        title: "Total Leads",
        value: formatNumber(telecallerMetrics.totalLeads || 0),
        icon: Users,
        color: "text-blue-600 dark:text-blue-400",
        bgColor:
          "from-blue-50 to-blue-100/50 dark:from-blue-950/30 dark:to-blue-900/20",
        borderColor: "border-blue-200/50 dark:border-blue-800/50",
        iconBg: "bg-blue-500/20",
      });
      cards.push({
        title: "New Leads",
        value: formatNumber(telecallerMetrics.newLeads || 0),
        icon: Phone,
        color: "text-primary",
        bgColor: "from-primary/5 to-primary/10",
        borderColor: "border-primary/40",
        iconBg: "bg-primary/10",
      });
      cards.push({
        title: "Follow-up Leads",
        value: formatNumber(telecallerMetrics.followUpLeads || 0),
        icon: PhoneIncoming,
        color: "text-success",
        bgColor: "from-success/5 to-success/10",
        borderColor: "border-success/40",
        iconBg: "bg-success/10",
      });
      cards.push({
        title: "Cancelled Leads",
        value: formatNumber(telecallerMetrics.cancelledLeads || 0),
        icon: PhoneOff,
        color: "text-destructive",
        bgColor: "from-destructive/5 to-destructive/10",
        borderColor: "border-destructive/40",
        iconBg: "bg-destructive/10",
      });
      cards.push({
        title: "Appointment Leads",
        value: formatNumber(telecallerMetrics.appointmentLeads || 0),
        icon: CalendarIcon,
        color: "text-indigo-600 dark:text-indigo-400",
        bgColor:
          "from-indigo-50 to-indigo-100/50 dark:from-indigo-950/30 dark:to-indigo-900/20",
        borderColor: "border-indigo-200/50 dark:border-indigo-800/50",
        iconBg: "bg-indigo-500/20",
      });

      return cards;
    }

    if (isCounsellor && counsellorMetrics) {
      cards.push({
        title: "Counsellor Total Leads",
        value: formatNumber(counsellorMetrics.totalLeads || 0),
        icon: Users,
        color: "text-blue-600 dark:text-blue-400",
        bgColor:
          "from-blue-50 to-blue-100/50 dark:from-blue-950/30 dark:to-blue-900/20",
        borderColor: "border-blue-200/50 dark:border-blue-800/50",
        iconBg: "bg-blue-500/20",
      });
      cards.push({
        title: "Rejected Leads",
        value: formatNumber(counsellorMetrics.rejectedLeads || 0),
        icon: AlertCircle,
        color: "text-destructive",
        bgColor: "from-destructive/5 to-destructive/10",
        borderColor: "border-destructive/40",
        iconBg: "bg-destructive/10",
      });
      cards.push({
        title: "Follow-up Leads",
        value: formatNumber(counsellorMetrics.followUpLeads || 0),
        icon: PhoneIncoming,
        color: "text-success",
        bgColor: "from-success/5 to-success/10",
        borderColor: "border-success/40",
        iconBg: "bg-success/10",
      });
      // cards.push({
      //   title: "Not Interested Leads",
      //   value: formatNumber(counsellorMetrics.notInterestedLeads || 0),
      //   icon: PhoneOff,
      //   color: "text-muted-foreground",
      //   bgColor: "from-muted/5 to-muted/10",
      //   borderColor: "border-muted/40",
      //   iconBg: "bg-muted/10",
      // });
      cards.push({
        title: "Interested Leads",
        value: formatNumber(counsellorMetrics.interestedLeads || 0),
        icon: PhoneIncoming,
        color: "text-primary",
        bgColor: "from-primary/5 to-primary/10",
        borderColor: "border-primary/40",
        iconBg: "bg-primary/10",
      });

      return cards;
    }

    if (isSalesExecutive && salesExecutiveMetrics) {
      cards.push({
        title: "My Enrolments",
        value: formatNumber(salesExecutiveMetrics.totalEnrollments || 0),
        icon: Users,
        color: "text-blue-600 dark:text-blue-400",
        bgColor:
          "from-blue-50 to-blue-100/50 dark:from-blue-950/30 dark:to-blue-900/20",
        borderColor: "border-blue-200/50 dark:border-blue-800/50",
        iconBg: "bg-blue-500/20",
      });
      cards.push({
        title: "Interested Leads",
        value: formatNumber(salesExecutiveMetrics.interestedLeads || 0),
        icon: PhoneIncoming,
        color: "text-primary",
        bgColor: "from-primary/5 to-primary/10",
        borderColor: "border-primary/40",
        iconBg: "bg-primary/10",
      });
      // cards.push({
      //   title: "Not Interested Leads",
      //   value: formatNumber(salesExecutiveMetrics.notInterestedLeads || 0),
      //   icon: PhoneOff,
      //   color: "text-muted-foreground",
      //   bgColor: "from-muted/5 to-muted/10",
      //   borderColor: "border-muted/40",
      //   iconBg: "bg-muted/10",
      // });
      cards.push({
        title: "Rejected Leads",
        value: formatNumber(salesExecutiveMetrics.rejectedLeads || 0),
        icon: AlertCircle,
        color: "text-destructive",
        bgColor: "from-destructive/5 to-destructive/10",
        borderColor: "border-destructive/40",
        iconBg: "bg-destructive/10",
      });
      cards.push({
        title: "Follow-up Leads",
        value: formatNumber(salesExecutiveMetrics.followUpLeads || 0),
        icon: PhoneIncoming,
        color: "text-success",
        bgColor: "from-success/5 to-success/10",
        borderColor: "border-success/40",
        iconBg: "bg-success/10",
      });
      cards.push({
        title: "Amount Collected",
        value: formatCurrency(salesExecutiveMetrics.amountCollected || 0),
        icon: CreditCard,
        color: "text-green-600 dark:text-green-400",
        bgColor:
          "from-green-50 to-green-100/50 dark:from-green-950/30 dark:to-green-900/20",
        borderColor: "border-green-200/50 dark:border-green-800/50",
        iconBg: "bg-green-500/20",
      });
      cards.push({
        title: "Amount Pending",
        value: formatCurrency(salesExecutiveMetrics.amountPending || 0),
        icon: AlertCircle,
        color: "text-amber-600 dark:text-amber-400",
        bgColor:
          "from-amber-50 to-amber-100/50 dark:from-amber-950/30 dark:to-amber-900/20",
        borderColor: "border-amber-200/50 dark:border-amber-800/50",
        iconBg: "bg-amber-500/20",
      });

      return cards;
    }

    if (isAccounts) {
      const accountsMetrics = (dashboardData as any)?.accountsMetrics;
      if (accountsMetrics) {
        // Total Amount card (shown first)
        cards.push({
          title: "Total Amount",
          value: formatCurrency(accountsMetrics.totalAmount || 0),
          icon: DollarSign,
          color: "text-emerald-600 dark:text-emerald-400",
          bgColor:
            "from-emerald-50 to-emerald-100/50 dark:from-emerald-950/30 dark:to-emerald-900/20",
          borderColor: "border-emerald-200/50 dark:border-emerald-800/50",
          iconBg: "bg-emerald-500/20",
        });
      }

      return cards;
    }

    if (isTransvidanHospital) {
      cards.push({
        title: "Total Cryo",
        value: formatNumber(
          transvidanCountSummaryData?.totalTransvidanRecords ?? dashboardData.totalTransvidanRecords ?? 0
        ),
        icon: Users,
        color: "text-indigo-600 dark:text-indigo-400",
        bgColor: "from-indigo-50 to-indigo-100/50 dark:from-indigo-950/30 dark:to-indigo-900/20",
        borderColor: "border-indigo-200/50 dark:border-indigo-800/50",
        iconBg: "bg-indigo-500/20",
      });

      cards.push({
        title: "Total Mesen",
        value: formatNumber(
          transvidanCountSummaryData?.totalMesenRecords ?? dashboardData.totalMesenRecords ?? 0
        ),
        icon: Users,
        color: "text-purple-600 dark:text-purple-400",
        bgColor: "from-purple-50 to-purple-100/50 dark:from-purple-950/30 dark:to-purple-900/20",
        borderColor: "border-purple-200/50 dark:border-purple-800/50",
        iconBg: "bg-purple-500/20",
      });

      cards.push({
        title: "Total Procedure",
        value: formatNumber(
          transvidanCountSummaryData?.totalProcedureRecords ?? dashboardData.totalProcedureRecords ?? 0
        ),
        icon: Users,
        color: "text-teal-600 dark:text-teal-400",
        bgColor: "from-teal-50 to-teal-100/50 dark:from-teal-950/30 dark:to-teal-900/20",
        borderColor: "border-teal-200/50 dark:border-teal-800/50",
        iconBg: "bg-teal-500/20",
      });

      return cards;
    }

    // Fallback: just show total leads if nothing else matches
    if(!isTransvidanTechnical)
    cards.push({
      title: "Total Leads",
      value: formatNumber(dashboardData.totalLeads || 0),
      icon: Users,
      color: "text-blue-600 dark:text-blue-400",
      bgColor:
        "from-blue-50 to-blue-100/50 dark:from-blue-950/30 dark:to-blue-900/20",
      borderColor: "border-blue-200/50 dark:border-blue-800/50",
      iconBg: "bg-blue-500/20",
    });

    return cards;
  }, [
    dashboardData,
    pregenCountSummaryData,
    transvidanCountSummaryData,
    showPregenData,
    isAdmin,
    isPregenTechnical,
    isTelecaller,
    isCounsellor,
    isScellcareTechnical,
    isSalesExecutive,
    isAccounts,
    isTransvidanHospital,
    isTransvidanTechnical,
  ]);

  // Map API data to sampleStats
  const sampleStats = useMemo(() => {
    if (!dashboardData) {
      return [
        {
          title: "Samples Collected",
          value: "0",
          icon: FileText,
          color: "text-cyan-600 dark:text-cyan-400",
          textColor: "text-cyan-700 dark:text-cyan-300",
          valueColor: "text-cyan-900 dark:text-cyan-100",
          bgColor: "from-cyan-50 to-cyan-100/50 dark:from-cyan-950/30 dark:to-cyan-900/20",
          borderColor: "border-cyan-200/50 dark:border-cyan-800/50",
          iconBg: "bg-cyan-500/20",
          progress: 0,
        },
        {
          title: "Processing",
          value: "0",
          icon: Clock,
          color: "text-orange-600 dark:text-orange-400",
          textColor: "text-orange-700 dark:text-orange-300",
          valueColor: "text-orange-900 dark:text-orange-100",
          bgColor: "from-orange-50 to-orange-100/50 dark:from-orange-950/30 dark:to-orange-900/20",
          borderColor: "border-orange-200/50 dark:border-orange-800/50",
          iconBg: "bg-orange-500/20",
          progress: 0,
        },
        {
          title: "Reports Completed",
          value: "0",
          icon: CheckCircle2,
          color: "text-green-600 dark:text-green-400",
          textColor: "text-green-700 dark:text-green-300",
          valueColor: "text-green-900 dark:text-green-100",
          bgColor: "from-green-50 to-green-100/50 dark:from-green-950/30 dark:to-green-900/20",
          borderColor: "border-green-200/50 dark:border-green-800/50",
          iconBg: "bg-green-500/20",
          progress: 0,
        },
      ];
    }

    const anyData = dashboardData as any;
    const scellcareMetrics = anyData.scellcareTechnicalMetrics;

    const samplesCollectedSource =
      isScellcareTechnical && scellcareMetrics
        ? scellcareMetrics.samplesCollected
        : anyData.totalSampleCollectionRecords;
    const processingSource =
      isScellcareTechnical && scellcareMetrics
        ? scellcareMetrics.technicalProcessing
        : anyData.totalTechnicalProcessingRecords;
    const reportsCompletedSource =
      isScellcareTechnical && scellcareMetrics
        ? scellcareMetrics.reportsCompleted
        : anyData.totalReportGeneratedRecords;

    const samplesCollected = samplesCollectedSource || 0;
    const processing = processingSource || 0;
    const reportsCompleted = reportsCompletedSource || 0;
    const total = samplesCollected || 1; // Avoid division by zero

    return [
      {
        title: "Samples Collected",
        value: formatNumber(samplesCollected),
        icon: FileText,
        color: "text-cyan-600 dark:text-cyan-400",
        textColor: "text-cyan-700 dark:text-cyan-300",
        valueColor: "text-cyan-900 dark:text-cyan-100",
        bgColor: "from-cyan-50 to-cyan-100/50 dark:from-cyan-950/30 dark:to-cyan-900/20",
        borderColor: "border-cyan-200/50 dark:border-cyan-800/50",
        iconBg: "bg-cyan-500/20",
        progress: 100,
      },
      {
        title: "Processing",
        value: formatNumber(processing),
        icon: Clock,
        color: "text-orange-600 dark:text-orange-400",
        textColor: "text-orange-700 dark:text-orange-300",
        valueColor: "text-orange-900 dark:text-orange-100",
        bgColor: "from-orange-50 to-orange-100/50 dark:from-orange-950/30 dark:to-orange-900/20",
        borderColor: "border-orange-200/50 dark:border-orange-800/50",
        iconBg: "bg-orange-500/20",
        progress: total > 0 ? Math.round((processing / total) * 100) : 0,
      },
      {
        title: "Reports Completed",
        value: formatNumber(reportsCompleted),
        icon: CheckCircle2,
        color: "text-green-600 dark:text-green-400",
        textColor: "text-green-700 dark:text-green-300",
        valueColor: "text-green-900 dark:text-green-100",
        bgColor: "from-green-50 to-green-100/50 dark:from-green-950/30 dark:to-green-900/20",
        borderColor: "border-green-200/50 dark:border-green-800/50",
        iconBg: "bg-green-500/20",
        progress: total > 0 ? Math.round((reportsCompleted / total) * 100) : 0,
      },
    ];
  }, [dashboardData, isScellcareTechnical]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <div className="p-4 sm:p-6 lg:p-8 space-y-4 sm:space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground tracking-tight">
              Dashboard
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              Welcome back! Here's your business overview
            </p>
          </div>

          {/* Date Range Selection for ACCOUNTS role */}
          {isAccounts && (
            <Card className="p-4">
              <div className="flex flex-col sm:flex-row gap-3 items-end">
                <div className="relative w-full sm:w-[250px]">
                  <Popover open={isDatePickerOpen} onOpenChange={setIsDatePickerOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-left font-normal pr-8"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {dateRange?.from ? (
                          dateRange.to ? (
                            <>
                              {format(dateRange.from, "LLL dd, y")} -{" "}
                              {format(dateRange.to, "LLL dd, y")}
                            </>
                          ) : (
                            format(dateRange.from, "LLL dd, y")
                          )
                        ) : (
                          <span>Pick a date range</span>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        initialFocus
                        mode="range"
                        defaultMonth={dateRange?.from}
                        selected={dateRange}
                        onSelect={setDateRange}
                        numberOfMonths={1}
                        disabled={(date) => date > new Date()}
                      />
                    </PopoverContent>
                  </Popover>
                  {dateRange?.from && dateRange?.to && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-1 top-1/2 -translate-y-1/2 h-6 w-6"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDateRange(undefined);
                        dispatch(getDashboardData()).catch(() => {
                          // Error handled via toast
                        });
                      }}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          )}
        </div>

        {/* Main Stats */}
        {isAccounts ? (
          <>
            {/* Main Horizontal Summary Strip */}
            <Card className="border-muted/50 overflow-hidden">
              <CardContent className="p-4 sm:p-6">
                <div className="flex flex-wrap gap-3 sm:gap-4 lg:gap-6">
                  {summaryStripCards.map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                      <div
                        key={stat.title}
                        className={`flex-1 min-w-[200px] sm:min-w-[250px] group hover:shadow-lg transition-all duration-300 border ${stat.borderColor} rounded-lg overflow-hidden relative bg-gradient-to-br ${stat.bgColor} p-4`}
                        style={{ animationDelay: `${index * 100}ms` }}
                      >
                        <div className="flex items-center justify-between">
                          <div className="space-y-1">
                            <p className="text-xs sm:text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                              {stat.title}
                            </p>
                            <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground">
                              {stat.value}
                            </p>
                          </div>
                          <div className={`${stat.iconBg} p-2 sm:p-3 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                            <Icon className={`h-5 w-5 sm:h-6 sm:w-6 ${stat.color}`} />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* ScellCare Summary */}
            <Card className="border-muted/50 hover:shadow-lg transition-all duration-300">
              <CardHeader className="p-4 sm:p-6 border-b bg-gradient-to-r from-blue-500/10 via-cyan-500/10 to-emerald-500/10 rounded-t-lg">
                <CardTitle className="flex items-center gap-2 text-base sm:text-lg lg:text-xl">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500/20 to-cyan-500/20">
                    <Microscope className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  ScellCare Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 sm:p-6">
                {scellcareCards.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                    {scellcareCards.map((stat, index) => {
                      const Icon = stat.icon;
                      // Map colors to text colors similar to Transvidhan Summary
                      const getTextColor = () => {
                        if (stat.color.includes('blue')) return 'text-blue-700 dark:text-blue-300';
                        if (stat.color.includes('amber')) return 'text-amber-700 dark:text-amber-300';
                        if (stat.color.includes('green')) return 'text-green-700 dark:text-green-300';
                        return 'text-muted-foreground';
                      };
                      const getValueColor = () => {
                        if (stat.color.includes('blue')) return 'text-blue-900 dark:text-blue-100';
                        if (stat.color.includes('amber')) return 'text-amber-900 dark:text-amber-100';
                        if (stat.color.includes('green')) return 'text-green-900 dark:text-green-100';
                        return 'text-foreground';
                      };
                      return (
                        <div
                          key={stat.title}
                          className={`group space-y-3 p-5 sm:p-6 rounded-xl bg-gradient-to-br ${stat.bgColor} border ${stat.borderColor} hover:shadow-lg hover:scale-[1.02] transition-all duration-300`}
                          style={{ animationDelay: `${index * 100}ms` }}
                        >
                          <div className="flex items-center justify-between">
                            <p className={`text-xs sm:text-sm font-semibold uppercase tracking-wide ${getTextColor()}`}>
                              {stat.title}
                            </p>
                            <div className={`p-2 rounded-lg ${stat.iconBg}`}>
                              <Icon className={`h-5 w-5 ${stat.color}`} />
                            </div>
                          </div>
                          <p className={`text-3xl sm:text-4xl font-bold ${getValueColor()}`}>
                            {stat.value}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <p className="text-sm text-muted-foreground">No data available</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Pregen Summary */}
            <Card className="border-muted/50 hover:shadow-lg transition-all duration-300">
              <CardHeader className="p-4 sm:p-6 border-b bg-gradient-to-r from-purple-500/10 via-indigo-500/10 to-pink-500/10 rounded-t-lg">
                <CardTitle className="flex items-center gap-2 text-base sm:text-lg lg:text-xl">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500/20 to-indigo-500/20">
                    <FlaskConical className="h-4 w-4 sm:h-5 sm:w-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  Pregen Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 sm:p-6">
                {pregenCards.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                    {pregenCards.map((stat, index) => {
                      const Icon = stat.icon;
                      // Map colors to text colors similar to Transvidhan Summary
                      const getTextColor = () => {
                        if (stat.color.includes('purple')) return 'text-purple-700 dark:text-purple-300';
                        if (stat.color.includes('amber')) return 'text-amber-700 dark:text-amber-300';
                        if (stat.color.includes('green')) return 'text-green-700 dark:text-green-300';
                        return 'text-muted-foreground';
                      };
                      const getValueColor = () => {
                        if (stat.color.includes('purple')) return 'text-purple-900 dark:text-purple-100';
                        if (stat.color.includes('amber')) return 'text-amber-900 dark:text-amber-100';
                        if (stat.color.includes('green')) return 'text-green-900 dark:text-green-100';
                        return 'text-foreground';
                      };
                      return (
                        <div
                          key={stat.title}
                          className={`group space-y-3 p-5 sm:p-6 rounded-xl bg-gradient-to-br ${stat.bgColor} border ${stat.borderColor} hover:shadow-lg hover:scale-[1.02] transition-all duration-300`}
                          style={{ animationDelay: `${index * 100}ms` }}
                        >
                          <div className="flex items-center justify-between">
                            <p className={`text-xs sm:text-sm font-semibold uppercase tracking-wide ${getTextColor()}`}>
                              {stat.title}
                            </p>
                            <div className={`p-2 rounded-lg ${stat.iconBg}`}>
                              <Icon className={`h-5 w-5 ${stat.color}`} />
                            </div>
                          </div>
                          <p className={`text-3xl sm:text-4xl font-bold ${getValueColor()}`}>
                            {stat.value}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <p className="text-sm text-muted-foreground">No data available</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Transvidhan Summary (Accounts) */}
            <Card className="border-muted/50 hover:shadow-lg transition-all duration-300">
              <CardHeader className="p-4 sm:p-6 border-b bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-cyan-500/10 rounded-t-lg">
                <CardTitle className="flex items-center gap-2 text-base sm:text-lg lg:text-xl">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-emerald-500/20 to-teal-500/20">
                    <Truck className="h-4 w-4 sm:h-5 sm:w-5 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  Transvidhan Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 sm:p-6">
                {transvidhanCards.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                    {transvidhanCards.map((stat, index) => {
                      const Icon = stat.icon;
                      const getTextColor = () => {
                        if (stat.color.includes("emerald")) return "text-emerald-700 dark:text-emerald-300";
                        if (stat.color.includes("green")) return "text-green-700 dark:text-green-300";
                        if (stat.color.includes("amber")) return "text-amber-700 dark:text-amber-300";
                        return "text-muted-foreground";
                      };
                      const getValueColor = () => {
                        if (stat.color.includes("emerald")) return "text-emerald-900 dark:text-emerald-100";
                        if (stat.color.includes("green")) return "text-green-900 dark:text-green-100";
                        if (stat.color.includes("amber")) return "text-amber-900 dark:text-amber-100";
                        return "text-foreground";
                      };
                      return (
                        <div
                          key={stat.title}
                          className={`group space-y-3 p-5 sm:p-6 rounded-xl bg-gradient-to-br ${stat.bgColor} border ${stat.borderColor} hover:shadow-lg hover:scale-[1.02] transition-all duration-300`}
                          style={{ animationDelay: `${index * 100}ms` }}
                        >
                          <div className="flex items-center justify-between">
                            <p className={`text-xs sm:text-sm font-semibold uppercase tracking-wide ${getTextColor()}`}>
                              {stat.title}
                            </p>
                            <div className={`p-2 rounded-lg ${stat.iconBg}`}>
                              <Icon className={`h-5 w-5 ${stat.color}`} />
                            </div>
                          </div>
                          <p className={`text-3xl sm:text-4xl font-bold ${getValueColor()}`}>
                            {stat.value}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <p className="text-sm text-muted-foreground">No data available</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Mesen Summary (Accounts) */}
            <Card className="border-muted/50 hover:shadow-lg transition-all duration-300">
              <CardHeader className="p-4 sm:p-6 border-b bg-gradient-to-r from-fuchsia-500/10 via-pink-500/10 to-purple-500/10 rounded-t-lg">
                <CardTitle className="flex items-center gap-2 text-base sm:text-lg lg:text-xl">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-fuchsia-500/20 to-pink-500/20">
                    <FlaskConical className="h-4 w-4 sm:h-5 sm:w-5 text-fuchsia-600 dark:text-fuchsia-400" />
                  </div>
                  Mesen Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 sm:p-6">
                {cellCards.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                    {cellCards.map((stat, index) => {
                      const Icon = stat.icon;
                      const getTextColor = () => {
                        if (stat.color.includes("fuchsia")) return "text-fuchsia-700 dark:text-fuchsia-300";
                        if (stat.color.includes("green")) return "text-green-700 dark:text-green-300";
                        if (stat.color.includes("amber")) return "text-amber-700 dark:text-amber-300";
                        return "text-muted-foreground";
                      };
                      const getValueColor = () => {
                        if (stat.color.includes("fuchsia")) return "text-fuchsia-900 dark:text-fuchsia-100";
                        if (stat.color.includes("green")) return "text-green-900 dark:text-green-100";
                        if (stat.color.includes("amber")) return "text-amber-900 dark:text-amber-100";
                        return "text-foreground";
                      };
                      return (
                        <div
                          key={stat.title}
                          className={`group space-y-3 p-5 sm:p-6 rounded-xl bg-gradient-to-br ${stat.bgColor} border ${stat.borderColor} hover:shadow-lg hover:scale-[1.02] transition-all duration-300`}
                          style={{ animationDelay: `${index * 100}ms` }}
                        >
                          <div className="flex items-center justify-between">
                            <p className={`text-xs sm:text-sm font-semibold uppercase tracking-wide ${getTextColor()}`}>
                              {stat.title}
                            </p>
                            <div className={`p-2 rounded-lg ${stat.iconBg}`}>
                              <Icon className={`h-5 w-5 ${stat.color}`} />
                            </div>
                          </div>
                          <p className={`text-3xl sm:text-4xl font-bold ${getValueColor()}`}>
                            {stat.value}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <p className="text-sm text-muted-foreground">No data available</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Procedure Summary (Accounts) */}
            <Card className="border-muted/50 hover:shadow-lg transition-all duration-300">
              <CardHeader className="p-4 sm:p-6 border-b bg-gradient-to-r from-rose-500/10 via-pink-500/10 to-red-500/10 rounded-t-lg">
                <CardTitle className="flex items-center gap-2 text-base sm:text-lg lg:text-xl">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-rose-500/20 to-red-500/20">
                    <Activity className="h-4 w-4 sm:h-5 sm:w-5 text-rose-600 dark:text-rose-400" />
                  </div>
                  Procedure Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 sm:p-6">
                {procedureCards.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                    {procedureCards.map((stat, index) => {
                      const Icon = stat.icon;
                      const getTextColor = () => {
                        if (stat.color.includes("rose")) return "text-rose-700 dark:text-rose-300";
                        if (stat.color.includes("green")) return "text-green-700 dark:text-green-300";
                        if (stat.color.includes("amber")) return "text-amber-700 dark:text-amber-300";
                        return "text-muted-foreground";
                      };
                      const getValueColor = () => {
                        if (stat.color.includes("rose")) return "text-rose-900 dark:text-rose-100";
                        if (stat.color.includes("green")) return "text-green-900 dark:text-green-100";
                        if (stat.color.includes("amber")) return "text-amber-900 dark:text-amber-100";
                        return "text-foreground";
                      };
                      return (
                        <div
                          key={stat.title}
                          className={`group space-y-3 p-5 sm:p-6 rounded-xl bg-gradient-to-br ${stat.bgColor} border ${stat.borderColor} hover:shadow-lg hover:scale-[1.02] transition-all duration-300`}
                          style={{ animationDelay: `${index * 100}ms` }}
                        >
                          <div className="flex items-center justify-between">
                            <p className={`text-xs sm:text-sm font-semibold uppercase tracking-wide ${getTextColor()}`}>
                              {stat.title}
                            </p>
                            <div className={`p-2 rounded-lg ${stat.iconBg}`}>
                              <Icon className={`h-5 w-5 ${stat.color}`} />
                            </div>
                          </div>
                          <p className={`text-3xl sm:text-4xl font-bold ${getValueColor()}`}>
                            {stat.value}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <p className="text-sm text-muted-foreground">No data available</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Recent Payouts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              {/* Scellcare Payouts */}
              <Card className="border-muted/50 hover:shadow-lg transition-all duration-300">
                <CardHeader className="p-4 sm:p-6 border-b bg-gradient-to-r from-blue-500/10 via-cyan-500/10 to-transparent rounded-t-lg">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-base sm:text-lg lg:text-xl">
                      <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500/20 to-cyan-500/20">
                        <Microscope className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600 dark:text-blue-400" />
                      </div>
                      Recent Scellcare Payouts
                    </CardTitle>
                    <Link to={getPayoutsUrl()}>
                      <Button variant="ghost" size="sm" className="text-xs sm:text-sm">
                        View More
                        <ArrowRight className="ml-1 h-3 w-3 sm:h-4 sm:w-4" />
                      </Button>
                    </Link>
                  </div>
                </CardHeader>
                <CardContent className="p-4 sm:p-6">
                  {payoutsLoading ? (
                    <div className="text-center py-8">
                      <p className="text-sm text-muted-foreground">Loading...</p>
                    </div>
                  ) : scellcarePayouts.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-sm text-muted-foreground">No Scellcare payouts found</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {scellcarePayouts.map((payout) => (
                        <div
                          key={payout.id}
                          className="p-3 sm:p-4 rounded-lg border border-muted/50 bg-gradient-to-br from-blue-50/50 to-cyan-50/30 dark:from-blue-950/20 dark:to-cyan-950/10 hover:shadow-md transition-all duration-200"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <p className="text-xs sm:text-sm font-semibold text-foreground truncate">
                                  {payout.payment_transaction_id || `#${payout.id}`}
                                </p>
                                <Badge className={`text-[10px] sm:text-xs ${getPayoutStatusColor(payout.payment_status)}`}>
                                  {payout.payment_status || "-"}
                                </Badge>
                              </div>
                              {payout.client_unique_id && (
                                <p className="text-xs text-muted-foreground mb-1">
                                  Client ID: <span className="font-medium text-foreground">{payout.client_unique_id}</span>
                                </p>
                              )}
                              {payout.created_by_name && (
                                <p className="text-xs text-muted-foreground mb-1">
                                  Name: <span className="font-medium text-foreground">{payout.created_by_name}</span>
                                </p>
                              )}
                            </div>
                            <div className="flex flex-col items-end gap-1 text-right">
                              <p className="text-base sm:text-lg font-bold text-blue-600 dark:text-blue-400">
                                {formatPayoutCurrency(payout.amount)}
                              </p>
                              <p className="text-xs text-muted-foreground flex items-center gap-1">
                                <CalendarIcon className="h-3 w-3" />
                                {formatPayoutDate(payout.createdAt)}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Pregen Payouts */}
              <Card className="border-muted/50 hover:shadow-lg transition-all duration-300">
                <CardHeader className="p-4 sm:p-6 border-b bg-gradient-to-r from-purple-500/10 via-indigo-500/10 to-pink-500/10 rounded-t-lg">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-base sm:text-lg lg:text-xl">
                      <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500/20 to-indigo-500/20">
                        <FlaskConical className="h-4 w-4 sm:h-5 sm:w-5 text-purple-600 dark:text-purple-400" />
                      </div>
                      Recent Pregen Payouts
                    </CardTitle>
                    <Link to={getPayoutsUrl()}>
                      <Button variant="ghost" size="sm" className="text-xs sm:text-sm">
                        View More
                        <ArrowRight className="ml-1 h-3 w-3 sm:h-4 sm:w-4" />
                      </Button>
                    </Link>
                  </div>
                </CardHeader>
                <CardContent className="p-4 sm:p-6">
                  {payoutsLoading ? (
                    <div className="text-center py-8">
                      <p className="text-sm text-muted-foreground">Loading...</p>
                    </div>
                  ) : pregenPayouts.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-sm text-muted-foreground">No Pregen payouts found</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {pregenPayouts.map((payout) => (
                        <div
                          key={payout.id}
                          className="p-3 sm:p-4 rounded-lg border border-muted/50 bg-gradient-to-br from-purple-50/50 to-indigo-50/30 dark:from-purple-950/20 dark:to-indigo-950/10 hover:shadow-md transition-all duration-200"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <p className="text-xs sm:text-sm font-semibold text-foreground truncate">
                                  {payout.payment_transaction_id || `#${payout.id}`}
                                </p>
                                <Badge className={`text-[10px] sm:text-xs ${getPayoutStatusColor(payout.payment_status)}`}>
                                  {payout.payment_status || "-"}
                                </Badge>
                              </div>
                              {payout.client_unique_id && (
                                <p className="text-xs text-muted-foreground mb-1">
                                  Client ID: <span className="font-medium text-foreground">{payout.client_unique_id}</span>
                                </p>
                              )}
                              {payout.created_by_name && (
                                <p className="text-xs text-muted-foreground mb-1">
                                  Name: <span className="font-medium text-foreground">{payout.created_by_name}</span>
                                </p>
                              )}
                            </div>
                            <div className="flex flex-col items-end gap-1 text-right">
                              <p className="text-base sm:text-lg font-bold text-purple-600 dark:text-purple-400">
                                {formatPayoutCurrency(payout.amount)}
                              </p>
                              <p className="text-xs text-muted-foreground flex items-center gap-1">
                                <CalendarIcon className="h-3 w-3" />
                                {formatPayoutDate(payout.createdAt)}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Transvidhan Payouts */}
              <Card className="border-muted/50 hover:shadow-lg transition-all duration-300">
                <CardHeader className="p-4 sm:p-6 border-b bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-cyan-500/10 rounded-t-lg">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-base sm:text-lg lg:text-xl">
                      <div className="p-2 rounded-lg bg-gradient-to-br from-emerald-500/20 to-teal-500/20">
                        <Truck className="h-4 w-4 sm:h-5 sm:w-5 text-emerald-600 dark:text-emerald-400" />
                      </div>
                      Recent Transvidhan Payouts
                    </CardTitle>
                    <Link to={getPayoutsUrl()}>
                      <Button variant="ghost" size="sm" className="text-xs sm:text-sm">
                        View More
                        <ArrowRight className="ml-1 h-3 w-3 sm:h-4 sm:w-4" />
                      </Button>
                    </Link>
                  </div>
                </CardHeader>
                <CardContent className="p-4 sm:p-6">
                  {payoutsLoading ? (
                    <div className="text-center py-8">
                      <p className="text-sm text-muted-foreground">Loading...</p>
                    </div>
                  ) : transvidanPayouts.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-sm text-muted-foreground">No Transvidhan payouts found</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {transvidanPayouts.map((payout) => (
                        <div
                          key={payout.id}
                          className="p-3 sm:p-4 rounded-lg border border-muted/50 bg-gradient-to-br from-emerald-50/50 to-teal-50/30 dark:from-emerald-950/20 dark:to-teal-950/10 hover:shadow-md transition-all duration-200"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <p className="text-xs sm:text-sm font-semibold text-foreground truncate">
                                  {payout.payment_transaction_id || `#${payout.id}`}
                                </p>
                                <Badge className={`text-[10px] sm:text-xs ${getPayoutStatusColor(payout.payment_status)}`}>
                                  {payout.payment_status || "-"}
                                </Badge>
                              </div>
                              {payout.client_unique_id && (
                                <p className="text-xs text-muted-foreground mb-1">
                                  Client ID: <span className="font-medium text-foreground">{payout.client_unique_id}</span>
                                </p>
                              )}
                              {payout.created_by_name && (
                                <p className="text-xs text-muted-foreground mb-1">
                                  Name: <span className="font-medium text-foreground">{payout.created_by_name}</span>
                                </p>
                              )}
                            </div>
                            <div className="flex flex-col items-end gap-1 text-right">
                              <p className="text-base sm:text-lg font-bold text-emerald-600 dark:text-emerald-400">
                                {formatPayoutCurrency(payout.amount)}
                              </p>
                              <p className="text-xs text-muted-foreground flex items-center gap-1">
                                <CalendarIcon className="h-3 w-3" />
                                {formatPayoutDate(payout.createdAt)}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Mesen Payouts */}
              <Card className="border-muted/50 hover:shadow-lg transition-all duration-300">
                <CardHeader className="p-4 sm:p-6 border-b bg-gradient-to-r from-fuchsia-500/10 via-pink-500/10 to-purple-500/10 rounded-t-lg">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-base sm:text-lg lg:text-xl">
                      <div className="p-2 rounded-lg bg-gradient-to-br from-fuchsia-500/20 to-pink-500/20">
                        <FlaskConical className="h-4 w-4 sm:h-5 sm:w-5 text-fuchsia-600 dark:text-fuchsia-400" />
                      </div>
                      Recent Mesen Payouts
                    </CardTitle>
                    <Link to={getPayoutsUrl()}>
                      <Button variant="ghost" size="sm" className="text-xs sm:text-sm">
                        View More
                        <ArrowRight className="ml-1 h-3 w-3 sm:h-4 sm:w-4" />
                      </Button>
                    </Link>
                  </div>
                </CardHeader>
                <CardContent className="p-4 sm:p-6">
                  {payoutsLoading ? (
                    <div className="text-center py-8">
                      <p className="text-sm text-muted-foreground">Loading...</p>
                    </div>
                  ) : cellPayouts.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-sm text-muted-foreground">No Mesen payouts found</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {cellPayouts.map((payout) => (
                        <div
                          key={payout.id}
                          className="p-3 sm:p-4 rounded-lg border border-muted/50 bg-gradient-to-br from-fuchsia-50/50 to-pink-50/30 dark:from-fuchsia-950/20 dark:to-pink-950/10 hover:shadow-md transition-all duration-200"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <p className="text-xs sm:text-sm font-semibold text-foreground truncate">
                                  {payout.payment_transaction_id || `#${payout.id}`}
                                </p>
                                <Badge className={`text-[10px] sm:text-xs ${getPayoutStatusColor(payout.payment_status)}`}>
                                  {payout.payment_status || "-"}
                                </Badge>
                              </div>
                              {payout.client_unique_id && (
                                <p className="text-xs text-muted-foreground mb-1">
                                  Client ID: <span className="font-medium text-foreground">{payout.client_unique_id}</span>
                                </p>
                              )}
                              {payout.created_by_name && (
                                <p className="text-xs text-muted-foreground mb-1">
                                  Name: <span className="font-medium text-foreground">{payout.created_by_name}</span>
                                </p>
                              )}
                            </div>
                            <div className="flex flex-col items-end gap-1 text-right">
                              <p className="text-base sm:text-lg font-bold text-fuchsia-600 dark:text-fuchsia-400">
                                {formatPayoutCurrency(payout.amount)}
                              </p>
                              <p className="text-xs text-muted-foreground flex items-center gap-1">
                                <CalendarIcon className="h-3 w-3" />
                                {formatPayoutDate(payout.createdAt)}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Procedure Payouts */}
              <Card className="border-muted/50 hover:shadow-lg transition-all duration-300">
                <CardHeader className="p-4 sm:p-6 border-b bg-gradient-to-r from-rose-500/10 via-pink-500/10 to-red-500/10 rounded-t-lg">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-base sm:text-lg lg:text-xl">
                      <div className="p-2 rounded-lg bg-gradient-to-br from-rose-500/20 to-red-500/20">
                        <Activity className="h-4 w-4 sm:h-5 sm:w-5 text-rose-600 dark:text-rose-400" />
                      </div>
                      Recent Procedure Payouts
                    </CardTitle>
                    <Link to={getPayoutsUrl()}>
                      <Button variant="ghost" size="sm" className="text-xs sm:text-sm">
                        View More
                        <ArrowRight className="ml-1 h-3 w-3 sm:h-4 sm:w-4" />
                      </Button>
                    </Link>
                  </div>
                </CardHeader>
                <CardContent className="p-4 sm:p-6">
                  {payoutsLoading ? (
                    <div className="text-center py-8">
                      <p className="text-sm text-muted-foreground">Loading...</p>
                    </div>
                  ) : procedurePayouts.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-sm text-muted-foreground">No Procedure payouts found</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {procedurePayouts.map((payout) => (
                        <div
                          key={payout.id}
                          className="p-3 sm:p-4 rounded-lg border border-muted/50 bg-gradient-to-br from-rose-50/50 to-pink-50/30 dark:from-rose-950/20 dark:to-pink-950/10 hover:shadow-md transition-all duration-200"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <p className="text-xs sm:text-sm font-semibold text-foreground truncate">
                                  {payout.payment_transaction_id || `#${payout.id}`}
                                </p>
                                <Badge className={`text-[10px] sm:text-xs ${getPayoutStatusColor(payout.payment_status)}`}>
                                  {payout.payment_status || "-"}
                                </Badge>
                              </div>
                              {payout.client_unique_id && (
                                <p className="text-xs text-muted-foreground mb-1">
                                  Client ID: <span className="font-medium text-foreground">{payout.client_unique_id}</span>
                                </p>
                              )}
                              {payout.created_by_name && (
                                <p className="text-xs text-muted-foreground mb-1">
                                  Name: <span className="font-medium text-foreground">{payout.created_by_name}</span>
                                </p>
                              )}
                            </div>
                            <div className="flex flex-col items-end gap-1 text-right">
                              <p className="text-base sm:text-lg font-bold text-rose-600 dark:text-rose-400">
                                {formatPayoutCurrency(payout.amount)}
                              </p>
                              <p className="text-xs text-muted-foreground flex items-center gap-1">
                                <CalendarIcon className="h-3 w-3" />
                                {formatPayoutDate(payout.createdAt)}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 lg:gap-6">
            {statsCards.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <Card 
                  key={stat.title} 
                  className={`group hover:shadow-xl hover:scale-[1.02] transition-all duration-300 border ${stat.borderColor || 'border-muted/50'} overflow-hidden relative bg-gradient-to-br ${stat.bgColor || 'from-background to-muted/20'}`}
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <CardContent className="p-4 sm:p-6 relative">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <p className="text-xs sm:text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                          {stat.title}
                        </p>
                        <p className="text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground">
                          {stat.value}
                        </p>
                      </div>
                      <div className={`${stat.iconBg || 'bg-primary/10'} p-3 sm:p-4 rounded-2xl shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                        <Icon className={`h-6 w-6 sm:h-7 sm:w-7 ${stat.color}`} />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Telecalling Summary */}
        {/* <Card className="border-muted/50 hover:shadow-lg transition-all duration-300">
          <CardHeader className="p-4 sm:p-6 border-b bg-gradient-to-r from-primary/5 to-transparent">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg lg:text-xl">
              <div className="p-2 rounded-lg bg-primary/10">
                <Phone className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
              </div>
              Telecalling Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 p-4 sm:p-6">
            {telecallingStats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div 
                  key={stat.title} 
                  className={`group space-y-2 p-4 sm:p-5 rounded-xl ${stat.bgColor} hover:shadow-md hover:scale-[1.02] transition-all duration-300`}
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs sm:text-sm font-medium text-muted-foreground">
                      {stat.title}
                    </p>
                    <Icon className={`h-5 w-5 ${stat.color}`} />
                  </div>
                  <p className="text-2xl sm:text-3xl font-bold text-foreground">
                    {stat.value}
                  </p>
                </div>
              );
            })}
          </CardContent>
        </Card> */}

        {/* Sample Summary - hide for Telecaller, Counsellor, Sales Executive */}
        {!isPregenTechnical && !isTelecaller && !isCounsellor && !isSalesExecutive && !isTransvidanTechnical && !isAccounts && !isTransvidanHospital && (
        <Card className="border-muted/50 hover:shadow-lg transition-all duration-300">
          <CardHeader className="p-4 sm:p-6 border-b bg-gradient-to-r from-cyan-500/10 via-orange-500/10 to-green-500/10 rounded-t-lg">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg lg:text-xl">
              <div className="p-2 rounded-lg bg-gradient-to-br from-cyan-500/20 to-green-500/20">
                <FileText className="h-4 w-4 sm:h-5 sm:w-5 text-cyan-600 dark:text-cyan-400" />
              </div>
              Scellcare Sample Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 p-4 sm:p-6">
            {sampleStats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div 
                  key={stat.title} 
                  className={`group space-y-3 p-5 sm:p-6 rounded-xl bg-gradient-to-br ${stat.bgColor} border ${stat.borderColor} hover:shadow-lg hover:scale-[1.02] transition-all duration-300`}
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="flex items-center justify-between">
                    <p className={`text-xs sm:text-sm font-semibold uppercase tracking-wide ${stat.textColor || 'text-muted-foreground'}`}>
                      {stat.title}
                    </p>
                    <div className={`p-2 rounded-lg ${stat.iconBg}`}>
                      <Icon className={`h-5 w-5 ${stat.color}`} />
                    </div>
                  </div>
                  <p className={`text-3xl sm:text-4xl font-bold ${stat.valueColor || 'text-foreground'}`}>
                    {stat.value}
                  </p>
                </div>
              );
            })}
          </CardContent>
        </Card>
        )}

       

        {/* Pregen Count Summary - Only for Admin or Pregen Technical or Transvidan Technical */}
        {(showPregenData) && (
          <Card className="border-muted/50 hover:shadow-lg transition-all duration-300">
            <CardHeader className="p-4 sm:p-6 border-b bg-gradient-to-r from-purple-500/10 via-indigo-500/10 to-transparent rounded-t-lg">
              <CardTitle className="flex items-center gap-2 text-base sm:text-lg lg:text-xl">
                <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500/20 to-indigo-500/20">
                  <Users className="h-4 w-4 sm:h-5 sm:w-5 text-purple-600 dark:text-purple-400" />
                </div>
                Pregen Count Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 sm:p-6 space-y-4">
              {pregenCountSummaryData ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                  {/* <div className="group space-y-3 p-5 sm:p-6 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-950/30 dark:to-blue-900/20 border border-blue-200/50 dark:border-blue-800/50 hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
                    <div className="flex items-center justify-between">
                      <p className="text-xs sm:text-sm font-semibold text-blue-700 dark:text-blue-300 uppercase tracking-wide">
                        Total
                      </p>
                      <div className="p-2 rounded-lg bg-blue-500/20">
                        <Users className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                      </div>
                    </div>
                    <p className="text-3xl sm:text-4xl font-bold text-blue-900 dark:text-blue-100">
                      {formatNumber(pregenCountSummaryData.total || 0)}
                    </p>
                  </div> */}

                  {/* Payment-related cards - hidden for Transvidan Technical and Pregen Technical */}
                  {!isPregenTechnical && (
                    <>
                      <div className="group space-y-3 p-5 sm:p-6 rounded-xl bg-gradient-to-br from-emerald-50 to-emerald-100/50 dark:from-emerald-950/30 dark:to-emerald-900/20 border border-emerald-200/50 dark:border-emerald-800/50 hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
                        <div className="flex items-center justify-between">
                          <p className="text-xs sm:text-sm font-semibold text-emerald-700 dark:text-emerald-300 uppercase tracking-wide">
                            Total Payout Amount
                          </p>
                          <div className="p-2 rounded-lg bg-emerald-500/20">
                            <DollarSign className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                          </div>
                        </div>
                        <p className="text-3xl sm:text-4xl font-bold text-emerald-900 dark:text-emerald-100">
                          {formatCurrency((pregenCountSummaryData as any).totalPayoutAmount || 0)}
                        </p>
                      </div>

                      <div className="group space-y-3 p-5 sm:p-6 rounded-xl bg-gradient-to-br from-emerald-50 to-emerald-100/50 dark:from-emerald-950/30 dark:to-emerald-900/20 border border-emerald-200/50 dark:border-emerald-800/50 hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
                        <div className="flex items-center justify-between">
                          <p className="text-xs sm:text-sm font-semibold text-emerald-700 dark:text-emerald-300 uppercase tracking-wide">
                            Payment Completed
                          </p>
                          <div className="p-2 rounded-lg bg-emerald-500/20">
                            <CreditCard className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                          </div>
                        </div>
                        <p className="text-3xl sm:text-4xl font-bold text-emerald-900 dark:text-emerald-100">
                          {formatNumber(pregenCountSummaryData.paymentCompleted || 0)}
                        </p>
                      </div>

                      <div className="group space-y-3 p-5 sm:p-6 rounded-xl bg-gradient-to-br from-amber-50 to-amber-100/50 dark:from-amber-950/30 dark:to-amber-900/20 border border-amber-200/50 dark:border-amber-800/50 hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
                        <div className="flex items-center justify-between">
                          <p className="text-xs sm:text-sm font-semibold text-amber-700 dark:text-amber-300 uppercase tracking-wide">
                            Payment Pending
                          </p>
                          <div className="p-2 rounded-lg bg-amber-500/20">
                            <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                          </div>
                        </div>
                        <p className="text-3xl sm:text-4xl font-bold text-amber-900 dark:text-amber-100">
                          {formatNumber(pregenCountSummaryData.paymentPending || 0)}
                        </p>
                      </div>
                    </>
                  )}

                  {/* Sample-related cards - shown for all (Admin, Pregen Technical, Transvidan Technical) */}
                  <div className="group space-y-3 p-5 sm:p-6 rounded-xl bg-gradient-to-br from-cyan-50 to-cyan-100/50 dark:from-cyan-950/30 dark:to-cyan-900/20 border border-cyan-200/50 dark:border-cyan-800/50 hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
                    <div className="flex items-center justify-between">
                      <p className="text-xs sm:text-sm font-semibold text-cyan-700 dark:text-cyan-300 uppercase tracking-wide">
                        Samples Collected
                      </p>
                      <div className="p-2 rounded-lg bg-cyan-500/20">
                        <FileText className="h-5 w-5 text-cyan-600 dark:text-cyan-400" />
                      </div>
                    </div>
                    <p className="text-3xl sm:text-4xl font-bold text-cyan-900 dark:text-cyan-100">
                      {formatNumber((pregenCountSummaryData as any).samplesCollected || 0)}
                    </p>
                  </div>

                  <div className="group space-y-3 p-5 sm:p-6 rounded-xl bg-gradient-to-br from-indigo-50 to-indigo-100/50 dark:from-indigo-950/30 dark:to-indigo-900/20 border border-indigo-200/50 dark:border-indigo-800/50 hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
                    <div className="flex items-center justify-between">
                      <p className="text-xs sm:text-sm font-semibold text-indigo-700 dark:text-indigo-300 uppercase tracking-wide">
                        Sample Processed
                      </p>
                      <div className="p-2 rounded-lg bg-indigo-500/20">
                        <Clock className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                      </div>
                    </div>
                    <p className="text-3xl sm:text-4xl font-bold text-indigo-900 dark:text-indigo-100">
                      {formatNumber(pregenCountSummaryData.reportGenerated || 0)}
                    </p>
                  </div>

                  <div className="group space-y-3 p-5 sm:p-6 rounded-xl bg-gradient-to-br from-teal-50 to-teal-100/50 dark:from-teal-950/30 dark:to-teal-900/20 border border-teal-200/50 dark:border-teal-800/50 hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
                    <div className="flex items-center justify-between">
                      <p className="text-xs sm:text-sm font-semibold text-teal-700 dark:text-teal-300 uppercase tracking-wide">
                        Report Dispatched
                      </p>
                      <div className="p-2 rounded-lg bg-teal-500/20">
                        <Truck className="h-5 w-5 text-teal-600 dark:text-teal-400" />
                      </div>
                    </div>
                    <p className="text-3xl sm:text-4xl font-bold text-teal-900 dark:text-teal-100">
                      {formatNumber(pregenCountSummaryData.reportGenerated || 0)}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-sm text-muted-foreground">
                    {isPregenCountLoading ? "Loading..." : "No data available"}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

         {/* Transvidan Count Summary - Only for Admin */}
         {showTransvidanData && (
          <div className="space-y-4 sm:space-y-6">
            {/* Transvidhan Summary */}
            <Card className="border-muted/50 hover:shadow-lg transition-all duration-300">
              <CardHeader className="p-4 sm:p-6 border-b bg-gradient-to-r from-indigo-500/10 via-cyan-500/10 to-emerald-500/10 rounded-t-lg">
                <CardTitle className="flex items-center gap-2 text-base sm:text-lg lg:text-xl">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-indigo-500/20 to-cyan-500/20">
                    <Users className="h-4 w-4 sm:h-5 sm:w-5 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  Transvidhan Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 sm:p-6">
                {transvidanCountSummaryData ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                    <div className="group space-y-3 p-5 sm:p-6 rounded-xl bg-gradient-to-br from-indigo-50 to-indigo-100/50 dark:from-indigo-950/30 dark:to-indigo-900/20 border border-indigo-200/50 dark:border-indigo-800/50 hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
                      <div className="flex items-center justify-between">
                        <p className="text-xs sm:text-sm font-semibold text-indigo-700 dark:text-indigo-300 uppercase tracking-wide">
                          Total Records
                        </p>
                        <div className="p-2 rounded-lg bg-indigo-500/20">
                          <Users className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                        </div>
                      </div>
                      <p className="text-3xl sm:text-4xl font-bold text-indigo-900 dark:text-indigo-100">
                        {formatNumber(transvidanCountSummaryData.totalTransvidanRecords || 0)}
                      </p>
                    </div>

                    {/* <div className="group space-y-3 p-5 sm:p-6 rounded-xl bg-gradient-to-br from-cyan-50 to-cyan-100/50 dark:from-cyan-950/30 dark:to-cyan-900/20 border border-cyan-200/50 dark:border-cyan-800/50 hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
                      <div className="flex items-center justify-between">
                        <p className="text-xs sm:text-sm font-semibold text-cyan-700 dark:text-cyan-300 uppercase tracking-wide">
                          Product Received
                        </p>
                        <div className="p-2 rounded-lg bg-cyan-500/20">
                          <FileText className="h-5 w-5 text-cyan-600 dark:text-cyan-400" />
                        </div>
                      </div>
                      <p className="text-3xl sm:text-4xl font-bold text-cyan-900 dark:text-cyan-100">
                        {formatNumber(transvidanCountSummaryData.productReceivedCount || 0)}
                      </p>
                    </div>

                    <div className="group space-y-3 p-5 sm:p-6 rounded-xl bg-gradient-to-br from-amber-50 to-amber-100/50 dark:from-amber-950/30 dark:to-amber-900/20 border border-amber-200/50 dark:border-amber-800/50 hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
                      <div className="flex items-center justify-between">
                        <p className="text-xs sm:text-sm font-semibold text-amber-700 dark:text-amber-300 uppercase tracking-wide">
                          Product Dispatched
                        </p>
                        <div className="p-2 rounded-lg bg-amber-500/20">
                          <Truck className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                        </div>
                      </div>
                      <p className="text-3xl sm:text-4xl font-bold text-amber-900 dark:text-amber-100">
                        {formatNumber(transvidanCountSummaryData.productDispatchedCount || 0)}
                      </p>
                    </div>

                    <div className="group space-y-3 p-5 sm:p-6 rounded-xl bg-gradient-to-br from-emerald-50 to-emerald-100/50 dark:from-emerald-950/30 dark:to-emerald-900/20 border border-emerald-200/50 dark:border-emerald-800/50 hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
                      <div className="flex items-center justify-between">
                        <p className="text-xs sm:text-sm font-semibold text-emerald-700 dark:text-emerald-300 uppercase tracking-wide">
                          Product Completed
                        </p>
                        <div className="p-2 rounded-lg bg-emerald-500/20">
                          <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                        </div>
                      </div>
                      <p className="text-3xl sm:text-4xl font-bold text-emerald-900 dark:text-emerald-100">
                        {formatNumber(transvidanCountSummaryData.productCompletedCount || 0)}
                      </p>
                    </div> */}

                    <div className="group space-y-3 p-5 sm:p-6 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-950/30 dark:to-blue-900/20 border border-blue-200/50 dark:border-blue-800/50 hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
                      <div className="flex items-center justify-between">
                        <p className="text-xs sm:text-sm font-semibold text-blue-700 dark:text-blue-300 uppercase tracking-wide">
                          Patient Enrollment
                        </p>
                        <div className="p-2 rounded-lg bg-blue-500/20">
                          <Users className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                        </div>
                      </div>
                      <p className="text-3xl sm:text-4xl font-bold text-blue-900 dark:text-blue-100">
                        {formatNumber(transvidanCountSummaryData.transvidanPatientEnrollmentCount || 0)}
                      </p>
                    </div>
                    
                    <div className="group space-y-3 p-5 sm:p-6 rounded-xl bg-gradient-to-br from-purple-50 to-purple-100/50 dark:from-purple-950/30 dark:to-purple-900/20 border border-purple-200/50 dark:border-purple-800/50 hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
                      <div className="flex items-center justify-between">
                        <p className="text-xs sm:text-sm font-semibold text-purple-700 dark:text-purple-300 uppercase tracking-wide">
                          Partially Paid
                        </p>
                        <div className="p-2 rounded-lg bg-purple-500/20">
                          <DollarSign className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                        </div>
                      </div>
                      <p className="text-3xl sm:text-4xl font-bold text-purple-900 dark:text-purple-100">
                        {formatNumber(transvidanCountSummaryData.transvidanPartiallyPaidCount || 0)}
                      </p>
                    </div>

                    <div className="group space-y-3 p-5 sm:p-6 rounded-xl bg-gradient-to-br from-orange-50 to-orange-100/50 dark:from-orange-950/30 dark:to-orange-900/20 border border-orange-200/50 dark:border-orange-800/50 hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
                      <div className="flex items-center justify-between">
                        <p className="text-xs sm:text-sm font-semibold text-orange-700 dark:text-orange-300 uppercase tracking-wide">
                          Payment Pending
                        </p>
                        <div className="p-2 rounded-lg bg-orange-500/20">
                          <AlertCircle className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                        </div>
                      </div>
                      <p className="text-3xl sm:text-4xl font-bold text-orange-900 dark:text-orange-100">
                        {formatNumber(transvidanCountSummaryData.transvidanPaymentPendingCount || 0)}
                      </p>
                    </div>

                    <div className="group space-y-3 p-5 sm:p-6 rounded-xl bg-gradient-to-br from-green-50 to-green-100/50 dark:from-green-950/30 dark:to-green-900/20 border border-green-200/50 dark:border-green-800/50 hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
                      <div className="flex items-center justify-between">
                        <p className="text-xs sm:text-sm font-semibold text-green-700 dark:text-green-300 uppercase tracking-wide">
                          Payment Completed
                        </p>
                        <div className="p-2 rounded-lg bg-green-500/20">
                          <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
                        </div>
                      </div>
                      <p className="text-3xl sm:text-4xl font-bold text-green-900 dark:text-green-100">
                        {formatNumber(transvidanCountSummaryData.transvidanPaymentCompletedCount || 0)}
                      </p>
                    </div>

                    <div className="group space-y-3 p-5 sm:p-6 rounded-xl bg-gradient-to-br from-pink-50 to-pink-100/50 dark:from-pink-950/30 dark:to-pink-900/20 border border-pink-200/50 dark:border-pink-800/50 hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
                      <div className="flex items-center justify-between">
                        <p className="text-xs sm:text-sm font-semibold text-pink-700 dark:text-pink-300 uppercase tracking-wide">
                          Sample Processing
                        </p>
                        <div className="p-2 rounded-lg bg-pink-500/20">
                          <Microscope className="h-5 w-5 text-pink-600 dark:text-pink-400" />
                        </div>
                      </div>
                      <p className="text-3xl sm:text-4xl font-bold text-pink-900 dark:text-pink-100">
                        {formatNumber(transvidanCountSummaryData.transvidanSampleProcessingCount || 0)}
                      </p>
                    </div>

                    <div className="group space-y-3 p-5 sm:p-6 rounded-xl bg-gradient-to-br from-teal-50 to-teal-100/50 dark:from-teal-950/30 dark:to-teal-900/20 border border-teal-200/50 dark:border-teal-800/50 hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
                      <div className="flex items-center justify-between">
                        <p className="text-xs sm:text-sm font-semibold text-teal-700 dark:text-teal-300 uppercase tracking-wide">
                          Product Shipment
                        </p>
                        <div className="p-2 rounded-lg bg-teal-500/20">
                          <Truck className="h-5 w-5 text-teal-600 dark:text-teal-400" />
                        </div>
                      </div>
                      <p className="text-3xl sm:text-4xl font-bold text-teal-900 dark:text-teal-100">
                        {formatNumber(transvidanCountSummaryData.transvidanProductShipmentCount || 0)}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <p className="text-sm text-muted-foreground">
                      {isTransvidanCountLoading ? "Loading..." : "No data available"}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Mesen Summary */}
            <Card className="border-muted/50 hover:shadow-lg transition-all duration-300">
              <CardHeader className="p-4 sm:p-6 border-b bg-gradient-to-r from-blue-500/10 via-cyan-500/10 to-indigo-500/10 rounded-t-lg">
                <CardTitle className="flex items-center gap-2 text-base sm:text-lg lg:text-xl">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500/20 to-cyan-500/20">
                    <FlaskConical className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  Mesen Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 sm:p-6">
                {transvidanCountSummaryData ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                    <div className="group space-y-3 p-5 sm:p-6 rounded-xl bg-gradient-to-br from-indigo-50 to-indigo-100/50 dark:from-indigo-950/30 dark:to-indigo-900/20 border border-indigo-200/50 dark:border-indigo-800/50 hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
                      <div className="flex items-center justify-between">
                        <p className="text-xs sm:text-sm font-semibold text-indigo-700 dark:text-indigo-300 uppercase tracking-wide">
                          Total Records
                        </p>
                        <div className="p-2 rounded-lg bg-indigo-500/20">
                          <FileText className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                        </div>
                      </div>
                      <p className="text-3xl sm:text-4xl font-bold text-indigo-900 dark:text-indigo-100">
                        {formatNumber(transvidanCountSummaryData.totalMesenRecords || 0)}
                      </p>
                    </div>
                    
                    <div className="group space-y-3 p-5 sm:p-6 rounded-xl bg-gradient-to-br from-cyan-50 to-cyan-100/50 dark:from-cyan-950/30 dark:to-cyan-900/20 border border-cyan-200/50 dark:border-cyan-800/50 hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
                      <div className="flex items-center justify-between">
                        <p className="text-xs sm:text-sm font-semibold text-cyan-700 dark:text-cyan-300 uppercase tracking-wide">
                          Autologous
                        </p>
                        <div className="p-2 rounded-lg bg-cyan-500/20">
                          <Users className="h-5 w-5 text-cyan-600 dark:text-cyan-400" />
                        </div>
                      </div>
                      <p className="text-3xl sm:text-4xl font-bold text-cyan-900 dark:text-cyan-100">
                        {formatNumber(transvidanCountSummaryData.autologousCount || 0)}
                      </p>
                    </div>

                    <div className="group space-y-3 p-5 sm:p-6 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-950/30 dark:to-blue-900/20 border border-blue-200/50 dark:border-blue-800/50 hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
                      <div className="flex items-center justify-between">
                        <p className="text-xs sm:text-sm font-semibold text-blue-700 dark:text-blue-300 uppercase tracking-wide">
                          Allogenic
                        </p>
                        <div className="p-2 rounded-lg bg-blue-500/20">
                          <Users className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                        </div>
                      </div>
                      <p className="text-3xl sm:text-4xl font-bold text-blue-900 dark:text-blue-100">
                        {formatNumber(transvidanCountSummaryData.allogenicCount || 0)}
                      </p>
                    </div>

                    <div className="group space-y-3 p-5 sm:p-6 rounded-xl bg-gradient-to-br from-amber-50 to-amber-100/50 dark:from-amber-950/30 dark:to-amber-900/20 border border-amber-200/50 dark:border-amber-800/50 hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
                      <div className="flex items-center justify-between">
                        <p className="text-xs sm:text-sm font-semibold text-amber-700 dark:text-amber-300 uppercase tracking-wide">
                          -80 Celsius
                        </p>
                        <div className="p-2 rounded-lg bg-amber-500/20">
                          <Microscope className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                        </div>
                      </div>
                      <p className="text-3xl sm:text-4xl font-bold text-amber-900 dark:text-amber-100">
                        {formatNumber(transvidanCountSummaryData.minus_80_celsiusCount || 0)}
                      </p>
                    </div>

                    <div className="group space-y-3 p-5 sm:p-6 rounded-xl bg-gradient-to-br from-teal-50 to-teal-100/50 dark:from-teal-950/30 dark:to-teal-900/20 border border-teal-200/50 dark:border-teal-800/50 hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
                      <div className="flex items-center justify-between">
                        <p className="text-xs sm:text-sm font-semibold text-teal-700 dark:text-teal-300 uppercase tracking-wide">
                          2-8 Celsius
                        </p>
                        <div className="p-2 rounded-lg bg-teal-500/20">
                          <Microscope className="h-5 w-5 text-teal-600 dark:text-teal-400" />
                        </div>
                      </div>
                      <p className="text-3xl sm:text-4xl font-bold text-teal-900 dark:text-teal-100">
                        {formatNumber(transvidanCountSummaryData.two_8_celsiusCount || 0)}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <p className="text-sm text-muted-foreground">
                      {isTransvidanCountLoading ? "Loading..." : "No data available"}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Procedure Summary */}
            <Card className="border-muted/50 hover:shadow-lg transition-all duration-300">
              <CardHeader className="p-4 sm:p-6 border-b bg-gradient-to-r from-purple-500/10 via-pink-500/10 to-rose-500/10 rounded-t-lg">
                <CardTitle className="flex items-center gap-2 text-base sm:text-lg lg:text-xl">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20">
                    <Microscope className="h-4 w-4 sm:h-5 sm:w-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  Procedure Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 sm:p-6">
                {transvidanCountSummaryData ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                    <div className="group space-y-3 p-5 sm:p-6 rounded-xl bg-gradient-to-br from-indigo-50 to-indigo-100/50 dark:from-indigo-950/30 dark:to-indigo-900/20 border border-indigo-200/50 dark:border-indigo-800/50 hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
                      <div className="flex items-center justify-between">
                        <p className="text-xs sm:text-sm font-semibold text-indigo-700 dark:text-indigo-300 uppercase tracking-wide">
                          Total Records
                        </p>
                        <div className="p-2 rounded-lg bg-indigo-500/20">
                          <FileText className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                        </div>
                      </div>
                      <p className="text-3xl sm:text-4xl font-bold text-indigo-900 dark:text-indigo-100">
                        {formatNumber(transvidanCountSummaryData.totalProcedureRecords || 0)}
                      </p>
                    </div>

                    {/* <div className="group space-y-3 p-5 sm:p-6 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-950/30 dark:to-blue-900/20 border border-blue-200/50 dark:border-blue-800/50 hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
                      <div className="flex items-center justify-between">
                        <p className="text-xs sm:text-sm font-semibold text-blue-700 dark:text-blue-300 uppercase tracking-wide">
                          Patient Enrollment
                        </p>
                        <div className="p-2 rounded-lg bg-blue-500/20">
                          <Users className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                        </div>
                      </div>
                      <p className="text-3xl sm:text-4xl font-bold text-blue-900 dark:text-blue-100">
                        {formatNumber(transvidanCountSummaryData.patientEnrollmentCount || 0)}
                      </p>
                    </div> */}

                    <div className="group space-y-3 p-5 sm:p-6 rounded-xl bg-gradient-to-br from-cyan-50 to-cyan-100/50 dark:from-cyan-950/30 dark:to-cyan-900/20 border border-cyan-200/50 dark:border-cyan-800/50 hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
                      <div className="flex items-center justify-between">
                        <p className="text-xs sm:text-sm font-semibold text-cyan-700 dark:text-cyan-300 uppercase tracking-wide">
                          Patient Enrollment
                        </p>
                        <div className="p-2 rounded-lg bg-cyan-500/20">
                          <CheckCircle2 className="h-5 w-5 text-cyan-600 dark:text-cyan-400" />
                        </div>
                      </div>
                      <p className="text-3xl sm:text-4xl font-bold text-cyan-900 dark:text-cyan-100">
                        {formatNumber(transvidanCountSummaryData.procedurePatientEnrollmentStatusCount || 0)}
                      </p>
                    </div>

                    <div className="group space-y-3 p-5 sm:p-6 rounded-xl bg-gradient-to-br from-purple-50 to-purple-100/50 dark:from-purple-950/30 dark:to-purple-900/20 border border-purple-200/50 dark:border-purple-800/50 hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
                      <div className="flex items-center justify-between">
                        <p className="text-xs sm:text-sm font-semibold text-purple-700 dark:text-purple-300 uppercase tracking-wide">
                          Partially Paid
                        </p>
                        <div className="p-2 rounded-lg bg-purple-500/20">
                          <DollarSign className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                        </div>
                      </div>
                      <p className="text-3xl sm:text-4xl font-bold text-purple-900 dark:text-purple-100">
                        {formatNumber(transvidanCountSummaryData.procedurePartiallyPaidCount || 0)}
                      </p>
                    </div>

                    <div className="group space-y-3 p-5 sm:p-6 rounded-xl bg-gradient-to-br from-orange-50 to-orange-100/50 dark:from-orange-950/30 dark:to-orange-900/20 border border-orange-200/50 dark:border-orange-800/50 hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
                      <div className="flex items-center justify-between">
                        <p className="text-xs sm:text-sm font-semibold text-orange-700 dark:text-orange-300 uppercase tracking-wide">
                          Payment Pending
                        </p>
                        <div className="p-2 rounded-lg bg-orange-500/20">
                          <AlertCircle className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                        </div>
                      </div>
                      <p className="text-3xl sm:text-4xl font-bold text-orange-900 dark:text-orange-100">
                        {formatNumber(transvidanCountSummaryData.procedurePaymentPendingCount || 0)}
                      </p>
                    </div>

                    <div className="group space-y-3 p-5 sm:p-6 rounded-xl bg-gradient-to-br from-green-50 to-green-100/50 dark:from-green-950/30 dark:to-green-900/20 border border-green-200/50 dark:border-green-800/50 hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
                      <div className="flex items-center justify-between">
                        <p className="text-xs sm:text-sm font-semibold text-green-700 dark:text-green-300 uppercase tracking-wide">
                          Payment Completed
                        </p>
                        <div className="p-2 rounded-lg bg-green-500/20">
                          <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
                        </div>
                      </div>
                      <p className="text-3xl sm:text-4xl font-bold text-green-900 dark:text-green-100">
                        {formatNumber(transvidanCountSummaryData.procedurePaymentCompletedCount || 0)}
                      </p>
                    </div>

                    <div className="group space-y-3 p-5 sm:p-6 rounded-xl bg-gradient-to-br from-pink-50 to-pink-100/50 dark:from-pink-950/30 dark:to-pink-900/20 border border-pink-200/50 dark:border-pink-800/50 hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
                      <div className="flex items-center justify-between">
                        <p className="text-xs sm:text-sm font-semibold text-pink-700 dark:text-pink-300 uppercase tracking-wide">
                          Sample Processing
                        </p>
                        <div className="p-2 rounded-lg bg-pink-500/20">
                          <Microscope className="h-5 w-5 text-pink-600 dark:text-pink-400" />
                        </div>
                      </div>
                      <p className="text-3xl sm:text-4xl font-bold text-pink-900 dark:text-pink-100">
                        {formatNumber(transvidanCountSummaryData.procedureSampleProcessingCount || 0)}
                      </p>
                    </div>

                    <div className="group space-y-3 p-5 sm:p-6 rounded-xl bg-gradient-to-br from-teal-50 to-teal-100/50 dark:from-teal-950/30 dark:to-teal-900/20 border border-teal-200/50 dark:border-teal-800/50 hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
                      <div className="flex items-center justify-between">
                        <p className="text-xs sm:text-sm font-semibold text-teal-700 dark:text-teal-300 uppercase tracking-wide">
                          Product Shipment
                        </p>
                        <div className="p-2 rounded-lg bg-teal-500/20">
                          <Truck className="h-5 w-5 text-teal-600 dark:text-teal-400" />
                        </div>
                      </div>
                      <p className="text-3xl sm:text-4xl font-bold text-teal-900 dark:text-teal-100">
                        {formatNumber(transvidanCountSummaryData.procedureProductShipmentCount || 0)}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <p className="text-sm text-muted-foreground">
                      {isTransvidanCountLoading ? "Loading..." : "No data available"}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
