import { useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Bell, Loader2 } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "./AppSidebar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { fetchNotificationHistory } from "@/redux/Action/action";
import type { RootState } from "@/redux/Reducer/root-reducer";
import type { AppDispatch } from "@/redux/store";
import { formatDistanceToNow } from "date-fns";

export let lastScellCareSearch = "";
export const setLastScellCareSearch = (search: string) => {
  lastScellCareSearch = search;
};

export default function Layout() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const location = useLocation();
  const { list: notifications, loading: notificationsLoading, unreadCount } = useSelector(
    (state: RootState) => state.notification,
  );

  useEffect(() => {
    if (!location.pathname.startsWith("/scellcare")) {
      setLastScellCareSearch("");
    }
  }, [location.pathname]);

  useEffect(() => {
    return () => {
      setLastScellCareSearch("");
    };
  }, []);

  useEffect(() => {
    dispatch(fetchNotificationHistory({ per_page: 20 }));
  }, [dispatch]);

  const handleNotificationClick = () => {
    navigate("/notifications");
  };

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <AppSidebar />

        <div className="flex-1 flex flex-col min-w-0 min-h-0">
          {/* Top Bar */}
          <header className="sticky top-0 z-40 h-16 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 flex items-center justify-between px-4 shrink-0">
            <div className="flex items-center gap-2">
              <SidebarTrigger />
              <img
                src="/transcellLogo.png"
                alt="Transcell Biosciences"
                className="h-10 w-auto mx-auto object-contain"
              />
            </div>

            <div className="flex items-center gap-3">
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="icon" className="relative h-10 w-10 rounded-full border border-border">
                    <Bell className="h-5 w-5" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-xs font-semibold text-destructive-foreground">
                        {unreadCount > 9 ? "9+" : unreadCount}
                      </span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-96 p-0" align="end">
                  <div className="flex items-center justify-between px-4 py-3 border-b">
                    <div>
                      <p className="text-sm font-semibold">Notifications</p>
                      <p className="text-xs text-muted-foreground">
                        {unreadCount > 0 ? `${unreadCount} unread` : "All caught up"}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {notificationsLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                      ) : (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 text-xs"
                            onClick={() => {
                              navigate("/notifications");
                            }}
                          >
                            View All
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                  <ScrollArea className="h-80">
                    {notifications.length === 0 && !notificationsLoading ? (
                      <div className="p-6 text-center text-sm text-muted-foreground">No notifications available.</div>
                    ) : (
                      <div className="divide-y">
                        {notifications.map((notification) => (
                          <div
                            key={notification.id}
                            onClick={handleNotificationClick}
                            className="p-4 flex flex-col gap-1 cursor-pointer hover:bg-muted/50 transition-colors"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex flex-col gap-1">
                                <p className="text-sm font-semibold text-foreground">{notification.subject}</p>
                                <p className="text-xs text-muted-foreground">
                                  {notification.user_details?.role?.name || notification.user_type}
                                </p>
                              </div>
                              <Badge variant={notification.read_message ? "outline" : "secondary"}>
                                {notification.read_message ? "Read" : "New"}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground whitespace-pre-line">
                              {notification.message}
                            </p>
                            <span className="text-xs text-muted-foreground">
                              {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </ScrollArea>
                </PopoverContent>
              </Popover>
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
