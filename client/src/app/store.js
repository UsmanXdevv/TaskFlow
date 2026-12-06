
import {
  configureStore,
  createListenerMiddleware,
  isAnyOf,
} from "@reduxjs/toolkit";

import { setupListeners } from "@reduxjs/toolkit/query";

import { baseApi } from "./api/baseApi";

import authReducer, {
  setCredentials,
  clearAuth,
} from "../features/auth/authSlice";

const authListener = createListenerMiddleware();

authListener.startListening({
  matcher: isAnyOf(setCredentials, clearAuth),

  effect: (action, listenerApi) => {
    const previousToken =
      listenerApi.getOriginalState().auth.token;

    const currentToken =
      listenerApi.getState().auth.token;

    try {
      if (currentToken) {
        localStorage.setItem(
          "taskflow_token",
          currentToken
        );
      } else {
        localStorage.removeItem("taskflow_token");
      }
    } catch {
      console.warn("Session storage unavailable.");
    }

    if (
      previousToken !== currentToken ||
      clearAuth.match(action)
    ) {
      const runningQueries = listenerApi.dispatch(
        baseApi.util.getRunningQueriesThunk()
      );

      const runningMutations = listenerApi.dispatch(
        baseApi.util.getRunningMutationsThunk()
      );

      runningQueries.forEach((query) => query.abort());

      runningMutations.forEach(
        (mutation) => mutation.abort()
      );

      listenerApi.dispatch(
        baseApi.util.resetApiState()
      );
    }
  },
});

export const store = configureStore({
  reducer: {
    [baseApi.reducerPath]: baseApi.reducer,
    auth: authReducer,
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .prepend(authListener.middleware)
      .concat(baseApi.middleware),

  devTools: import.meta.env.DEV,
});

setupListeners(store.dispatch);
