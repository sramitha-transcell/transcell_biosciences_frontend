import { useEffect, useMemo, useState } from "react";
import { Search, Calendar as CalendarIcon, Loader2, X, ChevronDown, ChevronRight, Download } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "@/redux/Reducer/root-reducer";
import type { AppDispatch } from "@/redux/store";
import type { Payout } from "@/services/types";
import { downloadPayoutsCsv, listPayouts } from "@/redux/Action/action";
import { useToast } from "@/hooks/use-toast";
import { DataTablePagination } from "@/components/DataTablePagination";
import { format } from "date-fns";
import type { DateRange } from "react-day-picker";

const getStatusColor = (status: string) => {
  switch (status.toLowerCase()) {
    case "paid":
      return "bg-emerald-500 text-white border-transparent hover:bg-emerald-600";
    case "completed":
      return "bg-success/10 text-success hover:bg-success/20";
    case "pending":
      return "bg-warning/10 text-warning hover:bg-warning/20";
    case "failed":
    case "cancelled":
      return "bg-destructive/10 text-destructive hover:bg-destructive/20";
    default:
      return "bg-muted text-muted-foreground";
  }
};

const formatCurrency = (amount: number) => {
  if (typeof amount !== "number") return "-";
  const value = amount > 0 && amount % 100 === 0 ? amount / 100 : amount;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);
};

