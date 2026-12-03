import { useState, useEffect } from "react";
import { Search, Plus, Upload, Eye, Edit, Loader2, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import type { SalesExecutive } from "@/services/types";
import { useToast } from "@/hooks/use-toast";
import { useDispatch, useSelector } from "react-redux";
import { listSalesExecutives } from "@/redux/Action/action";
import type { RootState } from "@/redux/Reducer/root-reducer";
import type { AppDispatch } from "@/redux/store";
import { DataTablePagination } from "@/components/DataTablePagination";

export default function SalesExecutives() {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const dispatch = useDispatch<AppDispatch>();
  const executives = useSelector((state: RootState) => state.salesExecutive.list) as SalesExecutive[];
  const loading = useSelector((state: RootState) => state.salesExecutive.loading);
  const error = useSelector((state: RootState) => state.salesExecutive.error);
  const pagination = useSelector((state: RootState) => state.salesExecutive.pagination);
  const { toast } = useToast();

  // Fetch via Redux
  useEffect(() => {
    const params: any = {
      page_no: currentPage,
      per_page: perPage,
      is_active: true,
    };
    if (searchQuery) params.full_name = searchQuery;
    dispatch(listSalesExecutives(params));
  }, [dispatch, currentPage, perPage, searchQuery]);

  useEffect(() => {
    if (error) {
      toast({ title: "Error", description: error, variant: "destructive" });
    }
  }, [error, toast]);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1); // Reset to first page on search
  };

  return (
    <div className="p-3 sm:p-4 lg:p-8 space-y-4 sm:space-y-6 animate-fade-in">
      {/* Breadcrumb */}
      <div className="text-xs sm:text-sm text-muted-foreground">
        <Link to="/settings" className="hover:text-foreground">Settings</Link> &gt; <span className="text-foreground font-medium">Sales Executives</span>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-foreground">Sales Executives</h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">Manage sales executive profiles</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
          <Link to="/settings/sales-executives/bulk-upload">
            <Button variant="outline" className="w-full sm:w-auto h-9 sm:h-10 text-xs sm:text-sm">
              <Upload className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
              Bulk Upload
            </Button>
          </Link>
          <Link to="/settings/sales-executives/create">
            <Button className="w-full sm:w-auto h-9 sm:h-10 text-xs sm:text-sm">
              <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
              Add Executive
            </Button>
          </Link>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by name..."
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
      ) : executives.length === 0 ? (
        <Card>
          <CardContent className="p-6 sm:p-12 text-center">
            <Users className="h-10 w-10 sm:h-12 sm:w-12 mx-auto text-muted-foreground mb-3 sm:mb-4" />
            <h3 className="text-base sm:text-lg font-semibold mb-2">No sales executives found</h3>
            <p className="text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">
              {searchQuery ? "Try adjusting your search criteria" : "Get started by adding your first sales executive"}
            </p>
            <Link to="/settings/sales-executives/create">
              <Button className="h-9 sm:h-10 text-sm">
                <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
                Add Sales Executive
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
              <thead className="bg-primary/10 border-b">
                <tr>
                  <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs sm:text-sm font-semibold text-foreground">Name</th>
                  <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs sm:text-sm font-semibold text-foreground">Email</th>
                  <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs sm:text-sm font-semibold text-foreground">Phone</th>
                  <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs sm:text-sm font-semibold text-foreground">Alternative Phone</th>
                  <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs sm:text-sm font-semibold text-foreground">Address</th>
                  <th className="px-4 lg:px-6 py-3 lg:py-4 text-right text-xs sm:text-sm font-semibold text-foreground">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {executives.map((exec) => (
                  <tr key={exec.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 lg:px-6 py-3 lg:py-4 text-xs sm:text-sm font-medium text-foreground">{exec.full_name}</td>
                    <td className="px-4 lg:px-6 py-3 lg:py-4 text-xs sm:text-sm text-muted-foreground">{exec.email_address}</td>
                    <td className="px-4 lg:px-6 py-3 lg:py-4 text-xs sm:text-sm text-muted-foreground">{exec.primary_phone}</td>
                    <td className="px-4 lg:px-6 py-3 lg:py-4 text-xs sm:text-sm text-muted-foreground">{exec.alternative_phone || '-'}</td>
                    <td className="px-4 lg:px-6 py-3 lg:py-4 text-xs sm:text-sm text-muted-foreground">{exec.address.city || '-'}, {exec.address.state || '-'}</td>
                    <td className="px-4 lg:px-6 py-3 lg:py-4 text-right space-x-1 lg:space-x-2">
                      <Link to={`/settings/sales-executives/view/${exec.id}`}>
                        <Button variant="ghost" size="sm" className="h-8 text-xs">
                          <Eye className="h-3.5 w-3.5 mr-1" />
                          View
                        </Button>
                      </Link>
                      <Link to={`/settings/sales-executives/edit/${exec.id}`}>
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
        {executives.map((exec) => (
          <Card key={exec.id}>
            <CardContent className="p-3 sm:p-4">
              <div className="space-y-2 sm:space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-sm sm:text-base text-foreground truncate">{exec.full_name}</h3>
                    <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">{exec.chp_code}</p>
                  </div>
                </div>
                <div className="text-xs sm:text-sm text-muted-foreground space-y-1">
                  <p className="truncate"><span className="font-medium">Email:</span> {exec.email_address}</p>
                  <p><span className="font-medium">Phone:</span> {exec.primary_phone}</p>
                  {exec.alternative_phone && <p><span className="font-medium">Alt:</span> {exec.alternative_phone}</p>}
                  <p><span className="font-medium">Territory:</span> {exec.territory}</p>
                  <p><span className="font-medium">Location:</span> {exec.address.city || '-'}, {exec.address.state || '-'}</p>
                </div>
                <div className="flex gap-2 pt-2 border-t">
                  <Link to={`/settings/sales-executives/view/${exec.id}`} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full h-8 text-xs">
                      <Eye className="h-3.5 w-3.5 mr-1" />
                      View
                    </Button>
                  </Link>
                  <Link to={`/settings/sales-executives/edit/${exec.id}`} className="flex-1">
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
