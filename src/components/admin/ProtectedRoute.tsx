import { useEffect, useState, type ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";

type SessionState = "checking" | "authenticated" | "error" | "unauthenticated";

function ProtectedRoute({ children }: { children: ReactNode }) {
  const location = useLocation();
  const [sessionState, setSessionState] = useState<SessionState>("checking");
  const [retryCount, setRetryCount] = useState(0);
  const apiBaseUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "");

  useEffect(() => {
    const controller = new AbortController();

    async function checkSession() {
      setSessionState("checking");
      if (!apiBaseUrl) {
        setSessionState("error");
        return;
      }

      try {
        const response = await fetch(`${apiBaseUrl}/api/admin/auth/me`, {
          credentials: "include",
          signal: controller.signal,
        });

        if (response.status === 401) {
          setSessionState("unauthenticated");
        } else if (response.ok) {
          setSessionState("authenticated");
        } else {
          setSessionState("error");
        }
      } catch {
        if (!controller.signal.aborted) {
          setSessionState("error");
        }
      }
    }

    void checkSession();
    return () => controller.abort();
  }, [apiBaseUrl, retryCount]);

  if (sessionState === "unauthenticated") {
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{ from: `${location.pathname}${location.search}${location.hash}` }}
      />
    );
  }

  if (sessionState === "error") {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#f4f6fa] px-4 text-center">
        <p role="alert" className="text-sm text-slate-700">
          Unable to verify your administrator session. Check your connection and try again.
        </p>
        <button
          type="button"
          onClick={() => setRetryCount((count) => count + 1)}
          className="min-h-11 rounded-lg bg-[#087bae] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#066995] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087bae]"
        >
          Retry
        </button>
      </main>
    );
  }

  if (sessionState !== "authenticated") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f4f6fa] px-4 text-sm text-slate-600">
        Checking administrator session...
      </main>
    );
  }

  return children;
}

export default ProtectedRoute;
