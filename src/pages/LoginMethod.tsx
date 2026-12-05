import { useState } from "react";
import React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Mail, KeyRound, User, Lock } from "lucide-react"; // Imported User icon for fallback
import { useDispatch, useSelector } from "react-redux";
import { sendOTP, verifyOTP, login } from "@/redux/Action/action";
import type { AppDispatch } from "@/redux/store";
import type { RootState } from "@/redux/Reducer/root-reducer";
import babyImg from "@/assets/login_img.jpeg";

const LoginMethod = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const authLoading = useSelector((state: RootState) => state.auth.loading);
  const authError = useSelector((state: RootState) => state.auth.error);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [loginMethod, setLoginMethod] = useState<"otp" | "password">("otp");
  // Store backend role code (e.g. "ADMIN", "PREGEN_TECHNICAL") as the value
  const [department, setDepartment] = useState("");
  const [showOtherRoles, setShowOtherRoles] = useState(false);
  const [keepLoggedIn, setKeepLoggedIn] = useState(false);
  const [showHospitalDialog, setShowHospitalDialog] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const [hospitalData, setHospitalData] = useState({
    name: "",
    address: "",
    phone: "",
    email: ""
  });

  const departments: Array<{ label: string; value: string }> = [
    { label: "Client-Scellcare", value: "SCELLCARE_LEAD" },
    { label: "Pregen", value: "PREGEN" },
    { label: "Transvidhan Client", value: "TRANSVIDHAN_HOSPITAL"},
    { label: "Master", value: "MASTER" },
    { label: "Admin", value: "ADMIN" },
    { label: "Sales executive", value: "SALES_EXECUTIVE" },
    { label: "Pregen Admin", value: "PREGEN_ADMIN" },
    { label: "Sales head", value: "SALES_HEAD" },
    { label: "Accounts", value: "ACCOUNTS" },
    { label: "Counsellor", value: "COUNSELLOR" },
    { label: "Tele caller", value: "TELE_CALLER" },
    { label: "Channel Partner", value: "CHANNEL_PARTNER" },
    { label: "Scellcare Technical", value: "SCELLCARE_TECHNICAL" },
    { label: "Pregen Technical", value: "PREGEN_TECHNICAL" },
    { label: "Transvidan Technical", value: "TRANSVIDAN_TECHNICAL" },
    { label: "Relationship Manager", value: "RELATIONSHIP_MANAGER" },
    { label: "Territory Manager", value: "TERRITORY_MANAGER" },
  ];

  const otherDepartments = departments.filter(
    (dept) => dept.value !== "SCELLCARE_LEAD" && dept.value !== "PREGEN"
  );

  const handleSendOTP = async () => {
    if (!email) {
      toast.error("Please enter your email address");
      return;
    }

    if (!department) {
      toast.error("Please select your department");
      return;
    }

    setIsLoading(true);

    try {
      const response = await dispatch(sendOTP({
        email: email,
        role: department, // send backend role code
      }) as any);

      toast.success(response?.meta?.message || "OTP sent to your email");
      setOtpSent(true);
      setResendTimer(60); // 60 seconds countdown
    } catch (error) {
      toast.error(error instanceof Error ? error.message : authError || "Failed to send OTP");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (!otp) {
      toast.error("Please enter the OTP");
      return;
    }

    setIsLoading(true);

    try {
      const response = await dispatch(verifyOTP({
        email: email,
        otp: otp,
        role: department, // send backend role code
        keep_logged_in: keepLoggedIn,
      }) as any);

      toast.success(response?.meta?.message || "Login successful");

      window.location.href = "/dashboard";
    } catch (error) {
      toast.error(error instanceof Error ? error.message : authError || "Invalid OTP. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Countdown timer for resend OTP
  React.useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  const handlePasswordLogin = async () => {
    if (!email) {
      toast.error("Please enter your email address");
      return;
    }

    if (!password) {
      toast.error("Please enter your password");
      return;
    }

    if (!department) {
      toast.error("Please select your department");
      return;
    }

    setIsLoading(true);

    try {
      const response = await dispatch(login({
        user_name: email,
        password: password,
        role: department, // send backend role code
        keep_logged_in: keepLoggedIn,
      }) as any);

      toast.success(response?.meta?.message || "Login successful");
      window.location.href = "/dashboard";
    } catch (error) {
      toast.error(error instanceof Error ? error.message : authError || "Invalid credentials. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (resendTimer > 0) return;
    await handleSendOTP();
  };

  const handleHospitalSubmit = () => {
    console.log("Hospital details:", hospitalData);
    setShowHospitalDialog(false);
    navigate("/");
  };

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-2 bg-background">
      {/* Left Side Image */}
      <div className="hidden lg:block relative min-h-screen bg-muted">
        <img
          src={babyImg}
          alt="Transcell Biosciences"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>

      {/* Right Side Login Box */}
      <div className="flex flex-col justify-between min-h-screen bg-white p-6 sm:p-10 lg:p-12">
        <div className="w-full max-w-md mx-auto my-auto space-y-6">
          <div className="text-center space-y-2">
            <img
              src="./transcellLogo.png"
              alt="Transcell Biosciences"
              className="h-10 w-auto mx-auto object-contain"
            />
            <p className="text-lg font-medium text-[#0b1f33]">Sign in to your account</p>
          </div>

          <div className="space-y-4 pt-2">
              {/* Email or Mobile Input Field */}
              <div className="space-y-2 text-left">
                <div className="flex justify-between items-center">
                  <Label htmlFor="email" className="text-[#0b1f33]/80 font-medium">Email or Mobile:</Label>
                  {otpSent && (
                    <button
                      type="button"
                      onClick={() => {
                        setOtpSent(false);
                        setOtp("");
                        setResendTimer(0);
                      }}
                      className="text-xs text-[#69000e] hover:underline font-medium"
                    >
                      Change Email / Mobile
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#0b1f33]/60" />
                  <Input
                    id="email"
                    type="text"
                    placeholder="Enter your email or mobile"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={otpSent && loginMethod === "otp"}
                    className="h-12 pl-10 border-[#0b1f33]/25 focus-visible:ring-[#69000e]"
                  />
                </div>
              </div>

              {/* Department / Role Buttons */}
              <div className="space-y-2 text-left">
                <Label className="text-[#0b1f33]/80 font-medium">Select Department</Label>
                <div className="grid grid-cols-3 gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={otpSent && loginMethod === "otp"}
                    onClick={() => {
                      setDepartment("SCELLCARE_LEAD");
                      setShowOtherRoles(false);
                    }}
                    className={cn(
                      "h-11 text-xs sm:text-sm px-2 transition-colors",
                      department === "SCELLCARE_LEAD" && !showOtherRoles
                        ? "bg-[#69000e] hover:bg-[#69000e]/90 text-white border-[#69000e] hover:text-white"
                        : "border-[#0b1f33]/30 text-[#0b1f33] hover:bg-[#69000e]/10 hover:text-[#69000e] hover:border-[#69000e]/30"
                    )}
                  >
                    Client Scellcare
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={otpSent && loginMethod === "otp"}
                    onClick={() => {
                      setDepartment("PREGEN");
                      setShowOtherRoles(false);
                    }}
                    className={cn(
                      "h-11 text-xs sm:text-sm px-2 transition-colors",
                      department === "PREGEN" && !showOtherRoles
                        ? "bg-[#69000e] hover:bg-[#69000e]/90 text-white border-[#69000e] hover:text-white"
                        : "border-[#0b1f33]/30 text-[#0b1f33] hover:bg-[#69000e]/10 hover:text-[#69000e] hover:border-[#69000e]/30"
                    )}
                  >
                    Pregen
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={otpSent && loginMethod === "otp"}
                    onClick={() => {
                      setShowOtherRoles(true);
                      if (department === "SCELLCARE_LEAD" || department === "PREGEN") {
                        setDepartment("");
                      }
                    }}
                    className={cn(
                      "h-11 text-xs sm:text-sm px-2 transition-colors",
                      showOtherRoles
                        ? "bg-[#69000e] hover:bg-[#69000e]/90 text-white border-[#69000e] hover:text-white"
                        : "border-[#0b1f33]/30 text-[#0b1f33] hover:bg-[#69000e]/10 hover:text-[#69000e] hover:border-[#69000e]/30"
                    )}
                  >
                    Other
                  </Button>
                </div>

                {showOtherRoles && (
                  <div className="pt-2">
                    <Select
                      value={department}
                      onValueChange={setDepartment}
                      disabled={otpSent && loginMethod === "otp"}
                    >
                      <SelectTrigger className="h-12 border-[#0b1f33]/25 hover:border-[#69000e]/30 hover:bg-[#69000e]/10 focus:ring-[#69000e]" disabled={otpSent && loginMethod === "otp"}>
                        <SelectValue placeholder="Select department" />
                      </SelectTrigger>
                      <SelectContent className="max-h-[250px] overflow-y-auto">
                        {otherDepartments.map((dept) => (
                          <SelectItem
                            key={dept.value}
                            value={dept.value}
                            className="focus:bg-[#69000e]/10 focus:text-[#69000e]"
                          >
                            {dept.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>

            {/* Login Method Switch */}
            <div className="space-y-2 text-left">
              <div className="flex items-center justify-between">
                <Label className="text-[#0b1f33]/80 font-medium">Login Method:</Label>
                <div className="flex items-center space-x-2">
                  <span className={`text-sm font-medium ${loginMethod === "otp" ? "text-[#69000e]" : "text-[#0b1f33]/60"}`}>OTP</span>
                  <Switch
                    checked={loginMethod === "password"}
                    onCheckedChange={(checked) => {
                      setLoginMethod(checked ? "password" : "otp");
                      setOtpSent(false);
                      setOtp("");
                      setPassword("");
                      setResendTimer(0);
                    }}
                    disabled={isLoading}
                    className="data-[state=checked]:bg-[#69000e] data-[state=unchecked]:bg-[#0b1f33]/30"
                  />
                  <span className={`text-sm font-medium ${loginMethod === "password" ? "text-[#69000e]" : "text-[#0b1f33]/60"}`}>Password</span>
                </div>
              </div>
            </div>

            {/* Password Input Field (Shows only when password method is selected) */}
            {loginMethod === "password" && (
              <div className="space-y-2 text-left">
                <Label htmlFor="password" className="text-[#0b1f33]/80 font-medium">Password:</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#0b1f33]/60" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handlePasswordLogin()}
                    className="h-12 pl-10 border-[#0b1f33]/25 focus-visible:ring-[#69000e]"
                    disabled={isLoading}
                  />
                </div>
              </div>
            )}

            {/* OTP Input Field (Shows only after OTP is sent and OTP method is selected) */}
            {loginMethod === "otp" && otpSent && (
              <div className="space-y-2 text-left">
                <div className="flex justify-between items-center">
                  <Label htmlFor="otp" className="text-[#0b1f33]/80 font-medium">Enter OTP:</Label>
                  <button
                    type="button"
                    onClick={handleResendOTP}
                    disabled={resendTimer > 0 || isLoading}
                    className="text-xs text-[#69000e] hover:underline font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {resendTimer > 0 ? `Resend in ${resendTimer}s` : "Resend OTP"}
                  </button>
                </div>
                <div className="relative">
                  <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#0b1f33]/60" />
                  <Input
                    id="otp"
                    type="text"
                    placeholder="Enter 6-digit OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    onKeyDown={(e) => e.key === "Enter" && handleVerifyOTP()}
                    className="h-12 pl-10 border-[#0b1f33]/25 focus-visible:ring-[#69000e]"
                    maxLength={6}
                  />
                </div>
              </div>
            )}

            {/* Action Buttons and Keep Logged In Checkbox */}
            <div className="flex items-center justify-between pt-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="keep-logged-in"
                  checked={keepLoggedIn}
                  onCheckedChange={(checked) => setKeepLoggedIn(checked as boolean)}
                  disabled={loginMethod === "otp" && otpSent}
                  className="border-[#0b1f33]/40 data-[state=checked]:bg-[#69000e] data-[state=checked]:border-[#69000e]"
                />
                <label
                  htmlFor="keep-logged-in"
                  className={cn(
                    "text-sm text-[#0b1f33]/80",
                    loginMethod === "otp" && otpSent ? "cursor-not-allowed opacity-70" : "cursor-pointer"
                  )}
                >
                  Keep me logged in
                </label>
              </div>

              {loginMethod === "otp" ? (
                !otpSent ? (
                  <Button
                    onClick={handleSendOTP}
                    disabled={!email || !department || isLoading}
                    className="px-8 bg-[#69000e] hover:bg-[#69000e]/90 text-white"
                  >
                    {isLoading ? "Sending OTP..." : "Send OTP"}
                  </Button>
                ) : (
                  <Button
                    onClick={handleVerifyOTP}
                    disabled={!otp || isLoading}
                    className="px-8 bg-[#69000e] hover:bg-[#69000e]/90 text-white"
                  >
                    {isLoading ? "Verifying..." : "Verify & Login"}
                  </Button>
                )
              ) : (
                <Button
                  onClick={handlePasswordLogin}
                  disabled={!email || !password || !department || isLoading}
                  className="px-8 bg-[#69000e] hover:bg-[#69000e]/90 text-white"
                >
                  {isLoading ? "Logging in..." : "Login"}
                </Button>
              )}
            </div>
          </div>
        </div>

        <p className="mt-6 rounded-lg border border-[#0b1f33]/15 bg-[#0b1f33]/5 px-4 py-3 text-center text-xs text-[#0b1f33]">
          By accessing or using this website, you agree to our Terms &amp; Conditions. For complete details, please visit our main website:{" "}
          <a
            href="https://www.transcell.in"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium underline text-[#69000e] hover:text-[#0b1f33]"
          >
            www.transcell.in
          </a>
        </p>
      </div>

      <Dialog open={showHospitalDialog} onOpenChange={setShowHospitalDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-[#0b1f33]">Add Hospital Details</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="hospital-name" className="text-[#0b1f33]/80">Hospital Name</Label>
              <Input
                id="hospital-name"
                value={hospitalData.name}
                onChange={(e) => setHospitalData({ ...hospitalData, name: e.target.value })}
                className="border-[#0b1f33]/25 focus-visible:ring-[#69000e]"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="hospital-address" className="text-[#0b1f33]/80">Address</Label>
              <Input
                id="hospital-address"
                value={hospitalData.address}
                onChange={(e) => setHospitalData({ ...hospitalData, address: e.target.value })}
                className="border-[#0b1f33]/25 focus-visible:ring-[#69000e]"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="hospital-phone" className="text-[#0b1f33]/80">Phone Number</Label>
              <Input
                id="hospital-phone"
                value={hospitalData.phone}
                onChange={(e) => setHospitalData({ ...hospitalData, phone: e.target.value })}
                className="border-[#0b1f33]/25 focus-visible:ring-[#69000e]"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="hospital-email" className="text-[#0b1f33]/80">Email</Label>
              <Input
                id="hospital-email"
                type="email"
                value={hospitalData.email}
                onChange={(e) => setHospitalData({ ...hospitalData, email: e.target.value })}
                className="border-[#0b1f33]/25 focus-visible:ring-[#69000e]"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowHospitalDialog(false)}
              className="border-[#0b1f33]/30 text-[#0b1f33]"
            >
              Cancel
            </Button>
            <Button
              onClick={handleHospitalSubmit}
              className="bg-[#69000e] hover:bg-[#0b1f33] text-white"
            >
              Submit
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default LoginMethod;