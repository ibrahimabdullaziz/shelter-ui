import { LayoutGroup, MotionConfig } from "motion/react";
import { useLocation } from "react-router-dom";
import { AnimatedOutlet } from "./components/layout/AnimatedOutlet";
import { Footer } from "./components/layout/Footer";
import { Navbar } from "./components/layout/Navbar";
import { Toaster } from "./components/ui/Toast";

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
          <AnimatedOutlet />
        ) : (
          <div className="flex min-h-dvh flex-col">
            <Navbar />
            <div className="flex-1">
              <AnimatedOutlet />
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
