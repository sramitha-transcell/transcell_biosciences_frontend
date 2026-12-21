import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { format } from "date-fns";
import { CalendarIcon, Check, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import "../index.css";
import {
  ScellCareWorkflowProvider,
  useScellCareWorkflow,
  WORKFLOW_TABS,
  type WorkflowTabKey,
} from "./scellcare/ScellCareWorkflowContext";

const ScellCareWorkflowShell = () => {
  const location = useLocation();
  const {
    id,
    navigate,
    searchParams,
    currentLead,
    isLoadingLead,
    isCompletionSynced,
    leadError,
    isScellcareLead,
    reportLink,
    remainingAmountValue,
    showRemainingPaymentDialog,
    setShowRemainingPaymentDialog,
    handleViewReportClick,
    handleDownloadAgreementClick,
    showScheduleModal,
    setShowScheduleModal,
    appointmentDate,
    setAppointmentDate,
    appointmentType,
    setAppointmentType,
    appointmentTime,
    setAppointmentTime,
    appointmentPlace,
    setAppointmentPlace,
    handleScheduleAppointment,
    showImagePreview,
    setShowImagePreview,
    imagePreviewUrl,
    visibleTabs,
    navigateToTab,
    resolveDefaultTab,
  } = useScellCareWorkflow();

  // Determine active tab from the URL path segment
  const pathSegments = location.pathname.split("/").filter(Boolean);
  const lastSegment = pathSegments[pathSegments.length - 1] as WorkflowTabKey;
  const isKnownTabRoute = WORKFLOW_TABS.some((t) => t.key === lastSegment);
  const activeTab: WorkflowTabKey = isKnownTabRoute ? lastSegment : resolveDefaultTab();

  // Redirect index route (/scellcare/workflow/:id, ?section=..., or disallowed tab route) to the resolved tab route
  useEffect(() => {
    if (!isLoadingLead && isCompletionSynced && currentLead && id) {
      const sectionParam = searchParams.get("section");
      const isTabVisibleForRole = visibleTabs.length === 0 || visibleTabs.some((t) => t.key === lastSegment);
      if (!isKnownTabRoute || sectionParam || !isTabVisibleForRole) {
        const target = resolveDefaultTab();
        navigate(`/scellcare/workflow/${id}/${target}`, { replace: true, state: location.state });
      }
    }
  }, [isLoadingLead, isCompletionSynced, currentLead, id, isKnownTabRoute, lastSegment, visibleTabs, searchParams, navigate, resolveDefaultTab]);

  // Show loading state while fetching lead data
  if (isLoadingLead || (currentLead && !isCompletionSynced)) {
    return (
      <div className="container mx-auto p-3 sm:p-4 md:p-6 flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-b-4 border-primary"></div>
          <p className="text-lg text-muted-foreground">Loading lead data...</p>
        </div>
      </div>
    );
  }

  // Show error state if failed to load
  if (leadError || !currentLead) {
    return (
      <div className="container mx-auto p-3 sm:p-4 md:p-6 flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-foreground">Failed to Load Lead</h2>
          <p className="text-muted-foreground">{leadError}</p>
          <Button onClick={() => navigate((location.state as any)?.returnTo || "/scellcare")} variant="outline">
            Back to Lead List
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-3 sm:p-4 md:p-6 space-y-4 md:space-y-6">
      <Dialog open={showRemainingPaymentDialog} onOpenChange={setShowRemainingPaymentDialog}>
        <DialogContent className="w-[95vw] max-w-md mx-auto">
          <DialogHeader>
            <DialogTitle className="text-base sm:text-lg">Payment Pending</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-xs sm:text-sm text-muted-foreground">
              Complete the remaining payment amount to view the report.
            </p>
            <p className="text-xs sm:text-sm font-semibold">
              Remaining Amount: ₹{Math.max(0, Math.round(remainingAmountValue)).toLocaleString("en-IN")}
            </p>
            <div className="flex flex-col xs:flex-row gap-2 justify-end pt-2">
              <Button
                variant="outline"
                size="sm"
                className="text-xs sm:text-sm"
                onClick={() => {
                  setShowRemainingPaymentDialog(false);
                  navigateToTab("payment");
                }}
              >
                Go to Payment
              </Button>
              <Button size="sm" className="text-xs sm:text-sm" onClick={() => setShowRemainingPaymentDialog(false)}>OK</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Sticky Header */}
      <div className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b pb-3 mb-4 -mx-3 sm:-mx-4 md:-mx-6 px-3 sm:px-4 md:px-6">
        <div className="flex flex-col gap-3 sm:gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <h1 className="text-xl sm:text-2xl md:text-3xl font-bold truncate">ScellCare Lead Workflow</h1>
                {currentLead?.client_agreement_pdf_link &&
                  (!isScellcareLead || !(currentLead as any)?.is_client_downloaded_agreement_pdf) && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleDownloadAgreementClick}
                    className="gap-1 bg-green-600 text-white hover:bg-green-700 text-xs sm:text-sm shrink-0"
                  >
                    <Download className="h-3 w-3 sm:h-4 sm:w-4" />
                    <span className="hidden xs:inline">Download</span> Agreement
                  </Button>
                )}
              </div>
              <div className="grid grid-cols-1 xs:grid-cols-2 md:flex md:flex-wrap gap-x-4 gap-y-1 text-xs sm:text-sm">
                <span className="text-muted-foreground truncate"><strong>Mother:</strong> {currentLead?.mother_name}</span>
                <span className="text-muted-foreground truncate"><strong>Email:</strong> {currentLead?.email || "N/A"}</span>
                <span className="text-muted-foreground"><strong>Mobile:</strong> {currentLead?.mobile_number || "N/A"}</span>
                <span className="text-muted-foreground truncate"><strong>Client ID:</strong> {currentLead?.client_unique_id}</span>
              </div>
            </div>
            <div className="flex flex-row sm:flex-col md:flex-row gap-2 w-full sm:w-auto">
              {reportLink &&
                (!isScellcareLead || !(currentLead as any)?.is_client_downloaded_technical_report) && (
                <Button
                  variant="secondary"
                  onClick={handleViewReportClick}
                  className="flex-1 sm:flex-none sm:w-full md:w-auto text-xs sm:text-sm"
                  size="sm"
                >
                  View Report
                </Button>
              )}
              <Button
                variant="outline"
                onClick={() => navigate((location.state as any)?.returnTo || "/scellcare")}
                className="flex-1 sm:flex-none sm:w-full md:w-auto text-xs sm:text-sm"
                size="sm"
              >
                Back to List
              </Button>
            </div>
          </div>

          {/* Workflow Section Tabs */}
          {visibleTabs.length > 0 && (
            <Tabs value={activeTab} onValueChange={(val) => navigateToTab(val as WorkflowTabKey)} className="w-full">
              <div className="flex justify-start overflow-x-auto pb-1">
                <TabsList className="inline-flex w-fit !justify-start h-auto p-1 gap-1">
                  {visibleTabs.map((tab: { key: WorkflowTabKey; label: string; completed: boolean }) => (
                    <TabsTrigger
                      key={tab.key}
                      value={tab.key}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm whitespace-nowrap"
                    >
                      <span>{tab.label}</span>
                      {tab.completed && <Check className="h-3.5 w-3.5 text-green-600 shrink-0" />}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </div>
            </Tabs>
          )}
        </div>
      </div>

      {/* Active Section Screen */}
      <Outlet />

      {/* Schedule Appointment Modal */}
      <Dialog open={showScheduleModal} onOpenChange={setShowScheduleModal}>
        <DialogContent className="w-[95vw] max-w-md mx-auto">
          <DialogHeader>
            <DialogTitle className="text-base sm:text-lg">Schedule Appointment</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 sm:space-y-4 pt-3 sm:pt-4">
            <div className="space-y-2">
              <Label className="text-xs sm:text-sm">Appointment Date <span className="text-red-500">*</span></Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm" className="w-full justify-start h-9 text-xs sm:text-sm">
                    <CalendarIcon className="mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                    {appointmentDate ? format(appointmentDate, "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={appointmentDate}
                    onSelect={setAppointmentDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label className="text-xs sm:text-sm">Appointment Type <span className="text-red-500">*</span></Label>
              <Select value={appointmentType} onValueChange={setAppointmentType}>
                <SelectTrigger className="h-9 text-xs sm:text-sm">
                  <SelectValue placeholder="Select appointment type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="in-person">In Person</SelectItem>
                  <SelectItem value="on-call">On a Call</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 xs:grid-cols-2 gap-3 sm:gap-4">
              <div className="space-y-2">
                <Label className="text-xs sm:text-sm">Time <span className="text-red-500">*</span></Label>
                <Input
                  type="time"
                  value={appointmentTime}
                  onChange={(e) => setAppointmentTime(e.target.value)}
                  className="h-9 text-xs sm:text-sm"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-xs sm:text-sm">Place <span className="text-red-500">*</span></Label>
                <Input
                  value={appointmentPlace}
                  onChange={(e) => setAppointmentPlace(e.target.value)}
                  placeholder="Enter meeting place"
                  className="h-9 text-xs sm:text-sm"
                />
              </div>
            </div>

            <div className="flex flex-col xs:flex-row gap-2">
              <Button variant="outline" size="sm" onClick={() => setShowScheduleModal(false)} className="flex-1 text-xs sm:text-sm">
                Cancel
              </Button>
              <Button onClick={handleScheduleAppointment} size="sm" className="flex-1 text-xs sm:text-sm">
                Schedule
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Image Preview Modal */}
      <Dialog open={showImagePreview} onOpenChange={setShowImagePreview}>
        <DialogContent className="w-[95vw] sm:w-full max-w-2xl p-0 bg-white rounded-lg flex flex-col items-center justify-center" style={{ maxHeight: '95vh', height: 'auto', overflow: 'visible' }}>
          <div className="w-full flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 px-3 sm:px-4 pt-3 sm:pt-4">
            <DialogTitle className="text-base sm:text-lg">Document Preview</DialogTitle>
            <div className="flex gap-2 items-start w-full sm:w-auto">
              <Button
                onClick={() => window.open(imagePreviewUrl || '', '_blank')}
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
          <div className="flex justify-center items-center w-full p-3 sm:p-4" style={{ minHeight: '200px', maxHeight: '70vh' }}>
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
                  style={{ display: 'block', margin: '0 auto', background: '#f8f8f8' }}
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
};

const ScellCareWorkflow = () => (
  <ScellCareWorkflowProvider>
    <ScellCareWorkflowShell />
  </ScellCareWorkflowProvider>
);

export default ScellCareWorkflow;
