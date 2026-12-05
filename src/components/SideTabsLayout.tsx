import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export interface SideTabItem {
  id: string;
  label: string;
  icon: LucideIcon;
}

interface SideTabsLayoutProps {
  tabs: SideTabItem[];
  activeTab: string;
  onTabChange: (id: string) => void;
  children: ReactNode;
}

export function SideTabsLayout({ tabs, activeTab, onTabChange, children }: SideTabsLayoutProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-[250px_1fr] gap-4 sm:gap-6 items-start">
      <Card className="border-0 shadow-sm lg:sticky lg:top-24">
        <CardContent className="p-2">
          <nav className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-x-visible">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onTabChange(tab.id)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap transition-colors text-left w-auto lg:w-full ${
                    isActive
                      ? "bg-[#69000e] text-white shadow-sm"
                      : "text-slate-700 hover:bg-[#69000e]/10 hover:text-[#69000e]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </CardContent>
      </Card>

      <div className="min-w-0">
        {children}
      </div>
    </div>
  );
}
