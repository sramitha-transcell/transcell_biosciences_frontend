import { useState, useEffect } from "react";
import { Search, Plus, Upload, Eye, Edit, Building2, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import type { TransvidhanHospital } from "@/services/api/transvidan/hospital";
import { useToast } from "@/hooks/use-toast";
import { useDispatch, useSelector } from "react-redux";
import { listTransvidhanHospitals, updateTransvidhanHospital } from "@/redux/Action/action";
import type { RootState } from "@/redux/Reducer/root-reducer";
import type { AppDispatch } from "@/redux/store";
import { DataTablePagination } from "@/components/DataTablePagination";

export default function TransvidhanHospitals() {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const dispatch = useDispatch<AppDispatch>();
  const hospitals = useSelector((state: RootState) => state.transvidhanHospital.list);
  const loading = useSelector((state: RootState) => state.transvidhanHospital.loading);
  const error = useSelector((state: RootState) => state.transvidhanHospital.error);
  const pagination = useSelector((state: RootState) => state.transvidhanHospital.pagination);
  const { toast } = useToast();

  // Fetch hospitals via Redux
  useEffect(() => {
    const params: any = {
      page: currentPage,
      limit: perPage,
    };
    if (searchQuery) params.search = searchQuery;
    // @ts-ignore - thunk typing
    dispatch(listTransvidhanHospitals(params));
  }, [dispatch, currentPage, perPage, searchQuery]);

  // Show any fetch errors
  useEffect(() => {
    if (error) {
      toast({
        title: "Error",
        description: error,
        variant: "destructive",
      });
    }
  }, [error, toast]);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1); // Reset to first page on search
  };

  const handleStatusToggle = async (id: string | number, currentStatus: boolean) => {
    try {
      // @ts-ignore - thunk typing
      await dispatch(updateTransvidhanHospital(String(id), { is_active: !currentStatus }));
      toast({
        title: "Success",
        description: `Hospital ${currentStatus ? "inactivated" : "activated"} successfully`,
      });
      // Refresh list
      const params: any = {
        page: currentPage,
        limit: perPage,
      };
      if (searchQuery) params.search = searchQuery;
      // @ts-ignore - thunk typing
      dispatch(listTransvidhanHospitals(params));
    } catch (err: any) {
      toast({
        title: "Error",
        description: "Failed to update hospital status",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="p-3 sm:p-4 lg:p-8 space-y-4 sm:space-y-6 animate-fade-in">
      {/* Breadcrumb */}
      <div className="text-xs sm:text-sm text-muted-foreground">
        <Link to="/settings" className="hover:text-foreground">Settings</Link> &gt; <span className="text-foreground font-medium">Transvidhan Hospitals</span>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-foreground">Transvidhan Hospitals</h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">Manage hospital profiles and comprehensive details</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
          <Link to="/settings/transvidhan-hospitals/bulk-upload">
            <Button variant="outline" className="w-full sm:w-auto h-9 sm:h-10 text-xs sm:text-sm">
              <Upload className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
              Bulk Upload
            </Button>
          </Link>
          <Link to="/settings/transvidhan-hospitals/create">
            <Button className="w-full sm:w-auto h-9 sm:h-10 text-xs sm:text-sm">
              <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
              Add Transvidhan Hospital
            </Button>
          </Link>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by hospital name..."
          value={searchQuery}
          onChange={(e) => handleSearchChange(e.target.value)}
          className="pl-10 h-9 sm:h-10 text-sm"
        />
      </div>

      {/* Loading State */}
      {loading ? (
        <div className="flex items-center justify-center py-8 sm:py-12">
          <Loader2 className="h-6 w-6 sm:h-8 sm:w-8 animate-spin text-primary" />
        </div>
      ) : hospitals.length === 0 ? (
        <Card>
          <CardContent className="p-6 sm:p-12 text-center">
            <Building2 className="h-10 w-10 sm:h-12 sm:w-12 mx-auto text-muted-foreground mb-3 sm:mb-4" />
            <h3 className="text-base sm:text-lg font-semibold mb-2">No transvidhan hospitals found</h3>
            <p className="text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">
              {searchQuery ? "Try adjusting your search criteria" : "Get started by adding your first transvidhan hospital"}
            </p>
            <Link to="/settings/transvidhan-hospitals/create">
              <Button className="h-9 sm:h-10 text-sm">
                <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
                Add Transvidhan Hospital
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Desktop Table View */}
          <Card className="hidden lg:block overflow-hidden">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-primary/10">
                    <tr className="border-b text-left">
                      <th className="p-3 lg:p-4 font-semibold text-xs lg:text-sm">Hospital Name</th>
                      <th className="p-3 lg:p-4 font-semibold text-xs lg:text-sm hidden lg:table-cell">City/Address</th>
                      <th className="p-3 lg:p-4 font-semibold text-xs lg:text-sm hidden lg:table-cell">Email</th>
                      <th className="p-3 lg:p-4 font-semibold text-xs lg:text-sm">Phone</th>
                      <th className="p-3 lg:p-4 font-semibold text-xs lg:text-sm">Status</th>
                      <th className="p-3 lg:p-4 font-semibold text-xs lg:text-sm">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {hospitals.map((hospital) => (
                      <tr key={hospital.id || hospital._id} className="border-b hover:bg-muted/30 transition-colors">
                        <td className="p-3 lg:p-4 font-medium text-xs lg:text-sm">{hospital.hospital_name}</td>
                        <td className="p-3 lg:p-4 text-xs lg:text-sm hidden lg:table-cell">{hospital.hospital_address ? `${hospital.hospital_address.street_no || ""}, ${hospital.hospital_address.city || ""}` : "-"}</td>
                        <td className="p-3 lg:p-4 text-xs lg:text-sm hidden lg:table-cell">{hospital.hospital_email || "-"}</td>
                        <td className="p-3 lg:p-4 text-xs lg:text-sm">{hospital.hospital_primary_phone || "-"}</td>
                        <td className="p-3 lg:p-4">
                          <div className="flex items-center space-x-2">
                            <Switch 
                              checked={hospital.is_active}
                              onCheckedChange={() => handleStatusToggle(hospital.id || hospital._id, hospital.is_active)}
                              className="data-[state=checked]:bg-green-500 data-[state=unchecked]:bg-red-500"
                            />
                            <Label className="text-xs">{hospital.is_active ? "Active" : "Inactive"}</Label>
                          </div>
                        </td>
                        <td className="p-3 lg:p-4 flex gap-1.5 lg:gap-2">
                          <Link to={`/settings/transvidhan-hospitals/view/${hospital.id || hospital._id}`}>
                            <Button variant="ghost" size="sm" className="h-8 text-xs">
                              <Eye className="h-3.5 w-3.5 mr-1" />
                              View
                            </Button>
                          </Link>
                          <Link to={`/settings/transvidhan-hospitals/edit/${hospital.id || hospital._id}`}>
                            <Button variant="ghost" size="sm" className="h-8 text-xs">
                              <Edit className="h-3.5 w-3.5 mr-1" />
                              Edit
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {pagination && (
                <DataTablePagination
                  pagination={{
                    page_no: pagination.page,
                    per_page: pagination.limit,
                    total_rows: pagination.total,
                    total_pages: pagination.totalPages,
                  }}
                  onPageChange={(page) => setCurrentPage(page)}
                  onPerPageChange={(newPerPage) => {
                    setPerPage(newPerPage);
                    setCurrentPage(1);
                  }}
                />
              )}
            </CardContent>
          </Card>

          {/* Mobile Card View */}
          <div className="lg:hidden space-y-3">
            {hospitals.map((hospital) => (
              <Card key={hospital.id || hospital._id}>
                <CardContent className="p-3 sm:p-4">
                  <div className="space-y-2 sm:space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2 min-w-0 flex-1">
                        <Building2 className="h-4 w-4 sm:h-5 sm:w-5 text-primary shrink-0 mt-0.5" />
                        <div className="min-w-0 flex-1">
                          <h3 className="font-semibold text-sm sm:text-base text-foreground truncate">{hospital.hospital_name}</h3>
                          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 line-clamp-2">{hospital.hospital_address ? `${hospital.hospital_address.street_no || ""}, ${hospital.hospital_address.area || ""}` : "Not available"}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 shrink-0">
                        <Switch 
                          checked={hospital.is_active}
                          onCheckedChange={() => handleStatusToggle(hospital.id || hospital._id, hospital.is_active)}
                          className="data-[state=checked]:bg-green-500 data-[state=unchecked]:bg-red-500"
                        />
                      </div>
                    </div>
                    <div className="text-xs sm:text-sm text-muted-foreground space-y-1">
                      <p className="truncate"><span className="font-medium">Hospital Email:</span> {hospital.hospital_email || "Not available"}</p>
                      <p><span className="font-medium">Hospital Phone:</span> {hospital.hospital_primary_phone || "Not available"}</p>
                    </div>
                    <div className="flex gap-2 pt-2 border-t">
                      <Link to={`/settings/transvidhan-hospitals/view/${hospital.id || hospital._id}`} className="flex-1">
                        <Button variant="outline" size="sm" className="w-full h-8 text-xs">
                          <Eye className="h-3.5 w-3.5 mr-1" />
                          View
                        </Button>
                      </Link>
                      <Link to={`/settings/transvidhan-hospitals/edit/${hospital.id || hospital._id}`} className="flex-1">
                        <Button variant="outline" size="sm" className="w-full h-8 text-xs">
                          <Edit className="h-3.5 w-3.5 mr-1" />
                          Edit
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          {pagination && (
            <Card className="lg:hidden">
              <CardContent className="p-0">
                <DataTablePagination
                  pagination={{
                    page_no: pagination.page,
                    per_page: pagination.limit,
                    total_rows: pagination.total,
                    total_pages: pagination.totalPages,
                  }}
                  onPageChange={(page) => setCurrentPage(page)}
                  onPerPageChange={(newPerPage) => {
                    setPerPage(newPerPage);
                    setCurrentPage(1);
                  }}
                />
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
