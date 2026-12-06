
import { useState } from "react";
import {
  Bell,
  CheckCheck,
  Trash2,
  Circle,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  Inbox,
} from "lucide-react";

import {
  useGetNotificationsQuery,
  useGetUnreadCountQuery,
  useMarkNotificationAsReadMutation,
  useMarkAllNotificationsAsReadMutation,
  useDeleteNotificationMutation,
} from "../../features/notifications/notificationApi";

const getNotificationIcon = (type) => {
  if (type === "task_created") return "📝";
  if (type === "task_updated") return "✏️";
  if (type === "task_completed") return "✅";
  if (type === "project_created") return "📁";
  if (type === "project_updated") return "📂";
  return "🔔";
};

const getTimeAgo = (date) => {
  const seconds = Math.floor(
    (Date.now() - new Date(date).getTime()) / 1000
  );

  if (!Number.isFinite(seconds) || seconds < 0) return "Just now";
  if (seconds < 60) return "Just now";

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;

  return new Date(date).toLocaleDateString();
};

export default function ActivityCenterPage() {
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);

  const limit = 10;

  const queryArgs = {
    page,
    limit,
    ...(filter === "unread" ? { isRead: false } : {}),
  };

  const {
    data: response,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetNotificationsQuery(queryArgs);

  const { data: unreadResponse } = useGetUnreadCountQuery();

  const [markAsRead, { isLoading: marking }] =
    useMarkNotificationAsReadMutation();

  const [markAllAsRead, { isLoading: markingAll }] =
    useMarkAllNotificationsAsReadMutation();

  const [deleteNotification, { isLoading: deleting }] =
    useDeleteNotificationMutation();

  const notifications = Array.isArray(response?.data)
    ? response.data
    : [];

  const totalPages = response?.totalPages || 1;
  const total = response?.total || notifications.length;

  const unreadCount =
    unreadResponse?.data?.unreadCount ??
    unreadResponse?.unreadCount ??
    response?.unreadCount ??
    0;

  const handleFilterChange = (value) => {
    setFilter(value);
    setPage(1);
  };

  const handleMarkRead = async (id) => {
    try {
      await markAsRead(id).unwrap();
    } catch (error) {
      console.error("Unable to mark notification as read:", error);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllAsRead().unwrap();
    } catch (error) {
      console.error("Unable to mark all notifications as read:", error);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteNotification(id).unwrap();
    } catch (error) {
      console.error("Unable to delete notification:", error);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f7f7] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl space-y-7">

        {/* Header */}
        <div className="relative overflow-hidden rounded-3xl bg-[#203232] p-6 text-white shadow-lg sm:p-8">
          <div className="relative z-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <div className="mb-3 flex items-center gap-2 text-sm font-medium text-[#b9c8c8]">
                <Bell size={17} />
                Workspace Activity
              </div>

              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Activity Center
              </h1>

              <p className="mt-2 max-w-xl text-sm leading-6 text-[#c4d0d0]">
                Stay updated with your latest tasks, projects and workspace activities.
              </p>
            </div>

            <div className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-2xl border border-white/15 bg-white/10">
              <span className="text-3xl font-bold">
                {unreadCount}
              </span>
              <span className="text-xs text-[#c4d0d0]">
                Unread
              </span>
            </div>
          </div>

          <div className="pointer-events-none absolute -right-12 -top-24 h-64 w-64 rounded-full border-[35px] border-white/5" />
        </div>

        {/* Filters */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#dce2e2] bg-white p-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-[#203232]">
              Your notifications
            </h2>
            <p className="mt-1 text-xs text-[#909999]">
              {total} notifications found
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => handleFilterChange("all")}
              className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
                filter === "all"
                  ? "bg-[#203232] text-white"
                  : "bg-[#f5f7f7] text-[#586666] hover:bg-[#e8eded]"
              }`}
            >
              All
            </button>

            <button
              onClick={() => handleFilterChange("unread")}
              className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
                filter === "unread"
                  ? "bg-[#203232] text-white"
                  : "bg-[#f5f7f7] text-[#586666] hover:bg-[#e8eded]"
              }`}
            >
              Unread ({unreadCount})
            </button>

            <button
              onClick={handleMarkAllRead}
              disabled={markingAll || unreadCount === 0}
              className="flex items-center gap-2 rounded-xl border border-[#dce2e2] px-4 py-2 text-sm font-medium text-[#586666] transition hover:bg-[#f5f7f7] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <CheckCheck size={16} />
              Mark all read
            </button>
          </div>
        </div>

        {/* Notification List */}
        <div className="overflow-hidden rounded-2xl border border-[#dce2e2] bg-white">

          {isLoading ? (
            <div className="flex min-h-64 items-center justify-center">
              <LoaderCircle className="animate-spin text-[#203232]" size={30} />
            </div>
          ) : isError ? (
            <div className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">
              <p className="font-semibold text-[#203232]">
                Unable to load notifications
              </p>
              <button
                onClick={refetch}
                className="rounded-xl bg-[#203232] px-5 py-2 text-sm text-white"
              >
                Try again
              </button>
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex min-h-72 flex-col items-center justify-center p-6 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#f5f7f7]">
                <Inbox size={30} className="text-[#909999]" />
              </div>

              <h3 className="font-semibold text-[#203232]">
                No notifications found
              </h3>

              <p className="mt-2 max-w-sm text-sm text-[#909999]">
                {filter === "unread"
                  ? "You're all caught up! You have no unread notifications."
                  : "Your workspace activity will appear here."}
              </p>
            </div>
          ) : (
            <div className={isFetching ? "opacity-60" : ""}>
              {notifications.map((notification) => (
                <div
                  key={notification._id}
                  className={`group flex flex-col gap-4 border-b border-[#edf0f0] p-5 transition last:border-0 hover:bg-[#fafbfb] sm:flex-row sm:items-start ${
                    !notification.isRead ? "bg-[#f7f9f8]" : ""
                  }`}
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#edf1ef] text-xl">
                    {getNotificationIcon(notification.type)}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-[#203232]">
                        {notification.title}
                      </h3>

                      {!notification.isRead && (
                        <span className="rounded-full bg-[#e8eee9] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#3f6650]">
                          New
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-sm leading-6 text-[#586666]">
                      {notification.message}
                    </p>

                    <p className="mt-2 text-xs text-[#909999]">
                      {getTimeAgo(notification.createdAt)}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {!notification.isRead && (
                      <button
                        onClick={() => handleMarkRead(notification._id)}
                        disabled={marking}
                        title="Mark as read"
                        className="rounded-lg p-2 text-[#586666] transition hover:bg-[#e8eded] hover:text-[#203232] disabled:opacity-50"
                      >
                        <CheckCheck size={18} />
                      </button>
                    )}

                    <button
                      onClick={() => handleDelete(notification._id)}
                      disabled={deleting}
                      title="Delete notification"
                      className="rounded-lg p-2 text-[#909999] transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                    >
                      <Trash2 size={18} />
                    </button>

                    {!notification.isRead && (
                      <Circle
                        size={9}
                        className="fill-[#3f6650] text-[#3f6650]"
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pagination */}
        {!isLoading && notifications.length > 0 && (
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <p className="text-sm text-[#909999]">
              Page {page} of {totalPages}
            </p>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1 || isFetching}
                className="flex items-center gap-1 rounded-xl border border-[#dce2e2] bg-white px-4 py-2 text-sm text-[#586666] transition hover:bg-[#f5f7f7] disabled:opacity-40"
              >
                <ChevronLeft size={17} />
                Previous
              </button>

              <button
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
                disabled={page >= totalPages || isFetching}
                className="flex items-center gap-1 rounded-xl border border-[#dce2e2] bg-white px-4 py-2 text-sm text-[#586666] transition hover:bg-[#f5f7f7] disabled:opacity-40"
              >
                Next
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
