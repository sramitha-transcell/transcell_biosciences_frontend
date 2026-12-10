import { useState, useEffect, useMemo, useRef } from "react";
import { Search, Plus, Upload, Eye, Edit, X, Download, Loader2, Calendar as CalendarIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useDispatch, useSelector } from "react-redux";
import { listScellcareLeads, downloadScellcareLeadsCsv } from "@/redux/Action/action";
import type { RootState } from "@/redux/Reducer/root-reducer";
import type { AppDispatch } from "@/redux/store";
import type { ScellcareLead } from "@/services/types";
import { toast } from "sonner";
import { DataTablePagination } from "@/components/DataTablePagination";
import { format } from "date-fns";
import type { DateRange } from "react-day-picker";

// Helper function to format lead type
const formatLeadType = (leadType?: string) => {
  if (!leadType) return "N/A";
  const types: Record<string, string> = {
    "in-person": "In person counseling",
    "social-media": "Social media",
    "referral": "Referral",
    "other": "Other"
  };
  return types[leadType] || leadType;
};

const formatCurrency = (amount?: number | string | null) => {
  if (amount === undefined || amount === null || amount === "") return "N/A";
  const num = Number(amount);
  if (Number.isNaN(num)) return String(amount);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(num);
};

const getPaymentStatusBadgeClasses = (status?: string) => {
  const value = (status || "").toUpperCase();
  switch (value) {
    case "PAID":
      return "bg-green-100 text-green-800 border border-green-200";
    case "NOT-PAID":
    case "UNPAID":
      return "bg-red-100 text-red-800 border border-red-200";
    case "PARTIAL":
    case "PARTIALLY-PAID":
    case "PENDING":
      return "bg-amber-100 text-amber-800 border border-amber-200";
    default:
      return "bg-muted text-muted-foreground border border-muted/60";
  }
};

const getStatusBadgeClasses = (status?: string) => {
  const value = (status || "new").toLowerCase();
  switch (value) {
    case "telecalling & sales":
      return "bg-amber-100 text-amber-800 border border-amber-200";
    case "sales engagement":
      return "bg-amber-100 text-amber-800 border border-amber-200";
    case "package approval":
      return "bg-blue-100 text-blue-800 border border-blue-200";
    case "payment":
      return "bg-indigo-100 text-indigo-800 border border-indigo-200";
    case "documents":
      return "bg-purple-100 text-purple-800 border border-purple-200";
    case "paramedic assignment":
      return "bg-pink-100 text-pink-800 border border-pink-200";
    case "sample collection":
      return "bg-emerald-100 text-emerald-800 border border-emerald-200";
    case "signed client agreement":
      return "bg-teal-100 text-teal-800 border border-teal-200";
    case "technical processing":
      return "bg-sky-100 text-sky-800 border border-sky-200";
    case "generated pdf":
      return "bg-green-200 text-green-900 border border-green-300";
    case "rejected":
      return "bg-red-100 text-red-800 border border-red-200";
    case "documents pending":
      return "bg-rose-100 text-rose-800 border border-rose-200";
    default:
      return "bg-muted text-muted-foreground border border-muted/60";
  }
};

const SCELLCARE_FILTERS_STORAGE_KEY = "scellcare_list_filters";

const readStoredFilters = (): {
  searchQuery: string;
  selectedStage: string;
  selectedStatus: string;
  currentPage: number;
  perPage: number;
  dateRange?: DateRange;
} => {
  try {
    const raw = sessionStorage.getItem(SCELLCARE_FILTERS_STORAGE_KEY);
    if (!raw) {
      return {
        searchQuery: "",
        selectedStage: "all",
        selectedStatus: "all",
        currentPage: 1,
        perPage: 10,
      };
    }
    const parsed = JSON.parse(raw);
    const restoredDateRange =
      parsed.dateRange?.from || parsed.dateRange?.to
        ? {
            from: parsed.dateRange.from ? new Date(parsed.dateRange.from) : undefined,
            to: parsed.dateRange.to ? new Date(parsed.dateRange.to) : undefined,
          }
        : undefined;
    return {
      searchQuery: typeof parsed.searchQuery === "string" ? parsed.searchQuery : "",
      selectedStage: typeof parsed.selectedStage === "string" ? parsed.selectedStage : "all",
      selectedStatus: typeof parsed.selectedStatus === "string" ? parsed.selectedStatus : "all",
      currentPage: typeof parsed.currentPage === "number" && parsed.currentPage > 0 ? parsed.currentPage : 1,
      perPage: typeof parsed.perPage === "number" && parsed.perPage > 0 ? parsed.perPage : 10,
      dateRange: restoredDateRange,
    };
  } catch {
    return {
      searchQuery: "",
      selectedStage: "all",
      selectedStatus: "all",
      currentPage: 1,
      perPage: 10,
    };
  }
};

