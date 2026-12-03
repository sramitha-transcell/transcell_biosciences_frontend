import { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { useDispatch, useSelector } from "react-redux";
import { listRoles, updateRolePermissions } from "@/redux/Action/action";
import type { RootState } from "@/redux/Reducer/root-reducer";
import type { AppDispatch } from "@/redux/store";
import type { Role, RoleAssignModule } from "@/redux/Reducer/initialReducerState";
import type { RolePermissionUpdate } from "@/redux/Action/action";

export default function EditRole() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const dispatch = useDispatch<AppDispatch>();
  const roles = useSelector((state: RootState) => state.role.list) as Role[];
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [role, setRole] = useState<Role | null>(null);
  const [permissions, setPermissions] = useState<Record<string, { is_view: boolean; is_edit: boolean; is_delete: boolean }>>({});

  useEffect(() => {
    dispatch(listRoles()).catch(() => {
      toast({
        title: "Error",
        description: "Failed to load roles",
        variant: "destructive",
      });
    });
  }, [dispatch, toast]);

  useEffect(() => {
    if (roles.length > 0 && id) {
      const foundRole = roles.find((r) => r.id === id);
      if (foundRole) {
        setRole(foundRole);
        // Initialize permissions state from role data
        const perms: Record<string, { is_view: boolean; is_edit: boolean; is_delete: boolean }> = {};
        foundRole.role_assign_module.forEach((module) => {
          perms[module.module_id] = {
            is_view: module.is_view || false,
            is_edit: module.is_edit || false,
            is_delete: module.is_delete || false,
          };
        });
        setPermissions(perms);
        setLoading(false);
      } else {
        toast({
          title: "Error",
          description: "Role not found",
          variant: "destructive",
        });
        navigate("/settings/role-management");
      }
    }
  }, [roles, id, navigate, toast]);

  const handlePermissionChange = (
    moduleId: string,
    permission: "is_view" | "is_edit" | "is_delete",
    checked: boolean
  ) => {
    setPermissions((prev) => ({
      ...prev,
      [moduleId]: {
        ...prev[moduleId],
        [permission]: checked,
      },
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!role || !id) return;

    setIsSubmitting(true);

    try {
      // Build the payload array from permissions state
      const payload: RolePermissionUpdate[] = Object.entries(permissions).map(([moduleId, perms]) => ({
        module_id: moduleId,
        role_id: id,
        is_view: perms.is_view,
        is_edit: perms.is_edit,
        is_delete: perms.is_delete,
      }));

      await dispatch(updateRolePermissions(payload));
      toast({
        title: "Success",
        description: "Role permissions updated successfully",
      });
      // Refresh roles list and navigate back
      await dispatch(listRoles());
      navigate("/settings/role-management");
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update role permissions",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-3 sm:p-4 lg:p-8 flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-6 w-6 sm:h-8 sm:w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!role) {
    return null;
  }

  return (
    <div className="p-3 sm:p-4 lg:p-8 space-y-4 sm:space-y-6 animate-fade-in">
      {/* Breadcrumb */}
      <div className="text-xs sm:text-sm text-muted-foreground">
        <Link to="/settings" className="hover:text-foreground">Settings</Link> &gt;{" "}
        <Link to="/settings/role-management" className="hover:text-foreground">Role Management</Link> &gt;{" "}
        <span className="text-foreground font-medium">Edit Access Module</span>
      </div>

      {/* Header */}
      <div className="flex items-start sm:items-center gap-3 sm:gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate("/settings/role-management")} className="h-8 w-8 sm:h-10 sm:w-10 shrink-0">
          <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
        </Button>
        <div>
          <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-foreground">Edit Access Module</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Role Information Card */}
        <Card className="mb-4 sm:mb-6">
          <CardHeader className="p-3 sm:p-4 lg:p-6">
            <CardTitle className="text-base sm:text-lg lg:text-xl">{role.name}</CardTitle>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">{role.description}</p>
          </CardHeader>
        </Card>

        {/* Permissions Table */}
        <Card>
          <CardHeader className="p-3 sm:p-4 lg:p-6">
            <CardTitle className="text-sm sm:text-base lg:text-lg">Module Permissions</CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 lg:p-6 pt-0">
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs sm:text-sm font-semibold text-foreground">MODULE NAME</th>
                    <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs sm:text-sm font-semibold text-foreground">ROLE PERMISSIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {role.role_assign_module.length === 0 ? (
                    <tr>
                      <td colSpan={2} className="px-4 lg:px-6 py-6 sm:py-8 text-center text-xs sm:text-sm text-muted-foreground">
                        No modules assigned to this role
                      </td>
                    </tr>
                  ) : (
                    role.role_assign_module.map((module) => {
                      const modulePerms = permissions[module.module_id] || {
                        is_view: false,
                        is_edit: false,
                        is_delete: false,
                      };
                      return (
                        <tr key={module._id} className="border-b hover:bg-muted/30 transition-colors">
                          <td className="px-4 lg:px-6 py-3 lg:py-4">
                            <p className="font-medium text-xs sm:text-sm text-foreground">{module.module_name}</p>
                          </td>
                          <td className="px-4 lg:px-6 py-3 lg:py-4">
                            <div className="flex items-center gap-4 lg:gap-6">
                              <div className="flex items-center gap-1.5 sm:gap-2">
                                <Checkbox
                                  id={`${module.module_id}-view`}
                                  checked={modulePerms.is_view}
                                  onCheckedChange={(checked) =>
                                    handlePermissionChange(module.module_id, "is_view", checked === true)
                                  }
                                  className="h-4 w-4"
                                />
                                <label
                                  htmlFor={`${module.module_id}-view`}
                                  className="text-xs sm:text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                                >
                                  View
                                </label>
                              </div>
                              <div className="flex items-center gap-1.5 sm:gap-2">
                                <Checkbox
                                  id={`${module.module_id}-edit`}
                                  checked={modulePerms.is_edit}
                                  onCheckedChange={(checked) =>
                                    handlePermissionChange(module.module_id, "is_edit", checked === true)
                                  }
                                  className="h-4 w-4"
                                />
                                <label
                                  htmlFor={`${module.module_id}-edit`}
                                  className="text-xs sm:text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                                >
                                  Edit
                                </label>
                              </div>
                              <div className="flex items-center gap-1.5 sm:gap-2">
                                <Checkbox
                                  id={`${module.module_id}-delete`}
                                  checked={modulePerms.is_delete}
                                  onCheckedChange={(checked) =>
                                    handlePermissionChange(module.module_id, "is_delete", checked === true)
                                  }
                                  className="h-4 w-4"
                                />
                                <label
                                  htmlFor={`${module.module_id}-delete`}
                                  className="text-xs sm:text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                                >
                                  Delete
                                </label>
                              </div>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden space-y-3">
              {role.role_assign_module.length === 0 ? (
                <div className="py-6 text-center text-xs sm:text-sm text-muted-foreground">
                  No modules assigned to this role
                </div>
              ) : (
                role.role_assign_module.map((module) => {
                  const modulePerms = permissions[module.module_id] || {
                    is_view: false,
                    is_edit: false,
                    is_delete: false,
                  };
                  return (
                    <div key={module._id} className="p-3 border rounded-lg space-y-3">
                      <p className="font-medium text-sm text-foreground">{module.module_name}</p>
                      <div className="flex flex-wrap items-center gap-4">
                        <div className="flex items-center gap-1.5">
                          <Checkbox
                            id={`mobile-${module.module_id}-view`}
                            checked={modulePerms.is_view}
                            onCheckedChange={(checked) =>
                              handlePermissionChange(module.module_id, "is_view", checked === true)
                            }
                            className="h-4 w-4"
                          />
                          <label
                            htmlFor={`mobile-${module.module_id}-view`}
                            className="text-xs font-medium leading-none cursor-pointer"
                          >
                            View
                          </label>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Checkbox
                            id={`mobile-${module.module_id}-edit`}
                            checked={modulePerms.is_edit}
                            onCheckedChange={(checked) =>
                              handlePermissionChange(module.module_id, "is_edit", checked === true)
                            }
                            className="h-4 w-4"
                          />
                          <label
                            htmlFor={`mobile-${module.module_id}-edit`}
                            className="text-xs font-medium leading-none cursor-pointer"
                          >
                            Edit
                          </label>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Checkbox
                            id={`mobile-${module.module_id}-delete`}
                            checked={modulePerms.is_delete}
                            onCheckedChange={(checked) =>
                              handlePermissionChange(module.module_id, "is_delete", checked === true)
                            }
                            className="h-4 w-4"
                          />
                          <label
                            htmlFor={`mobile-${module.module_id}-delete`}
                            className="text-xs font-medium leading-none cursor-pointer"
                          >
                            Delete
                          </label>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>

        {/* Save Button */}
        <div className="flex flex-col sm:flex-row justify-end gap-2 sm:gap-4 mt-4 sm:mt-6">
          <Button type="button" variant="outline" onClick={() => navigate("/settings/role-management")} className="h-9 sm:h-10 text-sm">
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting} className="h-9 sm:h-10 text-sm">
            {isSubmitting ? (
              <span className="flex items-center gap-1.5 sm:gap-2">
                <Loader2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 animate-spin" />
                Saving...
              </span>
            ) : (
              <span className="flex items-center gap-1.5 sm:gap-2">
                <Save className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                Save Changes
              </span>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}

