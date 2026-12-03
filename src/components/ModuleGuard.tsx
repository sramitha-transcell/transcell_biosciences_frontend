import { ReactNode, useEffect, useMemo, useRef } from "react";
import { Navigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useAuth } from "@/contexts/AuthContext";
import { listRoles } from "@/redux/Action/action";
import type { AppDispatch } from "@/redux/store";
import type { RootState } from "@/redux/Reducer/root-reducer";

interface ModuleGuardProps {
  moduleName: string;
  children: ReactNode;
}

export const ModuleGuard = ({ moduleName, children }: ModuleGuardProps) => {
  const { user } = useAuth();
  const dispatch = useDispatch<AppDispatch>();
  const { list: roles, loading } = useSelector((state: RootState) => state.role);
  const attemptedRoleScopedFetchRef = useRef(false);

  const userRole = useMemo(() => {
    try {
      const storedUser = localStorage.getItem("auth_user") || sessionStorage.getItem("auth_user");
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        const rawRole = parsedUser?.role;
        if (rawRole && typeof rawRole === "object") {
          return (rawRole.code || rawRole.name || "").toString();
        }
        return rawRole ? rawRole.toString() : undefined;
      }
      const authRole: any = user?.role;
      if (authRole && typeof authRole === "object") {
        return (authRole.code || authRole.name || "").toString();
      }
      return authRole ? authRole.toString() : undefined;
    } catch (error) {
      console.error("Failed to parse user from storage:", error);
      const authRole: any = user?.role;
      if (authRole && typeof authRole === "object") {
        return (authRole.code || authRole.name || "").toString();
      }
      return authRole ? authRole.toString() : undefined;
    }
  }, [user]);

  const matchingRole =
    (roles as any[]).find((r) => r?.code === userRole) ||
    (roles as any[]).find((r) => r?.name === userRole);
  const hasRolePermissions =
    Array.isArray((matchingRole as any)?.role_assign_module) &&
    (matchingRole as any).role_assign_module.length > 0;
  const normalizedUserRole = String(userRole || "").trim().toUpperCase();

  // Ensure role permissions are loaded/scoped for the logged-in user role.
  useEffect(() => {
    if (!userRole) return;

    // First load (empty store)
    if (!Array.isArray(roles) || roles.length === 0) {
      attemptedRoleScopedFetchRef.current = false;
      dispatch(listRoles({ role: userRole }) as any).catch((error) => {
        console.error("Failed to fetch role permissions in ModuleGuard:", error);
      });
      return;
    }

    // Role list may come from paginated Role Management and miss current role permissions.
    if ((!matchingRole || !hasRolePermissions) && !loading && !attemptedRoleScopedFetchRef.current) {
      attemptedRoleScopedFetchRef.current = true;
      dispatch(listRoles({ role: userRole }) as any).catch((error) => {
        console.error("Failed to fetch scoped role permissions in ModuleGuard:", error);
      });
      return;
    }

    // Reset when we successfully resolve the role.
    if (matchingRole && hasRolePermissions) {
      attemptedRoleScopedFetchRef.current = false;
    }
  }, [userRole, roles, matchingRole, hasRolePermissions, loading, dispatch]);

  // While loading/refreshing permissions, avoid flashing unauthorized content.
  if (!userRole || loading || !Array.isArray(roles) || roles.length === 0) {
    return null;
  }

  // Admin/Master should never be blocked by module-list pagination side effects.
  if (normalizedUserRole === "ADMIN" || normalizedUserRole === "MASTER") {
    return <>{children}</>;
  }

  // If scoped fetch already attempted and still missing role/permissions, deny access.
  if (!matchingRole || !hasRolePermissions) {
    return <Navigate to="/dashboard" replace />;
  }

  const canView = !!matchingRole?.role_assign_module?.some(
    (m: any) =>
      String(m?.module_name || "").trim().toLowerCase() === String(moduleName).trim().toLowerCase() &&
      m?.is_view === true,
  );

  if (!canView) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

