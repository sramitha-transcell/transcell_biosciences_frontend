import { Users, Stethoscope, Wallet, Users2, Package, CreditCard, Mail, MessageSquare, Map } from "lucide-react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useSelector } from "react-redux";
import type { RootState } from "@/redux/Reducer/root-reducer";

export default function Settings() {
  const { user: reduxUser } = useSelector((state: RootState) => state.auth);

  // Fallback to storage if Redux user is null
  const user = reduxUser || (() => {
    try {
      const storedUser = localStorage.getItem("auth_user") || sessionStorage.getItem("auth_user");
      return storedUser ? JSON.parse(storedUser) : null;
    } catch {
      return null;
    }
  })();

  // Extract user role
  const userRole = (() => {
    if (!user) return "";

    // Check if role is directly a string
    if (typeof user.role === 'string') {
      return user.role;
    }

    // Check if role is an object with code property
    if (user.role && typeof user.role === 'object' && 'code' in user.role) {
      return (user.role as any).code;
    }

    return "";
  })();

  const isAdminOrMaster = userRole === "ADMIN" || userRole === "MASTER";
  // Show Payment History for admin/master and all Scellcare/Pregen roles
  const canSeePaymentHistory =
    isAdminOrMaster ||
    userRole.includes("SCELLCARE") ||
    userRole.includes("PREGEN");

  return (
    <div className="p-3 sm:p-4 lg:p-8 space-y-4 sm:space-y-6 animate-fade-in">
      {/* Breadcrumb */}
      <div className="text-xs sm:text-sm text-muted-foreground">
        <span className="text-foreground font-medium">Settings</span>
      </div>

      {/* Header */}
      <div>
        <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-foreground">Settings</h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">Manage your application settings</p>
      </div>

      {/* Settings Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-6">
        {isAdminOrMaster && (
          <>
            <Link to="/settings/sales-executives">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                <CardHeader className="p-3 sm:p-4 lg:p-6">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary/10 rounded-lg flex items-center justify-center shrink-0">
                      <Users className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <CardTitle className="text-sm sm:text-base lg:text-lg">Sales Executives</CardTitle>
                      <CardDescription className="text-xs sm:text-sm">Manage sales executive profiles</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-3 sm:p-4 lg:p-6 pt-0">
                  <p className="text-xs sm:text-sm text-muted-foreground">
                    Add, edit, and manage sales executive information and details.
                  </p>
                </CardContent>
              </Card>
            </Link>

            <Link to="/settings/territory-managers">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                <CardHeader className="p-3 sm:p-4 lg:p-6">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary/10 rounded-lg flex items-center justify-center shrink-0">
                      <Map className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <CardTitle className="text-sm sm:text-base lg:text-lg">Territory Managers</CardTitle>
                      <CardDescription className="text-xs sm:text-sm">Manage territory managers</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-3 sm:p-4 lg:p-6 pt-0">
                  <p className="text-xs sm:text-sm text-muted-foreground">
                    Add, edit, and manage territory managers and their assigned sales executives.
                  </p>
                </CardContent>
              </Card>
            </Link>

            <Link to="/settings/hospitals">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                <CardHeader className="p-3 sm:p-4 lg:p-6">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary/10 rounded-lg flex items-center justify-center shrink-0">
                      <Stethoscope className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <CardTitle className="text-sm sm:text-base lg:text-lg">Hospitals</CardTitle>
                      <CardDescription className="text-xs sm:text-sm">Manage hospital profiles</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-3 sm:p-4 lg:p-6 pt-0">
                  <p className="text-xs sm:text-sm text-muted-foreground">
                    Add, edit, and manage hospital information and comprehensive details.
                  </p>
                </CardContent>
              </Card>
            </Link>

            <Link to="/settings/transvidhan-hospitals">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                <CardHeader className="p-3 sm:p-4 lg:p-6">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary/10 rounded-lg flex items-center justify-center shrink-0">
                      <Stethoscope className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <CardTitle className="text-sm sm:text-base lg:text-lg">Transvidhan Hospitals</CardTitle>
                      <CardDescription className="text-xs sm:text-sm">Manage transvidhan hospital profiles</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-3 sm:p-4 lg:p-6 pt-0">
                  <p className="text-xs sm:text-sm text-muted-foreground">
                    Add, edit, and manage transvidhan hospital information and comprehensive details.
                  </p>
                </CardContent>
              </Card>
            </Link>

            <Link to="/settings/payment-types">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                <CardHeader className="p-3 sm:p-4 lg:p-6">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary/10 rounded-lg flex items-center justify-center shrink-0">
                      <CreditCard className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <CardTitle className="text-sm sm:text-base lg:text-lg">Payment Types</CardTitle>
                      <CardDescription className="text-xs sm:text-sm">Manage payment types</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-3 sm:p-4 lg:p-6 pt-0">
                  <p className="text-xs sm:text-sm text-muted-foreground">
                    View, update, and manage payment types for Pregen, Transvidhan and procedures.
                  </p>
                </CardContent>
              </Card>
            </Link>


            <Link to="/settings/role-management">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                <CardHeader className="p-3 sm:p-4 lg:p-6">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary/10 rounded-lg flex items-center justify-center shrink-0">
                      <Users2 className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <CardTitle className="text-sm sm:text-base lg:text-lg">Role Management</CardTitle>
                      <CardDescription className="text-xs sm:text-sm">Manage and view all role assignments</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-3 sm:p-4 lg:p-6 pt-0">
                  <p className="text-xs sm:text-sm text-muted-foreground">
                    View and manage user roles, permissions, and module access.
                  </p>
                </CardContent>
              </Card>
            </Link>
          </>
        )}

        {canSeePaymentHistory && (
          <Link to="/settings/payouts">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
              <CardHeader className="p-3 sm:p-4 lg:p-6">
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary/10 rounded-lg flex items-center justify-center shrink-0">
                    <Wallet className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <CardTitle className="text-sm sm:text-base lg:text-lg">Payment History</CardTitle>
                    <CardDescription className="text-xs sm:text-sm">Manage payment transactions</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-3 sm:p-4 lg:p-6 pt-0">
                <p className="text-xs sm:text-sm text-muted-foreground">
                  View and manage all payment transactions and payout details.
                </p>
              </CardContent>
            </Card>
          </Link>
        )}

        {/* Inventory Management - Available for all roles */}
        <Link to="/settings/inventory">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
            <CardHeader className="p-3 sm:p-4 lg:p-6">
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary/10 rounded-lg flex items-center justify-center shrink-0">
                  <Package className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                </div>
                <div className="min-w-0">
                  <CardTitle className="text-sm sm:text-base lg:text-lg">Inventory Management</CardTitle>
                  <CardDescription className="text-xs sm:text-sm">Manage inventory items and feedback</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-3 sm:p-4 lg:p-6 pt-0">
              <p className="text-xs sm:text-sm text-muted-foreground">
                Add, edit, and manage inventory items, feedback, and role assignments.
              </p>
            </CardContent>
          </Card>
        </Link>

        {/* Payment Providers - Available for admin/master */}
      {isAdminOrMaster && (
          <Link to="/settings/payment-providers">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
              <CardHeader className="p-3 sm:p-4 lg:p-6">
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary/10 rounded-lg flex items-center justify-center shrink-0">
                    <CreditCard className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <CardTitle className="text-sm sm:text-base lg:text-lg">Payment Providers</CardTitle>
                    <CardDescription className="text-xs sm:text-sm">Manage payment gateway configurations</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-3 sm:p-4 lg:p-6 pt-0">
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Configure and manage payment gateway settings, API keys, and integration options.
                </p>
              </CardContent>
            </Card>
          </Link>
        )} 

        {/* Email and SMS Services - Available for admin/master */}
       {isAdminOrMaster && (
          <Link to="/settings/email-sms-services">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
              <CardHeader className="p-3 sm:p-4 lg:p-6">
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary/10 rounded-lg flex items-center justify-center shrink-0">
                    <Mail className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <CardTitle className="text-sm sm:text-base lg:text-lg">Email and SMS Services</CardTitle>
                    <CardDescription className="text-xs sm:text-sm">Manage email and SMS service configurations</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-3 sm:p-4 lg:p-6 pt-0">
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Configure email and SMS service providers, API keys, and manage templates.
                </p>
              </CardContent>
            </Card>
          </Link>
        )} 
      </div>
    </div>
  );
}
