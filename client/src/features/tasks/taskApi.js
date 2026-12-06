
import { baseApi } from "../../app/api/baseApi";

export const taskApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getTasks: builder.query({
      query: () => "/tasks",

      providesTags: ["Task"],
    }),

    getTaskById: builder.query({
      query: (id) => `/tasks/${id}`,

      providesTags: ["Task"],
    }),

    createTask: builder.mutation({
      query: (taskData) => ({
        url: "/tasks",
        method: "POST",
        body: taskData,
      }),

      invalidatesTags: (result, error) =>
        error
          ? []
          : ["Task", "Project", "Notification"],
    }),

    updateTask: builder.mutation({
      query: ({ id, ...taskData }) => ({
        url: `/tasks/${id}`,
        method: "PUT",
        body: taskData,
      }),

      invalidatesTags: (result, error) =>
        error
          ? []
          : ["Task", "Project", "Notification"],
    }),

    deleteTask: builder.mutation({
      query: (id) => ({
        url: `/tasks/${id}`,
        method: "DELETE",
      }),

      invalidatesTags: (result, error) =>
        error ? [] : ["Task", "Project"],
    }),
  }),
});

export const {
  useGetTasksQuery,
  useGetTaskByIdQuery,
  useCreateTaskMutation,
  useUpdateTaskMutation,
  useDeleteTaskMutation,
} = taskApi;