export default function ScellCare() {
  const initialFilters = useMemo(() => readStoredFilters(), []);
  const [searchQuery, setSearchQuery] = useState(initialFilters.searchQuery);
  const [selectedStage, setSelectedStage] = useState<string>(initialFilters.selectedStage);
  const [selectedStatus, setSelectedStatus] = useState<string>(initialFilters.selectedStatus);
  const [currentPage, setCurrentPage] = useState(initialFilters.currentPage);
  const [perPage, setPerPage] = useState(initialFilters.perPage);
  const [dateRange, setDateRange] = useState<DateRange | undefined>(initialFilters.dateRange);
  const isFirstFilterRender = useRef(true);
  const [isFetching, setIsFetching] = useState(true);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const dispatch = useDispatch<AppDispatch>();
  const leads = useSelector((state: RootState) => state.scellcare.list) as ScellcareLead[];
  const isLoading = useSelector((state: RootState) => state.scellcare.loading);
  const error = useSelector((state: RootState) => state.scellcare.error);
  const pagination = useSelector((state: RootState) => state.scellcare.pagination);

  // Stage options for filter
  const stageOptions = [
    { value: "all", label: "All Stages" },
    { value: "Telecalling & Sales", label: "Telecalling & Sales" },
    { value: "Sales Engagement", label: "Sales Engagement" },
    { value: "Package Approval", label: "Package Approval" },
    { value: "Payment", label: "Payment" },
    { value: "Paramedic Assignment", label: "Paramedic Assignment" },
    { value: "Sample Collection", label: "Sample Collection" },
    { value: "Documents", label: "Documents" },
    { value: "Technical Processing", label: "Technical Processing" },
    { value: "Generated PDF", label: "Generated PDF" },
    { value: "Documents Pending", label: "Documents Pending" }
  ];

  // Status/Call Outcome options for filter
  const statusOptions = [
    { value: "all", label: "All Status" },
    { value: "new", label: "New" },
    { value: "follow-up", label: "Follow-up" },
    { value: "rejected", label: "Rejected" }
  ];

  // Get user role from localStorage/sessionStorage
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

  const buildBaseFilters = () => {
    let status: string | undefined;
    let call_outcome: string | undefined;

    if (selectedStatus === "new") {
      status = "new";
    } else if (selectedStatus === "follow-up") {
      call_outcome = "follow-up";
    } else if (selectedStatus === "rejected") {
      status = "Rejected";
    }

    const finalStatus =
      status ?? (selectedStage === "all" ? undefined : selectedStage);

    const filters: any = {
      search: searchQuery.trim() || undefined,
      status: finalStatus,
      call_outcome,
    };

    if (dateRange?.from && dateRange?.to) {
      filters.from_date = format(dateRange.from, "yyyy-MM-dd");
      filters.to_date = format(dateRange.to, "yyyy-MM-dd");
    }

    return filters;
  };

  // Fetch leads on mount and when filters/page change
  useEffect(() => {
    let active = true;
    setIsFetching(true);
    const timer = setTimeout(() => {
      Promise.resolve(
        dispatch(
          listScellcareLeads({
            ...buildBaseFilters(),
            page_no: currentPage,
            per_page: perPage,
          } as any)
        )
      ).finally(() => {
        if (active) setIsFetching(false);
      });
    }, 300);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [dispatch, searchQuery, selectedStage, selectedStatus, currentPage, perPage, dateRange]);

  // Persist filters & pagination across navigation (e.g. viewing a lead and returning to list)
  useEffect(() => {
    try {
      sessionStorage.setItem(
        SCELLCARE_FILTERS_STORAGE_KEY,
        JSON.stringify({
          searchQuery,
          selectedStage,
          selectedStatus,
          currentPage,
          perPage,
          dateRange: dateRange
            ? {
                from: dateRange.from ? dateRange.from.toISOString() : undefined,
                to: dateRange.to ? dateRange.to.toISOString() : undefined,
              }
            : undefined,
        })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [searchQuery, selectedStage, selectedStatus, currentPage, perPage, dateRange]);

  // Reset to page 1 when search, stage, or status changes
  useEffect(() => {
    if (isFirstFilterRender.current) {
      isFirstFilterRender.current = false;
      return;
    }
    setCurrentPage(1);
  }, [searchQuery, selectedStage, selectedStatus, dateRange]);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  const filteredLeads = leads;

  return (
    <div className="p-4 lg:p-8 space-y-6 animate-fade-in min-w-0 w-full overflow-x-hidden">
      {/* Breadcrumb */}
      <div className="text-sm text-muted-foreground">
        ScellCare &gt; <span className="text-foreground font-medium">Lead List</span>
      </div>

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 min-w-0">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Lead Management</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-1">Manage and track all your leads</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          {["ADMIN", "MASTER", "SALES_HEAD", "COUNSELLOR", "TELE_CALLER", "SALES_EXECUTIVE"].includes(userRole) && (
          <>
          <Link to="/scellcare/bulk-upload">
            <Button variant="outline" className="w-full sm:w-auto">
              <Upload className="h-4 w-4 mr-2" />
              Bulk Upload
            </Button>
          </Link>
          <Link to="/scellcare/create">
              <Button className="w-full sm:w-auto">
                <Plus className="h-4 w-4 mr-2" />
                Create Lead
              </Button>
          </Link>
          </>
          )}
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col lg:flex-row gap-4 min-w-0">
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by mother name, mobile, or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-9"
          />
          {searchQuery && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Clear search"
              onClick={() => setSearchQuery("")}
              className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-destructive hover:text-destructive/80 hover:bg-transparent"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
        
        <div className="w-full lg:w-48">
          <Select value={selectedStatus} onValueChange={setSelectedStatus}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              {statusOptions.map((status) => (
                <SelectItem key={status.value} value={status.value}>
                  {status.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="w-full lg:w-48">
          <Select value={selectedStage} onValueChange={setSelectedStage}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by stage" />
            </SelectTrigger>
            <SelectContent>
              {stageOptions.map((stage) => (
                <SelectItem key={stage.value} value={stage.value}>
                  {stage.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {userRole !== "SCELLCARE_LEAD" && (
          <div className="flex flex-col sm:flex-row gap-2 w-full lg:w-auto">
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
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
            {(searchQuery.trim() !== "" ||
              selectedStage !== "all" ||
              selectedStatus !== "all" ||
              Boolean(dateRange?.from || dateRange?.to)) && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-9 sm:h-10 text-xs sm:text-sm border-red-300 bg-red-50 text-red-700 hover:bg-red-100 hover:text-red-800 hover:border-red-400 dark:bg-red-950/30 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950/50"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedStage("all");
                  setSelectedStatus("all");
                  setDateRange(undefined);
                  setCurrentPage(1);
                  try {
                    sessionStorage.removeItem(SCELLCARE_FILTERS_STORAGE_KEY);
                  } catch {
                    // ignore storage errors
                  }
                }}
              >
                <X className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5" />
                Clear Filters
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-9 sm:h-10 text-xs sm:text-sm"
              disabled={downloading}
              onClick={async () => {
                try {
                  setDownloading(true);
                  const filters = buildBaseFilters();
                  const res: any = await (dispatch(
                    downloadScellcareLeadsCsv(filters) as any
                  ) as Promise<any>);

                  const url = res?.data?.url;
                  if (!url) {
                    toast.error(res?.meta?.message || "CSV URL not found in response.");
                    return;
                  }

                  const a = document.createElement("a");
                  a.href = url;
                  a.download = "";
                  document.body.appendChild(a);
                  a.click();
                  document.body.removeChild(a);
                } catch (err: any) {
                  toast.error(err?.message || "Failed to download CSV");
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
        )}
      </div>

      {/* Loading State */}
      {(isLoading || isFetching) && (
        <div className="flex flex-col items-center justify-center py-12 gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading leads...</p>
        </div>
      )}

      {/* Error State */}
      {error && !isLoading && !isFetching && (
        <Card>
          <CardContent className="p-6 text-center">
            <p className="text-red-500">{error}</p>
            <Button onClick={() => window.location.reload()} className="mt-4">
              Retry
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {!isLoading && !isFetching && !error && filteredLeads.length === 0 && (
        <Card>
          <CardContent className="p-6 text-center">
            <p className="text-muted-foreground">
              {searchQuery ? "No leads found matching your search." : "No leads yet. Create your first lead!"}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Desktop Table View */}
      {!isLoading && !isFetching && !error && filteredLeads.length > 0 && (
      <Card className="hidden lg:block min-w-0 overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1200px]">
              <thead className="bg-[#69000e]/10 border-b border-[#69000e]/20">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground whitespace-nowrap">Lead ID</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground whitespace-nowrap">Client ID</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground whitespace-nowrap">Mother Name</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground whitespace-nowrap">Email</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground whitespace-nowrap">Mobile</th>
                  {/* <th className="px-6 py-4 text-left text-sm font-semibold text-foreground whitespace-nowrap">Age</th> */}
                  {/* <th className="px-6 py-4 text-left text-sm font-semibold text-foreground whitespace-nowrap">Address</th> */}
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground whitespace-nowrap">Hospital Name</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground whitespace-nowrap">Lead Created By</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground whitespace-nowrap">Created By Role</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground whitespace-nowrap">Lead Follow-up Date</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground whitespace-nowrap">Lead Type</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground whitespace-nowrap">Direct Enrollment</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground whitespace-nowrap">Payment Package</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground whitespace-nowrap">Package Amount</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground whitespace-nowrap">Initial Payment Amount</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground whitespace-nowrap">Doctor Payment Amount</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground whitespace-nowrap">Remaining Amount</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground whitespace-nowrap">Payment Status</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground whitespace-nowrap">Stage</th>
                  <th className="px-6 py-4 text-center text-sm font-semibold text-foreground whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredLeads.map((lead) => (
                  <tr key={lead.id || lead._id || lead.lead_unique_id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4 text-sm text-muted-foreground whitespace-nowrap">{lead.lead_unique_id || "N/A"}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground whitespace-nowrap">
                      {lead.client_unique_id || "N/A"}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-foreground">{lead.mother_name || "N/A"}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{lead.email || "N/A"}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{lead.mobile_number ? `+91 ${lead.mobile_number}` : "N/A"}</td>
                    {/* <td className="px-6 py-4 text-sm text-muted-foreground">{lead.mother_age || "N/A"}</td> */}
                    {/* <td className="px-6 py-4 text-sm text-muted-foreground">{lead.address?.full_address || lead.address?.city || "N/A"}</td> */}
                    <td className="px-6 py-4 text-sm text-muted-foreground">{(lead.hospital_info as any)?.name || "N/A"}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      {lead.created_by_name || "N/A"}
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      {(lead as any).created_by_role || "N/A"}
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{lead.follow_up_date || "N/A"}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{formatLeadType(lead.lead_type)}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      {(lead as any).is_direct_enrollment ? "Yes" : "No"}
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground capitalize whitespace-nowrap">
                      {lead.payment_package || "N/A"}
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground whitespace-nowrap">
                      {formatCurrency(lead.package_amount_requested)}
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground whitespace-nowrap">
                      {formatCurrency(lead.initial_payment_details?.payment_amount)}
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground whitespace-nowrap">
                      {formatCurrency(lead.doctor_collection_charge_payment_details?.payment_amount)}
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground whitespace-nowrap">
                      {formatCurrency(lead.remaining_amount)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {lead.payment_status ? (
                        <Badge variant="outline" className={`text-xs font-semibold ${getPaymentStatusBadgeClasses(lead.payment_status)}`}>
                          {lead.payment_status}
                        </Badge>
                      ) : (
                        <span className="text-sm text-muted-foreground">N/A</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant="outline" className={`text-xs font-semibold ${getStatusBadgeClasses(lead.status)}`}>
                        {lead.status || "New"}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <Link to={`/scellcare/workflow/${lead.id}${lead.status ? `?section=${encodeURIComponent(lead.status)}` : ''}`}>
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4 mr-1" />
                            View
                          </Button>
                        </Link>
                        {userRole !== "COUNSELLOR" && (
                        <Link to={`/scellcare/edit/${lead.id}`}>
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4 mr-1" />
                            Edit
                          </Button>
                        </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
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
      )}

      {/* Mobile Card View */}
      {!isLoading && !isFetching && !error && filteredLeads.length > 0 && (
      <>
        <div className="lg:hidden space-y-4">
          {filteredLeads.map((lead) => (
            <Card key={lead.id || lead._id || lead.lead_unique_id}>
              <CardContent className="p-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-foreground">{lead.mother_name || "N/A"}</h3>
                      <p className="text-sm text-muted-foreground mt-1">{lead.mobile_number ? `+91 ${lead.mobile_number}` : "N/A"}</p>
                      <p className="text-xs text-muted-foreground">Lead ID: {lead.lead_unique_id || "N/A"}</p>
                      <p className="text-xs text-muted-foreground">Client ID: {lead.client_unique_id || "N/A"}</p>
                    </div>
                    <Badge variant="outline">{lead.mother_age || "N/A"} yrs</Badge>
                  </div>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <p>{lead.email || "N/A"}</p>
                    <p>{lead.address?.city || "N/A"}</p>
                    <p className="font-medium text-foreground">Hospital: {(lead.hospital_info as any)?.name || "N/A"}</p>
                    <p>Lead Created By: {lead.created_by_name || "N/A"}</p>
                    <p>Created By Role: {(lead as any).created_by_role || "N/A"}</p>
                    <p>Lead Type: {formatLeadType(lead.lead_type)}</p>
                    <p>Direct Enrollment: {(lead as any).is_direct_enrollment ? "Yes" : "No"}</p>
                    <p className="capitalize">Payment Package: {lead.payment_package || "N/A"}</p>
                    <p>Package Amount: {formatCurrency(lead.package_amount_requested)}</p>
                    <p>Initial Payment Amount: {formatCurrency(lead.initial_payment_details?.payment_amount)}</p>
                    <p>Doctor Payment Amount: {formatCurrency(lead.doctor_collection_charge_payment_details?.payment_amount)}</p>
                    <p>Remaining Amount: {formatCurrency(lead.remaining_amount)}</p>
                    <p>
                      Payment Status:{" "}
                      {lead.payment_status ? (
                        <Badge variant="outline" className={`text-xs font-semibold ${getPaymentStatusBadgeClasses(lead.payment_status)}`}>
                          {lead.payment_status}
                        </Badge>
                      ) : (
                        "N/A"
                      )}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className={`text-xs font-semibold ${getStatusBadgeClasses(lead.status)}`}>
                      {lead.status || "New"}
                    </Badge>
                  </div>
                  <div className="flex gap-2 pt-2">
                    <Link to={`/scellcare/workflow/${lead.id}${lead.status ? `?section=${encodeURIComponent(lead.status)}` : ''}`} className="flex-1">
                      <Button variant="outline" size="sm" className="w-full">
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Button>
                    </Link>
                    {userRole !== "COUNSELLOR" && (
                      <Link to={`/scellcare/edit/${lead.id}`} className="flex-1">
                        <Button variant="outline" size="sm" className="w-full">
                          <Edit className="h-4 w-4 mr-1" />
                          Edit
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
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
