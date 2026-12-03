import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Loader2, Save, X, Eye, EyeOff } from "lucide-react";
import { useDispatch } from "react-redux";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { createUser, listRoles } from "@/redux/Action/action";
import type { AppDispatch } from "@/redux/store";

type CreateUserForm = {
  first_name: string;
  last_name: string;
  user_name: string;
  email: string;
  mobile_number: string;
  password: string;
  roleCode: string;
};

type SimpleRole = { id: string; code: string; name: string };

const extractRoleItems = (res: any): any[] => {
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  if (Array.isArray(res?.data?.rows)) return res.data.rows;
  if (Array.isArray(res?.data?.items)) return res.data.items;
  if (Array.isArray(res?.data?.result)) return res.data.result;
  return [];
};

export default function CreateUser() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch<AppDispatch>();
  const { toast } = useToast();

  // Hide PREGEN and SCELLCARE_LEAD only while creating users
  const hiddenRoleCodesForCreate = useMemo(
    () => new Set<string>(["PREGEN", "SCELLCARE_LEAD"]),
    [],
  );

  const [form, setForm] = useState<CreateUserForm>({
    first_name: "",
    last_name: "",
    user_name: "",
    email: "",
    mobile_number: "",
    password: "",
    roleCode: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [roles, setRoles] = useState<SimpleRole[]>([]);
  const [loadingRoles, setLoadingRoles] = useState(false);

  const handleBackToUsersTab = () => {
    navigate("/settings/role-management", { state: { activeTab: "users" } });
  };

  const updateField = (key: keyof CreateUserForm, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  useEffect(() => {
    let cancelled = false;
    const loadRoles = async () => {
      try {
        setLoadingRoles(true);
        const res: any = await (dispatch(
          listRoles({ page_no: 1, per_page: -1 } as any) as any,
        ) as Promise<any>);

        const items = extractRoleItems(res);
        const rolesMap = new Map<string, SimpleRole>();

        items.forEach((item: any) => {
          const r = item?.role ?? item;
          const code = (r?.code ?? r?.name ?? "").toString();
          if (!code) return;
          const upper = code.toUpperCase();
          if (hiddenRoleCodesForCreate.has(upper)) return;

          if (!rolesMap.has(upper)) {
            rolesMap.set(upper, {
              id: String(r?.id ?? item?.role_id ?? ""),
              code: code,
              name: String(r?.name ?? r?.code ?? r?.role ?? code),
            });
          }
        });

        const roleList = Array.from(rolesMap.values()).filter((r) => r.id);
        if (!cancelled) setRoles(roleList.sort((a, b) => a.name.localeCompare(b.name)));
      } catch (e: any) {
        if (!cancelled) {
          toast({
            title: "Failed to load roles",
            description: e?.message || "Unable to load roles for user creation.",
            variant: "destructive",
          });
        }
      } finally {
        if (!cancelled) setLoadingRoles(false);
      }
    };
    loadRoles();
    return () => {
      cancelled = true;
    };
  }, [dispatch, hiddenRoleCodesForCreate, toast]);

  const onSave = async () => {
    const nextErrors: Record<string, string> = {};
    if (!form.first_name.trim()) nextErrors.first_name = "First name is required";
    if (!form.last_name.trim()) nextErrors.last_name = "Last name is required";
    if (!form.user_name.trim()) nextErrors.user_name = "Username is required";
    if (!form.email.trim()) {
      nextErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = "Please enter a valid email address";
    }
    if (!form.password.trim()) nextErrors.password = "Password is required";
    if (!form.roleCode) nextErrors.roleCode = "Role is required";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast({
        title: "Missing fields",
        description: "Please fill all required fields.",
        variant: "destructive",
      });
      return;
    }

    const selected = roles.find((r) => r.code === form.roleCode);
    if (!selected) {
      toast({
        title: "Invalid role",
        description: "Please select a valid role.",
        variant: "destructive",
      });
      return;
    }

    try {
      setSaving(true);
      const payload: any = {
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        email: form.email.trim(),
        user_name: form.user_name.trim(),
        mobile_number: form.mobile_number ? `+91${form.mobile_number.trim()}` : "",
        password: form.password,
        role: {
          id: selected.id,
          code: selected.code,
          name: selected.name,
        },
      };

      const res: any = await (dispatch(createUser(payload) as any) as Promise<any>);
      if (res?.meta?.status === false) throw new Error(res?.meta?.message || "Failed to create user");

      toast({
        title: "User created",
        description: res?.meta?.message || "User has been created successfully.",
      });

      handleBackToUsersTab();
    } catch (e: any) {
      toast({
        title: "Failed to create user",
        description: e?.message || "Unable to create user.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const fromUsersTab = (location.state as any)?.fromUsersTab;
  const handleCancel = () => {
    if (fromUsersTab) return handleBackToUsersTab();
    return handleBackToUsersTab();
  };

  return (
    <div className="min-h-screen p-3 sm:p-4 lg:p-8 space-y-4 sm:space-y-6 animate-fade-in">
      <div className="text-xs sm:text-sm text-muted-foreground">
        <Link to="/settings" className="hover:text-foreground">
          Settings
        </Link>{" "}
        &gt;{" "}
        <Link to="/settings/role-management" className="hover:text-foreground">
          Role Management
        </Link>{" "}
        &gt; <span className="text-foreground font-medium">Create User</span>
      </div>

      <div className="flex items-center justify-between gap-3">
        <Button type="button" variant="ghost" onClick={handleBackToUsersTab}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <Button type="button" onClick={onSave} disabled={saving || loadingRoles}>
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              Save
            </>
          )}
        </Button>
      </div>

      <Card className="w-full">
        <CardContent className="p-4 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>First Name</Label>
              <Input
                value={form.first_name}
                onChange={(e) => updateField("first_name", e.target.value)}
                placeholder="First name"
              />
              {errors.first_name && <p className="text-xs text-red-500">{errors.first_name}</p>}
            </div>
            <div className="space-y-2">
              <Label>Last Name</Label>
              <Input
                value={form.last_name}
                onChange={(e) => updateField("last_name", e.target.value)}
                placeholder="Last name"
              />
              {errors.last_name && <p className="text-xs text-red-500">{errors.last_name}</p>}
            </div>
            <div className="space-y-2">
              <Label>Username</Label>
              <Input
                value={form.user_name}
                onChange={(e) => updateField("user_name", e.target.value)}
                placeholder="Username"
              />
              {errors.user_name && <p className="text-xs text-red-500">{errors.user_name}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                type="email"
                value={form.email}
                onChange={(e) => updateField("email", e.target.value)}
                placeholder="Email address"
              />
              {errors.email && <p className="text-xs text-red-500">{errors.email}</p>}
            </div>

            <div className="space-y-2">
              <Label>Mobile Number</Label>
              <div className="flex">
                <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-input bg-muted text-xs text-muted-foreground">
                  +91
                </span>
                <Input
                  value={form.mobile_number}
                  onChange={(e) =>
                    updateField("mobile_number", e.target.value.replace(/\D/g, "").slice(0, 10))
                  }
                  placeholder="10-digit mobile"
                  className="rounded-l-none"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Password</Label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={(e) => updateField("password", e.target.value)}
                  placeholder="Password"
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground disabled:opacity-50"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-500">{errors.password}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Role</Label>
            <div className="relative">
              <select
                className={`border rounded-md px-3 py-2 text-sm w-full bg-background ${
                  errors.roleCode ? "border-red-500" : "border-input"
                }`}
                value={form.roleCode}
                onChange={(e) => updateField("roleCode", e.target.value)}
                disabled={loadingRoles}
              >
                <option value="">{loadingRoles ? "Loading roles..." : "Select role"}</option>
                {roles.map((r) => (
                  <option key={r.id} value={r.code}>
                    {r.name} ({r.code})
                  </option>
                ))}
              </select>
              {form.roleCode && (
                <button
                  type="button"
                  onClick={() => updateField("roleCode", "")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label="Clear selected role"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            {errors.roleCode && <p className="text-xs text-red-500">{errors.roleCode}</p>}
            {!loadingRoles && roles.length === 0 && (
              <p className="text-xs text-muted-foreground">No roles available.</p>
            )}
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={handleCancel} disabled={saving}>
              Cancel
            </Button>
            <Button type="button" onClick={onSave} disabled={saving || loadingRoles}>
              {saving ? "Saving..." : "Save"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

