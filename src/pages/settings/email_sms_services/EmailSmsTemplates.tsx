import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FileText, Plus, Search, Edit, Trash2, Loader2, Calendar as CalendarIcon, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useToast } from "@/hooks/use-toast";
import { useDispatch, useSelector } from "react-redux";
import { listNotificationTemplates, deleteNotificationTemplate, updateNotificationTemplate } from "@/redux/Action/action";
import type { RootState } from "@/redux/Reducer/root-reducer";
import type { AppDispatch } from "@/redux/store";
import { format } from "date-fns";
import type { DateRange } from "react-day-picker";

interface Template {
  id: number;
  template_category: string;
  subject: string;
  message_type: string;
  create_date: string;
  status: boolean;
}

export default function EmailSmsTemplates() {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { toast } = useToast();
  
  const templates = useSelector((state: RootState) => state.notificationTemplate?.list) || [];
  const loading = useSelector((state: RootState) => state.notificationTemplate?.loading || false);
  const error = useSelector((state: RootState) => state.notificationTemplate?.error);
  
  const [searchQuery, setSearchQuery] = useState("");
  const [messageTypeFilter, setMessageTypeFilter] = useState<string>("all");
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);

  // Initial load - fetch without date filters
  useEffect(() => {
    const params: any = {
      per_page: 10,
    };

    if (searchQuery.trim()) {
      params.search = searchQuery.trim();
    }

    if (messageTypeFilter !== "all") {
      params.message_type = messageTypeFilter.toUpperCase();
    }

    // Don't include date filters in initial load
    dispatch(listNotificationTemplates(params) as any);
  }, [dispatch, searchQuery, messageTypeFilter]);

  // Auto-fetch when date range is complete (both dates selected)
  useEffect(() => {
    if (dateRange?.from && dateRange?.to) {
      // Close the popover when both dates are selected
      setIsDatePickerOpen(false);
      
      const params: any = {
        per_page: 10,
      };

      if (searchQuery.trim()) {
        params.search = searchQuery.trim();
      }

      if (messageTypeFilter !== "all") {
        params.message_type = messageTypeFilter.toUpperCase();
      }

      // Add date filters only when both dates are selected
      params.from_date = format(dateRange.from, "yyyy-MM-dd");
      params.to_date = format(dateRange.to, "yyyy-MM-dd");

      dispatch(listNotificationTemplates(params) as any);
    }
  }, [dateRange, dispatch, searchQuery, messageTypeFilter]);

  useEffect(() => {
    if (error) {
      toast({
        title: "Error",
        description: error,
        variant: "destructive",
      });
    }
  }, [error, toast]);

  const handleAddTemplate = () => {
    navigate("/settings/email-sms-services/templates/create");
  };

  const handleEdit = (id: number) => {
    navigate(`/settings/email-sms-services/templates/edit/${id}`);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this template?")) return;
    
    try {
      await dispatch(deleteNotificationTemplate(id) as any);
      toast({
        title: "Success",
        description: "Template deleted successfully",
      });
      // Refetch with current filters
      const params: any = { per_page: -1 };
      if (searchQuery.trim()) params.search = searchQuery.trim();
      if (messageTypeFilter !== "all") params.message_type = messageTypeFilter.toUpperCase();
      if (dateRange?.from && dateRange?.to) {
        params.from_date = format(dateRange.from, "yyyy-MM-dd");
        params.to_date = format(dateRange.to, "yyyy-MM-dd");
      }
      dispatch(listNotificationTemplates(params) as any);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to delete template",
        variant: "destructive",
      });
    }
  };

  const handleToggleStatus = async (template: any) => {
    try {
      const newStatus = template.is_active === false ? true : false;
      await dispatch(updateNotificationTemplate(template.id, { is_active: newStatus }) as any);
      toast({
        title: "Success",
        description: `Template ${newStatus ? "activated" : "deactivated"} successfully`,
      });
      // Refetch with current filters
      const params: any = { per_page: -1 };
      if (searchQuery.trim()) params.search = searchQuery.trim();
      if (messageTypeFilter !== "all") params.message_type = messageTypeFilter.toUpperCase();
      if (dateRange?.from && dateRange?.to) {
        params.from_date = format(dateRange.from, "yyyy-MM-dd");
        params.to_date = format(dateRange.to, "yyyy-MM-dd");
      }
      dispatch(listNotificationTemplates(params) as any);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update template status",
        variant: "destructive",
      });
    }
  };

  // Templates are already filtered by API, so use them directly
  const filteredTemplates = templates;

  const formatDate = (dateString: string) => {
    if (!dateString) return "-";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" });
    } catch {
      return dateString;
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Action Bar */}
      <div className="flex flex-col gap-3 sm:gap-4">
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
          <Button onClick={handleAddTemplate} className="w-full sm:w-auto h-9 sm:h-10 text-xs sm:text-sm">
            <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
            ADD TEMPLATE
          </Button>
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by Title"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-9 sm:h-10 text-sm"
              />
            </div>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
          <Select value={messageTypeFilter} onValueChange={setMessageTypeFilter}>
            <SelectTrigger className="w-full sm:w-[180px] h-9 sm:h-10 text-xs sm:text-sm">
              <SelectValue placeholder="Message type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="email">Email</SelectItem>
              <SelectItem value="sms">SMS</SelectItem>
              <SelectItem value="both">Both</SelectItem>
            </SelectContent>
          </Select>
          <div className="relative w-full sm:w-[250px]">
            <Popover open={isDatePickerOpen} onOpenChange={setIsDatePickerOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full justify-start text-left font-normal pr-8 h-9 sm:h-10 text-xs sm:text-sm"
                >
                  <CalendarIcon className="mr-1.5 sm:mr-2 h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  {dateRange?.from ? (
                    dateRange.to ? (
                      <span className="truncate">
                        {format(dateRange.from, "LLL dd, y")} -{" "}
                        {format(dateRange.to, "LLL dd, y")}
                      </span>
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
                  // Refetch without date filters when cleared
                  const params: any = {
                    per_page: -1,
                  };
                  if (searchQuery.trim()) {
                    params.search = searchQuery.trim();
                  }
                  if (messageTypeFilter !== "all") {
                    params.message_type = messageTypeFilter.toUpperCase();
                  }
                  dispatch(listNotificationTemplates(params) as any);
                }}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Templates - Desktop Table */}
      <Card className="hidden md:block">
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-8 sm:py-12">
              <Loader2 className="h-6 w-6 sm:h-8 sm:w-8 animate-spin text-primary" />
            </div>
          ) : filteredTemplates.length === 0 ? (
            <div className="text-center py-8 sm:py-12">
              <FileText className="h-10 w-10 sm:h-12 sm:w-12 text-muted-foreground mx-auto mb-3 sm:mb-4" />
              <p className="text-xs sm:text-sm text-muted-foreground">No templates found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs sm:text-sm">Template Title</TableHead>
                    <TableHead className="text-xs sm:text-sm">Message Type</TableHead>
                    <TableHead className="text-xs sm:text-sm">Subject</TableHead>
                    <TableHead className="text-xs sm:text-sm">Create Date</TableHead>
                    <TableHead className="text-xs sm:text-sm">Status</TableHead>
                    <TableHead className="text-xs sm:text-sm">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTemplates.map((template: any) => (
                    <TableRow key={template.id}>
                      <TableCell className="font-medium text-xs sm:text-sm">{template.template_category || "-"}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">
                          {template.message_type?.toUpperCase() || "BOTH"}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-xs truncate text-xs sm:text-sm">{template.subject || "-"}</TableCell>
                      <TableCell className="text-xs sm:text-sm">{formatDate(template.createdAt)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5 sm:gap-2">
                          <Switch
                            checked={template.is_active !== false}
                            onCheckedChange={() => handleToggleStatus(template)}
                          />
                          {template.is_active !== false ? (
                            <Badge variant="default" className="bg-green-500 text-xs">
                              Active
                            </Badge>
                          ) : (
                            <Badge variant="default" className="bg-red-500 text-xs">
                              Inactive
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 sm:h-8 sm:w-8"
                            onClick={() => handleEdit(template.id)}
                          >
                            <Edit className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-blue-600" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 sm:h-8 sm:w-8"
                            onClick={() => handleDelete(template.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-red-600" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Templates - Mobile Card View */}
      <div className="md:hidden space-y-3">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : filteredTemplates.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <FileText className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-xs text-muted-foreground">No templates found</p>
            </CardContent>
          </Card>
        ) : (
          filteredTemplates.map((template: any) => (
            <Card key={template.id}>
              <CardContent className="p-3">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-medium text-sm truncate">{template.template_category || "-"}</h3>
                      <p className="text-xs text-muted-foreground truncate mt-0.5">{template.subject || "-"}</p>
                    </div>
                    <Badge variant="outline" className="text-[10px] shrink-0">
                      {template.message_type?.toUpperCase() || "BOTH"}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">{formatDate(template.createdAt)}</span>
                    <div className="flex items-center gap-1.5">
                      <Switch
                        checked={template.is_active !== false}
                        onCheckedChange={() => handleToggleStatus(template)}
                        className="scale-75"
                      />
                      {template.is_active !== false ? (
                        <Badge variant="default" className="bg-green-500 text-[10px]">
                          Active
                        </Badge>
                      ) : (
                        <Badge variant="default" className="bg-red-500 text-[10px]">
                          Inactive
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2 pt-2 border-t">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 h-8 text-xs"
                      onClick={() => handleEdit(template.id)}
                    >
                      <Edit className="h-3.5 w-3.5 mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 h-8 text-xs text-red-600 hover:text-red-700"
                      onClick={() => handleDelete(template.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5 mr-1" />
                      Delete
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
