import { zodResolver } from "@hookform/resolvers/zod";
import { Mail } from "lucide-react";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { AuthHeading } from "../components/auth/AuthSplitLayout";
import { Alert } from "../components/ui/Alert";
import { Button } from "../components/ui/Button";
import { Checkbox } from "../components/ui/Checkbox";
import { Field, Input } from "../components/ui/Field";
import { describedBy } from "../components/ui/fieldUtils";
import { PasswordInput, StrengthMeter } from "../components/ui/PasswordInput";
import { useRegisterMutation } from "../hooks/useAuthQueries";
import { getApiErrorMessage } from "../lib/getApiErrorMessage";
import {
  registerSchema,
  type RegisterFormValues,
} from "../lib/validation/authSchemas";
import { useAuthStore } from "../store/authStore";

const linkClasses = "font-semibold text-primary transition-colors hover:text-primary-strong";

export default function Register() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const authStatus = useAuthStore((state) => state.authStatus);
  const mutation = useRegisterMutation();

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      // "Become a host" links send people here with ?role=host.
      wantsToHost: searchParams.get("role") === "host",
    },
  });
  const password = useWatch({ control, name: "password" });

  useEffect(() => {
    if (authStatus === "authenticated") {
      navigate("/", { replace: true });
    }
  }, [authStatus, navigate]);

  if (authStatus === "forbidden") {
    return <Navigate to="/403" replace />;
  }

  if (authStatus === "authenticated") {
    return (
      <p className="text-sm text-text" aria-busy="true">
        Taking you back to Shelter…
      </p>
    );
  }

  const onSubmit = handleSubmit(({ wantsToHost, ...values }) =>
    mutation.mutate(
      { ...values, role: wantsToHost ? "HOST" : "GUEST" },
      {
        onSuccess: () =>
          navigate("/verify-email", {
            replace: true,
            // `sent` starts the resend countdown: the server just emailed a code.
            state: { email: values.email, sent: true },
          }),
      },
    ),
  );

  return (
    <>
      <AuthHeading
        title="Create your account"
        subtitle="Join Shelter to book stays — or share your own."
      />

      <form className="grid gap-5" onSubmit={onSubmit} noValidate>
        <Alert>{mutation.isError ? getApiErrorMessage(mutation.error) : null}</Alert>

        <div className="grid grid-cols-2 gap-3">
          <Field label="First name" htmlFor="register-first-name" error={errors.firstName?.message}>
            <Input
              id="register-first-name"
              autoComplete="given-name"
              placeholder="Sara"
              {...describedBy("register-first-name", errors.firstName?.message)}
              {...register("firstName")}
            />
          </Field>
          <Field label="Last name" htmlFor="register-last-name" error={errors.lastName?.message}>
            <Input
              id="register-last-name"
              autoComplete="family-name"
              placeholder="Mansour"
              {...describedBy("register-last-name", errors.lastName?.message)}
              {...register("lastName")}
            />
          </Field>
        </div>

        <Field label="Email address" htmlFor="register-email" error={errors.email?.message}>
          <Input
            id="register-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            icon={<Mail />}
            {...describedBy("register-email", errors.email?.message)}
            {...register("email")}
          />
        </Field>

        <Field
          label="Password"
          htmlFor="register-password"
          error={errors.password?.message}
          hint={<StrengthMeter password={password} />}
        >
          <PasswordInput
            id="register-password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            {...describedBy("register-password", errors.password?.message, true)}
            {...register("password")}
          />
        </Field>

        <Checkbox
          card
          label="I want to host my place"
          description="List your home and take bookings. You can still book stays."
          {...register("wantsToHost")}
        />

        <Button type="submit" variant="primary" size="lg" block loading={mutation.isPending}>
          Create account
        </Button>

        <p className="-mt-1 text-center text-xs text-muted">
          By continuing you agree to Shelter’s Terms and Privacy Policy.
        </p>
      </form>

      <div className="mt-7 grid gap-1.5 text-sm text-text">
        <p>
          Already have an account?{" "}
          <Link to="/login" className={linkClasses}>
            Log in
          </Link>
        </p>
        <p className="text-[13px]">
          Have a code from us?{" "}
          <Link to="/verify-email" className={linkClasses}>
            Verify your email
          </Link>
        </p>
      </div>
    </>
  );
}
