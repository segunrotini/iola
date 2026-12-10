import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CalendarClock,
  Mail,
  MessageCircle,
  Phone,
  UserRound,
} from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  formatEnquiryStatus,
  type Enquiry,
  type EnquiryStatus,
} from "../../admin/adminTypes";
import { getWhatsAppContactUrl } from "../../admin/whatsapp";

type EnquiryDetails = Pick<
  Enquiry,
  | "id"
  | "fullName"
  | "email"
  | "whatsappPhone"
  | "ageGroup"
  | "programInterest"
  | "learningMode"
  | "goals"
  | "submittedAt"
  | "status"
  | "followUpAt"
  | "adminNotes"
>;

type EnquiryDetailsResponse = {
  enquiry: EnquiryDetails;
};

type EditableEnquiryFields = {
  status: EnquiryStatus;
  followUpAt: string | null;
  adminNotes: string;
};

const valueClass =
  "mt-1.5 min-h-11 break-words rounded-lg bg-[#f7f9fc] px-3 py-3 text-sm text-[#173b61]";
const inputClass =
  "mt-1.5 min-h-11 w-full rounded-lg border border-[#d9e1eb] bg-white px-3 py-2 text-sm text-[#173b61] outline-none focus:border-[#087bae] focus:ring-4 focus:ring-[#087bae]/10 disabled:cursor-not-allowed disabled:bg-[#f7f9fc] disabled:opacity-70";

function toLocalDateTimeValue(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 16);
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : date.toLocaleString(undefined, { dateStyle: "long", timeStyle: "short" });
}

function AdminEnquiryDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const apiBaseUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "");
  const [enquiry, setEnquiry] = useState<EnquiryDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [formValues, setFormValues] = useState<EditableEnquiryFields | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState("");
  const whatsappUrl = enquiry
    ? getWhatsAppContactUrl(
        enquiry.whatsappPhone,
        enquiry.fullName,
        enquiry.programInterest,
      )
    : null;

  useEffect(() => {
    const controller = new AbortController();
    if (!apiBaseUrl || !id) {
      void Promise.resolve().then(() => {
        if (!controller.signal.aborted) {
          setErrorMessage(
            !apiBaseUrl
              ? "Enquiry records are not configured. Contact the site administrator."
              : "This enquiry could not be found.",
          );
          setIsLoading(false);
        }
      });
    } else {
      void fetch(
        `${apiBaseUrl}/api/admin/enquiries/${encodeURIComponent(id)}`,
        { credentials: "include", signal: controller.signal },
      )
        .then(async (response) => {
          if (response.status === 401) {
            navigate("/admin/login", { replace: true });
            return null;
          }
          if (response.status === 404 || response.status === 400) {
            throw new Error("This enquiry could not be found.");
          }
          if (!response.ok) throw new Error("Unable to load this enquiry.");
          return (await response.json()) as EnquiryDetailsResponse;
        })
        .then((result) => {
          if (!result || controller.signal.aborted) return;
          setEnquiry(result.enquiry);
          setFormValues({
            status: result.enquiry.status,
            followUpAt: toLocalDateTimeValue(result.enquiry.followUpAt),
            adminNotes: result.enquiry.adminNotes || "",
          });
          setErrorMessage("");
          setIsLoading(false);
        })
        .catch((error: unknown) => {
          if (!controller.signal.aborted) {
            setErrorMessage(
              error instanceof Error && error.message === "This enquiry could not be found."
                ? error.message
                : "Unable to load this enquiry. Please try again.",
            );
            setIsLoading(false);
          }
        });
    }

    return () => controller.abort();
  }, [apiBaseUrl, id, navigate, reloadKey]);

  function retry() {
    setIsLoading(true);
    setErrorMessage("");
    setReloadKey((key) => key + 1);
  }

  function updateFormValue<K extends keyof EditableEnquiryFields>(
    key: K,
    value: EditableEnquiryFields[K],
  ) {
    setFormValues((current) =>
      current ? { ...current, [key]: value } : current,
    );
    setSaveMessage("");
    setSaveError("");
  }

  async function saveChanges() {
    if (!apiBaseUrl || !id || !formValues || isSaving) return;

    setIsSaving(true);
    setSaveMessage("");
    setSaveError("");

    try {
      const response = await fetch(
        `${apiBaseUrl}/api/admin/enquiries/${encodeURIComponent(id)}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            status: formValues.status,
            adminNotes: formValues.adminNotes,
            followUpAt: formValues.followUpAt
              ? new Date(formValues.followUpAt).toISOString()
              : null,
          }),
        },
      );

      if (response.status === 401) {
        navigate("/admin/login", { replace: true });
        return;
      }
      if (response.status === 400) {
        setSaveError("Check the status, notes, and follow-up date, then try again.");
        return;
      }
      if (response.status === 404) {
        setSaveError("This enquiry no longer exists.");
        return;
      }
      if (!response.ok) {
        setSaveError("Unable to save changes. Please try again.");
        return;
      }

      const result = (await response.json()) as EnquiryDetailsResponse;
      setEnquiry(result.enquiry);
      setFormValues({
        status: result.enquiry.status,
        followUpAt: toLocalDateTimeValue(result.enquiry.followUpAt),
        adminNotes: result.enquiry.adminNotes || "",
      });
      setSaveMessage("Changes saved successfully.");
    } catch {
      setSaveError("Unable to reach the enquiry service. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/admin/enquiries"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#087bae] hover:text-[#066995] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087bae]"
        >
          <ArrowLeft size={16} aria-hidden="true" /> Back to enquiries
        </Link>
        <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold text-[#087bae]">Enquiry details</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#173b61] sm:text-3xl">
              {enquiry?.fullName || "Enquiry record"}
            </h1>
            {id && <p className="mt-1 text-sm text-slate-600">Record ID: {id}</p>}
          </div>
          {enquiry && (
            <span className="inline-flex min-h-9 items-center self-start rounded-full bg-[#edf4fa] px-3 text-xs font-semibold text-[#24516f] sm:self-auto">
              {formatEnquiryStatus(enquiry.status as EnquiryStatus)}
            </span>
          )}
        </div>
      </div>

      {isLoading && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-[#e4e9f0] bg-white px-5 py-8 text-sm text-slate-600"
        >
          Loading enquiry details…
        </div>
      )}

      {!isLoading && errorMessage && (
        <div role="alert" className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 sm:flex-row sm:items-center sm:justify-between">
          <p>{errorMessage}</p>
          <button
            type="button"
            onClick={retry}
            className="inline-flex min-h-11 items-center justify-center self-start rounded-lg border border-red-300 bg-white px-3 py-1.5 font-semibold text-red-900 hover:bg-red-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 sm:self-auto"
          >
            Try again
          </button>
        </div>
      )}

      {!isLoading && !errorMessage && enquiry && (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.65fr)_minmax(280px,0.8fr)]">
          <section className="rounded-xl border border-[#e4e9f0] bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-3 border-b border-[#e9edf3] pb-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#edf4fa] text-[#087bae]">
                <UserRound size={19} aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-[#173b61]">Family &amp; learner information</h2>
                <p className="text-sm text-slate-500">Submitted Admissions enquiry details</p>
              </div>
            </div>

            <dl className="mt-5 grid gap-x-6 gap-y-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Guardian / Student Full Name
                </dt>
                <dd className={valueClass}>{enquiry.fullName}</dd>
              </div>
              <div>
                <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <Mail size={14} aria-hidden="true" /> Email Address
                </dt>
                <dd className={valueClass}>{enquiry.email}</dd>
              </div>
              <div>
                <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <Phone size={14} aria-hidden="true" /> WhatsApp Phone Number
                </dt>
                <dd className={valueClass}>
                  {enquiry.whatsappPhone || "Not provided"}
                  {whatsappUrl ? (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-lg bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                    >
                      <MessageCircle size={16} aria-hidden="true" />
                      Contact on WhatsApp
                    </a>
                  ) : (
                    <span className="mt-2 block text-xs font-normal text-slate-500">
                      WhatsApp contact is unavailable for this number.
                    </span>
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Learner Age Group
                </dt>
                <dd className={valueClass}>{enquiry.ageGroup}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Primary Program Interest
                </dt>
                <dd className={valueClass}>{enquiry.programInterest}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Preferred Learning Mode
                </dt>
                <dd className={valueClass}>{enquiry.learningMode}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Specific Learner Goals or Background
                </dt>
                <dd className={`${valueClass} min-h-24 whitespace-pre-wrap leading-6`}>
                  {enquiry.goals || "No additional goals provided."}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Submission date and time
                </dt>
                <dd className={valueClass}>{formatDate(enquiry.submittedAt)}</dd>
              </div>
            </dl>
          </section>

          <aside className="space-y-5">
            <section className="rounded-xl border border-[#e4e9f0] bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-50 text-violet-700">
                  <CalendarClock size={19} aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-[#173b61]">Enquiry management</h2>
                  <p className="text-xs text-slate-500">Current status</p>
                </div>
              </div>
              <label className="mt-5 block text-sm font-semibold text-[#173b61]">
                Status
                <select
                  value={formValues?.status ?? enquiry.status}
                  onChange={(event) =>
                    updateFormValue("status", event.target.value as EnquiryStatus)
                  }
                  disabled={isSaving}
                  className={inputClass}
                >
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="follow-up">Follow-Up</option>
                  <option value="converted">Converted</option>
                  <option value="archived">Archived</option>
                </select>
              </label>

              <label className="mt-4 block text-sm font-semibold text-[#173b61]">
                Schedule follow-up
                <input
                  type="datetime-local"
                  value={formValues?.followUpAt ?? ""}
                  onChange={(event) =>
                    updateFormValue("followUpAt", event.target.value)
                  }
                  disabled={isSaving}
                  className={inputClass}
                />
              </label>
              <button
                type="button"
                onClick={() => updateFormValue("followUpAt", "")}
                disabled={isSaving || !formValues?.followUpAt}
                className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-[#087bae] hover:text-[#066995] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087bae] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Clear follow-up date
              </button>
            </section>

            <section className="rounded-xl border border-[#e4e9f0] bg-white p-5 shadow-sm">
              <label
                htmlFor="admin-notes"
                className="block text-base font-bold text-[#173b61]"
              >
                Admin notes
              </label>
              <p className="mt-1 text-xs leading-5 text-slate-500">
                Private notes for administrators; not shared with the family.
              </p>
              <textarea
                id="admin-notes"
                value={formValues?.adminNotes ?? ""}
                onChange={(event) =>
                  updateFormValue("adminNotes", event.target.value)
                }
                disabled={isSaving}
                maxLength={5000}
                rows={5}
                placeholder="Add a note about this enquiry…"
                className="mt-3 w-full resize-y rounded-lg border border-[#d9e1eb] bg-white px-3 py-2.5 text-sm text-[#173b61] outline-none focus:border-[#087bae] focus:ring-4 focus:ring-[#087bae]/10 disabled:cursor-not-allowed disabled:bg-[#f7f9fc]"
              />
              <p className="mt-1 text-right text-xs text-slate-500">
                {formValues?.adminNotes.length ?? 0}/5000
              </p>
            </section>

            <div className="space-y-3">
              <button
                type="button"
                onClick={saveChanges}
                disabled={isSaving || isLoading || !formValues}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#087bae] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#066995] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087bae] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving ? "Saving changes..." : "Save Changes"}
              </button>
              {saveMessage && (
                <p role="status" className="text-sm text-emerald-800">
                  {saveMessage}
                </p>
              )}
              {saveError && (
                <p role="alert" className="text-sm text-red-800">
                  {saveError}
                </p>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

export default AdminEnquiryDetails;
