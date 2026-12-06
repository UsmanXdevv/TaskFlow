
import { Navigate } from "react-router";
import { useSelector } from "react-redux";

export default function GuestRoute({ children }) {
  const { token, status } = useSelector((state) => state.auth);

  if (status === "checking") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f7f7]">
        <p className="text-sm text-[#586666]">
          Checking your session...
        </p>
      </div>
    );
  }

  if (token && status === "authenticated") {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
