import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  Inbox,
  MessageCircle,
  UserPlus,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

type DashboardStats = {
  total: number;
  new: number;
  contacted: number;
  followUp: number;
  converted: number;
};

type DashboardStatsResponse = {
  stats: DashboardStats;
};

type StatisticCard = {
  label: string;
  value: keyof DashboardStats;
  icon: LucideIcon;
  tone: string;
};

const statisticCards: StatisticCard[] = [
  { label: "Total Enquiries", value: "total", icon: Inbox, tone: "bg-sky-50 text-sky-700" },
  { label: "New Enquiries", value: "new", icon: UserPlus, tone: "bg-violet-50 text-violet-700" },
  { label: "Contacted", value: "contacted", icon: MessageCircle, tone: "bg-teal-50 text-teal-700" },
  { label: "Follow-Up Enquiries", value: "followUp", icon: Clock3, tone: "bg-amber-50 text-amber-700" },
  { label: "Converted", value: "converted", icon: CheckCircle2, tone: "bg-emerald-50 text-emerald-700" },
];

function isDashboardStats(value: unknown): value is DashboardStatsResponse {
  if (!value || typeof value !== "object" || !("stats" in value)) return false;
  const stats = value.stats;
  if (!stats || typeof stats !== "object") return false;

  const counts = stats as Record<string, unknown>;
  return ["total", "new", "contacted", "followUp", "converted"].every(
    (key) =>
      typeof counts[key] === "number" &&
      Number.isSafeInteger(counts[key]) &&
      counts[key] >= 0,
  );
}

function AdminDashboard() {
  const navigate = useNavigate();
  const apiBaseUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "");
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [errorMessage, setErrorMessage] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    if (!apiBaseUrl) {
      void Promise.resolve().then(() => {
        if (!controller.signal.aborted) {
          setErrorMessage(
            "Dashboard data is not configured. Contact the site administrator.",
          );
          setLoadState("error");
        }
      });
    } else {
      void fetch(`${apiBaseUrl}/api/admin/dashboard/stats`, {
        credentials: "include",
        signal: controller.signal,
      })
        .then(async (response) => {
          if (response.status === 401) {
            navigate("/admin/login", { replace: true });
            return null;
          }
          if (!response.ok) {
            throw new Error("The dashboard statistics could not be loaded.");
          }

          const result: unknown = await response.json();
          if (!isDashboardStats(result)) {
            throw new Error("The dashboard returned an unexpected response.");
          }
          return result.stats;
        })
        .then((result) => {
          if (result && !controller.signal.aborted) {
            setStats(result);
            setLoadState("ready");
          }
        })
        .catch(() => {
          if (!controller.signal.aborted) {
            setErrorMessage("Unable to load enquiry statistics. Please try again.");
            setLoadState("error");
          }
        });
    }

    return () => controller.abort();
  }, [apiBaseUrl, navigate, reloadKey]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-[#087bae]">Overview</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#173b61] sm:text-3xl">
            Dashboard
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            A quick view of your student enquiry pipeline.
          </p>
        </div>
        <Link
          to="/admin/enquiries"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#087bae] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#066995] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087bae]"
        >
          View all enquiries <ArrowUpRight size={16} />
        </Link>
      </div>

      {loadState === "error" && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 sm:flex-row sm:items-center sm:justify-between"
        >
          <p>{errorMessage}</p>
          <button
            type="button"
              onClick={() => {
                setLoadState("loading");
                setErrorMessage("");
                setReloadKey((key) => key + 1);
              }}
            className="inline-flex min-h-11 items-center justify-center self-start rounded-lg border border-red-300 bg-white px-3 py-1.5 font-semibold text-red-900 hover:bg-red-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 sm:self-auto"
          >
            Try again
          </button>
        </div>
      )}

      <section
        aria-label="Enquiry statistics"
        aria-busy={loadState === "loading"}
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5"
      >
        {statisticCards.map((card) => {
          const Icon = card.icon;
          return (
            <article
              key={card.label}
              className="rounded-xl border border-[#e4e9f0] bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-slate-600">{card.label}</p>
                  {loadState === "loading" ? (
                    <div
                      aria-hidden="true"
                      className="mt-3 h-9 w-20 animate-pulse rounded-md bg-slate-200"
                    />
                  ) : (
                    <p className="mt-3 text-3xl font-bold tracking-tight text-[#173b61]">
                      {loadState === "ready" ? stats?.[card.value].toLocaleString() : "—"}
                    </p>
                  )}
                </div>
                <span className={`flex h-10 w-10 items-center justify-center rounded-lg ${card.tone}`}>
                  <Icon size={19} aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 text-xs text-slate-500">
                {loadState === "loading"
                  ? "Loading current count"
                  : loadState === "ready"
                    ? "Current status count"
                    : "Count unavailable"}
              </p>
            </article>
          );
        })}
      </section>

      {loadState === "ready" && stats?.total === 0 && (
        <div
          role="status"
          className="rounded-xl border border-[#d9e5ee] bg-[#f7fafc] px-5 py-4"
        >
          <h2 className="font-semibold text-[#173b61]">No enquiries yet</h2>
        </div>
      )}

      <section className="overflow-hidden rounded-xl border border-[#e4e9f0] bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-[#e9edf3] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 className="text-lg font-bold text-[#173b61]">Recent enquiries</h2>
            <p className="mt-1 text-sm text-slate-500">
              This dashboard currently shows summary counts only.
            </p>
          </div>
          <Link
            to="/admin/enquiries"
            className="inline-flex items-center gap-1 self-start text-sm font-semibold text-[#087bae] hover:text-[#066995]"
          >
            Open enquiry list <ArrowUpRight size={15} />
          </Link>
        </div>

        <div
          role="region"
          aria-label="Recent enquiry preview"
          tabIndex={0}
          className="overflow-x-auto overscroll-x-contain focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087bae]"
        >
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead className="bg-[#f7f9fc] text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-6 py-3">Name</th>
                <th scope="col" className="px-6 py-3">Program</th>
                <th scope="col" className="px-6 py-3">Learning mode</th>
                <th scope="col" className="px-6 py-3">Submitted</th>
                <th scope="col" className="px-6 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={5} className="px-6 py-14 text-center">
                  <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#edf4fa] text-[#087bae]">
                    <Inbox size={22} aria-hidden="true" />
                  </span>
                  <p className="mt-3 font-semibold text-[#173b61]">
                    {loadState === "ready" && stats?.total === 0
                      ? "No enquiries to show"
                      : "Recent enquiry preview is not available"}
                  </p>
                  {!(loadState === "ready" && stats?.total === 0) && (
                    <p className="mx-auto mt-1 max-w-md text-sm leading-5 text-slate-500">
                      Use the enquiry list to review records. Recent enquiry details are not included in the dashboard statistics.
                    </p>
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default AdminDashboard;
