import Modal from "../ui/Modal";

import GlobalSearch from "./GlobalSearch";
import { useState } from "react";

import { useDispatch, useSelector } from "react-redux";

import { Link, useNavigate } from "react-router";



import {

  Menu,


  Bell,

  ChevronDown,

  Plus,

  LogOut,

  UserRound,

  Check,

  CheckCheck,

  Trash2,

  Clock3,

  CircleCheck,

  FolderKanban,

  ListTodo,

  X,

} from "lucide-react";



import Button from "../ui/Button";

import { clearAuth } from "../../features/auth/authSlice";



import {

  useGetNotificationsQuery,

  useGetUnreadCountQuery,

  useMarkNotificationAsReadMutation,

  useMarkAllNotificationsAsReadMutation,

  useDeleteNotificationMutation,

} from "../../features/notifications/notificationApi";



const getNotificationsList = (response) => {

  if (Array.isArray(response?.data)) {

    return response.data;

  }



  if (Array.isArray(response?.data?.notifications)) {

    return response.data.notifications;

  }



  if (Array.isArray(response?.notifications)) {

    return response.notifications;

  }



  return [];

};



const getUnreadCount = (response) => {

  const count =

    response?.data?.unreadCount ??

    response?.unreadCount ??

    response?.data?.count ??

    response?.count ??

    0;



  return Number(count) || 0;

};



const formatRelativeTime = (dateValue) => {

  if (!dateValue) return "Recently";



  const date = new Date(dateValue);



  if (Number.isNaN(date.getTime())) return "Recently";



  const seconds = Math.round((date.getTime() - Date.now()) / 1000);

  const formatter = new Intl.RelativeTimeFormat("en", {

    numeric: "auto",

  });



  if (Math.abs(seconds) < 60) {

    return formatter.format(seconds, "second");

  }



  if (Math.abs(seconds) < 3600) {

    return formatter.format(Math.round(seconds / 60), "minute");

  }



  if (Math.abs(seconds) < 86400) {

    return formatter.format(Math.round(seconds / 3600), "hour");

  }



  if (Math.abs(seconds) < 604800) {

    return formatter.format(Math.round(seconds / 86400), "day");

  }



  return date.toLocaleDateString("en", {

    month: "short",

    day: "numeric",

  });

};



const getNotificationIcon = (type) => {

  switch (type) {

    case "task_created": case "task_updated":

      return ListTodo;



    case "task_completed":

      return CircleCheck;



    case "project_created": case "project_updated":

      return FolderKanban;



    default:

      return Bell;

  }

};



