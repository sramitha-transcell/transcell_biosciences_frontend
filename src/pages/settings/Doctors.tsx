import { useState } from "react";
import { Search, Plus, Upload, Eye, Edit } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";

const mockDoctors = [
  { 
    id: 1, 
    name: "Dr. Amit Sharma", 
    mobile: "+91 98765 11111", 
    landline: "022-12345678",
    address: "Mumbai, Maharashtra",
    hospitalName: "Apollo Hospital",
    hospitalAddress: "Sahar Road, Mumbai",
    hospitalContact: "022-12345600"
  },
  { 
    id: 2, 
    name: "Dr. Priya Patel", 
    mobile: "+91 98765 22222", 
    landline: "079-87654321",
    address: "Ahmedabad, Gujarat",
    hospitalName: "Fortis Hospital",
    hospitalAddress: "SG Highway, Ahmedabad",
    hospitalContact: "079-87654300"
  },
];

export default function Doctors() {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredDoctors = mockDoctors.filter(
    (doctor) =>
      doctor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doctor.mobile.includes(searchQuery) ||
      doctor.hospitalName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-4 lg:p-8 space-y-6 animate-fade-in">
      {/* Breadcrumb */}
      <div className="text-sm text-muted-foreground">
        <Link to="/settings" className="hover:text-foreground">Settings</Link> &gt; <span className="text-foreground font-medium">Doctors</span>
      </div>

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Doctors</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-1">Manage doctor profiles and hospital details</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <Link to="/settings/doctors/bulk-upload">
            <Button variant="outline" className="w-full sm:w-auto">
              <Upload className="h-4 w-4 mr-2" />
              Bulk Upload
            </Button>
          </Link>
          <Link to="/settings/doctors/create">
            <Button className="w-full sm:w-auto">
              <Plus className="h-4 w-4 mr-2" />
              Add Doctor
            </Button>
          </Link>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by name, mobile, or hospital..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Desktop Table View */}
      <Card className="hidden lg:block">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/50 border-b">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Doctor Name</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Mobile</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Landline</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Hospital Name</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Hospital Address</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Hospital Contact</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-foreground">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredDoctors.map((doctor) => (
                  <tr key={doctor.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4 text-sm font-medium text-foreground">{doctor.name}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{doctor.mobile}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{doctor.landline}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{doctor.hospitalName}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{doctor.hospitalAddress}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{doctor.hospitalContact}</td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <Link to={`/settings/doctors/view/${doctor.id}`}>
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </Button>
                      </Link>
                      <Link to={`/settings/doctors/edit/${doctor.id}`}>
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4 mr-1" />
                          Edit
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Mobile Card View */}
      <div className="lg:hidden space-y-4">
        {filteredDoctors.map((doctor) => (
          <Card key={doctor.id}>
            <CardContent className="p-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-foreground">{doctor.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{doctor.mobile}</p>
                  </div>
                </div>
                <div className="text-sm text-muted-foreground space-y-1">
                  <p>Landline: {doctor.landline}</p>
                  <p>Address: {doctor.address}</p>
                  <p className="font-medium text-foreground mt-2">Hospital Details:</p>
                  <p>{doctor.hospitalName}</p>
                  <p>{doctor.hospitalAddress}</p>
                  <p>Contact: {doctor.hospitalContact}</p>
                </div>
                <div className="flex gap-2 pt-2">
                  <Link to={`/settings/doctors/view/${doctor.id}`} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full">
                      <Eye className="h-4 w-4 mr-1" />
                      View
                    </Button>
                  </Link>
                  <Link to={`/settings/doctors/edit/${doctor.id}`} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full">
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
