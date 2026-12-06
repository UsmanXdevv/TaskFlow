
import { createSlice } from "@reduxjs/toolkit";

const getSavedToken = () => {
  try {
    return localStorage.getItem("taskflow_token") || null;
  } catch {
    return null;
  }
};

const savedToken = getSavedToken();

const initialState = {
  token: savedToken,
  user: null,
  status: savedToken ? "checking" : "guest",
};

const authSlice = createSlice({
  name: "auth",

  initialState,

  reducers: {
    setCredentials: (state, action) => {
      const { token, user } = action.payload;

      state.token = token;
      state.user = user;
      state.status = "authenticated";
    },

    setUser: (state, action) => {
      if (!state.token) return;

      state.user = action.payload;
      state.status = "authenticated";
    },

    setAuthError: (state) => {
      if (!state.token) return;

      state.status = "error";
    },

    clearAuth: (state) => {
      state.token = null;
      state.user = null;
      state.status = "guest";
    },
  },
});

export const {
  setCredentials,
  setUser,
  setAuthError,
  clearAuth,
} = authSlice.actions;

export default authSlice.reducer;
