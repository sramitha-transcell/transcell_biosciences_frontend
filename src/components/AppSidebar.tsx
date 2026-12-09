import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { LayoutDashboard, Microscope, FlaskConical, Stethoscope, LogOut, User, Settings, UserCircle, CreditCard } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { useDispatch, useSelector } from "react-redux";
import { listRoles } from "@/redux/Action/action";
import type { AppDispatch } from "@/redux/store";
import type { RootState } from "@/redux/Reducer/root-reducer";
import TranscellLogo from "@/assets/TranscellBiosciencesLogo.JPG";

// Map of module names from API to navigation items
const allNavItems = [
  {
    path: "/dashboard",
    icon: LayoutDashboard,
    label: "Dashboard",
    moduleName: "Dashboard",
  },
  {
    path: "/scellcare",
    icon: Microscope,
    label: "ScellCare",
    moduleName: "Scellcare",
  },
  {
    path: "/pregen",
    icon: FlaskConical,
    label: "Pregen",
    moduleName: "Pregen",
  },
  {
    path: "/transvidhan",
    icon: Stethoscope,
    label: "TransVidhan",
    moduleName: "TransVidhan",
    children: [
      {
        path: "/transvidhan",
        label: "Cryo-P",
      },
      {
        path: "/transvidhan/mesen",
        label: "Mesen",
      },
      {
        path: "/transvidhan/procedure",
        label: "Procedure",
      },
      // {
      //   path: "/transvidhan/enrollments",
      //   label: "Enrollments",
      // },
    ],
  },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const collapsed = state === "collapsed";
  const dispatch = useDispatch<AppDispatch>();
  const { list: roles, loading: rolesLoading } = useSelector((state: RootState) => state.role);

  // Get role from localStorage
  const userRole = useMemo(() => {
    try {
      const storedUser = localStorage.getItem("auth_user") || sessionStorage.getItem("auth_user");
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        return parsedUser?.role;
      }
      return user?.role;
    } catch (error) {
      console.error("Failed to parse user from storage:", error);
      return user?.role;
    }
  }, [user]);

  // Fetch role permissions
  useEffect(() => {
    if (userRole) {
      dispatch(listRoles({ role: userRole }) as any).catch((error) => {
        console.error("Failed to fetch role permissions:", error);
      });
    }
  }, [userRole, dispatch]);

  // Cache module permissions for the currently logged-in user's role.
  // This prevents Settings pages (Role Management) from overwriting `state.role.list`
  // and accidentally changing sidebar visibility.
  const [cachedModulePermissions, setCachedModulePermissions] = useState<Record<string, boolean>>({});
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const [profileImgFailed, setProfileImgFailed] = useState(false);

  useEffect(() => {
    // reset when user/image changes
    setProfileImgFailed(false);
  }, [user?.profile_image]);

  useEffect(() => {
    if (!userRole || !Array.isArray(roles) || roles.length === 0) return;

    // Try to find the matching role in the current list. Depending on API payload,
    // role code is typically "ADMIN", "PREGEN", etc.
    const matchingRole =
      (roles as any[]).find((r) => r?.code === userRole) ||
      (roles as any[]).find((r) => r?.name === userRole);

    if (!matchingRole?.role_assign_module) return;

    const permissions: Record<string, boolean> = {};
    matchingRole.role_assign_module.forEach((module: any) => {
      permissions[module.module_name] = module.is_view === true;
    });

    setCachedModulePermissions(permissions);
  }, [roles, userRole]);

  // Auto-expand groups when a child route is active
  useEffect(() => {
    allNavItems.forEach((item) => {
      const hasChildren = Array.isArray((item as any).children) && (item as any).children.length > 0;
      if (!hasChildren) return;

      const children = (item as any).children as { path: string; label: string }[];
      const matchesChild = children.some((child) => location.pathname.startsWith(child.path));

      if (matchesChild) {
        setExpandedGroups((prev) =>
          prev[item.path] ? prev : { ...prev, [item.path]: true }
        );
      }
    });
  }, [location.pathname]);

  // Filter nav items based on permissions - only show items where is_view is true
  const navItems = useMemo(() => {
    const filtered = allNavItems.filter((item) => {
      if (!item.moduleName) {
        // If no moduleName is specified, show by default (for backward compatibility)
        return true;
      }
      // Check if the module has view permission
      return cachedModulePermissions[item.moduleName] === true;
    });

    // Add Payments for ACCOUNTS role
    if (userRole === "ACCOUNTS" || userRole === "Accounts") {
      filtered.push({
        path: "/payments",
        icon: CreditCard,
        label: "Payments",
        moduleName: undefined, // No module check needed
      });
    }

    return filtered;
  }, [cachedModulePermissions, userRole]);

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
    navigate("/auth");
  };

  // console.log("user",user);

  return (
    <Sidebar collapsible="icon" className="z-50 overflow-x-hidden bg-[#69000e]">
      <SidebarContent className="bg-[#69000e]">
        {/* Logo Section */}
        <div className="h-16 flex items-center px-4 border-b border-sidebar-border">
          <div className="flex items-center gap-3 w-full">
            <div
              className={cn(
                "flex items-center justify-center flex-shrink-0 rounded-lg overflow-hidden bg-white",
                collapsed ? "w-7 h-7" : "w-8 h-8",
              )}
            >
              <img
                src={TranscellLogo}
                alt="Transcell Biosciences"
                className="h-full w-full object-contain"
              />
            </div>
            {!collapsed && (
              <span className="text-sidebar-foreground font-semibold truncate">
                Transcell Biosciences
              </span>
            )}
          </div>
        </div>

        {/* Navigation */}
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const Icon = item.icon;
                const hasChildren = Array.isArray((item as any).children) && (item as any).children.length > 0;
                const isGroupActive =
                  location.pathname === item.path ||
                  (hasChildren &&
                    (item as any).children.some(
                      (child: { path: string }) => location.pathname.startsWith(child.path)
                    ));
                const isExpanded = !!expandedGroups[item.path];

                if (hasChildren) {
                  const children = (item as any).children as { path: string; label: string }[];

                  return (
                    <SidebarMenuItem key={item.path}>
                      <SidebarMenuButton
                        asChild
                        isActive={isGroupActive}
                        tooltip={collapsed ? item.label : undefined}
                        className="text-white/80 hover:bg-white/15 hover:text-white data-[active=true]:bg-white data-[active=true]:text-[#69000e] data-[active=true]:font-semibold data-[active=true]:shadow-sm"
                        onClick={() =>
                          setExpandedGroups((prev) => ({
                            ...prev,
                            [item.path]: !prev[item.path],
                          }))
                        }
                      >
                        <NavLink to={item.path}>
                          <Icon className="h-4 w-4" />
                          <span>{item.label}</span>
                        </NavLink>
                      </SidebarMenuButton>

                      {!collapsed && isExpanded && (
                        <SidebarMenu className="mt-1 space-y-1 pl-5 border-l border-sidebar-border/60 overflow-x-hidden">
                          {children.map((child) => {
                            const isChildActive = location.pathname === child.path;
                            return (
                              <SidebarMenuItem key={child.path}>
                                <SidebarMenuButton
                                  asChild
                                  isActive={isChildActive}
                                  tooltip={undefined}
                                  className="text-white/80 hover:bg-white/15 hover:text-white data-[active=true]:bg-white data-[active=true]:text-[#69000e] data-[active=true]:font-semibold data-[active=true]:shadow-sm"
                                >
                                  <NavLink to={child.path}>
                                    <span className="text-xs">{child.label}</span>
                                  </NavLink>
                                </SidebarMenuButton>
                              </SidebarMenuItem>
                            );
                          })}
                        </SidebarMenu>
                      )}
                    </SidebarMenuItem>
                  );
                }

                const isActive =
                  location.pathname === item.path ||
                  location.pathname.startsWith(`${item.path}/`);

                return (
                  <SidebarMenuItem key={item.path}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      tooltip={collapsed ? item.label : undefined}
                      className="text-white/80 hover:bg-white/15 hover:text-white data-[active=true]:bg-white data-[active=true]:text-[#69000e] data-[active=true]:font-semibold data-[active=true]:shadow-sm"
                    >
                      <NavLink to={item.path}>
                        <Icon className="h-4 w-4" />
                        <span>{item.label}</span>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Footer with User Profile */}
      <SidebarFooter className="border-t border-sidebar-border bg-[#69000e]">
        {(() => {
          const isProfileActive =
            location.pathname === "/profile" ||
            location.pathname.startsWith("/profile/");
          const isSettingsActive =
            location.pathname === "/settings" ||
            location.pathname.startsWith("/settings/");

          return (
            <>
              <div
                className={cn(
                  "flex items-center gap-3 px-3 py-2 cursor-pointer transition-colors rounded-md",
                  isProfileActive
                    ? "bg-white text-[#69000e] shadow-sm"
                    : "hover:bg-white/15",
                  collapsed && "justify-center px-2 gap-0"
                )}
                onClick={() => navigate("/profile")}
              >
                <div
                  className={cn(
                    "h-9 w-9 rounded-full overflow-hidden flex items-center justify-center flex-shrink-0 ring-1",
                    isProfileActive
                      ? "bg-[#69000e]/10 ring-[#69000e]/20"
                      : "bg-sidebar-accent ring-sidebar-border"
                  )}
                >
                  {user?.profile_image && !profileImgFailed ? (
                    <img
                      src={user.profile_image}
                      alt="Profile"
                      className="h-full w-full object-cover"
                      onError={() => setProfileImgFailed(true)}
                    />
                  ) : (
                    <User
                      className={cn(
                        "h-4 w-4",
                        isProfileActive ? "text-[#69000e]" : "text-sidebar-foreground"
                      )}
                    />
                  )}
                </div>
                {!collapsed && user && (
                  <div className="flex-1 min-w-0">
                    <p
                      className={cn(
                        "text-sm font-medium truncate",
                        isProfileActive ? "text-[#69000e] font-semibold" : "text-sidebar-foreground"
                      )}
                    >
                      {user.name || user.email || "User"}
                    </p>
                    <p
                      className={cn(
                        "text-xs truncate",
                        isProfileActive ? "text-[#69000e]/80" : "text-sidebar-foreground/70"
                      )}
                    >
                      {user.role || "User"}
                    </p>
                  </div>
                )}
              </div>
              <Button
                variant="ghost"
                className={cn(
                  "w-full justify-start transition-colors",
                  isSettingsActive
                    ? "bg-white text-[#69000e] font-semibold shadow-sm hover:bg-white hover:text-[#69000e]"
                    : "text-white/80 hover:bg-white/15 hover:text-white",
                  collapsed && "justify-center px-2"
                )}
                onClick={() => navigate("/settings")}
              >
                <Settings className="h-4 w-4" />
                {!collapsed && <span className="ml-2">Settings</span>}
              </Button>
              <Button
                variant="ghost"
                className={cn(
                  "w-full justify-start text-white/80 hover:bg-white/15 hover:text-white active:bg-white active:text-[#69000e] transition-colors",
                  collapsed && "justify-center px-2"
                )}
                onClick={handleLogout}
              >
                <LogOut className="h-4 w-4" />
                {!collapsed && <span className="ml-2">Logout</span>}
              </Button>
            </>
          );
        })()}
      </SidebarFooter>
    </Sidebar>
  );
}
