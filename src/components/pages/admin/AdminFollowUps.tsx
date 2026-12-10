import { useEffect, useState } from "react";
import {
  CalendarClock,
  CheckCircle2,
  Clock3,
  Filter,
  MessageCircle,
  UserPlus,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { formatEnquiryStatus, type EnquiryStatus } from "../../admin/adminTypes";
import { getWhatsAppContactUrl } from "../../admin/whatsapp";

type FollowUpFilter = "due-today" | "overdue" | "upcoming" | "all";

type FollowUpRecord = {
  id: string;
  fullName: string;
  whatsappPhone: string;
  programInterest: string;
  followUpAt: string;
  status: EnquiryStatus;
};

type FollowUpResponse = {
  summary: {
    dueToday: number;
    overdue: number;
    upcoming: number;
    awaitingContact: number;
  };
  enquiries: FollowUpRecord[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
};

type SummaryCard = {
  label: string;
  value: keyof FollowUpResponse["summary"];
  icon: LucideIcon;
  tone: string;
  description: string;
};

const summaryCards: SummaryCard[] = [
  {
    label: "Due today",
    value: "dueToday",
    icon: CalendarClock,
    tone: "bg-sky-50 text-sky-700",
    description: "Scheduled for today",
  },
  {
    label: "Overdue",
    value: "overdue",
    icon: Clock3,
    tone: "bg-rose-50 text-rose-700",
    description: "Scheduled before today",
  },
  {
    label: "Upcoming",
    value: "upcoming",
    icon: CheckCircle2,
    tone: "bg-emerald-50 text-emerald-700",
    description: "Scheduled after today",
  },
  {
    label: "Awaiting contact",
    value: "awaitingContact",
    icon: UserPlus,
    tone: "bg-amber-50 text-amber-700",
    description: "New enquiry status",
  },
];

const filterOptions: { value: FollowUpFilter; label: string }[] = [
  { value: "due-today", label: "Due today" },
  { value: "overdue", label: "Overdue" },
  { value: "upcoming", label: "Upcoming" },
  { value: "all", label: "All follow-ups" },
];

function isFollowUpResponse(value: unknown): value is FollowUpResponse {
  if (!value || typeof value !== "object") return false;
  const result = value as FollowUpResponse;
  const countKeys = ["dueToday", "overdue", "upcoming", "awaitingContact"] as const;
  return (
    !!result.summary &&
    countKeys.every(
      (key) =>
        Number.isSafeInteger(result.summary[key]) && result.summary[key] >= 0,
    ) &&
    Array.isArray(result.enquiries) &&
    !!result.pagination &&
    Number.isSafeInteger(result.pagination.page) &&
    Number.isSafeInteger(result.pagination.total) &&
    Number.isSafeInteger(result.pagination.totalPages)
  );
}

function getLocalDayBounds() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const next = new Date(start);
  next.setDate(next.getDate() + 1);
  return {
    startOfToday: start.toISOString(),
    startOfTomorrow: next.toISOString(),
  };
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : date.toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      });
}

function toLocalDateTimeValue(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 16);
}

