import { ArrowRight } from "lucide-react";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  useBecomeHostMutation,
  useCurrentUserQuery,
} from "../../../hooks/useAuthQueries";
import { getApiErrorMessage } from "../../../lib/getApiErrorMessage";
import { revealOnScroll } from "../../../lib/motion";
import { Button, ButtonLink } from "../../ui/Button";
import { toast } from "../../ui/toastStore";

/** "Have a place to share?" band. The main button depends on who's looking. */
export function HostCta() {
  const ref = useRef<HTMLElement>(null);
  const navigate = useNavigate();
  const { data: user } = useCurrentUserQuery();
  const becomeHostMutation = useBecomeHostMutation();

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const photoY = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);

  if (user?.role === "ADMIN") return null;

  const becomeHost = () =>
    becomeHostMutation.mutate(undefined, {
      onSuccess: () => {
        toast.success("Welcome, host! Add your first listing.");
        navigate("/host/units");
      },
      onError: (error) => toast.error(getApiErrorMessage(error)),
    });

  return (
    <motion.section
      ref={ref}
      id="host"
      aria-labelledby="host-cta-title"
      {...revealOnScroll}
      className="grid scroll-mt-28 items-center gap-8 overflow-hidden rounded-hero bg-sand p-6 sm:p-10 lg:grid-cols-[1fr_1.05fr] lg:gap-12 lg:p-12"
    >
      <div className="grid gap-5">
        <p className="text-[11px] font-semibold tracking-[0.14em] text-primary-strong uppercase">
          For hosts
        </p>
        <h2 id="host-cta-title" className="text-[30px] leading-tight text-ink sm:text-[36px]">
          Have a place to share?
          <br />
          Turn it into a warm welcome.
        </h2>
        <p className="max-w-md text-[15px] leading-relaxed text-text">
          List your apartment, villa or cabin in minutes. Upload photos, set your nightly
          price and confirm bookings on your terms.
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-1">
          {user?.role === "HOST" ? (
            <ButtonLink to="/host" variant="primary" icon={<ArrowRight className="size-4" aria-hidden="true" />}>
              Go to your dashboard
            </ButtonLink>
          ) : user ? (
            <Button variant="primary" loading={becomeHostMutation.isPending} onClick={becomeHost}>
              Become a host
            </Button>
          ) : (
            <>
              <ButtonLink to="/register?role=host" variant="primary">
                Become a host
              </ButtonLink>
              <ButtonLink to="/login" variant="ghost">
                I already have an account
              </ButtonLink>
            </>
          )}
        </div>
      </div>

      <div className="relative aspect-[4/3] overflow-hidden rounded-media">
        <motion.img
          src="/images/host-cta.webp"
          alt="A sunlit kitchen with a wooden table, ready for guests"
          loading="lazy"
          style={{ y: photoY, scale: 1.15 }}
          className="size-full object-cover"
        />
      </div>
    </motion.section>
  );
}
