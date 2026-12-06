
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useDispatch } from "react-redux";
import AuthLayout from "../../components/auth/AuthLayout";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";

import Button from "../../components/ui/Button";
import { useLoginMutation } from "../../features/auth/authApi";
import { setCredentials } from "../../features/auth/authSlice";

export default function LoginPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [login, { isLoading }] = useLoginMutation();

  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const response = await login(form).unwrap();

      dispatch(
        setCredentials({
          token: response.token,
          user: response.data.user,
        })
      );

      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        err?.data?.message || "Unable to login. Please try again."
      );
    }
  };


  return (
    <AuthLayout mode="login">
      <div className="mb-8">
        <p className="mb-3 text-xs font-bold uppercase tracking-widest text-[#586666]">
          GET PRODUCTIVE
        </p>
        <h2 className="text-4xl font-bold tracking-tight text-[#203232]">
          Welcome back.
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[#586666]">
          Sign in to pick up where you left off.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#203232]">
              Email address
            </label>

            <div className="relative">
              <Mail
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#909999]"
              />

              <input
                type="email"
                id="auth-email" name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                autoComplete="email"
                required
                className="w-full rounded-xl border border-[#c8cccc] bg-white py-4 pl-11 pr-4 text-sm outline-none transition focus:border-[#203232] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#203232]">
              Password
            </label>

            <div className="relative">
              <LockKeyhole
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#909999]"
              />

              <input
                type={showPassword ? "text" : "password"}
                id="auth-password" name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                className="w-full rounded-xl border border-[#c8cccc] bg-white py-4 pl-11 pr-12 text-sm outline-none transition focus:border-[#203232] focus:bg-white"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#909999]"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && (
            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          <Button
            type="submit"
            loading={isLoading}
            className="w-full py-3.5"
          >
            Sign In
          </Button>
        </form>

      <p className="mt-8 text-center text-sm text-[#586666]">
        New to TaskFlow?{" "}
        <Link
          to="/register"
          className="font-bold text-[#203232] underline-offset-4 hover:underline"
        >
          Create your account
        </Link>
      </p>
    </AuthLayout>
  );
}