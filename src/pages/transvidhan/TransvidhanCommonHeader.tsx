import { Link } from "react-router-dom";
import { Plus, Upload, List } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import React from "react";

export type BreadcrumbData = {
  label: string;
  path?: string;
};

export type TransvidhanCommonHeaderProps = {
  breadcrumbs: BreadcrumbData[];
  title: string;
  subtitle: string;

  // Tabs for switching lists
  activeTab?: string;
  onTabChange?: (tab: string) => void;
  recordsTabLabel?: string; // e.g. "Cryo-P Records", "Cell Collection", etc.
  
  // Link paths
  bulkUploadPath?: string;
  createCasePath: string;
  createCaseLabel?: string;
  hideEnrollmentsButton?: boolean;
};

export function TransvidhanCommonHeader({
  breadcrumbs,
  title,
  subtitle,
  activeTab,
  onTabChange,
  recordsTabLabel = "Records",
  bulkUploadPath,
  createCasePath,
  createCaseLabel = "Create New Case",
  hideEnrollmentsButton = false,
}: TransvidhanCommonHeaderProps) {
  return (
    <div className="sticky top-0 z-20 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 pb-4 border-b -mx-3 sm:-mx-4 lg:-mx-8 px-3 sm:px-4 lg:px-8 pt-3 sm:pt-4 lg:pt-8 -mt-3 sm:-mt-4 lg:-mt-8">
      {/* Breadcrumbs */}
      <Breadcrumb className="mb-4">
        <BreadcrumbList>
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={idx}>
              <BreadcrumbItem>
                {crumb.path ? (
                  <BreadcrumbLink asChild>
                    <Link to={crumb.path} className="text-xs sm:text-sm">
                      {crumb.label}
                    </Link>
                  </BreadcrumbLink>
                ) : (
                  <BreadcrumbPage className="text-xs sm:text-sm">
                    {crumb.label}
                  </BreadcrumbPage>
                )}
              </BreadcrumbItem>
              {idx < breadcrumbs.length - 1 && <BreadcrumbSeparator />}
            </React.Fragment>
          ))}
        </BreadcrumbList>
      </Breadcrumb>

      {/* Header Info & Buttons */}
      <div className="flex flex-col gap-3 sm:gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground">
              {title}
            </h1>
            <p className="text-xs sm:text-sm lg:text-base text-muted-foreground mt-1">
              {subtitle}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            

            {bulkUploadPath && (
              <Link to={bulkUploadPath} className="w-full sm:w-auto">
                <Button variant="outline" className="w-full sm:w-auto text-sm">
                  <Upload className="h-4 w-4 mr-2" />
                  Bulk Upload
                </Button>
              </Link>
            )}

            {!hideEnrollmentsButton && (
              <Link to="/transvidhan/enrollments" className="w-full sm:w-auto">
                <Button variant="outline" className="w-full sm:w-auto text-sm border-primary/20 hover:bg-primary/5">
                  <List className="h-4 w-4 mr-2" />
                  Enrollments
                </Button>
              </Link>
            )}

            <Link to={createCasePath} className="w-full sm:w-auto">
              <Button className="w-full sm:w-auto text-sm bg-primary text-primary-foreground hover:bg-primary/90">
                <Plus className="h-4 w-4 mr-2" />
                {createCaseLabel}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
