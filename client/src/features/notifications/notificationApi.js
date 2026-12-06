
import { baseApi } from "../../app/api/baseApi";

const notificationTags = [
  { type: "Notification", id: "LIST" },
  { type: "Notification", id: "UNREAD" },
];

export const notificationApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getNotifications: builder.query({
      query: ({ page = 1, limit = 10, isRead } = {}) => {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(limit),
        });

        if (typeof isRead === "boolean") {
          params.set("isRead", String(isRead));
        }

        return `/notifications?${params.toString()}`;
      },

      providesTags: (result) => [
        ...(Array.isArray(result?.data)
          ? result.data.map((notification) => ({
              type: "Notification",
              id: notification._id,
            }))
          : []),

        ...notificationTags,
      ],
    }),

    getUnreadCount: builder.query({
      query: () => "/notifications/unread-count",

      providesTags: [
        { type: "Notification", id: "UNREAD" },
      ],
    }),

    markNotificationAsRead: builder.mutation({
      query: (id) => ({
        url: `/notifications/${id}/read`,
        method: "PATCH",
      }),

      invalidatesTags: (result, error, id) =>
        error
          ? []
          : [
              { type: "Notification", id },
              ...notificationTags,
            ],
    }),

    markAllNotificationsAsRead: builder.mutation({
      query: () => ({
        url: "/notifications/read-all",
        method: "PATCH",
      }),

      invalidatesTags: (result, error) =>
        error ? [] : ["Notification"],
    }),

    deleteNotification: builder.mutation({
      query: (id) => ({
        url: `/notifications/${id}`,
        method: "DELETE",
      }),

      invalidatesTags: (result, error, id) =>
        error
          ? []
          : [
              { type: "Notification", id },
              ...notificationTags,
            ],
    }),
  }),
});

export const {
  useGetNotificationsQuery,
  useGetUnreadCountQuery,
  useMarkNotificationAsReadMutation,
  useMarkAllNotificationsAsReadMutation,
  useDeleteNotificationMutation,
} = notificationApi;
