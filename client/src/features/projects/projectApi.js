
import { baseApi } from "../../app/api/baseApi";

export const projectApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProjects: builder.query({
      query: () => "/projects",

      providesTags: (result) => [
        ...(Array.isArray(result?.data)
          ? result.data.map((project) => ({
              type: "Project",
              id: project._id,
            }))
          : []),

        { type: "Project", id: "LIST" },
      ],
    }),

    getProjectById: builder.query({
      query: (id) => `/projects/${id}`,

      providesTags: (result, error, id) => [
        { type: "Project", id },
      ],
    }),

    createProject: builder.mutation({
      query: (projectData) => ({
        url: "/projects",
        method: "POST",
        body: projectData,
      }),

      invalidatesTags: (result, error) =>
        error
          ? []
          : [
              { type: "Project", id: "LIST" },
              "Notification",
            ],
    }),

    updateProject: builder.mutation({
      query: ({ id, ...projectData }) => ({
        url: `/projects/${id}`,
        method: "PUT",
        body: projectData,
      }),

      invalidatesTags: (result, error, { id }) =>
        error
          ? []
          : [
              { type: "Project", id },
              { type: "Project", id: "LIST" },
              "Task",
              "Notification",
            ],
    }),

    deleteProject: builder.mutation({
      query: (id) => ({
        url: `/projects/${id}`,
        method: "DELETE",
      }),

      invalidatesTags: (result, error, id) =>
        error
          ? []
          : [
              { type: "Project", id },
              { type: "Project", id: "LIST" },
              "Task",
            ],
    }),
  }),
});

export const {
  useGetProjectsQuery,
  useGetProjectByIdQuery,
  useCreateProjectMutation,
  useUpdateProjectMutation,
  useDeleteProjectMutation,
} = projectApi;
