import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import EmailConfiguration from "./EmailConfiguration";
import SMSConfiguration from "./SMSConfiguration";
import EmailSmsTemplates from "./EmailSmsTemplates";

export default function EmailSmsServices() {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Determine active tab from URL or default to email
  const getActiveTab = () => {
    if (location.pathname.includes("/sms-configuration")) return "sms";
    if (location.pathname.includes("/templates")) return "templates";
    return "email";
  };

  const [activeTab, setActiveTab] = useState(getActiveTab());

  useEffect(() => {
    setActiveTab(getActiveTab());
  }, [location.pathname]);

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    if (value === "email") {
      navigate("/settings/email-sms-services");
    } else if (value === "sms") {
      navigate("/settings/email-sms-services/sms-configuration");
    } else if (value === "templates") {
      navigate("/settings/email-sms-services/templates");
    }
  };

  return (
    <div className="p-3 sm:p-4 lg:p-6 space-y-3 sm:space-y-4 animate-fade-in">
      {/* Breadcrumb */}
      <div className="text-xs sm:text-sm text-muted-foreground">
        <Link to="/settings" className="hover:text-foreground">Settings</Link> &gt;{" "}
        <span className="text-foreground font-medium">Email and SMS Services</span>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-3 h-auto">
          <TabsTrigger value="email" className="text-xs sm:text-sm px-1 sm:px-3 py-1.5 sm:py-2">
            <span className="hidden sm:inline">Email Configuration</span>
            <span className="sm:hidden">Email</span>
          </TabsTrigger>
          <TabsTrigger value="sms" className="text-xs sm:text-sm px-1 sm:px-3 py-1.5 sm:py-2">
            <span className="hidden sm:inline">SMS Configuration</span>
            <span className="sm:hidden">SMS</span>
          </TabsTrigger>
          <TabsTrigger value="templates" className="text-xs sm:text-sm px-1 sm:px-3 py-1.5 sm:py-2">
            <span className="hidden sm:inline">Email/SMS Templates</span>
            <span className="sm:hidden">Templates</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="email" className="mt-3 sm:mt-4">
          <EmailConfiguration />
        </TabsContent>

        <TabsContent value="sms" className="mt-3 sm:mt-4">
          <SMSConfiguration />
        </TabsContent>

        <TabsContent value="templates" className="mt-3 sm:mt-4">
          <EmailSmsTemplates />
        </TabsContent>
      </Tabs>
    </div>
  );
}
