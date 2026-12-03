import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { TransvidhanCommonHeader } from "./transvidhan/TransvidhanCommonHeader";
import {
  Search,
  User,
  Phone,
  Mail,
  UserCheck,
  Eye,
  Edit,
  CreditCard,
  FlaskConical,
  Package,
  Calendar as CalendarIcon,
  Download,
  Loader2,
  X,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import type { RootState, AppDispatch } from "@/redux/store";
import { listTransvidanCases, downloadTransvidhanCsv } from "@/redux/Action/action";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DataTablePagination } from "@/components/DataTablePagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import type { DateRange } from "react-day-picker";
import { toast } from "sonner";

// Status configuration for TransVidhan cases
const STATUS_CONFIG: Record<string, { label: string; color: string; bgColor: string; icon: React.ElementType }> = {
  "payment-completed": {
    label: "Payment Completed",
    color: "text-blue-700",
    bgColor: "bg-blue-100 border-blue-200",
    icon: CreditCard,
  },
  "sample-processing": {
    label: "Sample Processing",
    color: "text-amber-700",
    bgColor: "bg-amber-100 border-amber-200",
    icon: FlaskConical,
  },
  "product-shipment": {
    label: "Product Shipment",
    color: "text-emerald-700",
    bgColor: "bg-emerald-100 border-emerald-200",
    icon: Package,
  },
};

const getStatusDisplay = (status?: string) => {
  if (!status) return { label: "Pending", color: "text-gray-600", bgColor: "bg-gray-100 border-gray-200", icon: null };
  return STATUS_CONFIG[status] || { label: status.replace(/-/g, " ").replace(/\b\w/g, c => c.toUpperCase()), color: "text-gray-600", bgColor: "bg-gray-100 border-gray-200", icon: null };
};

