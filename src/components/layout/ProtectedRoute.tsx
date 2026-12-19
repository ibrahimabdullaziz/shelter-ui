import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useCurrentUserQuery } from "../../hooks/useAuthQueries";
import { useAuthStore } from "../../store/authStore";
import type { UserRole } from "../../types/api";

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
}

export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const location = useLocation();
  const authStatus = useAuthStore((state) => state.authStatus);
  const currentUserQuery = useCurrentUserQuery();

  if (authStatus === "initializing") {
    return (
      <div className="grid min-h-[60dvh] place-items-center" aria-hidden="true">
        <span className="size-8 animate-pulse rounded-full bg-sand-muted" />
      </div>
    );
  }

  if (authStatus === "error") {
    return (
      <div className="mx-auto mt-24 max-w-md px-5 text-center text-text" role="alert">
        <p className="font-display text-2xl text-ink">We couldn’t check your session</p>
        <p className="mt-2 text-sm">
        This page opens once your session can be verified.</p>
      </div>
    );
  }

  if (authStatus === "unauthenticated") {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (authStatus === "forbidden") {
    return <Navigate to="/403" replace />;
  }

  const user = currentUserQuery.data;
  if (!user) {
    return (
      <div className="mx-auto mt-24 grid place-items-center gap-3 text-sm text-text" aria-busy="true" role="status">
        Preparing your page…
      </div>
    );
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/403" replace />;
  }

  return <Outlet />;
}