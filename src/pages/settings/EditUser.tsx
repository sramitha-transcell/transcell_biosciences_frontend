import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff, Save } from "lucide-react";
import { useSelector } from "react-redux";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { apiCall } from "@/redux/http";
import type { RootState } from "@/redux/Reducer/root-reducer";
import type { UserListItem } from "@/redux/Reducer/initialReducerState";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type EditUserForm = {
  first_name: string;
  last_name: string;
  user_name: string;
  email: string;
  mobile_number: string;
  password: string;
};

export default function EditUser() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const { user: authUser } = useAuth();

  const canEditUsersByRole = useMemo(() => {
    const role = (authUser?.role || "").toString().toUpperCase();
    // Scellcare + Pregen users should not be able to edit anything
    if (role.includes("SCELLCARE") || role.includes("PREGEN")) return false;
    // Keep user editing restricted to Admin/Master by default
    return role === "ADMIN" || role === "MASTER";
  }, [authUser?.role]);

  const userFromNav = (location.state as any)?.user as UserListItem | undefined;
  const userFromStore = useSelector((state: RootState) =>
    state.user.list.find((u) => String(u.id) === String(id)),
  );

  const editingUser = userFromNav ?? userFromStore;

  const targetRoleCode = useMemo(() => {
    if (!editingUser?.role) return "";
    const r: any = editingUser.role;
    return (r.code || r.name || "").toString().toUpperCase();
  }, [editingUser]);

  const canEditUsers = useMemo(() => {
    if (!canEditUsersByRole) return false;
    if (!targetRoleCode) return true;
    // Only lock editing for core PREGEN / SCELLCARE roles, not technical variants
    if (targetRoleCode === "SCELLCARE" || targetRoleCode === "PREGEN") return false;
    return true;
  }, [canEditUsersByRole, targetRoleCode]);

  const [form, setForm] = useState<EditUserForm>({
    first_name: "",
    last_name: "",
    user_name: "",
    email: "",
    mobile_number: "",
    password: "",
  });
  const [saving, setSaving] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (!editingUser) return;
    setForm({
      first_name: editingUser.first_name || "",
      last_name: editingUser.last_name || "",
      user_name: editingUser.user_name || "",
      email: editingUser.email || "",
      mobile_number: (editingUser.mobile_number || "").replace(/^\+91/, ""),
      password: editingUser.password || "",
    });
  }, [editingUser]);

  const onChange = (key: keyof EditUserForm, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const onSave = async () => {
    if (!id) return;

    if (!canEditUsers) {
      toast({
        title: "No permission",
        description: "You don't have permission to edit users.",
        variant: "destructive",
      });
      return;
    }

    try {
      setSaving(true);

      if (!form.first_name || !form.last_name || !form.user_name || !form.email) {
        toast({
          title: "Error",
          description: "First name, last name, username and email are required.",
          variant: "destructive",
        });
        return;
      }

      const payload: any = {
        first_name: form.first_name,
        last_name: form.last_name,
        user_name: form.user_name,
        email: form.email,
        mobile_number: form.mobile_number ? `+91${form.mobile_number}` : "",
        password: form.password,
      };

      await apiCall(`/user/${id}/update`, {
        method: "POST",
        body: JSON.stringify(payload),
      });

      toast({ title: "Success", description: "User updated successfully." });
      navigate(-1);
    } catch (e: any) {
      toast({
        title: "Error",
        description: e?.message || "Failed to update user.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const fromUsersTab = (location.state as any)?.fromUsersTab;
  const handleBack = () => {
    if (fromUsersTab) {
      navigate("/settings/role-management", { state: { activeTab: "users" } });
    } else {
      navigate(-1);
    }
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
        &gt; <span className="text-foreground font-medium">Edit User</span>
      </div>

      <div className="flex items-center justify-between gap-3">
        <Button type="button" variant="ghost" onClick={handleBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <Button type="button" onClick={onSave} disabled={!canEditUsers || saving}>
          <Save className="h-4 w-4 mr-2" />
          {saving ? "Saving..." : "Save"}
        </Button>
      </div>

      {!editingUser ? (
        <Card>
          <CardContent className="p-6 text-sm text-muted-foreground">
            Please go back and open edit from the user list.
          </CardContent>
        </Card>
      ) : (
        <Card className="w-full">
          <CardContent className="p-4 sm:p-6 space-y-4">
            {!canEditUsers && (
              <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
                You don’t have permission to edit this user.
              </div>
            )}

            {/* Top row: First, Last, Username (3 per row on large screens) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>First Name</Label>
                <Input
                  value={form.first_name}
                  onChange={(e) => onChange("first_name", e.target.value)}
                  disabled={!canEditUsers}
                />
              </div>
              <div className="space-y-2">
                <Label>Last Name</Label>
                <Input
                  value={form.last_name}
                  onChange={(e) => onChange("last_name", e.target.value)}
                  disabled={!canEditUsers}
                />
              </div>
              <div className="space-y-2">
                <Label>Username</Label>
                <Input
                  value={form.user_name}
                  onChange={(e) => onChange("user_name", e.target.value)}
                  disabled={!canEditUsers}
                />
              </div>
            </div>

            {/* Second row: Email, Mobile, Password (3 per row on large screens) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  type="email"
                  value={form.email}
                  onChange={(e) => onChange("email", e.target.value)}
                  disabled={!canEditUsers}
                />
              </div>

              <div className="space-y-2">
                <Label>Mobile Number</Label>
                <div className="flex items-center">
                  <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500 text-sm h-9">
                    +91
                  </span>
                  <Input
                    value={form.mobile_number}
                    onChange={(e) => onChange("mobile_number", e.target.value.replace(/\D/g, "").slice(0, 10))}
                    disabled={!canEditUsers}
                    className="h-9 rounded-l-none"
                    maxLength={10}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>
                  Password{" "}
                  <span className="text-xs text-muted-foreground">
                    (leave blank to keep existing)
                  </span>
                </Label>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={form.password}
                    onChange={(e) => onChange("password", e.target.value)}
                    disabled={!canEditUsers}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground disabled:opacity-50"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Role - full width */}
            <div className="space-y-2">
              <Label>Role</Label>
              <Input value={editingUser.role?.name || editingUser.role?.code || ""} disabled className="bg-muted" />
              <p className="text-xs text-muted-foreground">Role cannot be edited.</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

