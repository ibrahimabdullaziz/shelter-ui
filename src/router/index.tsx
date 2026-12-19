import { Suspense } from "react";
import { createBrowserRouter } from "react-router-dom";
import App from "../App";
import { RouteErrorPage } from "../components/errors/RouteErrorPage";
import { StatusPage } from "../components/errors/StatusPage";
import { ButtonLink } from "../components/ui/Button";
import { ProtectedRoute } from "../components/layout/ProtectedRoute";
import {
  HostBookingsPage,
  HostDashboard,
  HostOverviewPage,
  HostUnitsPage,
} from "./hostPages";
import { AuthSplitLayout } from "../components/auth/AuthSplitLayout";
import Login from "../pages/Login";
import Register from "../pages/Register";
import {
  ForgotPasswordPage,
  ResetPasswordPage,
  VerifyEmailPage,
} from "../pages/AuthFlows";
import BookingConfirmationPage from "../pages/BookingConfirmation";
import AdminCatalogPage from "../pages/AdminCatalogPage";
import FavoritesPage from "../pages/FavoritesPage";
import MyBookingsPage from "../pages/MyBookings";
import UnitDetailPage from "../pages/UnitDetail";
import UnitsPage from "../pages/Units";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        // Log in and Sign up share the split layout, so the photo stays put between them.
        element: <AuthSplitLayout />,
        children: [
          { path: "login", element: <Login /> },
          { path: "register", element: <Register /> },
        ],
      },
      { path: "verify-email", element: <VerifyEmailPage /> },
      { path: "forgot-password", element: <ForgotPasswordPage /> },
      { path: "reset-password", element: <ResetPasswordPage /> },
      {
        path: "403",
        element: (
          <StatusPage
            code="403"
            title="You can’t open this page"
            description="Your account doesn’t have access to this part of Shelter. If you think it should, try signing in with a different account."
          >
            <ButtonLink to="/" variant="primary">
              Back to stays
            </ButtonLink>
            <ButtonLink to="/login" variant="outline">
              Switch account
            </ButtonLink>
          </StatusPage>
        ),
      },
      {
        element: <ProtectedRoute />,
        children: [
          { path: "favorites", element: <FavoritesPage /> },
          {
            // Hosts can book stays too.
            element: <ProtectedRoute allowedRoles={["GUEST", "HOST"]} />,
            children: [
              {
                path: "bookings/:id/confirmation",
                element: <BookingConfirmationPage />,
              },
            ],
          },
          {
            element: <ProtectedRoute allowedRoles={["GUEST", "HOST"]} />,
            children: [{ path: "bookings", element: <MyBookingsPage /> }],
          },
          {
            element: <ProtectedRoute allowedRoles={["HOST"]} />,
            children: [
              {
                path: "host",
                element: (
                  <Suspense
                    fallback={
                      <main aria-busy="true" aria-live="polite" className="mx-auto mt-24 text-center text-sm text-text">
                        Loading your dashboard…
                      </main>
                    }
                  >
                    <HostDashboard />
                  </Suspense>
                ),
                children: [
                  { index: true, element: <HostOverviewPage /> },
                  { path: "units", element: <HostUnitsPage /> },
                  { path: "bookings", element: <HostBookingsPage /> },
                ],
              },
            ],
          },
          {
            element: <ProtectedRoute allowedRoles={["ADMIN"]} />,
            children: [{ path: "admin", element: <AdminCatalogPage /> }],
          },
        ],
      },
      { index: true, element: <UnitsPage /> },
      { path: "units", element: <UnitsPage /> },
      { path: "units/:id", element: <UnitDetailPage /> },
      {
        path: "*",
        element: (
          <StatusPage
            code="404"
            title="We can’t find that page"
            description="The link may be old, or the page may have moved. Stays are still a few clicks away."
          >
            <ButtonLink to="/" variant="primary">
              Back to stays
            </ButtonLink>
          </StatusPage>
        ),
      },
    ],
  },
]);
