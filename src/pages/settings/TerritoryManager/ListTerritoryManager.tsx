import { useState, useEffect } from "react";
import { Search, Plus, Eye, Edit, Loader2, Map } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import type { TerritoryManager } from "@/services/types";
import { useToast } from "@/hooks/use-toast";
import { useDispatch, useSelector } from "react-redux";
import { listTerritoryManagers } from "@/redux/Action/action";
import type { RootState } from "@/redux/Reducer/root-reducer";
import type { AppDispatch } from "@/redux/store";
import { DataTablePagination } from "@/components/DataTablePagination";

export default function ListTerritoryManager() {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const dispatch = useDispatch<AppDispatch>();
  const managers = useSelector((state: RootState) => state.territoryManager.list) as TerritoryManager[];
  const loading = useSelector((state: RootState) => state.territoryManager.loading);
  const error = useSelector((state: RootState) => state.territoryManager.error);
  const pagination = useSelector((state: RootState) => state.territoryManager.pagination);
  const { toast } = useToast();

  useEffect(() => {
    const params: any = {
      page_no: currentPage,
      per_page: perPage,
      is_active: true,
    };
    if (searchQuery) params.name = searchQuery;
    dispatch(listTerritoryManagers(params));
  }, [dispatch, currentPage, perPage, searchQuery]);

  useEffect(() => {
    if (error) {
      toast({ title: "Error", description: error, variant: "destructive" });
    }
  }, [error, toast]);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  return (
    <div className="p-3 sm:p-4 lg:p-8 space-y-4 sm:space-y-6 animate-fade-in">
      <div className="text-xs sm:text-sm text-muted-foreground">
        <Link to="/settings" className="hover:text-foreground">Settings</Link> &gt; <span className="text-foreground font-medium">Territory Managers</span>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-foreground">Territory Managers</h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">Manage territory manager profiles</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
          <Link to="/settings/territory-managers/create">
            <Button className="w-full sm:w-auto h-9 sm:h-10 text-xs sm:text-sm">
              <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
              Add Territory Manager
            </Button>
          </Link>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by name..."
          value={searchQuery}
          onChange={(e) => handleSearchChange(e.target.value)}
          className="pl-10 h-9 sm:h-10 text-sm"
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-8 sm:py-12">
          <Loader2 className="h-6 w-6 sm:h-8 sm:w-8 animate-spin text-primary" />
        </div>
      ) : managers.length === 0 ? (
        <Card>
          <CardContent className="p-6 sm:p-12 text-center">
            <Map className="h-10 w-10 sm:h-12 sm:w-12 mx-auto text-muted-foreground mb-3 sm:mb-4" />
            <h3 className="text-base sm:text-lg font-semibold mb-2">No territory managers found</h3>
            <p className="text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">
              {searchQuery ? "Try adjusting your search criteria" : "Get started by adding your first territory manager"}
            </p>
            <Link to="/settings/territory-managers/create">
              <Button className="h-9 sm:h-10 text-sm">
                <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
                Add Territory Manager
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card className="hidden lg:block overflow-hidden">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-primary/10 border-b">
                    <tr>
                      <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs sm:text-sm font-semibold text-foreground">Unique ID</th>
                      <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs sm:text-sm font-semibold text-foreground">Name</th>
                      <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs sm:text-sm font-semibold text-foreground">Email</th>
                      <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs sm:text-sm font-semibold text-foreground">Mobile</th>
                      <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs sm:text-sm font-semibold text-foreground">Assigned Executives</th>
                      <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs sm:text-sm font-semibold text-foreground">Address</th>
                      <th className="px-4 lg:px-6 py-3 lg:py-4 text-right text-xs sm:text-sm font-semibold text-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {managers.map((manager) => (
                      <tr key={manager.id} className="hover:bg-muted/30 transition-colors">
                        <td className="px-4 lg:px-6 py-3 lg:py-4 text-xs sm:text-sm font-medium text-foreground">{manager.unique_id || '-'}</td>
                        <td className="px-4 lg:px-6 py-3 lg:py-4 text-xs sm:text-sm font-medium text-foreground">{manager.name}</td>
                        <td className="px-4 lg:px-6 py-3 lg:py-4 text-xs sm:text-sm text-muted-foreground">{manager.email}</td>
                        <td className="px-4 lg:px-6 py-3 lg:py-4 text-xs sm:text-sm text-muted-foreground">{manager.mobile_number}</td>
                        <td className="px-4 lg:px-6 py-3 lg:py-4 text-xs sm:text-sm text-muted-foreground">{manager.assigned_sales_executives?.length || 0}</td>
                        <td className="px-4 lg:px-6 py-3 lg:py-4 text-xs sm:text-sm text-muted-foreground">{manager.address?.city || '-'}</td>
                        <td className="px-4 lg:px-6 py-3 lg:py-4 text-right space-x-1 lg:space-x-2">
                          <Link to={`/settings/territory-managers/${manager.id}/view`}>
                            <Button variant="ghost" size="sm" className="h-8 text-xs">
                              <Eye className="h-3.5 w-3.5 mr-1" />
                              View
                            </Button>
                          </Link>
                          <Link to={`/settings/territory-managers/${manager.id}/edit`}>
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

          <div className="lg:hidden space-y-3">
            {managers.map((manager) => (
              <Card key={manager.id}>
                <CardContent className="p-3 sm:p-4">
                  <div className="space-y-2 sm:space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <h3 className="font-semibold text-sm sm:text-base text-foreground truncate">{manager.name}</h3>
                      </div>
                    </div>
                    <div className="text-xs sm:text-sm text-muted-foreground space-y-1">
                      <p className="truncate"><span className="font-medium">Unique ID:</span> {manager.unique_id || '-'}</p>
                      <p className="truncate"><span className="font-medium">Email:</span> {manager.email}</p>
                      <p><span className="font-medium">Mobile:</span> {manager.mobile_number}</p>
                      <p><span className="font-medium">Executives:</span> {manager.assigned_sales_executives?.length || 0}</p>
                      <p><span className="font-medium">Location:</span> {manager.address?.city || '-'}</p>
                    </div>
                    <div className="flex gap-2 pt-2 border-t">
                      <Link to={`/settings/territory-managers/${manager.id}/view`} className="flex-1">
                        <Button variant="outline" size="sm" className="w-full h-8 text-xs">
                          <Eye className="h-3.5 w-3.5 mr-1" />
                          View
                        </Button>
                      </Link>
                      <Link to={`/settings/territory-managers/${manager.id}/edit`} className="flex-1">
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
