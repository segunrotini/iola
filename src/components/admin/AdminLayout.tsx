import {
  Archive,
  ArrowLeftFromLine,
  BriefcaseBusiness,
  CalendarClock,
  CheckCheck,
  CircleUserRound,
  LayoutDashboard,
  Menu,
  Settings,
  UsersRound,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import logo from "../../assets/logo.png";

type AdminNavItem = {
  label: string;
  to: string;
  icon: LucideIcon;
  status?: string;
};

const primaryNavigation: AdminNavItem[] = [
  {
    label: "Dashboard",
    to: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "All Student Enquiries",
    to: "/admin/enquiries",
    icon: UsersRound,
  },
  {
    label: "New Enquiries",
    to: "/admin/enquiries?status=new",
    icon: BriefcaseBusiness,
    status: "new",
  },
  {
    label: "Contacted",
    to: "/admin/enquiries?status=contacted",
    icon: CheckCheck,
    status: "contacted",
  },
  {
    label: "Follow-Up",
    to: "/admin/follow-ups",
    icon: CalendarClock,
  },
  {
    label: "Converted",
    to: "/admin/enquiries?status=converted",
    icon: CheckCheck,
    status: "converted",
  },
  {
    label: "Archived",
    to: "/admin/enquiries?status=archived",
    icon: Archive,
    status: "archived",
  },
];

const utilityNavigation: AdminNavItem[] = [
  { label: "Settings", to: "/admin/settings", icon: Settings },
  { label: "My Profile", to: "/admin/profile", icon: CircleUserRound },
];

function AdminLayout() {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const currentStatus = new URLSearchParams(search).get("status");
  const [logoutError, setLogoutError] = useState("");
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [openNavigationKey, setOpenNavigationKey] = useState<string | null>(null);
  const apiBaseUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "");
  const currentNavigationKey = `${pathname}${search}`;
  const isMobileNavigationOpen = openNavigationKey === currentNavigationKey;

  useEffect(() => {
    if (!isMobileNavigationOpen) return;

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpenNavigationKey(null);
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isMobileNavigationOpen]);

  async function handleLogout() {
    if (!apiBaseUrl) {
      setLogoutError("Unable to reach the sign-out service. Please try again.");
      return;
    }

    setIsLoggingOut(true);
    setLogoutError("");

    try {
      const response = await fetch(`${apiBaseUrl}/api/admin/auth/logout`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });

      if (!response.ok) {
        setLogoutError("Unable to sign out right now. Please try again.");
        return;
      }

      navigate("/admin/login", { replace: true });
    } catch {
      setLogoutError("Unable to reach the sign-out service. Please try again.");
    } finally {
      setIsLoggingOut(false);
    }
  }

  const isActive = (item: AdminNavItem) => {
    if (item.status) return pathname === "/admin/enquiries" && currentStatus === item.status;
    if (item.to === "/admin/enquiries") {
      return pathname === item.to && !currentStatus;
    }
    return pathname === item.to;
  };

  const renderNavigationItem = (item: AdminNavItem) => {
    const Icon = item.icon;
    const active = isActive(item);
    return (
      <Link
        key={item.label}
        to={item.to}
        aria-current={active ? "page" : undefined}
        onClick={() => setOpenNavigationKey(null)}
        className={`flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
          active
            ? "bg-[#174b79] text-white"
            : "text-[#d1dbe8] hover:bg-[#123b63] hover:text-white"
        }`}
      >
        <Icon size={17} aria-hidden="true" />
        <span>{item.label}</span>
      </Link>
    );
  };

  return (
    <div className="min-h-screen bg-[#f4f6fa] text-[#17243b] md:flex">
      <aside className="bg-[#092746] text-white md:flex md:w-64 md:shrink-0 md:flex-col">
        <div className="flex items-center justify-between gap-3 px-4 py-4 md:block md:px-6 md:py-6">
          <Link to="/admin/dashboard" className="inline-flex min-w-0 items-center gap-3">
            <img src={logo} alt="IOLA" className="h-10 w-auto max-w-[150px] object-contain" />
            <span className="hidden text-xs text-[#b8c8d9] md:inline">Admin workspace</span>
          </Link>
          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden rounded-full border border-emerald-300/30 bg-emerald-300/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-emerald-100 sm:inline-flex md:hidden">
              Session active
            </span>
            <button
              type="button"
              onClick={() =>
                setOpenNavigationKey(
                  isMobileNavigationOpen ? null : currentNavigationKey,
                )
              }
              aria-label={isMobileNavigationOpen ? "Close admin navigation" : "Open admin navigation"}
              aria-expanded={isMobileNavigationOpen}
              aria-controls="admin-navigation"
              className="flex h-11 w-11 items-center justify-center rounded-lg text-white transition hover:bg-[#123b63] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:hidden"
            >
              {isMobileNavigationOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </div>

        <nav
          id="admin-navigation"
          aria-label="Admin navigation"
          className={`${isMobileNavigationOpen ? "block" : "hidden"} space-y-1 border-t border-white/10 px-3 py-3 md:block md:flex-1 md:border-0 md:px-4 md:pb-0`}
        >
          <div className="px-3 pb-2 pt-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#92a8bf]">
            Workspace
          </div>
          {primaryNavigation.map(renderNavigationItem)}

          <div className="px-3 pb-2 pt-5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#92a8bf] md:pt-7">
            Preferences
          </div>
          {utilityNavigation.map(renderNavigationItem)}

          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            aria-busy={isLoggingOut}
            className="flex min-h-11 shrink-0 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-[#d1dbe8] transition-colors hover:bg-[#123b63] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:mt-5"
          >
            <ArrowLeftFromLine size={17} aria-hidden="true" />
            <span>{isLoggingOut ? "Signing out..." : "Logout"}</span>
          </button>
        </nav>

      </aside>

      <div className="min-w-0 flex-1">
        <header className="flex min-h-16 items-center justify-between border-b border-[#e2e7ef] bg-white px-4 sm:px-6 lg:px-8">
          <div>
            <p className="text-sm font-semibold text-[#173b61]">Integrated Online Learning Academy</p>
            <p className="text-xs text-slate-500">Enquiry management</p>
          </div>
          <span className="hidden rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 sm:inline-flex">
            Secure admin session
          </span>
        </header>
        <main className="mx-auto w-full max-w-[1500px] p-4 sm:p-6 lg:p-8">
          {logoutError && (
            <p
              role="alert"
              className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              {logoutError}
            </p>
          )}
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