function FollowUpRecordRow({
  enquiry,
  apiBaseUrl,
  onSaved,
}: {
  enquiry: FollowUpRecord;
  apiBaseUrl: string;
  onSaved: () => void;
}) {
  const navigate = useNavigate();
  const [followUpValue, setFollowUpValue] = useState(() =>
    toLocalDateTimeValue(enquiry.followUpAt),
  );
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [hasError, setHasError] = useState(false);
  const whatsappUrl = getWhatsAppContactUrl(
    enquiry.whatsappPhone,
    enquiry.fullName,
    enquiry.programInterest,
  );

  async function saveFollowUpDate() {
    if (isSaving) return;
    const parsedDate = followUpValue ? new Date(followUpValue) : null;
    if (parsedDate && Number.isNaN(parsedDate.getTime())) {
      setHasError(true);
      setMessage("Enter a valid follow-up date.");
      return;
    }

    setIsSaving(true);
    setMessage("");
    setHasError(false);
    try {
      const response = await fetch(
        `${apiBaseUrl}/api/admin/enquiries/${encodeURIComponent(enquiry.id)}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            followUpAt: parsedDate ? parsedDate.toISOString() : null,
          }),
        },
      );
      if (response.status === 401) {
        navigate("/admin/login", { replace: true });
        return;
      }
      if (response.status === 400) {
        setHasError(true);
        setMessage("The follow-up date is invalid. Check it and try again.");
        return;
      }
      if (response.status === 404) {
        setHasError(true);
        setMessage("This enquiry could not be found.");
        return;
      }
      if (!response.ok) throw new Error("Save failed");

      const result = (await response.json()) as {
        enquiry: { followUpAt: string | null };
      };
      setFollowUpValue(toLocalDateTimeValue(result.enquiry.followUpAt));
      setMessage("Saved");
      onSaved();
    } catch {
      setHasError(true);
      setMessage("Unable to save. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <tr className="border-t border-[#edf0f4]">
      <td className="px-5 py-3 font-semibold text-[#173b61]">
        <Link
          to={`/admin/enquiries/${encodeURIComponent(enquiry.id)}`}
          className="hover:text-[#087bae] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087bae]"
        >
          {enquiry.fullName}
        </Link>
      </td>
      <td className="px-5 py-3 text-slate-700">
        <span>{enquiry.whatsappPhone || "Not provided"}</span>
        {whatsappUrl ? (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-flex min-h-11 items-center gap-1.5 rounded-md bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          >
            <MessageCircle size={14} aria-hidden="true" />
            Contact on WhatsApp
          </a>
        ) : (
          <span className="mt-1 block text-xs text-slate-500">
            WhatsApp unavailable
          </span>
        )}
      </td>
      <td className="px-5 py-3 text-slate-700">{enquiry.programInterest}</td>
      <td className="px-5 py-3">
        <span className="block text-sm text-slate-700">
          {enquiry.followUpAt ? formatDate(enquiry.followUpAt) : "Not scheduled"}
        </span>
        <input
          aria-label={`Update follow-up date for ${enquiry.fullName}`}
          type="datetime-local"
          value={followUpValue}
          disabled={isSaving}
          onChange={(event) => {
            setFollowUpValue(event.target.value);
            setMessage("");
          }}
          className="mt-2 min-h-11 max-w-full rounded-lg border border-[#d9e1eb] bg-white px-2 py-1 text-xs text-[#173b61] outline-none focus:border-[#087bae] focus:ring-4 focus:ring-[#087bae]/10 disabled:cursor-not-allowed disabled:opacity-60"
        />
        <button
          type="button"
          onClick={saveFollowUpDate}
          disabled={isSaving}
          className="ml-2 min-h-11 rounded-lg border border-[#cbd6e2] px-2.5 py-1 text-xs font-semibold text-[#173b61] hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087bae] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving ? "Saving…" : "Save date"}
        </button>
        {message && (
          <p
            role={hasError ? "alert" : "status"}
            className={`mt-1 text-xs ${hasError ? "text-red-700" : "text-emerald-800"}`}
          >
            {message}
          </p>
        )}
      </td>
      <td className="px-5 py-3">
        <span className="inline-flex rounded-full bg-[#edf4fa] px-2.5 py-1 text-xs font-semibold text-[#24516f]">
          {formatEnquiryStatus(enquiry.status)}
        </span>
      </td>
      <td className="px-5 py-3">
        <Link
          to={`/admin/enquiries/${encodeURIComponent(enquiry.id)}`}
          className="inline-flex min-h-11 items-center font-semibold text-[#087bae] hover:text-[#066995] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087bae]"
        >
          View details
        </Link>
      </td>
    </tr>
  );
}

function AdminFollowUps() {
  const navigate = useNavigate();
  const apiBaseUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "");
  const [filter, setFilter] = useState<FollowUpFilter>("due-today");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<FollowUpResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    if (!apiBaseUrl) {
      void Promise.resolve().then(() => {
        if (!controller.signal.aborted) {
          setErrorMessage("Follow-up data is not configured. Contact the site administrator.");
          setIsLoading(false);
        }
      });
      return () => controller.abort();
    }

    const query = new URLSearchParams({
      filter,
      page: String(page),
      ...getLocalDayBounds(),
    });

    void fetch(`${apiBaseUrl}/api/admin/enquiries/follow-ups?${query}`, {
      credentials: "include",
      signal: controller.signal,
    })
      .then(async (response) => {
        if (response.status === 401) {
          navigate("/admin/login", { replace: true });
          return null;
        }
        if (!response.ok) throw new Error("Unable to load follow-ups.");
        const result: unknown = await response.json();
        if (!isFollowUpResponse(result)) {
          throw new Error("Unexpected follow-up response.");
        }
        return result;
      })
      .then((result) => {
        if (!result || controller.signal.aborted) return;
        setData(result);
        setErrorMessage("");
        setIsLoading(false);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setErrorMessage("Unable to load follow-ups. Please try again.");
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [apiBaseUrl, filter, navigate, page, reloadKey]);

  function retry() {
    setIsLoading(true);
    setErrorMessage("");
    setReloadKey((key) => key + 1);
  }

  function changeFilter(value: FollowUpFilter) {
    setIsLoading(true);
    setErrorMessage("");
    setPage(1);
    setFilter(value);
  }

  const totalPages = data?.pagination.totalPages ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-[#087bae]">Follow-up pipeline</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#173b61] sm:text-3xl">
            Follow-ups
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Review scheduled contact and keep each family’s next step on track.
          </p>
        </div>
        <Link
          to="/admin/enquiries"
          className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[#cbd6e2] bg-white px-4 py-2 text-sm font-semibold text-[#173b61] hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087bae]"
        >
          All enquiries
        </Link>
      </div>

      <section
        aria-label="Follow-up summary"
        aria-busy={isLoading}
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <article
              key={card.value}
              className="rounded-xl border border-[#e4e9f0] bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-slate-600">{card.label}</p>
                  {isLoading ? (
                    <div
                      aria-hidden="true"
                      className="mt-3 h-9 w-20 animate-pulse rounded-md bg-slate-200"
                    />
                  ) : (
                    <p className="mt-3 text-3xl font-bold tracking-tight text-[#173b61]">
                      {(data?.summary[card.value] ?? 0).toLocaleString()}
                    </p>
                  )}
                </div>
                <span className={`flex h-10 w-10 items-center justify-center rounded-lg ${card.tone}`}>
                  <Icon size={19} aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 text-xs text-slate-500">{card.description}</p>
            </article>
          );
        })}
      </section>

      <section className="rounded-xl border border-[#e4e9f0] bg-white p-4 shadow-sm sm:p-5">
        <label className="block max-w-sm">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
            Filter follow-ups
          </span>
          <span className="relative block">
            <Filter
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <select
              value={filter}
              onChange={(event) => changeFilter(event.target.value as FollowUpFilter)}
              className="min-h-11 w-full rounded-lg border border-[#d9e1eb] bg-white pl-9 pr-3 text-sm text-[#173b61] outline-none focus:border-[#087bae] focus:ring-4 focus:ring-[#087bae]/10"
            >
              {filterOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </span>
        </label>
      </section>

      {errorMessage && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 sm:flex-row sm:items-center sm:justify-between"
        >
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

      <section className="overflow-hidden rounded-xl border border-[#e4e9f0] bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-[#e9edf3] px-5 py-4 sm:px-6">
          <div>
            <h2 className="text-lg font-bold text-[#173b61]">Scheduled follow-ups</h2>
            <p className="mt-1 text-sm text-slate-500">
              {isLoading
                ? "Loading saved enquiry records…"
                : `${(data?.pagination.total ?? 0).toLocaleString()} saved records`}
            </p>
          </div>
          <CalendarClock size={20} className="text-[#087bae]" aria-hidden="true" />
        </div>

        <div
          role="region"
          aria-label="Scheduled follow-ups"
          tabIndex={0}
          className="overflow-x-auto overscroll-x-contain focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087bae]"
        >
          <table className="w-full min-w-[1000px] border-collapse text-left text-sm">
            <thead className="bg-[#f7f9fc] text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-5 py-3">Student</th>
                <th scope="col" className="px-5 py-3">WhatsApp number</th>
                <th scope="col" className="px-5 py-3">Program</th>
                <th scope="col" className="px-5 py-3">Follow-up date</th>
                <th scope="col" className="px-5 py-3">Status</th>
                <th scope="col" className="px-5 py-3">Action</th>
              </tr>
            </thead>
            <tbody aria-busy={isLoading}>
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-14 text-center text-sm text-slate-600">
                    Loading follow-up records…
                  </td>
                </tr>
              ) : errorMessage ? (
                <tr>
                  <td colSpan={6} className="px-5 py-14 text-center text-sm text-slate-600">
                    Follow-up records are unavailable until the connection is restored.
                  </td>
                </tr>
              ) : !data?.enquiries.length ? (
                <tr>
                  <td colSpan={6} className="px-5 py-14 text-center">
                    <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#edf4fa] text-[#087bae]">
                      <CalendarClock size={22} aria-hidden="true" />
                    </span>
                    <p className="mt-3 font-semibold text-[#173b61]">No follow-ups in this view</p>
                    <p className="mx-auto mt-1 max-w-md text-sm leading-5 text-slate-500">
                      This list uses saved follow-up dates from real enquiry records. You can schedule a date on an enquiry’s details page.
                    </p>
                  </td>
                </tr>
              ) : (
                data.enquiries.map((enquiry) => (
                  <FollowUpRecordRow
                    key={enquiry.id}
                    enquiry={enquiry}
                    apiBaseUrl={apiBaseUrl ?? ""}
                    onSaved={retry}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>

        {!isLoading && !errorMessage && totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-[#e9edf3] px-5 py-3 sm:px-6">
            <p className="text-sm text-slate-600">
              Page {page} of {totalPages}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => {
                  setIsLoading(true);
                  setPage((current) => current - 1);
                }}
                className="min-h-11 rounded-lg border border-[#cbd6e2] px-3 text-sm font-semibold text-[#173b61] hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087bae] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => {
                  setIsLoading(true);
                  setPage((current) => current + 1);
                }}
                className="min-h-11 rounded-lg border border-[#cbd6e2] px-3 text-sm font-semibold text-[#173b61] hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087bae] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminFollowUps;