export default function Header({ onMenuClick, onCreateTask }) {

  const dispatch = useDispatch();

  const navigate = useNavigate();



  const user = useSelector((state) => state.auth.user);



  const [profileOpen, setProfileOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);

  const [notificationsOpen, setNotificationsOpen] = useState(false);



  const {

    data: unreadResponse,

  } = useGetUnreadCountQuery(undefined, {

    pollingInterval: 60000,

  });



  const {

    data: notificationsResponse,

    isLoading: notificationsLoading,

    isError: notificationsError,

  } = useGetNotificationsQuery(

    { page: 1, limit: 5 },

    { skip: !notificationsOpen }

  );



  const [markNotificationAsRead, { isLoading: markingOne }] =

    useMarkNotificationAsReadMutation();



  const [markAllNotificationsAsRead, { isLoading: markingAll }] =

    useMarkAllNotificationsAsReadMutation();



  const [deleteNotification] = useDeleteNotificationMutation();



  const unreadCount = getUnreadCount(unreadResponse);

  const notifications = getNotificationsList(notificationsResponse);



  const handleLogout = () => {

    setProfileOpen(false);

    setNotificationsOpen(false);

    dispatch(clearAuth());

    navigate("/login", { replace: true });

  };



  const handleNotificationToggle = () => {

    setProfileOpen(false);

    setNotificationsOpen((previous) => !previous);

  };



  const handleMarkAsRead = async (notification) => {

    if (!notification?._id || notification.isRead) return;



    try {

      await markNotificationAsRead(notification._id).unwrap();

    } catch (error) {

      console.error("Unable to mark notification as read:", error);

    }

  };



  const handleMarkAllAsRead = async () => {

    try {

      await markAllNotificationsAsRead().unwrap();

    } catch (error) {

      console.error("Unable to mark all notifications as read:", error);

    }

  };



  const handleDeleteNotification = async (id) => {

    try {

      await deleteNotification(id).unwrap();

    } catch (error) {

      console.error("Unable to delete notification:", error);

    }

  };



  const initial = user?.name?.trim()?.charAt(0)?.toUpperCase() || "U";



  return (

    <header className="sticky top-0 z-30 flex h-20 items-center justify-between gap-4 border-b border-[#c8cccc] bg-white/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">

      <div className="flex min-w-0 items-center gap-3">

        <button

          onClick={onMenuClick}

          className="rounded-lg p-2 text-[#586666] transition hover:bg-[#f5f7f7] hover:text-[#203232] lg:hidden"

          aria-label="Open navigation"

        >

          <Menu size={22} />

        </button>



        <div className="hidden min-w-0 sm:block">

          <h2 className="truncate text-sm font-semibold text-[#203232]">

            Workspace

          </h2>

          <p className="text-xs text-[#909999]">

            Manage your work efficiently

          </p>

        </div>



        <GlobalSearch />

      

      </div>



      <div className="flex shrink-0 items-center gap-2 sm:gap-4">

        <Button onClick={onCreateTask} className="hidden sm:inline-flex">

          <Plus size={17} />

          Create Task

        </Button>



        <button

          onClick={onCreateTask}

          className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#203232] text-white transition hover:bg-[#586666] sm:hidden"

          aria-label="Create task"

        >

          <Plus size={20} />

        </button>



        {/* Notifications */}

        <div className="relative">

          <button

            onClick={handleNotificationToggle}

            aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}

            aria-expanded={notificationsOpen}

            className={`relative rounded-xl p-2.5 transition ${

              notificationsOpen

                ? "bg-[#f5f7f7] text-[#203232]"

                : "text-[#586666] hover:bg-[#f5f7f7] hover:text-[#203232]"

            }`}

          >

            <Bell size={20} />



            {unreadCount > 0 && (

              <span className="absolute -right-1 -top-1 flex h-[19px] min-w-[19px] items-center justify-center rounded-full border-2 border-white bg-red-500 px-1 text-[10px] font-bold leading-none text-white">

                {unreadCount > 99 ? "99+" : unreadCount}

              </span>

            )}

          </button>



          {notificationsOpen && (

            <>

              <button

                aria-label="Close notifications"

                className="fixed inset-0 z-40 cursor-default"

                onClick={() => setNotificationsOpen(false)}

              />



              <div className="absolute right-0 top-full z-50 mt-3 w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-[#c8cccc] bg-white shadow-2xl">

                {/* Dropdown header */}

                <div className="flex items-center justify-between border-b border-[#e8ebeb] px-4 py-4">

                  <div>

                    <h3 className="text-sm font-bold text-[#203232]">

                      Notifications

                    </h3>

                    <p className="mt-0.5 text-xs text-[#909999]">

                      {unreadCount > 0

                        ? `${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}`

                        : "You're all caught up"}

                    </p>

                  </div>



                  <div className="flex items-center gap-1">

                    {unreadCount > 0 && (

                      <button

                        onClick={handleMarkAllAsRead}

                        disabled={markingAll}

                        className="flex items-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold text-[#586666] transition hover:bg-[#f5f7f7] hover:text-[#203232] disabled:opacity-50"

                      >

                        <CheckCheck size={15} />

                        <span className="hidden sm:inline">

                          {markingAll ? "Updating..." : "Mark all read"}

                        </span>

                      </button>

                    )}



                    <button

                      onClick={() => setNotificationsOpen(false)}

                      className="rounded-lg p-2 text-[#909999] transition hover:bg-[#f5f7f7] hover:text-[#203232]"

                      aria-label="Close"

                    >

                      <X size={16} />

                    </button>

                  </div>

                </div>



                {/* Notification list */}

                <div className="max-h-[390px] overflow-y-auto">

                  {notificationsLoading ? (

                    <div className="flex flex-col items-center justify-center px-4 py-12">

                      <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#dce2e2] border-t-[#203232]" />

                      <p className="mt-3 text-xs text-[#909999]">

                        Loading notifications...

                      </p>

                    </div>

                  ) : notificationsError ? (

                    <div className="px-5 py-10 text-center">

                      <Bell

                        size={25}

                        className="mx-auto text-[#aab2b2]"

                      />

                      <p className="mt-3 text-sm font-semibold text-[#203232]">

                        Unable to load notifications

                      </p>

                      <p className="mt-1 text-xs text-[#909999]">

                        Please try opening the panel again.

                      </p>

                    </div>

                  ) : notifications.length === 0 ? (

                    <div className="px-5 py-12 text-center">

                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f5f7f7] text-[#909999]">

                        <Bell size={22} />

                      </div>

                      <p className="mt-3 text-sm font-semibold text-[#203232]">

                        No notifications yet

                      </p>

                      <p className="mt-1 text-xs text-[#909999]">

                        Updates about your tasks and projects will appear here.

                      </p>

                    </div>

                  ) : (

                    <div className="divide-y divide-[#edf0f0]">

                      {notifications.map((notification) => {

                        const NotificationIcon = getNotificationIcon(

                          notification.type

                        );



                        return (

                          <div

                            key={notification._id}

                            className={`group flex gap-3 px-4 py-4 transition hover:bg-[#f8f9f9] ${

                              !notification.isRead ? "bg-[#f5f8f7]" : "bg-white"

                            }`}

                          >

                            <div

                              className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${

                                notification.type === "task_completed"

                                  ? "bg-emerald-50 text-emerald-600"

                                  : "bg-[#eaf0ed] text-[#3F4F44]"

                              }`}

                            >

                              <NotificationIcon size={17} />

                            </div>



                            <div className="min-w-0 flex-1">

                              <button

                                onClick={() => handleMarkAsRead(notification)}

                                disabled={markingOne}

                                className="block w-full text-left"

                              >

                                <div className="flex items-start justify-between gap-2">

                                  <p className="text-sm font-semibold text-[#203232]">

                                    {notification.title}

                                  </p>



                                  {!notification.isRead && (

                                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#3F4F44]" />

                                  )}

                                </div>



                                <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#697777]">

                                  {notification.message}

                                </p>



                                <span className="mt-2 flex items-center gap-1 text-[11px] text-[#9aa3a3]">

                                  <Clock3 size={12} />

                                  {formatRelativeTime(notification.createdAt)}

                                  {notification.isRead && (

                                    <span className="ml-1 flex items-center gap-1 text-emerald-600">

                                      <Check size={11} />

                                      Read

                                    </span>

                                  )}

                                </span>

                              </button>

                            </div>



                            <button

                              onClick={() =>

                                handleDeleteNotification(notification._id)

                              }

                              className="self-start rounded-lg p-2 text-[#a0aaaa] opacity-100 transition hover:bg-red-50 hover:text-red-600 sm:opacity-0 sm:group-hover:opacity-100"

                              aria-label="Delete notification"

                              title="Delete notification"

                            >

                              <Trash2 size={15} />

                            </button>

                          </div>

                        );

                      })}

                    </div>

                  )}

                </div>



                <div className="border-t border-[#e8ebeb] bg-[#fafbfb] px-4 py-3">
                    <p className="mb-2 text-center text-[11px] text-[#909999]">
                      Showing your 5 most recent notifications
                    </p>

                    <Link
                      to="/activity"
                      onClick={() => setNotificationsOpen(false)}
                      className="flex items-center justify-center rounded-xl bg-[#f0f3f2] px-4 py-2.5 text-sm font-semibold text-[#203232] transition hover:bg-[#e5ebe8]"
                    >
                      View all notifications
                    </Link>
                  </div>

              </div>

            </>

          )}

        </div>



        <div className="hidden h-8 w-px bg-[#c8cccc] sm:block" />



        {/* Profile dropdown */}

        <div className="relative">

          <button

            onClick={() => {

              setNotificationsOpen(false);

              setProfileOpen(!profileOpen);

            }}

            aria-expanded={profileOpen}

            className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-[#f5f7f7]"

          >

            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#203232] to-[#586666] text-sm font-bold text-white">

              {initial}

            </div>



            <div className="hidden text-left md:block">

              <p className="max-w-32 truncate text-sm font-semibold text-[#203232]">

                {user?.name || "User"}

              </p>

              <p className="text-xs text-[#909999]">

                {user?.role === "admin" ? "Administrator" : "Workspace User"}

              </p>

            </div>



            <ChevronDown

              size={15}

              className="hidden text-[#909999] md:block"

            />

          </button>



          {profileOpen && (

            <>

              <button

                aria-label="Close profile menu"

                className="fixed inset-0 z-40 cursor-default"

                onClick={() => setProfileOpen(false)}

              />



              <div className="absolute right-0 top-full z-50 mt-3 w-64 rounded-2xl border border-[#c8cccc] bg-white p-3 shadow-xl">

                <div className="border-b border-[#c8cccc] px-3 pb-3">

                  <p className="truncate text-sm font-semibold text-[#203232]">

                    {user?.name}

                  </p>

                  <p className="mt-1 truncate text-xs text-[#909999]">

                    {user?.email}

                  </p>

                </div>



                <div className="mt-2 space-y-1">

                  <button

                    onClick={() => setProfileOpen(false)}

                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[#586666] hover:bg-[#f5f7f7]"

                  >

                    <UserRound size={17} />

                    My Account

                  </button>



                  <button

                    onClick={() => {
      setProfileOpen(false);
      setLogoutOpen(true);
    }}

                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"

                  >

                    <LogOut size={17} />

                    Sign Out

                  </button>

                </div>

              </div>

            </>

          )}

        </div>

      </div>

          <Modal
        open={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        title="Leaving your workspace?"
        description="Sign out of your TaskFlow account."
      >
        <div className="py-3">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#e4eee8] text-[#203232]">
            <LogOut size={28} />
          </div>

          <div className="mt-5 text-center">
            <h3 className="text-xl font-bold text-[#203232]">
              See you soon!
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-[#586666]">
              Your saved tasks and projects will be waiting for you.
              Sign in again whenever you are ready to continue.
            </p>
          </div>

          <div className="mt-6 flex items-center gap-3 rounded-2xl border border-[#c8cccc] bg-[#f5f7f7] p-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#203232] font-bold text-white">
              {initial}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-[#203232]">
                {user?.name || "Workspace user"}
              </p>
              <p className="truncate text-xs text-[#586666]">
                {user?.email}
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setLogoutOpen(false)}
              className="rounded-xl border border-[#c8cccc] px-4 py-3 text-sm font-semibold text-[#203232] transition hover:bg-[#f5f7f7]"
            >
              Stay here
            </button>

            <button
              type="button"
              onClick={() => {
                setLogoutOpen(false);
                handleLogout();
              }}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#203232] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#3c5353]"
            >
              <LogOut size={16} />
              Sign out
            </button>
          </div>
        </div>
      </Modal>

    </header>

  );

}
