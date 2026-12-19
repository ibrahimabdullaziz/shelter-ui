import { LayoutGroup, MotionConfig } from "motion/react";
import { useLocation } from "react-router-dom";
import { AnimatedOutlet } from "./components/layout/AnimatedOutlet";
import { Footer } from "./components/layout/Footer";
import { Navbar } from "./components/layout/Navbar";
import { Toaster } from "./components/ui/Toast";
import "./App.css";

const authPaths = new Set([
  "/login",
  "/register",
  "/verify-email",
  "/forgot-password",
  "/reset-password",
]);

function App() {
  const { pathname } = useLocation();
  const isAuthPage = authPaths.has(pathname);

  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup>
        {isAuthPage ? (
          <AnimatedOutlet className="auth-route-transition" />
        ) : (
          <div className="site-shell">
            <Navbar />
            <div className="site-content">
              <AnimatedOutlet className="route-transition" />
            </div>
            <Footer />
          </div>
        )}
      </LayoutGroup>
      <Toaster />
    </MotionConfig>
  );
}

export default App;
