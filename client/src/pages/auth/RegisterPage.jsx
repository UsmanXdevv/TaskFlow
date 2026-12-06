
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useDispatch } from "react-redux";
import AuthLayout from "../../components/auth/AuthLayout";
import { Eye, EyeOff, LockKeyhole, Mail, User } from "lucide-react";

import Button from "../../components/ui/Button";
import { useRegisterMutation } from "../../features/auth/authApi";
import { setCredentials } from "../../features/auth/authSlice";

export default function RegisterPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [register, { isLoading }] = useRegisterMutation();

  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    name: "",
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

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (/\s/.test(form.password)) {
      setError("Password cannot contain spaces.");
      return;
    }

    try {
      const response = await register(form).unwrap();

      dispatch(
        setCredentials({
          token: response.token,
          user: response.data.user,
        })
      );

      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        err?.data?.message || "Unable to create account. Please try again."
      );
    }
  };


  return (
    <AuthLayout mode="register">
      <div className="mb-8">
        <p className="mb-3 text-xs font-bold uppercase tracking-widest text-[#586666]">
          GET PRODUCTIVE
        </p>
        <h2 className="text-4xl font-bold tracking-tight text-[#203232]">
          Create your workspace.
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[#586666]">
          Start organizing your work, one task at a time.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#203232]">
              Full name
            </label>

            <div className="relative">
              <User
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#909999]"
              />

              <input
                type="text"
                id="auth-name" name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Your full name"
                autoComplete="name"
                minLength={2}
                maxLength={50}
                required
                className="w-full rounded-xl border border-[#c8cccc] bg-white py-4 pl-11 pr-4 text-sm outline-none transition focus:border-[#203232] focus:bg-white"
              />
            </div>
          </div>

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
                placeholder="Minimum 8 characters"
                autoComplete="new-password"
                minLength={8}
                maxLength={128}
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

            <p className="mt-2 text-xs text-[#909999]">
              Use at least 8 characters without spaces.
            </p>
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
            Create Account
          </Button>
        </form>

      <p className="mt-8 text-center text-sm text-[#586666]">
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-bold text-[#203232] underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}