import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Bell, Loader2, ArrowLeft, CheckCircle2, CheckCheck, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { fetchNotificationHistory, markAllNotificationsAsRead, markNotificationAsRead } from "@/redux/Action/action";
import type { RootState } from "@/redux/Reducer/root-reducer";
import type { AppDispatch } from "@/redux/store";
import { formatDistanceToNow } from "date-fns";
import { DataTablePagination } from "@/components/DataTablePagination";

export default function Notifications() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { list: notifications, loading: notificationsLoading, unreadCount, pagination } = useSelector(
    (state: RootState) => state.notification,
  );

  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(20);
  const [expandedNotifications, setExpandedNotifications] = useState<Set<number>>(new Set());

  useEffect(() => {
    dispatch(fetchNotificationHistory({ page_no: currentPage, per_page: perPage }));
  }, [dispatch, currentPage, perPage]);

  const handleMarkAllAsRead = async () => {
    try {
      await dispatch(markAllNotificationsAsRead() as any);
      // Refresh notifications after marking all as read
      dispatch(fetchNotificationHistory({ page_no: currentPage, per_page: perPage }));
    } catch (error) {
      console.error("Failed to mark all notifications as read:", error);
    }
  };

  const handleMarkAsRead = async (notificationId: number | string) => {
    try {
      await dispatch(markNotificationAsRead(notificationId) as any);
      // Refresh notifications after marking as read
      dispatch(fetchNotificationHistory({ page_no: currentPage, per_page: perPage }));
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  };

  const toggleNotificationExpansion = async (notification: { id: number; read_message: boolean }) => {
    // If notification is not read, mark it as read when clicking to expand
    if (!notification.read_message) {
      await handleMarkAsRead(notification.id);
    }
    
    setExpandedNotifications((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(notification.id)) {
        newSet.delete(notification.id);
      } else {
        newSet.add(notification.id);
      }
      return newSet;
    });
  };

  const paginationInfo = pagination
    ? {
        page_no: pagination.page,
        per_page: pagination.limit,
        total_rows: pagination.total,
        total_pages: pagination.totalPages,
      }
    : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <div className="p-4 sm:p-6 lg:p-8 space-y-4 sm:space-y-6 animate-fade-in">
        {/* Breadcrumb */}
        <div className="text-sm text-muted-foreground">
          <span className="text-foreground font-medium">Notifications</span>
        </div>

        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <Bell className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Notifications</h1>
                <p className="text-sm sm:text-base text-muted-foreground mt-1">
                  {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? "s" : ""}` : "All caught up"}
                </p>
              </div>
            </div>
          </div>
          {unreadCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleMarkAllAsRead}
              className="flex items-center gap-2"
            >
              <CheckCheck className="h-4 w-4" />
              Mark all as read
            </Button>
          )}
        </div>

        {/* Notifications List */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>All Notifications</CardTitle>
              {notificationsLoading && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Loading...</span>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {notificationsLoading && notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mb-4" />
                <p className="text-sm text-muted-foreground">Loading notifications...</p>
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12">
                <Bell className="h-12 w-12 text-muted-foreground/50 mb-4" />
                <p className="text-sm font-medium text-foreground mb-1">No notifications</p>
                <p className="text-xs text-muted-foreground">You're all caught up!</p>
              </div>
            ) : (
              <>
                <div className="space-y-1.5">
                  {notifications.map((notification) => {
                    const isExpanded = expandedNotifications.has(notification.id);
                    return (
                      <Card
                        key={notification.id}
                        onClick={() => toggleNotificationExpansion(notification)}
                        className={`cursor-pointer hover:shadow-sm transition-all ${
                          !notification.read_message ? "border-primary/50 bg-primary/5" : "border-border"
                        }`}
                      >
                        <CardContent className="p-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 flex flex-col gap-1">
                              <div className="flex items-start gap-2">
                                {notification.read_message ? (
                                  <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-500 mt-0.5 flex-shrink-0" />
                                ) : (
                                  <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                                )}
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-1.5 mb-0.5">
                                    <p className="text-xs font-semibold text-foreground line-clamp-1">{notification.subject}</p>
                                    {!notification.read_message && (
                                      <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4">
                                        New
                                      </Badge>
                                    )}
                                  </div>
                                  <p className="text-[10px] text-muted-foreground mb-1">
                                    {notification.user_details?.role?.name || notification.user_type}
                                  </p>
                                  <p
                                    className={`text-xs text-muted-foreground whitespace-pre-line mb-1 ${
                                      isExpanded ? "" : "line-clamp-2"
                                    }`}
                                  >
                                    {notification.message}
                                  </p>
                                  <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                                    <span>{formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}</span>
                                    {notification.lead_id && (
                                      <>
                                        <span>•</span>
                                        <span>Lead ID: {notification.lead_id}</span>
                                      </>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="flex-shrink-0 flex items-center gap-1">
                              {notification.read_message ? (
                                <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-500" />
                              ) : (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-6 w-6"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleMarkAsRead(notification.id);
                                  }}
                                  title="Mark as read"
                                >
                                  <Check className="h-3.5 w-3.5 text-muted-foreground hover:text-green-600 dark:hover:text-green-500" />
                                </Button>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
                {paginationInfo && (
                  <div className="mt-4 pt-4 border-t">
                    <DataTablePagination
                      pagination={paginationInfo}
                      onPageChange={setCurrentPage}
                      onPerPageChange={(newPerPage) => {
                        setPerPage(newPerPage);
                        setCurrentPage(1);
                      }}
                    />
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

