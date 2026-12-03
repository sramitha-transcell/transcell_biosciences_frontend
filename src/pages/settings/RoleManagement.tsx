import { useState, useEffect, useMemo, useRef } from "react";
import { Search, Edit, Loader2, Users2, User, X, Eye, Plus } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DataTablePagination, type PaginationInfo } from "@/components/DataTablePagination";
import { useToast } from "@/hooks/use-toast";
import { useDispatch, useSelector } from "react-redux";
import { listRoles, listUsers, updateRoleStatus } from "@/redux/Action/action";
import type { RootState } from "@/redux/Reducer/root-reducer";
import type { AppDispatch } from "@/redux/store";
import type { Role, UserListItem } from "@/redux/Reducer/initialReducerState";
import { useAuth } from "@/contexts/AuthContext";
import { apiCall } from "@/redux/http";

export default function RoleManagement() {
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedRoleSearch, setDebouncedRoleSearch] = useState("");
  const [userSearchQuery, setUserSearchQuery] = useState("");
  const [debouncedUserSearch, setDebouncedUserSearch] = useState("");
  const location = useLocation();
  const initialTab = (location.state as any)?.activeTab || "roles";
  const [activeTab, setActiveTab] = useState(initialTab);
  const [rolesPage, setRolesPage] = useState(1);
  const [rolesPerPage, setRolesPerPage] = useState(10);
  const [usersPage, setUsersPage] = useState(1);
  const [usersPerPage, setUsersPerPage] = useState(10);
  const [updatingRoleId, setUpdatingRoleId] = useState<string | null>(null);
  const [updatingUserId, setUpdatingUserId] = useState<number | null>(null);
  const roleSearchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const userSearchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const roles = useSelector((state: RootState) => state.role.list) as Role[];
  const rolesLoading = useSelector((state: RootState) => state.role.loading);
  const rolesError = useSelector((state: RootState) => state.role.error);
  const rolesPagination = useSelector((state: RootState) => state.role.pagination);
  const users = useSelector((state: RootState) => state.user.list) as UserListItem[];
  const usersLoading = useSelector((state: RootState) => state.user.loading);
  const usersError = useSelector((state: RootState) => state.user.error);
  const usersPagination = useSelector((state: RootState) => state.user.pagination);
  const { toast } = useToast();
  const { user: authUser } = useAuth();

  const canEditUsers = useMemo(() => {
    const role = (authUser?.role || "").toString().toUpperCase();
    if (role.includes("SCELLCARE") || role.includes("PREGEN")) return false;
    return role === "ADMIN" || role === "MASTER";
  }, [authUser?.role]);
  const canManageRoles = canEditUsers;

  const handleRoleStatusToggle = async (roleId: string, nextActive: boolean) => {
    if (!canManageRoles || updatingRoleId) return;
    try {
      setUpdatingRoleId(roleId);
      await dispatch(updateRoleStatus(roleId, nextActive) as any);
      toast({
        title: "Success",
        description: `Role ${nextActive ? "activated" : "deactivated"} successfully`,
      });
      await dispatch(
        listRoles({
          page_no: rolesPage,
          per_page: rolesPerPage,
          search: debouncedRoleSearch || undefined,
        }) as any
      );
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.message || "Failed to update role status",
        variant: "destructive",
      });
    } finally {
      setUpdatingRoleId(null);
    }
  };

  const handleUserStatusToggle = async (userId: number, nextActive: boolean) => {
    if (!canEditUsers || updatingUserId) return;
    try {
      setUpdatingUserId(userId);
      await apiCall(`/user/${userId}/update`, {
        method: "POST",
        body: JSON.stringify({ is_active: nextActive }),
      });
      toast({
        title: "Success",
        description: `User ${nextActive ? "activated" : "deactivated"} successfully`,
      });
      await dispatch(
        listUsers({
          page_no: usersPage,
          per_page: usersPerPage,
          search: debouncedUserSearch || undefined,
        }) as any
      );
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.message || "Failed to update user status",
        variant: "destructive",
      });
    } finally {
      setUpdatingUserId(null);
    }
  };

  // Debounce role search query
  useEffect(() => {
    if (roleSearchTimeoutRef.current) {
      clearTimeout(roleSearchTimeoutRef.current);
    }
    roleSearchTimeoutRef.current = setTimeout(() => {
      setDebouncedRoleSearch(searchQuery);
    }, 500);
    return () => {
      if (roleSearchTimeoutRef.current) {
        clearTimeout(roleSearchTimeoutRef.current);
      }
    };
  }, [searchQuery]);

  // Fetch roles with search param
  useEffect(() => {
    dispatch(listRoles({ 
      page_no: rolesPage, 
      per_page: rolesPerPage,
      search: debouncedRoleSearch || undefined,
    })).catch(() => {
      // Error handled via toast
    });
  }, [dispatch, rolesPage, rolesPerPage, debouncedRoleSearch]);

  // Debounce user search query
  useEffect(() => {
    if (userSearchTimeoutRef.current) {
      clearTimeout(userSearchTimeoutRef.current);
    }
    userSearchTimeoutRef.current = setTimeout(() => {
      setDebouncedUserSearch(userSearchQuery);
    }, 500);
    return () => {
      if (userSearchTimeoutRef.current) {
        clearTimeout(userSearchTimeoutRef.current);
      }
    };
  }, [userSearchQuery]);

  useEffect(() => {
    if (activeTab === "users") {
      dispatch(
        listUsers({
          page_no: usersPage,
          per_page: usersPerPage,
          search: debouncedUserSearch || undefined,
        })
      ).catch(() => {
        // Error handled via toast
      });
    }
  }, [dispatch, activeTab, usersPage, usersPerPage, debouncedUserSearch]);

  // Reset to page 1 when search changes
  useEffect(() => {
    setRolesPage(1);
  }, [debouncedRoleSearch]);

  useEffect(() => {
    setUsersPage(1);
  }, [debouncedUserSearch]);

  useEffect(() => {
    if (rolesError) {
      toast({ title: "Error", description: rolesError, variant: "destructive" });
    }
  }, [rolesError, toast]);

  useEffect(() => {
    if (usersError) {
      toast({ title: "Error", description: usersError, variant: "destructive" });
    }
  }, [usersError, toast]);

  // Use roles from API directly for Roles tab (no hiding)
  const filteredRoles = roles;

  const formatPermissions = (role: Role): string[] => {
    const permissions: string[] = [];
    role.role_assign_module.forEach((module) => {
      const perms: string[] = [];
      if (module.is_view) perms.push("View");
      if (module.is_edit) perms.push("Edit");
      if (module.is_delete) perms.push("Delete");
      if (perms.length > 0) {
        permissions.push(`${module.module_name} - ${perms.join(", ")}`);
      }
    });
    return permissions;
  };

  const getModuleCount = (role: Role): number => {
    return role.role_assign_module.filter(
      (module) => module.is_view || module.is_edit || module.is_delete
    ).length;
  };

  // Server-side search is handled by API, so we use users directly
  const filteredUsers = users;

  // Convert pagination format for DataTablePagination component
  const rolesPaginationInfo: PaginationInfo | null = useMemo(() => {
    if (!rolesPagination) return null;
    return {
      page_no: rolesPagination.page,
      per_page: rolesPagination.limit,
      total_rows: rolesPagination.total,
      total_pages: rolesPagination.totalPages,
    };
  }, [rolesPagination]);

  const usersPaginationInfo: PaginationInfo | null = useMemo(() => {
    if (!usersPagination) return null;
    return {
      page_no: usersPagination.page,
      per_page: usersPagination.limit,
      total_rows: usersPagination.total,
      total_pages: usersPagination.totalPages,
    };
  }, [usersPagination]);

  return (
    <div className="p-3 sm:p-4 lg:p-8 space-y-4 sm:space-y-6 animate-fade-in">
      {/* Breadcrumb */}
      <div className="text-xs sm:text-sm text-muted-foreground">
        <Link to="/settings" className="hover:text-foreground">Settings</Link> &gt;{" "}
        <span className="text-foreground font-medium">Role Management</span>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <div className="flex items-center gap-2 sm:gap-3 mb-1 sm:mb-2">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary/10 rounded-lg flex items-center justify-center shrink-0">
              <Users2 className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-foreground">Role Management</h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">Manage and view all role assignments and users</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 h-auto">
          <TabsTrigger value="roles" className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm py-2 sm:py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <Users2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            Roles
          </TabsTrigger>
          <TabsTrigger value="users" className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm py-2 sm:py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <User className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            Users
          </TabsTrigger>
        </TabsList>

        {/* Roles Tab */}
        <TabsContent value="roles" className="space-y-3 sm:space-y-4 mt-4 sm:mt-6">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by role name, code, or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-10 h-9 sm:h-10 text-sm"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-red-500 hover:text-red-600 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Loading State */}
          {rolesLoading ? (
            <div className="flex items-center justify-center py-8 sm:py-12">
              <Loader2 className="h-6 w-6 sm:h-8 sm:w-8 animate-spin text-primary" />
            </div>
          ) : filteredRoles.length === 0 ? (
            <Card>
              <CardContent className="p-6 sm:p-12 text-center">
                <Users2 className="h-10 w-10 sm:h-12 sm:w-12 mx-auto text-muted-foreground mb-3 sm:mb-4" />
                <h3 className="text-base sm:text-lg font-semibold mb-2">No roles found</h3>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  {debouncedRoleSearch ? "Try adjusting your search criteria" : "No roles available"}
                </p>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <Card className="overflow-hidden">
                  <CardContent className="p-0">
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-primary/10 border-b">
                          <tr>
                            <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs sm:text-sm font-semibold text-foreground">ROLE NAME</th>
                            <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs sm:text-sm font-semibold text-foreground">ROLE PERMISSIONS</th>
                            <th className="px-4 lg:px-6 py-3 lg:py-4 text-center text-xs sm:text-sm font-semibold text-foreground">MODULES ALLOWED</th>
                            <th className="px-4 lg:px-6 py-3 lg:py-4 text-center text-xs sm:text-sm font-semibold text-foreground">USERS USING</th>
                            <th className="px-4 lg:px-6 py-3 lg:py-4 text-center text-xs sm:text-sm font-semibold text-foreground">STATUS</th>
                            <th className="px-4 lg:px-6 py-3 lg:py-4 text-center text-xs sm:text-sm font-semibold text-foreground">ACTIONS</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredRoles.map((role) => {
                            const permissions = formatPermissions(role);
                            const moduleCount = getModuleCount(role);
                            return (
                              <tr key={role.id} className="border-b hover:bg-muted/30 transition-colors">
                                <td className="px-4 lg:px-6 py-3 lg:py-4">
                                  <div>
                                    <p className="font-medium text-xs sm:text-sm text-foreground">{role.name}</p>
                                    <p className="text-[10px] sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">{role.description}</p>
                                  </div>
                                </td>
                                <td className="px-4 lg:px-6 py-3 lg:py-4">
                                  <div className="flex flex-col gap-0.5 sm:gap-1 max-w-md">
                                    {permissions.length > 0 ? (
                                      permissions.map((perm, idx) => (
                                        <span key={idx} className="text-[10px] sm:text-sm text-muted-foreground">
                                          {perm}
                                        </span>
                                      ))
                                    ) : (
                                      <span className="text-[10px] sm:text-sm text-muted-foreground">No permissions assigned</span>
                                    )}
                                  </div>
                                </td>
                                <td className="px-4 lg:px-6 py-3 lg:py-4 text-center">
                                  <Badge variant="outline" className="font-medium text-xs">
                                    {moduleCount}
                                  </Badge>
                                </td>
                                <td className="px-4 lg:px-6 py-3 lg:py-4 text-center">
                                  <Badge variant="outline" className="font-medium text-xs">
                                    {role.user_count}
                                  </Badge>
                                </td>
                                <td className="px-4 lg:px-6 py-3 lg:py-4 text-center">
                                  <div className="flex items-center justify-center gap-2">
                                    <Switch
                                      checked={!!role.is_active}
                                      onCheckedChange={(checked) => handleRoleStatusToggle(role.id, checked)}
                                      disabled={!canManageRoles || updatingRoleId === role.id}
                                    />
                                    <span className="text-xs text-muted-foreground min-w-[56px] text-left">
                                      {role.is_active ? "Active" : "Inactive"}
                                    </span>
                                  </div>
                                </td>
                                <td className="px-4 lg:px-6 py-3 lg:py-4">
                                  <div className="flex items-center justify-center">
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="h-7 w-7 sm:h-8 sm:w-8 p-0"
                                      onClick={() => navigate(`/settings/role-management/edit/${role.id}`)}
                                    >
                                      <Edit className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                                    </Button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                    <DataTablePagination
                      pagination={rolesPaginationInfo}
                      onPageChange={setRolesPage}
                      onPerPageChange={(perPage) => {
                        setRolesPerPage(perPage);
                        setRolesPage(1);
                      }}
                    />
                  </CardContent>
                </Card>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden space-y-3">
                {filteredRoles.map((role) => {
                  const permissions = formatPermissions(role);
                  const moduleCount = getModuleCount(role);
                  return (
                    <Card key={role.id}>
                      <CardContent className="p-3 sm:p-4 space-y-3 sm:space-y-4">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-sm sm:text-base text-foreground">{role.name}</h3>
                            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">{role.description}</p>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 sm:h-8 sm:w-8 p-0 shrink-0"
                            onClick={() => navigate(`/settings/role-management/edit/${role.id}`)}
                          >
                            <Edit className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                          </Button>
                        </div>

                        <div className="space-y-2">
                          <div>
                            <p className="text-[10px] sm:text-xs font-medium text-muted-foreground mb-1">ROLE PERMISSIONS</p>
                            <div className="space-y-0.5 sm:space-y-1">
                              {permissions.length > 0 ? (
                                permissions.map((perm, idx) => (
                                  <p key={idx} className="text-xs sm:text-sm text-muted-foreground">
                                    {perm}
                                  </p>
                                ))
                              ) : (
                                <p className="text-xs sm:text-sm text-muted-foreground">No permissions assigned</p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t">
                            <div>
                              <p className="text-[10px] sm:text-xs font-medium text-muted-foreground mb-1">MODULES ALLOWED</p>
                              <Badge variant="outline" className="font-medium text-xs">
                                {moduleCount}
                              </Badge>
                            </div>
                            <div>
                              <p className="text-[10px] sm:text-xs font-medium text-muted-foreground mb-1">USERS USING</p>
                              <Badge variant="outline" className="font-medium text-xs">
                                {role.user_count}
                              </Badge>
                            </div>
                            <div>
                              <p className="text-[10px] sm:text-xs font-medium text-muted-foreground mb-1">STATUS</p>
                              <div className="flex items-center gap-2">
                                <Switch
                                  checked={!!role.is_active}
                                  onCheckedChange={(checked) => handleRoleStatusToggle(role.id, checked)}
                                  disabled={!canManageRoles || updatingRoleId === role.id}
                                />
                                <span className="text-xs text-muted-foreground">
                                  {role.is_active ? "Active" : "Inactive"}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
              {/* Mobile Pagination for Roles */}
              {rolesPaginationInfo && (
                <Card className="md:hidden">
                  <CardContent className="p-0">
                    <DataTablePagination
                      pagination={rolesPaginationInfo}
                      onPageChange={setRolesPage}
                      onPerPageChange={(perPage) => {
                        setRolesPerPage(perPage);
                        setRolesPage(1);
                      }}
                    />
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </TabsContent>

        {/* Users Tab */}
        <TabsContent value="users" className="space-y-3 sm:space-y-4 mt-4 sm:mt-6">
          {/* Search + Add User */}
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, email, username, or role..."
                value={userSearchQuery}
                onChange={(e) => setUserSearchQuery(e.target.value)}
                className="pl-10 pr-10 h-9 sm:h-10 text-sm"
              />
              {userSearchQuery && (
                <button
                  type="button"
                  onClick={() => setUserSearchQuery("")}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-red-500 hover:text-red-600 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            {canEditUsers && (
              <Button
                type="button"
                className="w-full sm:w-auto"
                onClick={() =>
                  navigate("/settings/role-management/users/create", {
                    state: { fromUsersTab: true },
                  })
                }
              >
                <Plus className="h-4 w-4 mr-2" />
                Add User
              </Button>
            )}
          </div>

          {/* Loading State */}
          {usersLoading ? (
            <div className="flex items-center justify-center py-8 sm:py-12">
              <Loader2 className="h-6 w-6 sm:h-8 sm:w-8 animate-spin text-primary" />
            </div>
          ) : filteredUsers.length === 0 ? (
            <Card>
              <CardContent className="p-6 sm:p-12 text-center">
                <User className="h-10 w-10 sm:h-12 sm:w-12 mx-auto text-muted-foreground mb-3 sm:mb-4" />
                <h3 className="text-base sm:text-lg font-semibold mb-2">No users found</h3>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  {debouncedUserSearch ? "Try adjusting your search criteria" : "No users available"}
                </p>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <Card className="overflow-hidden">
                  <CardContent className="p-0">
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-primary/10 border-b">
                          <tr>
                            <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs sm:text-sm font-semibold text-foreground">NAME</th>
                            <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs sm:text-sm font-semibold text-foreground">EMAIL</th>
                            <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs sm:text-sm font-semibold text-foreground">MOBILE</th>
                            {/* <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs sm:text-sm font-semibold text-foreground">USERNAME</th> */}
                            <th className="px-4 lg:px-6 py-3 lg:py-4 text-center text-xs sm:text-sm font-semibold text-foreground">ROLE</th>
                            <th className="px-4 lg:px-6 py-3 lg:py-4 text-center text-xs sm:text-sm font-semibold text-foreground">STATUS</th>
                            <th className="px-4 lg:px-6 py-3 lg:py-4 text-center text-xs sm:text-sm font-semibold text-foreground">ACTIONS</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredUsers.map((user) => {
                            const roleCode = (user.role?.code || user.role?.name || "").toString().toUpperCase();
                            // Only lock editing for core PREGEN / SCELLCARE roles, not technical variants
                            const isPregenOrScellcare = roleCode === "PREGEN" || roleCode === "SCELLCARE";
                            return (
                              <tr key={user.id} className="border-b hover:bg-muted/30 transition-colors">
                                <td className="px-4 lg:px-6 py-3 lg:py-4">
                                  <p className="font-medium text-xs sm:text-sm text-foreground">
                                    {user.first_name} {user.last_name}
                                  </p>
                                </td>
                                <td className="px-4 lg:px-6 py-3 lg:py-4">
                                  <p className="text-xs sm:text-sm text-muted-foreground">{user.email}</p>
                                </td>
                                <td className="px-4 lg:px-6 py-3 lg:py-4">
                                  <p className="text-xs sm:text-sm text-muted-foreground">{user.mobile_number}</p>
                                </td>
                                {/* <td className="px-4 lg:px-6 py-3 lg:py-4">
                                  <p className="text-xs sm:text-sm text-muted-foreground">{user.user_name}</p>
                                </td> */}
                                <td className="px-4 lg:px-6 py-3 lg:py-4 text-center">
                                  <Badge variant="outline" className="font-medium text-xs">
                                    { user.role?.code || "N/A"}
                                  </Badge>
                                </td>
                                <td className="px-4 lg:px-6 py-3 lg:py-4 text-center">
                                  <Switch
                                    checked={user.is_active}
                                    onCheckedChange={(checked) => handleUserStatusToggle(user.id, checked)}
                                    disabled={!canEditUsers || isPregenOrScellcare || updatingUserId === user.id}
                                    className="scale-90 data-[state=checked]:bg-green-500 data-[state=unchecked]:bg-red-500"
                                  />
                                </td>
                                <td className="px-4 lg:px-6 py-3 lg:py-4 text-center">
                                  <div className="flex items-center justify-center gap-2">
                                    <Button
                                      type="button"
                                      variant="outline"
                                      size="sm"
                                      onClick={() =>
                                        navigate(`/settings/role-management/users/view/${user.id}`, {
                                          state: { user, fromUsersTab: true },
                                        })
                                      }
                                      className="h-8 px-2.5"
                                      aria-label="View user"
                                    >
                                      <Eye className="h-3.5 w-3.5" />
                                    </Button>
                                    {canEditUsers && !isPregenOrScellcare && (
                                      <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() =>
                                          navigate(`/settings/role-management/users/edit/${user.id}`, {
                                            state: { user, fromUsersTab: true },
                                          })
                                        }
                                        className="h-8 px-2.5"
                                        aria-label="Edit user"
                                      >
                                        <Edit className="h-3.5 w-3.5" />
                                      </Button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                    <DataTablePagination
                      pagination={usersPaginationInfo}
                      onPageChange={setUsersPage}
                      onPerPageChange={(perPage) => {
                        setUsersPerPage(perPage);
                        setUsersPage(1);
                      }}
                    />
                  </CardContent>
                </Card>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden space-y-3">
                {filteredUsers.map((user) => {
                  const roleCode = (user.role?.code || user.role?.name || "").toString().toUpperCase();
                  const isPregenOrScellcare = roleCode === "PREGEN" || roleCode === "SCELLCARE";
                  return (
                    <Card key={user.id}>
                      <CardContent className="p-3 sm:p-4 space-y-2 sm:space-y-3">
                        <div>
                          <h3 className="font-semibold text-sm sm:text-base text-foreground">
                            {user.first_name} {user.last_name}
                          </h3>
                          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1 break-all">{user.email}</p>
                        </div>

                        <div className="space-y-1.5 sm:space-y-2 pt-2 border-t">
                          <div className="flex items-center justify-between">
                            <p className="text-[10px] sm:text-xs font-medium text-muted-foreground">MOBILE</p>
                            <p className="text-xs sm:text-sm text-foreground">{user.mobile_number}</p>
                          </div>
                          <div className="flex items-center justify-between">
                            <p className="text-[10px] sm:text-xs font-medium text-muted-foreground">USERNAME</p>
                            <p className="text-xs sm:text-sm text-foreground">{user.user_name}</p>
                          </div>
                          <div className="flex items-center justify-between">
                            <p className="text-[10px] sm:text-xs font-medium text-muted-foreground">ROLE</p>
                            <Badge variant="outline" className="font-medium text-xs">
                              {user.role?.name || user.role?.code || "N/A"}
                            </Badge>
                          </div>
                          <div className="flex items-center justify-between">
                            <p className="text-[10px] sm:text-xs font-medium text-muted-foreground">STATUS</p>
                            <Switch
                              checked={user.is_active}
                              onCheckedChange={(checked) => handleUserStatusToggle(user.id, checked)}
                              disabled={!canEditUsers || isPregenOrScellcare || updatingUserId === user.id}
                              className="scale-90 data-[state=checked]:bg-green-500 data-[state=unchecked]:bg-red-500"
                            />
                          </div>
                        </div>

                        <div className="pt-2 border-t flex justify-end gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              navigate(`/settings/role-management/users/view/${user.id}`, {
                                state: { user, fromUsersTab: true },
                              })
                            }
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            View
                          </Button>
                          {canEditUsers && !isPregenOrScellcare && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                navigate(`/settings/role-management/users/edit/${user.id}`, {
                                  state: { user, fromUsersTab: true },
                                })
                              }
                            >
                              <Edit className="h-4 w-4 mr-2" />
                              Edit
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
              {/* Mobile Pagination for Users */}
              {usersPaginationInfo && (
                <Card className="md:hidden">
                  <CardContent className="p-0">
                    <DataTablePagination
                      pagination={usersPaginationInfo}
                      onPageChange={setUsersPage}
                      onPerPageChange={(perPage) => {
                        setUsersPerPage(perPage);
                        setUsersPage(1);
                      }}
                    />
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </TabsContent>
      </Tabs>

    </div>
  );
}

