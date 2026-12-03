import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { useSelector } from "react-redux";
import type { RootState } from "@/redux/Reducer/root-reducer";
import type { UserListItem } from "@/redux/Reducer/initialReducerState";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type ViewUserForm = {
  first_name: string;
  last_name: string;
  user_name: string;
  email: string;
  mobile_number: string;
  password: string;
};

export default function ViewUser() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const userFromNav = (location.state as any)?.user as UserListItem | undefined;
  const userFromStore = useSelector((state: RootState) =>
    state.user.list.find((u) => String(u.id) === String(id)),
  );

  const viewingUser = userFromNav ?? userFromStore;

  const [form, setForm] = useState<ViewUserForm>({
    first_name: "",
    last_name: "",
    user_name: "",
    email: "",
    mobile_number: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (!viewingUser) return;
    setForm({
      first_name: viewingUser.first_name || "",
      last_name: viewingUser.last_name || "",
      user_name: viewingUser.user_name || "",
      email: viewingUser.email || "",
      mobile_number: (viewingUser.mobile_number || "").replace(/^\+91/, ""),
      password: viewingUser.password || "",
    });
  }, [viewingUser]);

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
        &gt; <span className="text-foreground font-medium">View User</span>
      </div>

      <div className="flex items-center justify-between gap-3">
        <Button type="button" variant="ghost" onClick={handleBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
      </div>

      {!viewingUser ? (
        <Card>
          <CardContent className="p-6 text-sm text-muted-foreground">
            User not found. Please go back and open view from the user list.
          </CardContent>
        </Card>
      ) : (
        <Card className="w-full">
          <CardContent className="p-4 sm:p-6 space-y-4">
            {/* Top row: First, Last, Username */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>First Name</Label>
                <Input value={form.first_name} disabled />
              </div>
              <div className="space-y-2">
                <Label>Last Name</Label>
                <Input value={form.last_name} disabled />
              </div>
              <div className="space-y-2">
                <Label>Username</Label>
                <Input value={form.user_name} disabled />
              </div>
            </div>

            {/* Second row: Email, Mobile, Password */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Email</Label>
                <Input type="email" value={form.email} disabled />
              </div>

              <div className="space-y-2">
                <Label>Mobile Number</Label>
                <div className="flex items-center">
                  <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500 text-sm h-9">
                    +91
                  </span>
                  <Input
                    value={form.mobile_number}
                    disabled
                    className="h-9 rounded-l-none"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>
                  Password{" "}
                  <span className="text-xs text-muted-foreground">
                    (masked for security)
                  </span>
                </Label>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={form.password}
                    disabled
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
              <Input
                value={viewingUser.role?.name || viewingUser.role?.code || ""}
                disabled
                className="bg-muted"
              />
              <p className="text-xs text-muted-foreground">Role cannot be edited.</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

