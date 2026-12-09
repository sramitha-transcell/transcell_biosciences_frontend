import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { useAuth } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { ModuleGuard } from "@/components/ModuleGuard";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import ScellCare from "./pages/ScellCare";
import CreateLead from "./pages/CreateLead";
import BulkUpload from "./pages/BulkUpload";
import ViewLead from "./pages/ViewLead";
import ScellCareWorkflow from "./pages/ScellCareWorkflow";
import TelecallingSection from "./pages/scellcare/TelecallingSection";
import PackageSection from "./pages/scellcare/PackageSection";
import PaymentSection from "./pages/scellcare/PaymentSection";
import DocumentsSection from "./pages/scellcare/DocumentsSection";
import ParamedicSection from "./pages/scellcare/ParamedicSection";
import SampleCollectionSection from "./pages/scellcare/SampleCollectionSection";
import TechnicalProcessingSection from "./pages/scellcare/TechnicalProcessingSection";
import EditPayment from "./pages/scellcare/EditPayment";
import Pregen from "./pages/Pregen";
import PregenWorkflowLayout from "./pages/pregen/PregenWorkflowLayout";
import ClientEnrollment from "./pages/pregen/ClientEnrollment";
import ClientDetailsView from "./pages/pregen/ClientDetailsView";
import Payment from "./pages/pregen/Payment";
import HealthCheck from "./pages/pregen/HealthCheck";
import DetailedMedicalHistory from "./pages/pregen/DetailedMedicalHistory";
import ConsentForm from "./pages/pregen/ConsentForm";
import BulkUploadPregen from "./pages/pregen/BulkUploadPregen";
import SampleCollection from "./pages/pregen/SampleCollection";
import OmicsData from "./pages/pregen/OmicsData";
import ReportGeneration from "./pages/pregen/ReportGeneration";
import TransVidhan from "./pages/TransVidhan";
import TransvidhanEnrollments from "./pages/transvidhan/TransvidhanEnrollments";
import BulkUploadTransvidhan from "./pages/transvidhan/BulkUploadTransvidhan";
import TransvidhanProcedure from "./pages/transvidhan/TransvidhanProcedure";
import PatientEnrollment from "./pages/transvidhan/PatientEnrollment";
import DonorSelection from "./pages/transvidhan/DonorSelection";
import WorkOrdersPayment from "./pages/transvidhan/WorkOrdersPayment";
import SampleTracking from "./pages/transvidhan/SampleTracking";
import SampleProcessing from "./pages/transvidhan/SampleProcessing";
import ProductShipment from "./pages/transvidhan/ProductShipment";
import ThreeStepPayment from "./pages/transvidhan/TransvidhanPayment";
import ThreeStepSampleReceived from "./pages/transvidhan/TransvidhanSampleReceived";
import ThreeStepProductRetrieval from "./pages/transvidhan/TransvidhanProductRetrieval";
import FollowUp1 from "./pages/transvidhan/FollowUp1";
import ProcedurePayment from "./pages/transvidhan/procedure/ProcedurePayment";
import ProcedureSampleReceived from "./pages/transvidhan/procedure/ProcedureSampleReceived";
import ProcedureProductRetrieval from "./pages/transvidhan/procedure/ProcedureProductRetrieval";
import ProcedureView from "./pages/transvidhan/procedure/ProcedureView";
import ProcedureEdit from "./pages/transvidhan/procedure/ProcedureEdit";
import MesenList from "./pages/transvidhan/mesen/MesenList";
import MesenCreate from "./pages/transvidhan/mesen/MesenCreate";
import MesenView from "./pages/transvidhan/mesen/MesenView";
import MesenEdit from "./pages/transvidhan/mesen/MesenEdit";
import MesenPayment from "./pages/transvidhan/mesen/MesenPayment";
import BulkUploadMesen from "./pages/transvidhan/mesen/BulkUploadMesen";
import FollowUp2 from "./pages/transvidhan/FollowUp2";
import FollowUp3 from "./pages/transvidhan/FollowUp3";
import PatientView from "./pages/transvidhan/PatientView";
import EnrollmentView from "./pages/transvidhan/EnrollmentView";
import PatientEdit from "./pages/transvidhan/PatientEdit";
import Auth from "./pages/Auth";
import LoginMethod from "./pages/LoginMethod";
import OTPVerify from "./pages/OTPVerify";
import NotFound from "./pages/NotFound";
import Settings from "./pages/Settings";
import ListTerritoryManager from "./pages/settings/TerritoryManager/ListTerritoryManager";
import CreateTerritoryManager from "./pages/settings/TerritoryManager/CreateTerritoryManager";
import EditTerritoryManager from "./pages/settings/TerritoryManager/EditTerritoryManager";
import ViewTerritoryManager from "./pages/settings/TerritoryManager/ViewTerritoryManager";
import SalesExecutives from "./pages/settings/SalesExecutives";
import CreateSalesExecutive from "./pages/settings/CreateSalesExecutive";
import EditSalesExecutive from "./pages/settings/EditSalesExecutive";
import BulkUploadSalesExecutive from "./pages/settings/BulkUploadSalesExecutive";
import ViewSalesExecutive from "./pages/settings/ViewSalesExecutive";
import Hospitals from "./pages/settings/Hospitals";
import CreateHospital from "./pages/settings/CreateHospital";
import BulkUploadHospital from "./pages/settings/BulkUploadHospital";
import ViewHospital from "./pages/settings/ViewHospital";
import EditHospital from "./pages/settings/EditHospital";
import TransvidhanHospitals from "./pages/settings/transvidhan_hospitals/TransvidhanHospitals";
import CreateTransvidhanHospital from "./pages/settings/transvidhan_hospitals/CreateTransvidhanHospital";
import BulkUploadTransvidhanHospital from "./pages/settings/transvidhan_hospitals/BulkUploadTransvidhanHospital";
import ViewTransvidhanHospital from "./pages/settings/transvidhan_hospitals/ViewTransvidhanHospital";
import EditTransvidhanHospital from "./pages/settings/transvidhan_hospitals/EditTransvidhanHospital";
import Payouts from "./pages/settings/Payouts";
import ViewPayout from "./pages/settings/ViewPayout";
import RoleManagement from "./pages/settings/RoleManagement";
import EditRole from "./pages/settings/EditRole";
import EditUser from "./pages/settings/EditUser";
import ViewUser from "./pages/settings/ViewUser";
import CreateUser from "./pages/settings/CreateUser";
import Inventory from "./pages/settings/Inventory";
import CreateInventory from "./pages/settings/CreateInventory";
import EditInventory from "./pages/settings/EditInventory";
import ViewInventory from "./pages/settings/ViewInventory";
import PaymentProviders from "./pages/settings/PaymentProviders";
import PaymentTypes from "./pages/settings/payment_types/PaymentTypes";
import ViewPaymentType from "./pages/settings/payment_types/ViewPaymentType";
import EditPaymentType from "./pages/settings/payment_types/EditPaymentType";
import EmailSmsServices from "./pages/settings/email_sms_services/EmailSmsServices";
import ConfigureProvider from "./pages/settings/email_sms_services/ConfigureProvider";
import CreateEditTemplate from "./pages/settings/email_sms_services/CreateEditTemplate";
import ClientAgreementForm from "./pages/scellcare/ClientAgreementForm";
import Profile from "./pages/Profile";
import ProfilePregen from "./pages/profile/ProfilePregen";
import ProfilePregenEdit from "./pages/profile/ProfilePregenEdit";
import ProfileScellcare from "./pages/profile/ProfileScellcare";
import CallLead from "./pages/scellcare/CallLead";
import Notifications from "./pages/Notifications";

