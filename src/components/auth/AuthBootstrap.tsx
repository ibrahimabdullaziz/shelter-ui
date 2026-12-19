import { cn } from "../../lib/cn";
import { isAxiosError } from "axios";
import { useEffect, type ReactNode } from "react";
import { useCurrentUserQuery } from "../../hooks/useAuthQueries";
import { useAuthStore } from "../../store/authStore";

interface AuthBootstrapProps {
  children: ReactNode;
}

export function AuthBootstrap({ children }: AuthBootstrapProps) {
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const accessToken = useAuthStore((state) => state.accessToken);
  const refreshToken = useAuthStore((state) => state.refreshToken);
  const authStatus = useAuthStore((state) => state.authStatus);
  const setAuthStatus = useAuthStore((state) => state.setAuthStatus);
  const currentUserQuery = useCurrentUserQuery();

  useEffect(() => {
    if (!hasHydrated) {
      setAuthStatus("initializing");
      return;
    }

    if (!accessToken && !refreshToken) {
      setAuthStatus("unauthenticated");
      return;
    }

    if (currentUserQuery.isSuccess) {
      setAuthStatus("authenticated");
      return;
    }

    if (currentUserQuery.isRefetchError && currentUserQuery.data) {
      setAuthStatus("authenticated");
      return;
    }

    if (currentUserQuery.isError) {
      const status = isAxiosError(currentUserQuery.error)
        ? currentUserQuery.error.response?.status
        : undefined;
      setAuthStatus(
        status === 401
          ? "unauthenticated"
          : status === 403
            ? "forbidden"
            : "error",
      );
      return;
    }

    setAuthStatus("initializing");
  }, [
    accessToken,
    currentUserQuery.data,
    currentUserQuery.error,
    currentUserQuery.isError,
    currentUserQuery.isRefetchError,
    currentUserQuery.isSuccess,
    hasHydrated,
    refreshToken,
    setAuthStatus,
  ]);

  const isChecking = authStatus === "initializing";
  const hasError = authStatus === "error";

  return (
    <>
      {(isChecking || hasError) && (
        <div
          className={cn(
            "fixed inset-x-0 top-4 z-[95] mx-auto flex w-max max-w-[calc(100vw-2rem)] items-center gap-3 rounded-pill border px-4 py-2 text-[13px] shadow-float",
            hasError ? "border-primary/25 bg-danger-soft text-danger" : "border-border bg-surface text-text",
          )}
          role={hasError ? "alert" : "status"}
          aria-live={hasError ? "assertive" : "polite"}
          aria-busy={isChecking}
        >
          <span
            aria-hidden="true"
            className={cn(
              "size-2 rounded-full",
              hasError ? "bg-primary" : "animate-pulse bg-olive",
            )}
          />
          <span>{isChecking ? "Checking your session…" : "We couldn’t check your session."}</span>
          {hasError && (
            <button
              type="button"
              className="font-semibold text-primary underline-offset-4 hover:underline"
              onClick={() => {
                setAuthStatus("initializing");
                void currentUserQuery.refetch();
              }}
            >
              Try again
            </button>
          )}
        </div>
      )}
      {children}
    </>
  );
}
