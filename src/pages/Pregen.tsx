import { useMemo, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Plus,
  User,
  Calendar as CalendarIcon,
  CheckCircle2,
  Clock,
  Eye,
  Loader2,
  RefreshCcw,
  Download,
  FileText,
  Edit,
  X,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { DataTablePagination } from "@/components/DataTablePagination";
import { format } from "date-fns";
import type { DateRange } from "react-day-picker";
import { toast } from "sonner";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { useDispatch, useSelector } from "react-redux";
import type { RootState, AppDispatch } from "@/redux/store";
import { listPregenClients, downloadPregenCsv } from "@/redux/Action/action";
import type { PregenClient } from "@/services/types";
import {
  getStageBadgeClass,
  getStageLabel,
  getStagePath,
  getStageStatusLabel,
} from "./pregen/workflowConfig";

export default function Pregen() {
  const dispatch = useDispatch<AppDispatch>();
  const { list, listLoading, error, summary, pagination } = useSelector((state: RootState) => state.pregen);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStage, setSelectedStage] = useState<string>("all");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const isFetching = listLoading;

  // Stage options for filter - using enrollment_step values from database
  const stageOptions = [
    { value: "all", label: "All Stages" },
    { value: "enrollment", label: "Client Enrollment" },
    { value: "payment", label: "Payment Pending" },
    { value: "health-check", label: "Health Check" },
    { value: "detailed-medical-history", label: "Medical History" },
    { value: "sample-collection", label: "Sample Collection" },
    { value: "report", label: "Report Generation" },
    { value: "report-generated", label: "Report Generated" }
  ];

  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedSearch(searchQuery.trim()), 300);
    return () => clearTimeout(timeout);
  }, [searchQuery]);

  useEffect(() => {
    const params: any = {};
    if (debouncedSearch) params.search = debouncedSearch;
    if (selectedStage !== "all") params.status = selectedStage;
    if (dateRange?.from && dateRange?.to) {
      params.from_date = format(dateRange.from, "yyyy-MM-dd");
      params.to_date = format(dateRange.to, "yyyy-MM-dd");
    }
    params.page_no = currentPage;
    params.per_page = perPage;
    dispatch(listPregenClients(Object.keys(params).length > 0 ? params : undefined));
  }, [dispatch, debouncedSearch, selectedStage, dateRange, currentPage, perPage]);

  // Reset to page 1 when search/stage/date filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, selectedStage, dateRange]);

  const clients = list;

  const handleRefresh = () => {
    const params: any = {};
    if (debouncedSearch) params.search = debouncedSearch;
    if (selectedStage !== "all") params.status = selectedStage;
    if (dateRange?.from && dateRange?.to) {
      params.from_date = format(dateRange.from, "yyyy-MM-dd");
      params.to_date = format(dateRange.to, "yyyy-MM-dd");
    }
    params.page_no = currentPage;
    params.per_page = perPage;
    dispatch(listPregenClients(Object.keys(params).length > 0 ? params : undefined));
  };

  const formatName = (client: PregenClient) =>
    [client.first_name, client.middle_name, client.last_name]
      .filter(Boolean)
      .join(" ");

  const formatDate = (value?: string) => {
    if (!value) return "—";
    try {
      return new Date(value).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return value;
    }
  };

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

  // Check if user is ADMIN or MASTER
  const isAdmin = userRole === "ADMIN" || userRole === "MASTER";

  const isPregenAdmin = userRole === "PREGEN_ADMIN";

  const isPregenTechnician = userRole === "PREGEN_TECHNICAL";

  const isPregenUser = userRole === "PREGEN";
  

  // Get navigation path for a client
  const getClientViewPath = (client: PregenClient) => {
    const stage = client.enrollment_step || "enrollment";
    // For ADMIN users, if status is "Health Check Completed", navigate to health-check page
    if ((isAdmin || isPregenAdmin || isPregenTechnician) && client.status === "Health Check Completed") {
      return getStagePath("health-check", client.id);
    } else if ((isAdmin || isPregenAdmin) && client.status === "Medical History Captured") {
      return getStagePath("detailed-medical-history", client.id);
    } else if (isPregenUser && client.status === "Report Generated") {
      return getStagePath("sample-collection", client.id);
    }

    // For PREGEN users or other cases, use normal flow
    return getStagePath(stage, client.id);
  };

  return (
    <div className="min-h-screen p-3 sm:p-4 lg:p-8 space-y-4 sm:space-y-6 animate-fade-in">
      {/* Breadcrumb */}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbPage className="text-sm sm:text-base">Pregen / TransGENID</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Header */}
      <div className="flex flex-col gap-3 sm:gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
          <div className="flex-1 min-w-0">
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground">Pregen / TransGENID</h1>
            <p className="text-xs sm:text-sm md:text-base text-muted-foreground mt-1">
              Genetic Counseling & Predictive Health Workflow
            </p>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Button
              variant="outline"
              size="icon"
              onClick={handleRefresh}
              disabled={isFetching}
              className="shrink-0"
            >
              {isFetching ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCcw className="h-4 w-4" />
              )}
            </Button>
            {(isAdmin || isPregenAdmin || isPregenTechnician) && (
              <Link to="/pregen/bulk-upload" className="flex-1 sm:flex-none">
                <Button variant="outline" className="w-full sm:w-auto text-xs sm:text-sm">
                  <Upload className="h-4 w-4 mr-1 sm:mr-2" />
                  Bulk Upload
                </Button>
              </Link>
            )}
            {(isAdmin || isPregenAdmin || isPregenTechnician) && (
            <Link to="/pregen/enrollment" className="flex-1 sm:flex-none">
              <Button className="w-full sm:w-auto text-xs sm:text-sm">
                <Plus className="h-4 w-4 mr-1 sm:mr-2" />
                <span className="hidden xs:inline">New Client</span>
                <span className="xs:hidden">New</span>
                <span className="hidden sm:inline ml-1">Enrollment</span>
              </Button>
            </Link>
            )}
          </div>
        </div>
      </div>

      {/* Stats Cards (hide for PREGEN users) */}
      {/* {!isPregenUser && !isPregenTechnician && (
        <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          <Card className="border-primary/20 hover:shadow-md transition-shadow">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm text-muted-foreground">Total Clients</p>
                  <p className="text-xl sm:text-2xl font-bold text-foreground mt-1">
                    {summary?.total || 0}
                  </p>
                </div>
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <User className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-warning/20 hover:shadow-md transition-shadow">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm text-muted-foreground">Payment Pending</p>
                  <p className="text-xl sm:text-2xl font-bold text-foreground mt-1">
                    {summary?.paymentPending || 0}
                  </p>
                </div>
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-warning/10 flex items-center justify-center shrink-0">
                  <Clock className="h-5 w-5 sm:h-6 sm:w-6 text-warning" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-success/20 hover:shadow-md transition-shadow xs:col-span-2 lg:col-span-1">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm text-muted-foreground">Report Generated</p>
                  <p className="text-xl sm:text-2xl font-bold text-foreground mt-1">
                    {summary?.reportGenerated || 0}
                  </p>
                </div>
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-success/10 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="h-5 w-5 sm:h-6 sm:w-6 text-success" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )} */}

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-3 sm:p-4">
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 text-sm sm:text-base h-9 sm:h-10"
              />
              {listLoading && (
                <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground animate-spin" />
              )}
            </div>
            
            <div className="w-full sm:w-48 lg:w-64">
              <Select value={selectedStage} onValueChange={setSelectedStage}>
                <SelectTrigger className="h-9 sm:h-10 text-sm sm:text-base">
                  <SelectValue placeholder="Filter by stage" />
                </SelectTrigger>
                <SelectContent>
                  {stageOptions.map((stage) => (
                    <SelectItem key={stage.value} value={stage.value} className="text-sm">
                      {stage.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              <div className="relative w-full sm:w-[250px]">
                <Popover open={isDatePickerOpen} onOpenChange={setIsDatePickerOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal pr-8 h-9 sm:h-10"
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
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-9 sm:h-10 text-xs sm:text-sm"
                disabled={downloading}
                onClick={async () => {
                  try {
                    setDownloading(true);
                    const params: { search?: string; status?: string; from_date?: string; to_date?: string } = {};
                    if (debouncedSearch) params.search = debouncedSearch;
                    if (selectedStage !== "all") params.status = selectedStage;
                    if (dateRange?.from && dateRange?.to) {
                      params.from_date = format(dateRange.from, "yyyy-MM-dd");
                      params.to_date = format(dateRange.to, "yyyy-MM-dd");
                    }
                    const res: any = await (dispatch(downloadPregenCsv(params) as any) as Promise<any>);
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
                    toast.success("CSV downloaded successfully");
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
          </div>
        </CardContent>
      </Card>

      {error && (
        <div className="rounded-md border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      {/* Client List */}
      <div className="space-y-3 sm:space-y-4">
        <h2 className="text-base sm:text-lg font-semibold text-foreground">Client List</h2>
        <div className="rounded-md border">
          <div className="rounded-md overflow-hidden relative w-full">
            {listLoading ? (
              <div className="flex items-center justify-center py-12 sm:py-16">
                <Loader2 className="h-5 w-5 sm:h-6 sm:w-6 animate-spin text-muted-foreground" />
              </div>
            ) : clients.length === 0 ? (
              <div className="p-6 sm:p-8 text-center text-xs sm:text-sm text-muted-foreground">
                No clients found. Start by enrolling a new client.
              </div>
            ) : (
              <>
                {/* Mobile Card View */}
                <div className="md:hidden p-3 space-y-3">
                  {clients.map((client) => {
                    const stage = client.enrollment_step || "enrollment";
                    return (
                      <Card key={client.id} className="overflow-hidden border shadow-sm hover:shadow-md transition-shadow">
                        {/* Status Bar */}
                        <div className={`h-1 ${
                          stage === 'report-generated' ? 'bg-green-500' :
                          stage === 'payment' ? 'bg-amber-500' :
                          stage === 'enrollment' ? 'bg-blue-500' :
                          'bg-primary'
                        }`} />
                        
                        <CardContent className="p-4 space-y-4">
                          {/* Client Header */}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3 min-w-0 flex-1">
                              <div className="h-11 w-11 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center flex-shrink-0 ring-2 ring-primary/10">
                                <User className="h-5 w-5 text-primary" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <h3 className="font-semibold text-sm truncate text-foreground">
                                  {formatName(client)}
                                </h3>
                                <p className="text-xs text-muted-foreground">
                                  ID: {client.pregen_unique_id || "N/A" || client._id || client.id}
                                </p>
                                <p className="text-xs text-muted-foreground">Client ID: {client.client_unique_id || '-'}</p>
                              </div>
                            </div>
                            <Badge className={`${getStageBadgeClass(stage)} text-[10px] px-2 py-0.5 font-medium`}>
                              {getStageStatusLabel(stage)}
                            </Badge>
                          </div>

                          {/* Client Details - Clean Layout */}
                          <div className="bg-muted/30 rounded-lg p-3 space-y-2.5">
                            <div className="grid grid-cols-[90px_1fr] gap-2 text-sm items-center">
                              <span className="text-muted-foreground">Contact</span>
                              <span className="font-medium">{client.mobile_number || "—"}</span>
                            </div>
                            <div className="grid grid-cols-[90px_1fr] gap-2 text-sm items-start">
                              <span className="text-muted-foreground">Package</span>
                              <span className="font-medium">{client.payment_package_type || "—"}</span>
                            </div>
                            <div className="grid grid-cols-[90px_1fr] gap-2 text-sm items-center">
                              <span className="text-muted-foreground">Amount</span>
                              <span className="font-semibold text-primary">
                                {typeof client.payment_amount === "number"
                                  ? `₹${client.payment_amount.toLocaleString()}`
                                  : "—"}
                              </span>
                            </div>
                            <div className="grid grid-cols-[90px_1fr] gap-2 text-sm items-center">
                              <span className="text-muted-foreground">Enrolled</span>
                              <span className="font-medium flex items-center gap-1.5">
                                <CalendarIcon className="h-3.5 w-3.5 text-muted-foreground" />
                                {formatDate(client.createdAt)}
                              </span>
                            </div>
                          </div>

                          {/* Current Step Indicator */}
                          <div className="flex items-center gap-2 text-xs">
                            <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                            <span className="text-muted-foreground">Current step:</span>
                            <span className="font-medium text-foreground">{getStageLabel(stage)}</span>
                          </div>

                          {/* Actions */}
                          <div className="flex gap-2 pt-1">
                            {client.status === "Report Generated" && client.final_report_url && (
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-9 gap-2 flex-1 text-xs font-medium"
                                onClick={() => window.open(client.final_report_url, "_blank")}
                              >
                                <FileText className="h-4 w-4" />
                                View Report
                              </Button>
                            )}
                            <Link to={getClientViewPath(client)} className="flex-1">
                              <Button size="sm" className="h-9 gap-2 w-full text-xs font-medium">
                                <Eye className="h-4 w-4" />
                                View Details
                              </Button>
                            </Link>
                            {(isPregenUser || isAdmin || isPregenAdmin) && (
                              <Link
                                to={`/pregen/enrollment/edit?id=${client.id}}`}
                                className="flex-1"
                              >
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="h-9 gap-2 w-full text-xs font-medium"
                                >
                                  <Edit className="h-4 w-4" />
                                  Edit Profile
                                </Button>
                              </Link>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>

                {/* Desktop Table View */}
                <table className="hidden md:table w-full caption-bottom text-sm">
                  <thead className="bg-primary/10 border-b">
                    <tr className="border-b">
                      <th className="h-12 px-4 lg:px-6 py-4 text-left text-xs lg:text-sm font-semibold text-foreground">
                        Client
                      </th>
                      <th className="h-12 px-4 lg:px-6 py-4 text-left text-xs lg:text-sm font-semibold text-foreground">
                        Client ID
                      </th>
                      <th className="h-12 px-4 lg:px-6 py-4 text-left text-xs lg:text-sm font-semibold text-foreground">
                        Contact
                      </th>
                      <th className="h-12 px-4 lg:px-6 py-4 text-left text-xs lg:text-sm font-semibold text-foreground hidden lg:table-cell">
                       Payment Package Type
                      </th>
                      <th className="h-12 px-4 lg:px-6 py-4 text-left text-xs lg:text-sm font-semibold text-foreground">
                        Amount
                      </th>
                      <th className="h-12 px-4 lg:px-6 py-4 text-left text-xs lg:text-sm font-semibold text-foreground hidden lg:table-cell">
                        Enrollment Date
                      </th>
                      <th className="h-12 px-4 lg:px-6 py-4 text-left text-xs lg:text-sm font-semibold text-foreground">
                        Status
                      </th>
                      <th className="h-12 px-4 lg:px-6 py-4 text-right text-xs lg:text-sm font-semibold text-foreground">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="[&_tr:last-child]:border-0">
                    {clients.map((client) => {
                      const stage = client.enrollment_step || "enrollment";
                      return (
                        <tr
                          key={client.id}
                          className="border-b transition-colors hover:bg-muted/50"
                        >
                          <td className="p-3 lg:p-4 align-middle">
                            <div className="flex items-center gap-2 lg:gap-3">
                              <div className="h-8 w-8 lg:h-10 lg:w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                                <User className="h-4 w-4 lg:h-5 lg:w-5 text-primary" />
                              </div>
                              <div className="min-w-0">
                                <div className="font-medium text-xs lg:text-sm truncate max-w-[120px] lg:max-w-none">
                                  {formatName(client)}
                                </div>
                                <p className="text-xs text-muted-foreground whitespace-nowrap">
                                  #{client.pregen_unique_id || "N/A" || client._id || client.id}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="p-3 lg:p-4 align-middle hidden lg:table-cell">
                            <div className="text-xs lg:text-sm text-muted-foreground">
                              {client.client_unique_id || '-'}
                            </div>
                          </td>
                          <td className="p-3 lg:p-4 align-middle">
                            <div className="text-xs lg:text-sm text-muted-foreground flex flex-col gap-0.5">
                              <span>{client.mobile_number || "—"}</span>
                              <span className="truncate max-w-[120px] lg:max-w-[180px]">{client.email}</span>
                            </div>
                          </td>
                          <td className="p-3 lg:p-4 align-middle hidden lg:table-cell">
                            <div className="text-sm">
                              {client.payment_package_type || "—"}
                            </div>
                          </td>
                          <td className="p-3 lg:p-4 align-middle">
                            <div className="text-xs lg:text-sm">
                              {typeof client.payment_amount === "number"
                                ? `₹${client.payment_amount.toLocaleString()}`
                                : "—"}
                            </div>
                          </td>
                          <td className="p-3 lg:p-4 align-middle hidden lg:table-cell">
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <CalendarIcon className="h-4 w-4" />
                              {formatDate(client.createdAt)}
                            </div>
                          </td>
                          <td className="p-3 lg:p-4 align-middle">
                            <Badge className={`${getStageBadgeClass(stage)} text-xs`}>
                              {getStageStatusLabel(stage)}
                            </Badge>
                            <p className="text-xs text-muted-foreground mt-1 hidden lg:block">
                              Current step: {getStageLabel(stage)}
                            </p>
                          </td>
                          <td className="p-3 lg:p-4 text-right align-middle">
                            <div className="flex justify-end gap-1.5 lg:gap-2">
                              {client.status === "Report Generated" && client.final_report_url && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="h-7 lg:h-8 gap-1.5 text-xs"
                                  onClick={() => window.open(client.final_report_url, "_blank")}
                                >
                                  <FileText className="h-3.5 w-3.5" />
                                  <span className="hidden lg:inline">Report</span>
                                </Button>
                              )}
                              <Link to={getClientViewPath(client)}>
                                <Button variant="outline" size="sm" className="h-7 lg:h-8 gap-1.5 text-xs">
                                  <Eye className="h-3.5 w-3.5" />
                                  <span className="hidden lg:inline">View</span>
                                </Button>
                              </Link>
                              {(isPregenUser || isAdmin || isPregenAdmin) && (
                                <Link
                                  to={`/pregen/enrollment/edit?id=${client.id}`}
                                >
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-7 lg:h-8 gap-1.5 text-xs"
                                  >
                                    <Edit className="h-3.5 w-3.5" />
                                    <span className="hidden lg:inline">Edit</span>
                                  </Button>
                                </Link>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </>
            )}
          </div>
          {pagination && (
            <div className="border-t">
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
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