const queryClient = new QueryClient();

const RootRedirect = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return <Navigate to={isAuthenticated ? "/dashboard" : "/auth"} replace />;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<RootRedirect />} />
            <Route path="/auth" element={<LoginMethod />} />
            <Route element={<ProtectedRoute />}>
              <Route element={<Layout />}>
                <Route
                  path="/dashboard"
                  element={
                    <ModuleGuard moduleName="Dashboard">
                      <Dashboard />
                    </ModuleGuard>
                  }
                />
                <Route path="/profile" element={<Profile />} />
                <Route path="/profile/pregen" element={<ProfilePregen />} />
                <Route path="/profile/pregen/edit" element={<ProfilePregenEdit />} />
                <Route path="/profile/scellcare" element={<ProfileScellcare />} />
                <Route path="/notifications" element={<Notifications />} />
                <Route
                  path="/scellcare"
                  element={
                    <ModuleGuard moduleName="Scellcare">
                      <ScellCare />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/scellcare/create"
                  element={
                    <ModuleGuard moduleName="Scellcare">
                      <CreateLead />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/scellcare/bulk-upload"
                  element={
                    <ModuleGuard moduleName="Scellcare">
                      <BulkUpload />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/scellcare/view/:id"
                  element={
                    <ModuleGuard moduleName="Scellcare">
                      <ViewLead />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/scellcare/workflow/:id/edit-payment"
                  element={
                    <ModuleGuard moduleName="Scellcare">
                      <EditPayment />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/scellcare/workflow/:id"
                  element={
                    <ModuleGuard moduleName="Scellcare">
                      <ScellCareWorkflow />
                    </ModuleGuard>
                  }
                >
                  <Route index element={null} />
                  <Route path="telecalling" element={<TelecallingSection />} />
                  <Route path="package" element={<PackageSection />} />
                  <Route path="payment" element={<PaymentSection />} />
                  <Route path="paramedic" element={<ParamedicSection />} />
                  <Route path="sample-collection" element={<SampleCollectionSection />} />
                  <Route path="documents" element={<DocumentsSection />} />
                  <Route path="technical-processing" element={<TechnicalProcessingSection />} />
                </Route>
                  <Route
                    path="/scellcare/workflow/:id/agreement"
                    element={
                      <ModuleGuard moduleName="Scellcare">
                        <ClientAgreementForm />
                      </ModuleGuard>
                    }
                  />
                <Route
                  path="/scellcare/call/:id"
                  element={
                    <ModuleGuard moduleName="Scellcare">
                      <CallLead />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/scellcare/edit/:id"
                  element={
                    <ModuleGuard moduleName="Scellcare">
                      <CreateLead />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/pregen"
                  element={
                    <ModuleGuard moduleName="Pregen">
                      <Pregen />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/pregen/bulk-upload"
                  element={
                    <ModuleGuard moduleName="Pregen">
                      <BulkUploadPregen />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/pregen/client-details"
                  element={
                    <ModuleGuard moduleName="Pregen">
                      <ClientDetailsView />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/pregen/workflow/:id"
                  element={
                    <ModuleGuard moduleName="Pregen">
                      <PregenWorkflowLayout />
                    </ModuleGuard>
                  }
                >
                  <Route path="client-details" element={<ClientDetailsView />} />
                  <Route path="enrollment" element={<ClientEnrollment />} />
                  <Route path="payment" element={<Payment />} />
                  <Route path="health-check" element={<HealthCheck />} />
                  <Route path="detailed-medical-history" element={<DetailedMedicalHistory />} />
                  <Route path="sample-collection" element={<SampleCollection />} />
                  <Route path="report" element={<ReportGeneration />} />
                </Route>
                <Route
                  path="/pregen/enrollment"
                  element={
                    <ModuleGuard moduleName="Pregen">
                      <ClientEnrollment />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/pregen/enrollment/edit"
                  element={
                    <ModuleGuard moduleName="Pregen">
                      <ClientEnrollment />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/pregen/payment"
                  element={
                    <ModuleGuard moduleName="Pregen">
                      <Payment />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/pregen/health-check"
                  element={
                    <ModuleGuard moduleName="Pregen">
                      <HealthCheck />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/pregen/detailed-medical-history"
                  element={
                    <ModuleGuard moduleName="Pregen">
                      <DetailedMedicalHistory />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/pregen/consent"
                  element={
                    <ModuleGuard moduleName="Pregen">
                      <ConsentForm />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/pregen/sample-collection"
                  element={
                    <ModuleGuard moduleName="Pregen">
                      <SampleCollection />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/pregen/omics-data"
                  element={
                    <ModuleGuard moduleName="Pregen">
                      <OmicsData />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/pregen/report"
                  element={
                    <ModuleGuard moduleName="Pregen">
                      <ReportGeneration />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/transvidhan"
                  element={
                    <ModuleGuard moduleName="TransVidhan">
                      <TransVidhan />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/transvidhan/enrollments"
                  element={
                    <ModuleGuard moduleName="TransVidhan">
                      <TransvidhanEnrollments />
                    </ModuleGuard>
                  }
                />
                
                <Route
                  path="/transvidhan/bulk-upload"
                  element={
                    <ModuleGuard moduleName="TransVidhan">
                      <BulkUploadTransvidhan />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/transvidhan/mesen"
                  element={
                    <ModuleGuard moduleName="TransVidhan">
                      <MesenList />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/transvidhan/procedure"
                  element={
                    <ModuleGuard moduleName="TransVidhan">
                      <TransvidhanProcedure />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/transvidhan/procedure/view/:id"
                  element={
                    <ModuleGuard moduleName="TransVidhan">
                      <ProcedureView />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/transvidhan/procedure/edit/:id"
                  element={
                    <ModuleGuard moduleName="TransVidhan">
                      <ProcedureEdit />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/transvidhan/procedure/workflow/payment/:id"
                  element={
                    <ModuleGuard moduleName="TransVidhan">
                      <ProcedurePayment />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/transvidhan/procedure/workflow/sample-received/:id"
                  element={
                    <ModuleGuard moduleName="TransVidhan">
                      <ProcedureSampleReceived />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/transvidhan/procedure/workflow/product-retrieval/:id"
                  element={
                    <ModuleGuard moduleName="TransVidhan">
                      <ProcedureProductRetrieval />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/transvidhan/mesen/bulk-upload"
                  element={
                    <ModuleGuard moduleName="TransVidhan">
                      <BulkUploadMesen />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/transvidhan/mesen/create"
                  element={
                    <ModuleGuard moduleName="TransVidhan">
                      <MesenCreate />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/transvidhan/mesen/view/:id"
                  element={
                    <ModuleGuard moduleName="TransVidhan">
                      <MesenView />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/transvidhan/mesen/workflow/payment/:id"
                  element={
                    <ModuleGuard moduleName="TransVidhan">
                      <MesenPayment />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/transvidhan/mesen/edit/:id"
                  element={
                    <ModuleGuard moduleName="TransVidhan">
                      <MesenEdit />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/transvidhan/patient-enrollment"
                  element={
                    <ModuleGuard moduleName="TransVidhan">
                      <PatientEnrollment />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/transvidhan/patient-enrollment/:id"
                  element={
                    <ModuleGuard moduleName="TransVidhan">
                      <PatientEnrollment />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/transvidhan/enrollment-view/:id"
                  element={
                    <ModuleGuard moduleName="TransVidhan">
                      <EnrollmentView />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/transvidhan/donor-selection/:id"
                  element={
                    <ModuleGuard moduleName="TransVidhan">
                      <DonorSelection />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/transvidhan/work-orders/:id"
                  element={
                    <ModuleGuard moduleName="TransVidhan">
                      <WorkOrdersPayment />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/transvidhan/sample-tracking/:id"
                  element={
                    <ModuleGuard moduleName="TransVidhan">
                      <SampleTracking />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/transvidhan/sample-processing/:id"
                  element={
                    <ModuleGuard moduleName="TransVidhan">
                      <SampleProcessing />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/transvidhan/product-shipment/:id"
                  element={
                    <ModuleGuard moduleName="TransVidhan">
                      <ProductShipment />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/transvidhan/follow-up-1/:id"
                  element={
                    <ModuleGuard moduleName="TransVidhan">
                      <FollowUp1 />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/transvidhan/follow-up-2/:id"
                  element={
                    <ModuleGuard moduleName="TransVidhan">
                      <FollowUp2 />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/transvidhan/follow-up-3/:id"
                  element={
                    <ModuleGuard moduleName="TransVidhan">
                      <FollowUp3 />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/transvidhan/workflow/payment/:id"
                  element={
                    <ModuleGuard moduleName="TransVidhan">
                      <ThreeStepPayment />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/transvidhan/workflow/sample-received/:id"
                  element={
                    <ModuleGuard moduleName="TransVidhan">
                      <ThreeStepSampleReceived />
                    </ModuleGuard>
                  }
                />
                <Route
                  path="/transvidhan/workflow/product-retrieval/:id"
                  element={
                    <ModuleGuard moduleName="TransVidhan">
                      <ThreeStepProductRetrieval />
                    </ModuleGuard>
                  }
                />
                <Route path="/transvidhan/patient-view/:id" element={<PatientView />} />
                <Route path="/transvidhan/patient-edit/:id" element={<PatientEdit />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/settings/territory-managers" element={<ListTerritoryManager />} />
                <Route path="/settings/territory-managers/create" element={<CreateTerritoryManager />} />
                <Route path="/settings/territory-managers/:id/edit" element={<EditTerritoryManager />} />
                <Route path="/settings/territory-managers/:id/view" element={<ViewTerritoryManager />} />
                <Route path="/settings/sales-executives" element={<SalesExecutives />} />
                <Route path="/settings/sales-executives/create" element={<CreateSalesExecutive />} />
                <Route
                  path="/settings/sales-executives/bulk-upload"
                  element={<BulkUploadSalesExecutive />}
                />
                <Route path="/settings/sales-executives/view/:id" element={<ViewSalesExecutive />} />
                <Route path="/settings/sales-executives/edit/:id" element={<EditSalesExecutive />} />
                <Route path="/settings/hospitals" element={<Hospitals />} />
                <Route path="/settings/hospitals/create" element={<CreateHospital />} />
                <Route path="/settings/hospitals/bulk-upload" element={<BulkUploadHospital />} />
                <Route path="/settings/hospitals/view/:id" element={<ViewHospital />} />
                <Route path="/settings/hospitals/edit/:id" element={<EditHospital />} />
                <Route path="/settings/transvidhan-hospitals" element={<TransvidhanHospitals />} />
                <Route path="/settings/transvidhan-hospitals/create" element={<CreateTransvidhanHospital />} />
                <Route path="/settings/transvidhan-hospitals/bulk-upload" element={<BulkUploadTransvidhanHospital />} />
                <Route path="/settings/transvidhan-hospitals/view/:id" element={<ViewTransvidhanHospital />} />
                <Route path="/settings/transvidhan-hospitals/edit/:id" element={<EditTransvidhanHospital />} />
                <Route path="/settings/payouts" element={<Payouts />} />
                <Route path="/settings/payouts/view/:id" element={<ViewPayout />} />
                <Route path="/payments" element={<Payouts />} />
                <Route path="/settings/role-management" element={<RoleManagement />} />
                <Route path="/settings/role-management/edit/:id" element={<EditRole />} />
                <Route
                  path="/settings/role-management/users/create"
                  element={<CreateUser />}
                />
                <Route
                  path="/settings/role-management/users/edit/:id"
                  element={<EditUser />}
                />
                <Route
                  path="/settings/role-management/users/view/:id"
                  element={<ViewUser />}
                />
                <Route path="/settings/inventory" element={<Inventory />} />
                <Route path="/settings/inventory/create" element={<CreateInventory />} />
                <Route path="/settings/inventory/view/:id" element={<ViewInventory />} />
                <Route path="/settings/inventory/edit/:id" element={<EditInventory />} />
                <Route path="/settings/payment-providers" element={<PaymentProviders />} />
                <Route path="/settings/payment-types" element={<PaymentTypes />} />
                <Route path="/settings/payment-types/view/:id" element={<ViewPaymentType />} />
                <Route path="/settings/payment-types/edit/:id" element={<EditPaymentType />} />
                <Route path="/settings/email-sms-services" element={<EmailSmsServices />} />
                <Route
                  path="/settings/email-sms-services/sms-configuration"
                  element={<EmailSmsServices />}
                />
                <Route
                  path="/settings/email-sms-services/templates"
                  element={<EmailSmsServices />}
                />
                <Route
                  path="/settings/email-sms-services/email/configure/:code"
                  element={<ConfigureProvider />}
                />
                <Route
                  path="/settings/email-sms-services/sms/configure/:code"
                  element={<ConfigureProvider />}
                />
                <Route
                  path="/settings/email-sms-services/templates/create"
                  element={<CreateEditTemplate />}
                />
                <Route
                  path="/settings/email-sms-services/templates/edit/:id"
                  element={<CreateEditTemplate />}
                />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
