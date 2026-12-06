
import { Navigate } from "react-router";
import { useSelector } from "react-redux";
import { LoaderCircle, RefreshCw } from "lucide-react";

export default function ProtectedRoute({ children }) {
  const { token, status } = useSelector((state) => state.auth);

  if (status === "checking") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f7f7]">
        <div className="text-center">
          <LoaderCircle size={35} className="mx-auto animate-spin text-[#203232]" />
          <p className="mt-3 text-sm text-[#586666]">
            Restoring your session...
          </p>
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f7f7] p-5">
        <div className="max-w-sm rounded-2xl border border-[#c8cccc] bg-white p-7 text-center shadow-sm">
          <h2 className="text-xl font-bold text-[#203232]">
            Unable to restore session
          </h2>
          <p className="mt-2 text-sm text-[#586666]">
            Check your internet connection and backend server, then try again.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#203232] px-5 py-3 text-sm font-semibold text-white hover:bg-[#586666]"
          >
            <RefreshCw size={16} />
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (!token || status !== "authenticated") {
    return <Navigate to="/login" replace />;
  }

  return children;
}