const formatDate = (isoString: string) => {
  if (!isoString) return "-";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (isoString: string) => {
  if (!isoString) return "-";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatPaymentStage = (stage?: string) => {
  if (!stage) return "-";
  return stage
    .split("_")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");
};

export default function Payouts() {
  const dispatch = useDispatch<AppDispatch>();
  const { toast } = useToast();
  const payouts = useSelector((state: RootState) => state.payouts.list) as Payout[];
  const loading = useSelector((state: RootState) => state.payouts.loading);
  const error = useSelector((state: RootState) => state.payouts.error);
  const pagination = useSelector((state: RootState) => state.payouts.pagination);

  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("SCELLCARE");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [openPayoutGroups, setOpenPayoutGroups] = useState<Record<string, boolean>>({});
  const [downloading, setDownloading] = useState(false);

  const isGroupedCategory = (category?: string) => {
    const cat = String(category ?? "").toLowerCase();
    return cat === "scellcare" || cat === "transvidhan";
  };
  const getPaymentMode = (payout: { category?: string; payment_type?: string }) => {
    const category = String(payout.category ?? "").toUpperCase();
    const mode = payout.payment_type;
    if (category === "TRANSVIDHAN") {
      return mode || "-";
    }
    if (category === "SCELLCARE" || category === "PREGEN") {
      return mode || "ONLINE";
    }
    return mode || "-";
  };

  const getPaymentStage = (payout: { payment_stage?: string }) => {
    return formatPaymentStage(payout.payment_stage);
  };

  const getChildren = (payout: Payout) => {
    const p: any = payout as any;
    const candidates = [p.children, p.records, p.payouts, p.items, p.details, p.transactions, p.list, p.resp, p.data];
    for (const c of candidates) {
      if (Array.isArray(c) && c.length > 0) return c as Payout[];
    }
    return [] as Payout[];
  };

  const getGroupKey = (payout: Payout) => {
    const p: any = payout;
    return String(p.id ?? p.payment_transaction_id ?? p.client_unique_id ?? Math.random());
  };

  const getGroupSummary = (payout: Payout) => {
    const p: any = payout;
    const children = getChildren(payout);
    const first: any = children[0] ?? {};
    const amount =
      typeof p.total_amount === "number"
        ? p.total_amount
        : typeof payout.amount === "number"
        ? payout.amount
        : children.reduce((acc, c: any) => acc + (typeof c?.amount === "number" ? c.amount : 0), 0);

    return {
      children,
      payment_transaction_id: payout.payment_transaction_id ?? first?.payment_transaction_id ?? (payout.id ? `#${payout.id}` : "-"),
      client_unique_id: payout.client_unique_id ?? first?.client_unique_id ?? "-",
      createdAt: p._latestCreatedAt ?? payout.createdAt ?? first?.createdAt ?? "",
      amount,
      payment_status: payout.payment_status ?? first?.payment_status ?? "PAID",
      created_by_name: payout.created_by_name ?? first?.created_by_name ?? "-",
      created_by_role: (payout as any).created_by_role ?? first?.created_by_role ?? "-",
      category: payout.category ?? "SCELLCARE",
      payment_type: payout.payment_type ?? first?.payment_type ?? "ONLINE",
      payment_stage: (payout as any).payment_stage ?? first?.payment_stage ?? (payout.category === "TRANSVIDHAN" ? (payout as any).payment_package : "-"),
    };
  };

  const getViewPayoutId = (payout: Payout) => {
    const isGroup = isGroupedCategory(payout.category);
    if (!isGroup) return payout.id;
    const children = getChildren(payout);
    return (children[0]?.id ?? payout.id) as any;
  };

  // Initialize date range from URL params
  useEffect(() => {
    const fromDate = searchParams.get("from_date");
    const toDate = searchParams.get("to_date");
    if (fromDate && toDate) {
      try {
        setDateRange({
          from: new Date(fromDate),
          to: new Date(toDate),
        });
      } catch (error) {
        console.error("Invalid date format in URL params:", error);
      }
    }
  }, [searchParams]);

  // Get user role to hide breadcrumb for accounts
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
  
  const isAccounts = userRole === "ACCOUNTS" || userRole === "Accounts";
  const isScellcareRole = userRole === "SCELLCARE" || userRole === "Scellcare" || userRole === "SCELLCARE_LEAD";

  useEffect(() => {
    // If URL already has date filters but dateRange state hasn't been initialised yet,
    // wait for the dateRange initialisation effect to run to avoid an unfiltered call.
    const urlFrom = searchParams.get("from_date");
    const urlTo = searchParams.get("to_date");
    if (urlFrom && urlTo && !dateRange?.from && !dateRange?.to) {
      return;
    }

    // Wait until a partial date selection has both start and end dates
    if (dateRange?.from && !dateRange?.to) {
      return;
    }

    dispatch(
      listPayouts({
        page_no: currentPage,
        per_page: perPage,
        ...(categoryFilter !== "all" && { category: categoryFilter }),
        ...(statusFilter !== "all" && { payment_status: statusFilter }),
        ...(searchQuery && { search: searchQuery }),
        ...(dateRange?.from && dateRange?.to && {
          from_date: format(dateRange.from, "yyyy-MM-dd"),
          to_date: format(dateRange.to, "yyyy-MM-dd"),
        }),
      })
    ).catch(() => {
      /* handled via error toast */
    });
  }, [dispatch, currentPage, perPage, categoryFilter, statusFilter, searchQuery, dateRange, searchParams]);

  // Auto-fetch when date range is complete
  useEffect(() => {
    if (dateRange?.from && dateRange?.to) {
      // Close the popover when both dates are selected
      setIsDatePickerOpen(false);
      // Reset to page 1 when date range changes
      setCurrentPage(1);

      // Keep URL query params in sync with selected date range
      const fromStr = format(dateRange.from, "yyyy-MM-dd");
      const toStr = format(dateRange.to, "yyyy-MM-dd");
      const currentFrom = searchParams.get("from_date");
      const currentTo = searchParams.get("to_date");

      // Only update if values actually changed (avoids unnecessary URL updates)
      if (currentFrom !== fromStr || currentTo !== toStr) {
        setSearchParams((prev) => {
          const next = new URLSearchParams(prev);
          next.set("from_date", fromStr);
          next.set("to_date", toStr);
          return next;
        });
      }
    }
  }, [dateRange, searchParams, setSearchParams]);

  useEffect(() => {
    if (error) {
      toast({ title: "Failed to load payouts", description: error, variant: "destructive" });
    }
  }, [error, toast]);

  // Reset to page 1 when filters change (excluding dateRange as it's handled separately)
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, categoryFilter, statusFilter]);

  const availableCategories = useMemo(() => {
    const unique = new Set<string>();
    payouts.forEach((payout) => {
      if (payout.category) unique.add(payout.category);
    });
    return Array.from(unique).sort();
  }, [payouts]);

  const availableStatuses = useMemo(() => {
    const unique = new Set<string>();
    payouts.forEach((payout) => {
      if (payout.payment_status) unique.add(payout.payment_status);
    });
    return Array.from(unique).sort();
  }, [payouts]);

  return (
    <div className="p-3 sm:p-4 lg:p-8 space-y-4 sm:space-y-6 animate-fade-in">
      {/* Breadcrumb - Hide for accounts role */}
      {!isAccounts && (
        <div className="text-xs sm:text-sm text-muted-foreground">
          <Link to="/settings" className="hover:text-foreground">Settings</Link> &gt;{" "}
          <span className="text-foreground font-medium">Payouts</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-foreground">Payouts</h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">
            Manage payment transactions
          </p>
        </div>

        {/* Date Range Selection + Download */}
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
                    setCurrentPage(1);
                    // Also clear date params from the URL when user clears the filter
                    setSearchParams((prev) => {
                      const next = new URLSearchParams(prev);
                      next.delete("from_date");
                      next.delete("to_date");
                      return next;
                    });
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
            <Button
              type="button"
              variant="outline"
              className="w-full sm:w-auto h-9 sm:h-10 text-xs sm:text-sm"
              disabled={downloading}
              onClick={async () => {
                try {
                  setDownloading(true);
                  const params: { category?: string; from_date?: string; to_date?: string } = {};
                  if (categoryFilter !== "all") {
                    params.category = categoryFilter;
                  }
                  if (dateRange?.from && dateRange?.to) {
                    params.from_date = format(dateRange.from, "yyyy-MM-dd");
                    params.to_date = format(dateRange.to, "yyyy-MM-dd");
                  }

                  const res: any = await (dispatch(
                    downloadPayoutsCsv(params) as any
                  ) as Promise<any>);

                  const url = res?.data?.url;
                  if (!url) {
                    toast({
                      title: "Download failed",
                      description: res?.meta?.message || "CSV URL not found in response.",
                      variant: "destructive",
                    });
                    return;
                  }

                  const a = document.createElement("a");
                  a.href = url;
                  a.download = "";
                  document.body.appendChild(a);
                  a.click();
                  document.body.removeChild(a);
                } catch (err: any) {
                  toast({
                    title: "Download failed",
                    description: err?.message || "Unable to download CSV.",
                    variant: "destructive",
                  });
                } finally {
                  setDownloading(false);
                }
              }}
            >
              {downloading ? (
                <Loader2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
              )}
              Download CSV
            </Button>
          </div>
        </Card>
      </div>

      {/* Category Tabs */}
      <Tabs value={categoryFilter} onValueChange={setCategoryFilter} className="w-full">
        <TabsList className={`grid w-full lg:w-[750px] ${isScellcareRole ? "grid-cols-1 lg:w-[150px]" : "grid-cols-5"}`}>
          <TabsTrigger value="SCELLCARE" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Scellcare</TabsTrigger>
          {!isScellcareRole && (
            <>
              <TabsTrigger value="PREGEN" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Pregen</TabsTrigger>
              <TabsTrigger value="TRANSVIDHAN" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Cryo</TabsTrigger>
              <TabsTrigger value="CELL" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Mesen</TabsTrigger>
              <TabsTrigger value="PROCEDURE" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Procedure</TabsTrigger>
            </>
          )}
        </TabsList>
      </Tabs>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by transaction ID/Client ID"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-9 h-9 sm:h-10 text-sm"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
              aria-label="Clear search"
            >
              <X className="h-4 w-4 text-destructive" />
            </button>
          )}
        </div>
        {/* <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-[180px] h-9 sm:h-10 text-sm">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            {availableStatuses.map((status) => (
              <SelectItem key={status} value={status}>
                {status}
              </SelectItem>
            ))}
          </SelectContent>
        </Select> */}
      </div>

      {loading ? (
        <Card>
          <CardContent className="py-12 sm:py-20 flex items-center justify-center">
            <div className="flex items-center gap-2 sm:gap-3 text-muted-foreground">
              <Loader2 className="h-5 w-5 sm:h-6 sm:w-6 animate-spin" />
              <span className="text-sm sm:text-base">Loading payouts...</span>
            </div>
          </CardContent>
        </Card>
      ) : error || payouts.length === 0 ? (
        <Card>
          <CardContent className="py-10 sm:py-16 text-center space-y-2">
            <h3 className="text-base sm:text-lg font-semibold">No payouts found</h3>
            <p className="text-muted-foreground text-xs sm:text-sm">
              Try adjusting your search or filters.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Desktop Table View */}
          <Card className="hidden lg:block overflow-hidden">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-primary/10 border-b">
                    <tr>
                      <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs sm:text-sm font-semibold text-foreground">Transaction ID</th>
                      <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs sm:text-sm font-semibold text-foreground">Client ID</th>
                      <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs sm:text-sm font-semibold text-foreground">Date</th>
                      <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs sm:text-sm font-semibold text-foreground">Amount</th>
                      <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs sm:text-sm font-semibold text-foreground">Payment Mode</th>
                      <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs sm:text-sm font-semibold text-foreground">
                        {categoryFilter === "TRANSVIDHAN" ? "Package" : "Payment Stage"}
                      </th>
                      <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs sm:text-sm font-semibold text-foreground">Category</th>
                      <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs sm:text-sm font-semibold text-foreground">Status</th>
                      <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs sm:text-sm font-semibold text-foreground">Created By</th>
                      <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs sm:text-sm font-semibold text-foreground">Created Role</th>
                      <th className="px-4 lg:px-6 py-3 lg:py-4 text-right text-xs sm:text-sm font-semibold text-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                      {payouts.map((payout) => {
                        const groupKey = getGroupKey(payout);
                        const isGroup = isGroupedCategory(payout.category);
                        const summary = isGroup ? getGroupSummary(payout) : null;
                        // Only show collapsible group when there are more than 1 record
                        const hasChildren = isGroup && (summary?.children?.length ?? 0) > 1;
                        const isOpen = !!openPayoutGroups[groupKey];

                      if (isGroup && summary) {
                        return (
                          <>
                            <tr key={`scellcare-${groupKey}`} className="hover:bg-muted/30 transition-colors">
                              <td className="px-4 lg:px-6 py-3 lg:py-4 text-xs sm:text-sm font-medium text-foreground">
                                  {hasChildren ? (
                                    <button
                                      type="button"
                                      onClick={() => setOpenPayoutGroups((prev) => ({ ...prev, [groupKey]: !prev[groupKey] }))}
                                      className="inline-flex items-center gap-2 hover:underline"
                                    >
                                      {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                                      <span className="truncate">{summary.payment_transaction_id}</span>
                                      <Badge variant="outline" className="text-[10px]">{summary.children.length} records</Badge>
                                    </button>
                                  ) : (
                                    <span className="truncate">{summary.payment_transaction_id}</span>
                                  )}
                              </td>
                              <td className="px-4 lg:px-6 py-3 lg:py-4 text-xs sm:text-sm text-muted-foreground">
                                {summary.client_unique_id}
                              </td>
                              <td className="px-4 lg:px-6 py-3 lg:py-4 text-xs sm:text-sm text-muted-foreground">
                                <div className="flex items-center gap-2">
                                  <CalendarIcon className="h-3.5 w-3.5 lg:h-4 lg:w-4 shrink-0" />
                                  <div className="flex flex-col">
                                    <span>{formatDate(summary.createdAt)}</span>
                                    <span className="text-[10px] sm:text-xs text-muted-foreground">{formatTime(summary.createdAt)}</span>
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 lg:px-6 py-3 lg:py-4 text-xs sm:text-sm font-semibold text-foreground">
                                {formatCurrency(summary.amount)}
                              </td>
                              <td className="px-4 lg:px-6 py-3 lg:py-4 text-xs sm:text-sm text-muted-foreground">
                                {getPaymentMode(summary)}
                              </td>
                              <td className="px-4 lg:px-6 py-3 lg:py-4 text-xs sm:text-sm text-muted-foreground">
                                {summary.payment_stage}
                              </td>
                              <td className="px-4 lg:px-6 py-3 lg:py-4 text-xs sm:text-sm">
                                <Badge variant="outline" className="text-xs">{summary.category}</Badge>
                              </td>
                              <td className="px-4 lg:px-6 py-3 lg:py-4 text-xs sm:text-sm">
                                <Badge className={`text-xs ${getStatusColor(String(summary.payment_status))}`}>
                                  {summary.payment_status}
                                </Badge>
                              </td>
                              <td className="px-4 lg:px-6 py-3 lg:py-4 text-xs sm:text-sm text-muted-foreground">
                                {summary.created_by_name ?? "-"}
                              </td>
                              <td className="px-4 lg:px-6 py-3 lg:py-4 text-xs sm:text-sm text-muted-foreground">
                                {(summary as any).created_by_role ?? "-"}
                              </td>
                              <td className="px-4 lg:px-6 py-3 lg:py-4 text-right text-xs sm:text-sm">
                                <Link to={`/settings/payouts/view/${getViewPayoutId(payout)}`}>
                                  <Button variant="outline" size="sm">
                                    View
                                  </Button>
                                </Link>
                              </td>
                            </tr>
                            {isOpen && hasChildren && (
                              <tr key={`${payout.category}-${groupKey}-children`} className="bg-muted/10">
                                <td colSpan={11} className="px-4 lg:px-6 py-3 lg:py-4">
                                  <div className="rounded-lg border bg-background p-2 lg:p-3 shadow-sm">
                                    <div className="overflow-x-auto">
                                      <table className="w-full min-w-[900px]">
                                        <thead className="bg-muted/40 border-b">
                                        <tr>
                                          <th className="px-4 py-2 text-left text-xs font-semibold text-foreground">Transaction ID</th>
                                          <th className="px-4 py-2 text-left text-xs font-semibold text-foreground">Date</th>
                                          <th className="px-4 py-2 text-left text-xs font-semibold text-foreground">Amount</th>
                                          <th className="px-4 py-2 text-left text-xs font-semibold text-foreground">Payment Mode</th>
                                          <th className="px-4 py-2 text-left text-xs font-semibold text-foreground">Payment Stage</th>
                                          <th className="px-4 py-2 text-left text-xs font-semibold text-foreground">Status</th>
                                          <th className="px-4 py-2 text-left text-xs font-semibold text-foreground">Created By</th>
                                          <th className="px-4 py-2 text-right text-xs font-semibold text-foreground">Actions</th>
                                        </tr>
                                      </thead>
                                      <tbody className="divide-y">
                                        {summary.children.map((child: any, idx: number) => (
                                          <tr key={child?.id ?? `${groupKey}-${idx}`} className="hover:bg-muted/20">
                                            <td className="px-4 py-2 text-xs font-medium text-foreground">
                                              {child?.payment_transaction_id || (child?.id ? `#${child.id}` : "-")}
                                            </td>
                                            <td className="px-4 py-2 text-xs text-muted-foreground">
                                              <div className="flex items-center gap-2">
                                                <CalendarIcon className="h-3.5 w-3.5 shrink-0" />
                                                <div className="flex flex-col">
                                                  <span>{formatDate(child?.createdAt)}</span>
                                                  <span className="text-[10px] text-muted-foreground">{formatTime(child?.createdAt)}</span>
                                                </div>
                                              </div>
                                            </td>
                                            <td className="px-4 py-2 text-xs font-semibold text-foreground">{formatCurrency(child?.amount)}</td>
                                            <td className="px-4 py-2 text-xs text-muted-foreground">
                                              {getPaymentMode(child)}
                                            </td>
                                            <td className="px-4 py-2 text-xs text-muted-foreground">
                                              {getPaymentStage(child)}
                                            </td>
                                            <td className="px-4 py-2 text-xs">
                                              <Badge className={`text-xs ${getStatusColor(String(child?.payment_status || ""))}`}>
                                                {child?.payment_status || "-"}
                                              </Badge>
                                            </td>
                                            <td className="px-4 py-2 text-xs text-muted-foreground">
                                              {child?.created_by_name ?? "-"}
                                              {child?.created_by_role ? ` (${child?.created_by_role})` : ""}
                                            </td>
                                            <td className="px-4 py-2 text-right">
                                              <Link to={`/settings/payouts/view/${child?.id ?? getViewPayoutId(payout)}`}>
                                                <Button variant="outline" size="sm" className="h-7 text-xs">
                                                  View
                                                </Button>
                                              </Link>
                                            </td>
                                          </tr>
                                        ))}
                                      </tbody>
                                      </table>
                                    </div>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </>
                        );
                      }

                      return (
                        <tr key={payout.id} className="hover:bg-muted/30 transition-colors">
                          <td className="px-4 lg:px-6 py-3 lg:py-4 text-xs sm:text-sm font-medium text-foreground">
                            {payout.payment_transaction_id || `#${payout.id}`}
                          </td>
                          <td className="px-4 lg:px-6 py-3 lg:py-4 text-xs sm:text-sm text-muted-foreground">
                            {payout.client_unique_id || "-"}
                          </td>
                          <td className="px-4 lg:px-6 py-3 lg:py-4 text-xs sm:text-sm text-muted-foreground">
                            <div className="flex items-center gap-2">
                              <CalendarIcon className="h-3.5 w-3.5 lg:h-4 lg:w-4 shrink-0" />
                              <div className="flex flex-col">
                                <span>{formatDate(payout.createdAt || "")}</span>
                                <span className="text-[10px] sm:text-xs text-muted-foreground">{formatTime(payout.createdAt || "")}</span>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 lg:px-6 py-3 lg:py-4 text-xs sm:text-sm font-semibold text-foreground">{formatCurrency(payout.amount as any)}</td>
                          <td className="px-4 lg:px-6 py-3 lg:py-4 text-xs sm:text-sm text-muted-foreground">
                            {getPaymentMode(payout)}
                          </td>
                          <td className="px-4 lg:px-6 py-3 lg:py-4 text-xs sm:text-sm text-muted-foreground">
                            {categoryFilter === "TRANSVIDHAN" ? ((payout as any).payment_package || "-") : getPaymentStage(payout)}
                          </td>
                          <td className="px-4 lg:px-6 py-3 lg:py-4 text-xs sm:text-sm">
                            <Badge variant="outline" className="text-xs">{payout.category || "-"}</Badge>
                          </td>
                          <td className="px-4 lg:px-6 py-3 lg:py-4 text-xs sm:text-sm">
                            <Badge className={`text-xs ${getStatusColor(String(payout.payment_status || ""))}`}>
                              {payout.payment_status || "-"}
                            </Badge>
                          </td>
                          <td className="px-4 lg:px-6 py-3 lg:py-4 text-xs sm:text-sm text-muted-foreground">{payout.created_by_name ?? "-"}</td>
                          <td className="px-4 lg:px-6 py-3 lg:py-4 text-xs sm:text-sm text-muted-foreground">{(payout as any).created_by_role ?? "-"}</td>
                          <td className="px-4 lg:px-6 py-3 lg:py-4 text-right text-xs sm:text-sm">
                            <Link to={`/settings/payouts/view/${getViewPayoutId(payout)}`}>
                              <Button variant="outline" size="sm">
                                View
                              </Button>
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {pagination && (
                <DataTablePagination
                  pagination={{
                    page_no: pagination.page,
                    per_page: pagination.limit,
                    total_rows: pagination.total,
                    total_pages: pagination.totalPages,
                  }}
                  onPageChange={(page) => setCurrentPage(page)}
                  onPerPageChange={(newPerPage) => {
                    setPerPage(newPerPage);
                    setCurrentPage(1);
                  }}
                />
              )}
            </CardContent>
          </Card>

          {/* Mobile Card View */}
          <div className="lg:hidden space-y-3">
            {payouts.map((payout) => {
              const groupKey = getGroupKey(payout);
              const isGroup = isGroupedCategory(payout.category);
              const summary = isGroup ? getGroupSummary(payout) : null;
              // Only show collapsible group when there are more than 1 record
              const hasChildren = isGroup && (summary?.children?.length ?? 0) > 1;
              const isOpen = !!openPayoutGroups[groupKey];

              if (isGroup && summary) {
                return (
                  <Card key={`${payout.category}-${groupKey}`}>
                    <CardContent className="p-3 sm:p-4">
                      <div className="space-y-2 sm:space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            {hasChildren ? (
                              <button
                                type="button"
                                onClick={() => setOpenPayoutGroups((prev) => ({ ...prev, [groupKey]: !prev[groupKey] }))}
                                className="w-full text-left"
                              >
                                <div className="flex items-center gap-2">
                                  {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                                  <h3 className="font-semibold text-sm sm:text-base text-foreground truncate">
                                    {summary.payment_transaction_id}
                                  </h3>
                                  <Badge variant="outline" className="text-[10px] sm:text-xs shrink-0">
                                    {summary.children.length} records
                                  </Badge>
                                </div>
                              </button>
                            ) : (
                              <h3 className="font-semibold text-sm sm:text-base text-foreground truncate">
                                {summary.payment_transaction_id}
                              </h3>
                            )}
                            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1 flex items-center gap-1">
                              <CalendarIcon className="h-3 w-3 shrink-0" />
                              {formatDate(summary.createdAt)} • {formatTime(summary.createdAt)}
                            </p>
                          </div>
                          <Badge className={`text-[10px] sm:text-xs shrink-0 ${getStatusColor(String(summary.payment_status))}`}>
                            {summary.payment_status || "-"}
                          </Badge>
                        </div>

                        <div className="text-xs sm:text-sm space-y-1.5 sm:space-y-2 pt-2 border-t">
                          <div className="flex justify-between items-center">
                            <span className="text-muted-foreground">Amount:</span>
                            <span className="font-semibold text-foreground">{formatCurrency(summary.amount)}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-muted-foreground">Category:</span>
                            <Badge variant="outline" className="text-[10px] sm:text-xs">{summary.category}</Badge>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-muted-foreground">Payment Mode:</span>
                            <span className="font-medium">{getPaymentMode(summary)}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-muted-foreground">
                              {categoryFilter === "TRANSVIDHAN" ? "Package:" : "Payment Stage:"}
                            </span>
                            <span className="font-medium">{summary.payment_stage}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-muted-foreground">Created By:</span>
                            <span className="font-medium">{summary.created_by_name ?? "-"}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-muted-foreground">Created Role:</span>
                            <span className="font-medium">{(summary as any).created_by_role ?? "-"}</span>
                          </div>
                          <div className="flex justify-end pt-1">
                            <Link to={`/settings/payouts/view/${getViewPayoutId(payout)}`}>
                              <Button variant="outline" size="sm" className="text-xs">
                                View
                              </Button>
                            </Link>
                          </div>
                        </div>

                        {isOpen && hasChildren && (
                          <div className="pt-2 border-t space-y-2">
                            {summary.children.map((child: any, idx: number) => (
                              <div key={child?.id ?? `${groupKey}-${idx}`} className="rounded-md border p-2 bg-muted/10">
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0 flex-1">
                                    <p className="text-xs font-semibold text-foreground truncate">
                                      {child?.payment_transaction_id || (child?.id ? `#${child.id}` : "-")}
                                    </p>
                                    <p className="text-[10px] text-muted-foreground mt-0.5 flex items-center gap-1">
                                      <CalendarIcon className="h-3 w-3 shrink-0" />
                                      {formatDate(child?.createdAt)} • {formatTime(child?.createdAt)}
                                    </p>
                                  </div>
                                  <Badge className={`text-[10px] shrink-0 ${getStatusColor(String(child?.payment_status || ""))}`}>
                                    {child?.payment_status || "-"}
                                  </Badge>
                                </div>
                                <div className="mt-2 text-[11px] space-y-1">
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Amount:</span>
                                    <span className="font-semibold">{formatCurrency(child?.amount)}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Client ID:</span>
                                    <span className="font-medium">{child?.client_unique_id || "-"}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Payment Mode:</span>
                                    <span className="font-medium">{getPaymentMode(child)}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Payment Stage:</span>
                                    <span className="font-medium">{getPaymentStage(child)}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Created By:</span>
                                    <span className="font-medium">{child?.created_by_name ?? "-"}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Created Role:</span>
                                    <span className="font-medium">{child?.created_by_role ?? "-"}</span>
                                  </div>
                                  <div className="flex justify-end pt-1">
                                    <Link to={`/settings/payouts/view/${child?.id ?? getViewPayoutId(payout)}`}>
                                      <Button variant="outline" size="sm" className="text-xs h-7">
                                        View
                                      </Button>
                                    </Link>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              }

              return (
                <Card key={payout.id}>
                  <CardContent className="p-3 sm:p-4">
                    <div className="space-y-2 sm:space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <h3 className="font-semibold text-sm sm:text-base text-foreground truncate">
                            {payout.payment_transaction_id || `#${payout.id}`}
                          </h3>
                          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1 flex items-center gap-1">
                            <CalendarIcon className="h-3 w-3 shrink-0" />
                            {formatDate(payout.createdAt || "")} • {formatTime(payout.createdAt || "")}
                          </p>
                        </div>
                        <Badge className={`text-[10px] sm:text-xs shrink-0 ${getStatusColor(String(payout.payment_status || ""))}`}>
                          {payout.payment_status || "-"}
                        </Badge>
                      </div>
                      <div className="text-xs sm:text-sm space-y-1.5 sm:space-y-2 pt-2 border-t">
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground">Amount:</span>
                          <span className="font-semibold text-foreground">{formatCurrency(payout.amount as any)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground">Category:</span>
                          <Badge variant="outline" className="text-[10px] sm:text-xs">{payout.category || "-"}</Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground">Payment Mode:</span>
                          <span className="font-medium">{getPaymentMode(payout)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground">Payment Stage:</span>
                          <span className="font-medium">{getPaymentStage(payout)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground">Created By:</span>
                          <span className="font-medium">{payout.created_by_name ?? "-"}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground">Created Role:</span>
                          <span className="font-medium">{(payout as any).created_by_role ?? "-"}</span>
                        </div>
                        <div className="flex justify-end pt-1">
                          <Link to={`/settings/payouts/view/${getViewPayoutId(payout)}`}>
                            <Button variant="outline" size="sm" className="text-xs">
                              View
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
          {pagination && (
            <Card className="lg:hidden">
              <CardContent className="p-0">
                <DataTablePagination
                  pagination={{
                    page_no: pagination.page,
                    per_page: pagination.limit,
                    total_rows: pagination.total,
                    total_pages: pagination.totalPages,
                  }}
                  onPageChange={(page) => setCurrentPage(page)}
                  onPerPageChange={(newPerPage) => {
                    setPerPage(newPerPage);
                    setCurrentPage(1);
                  }}
                />
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
