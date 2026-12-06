
import {
  createApi,
  fetchBaseQuery,
} from "@reduxjs/toolkit/query/react";

import { clearAuth } from "../../features/auth/authSlice";

const baseUrl =
  import.meta.env.VITE_API_URL?.trim() ||
  (import.meta.env.DEV
    ? "http://localhost:5000/api/v1"
    : "/api/v1");

const rawBaseQuery = fetchBaseQuery({
  baseUrl,

  credentials: "include",

  prepareHeaders: (headers, { getState }) => {
    const token = getState().auth?.token;

    if (token) {
      headers.set("authorization", `Bearer ${token}`);
    }

    return headers;
  },
});

const baseQueryWithAuth = async (
  args,
  api,
  extraOptions
) => {
  const requestToken = api.getState().auth?.token;

  const result = await rawBaseQuery(
    args,
    api,
    extraOptions
  );

  const isPublicAuthEndpoint = [
    "login",
    "register",
  ].includes(api.endpoint);

  if (
    result.error?.status === 401 &&
    !isPublicAuthEndpoint &&
    requestToken &&
    requestToken === api.getState().auth?.token
  ) {
    api.dispatch(clearAuth());
  }

  return result;
};

export const baseApi = createApi({
  reducerPath: "api",

  baseQuery: baseQueryWithAuth,

  tagTypes: [
    "User",
    "Task",
    "Project",
    "Notification",
  ],

  endpoints: () => ({}),
});