export default function TransVidhan() {
  const dispatch = useDispatch<AppDispatch>();
  const { list, listLoading, error, pagination } = useSelector(
    (state: RootState) => state.transvidan
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const params: any = {
      page_no: currentPage,
      per_page: perPage,
      ...(searchQuery && { search: searchQuery }),
      ...(statusFilter && statusFilter !== "all" && { status: statusFilter }),
      ...(dateRange?.from &&
        dateRange?.to && {
        from_date: format(dateRange.from, "yyyy-MM-dd"),
        to_date: format(dateRange.to, "yyyy-MM-dd"),
      }),
    };

    dispatch(listTransvidanCases(params));
  }, [dispatch, currentPage, perPage, searchQuery, dateRange, statusFilter]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };

  return (
    <div className="min-h-screen p-3 sm:p-4 lg:p-8 space-y-4 sm:space-y-6 animate-fade-in relative">
      <TransvidhanCommonHeader
        breadcrumbs={[
          { label: "TransVidhan - HSCT Personalization" }
        ]}
        title="TransVidhan"
        subtitle="B2B HSCT Personalization & Cell Therapy Management"
        activeTab="records"
        onTabChange={() => {}}
        recordsTabLabel="Cryo-P Records"
        bulkUploadPath="/transvidhan/bulk-upload"
        createCasePath="/transvidhan/patient-enrollment"
        createCaseLabel="Create New Case"
      />

      {/* Search & Filters */}
      <Card>
        <CardContent className="p-3 sm:p-4">
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, ID, email, or phone..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-10 text-sm sm:text-base h-9 sm:h-10"
              />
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
                    const params: { from_date?: string; to_date?: string } = {};
                    if (dateRange?.from && dateRange?.to) {
                      params.from_date = format(dateRange.from, "yyyy-MM-dd");
                      params.to_date = format(dateRange.to, "yyyy-MM-dd");
                    }
                    const res: any = await (dispatch(
                      downloadTransvidhanCsv(params) as any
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
          </div>
        </CardContent>
      </Card>

      {/* Error Display */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-3 sm:px-4 py-2 sm:py-3 rounded text-sm">
          {error}
        </div>
      )}

      {/* Cases List */}
      <div className="space-y-3 sm:space-y-4">
        <h2 className="text-base sm:text-lg font-semibold text-foreground">
          Cryo-P Cases
        </h2>
        <Card className="overflow-hidden">
          <CardContent className="p-0">
            {listLoading && list.length === 0 ? (
              <div className="p-6 sm:p-8 text-center text-sm text-muted-foreground">
                Loading cases...
              </div>
            ) : list.length === 0 ? (
              <div className="p-6 sm:p-8 text-center text-sm text-muted-foreground">
                No cases found
              </div>
            ) : (
              <>
                {/* Mobile Card View */}
                <div className="md:hidden p-3 space-y-3">
                  {list.map((case_) => {
                    const statusInfo = getStatusDisplay((case_ as any).status);
                    const StatusIcon = statusInfo.icon;
                    return (
                      <Card key={case_.id} className="overflow-hidden border shadow-sm hover:shadow-md transition-shadow">
                        <div className="h-1 bg-primary" />
                        <CardContent className="p-4 space-y-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0 flex-1">
                              <div className="h-11 w-11 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center flex-shrink-0 ring-2 ring-primary/10">
                                <User className="h-5 w-5 text-primary" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <h3 className="font-semibold text-sm truncate text-foreground">
                                  {case_.first_name} {case_.last_name}
                                </h3>
                                <p className="text-xs text-muted-foreground">
                                  ID: {case_.transvidan_unique_id || "N/A" || case_._id || case_.id}
                                </p>
                                <p className="text-xs text-muted-foreground">Client ID: {case_.client_unique_id || '-'}</p>
                              </div>
                            </div>
                            {case_.gender && (
                              <Badge variant="outline" className="text-[10px] px-2 py-0.5 shrink-0">
                                {case_.gender}
                              </Badge>
                            )}
                          </div>

                          <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border ${statusInfo.bgColor}`}>
                            {StatusIcon && <StatusIcon className={`h-4 w-4 ${statusInfo.color}`} />}
                            <span className={`text-xs font-medium ${statusInfo.color}`}>
                              {statusInfo.label}
                            </span>
                          </div>

                          <div className="bg-muted/30 rounded-lg p-3 space-y-2.5">
                            <div className="grid grid-cols-[24px_1fr] gap-2 text-sm items-center">
                              <Phone className="h-4 w-4 text-muted-foreground" />
                              <span className="font-medium truncate">{case_.mobile_number || "—"}</span>
                            </div>
                            <div className="grid grid-cols-[24px_1fr] gap-2 text-sm items-center">
                              <Mail className="h-4 w-4 text-muted-foreground" />
                              <span className="font-medium truncate">{case_.email || "—"}</span>
                            </div>
                            <div className="grid grid-cols-[24px_1fr] gap-2 text-sm items-center">
                              <UserCheck className="h-4 w-4 text-muted-foreground" />
                              <span className="font-medium truncate">
                                {case_.attendant_details?.name || "No attendant"}
                              </span>
                            </div>
                            <div className="grid grid-cols-[24px_1fr] gap-2 text-sm items-center">
                              <UserCheck className="h-4 w-4 text-muted-foreground" />
                              <span className="font-medium truncate">
                                {((case_ as any).created_by_name as string) || "N/A"}
                              </span>
                            </div>
                            <div className="grid grid-cols-[24px_1fr] gap-2 text-sm items-center">
                              <UserCheck className="h-4 w-4 text-muted-foreground" />
                              <span className="font-medium truncate">
                                {((case_ as any).created_by_role as string) ? ((case_ as any).created_by_role as string).replace(/_/g, " ") : "N/A"}
                              </span>
                            </div>
                          </div>

                          <div className="flex gap-2 pt-1">
                            <Link to={`/transvidhan/patient-view/${case_.id}`} className="flex-1">
                              <Button variant="outline" size="sm" className="h-9 gap-2 w-full text-xs font-medium">
                                <Eye className="h-4 w-4" />
                                View
                              </Button>
                            </Link>
                            <Link to={`/transvidhan/patient-edit/${case_.id}`} className="flex-1">
                              <Button variant="outline" size="sm" className="h-9 gap-2 w-full text-xs font-medium">
                                <Edit className="h-4 w-4" />
                                Edit
                              </Button>
                            </Link>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>

                {/* Desktop Table View */}
                <div className="hidden md:block border-0 overflow-x-auto">
                  <Table className="w-full">
                    <TableHeader className="bg-primary/10">
                      <TableRow className="border-b hover:bg-transparent">
                        <TableHead className="font-semibold text-foreground text-xs lg:text-sm h-10 lg:h-12">Name</TableHead>
                        <TableHead className="font-semibold text-foreground text-xs lg:text-sm h-10 lg:h-12">Client ID</TableHead>
                        <TableHead className="font-semibold text-foreground text-xs lg:text-sm h-10 lg:h-12">Gender</TableHead>
                        <TableHead className="font-semibold text-foreground text-xs lg:text-sm h-10 lg:h-12">Contact</TableHead>
                        <TableHead className="font-semibold text-foreground text-xs lg:text-sm h-10 lg:h-12 hidden lg:table-cell">Email</TableHead>
                        <TableHead className="font-semibold text-foreground text-xs lg:text-sm h-10 lg:h-12 hidden lg:table-cell">Attendant Name</TableHead>
                        <TableHead className="font-semibold text-foreground text-xs lg:text-sm h-10 lg:h-12 hidden lg:table-cell">Created By</TableHead>
                        <TableHead className="font-semibold text-foreground text-xs lg:text-sm h-10 lg:h-12 hidden lg:table-cell">Created By Role</TableHead>
                        <TableHead className="font-semibold text-foreground text-xs lg:text-sm h-10 lg:h-12">Status</TableHead>
                        <TableHead className="text-right font-semibold text-foreground text-xs lg:text-sm h-10 lg:h-12">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {list.map((case_) => {
                        const statusInfo = getStatusDisplay((case_ as any).status);
                        const StatusIcon = statusInfo.icon;
                        return (
                          <TableRow key={case_.id} className="border-b hover:bg-muted/30 transition-colors">
                            <TableCell className="p-3 lg:p-4 font-medium text-xs lg:text-sm">
                              {case_.first_name} {case_.last_name}
                            </TableCell>
                            <TableCell className="p-3 lg:p-4 text-xs lg:text-sm whitespace-nowrap">{case_.client_unique_id || '-'}</TableCell>
                            <TableCell className="p-3 lg:p-4 text-xs lg:text-sm">{case_.gender || "-"}</TableCell>
                            <TableCell className="p-3 lg:p-4 text-xs lg:text-sm">{case_.mobile_number}</TableCell>
                            <TableCell className="p-3 lg:p-4 text-xs lg:text-sm hidden lg:table-cell">
                              <span className="truncate block max-w-[200px]">{case_.email}</span>
                            </TableCell>
                            <TableCell className="p-3 lg:p-4 text-xs lg:text-sm hidden lg:table-cell">
                              {case_.attendant_details?.name || "-"}
                            </TableCell>
                            <TableCell className="p-3 lg:p-4 text-xs lg:text-sm hidden lg:table-cell">
                              {((case_ as any).created_by_name as string) || "-"}
                            </TableCell>
                            <TableCell className="p-3 lg:p-4 text-xs lg:text-sm hidden lg:table-cell">
                              {((case_ as any).created_by_role as string) ? ((case_ as any).created_by_role as string).replace(/_/g, " ") : "-"}
                            </TableCell>
                            <TableCell className="p-3 lg:p-4">
                              <div className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md border text-xs font-medium ${statusInfo.bgColor} ${statusInfo.color}`}>
                                {StatusIcon && <StatusIcon className="h-3 w-3" />}
                                <span className="hidden lg:inline">{statusInfo.label}</span>
                                <span className="lg:hidden">{statusInfo.label.split(" ")[0]}</span>
                              </div>
                            </TableCell>
                            <TableCell className="p-3 lg:p-4 text-right">
                              <div className="flex justify-end gap-1.5 lg:gap-2">
                                <Link to={`/transvidhan/patient-view/${case_.id}`}>
                                  <Button variant="outline" size="sm" className="h-7 lg:h-8 text-xs gap-1.5">
                                    <Eye className="h-3.5 w-3.5" />
                                    <span className="hidden lg:inline">View</span>
                                  </Button>
                                </Link>
                                <Link to={`/transvidhan/patient-edit/${case_.id}`}>
                                  <Button variant="outline" size="sm" className="h-7 lg:h-8 text-xs gap-1.5">
                                    <Edit className="h-3.5 w-3.5" />
                                    <span className="hidden lg:inline">Edit</span>
                                  </Button>
                                </Link>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              </>
            )}
            {pagination && list.length > 0 && (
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
      </div>
    </div>
  );
}
