import { useState, useEffect } from "react";
import { Search, Plus, Eye, Edit, Loader2, Package } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Inventory } from "@/services/types";
import { useToast } from "@/hooks/use-toast";
import { useDispatch, useSelector } from "react-redux";
import { listInventory } from "@/redux/Action/action";
import type { RootState } from "@/redux/Reducer/root-reducer";
import type { AppDispatch } from "@/redux/store";
import { DataTablePagination } from "@/components/DataTablePagination";

export default function Inventory() {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const dispatch = useDispatch<AppDispatch>();
  const inventory = useSelector((state: RootState) => state.inventory?.list) as Inventory[] || [];
  const loading = useSelector((state: RootState) => state.inventory?.loading || false);
  const error = useSelector((state: RootState) => state.inventory?.error);
  const pagination = useSelector((state: RootState) => state.inventory?.pagination);
  const { toast } = useToast();

  // Get user role
  const { user: reduxUser } = useSelector((state: RootState) => state.auth);
  const user = reduxUser || (() => {
    try {
      const storedUser = localStorage.getItem("auth_user") || sessionStorage.getItem("auth_user");
      return storedUser ? JSON.parse(storedUser) : null;
    } catch {
      return null;
    }
  })();

  const userRole = (() => {
    if (!user) return "";
    if (typeof user.role === 'string') return user.role;
    return (user.role as any).code || "";
  })();

  const isAdmin = userRole === "ADMIN" || userRole === "MASTER";

  // Fetch via Redux
  useEffect(() => {
    const params: any = {
      page_no: currentPage,
      per_page: perPage,
      is_active: true,
    };
    if (searchQuery) params.search = searchQuery;
    dispatch(listInventory(params) as any);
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

  const onPageChange = (page: number) => {
    setCurrentPage(page);
  };

  const onPerPageChange = (newPerPage: number) => {
    setPerPage(newPerPage);
    setCurrentPage(1); // Reset to first page when changing per page
  };

  return (
    <div className="p-3 sm:p-4 lg:p-8 space-y-4 sm:space-y-6 animate-fade-in">
      {/* Breadcrumb */}
      <div className="text-xs sm:text-sm text-muted-foreground">
        <Link to="/settings" className="hover:text-foreground">Settings</Link> &gt; <span className="text-foreground font-medium">Inventory</span>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-foreground">Inventory</h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">Manage inventory items and feedback</p>
        </div>
        {!isAdmin && (
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
            <Link to="/settings/inventory/create">
              <Button className="w-full sm:w-auto h-9 sm:h-10 text-sm">
                <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
                Add Item
              </Button>
            </Link>
          </div>
        )}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by name, email, mobile, role..."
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
      ) : inventory.length === 0 ? (
        <Card>
          <CardContent className="p-6 sm:p-12 text-center">
            <Package className="h-10 w-10 sm:h-12 sm:w-12 mx-auto text-muted-foreground mb-3 sm:mb-4" />
            <h3 className="text-base sm:text-lg font-semibold mb-2">No inventory items found</h3>
            <p className="text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">
              {searchQuery ? "Try adjusting your search criteria" : "Get started by adding your first inventory item"}
            </p>
            {!isAdmin && (
              <Link to="/settings/inventory/create">
                <Button className="h-9 sm:h-10 text-sm">
                  <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
                  Add Item
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden lg:block rounded-md border">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground text-sm">Name</th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground text-sm">Mobile</th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground text-sm">Email</th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground text-sm">Role</th>
                    <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground text-sm">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {inventory.map((item) => (
                    <tr key={item.id} className="border-t hover:bg-muted/25 transition-colors">
                      <td className="p-4 align-middle">
                        <div className="font-medium text-sm">{item.name}</div>
                      </td>
                      <td className="p-4 align-middle text-sm">{item.mobile}</td>
                      <td className="p-4 align-middle text-sm">{item.email}</td>
                      <td className="p-4 align-middle">
                        <Badge variant="secondary" className="text-xs">{item.role}</Badge>
                      </td>
                      <td className="p-4 align-middle text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link to={`/settings/inventory/view/${item.id}`}>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </Link>
                          {!isAdmin && (
                            <Link to={`/settings/inventory/edit/${item.id}`}>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <Edit className="h-4 w-4" />
                              </Button>
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Pagination */}
            {pagination && (
              <DataTablePagination
                pagination={pagination}
                onPageChange={onPageChange}
                onPerPageChange={onPerPageChange}
              />
            )}
          </div>

          {/* Mobile Card View */}
          <div className="lg:hidden space-y-3">
            {inventory.map((item) => (
              <Card key={item.id}>
                <CardContent className="p-3 sm:p-4">
                  <div className="space-y-2 sm:space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <h3 className="font-semibold text-sm sm:text-base text-foreground truncate">{item.name}</h3>
                        <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">{item.email}</p>
                      </div>
                      <Badge variant="secondary" className="text-xs shrink-0">{item.role}</Badge>
                    </div>
                    <div className="text-xs sm:text-sm text-muted-foreground">
                      <p><span className="font-medium">Mobile:</span> {item.mobile}</p>
                    </div>
                    <div className="flex gap-2 pt-2 border-t">
                      <Link to={`/settings/inventory/view/${item.id}`} className="flex-1">
                        <Button variant="outline" size="sm" className="w-full h-8 text-xs sm:text-sm">
                          <Eye className="h-3.5 w-3.5 mr-1" />
                          View
                        </Button>
                      </Link>
                      {!isAdmin && (
                        <Link to={`/settings/inventory/edit/${item.id}`} className="flex-1">
                          <Button variant="outline" size="sm" className="w-full h-8 text-xs sm:text-sm">
                            <Edit className="h-3.5 w-3.5 mr-1" />
                            Edit
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          {/* Mobile Pagination */}
          {pagination && (
            <Card className="lg:hidden">
              <CardContent className="p-0">
                <DataTablePagination
                  pagination={pagination}
                  onPageChange={onPageChange}
                  onPerPageChange={onPerPageChange}
                />
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
