import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft, User, Building2, Phone, Mail, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function ViewDoctor() {
  const { id } = useParams();
  const navigate = useNavigate();

  // Mock data - replace with actual data fetching
  const doctorData = {
    id: id,
    name: "Dr. Amit Sharma",
    mobile: "+91 98765 11111",
    landline: "022-12345678",
    address: "123, Palm Avenue, Andheri West, Mumbai, Maharashtra - 400053",
    hospitalName: "Apollo Hospital",
    hospitalAddress: "Sahar Road, Andheri East, Mumbai, Maharashtra - 400099",
    hospitalContact: "022-12345600",
    specialization: "Oncology",
    experience: "15 years"
  };

  return (
    <div className="min-h-screen p-4 lg:p-8 space-y-6 animate-fade-in">
      {/* Breadcrumb */}
      <div className="text-sm text-muted-foreground">
        <Link to="/settings" className="hover:text-foreground">Settings</Link> &gt;{" "}
        <Link to="/settings/doctors" className="hover:text-foreground">Doctors</Link> &gt;{" "}
        <span className="text-foreground font-medium">View Doctor</span>
      </div>

      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => navigate("/settings/doctors")}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Doctor Details</h1>
          <p className="text-sm text-muted-foreground mt-1">Doctor ID: {doctorData.id}</p>
        </div>
      </div>

      {/* Doctor Information */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Personal Details */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5 text-primary" />
              Personal Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Full Name</p>
              <p className="font-medium text-foreground">{doctorData.name}</p>
            </div>
            
            <Separator />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Specialization</p>
                <p className="font-medium text-foreground">{doctorData.specialization}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Experience</p>
                <p className="font-medium text-foreground">{doctorData.experience}</p>
              </div>
            </div>

            <Separator />

            <div>
              <p className="text-sm text-muted-foreground flex items-center gap-2 mb-2">
                <Phone className="h-4 w-4" />
                Contact Information
              </p>
              <div className="space-y-2 ml-6">
                <div>
                  <p className="text-xs text-muted-foreground">Mobile</p>
                  <p className="font-medium">{doctorData.mobile}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Landline</p>
                  <p className="font-medium">{doctorData.landline}</p>
                </div>
              </div>
            </div>

            <Separator />

            <div>
              <p className="text-sm text-muted-foreground flex items-center gap-2 mb-2">
                <MapPin className="h-4 w-4" />
                Address
              </p>
              <p className="font-medium ml-6">{doctorData.address}</p>
            </div>
          </CardContent>
        </Card>

        {/* Hospital Details */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-primary" />
              Hospital Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Hospital Name</p>
              <p className="font-medium text-foreground">{doctorData.hospitalName}</p>
            </div>

            <Separator />

            <div>
              <p className="text-sm text-muted-foreground flex items-center gap-2 mb-2">
                <Phone className="h-4 w-4" />
                Hospital Contact
              </p>
              <p className="font-medium ml-6">{doctorData.hospitalContact}</p>
            </div>

            <Separator />

            <div>
              <p className="text-sm text-muted-foreground flex items-center gap-2 mb-2">
                <MapPin className="h-4 w-4" />
                Hospital Address
              </p>
              <p className="font-medium ml-6">{doctorData.hospitalAddress}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <Link to={`/settings/doctors/edit/${doctorData.id}`}>
          <Button>Edit Doctor</Button>
        </Link>
        <Button variant="outline" onClick={() => navigate("/settings/doctors")}>
          Back to List
        </Button>
      </div>
    </div>
  );
}
