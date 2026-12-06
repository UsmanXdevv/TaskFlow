
import { useState } from "react";
import {
  Bell,
  Check,
  CheckCheck,
  Trash2,
  Clock3,
  CircleCheck,
  FolderKanban,
  ListTodo,
  ChevronLeft,
  ChevronRight,
  Inbox,
} from "lucide-react";

import {
  useGetNotificationsQuery,
  useGetUnreadCountQuery,
  useMarkNotificationAsReadMutation,
  useMarkAllNotificationsAsReadMutation,
  useDeleteNotificationMutation,
} from "../../features/notifications/notificationApi";

const PAGE_SIZE = 10;

const getIcon = (type) => {
  switch (type) {
    case "task_created":
    case "task_updated":
      return ListTodo;
    case "task_completed":
      return CircleCheck;
    case "project_created":
    case "project_updated":
      return FolderKanban;
    default:
      return Bell;
  }
};

const formatDate = (value) => {
  if (!value) return "Recently";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Recently";

  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
};

export default function ActivityCenterPage() {
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);

  const queryArgs = {
    page,
    limit: PAGE_SIZE,
    ...(filter === "unread" ? { isRead: false } : {}),
  };

  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetNotificationsQuery(queryArgs);

  const { data: unreadResponse } = useGetUnreadCountQuery();

  const [markAsRead, { isLoading: markingOne }] =
    useMarkNotificationAsReadMutation();

  const [markAllAsRead, { isLoading: markingAll }] =
    useMarkAllNotificationsAsReadMutation();

  const [deleteNotification, { isLoading: deleting }] =
    useDeleteNotificationMutation();

  const notifications = Array.isArray(data?.data) ? data.data : [];
  const unreadCount =
    unreadResponse?.data?.unreadCount ??
    unreadResponse?.unreadCount ??
    0;

  const totalPages = Math.max(
    1,
    Number(data?.totalPages) || 1
  );

  const total = Number(data?.total) || notifications.length;

  const handleFilterChange = (nextFilter) => {
    setFilter(nextFilter);
    setPage(1);
  };

  const handleMarkAsRead = async (id) => {
    try {
      await markAsRead(id).unwrap();
    } catch (error) {
      console.error("Unable to mark notification as read:", error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsRead().unwrap();
    } catch (error) {
      console.error("Unable to mark all notifications as read:", error);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteNotification(id).unwrap();

      if (notifications.length === 1 && page > 1) {
        setPage((current) => current - 1);
      }
    } catch (error) {
      console.error("Unable to delete notification:", error);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-7">
      <section className="relative overflow-hidden rounded-3xl bg-[#203232] px-6 py-8 text-white shadow-lg sm:px-9 sm:py-10">
        <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border-[35px] border-white/5" />
        <div className="pointer-events-none absolute -bottom-28 right-36 h-64 w-64 rounded-full bg-white/5 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm text-white/65">
              <Bell size={16} />
              Your workspace activity
            </div>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Activity Center
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-white/65">
              Keep track of task updates, completed work, and project activity
              in one place.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/10 px-5 py-4 backdrop-blur">
              <p className="text-2xl font-bold tabular-nums">
                {unreadCount}
              </p>
              <p className="mt-1 text-xs text-white/65">Unread</p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/10 px-5 py-4 backdrop-blur">
              <p className="text-2xl font-bold tabular-nums">
                {total}
              </p>
              <p className="mt-1 text-xs text-white/65">Shown total</p>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-[#203232]">
              Your notifications
            </h2>
            <p className="mt-1 text-sm text-[#909999]">
              Review and manage your recent activity.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleMarkAllAsRead}
              disabled={unreadCount === 0 || markingAll}
              className="inline-flex items-center gap-2 rounded-xl border border-[#c8cccc] bg-white px-4 py-2.5 text-sm font-semibold text-[#586666] transition hover:border-[#203232] hover:text-[#203232] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <CheckCheck size={16} />
              {markingAll ? "Updating..." : "Mark all read"}
            </button>

            <button
              onClick={() => refetch()}
              disabled={isFetching}
              className="rounded-xl border border-[#c8cccc] bg-white px-4 py-2.5 text-sm font-semibold text-[#586666] transition hover:bg-[#f5f7f7] disabled:opacity-50"
            >
              {isFetching ? "Refreshing..." : "Refresh"}
            </button>
          </div>
        </div>

        <div className="flex gap-2 border-b border-[#dfe3e3]">
          {[
            { value: "all", label: "All activity" },
            { value: "unread", label: "Unread" },
          ].map((item) => (
            <button
              key={item.value}
              onClick={() => handleFilterChange(item.value)}
              className={`relative px-4 py-3 text-sm font-semibold transition ${
                filter === item.value
                  ? "text-[#203232]"
                  : "text-[#909999] hover:text-[#203232]"
              }`}
            >
              {item.label}
              {filter === item.value && (
                <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[#203232]" />
              )}
            </button>
          ))}
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#dfe3e3] bg-white shadow-sm">
          {isLoading ? (
            <div className="flex flex-col items-center py-16">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#dfe3e3] border-t-[#203232]" />
              <p className="mt-3 text-sm text-[#909999]">
                Loading activity...
              </p>
            </div>
          ) : isError ? (
            <div className="px-5 py-16 text-center">
              <Bell size={30} className="mx-auto text-[#aab2b2]" />
              <h3 className="mt-4 font-semibold text-[#203232]">
                Could not load activity
              </h3>
              <p className="mt-1 text-sm text-[#909999]">
                Please refresh and try again.
              </p>
              <button
                onClick={() => refetch()}
                className="mt-4 rounded-xl bg-[#203232] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#586666]"
              >
                Try again
              </button>
            </div>
          ) : notifications.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f2f5f3] text-[#586666]">
                <Inbox size={25} />
              </div>
              <h3 className="mt-4 font-semibold text-[#203232]">
                {filter === "unread"
                  ? "You're all caught up"
                  : "No activity yet"}
              </h3>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#909999]">
                {filter === "unread"
                  ? "There are no unread notifications right now."
                  : "Task and project updates will appear here as you work."}
              </p>
            </div>
          ) : (
            <div className={isFetching ? "opacity-60 transition-opacity" : ""}>
              {notifications.map((notification) => {
                const Icon = getIcon(notification.type);

                return (
                  <article
                    key={notification._id}
                    className={`flex gap-4 border-b border-[#edf0f0] px-4 py-5 last:border-b-0 sm:px-6 ${
                      !notification.isRead ? "bg-[#f7f9f8]" : ""
                    }`}
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#eaf0ed] text-[#3F4F44]">
                      <Icon size={19} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-[#203232]">
                          {notification.title}
                        </h3>

                        {!notification.isRead && (
                          <span className="rounded-full bg-[#e6eee9] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#3F4F44]">
                            New
                          </span>
                        )}
                      </div>

                      <p className="mt-1.5 text-sm leading-6 text-[#697777]">
                        {notification.message}
                      </p>

                      <p className="mt-3 flex items-center gap-1.5 text-xs text-[#9aa3a3]">
                        <Clock3 size={13} />
                        {formatDate(notification.createdAt)}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-start gap-1">
                      {!notification.isRead && (
                        <button
                          onClick={() => handleMarkAsRead(notification._id)}
                          disabled={markingOne}
                          title="Mark as read"
                          aria-label="Mark as read"
                          className="rounded-lg p-2 text-[#586666] transition hover:bg-[#eaf0ed] hover:text-[#203232] disabled:opacity-40"
                        >
                          <Check size={17} />
                        </button>
                      )}

                      <button
                        onClick={() => handleDelete(notification._id)}
                        disabled={deleting}
                        title="Delete notification"
                        aria-label="Delete notification"
                        className="rounded-lg p-2 text-[#9aa3a3] transition hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {notifications.length > 0 && (
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <p className="text-xs text-[#909999]">
              Page {page} of {totalPages}
            </p>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1 || isFetching}
                className="inline-flex items-center gap-1 rounded-xl border border-[#c8cccc] bg-white px-3 py-2 text-sm font-semibold text-[#586666] transition hover:bg-[#f5f7f7] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={16} />
                Previous
              </button>

              <button
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
                disabled={page >= totalPages || isFetching}
                className="inline-flex items-center gap-1 rounded-xl border border-[#c8cccc] bg-white px-3 py-2 text-sm font-semibold text-[#586666] transition hover:bg-[#f5f7f7] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
