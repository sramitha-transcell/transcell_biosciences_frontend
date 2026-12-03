import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface PaginationInfo {
  page_no: number;
  per_page: number;
  total_rows: number;
  total_pages: number;
}

interface DataTablePaginationProps {
  pagination: PaginationInfo | null;
  onPageChange: (page: number) => void;
  onPerPageChange: (perPage: number) => void;
  perPageOptions?: number[];
}

export function DataTablePagination({
  pagination,
  onPageChange,
  onPerPageChange,
  perPageOptions = [10, 25, 50, 100],
}: DataTablePaginationProps) {
  if (!pagination) {
    return null;
  }

  const { page_no, per_page, total_rows, total_pages } = pagination;
  const startRow = total_rows === 0 ? 0 : (page_no - 1) * per_page + 1;
  const endRow = Math.min(page_no * per_page, total_rows);

  const handlePrevious = () => {
    if (page_no > 1) {
      onPageChange(page_no - 1);
    }
  };

  const handleNext = () => {
    if (page_no < total_pages) {
      onPageChange(page_no + 1);
    }
  };

  return (
    <div className="flex items-center justify-start px-2 py-4 gap-4 border-t">
      <div className="flex items-center gap-2">
        <p className="text-sm text-muted-foreground">Rows per page:</p>
        <Select
          value={String(per_page)}
          onValueChange={(value) => onPerPageChange(Number(value))}
        >
          <SelectTrigger className="h-8 w-[70px]">
            <SelectValue placeholder={per_page} />
          </SelectTrigger>
          <SelectContent side="top">
            {perPageOptions.map((option) => (
              <SelectItem key={option} value={String(option)}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex items-center gap-6 lg:gap-8">
        <div className="text-sm text-muted-foreground">
          {startRow}-{endRow} of {total_rows}
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            className="h-8 w-8 p-0"
            onClick={handlePrevious}
            disabled={page_no <= 1}
            aria-label="Go to previous page"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            className="h-8 w-8 p-0"
            onClick={handleNext}
            disabled={page_no >= total_pages}
            aria-label="Go to next page"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

