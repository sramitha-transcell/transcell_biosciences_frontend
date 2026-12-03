import { useState, useEffect } from "react";
import { Search, Eye, Edit, CreditCard, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useDispatch } from "react-redux";
import { listPregenPaymentTypes } from "@/redux/Action/action";
import type { AppDispatch } from "@/redux/store";
import { DataTablePagination } from "@/components/DataTablePagination";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function PaymentTypes() {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [paymentTypes, setPaymentTypes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState<any>(null);

  const dispatch = useDispatch<AppDispatch>();
  const { toast } = useToast();

  const [activeCategory, setActiveCategory] = useState("Pregen");

  const categories = [
    { value: "Pregen", label: "Pregen" },
    { value: "Transvidhan", label: "Cryo" },
    { value: "Mesen", label: "Mesen" },
    { value: "Procedure", label: "Procedure" },
  ];

  useEffect(() => {
    const fetchPaymentTypes = async () => {
      try {
        setLoading(true);
        const response: any = await dispatch(listPregenPaymentTypes({ 
          category_type: activeCategory, 
          page_no: currentPage, 
          per_page: perPage 
        }));
        
        if (response?.meta?.status) {
          let data = response.data || [];
          if (searchQuery) {
            data = data.filter((pt: any) => 
              pt.payment_type_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
              pt.category_type?.toLowerCase().includes(searchQuery.toLowerCase())
            );
          }
          setPaymentTypes(data);
          setPagination(response.meta.pagination);
        }
      } catch (error: any) {
        toast({
          title: "Error",
          description: error?.message || "Failed to fetch payment types",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchPaymentTypes();
  }, [dispatch, currentPage, perPage, searchQuery, activeCategory, toast]);

  return (
    <div className="p-3 sm:p-4 lg:p-8 space-y-4 sm:space-y-6 animate-fade-in">
      {/* Breadcrumb */}
      <div className="text-xs sm:text-sm text-muted-foreground">
        <Link to="/settings" className="hover:text-foreground">Settings</Link> &gt; <span className="text-foreground font-medium">Payment Types</span>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-foreground">Payment Types</h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1">Manage payment types across all categories</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder={`Search by name in ${categories.find(c => c.value === activeCategory)?.label}...`}
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setCurrentPage(1);
          }}
          className="pl-10 h-9 sm:h-10 text-sm"
        />
      </div>

      <Tabs value={activeCategory} onValueChange={(val) => { setActiveCategory(val); setCurrentPage(1); setSearchQuery(""); }} className="w-full">
        <TabsList className="grid w-full grid-cols-4 mb-6 bg-muted/50 p-1">
          {categories.map((cat) => (
            <TabsTrigger key={cat.value} value={cat.value} className="text-xs sm:text-sm rounded-md transition-all">
              {cat.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={activeCategory} className="mt-0 focus-visible:outline-none">
          {/* Loading State */}
      {loading ? (
        <div className="flex items-center justify-center py-8 sm:py-12">
          <Loader2 className="h-6 w-6 sm:h-8 sm:w-8 animate-spin text-primary" />
        </div>
      ) : paymentTypes.length === 0 ? (
        <Card>
          <CardContent className="p-6 sm:p-12 text-center">
            <CreditCard className="h-10 w-10 sm:h-12 sm:w-12 mx-auto text-muted-foreground mb-3 sm:mb-4" />
            <h3 className="text-base sm:text-lg font-semibold mb-2">No payment types found</h3>
            <p className="text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">
              {searchQuery ? "Try adjusting your search criteria" : "No payment types available in the system"}
            </p>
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
                      <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs sm:text-sm font-semibold text-foreground">Category</th>
                      <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs sm:text-sm font-semibold text-foreground">Amount (₹)</th>
                      <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs sm:text-sm font-semibold text-foreground">Duration</th>
                      <th className="px-4 lg:px-6 py-3 lg:py-4 text-left text-xs sm:text-sm font-semibold text-foreground">Status</th>
                      <th className="px-4 lg:px-6 py-3 lg:py-4 text-right text-xs sm:text-sm font-semibold text-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {paymentTypes.map((pt) => (
                      <tr key={pt.id} className="hover:bg-muted/30 transition-colors">
                        <td className="px-4 lg:px-6 py-3 lg:py-4">
                          <div className="flex flex-col">
                            <span className="text-xs sm:text-sm font-bold text-foreground">{pt.payment_type_name}</span>
                            <span className="text-xs text-muted-foreground mt-0.5 line-clamp-1" title={pt.description}>{pt.description}</span>
                          </div>
                        </td>
                        <td className="px-4 lg:px-6 py-3 lg:py-4 text-xs sm:text-sm text-muted-foreground">
                           <Badge variant="outline">
                             {pt.category_type === "Transvidhan" ? "Cryo" : pt.category_type}
                           </Badge>
                        </td>
                        <td className="px-4 lg:px-6 py-3 lg:py-4 text-xs sm:text-sm font-medium">
                          {pt.amount?.toLocaleString()}
                        </td>
                        <td className="px-4 lg:px-6 py-3 lg:py-4 text-xs sm:text-sm text-muted-foreground">{pt.duration || "N/A"}</td>
                        <td className="px-4 lg:px-6 py-3 lg:py-4">
                          <Badge variant={pt.is_active ? "default" : "secondary"}>
                            {pt.is_active ? "Active" : "Inactive"}
                          </Badge>
                        </td>
                        <td className="px-4 lg:px-6 py-3 lg:py-4 text-right space-x-1 lg:space-x-2">
                          <Link to={`/settings/payment-types/view/${pt.id}`}>
                            <Button variant="ghost" size="sm" className="h-8 text-xs">
                              <Eye className="h-3.5 w-3.5 mr-1" />
                              View
                            </Button>
                          </Link>
                          <Link to={`/settings/payment-types/edit/${pt.id}`}>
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
              {pagination && pagination.total_pages > 1 && (
                <DataTablePagination
                  pagination={{
                    page_no: pagination.page_no,
                    per_page: pagination.per_page,
                    total_rows: pagination.total_rows,
                    total_pages: pagination.total_pages,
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
            {paymentTypes.map((pt) => (
              <Card key={pt.id}>
                <CardContent className="p-3 sm:p-4">
                  <div className="space-y-2 sm:space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2 min-w-0 flex-1">
                        <CreditCard className="h-4 w-4 sm:h-5 sm:w-5 text-primary shrink-0 mt-0.5" />
                        <div className="min-w-0 flex-1">
                          <h3 className="font-semibold text-sm sm:text-base text-foreground truncate">{pt.payment_type_name}</h3>
                          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 line-clamp-2">{pt.description}</p>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-[10px] sm:text-xs shrink-0">
                        {pt.category_type === "Transvidhan" ? "Cryo" : pt.category_type}
                      </Badge>
                    </div>
                    <div className="text-xs sm:text-sm text-muted-foreground space-y-1">
                      <p><span className="font-medium">Amount:</span> ₹{pt.amount?.toLocaleString()}</p>
                      <p><span className="font-medium">Duration:</span> {pt.duration || "N/A"}</p>
                      <p><span className="font-medium">Status:</span> {pt.is_active ? "Active" : "Inactive"}</p>
                    </div>
                    <div className="flex gap-2 pt-2 border-t">
                      <Link to={`/settings/payment-types/view/${pt.id}`} className="flex-1">
                        <Button variant="outline" size="sm" className="w-full h-8 text-xs">
                          <Eye className="h-3.5 w-3.5 mr-1" />
                          View
                        </Button>
                      </Link>
                      <Link to={`/settings/payment-types/edit/${pt.id}`} className="flex-1">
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
          {pagination && pagination.total_pages > 1 && (
            <Card className="lg:hidden">
              <CardContent className="p-0">
                <DataTablePagination
                  pagination={{
                    page_no: pagination.page_no,
                    per_page: pagination.per_page,
                    total_rows: pagination.total_rows,
                    total_pages: pagination.total_pages,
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
      </TabsContent>
      </Tabs>
    </div>
  );
}
