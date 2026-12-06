
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

import { useGetCurrentUserQuery } from "./authApi";

import {
  setUser,
  setAuthError,
} from "./authSlice";

export default function AuthInitializer({ children }) {
  const dispatch = useDispatch();

  const { token, status } = useSelector(
    (state) => state.auth
  );

  const shouldVerify =
    Boolean(token) && status === "checking";

  const {
    currentData,
    isSuccess,
    isError,
    error,
  } = useGetCurrentUserQuery(undefined, {
    skip: !shouldVerify,
    refetchOnMountOrArgChange: true,
  });

  useEffect(() => {
    if (!shouldVerify) return;

    if (isSuccess && currentData?.data?.user) {
      dispatch(setUser(currentData.data.user));
    } else if (isSuccess) {
      dispatch(setAuthError());
    }
  }, [
    shouldVerify,
    isSuccess,
    currentData,
    dispatch,
  ]);

  useEffect(() => {
    if (
      shouldVerify &&
      isError &&
      error?.status !== 401
    ) {
      dispatch(setAuthError());
    }
  }, [
    shouldVerify,
    isError,
    error,
    dispatch,
  ]);

  return children;
}
