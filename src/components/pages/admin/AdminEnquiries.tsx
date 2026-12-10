import { useEffect, useState } from "react";
import { FilterX, MessageCircle, Search, UsersRound } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  enquiryStatuses,
  formatEnquiryStatus,
  learnerAgeGroups,
  learningModes,
  programInterests,
  type Enquiry,
} from "../../admin/adminTypes";
import { getWhatsAppContactUrl } from "../../admin/whatsapp";

type EnquiryListResponse = {
  enquiries: Enquiry[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
};

function isEnquiryListResponse(value: unknown): value is EnquiryListResponse {
  if (!value || typeof value !== "object" || !("enquiries" in value) || !("pagination" in value)) {
    return false;
  }
  const result = value as EnquiryListResponse;
  return (
    Array.isArray(result.enquiries) &&
    !!result.pagination &&
    Number.isSafeInteger(result.pagination.page) &&
    Number.isSafeInteger(result.pagination.total) &&
    Number.isSafeInteger(result.pagination.totalPages)
  );
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

function AdminEnquiries() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [searchText, setSearchText] = useState("");
  const [ageGroup, setAgeGroup] = useState("");
  const [program, setProgram] = useState("");
  const [learningMode, setLearningMode] = useState("");
  const [page, setPage] = useState(1);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [pagination, setPagination] = useState<EnquiryListResponse["pagination"]>({
    page: 1,
    pageSize: 25,
    total: 0,
    totalPages: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const requestedStatus = searchParams.get("status");
  const status = enquiryStatuses.find((value) => value === requestedStatus) ?? "";
  const apiBaseUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "");

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      if (!apiBaseUrl) {
        setErrorMessage("Enquiry records are not configured. Contact the site administrator.");
        setIsLoading(false);
        return;
      }

      const query = new URLSearchParams();
      if (searchText.trim()) query.set("q", searchText.trim());
      if (status) query.set("status", status);
      if (ageGroup) query.set("ageGroup", ageGroup);
      if (program) query.set("programInterest", program);
      if (learningMode) query.set("learningMode", learningMode);
      query.set("page", String(page));

      void fetch(`${apiBaseUrl}/api/admin/enquiries?${query}`, {
        credentials: "include",
        signal: controller.signal,
      })
        .then(async (response) => {
          if (response.status === 401) {
            navigate("/admin/login", { replace: true });
            return null;
          }
          if (!response.ok) throw new Error("Unable to load enquiries.");
          const result: unknown = await response.json();
          if (!isEnquiryListResponse(result)) {
            throw new Error("Unexpected enquiry response.");
          }
          return result;
        })
        .then((result) => {
          if (!result || controller.signal.aborted) return;
          setEnquiries(result.enquiries);
          setPagination(result.pagination);
          setErrorMessage("");
          setIsLoading(false);
        })
        .catch(() => {
          if (!controller.signal.aborted) {
            setErrorMessage("Unable to load enquiry records. Please try again.");
            setIsLoading(false);
          }
        });
    }, searchText ? 250 : 0);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [apiBaseUrl, ageGroup, learningMode, navigate, page, program, reloadKey, searchText, status]);

  function setStatus(value: string) {
    setIsLoading(true);
    setErrorMessage("");
    setPage(1);
    const nextParams = new URLSearchParams(searchParams);
    if (value) nextParams.set("status", value);
    else nextParams.delete("status");
    setSearchParams(nextParams);
  }

  function clearFilters() {
    setIsLoading(true);
    setErrorMessage("");
    setSearchText("");
    setAgeGroup("");
    setProgram("");
    setLearningMode("");
    setPage(1);
    setSearchParams({});
  }

  function updateFilter(setter: (value: string) => void, value: string) {
    setIsLoading(true);
    setErrorMessage("");
    setPage(1);
    setter(value);
  }

  function retry() {
    setIsLoading(true);
    setErrorMessage("");
    setReloadKey((key) => key + 1);
  }

  const hasFilters = Boolean(searchText || status || ageGroup || program || learningMode);
  const canGoBack = page > 1;
  const canGoForward = pagination.totalPages > page;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-[#087bae]">Enquiry pipeline</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#173b61] sm:text-3xl">
            All Student Enquiries
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Search, sort and review families who have contacted IOLA.
          </p>
        </div>
        <span className="inline-flex min-h-9 items-center rounded-full border border-[#d9e5ee] bg-[#f7fafc] px-3 text-xs font-semibold text-[#24516f]">
          {isLoading ? "Loading records" : `${pagination.total.toLocaleString()} records`}
        </span>
      </div>

      <section className="rounded-xl border border-[#e4e9f0] bg-white p-4 shadow-sm sm:p-5">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <label className="relative sm:col-span-2 xl:col-span-1">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Search enquiries
            </span>
            <Search size={16} className="absolute left-3 top-[38px] text-slate-400" aria-hidden="true" />
            <input
              type="search"
              value={searchText}
              onChange={(event) => updateFilter(setSearchText, event.target.value)}
              placeholder="Name, email or WhatsApp"
              className="h-11 w-full rounded-lg border border-[#d9e1eb] bg-white pl-9 pr-3 text-sm outline-none focus:border-[#087bae] focus:ring-4 focus:ring-[#087bae]/10"
            />
          </label>

          <label>
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">Status</span>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="h-11 w-full rounded-lg border border-[#d9e1eb] bg-white px-3 text-sm text-[#173b61] outline-none focus:border-[#087bae] focus:ring-4 focus:ring-[#087bae]/10"
            >
              <option value="">All statuses</option>
              {enquiryStatuses.map((value) => (
                <option key={value} value={value}>{formatEnquiryStatus(value)}</option>
              ))}
            </select>
          </label>

          <label>
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">Age group</span>
            <select
              value={ageGroup}
              onChange={(event) => updateFilter(setAgeGroup, event.target.value)}
              className="h-11 w-full rounded-lg border border-[#d9e1eb] bg-white px-3 text-sm text-[#173b61] outline-none focus:border-[#087bae] focus:ring-4 focus:ring-[#087bae]/10"
            >
              <option value="">All age groups</option>
              {learnerAgeGroups.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>

          <label>
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">Program interest</span>
            <select
              value={program}
              onChange={(event) => updateFilter(setProgram, event.target.value)}
              className="h-11 w-full rounded-lg border border-[#d9e1eb] bg-white px-3 text-sm text-[#173b61] outline-none focus:border-[#087bae] focus:ring-4 focus:ring-[#087bae]/10"
            >
              <option value="">All programs</option>
              {programInterests.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>

          <label>
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">Learning mode</span>
            <select
              value={learningMode}
              onChange={(event) => updateFilter(setLearningMode, event.target.value)}
              className="h-11 w-full rounded-lg border border-[#d9e1eb] bg-white px-3 text-sm text-[#173b61] outline-none focus:border-[#087bae] focus:ring-4 focus:ring-[#087bae]/10"
            >
              <option value="">All learning modes</option>
              {learningModes.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#087bae] hover:text-[#066995] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087bae]"
          >
            <FilterX size={16} aria-hidden="true" /> Clear filters
          </button>
        )}
      </section>

      {errorMessage && (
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

      <section className="overflow-hidden rounded-xl border border-[#e4e9f0] bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-[#e9edf3] px-5 py-4 sm:px-6">
          <div>
            <h2 className="text-lg font-bold text-[#173b61]">Enquiry records</h2>
            <p className="mt-1 text-sm text-slate-500">
              {status ? `Filtered by ${formatEnquiryStatus(status)} status` : "All submitted consultation requests"}
            </p>
          </div>
          <span className="rounded-full bg-[#edf4fa] px-3 py-1 text-xs font-semibold text-[#24516f]">
            {isLoading ? "…" : pagination.total.toLocaleString()}
          </span>
        </div>

        <div
          role="region"
          aria-label="All student enquiries"
          tabIndex={0}
          className="overflow-x-auto overscroll-x-contain focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087bae]"
        >
          <table className="w-full min-w-[1050px] border-collapse text-left text-sm">
            <thead className="bg-[#f7f9fc] text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-5 py-3">Name</th>
                <th scope="col" className="px-5 py-3">WhatsApp number</th>
                <th scope="col" className="px-5 py-3">Program</th>
                <th scope="col" className="px-5 py-3">Age group</th>
                <th scope="col" className="px-5 py-3">Learning mode</th>
                <th scope="col" className="px-5 py-3">Submission date</th>
                <th scope="col" className="px-5 py-3">Status</th>
                <th scope="col" className="px-5 py-3">Action</th>
              </tr>
            </thead>
            <tbody aria-busy={isLoading}>
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="px-5 py-14 text-center text-sm text-slate-600">
                    Loading enquiry records…
                  </td>
                </tr>
              ) : errorMessage ? (
                <tr>
                  <td colSpan={8} className="px-5 py-14 text-center text-sm text-slate-600">
                    Enquiry records are unavailable until the connection is restored.
                  </td>
                </tr>
              ) : enquiries.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-14 text-center">
                    <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#edf4fa] text-[#087bae]">
                      <UsersRound size={22} aria-hidden="true" />
                    </span>
                    <p className="mt-3 font-semibold text-[#173b61]">
                      {hasFilters ? "No matching enquiries" : "No enquiry records yet"}
                    </p>
                    <p className="mx-auto mt-1 max-w-lg text-sm leading-5 text-slate-500">
                      {hasFilters
                        ? "No saved enquiries match the selected search and filters."
                        : "Enquiries submitted through the Admissions form will appear here."}
                    </p>
                    {hasFilters && (
                      <button
                        type="button"
                        onClick={clearFilters}
                        className="mt-4 inline-flex min-h-11 items-center rounded-lg border border-[#cbd6e2] px-3 py-2 text-sm font-semibold text-[#173b61] hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087bae]"
                      >
                        Clear filters
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                enquiries.map((enquiry) => {
                  const whatsappUrl = getWhatsAppContactUrl(
                    enquiry.whatsappPhone,
                    enquiry.fullName,
                    enquiry.programInterest,
                  );
                  return (
                  <tr key={enquiry.id} className="border-t border-[#edf0f4]">
                    <td className="px-5 py-3 font-semibold text-[#173b61]">{enquiry.fullName}</td>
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
                    <td className="px-5 py-3 text-slate-700">{enquiry.ageGroup}</td>
                    <td className="px-5 py-3 text-slate-700">{enquiry.learningMode}</td>
                    <td className="px-5 py-3 text-slate-700">{formatDate(enquiry.submittedAt)}</td>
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
                        View Details
                      </Link>
                    </td>
                  </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {!isLoading && !errorMessage && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-[#e9edf3] px-5 py-3 sm:px-6">
            <p className="text-sm text-slate-600">
              Page {page} of {pagination.totalPages}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={!canGoBack}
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
                disabled={!canGoForward}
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

export default AdminEnquiries;
