import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/redux/store";
import { getTransvidanCase } from "@/redux/Action/action";
import { ArrowLeft, User, FileText, Calendar, MapPin, Phone, Mail, Building, Stethoscope, CheckCircle2, Clock, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { AddressDisplay } from "@/components/AddressDisplay";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

export default function CaseView() {
  const navigate = useNavigate();
  const { id: caseId } = useParams<{ id: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const { selected: caseData, detailsLoading } = useSelector(
    (state: RootState) => state.transvidan
  );

  useEffect(() => {
    if (caseId) {
      dispatch(getTransvidanCase(caseId));
    }
  }, [dispatch, caseId]);

  // Define workflow stages in order
  const workflowStages = [
    { key: "patient-enrollment", label: "Patient Enrollment" },
    { key: "donor-selection", label: "Donor Selection" },
    { key: "work-orders", label: "Work Orders & Payment" },
    { key: "sample-tracking", label: "Sample Collection & Tracking" },
    { key: "sample-processing", label: "Sample Processing" },
    { key: "product-shipment", label: "Product Shipment & Application" },
    { key: "follow-up-1", label: "1st Follow-up" },
    { key: "follow-up-2", label: "2nd Follow-up" },
    { key: "follow-up-3", label: "3rd Follow-up (Final)" },
  ];

  // Determine current stage index from enrollment_step
  const getCurrentStageIndex = () => {
    if (!caseData?.enrollment_step) return 0;
    return workflowStages.findIndex(stage => stage.key === caseData.enrollment_step);
  };

  const currentStageIndex = getCurrentStageIndex();
  const progressPercentage = ((currentStageIndex + 1) / workflowStages.length) * 100;

  // Dynamic timeline stages based on case data
  const timelineStages = workflowStages.map((stage, index) => {
    const isCompleted = index < currentStageIndex;
    const isActive = index === currentStageIndex;
    const isPending = index > currentStageIndex;
    
    return {
      id: index + 1,
      title: stage.label,
      date: isCompleted ? caseData?.updatedAt?.split('T')[0] || "-" : "-",
      status: isCompleted ? "completed" : isActive ? "in-progress" : "pending",
      link: `/transvidhan/${stage.key.replace('-', '')}/${caseId}`,
    };
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 className="h-5 w-5 text-green-600" />;
      case "in-progress":
        return <Clock className="h-5 w-5 text-blue-600" />;
      default:
        return <Circle className="h-5 w-5 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-green-100 text-green-800 border-green-200">Completed</Badge>;
      case "in-progress":
        return <Badge className="bg-blue-100 text-blue-800 border-blue-200">In Progress</Badge>;
      default:
        return <Badge variant="outline">Pending</Badge>;
    }
  };

  if (detailsLoading || !caseData) {
    return (
      <div className="min-h-screen p-4 lg:p-8 space-y-6 animate-fade-in">
        <div className="text-center py-12">
          <p className="text-muted-foreground">Loading case details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 lg:p-8 space-y-6 animate-fade-in">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/transvidhan">TransVidhan</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbItem>
            <BreadcrumbPage>Case View</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate("/transvidhan")}
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
            Case #{caseData.id}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {caseData.first_name} {caseData.last_name} • {caseData.status}
          </p>
        </div>
      </div>

      {/* Progress Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Overall Progress</span>
            <span className="text-sm font-normal text-muted-foreground">
              {currentStageIndex + 1} of {workflowStages.length} stages
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Progress value={progressPercentage} className="h-2" />
          <p className="text-sm text-muted-foreground mt-2">
            Current Stage: {workflowStages[currentStageIndex]?.label}
          </p>
        </CardContent>
      </Card>

      {/* Patient Details */}
      <Card>
        <CardHeader>
          <CardTitle>Patient Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Patient Name</p>
                  <p className="font-semibold">
                    {caseData.first_name} {caseData.middle_name} {caseData.last_name}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center">
                  <Calendar className="h-5 w-5 text-secondary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Date of Birth</p>
                  <p className="font-semibold">
                    {caseData.date_of_birth ? new Date(caseData.date_of_birth).toLocaleDateString() : "-"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                  <span className="text-sm font-medium">Age</span>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Age</p>
                  <p className="font-semibold">{caseData.age} years</p>
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                  <span className="text-sm font-medium">G</span>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Gender</p>
                  <p className="font-semibold">{caseData.gender || "-"}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Contact Number</p>
                  <p className="font-semibold">{caseData.mobile_number}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Email Address</p>
                  <p className="font-semibold">{caseData.email}</p>
                </div>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
              <MapPin className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-muted-foreground">Address</p>
              <AddressDisplay address={caseData.address} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Timeline */}
      <Card>
        <CardHeader>
          <CardTitle>Case Timeline</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {timelineStages.map((stage, index) => (
              <div key={stage.id} className="flex items-start gap-4">
                <div className="flex-shrink-0 mt-1">
                  {getStatusIcon(stage.status)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-medium text-foreground">{stage.title}</h3>
                    <div className="flex items-center gap-2">
                      {getStatusBadge(stage.status)}
                      {stage.link && (
                        <Link to={stage.link}>
                          <Button variant="outline" size="sm">
                            View Details
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {stage.date && stage.date !== "-" ? `Completed: ${stage.date}` : 
                     stage.status === "in-progress" ? "In Progress" : "Pending"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
