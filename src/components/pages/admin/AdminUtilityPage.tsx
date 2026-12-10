import { useEffect, useState, type FormEvent } from "react";
import {
  AlertTriangle,
  KeyRound,
  Mail,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

type AccountResponse = {
  account?: {
    email?: string;
  };
};

function AdminUtilityPage() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const isProfile = pathname.endsWith("/profile");
  const title = isProfile ? "My Profile" : "Settings";
  const apiBaseUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "");
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [emailMessage, setEmailMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [deleteMessage, setDeleteMessage] = useState("");
  const [emailSaving, setEmailSaving] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [accountDeleting, setAccountDeleting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadAccount() {
      if (!apiBaseUrl) {
        setLoadError("Account settings are not configured.");
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch(`${apiBaseUrl}/api/admin/account`, {
          credentials: "include",
          signal: controller.signal,
        });
        if (response.status === 401) {
          navigate("/admin/login", { replace: true });
          return;
        }
        if (!response.ok) {
          setLoadError("Unable to load administrator account settings.");
          return;
        }

        const result = (await response.json()) as AccountResponse;
        setEmail(result.account?.email ?? "");
      } catch {
        if (!controller.signal.aborted) {
          setLoadError("Unable to reach account settings. Please try again.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadAccount();
    return () => controller.abort();
  }, [apiBaseUrl, navigate]);

  async function handleEmailUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!apiBaseUrl || emailSaving) return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    setEmailSaving(true);
    setEmailMessage("");

    try {
      const response = await fetch(`${apiBaseUrl}/api/admin/account/email`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.get("email"),
          currentPassword: formData.get("currentPassword"),
        }),
      });

      if (response.status === 200) {
        const result = (await response.json()) as AccountResponse;
        setEmail(result.account?.email ?? "");
        setEmailMessage("Email address updated successfully.");
        form.reset();
      } else if (response.status === 401) {
        setEmailMessage("Current password is incorrect.");
      } else if (response.status === 409) {
        setEmailMessage("That email address is already in use.");
      } else if (response.status === 400) {
        setEmailMessage("Enter a valid email address and your current password.");
      } else {
        setEmailMessage("Unable to update the email address. Please try again.");
      }
    } catch {
      setEmailMessage("Unable to reach account settings. Please try again.");
    } finally {
      setEmailSaving(false);
    }
  }

  async function handlePasswordUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!apiBaseUrl || passwordSaving) return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    setPasswordSaving(true);
    setPasswordMessage("");

    try {
      const response = await fetch(`${apiBaseUrl}/api/admin/account/password`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: formData.get("currentPassword"),
          newPassword: formData.get("newPassword"),
        }),
      });

      if (response.status === 200) {
        setPasswordMessage(
          "Password updated. Other active sessions have been signed out.",
        );
        form.reset();
      } else if (response.status === 401) {
        setPasswordMessage("Current password is incorrect.");
      } else if (response.status === 400) {
        setPasswordMessage(
          "Enter your current password and a new password of at least 12 characters.",
        );
      } else {
        setPasswordMessage("Unable to update the password. Please try again.");
      }
    } catch {
      setPasswordMessage("Unable to reach account settings. Please try again.");
    } finally {
      setPasswordSaving(false);
    }
  }

  async function handleAccountDeletion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!apiBaseUrl || accountDeleting) return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    setAccountDeleting(true);
    setDeleteMessage("");

    try {
      const response = await fetch(`${apiBaseUrl}/api/admin/account`, {
        method: "DELETE",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: formData.get("currentPassword"),
          confirmation: formData.get("confirmation"),
        }),
      });

      if (response.status === 200) {
        navigate("/admin/login", { replace: true });
        return;
      }
      if (response.status === 401) {
        setDeleteMessage("Current password is incorrect.");
      } else if (response.status === 400) {
        setDeleteMessage('Enter your current password and type "DELETE" exactly.');
      } else {
        setDeleteMessage("Unable to delete the administrator account. Please try again.");
      }
    } catch {
      setDeleteMessage("Unable to reach account settings. Please try again.");
    } finally {
      setAccountDeleting(false);
    }
  }

  const fieldClass =
    "mt-1.5 min-h-11 w-full rounded-lg border border-[#d9e1eb] bg-white px-3 py-2 text-sm text-[#173b61] outline-none focus:border-[#087bae] focus:ring-4 focus:ring-[#087bae]/10";
  const labelClass = "block text-sm font-semibold text-[#173b61]";
  const buttonClass =
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#087bae] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#066995] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087bae] disabled:cursor-not-allowed disabled:opacity-60";

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#173b61] sm:text-3xl">
          {title}
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Manage the administrator account used to access the IOLA workspace.
        </p>
      </div>

      {isLoading ? (
        <div
          aria-label="Loading administrator account"
          className="h-28 animate-pulse rounded-xl bg-slate-200"
        />
      ) : loadError ? (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {loadError}
        </p>
      ) : (
        <>
          <section className="rounded-xl border border-[#e4e9f0] bg-white p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#edf4fa] text-[#087bae]">
                <ShieldCheck size={19} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 className="text-base font-bold text-[#173b61]">
                  Administrator account
                </h2>
                <p className="mt-1 break-words text-sm text-slate-600">
                  Signed in as <span className="font-semibold">{email}</span>
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-[#e4e9f0] bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <Mail size={18} className="text-[#087bae]" aria-hidden="true" />
              <h2 className="text-base font-bold text-[#173b61]">
                Change email address
              </h2>
            </div>
            <form className="mt-5 space-y-4" onSubmit={handleEmailUpdate}>
              <label className={labelClass}>
                New email address
                <input
                  className={fieldClass}
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                  defaultValue={email}
                />
              </label>
              <label className={labelClass}>
                Current password
                <input
                  className={fieldClass}
                  type="password"
                  name="currentPassword"
                  autoComplete="current-password"
                  required
                />
              </label>
              <button className={buttonClass} type="submit" disabled={emailSaving}>
                {emailSaving ? "Saving..." : "Update email"}
              </button>
              {emailMessage && (
                <p role="status" className="text-sm text-slate-700">
                  {emailMessage}
                </p>
              )}
            </form>
          </section>

          <section className="rounded-xl border border-[#e4e9f0] bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <KeyRound size={18} className="text-[#087bae]" aria-hidden="true" />
              <h2 className="text-base font-bold text-[#173b61]">
                Change password
              </h2>
            </div>
            <p className="mt-2 text-sm leading-5 text-slate-600">
              Changing your password signs out other active sessions.
            </p>
            <form className="mt-5 space-y-4" onSubmit={handlePasswordUpdate}>
              <label className={labelClass}>
                Current password
                <input
                  className={fieldClass}
                  type="password"
                  name="currentPassword"
                  autoComplete="current-password"
                  required
                />
              </label>
              <label className={labelClass}>
                New password
                <input
                  className={fieldClass}
                  type="password"
                  name="newPassword"
                  autoComplete="new-password"
                  required
                  minLength={12}
                  maxLength={72}
                />
                <span className="mt-1 block text-xs font-normal text-slate-500">
                  Use at least 12 characters.
                </span>
              </label>
              <button
                className={buttonClass}
                type="submit"
                disabled={passwordSaving}
              >
                {passwordSaving ? "Updating..." : "Update password"}
              </button>
              {passwordMessage && (
                <p role="status" className="text-sm text-slate-700">
                  {passwordMessage}
                </p>
              )}
            </form>
          </section>

          <section className="rounded-xl border border-red-200 bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2 text-red-800">
              <AlertTriangle size={18} aria-hidden="true" />
              <h2 className="text-base font-bold">Delete administrator account</h2>
            </div>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              This permanently removes administrator access. Enquiry records are
              not affected. You can create a replacement later using the private
              administrator setup command.
            </p>
            <form className="mt-5 space-y-4" onSubmit={handleAccountDeletion}>
              <label className={labelClass}>
                Current password
                <input
                  className={fieldClass}
                  type="password"
                  name="currentPassword"
                  autoComplete="current-password"
                  required
                />
              </label>
              <label className={labelClass}>
                Type DELETE to confirm
                <input
                  className={fieldClass}
                  type="text"
                  name="confirmation"
                  autoComplete="off"
                  required
                  pattern="DELETE"
                />
              </label>
              <button
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-semibold text-red-800 transition hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                type="submit"
                disabled={accountDeleting}
              >
                <Trash2 size={16} aria-hidden="true" />
                {accountDeleting ? "Deleting account..." : "Delete account"}
              </button>
              {deleteMessage && (
                <p role="alert" className="text-sm text-red-800">
                  {deleteMessage}
                </p>
              )}
            </form>
          </section>
        </>
      )}
    </div>
  );
}

export default AdminUtilityPage;
