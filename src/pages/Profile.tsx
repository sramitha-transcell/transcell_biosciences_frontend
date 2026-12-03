import { useMemo, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import ProfilePregen from "./profile/ProfilePregen";
import ProfileScellcare from "./profile/ProfileScellcare";
import ProfileSalesExecutive from "./profile/ProfileSalesExecutive";
import ProfileDefault from "./profile/ProfileDefault";
import { getSalesExecutiveProfile } from "@/redux/Action/action";
import type { AppDispatch } from "@/redux/store";
import type { RootState } from "@/redux/Reducer/root-reducer";

export default function Profile() {
  const dispatch = useDispatch<AppDispatch>();
  const { isSalesExecutive, profileLoading } = useSelector((state: RootState) => state.salesExecutive);
  
  // Get user role from storage
  const userRole = useMemo(() => {
    try {
      const storedUser = localStorage.getItem("auth_user") || sessionStorage.getItem("auth_user");
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        return parsedUser?.role && typeof parsedUser.role === 'object' ? parsedUser.role.code : parsedUser?.role;
      }
      return null;
    } catch (error) {
      console.error("Error parsing user from storage:", error);
      return null;
    }
  }, []);

  // Check if user is sales executive
  useEffect(() => {
    if (userRole === "SALES_EXECUTIVE" && isSalesExecutive === null) {
      dispatch(getSalesExecutiveProfile() as any);
    }
  }, [userRole, isSalesExecutive, dispatch]);

  // Route to appropriate profile page based on role
  if (userRole === "PREGEN") {
    return <ProfilePregen />;
  }
  
  if (userRole === "SCELLCARE_LEAD") {
    return <ProfileScellcare />;
  }

  if (userRole === "SALES_EXECUTIVE") {
    // Show loading while checking
    if (profileLoading || isSalesExecutive === null) {
      return (
        <div className="p-4 lg:p-8 space-y-6 animate-fade-in">
          <div className="flex items-center justify-center h-[60vh]">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="text-muted-foreground">Loading profile...</p>
            </div>
          </div>
        </div>
      );
    }
    
    // Show sales executive profile if is_sales_executive is true
    if (isSalesExecutive) {
      return <ProfileSalesExecutive />;
    }
    
    // Otherwise show default profile
    return <ProfileDefault />;
  }

  // For other roles, show default profile page
  return <ProfileDefault />;
}
