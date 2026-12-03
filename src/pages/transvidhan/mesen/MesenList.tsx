import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, Plus, Eye, Edit, Loader2, Upload } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import type { RootState, AppDispatch } from "@/redux/store";
import { listMesenCollection } from "@/redux/Action/action";
import type { MesenListParams } from "@/services/types/mesen";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { DataTablePagination } from "@/components/DataTablePagination";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { TransvidhanCommonHeader } from "../TransvidhanCommonHeader";

export default function MesenList() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { list, listLoading, error, pagination } = useSelector((state: RootState) => state.mesen);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery), 400);
    return () => clearTimeout(t);
  }, [searchQuery]);

  useEffect(() => {
    const params: MesenListParams = {
      page_no: currentPage,
      per_page: perPage,
      ...(debouncedSearch.trim() && { search: debouncedSearch.trim() }),
    };
    dispatch(listMesenCollection(params));
  }, [dispatch, currentPage, perPage, debouncedSearch]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  const idOf = (row: any) => row?.id ?? row?._id;

  return (
    <div className="min-h-screen p-3 sm:p-4 lg:p-8 space-y-4 sm:space-y-6 animate-fade-in relative">
      <TransvidhanCommonHeader
        breadcrumbs={[
          { label: "TransVidhan - HSCT Personalization" }
        ]}
        title="Mesen"
        subtitle="Mesenchymal cell therapy"
        recordsTabLabel="Mesen"
        bulkUploadPath="/transvidhan/mesen/bulk-upload"
        createCasePath="/transvidhan/patient-enrollment"
        createCaseLabel="Create New Case"
      />

      <Card>
        <CardContent className="p-3 sm:p-4">
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by patient name, contact..."
                value={searchQuery}
                onChange={handleSearch}
                className="pl-9 h-9"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {error && (
        <Card className="border-destructive/50">
          <CardContent className="p-4">
            <p className="text-sm text-destructive">{error}</p>
          </CardContent>
        </Card>
      )}

      <Card className="overflow-hidden">
        <CardContent className="p-0">
          {listLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : list.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground text-sm">
              No records found. Create one to get started.
            </div>
          ) : (
            <>
              <div className="border-0 overflow-x-auto">
                <Table className="w-full">
                  <TableHeader className="bg-primary/10">
                    <TableRow className="border-b hover:bg-transparent">
                      <TableHead className="font-semibold text-foreground text-xs lg:text-sm h-10 lg:h-12">Patient</TableHead>
                      <TableHead className="font-semibold text-foreground text-xs lg:text-sm h-10 lg:h-12">Contact</TableHead>
                      <TableHead className="font-semibold text-foreground text-xs lg:text-sm h-10 lg:h-12">Cell Condition</TableHead>
                      <TableHead className="font-semibold text-foreground text-xs lg:text-sm h-10 lg:h-12">Cost</TableHead>
                      <TableHead className="font-semibold text-foreground text-xs lg:text-sm h-10 lg:h-12">Payment</TableHead>
                      <TableHead className="font-semibold text-foreground text-xs lg:text-sm h-10 lg:h-12 hidden lg:table-cell">Created By</TableHead>
                      <TableHead className="font-semibold text-foreground text-xs lg:text-sm h-10 lg:h-12 hidden lg:table-cell">Created By Role</TableHead>
                      <TableHead className="text-right font-semibold text-foreground text-xs lg:text-sm h-10 lg:h-12">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {list.map((row) => (
                      <TableRow key={idOf(row)} className="border-b hover:bg-muted/30 transition-colors">
                        <TableCell className="p-3 lg:p-4 font-medium text-xs lg:text-sm">
                          {(row as any).patient_name || (row as any).recipient_name || ((row as any).first_name ? `${(row as any).first_name} ${(row as any).last_name || ""}`.trim() : "—")}
                        </TableCell>
                        <TableCell className="p-3 lg:p-4 text-xs lg:text-sm">
                          {(row as any).contact_number || (row as any).recipient_contact || (row as any).mobile_number || "—"}
                        </TableCell>
                        <TableCell className="p-3 lg:p-4 text-xs lg:text-sm">
                          {(row as any).cell_condition ? (
                            <Badge variant="secondary" className="font-normal text-[10px] lg:text-xs">
                              {(row as any).cell_condition}
                            </Badge>
                          ) : "—"}
                        </TableCell>
                        <TableCell className="p-3 lg:p-4 font-medium text-xs lg:text-sm">
                          {row.cost != null ? `₹${Number(row.cost).toLocaleString()}` : "—"}
                        </TableCell>
                        <TableCell className="p-3 lg:p-4 text-xs lg:text-sm">
                          {(row as any).mode_of_payment ? (
                            <Badge variant="outline" className="font-normal bg-green-50 text-green-700 hover:bg-green-50 dark:bg-green-950 dark:text-green-300 border-green-200 dark:border-green-800 text-[10px] lg:text-xs">
                              {(row as any).mode_of_payment}
                            </Badge>
                          ) : "—"}
                        </TableCell>
                        <TableCell className="p-3 lg:p-4 text-xs lg:text-sm hidden lg:table-cell">
                          {((row as any).created_by_name as string) || "-"}
                        </TableCell>
                        <TableCell className="p-3 lg:p-4 text-xs lg:text-sm hidden lg:table-cell">
                          {((row as any).created_by_role as string) ? ((row as any).created_by_role as string).replace(/_/g, " ") : "-"}
                        </TableCell>
                        <TableCell className="p-3 lg:p-4 text-right">
                          <div className="flex justify-end gap-1.5 lg:gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-7 lg:h-8 text-xs gap-1.5"
                              onClick={() => navigate(`/transvidhan/mesen/view/${idOf(row)}`)}
                            >
                              <Eye className="h-3.5 w-3.5" />
                              <span className="hidden lg:inline">View</span>
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-7 lg:h-8 text-xs gap-1.5"
                              onClick={() => navigate(`/transvidhan/mesen/edit/${idOf(row)}`)}
                            >
                              <Edit className="h-3.5 w-3.5" />
                              <span className="hidden lg:inline">Edit</span>
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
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
                  onPerPageChange={(perPage) => { setPerPage(perPage); setCurrentPage(1); }}
                />
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
