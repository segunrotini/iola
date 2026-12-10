import { useState, type FormEvent } from "react";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import logo from "../../../assets/logo.png";

function AdminLogin() {
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const apiBaseUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "");
    if (!apiBaseUrl) {
      setNotice("Sign-in is not configured. Please contact the site administrator.");
      return;
    }

    setIsSubmitting(true);
    setNotice("");

    const form = event.currentTarget;
    const formData = new FormData(form);

    try {
      const response = await fetch(`${apiBaseUrl}/api/admin/auth/login`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.get("email"),
          password: formData.get("password"),
        }),
      });

      if (!response.ok) {
        setNotice(
          response.status === 401
            ? "Invalid email or password."
            : "Unable to sign in right now. Please try again later.",
        );
        return;
      }

      form.reset();
      const requestedPath = (location.state as { from?: unknown } | null)?.from;
      const destination =
        typeof requestedPath === "string" &&
        requestedPath.startsWith("/admin/") &&
        requestedPath !== "/admin/login"
          ? requestedPath
          : "/admin/dashboard";
      navigate(destination, { replace: true });
    } catch {
      setNotice("Unable to reach the sign-in service. Please try again later.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f2f5f9] px-4 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-[#e1e7ef] bg-white shadow-xl md:grid-cols-[0.9fr_1.1fr]">
        <section className="relative hidden min-h-[580px] flex-col justify-between overflow-hidden bg-[#092746] p-10 text-white md:flex">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full border-[48px] border-[#087bae]/20" />
          <div className="absolute -bottom-28 -left-20 h-80 w-80 rounded-full border-[54px] border-[#35b9ab]/15" />
          <Link to="/" className="relative inline-flex items-center">
            <img src={logo} alt="IOLA" className="h-12 w-auto max-w-[180px] object-contain" />
          </Link>
          <div className="relative max-w-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#6ed5d0]">
              Admin workspace
            </p>
            <h1 className="mt-4 text-4xl font-bold leading-tight tracking-tight">
              Enquiry management, made clear.
            </h1>
            <p className="mt-4 text-base leading-7 text-[#d0deec]">
              The workspace for reviewing family enquiries and coordinating
              follow-up with care.
            </p>
          </div>
          <p className="relative text-xs text-[#b8c8d9]">
            Faith • Skills • Opportunity • Global Impact
          </p>
        </section>

        <section className="flex items-center px-6 py-10 sm:px-10 md:px-12">
          <div className="mx-auto w-full max-w-md">
            <Link
              to="/"
              className="inline-flex items-center text-sm font-bold text-[#087bae] md:hidden"
            >
              <img src={logo} alt="IOLA" className="h-10 w-auto max-w-[150px] object-contain" />
            </Link>
            <div className="mt-8 md:mt-0">
              <p className="text-sm font-semibold text-[#087bae]">Welcome back</p>
              <h2 className="mt-1 text-3xl font-bold tracking-tight text-[#173b61]">
                Admin sign in
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Use your administrator account to access enquiry management.
              </p>
            </div>

            <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
              <div>
                <label
                  htmlFor="admin-email"
                  className="mb-1.5 block text-sm font-semibold text-[#173b61]"
                >
                  Email address
                </label>
                <div className="relative">
                  <Mail
                    size={17}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="admin-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="username"
                    placeholder="admin@example.com"
                    className="h-12 w-full rounded-lg border border-[#d9e1eb] bg-white pl-10 pr-3 text-sm text-[#173b61] outline-none transition focus:border-[#087bae] focus:ring-4 focus:ring-[#087bae]/10"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between gap-3">
                  <label
                    htmlFor="admin-password"
                    className="text-sm font-semibold text-[#173b61]"
                  >
                    Password
                  </label>
                  <span className="text-xs text-slate-500">
                    Password reset unavailable
                  </span>
                </div>
                <div className="relative">
                  <LockKeyhole
                    size={17}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="admin-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    className="h-12 w-full rounded-lg border border-[#d9e1eb] bg-white pl-10 pr-12 text-sm text-[#173b61] outline-none transition focus:border-[#087bae] focus:ring-4 focus:ring-[#087bae]/10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-md text-slate-500 transition hover:bg-slate-100 hover:text-[#173b61] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#087bae]"
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                aria-busy={isSubmitting}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#087bae] px-4 text-sm font-semibold text-white transition hover:bg-[#066995] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087bae]"
              >
                {isSubmitting ? "Signing in..." : "Sign in"}
                {!isSubmitting && <ArrowRight size={16} aria-hidden="true" />}
              </button>

              {notice && (
                <p
                  role="alert"
                  className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-5 text-amber-900"
                >
                  {notice}
                </p>
              )}
            </form>

            <div className="mt-7 border-t border-[#e6ebf1] pt-5 text-xs leading-5 text-slate-500">
              Your sign-in is protected by a secure server-managed session.
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default AdminLogin;
