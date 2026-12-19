import { zodResolver } from "@hookform/resolvers/zod";
import { isAxiosError } from "axios";
import { Mail } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { AuthHeading } from "../components/auth/AuthSplitLayout";
import { Alert } from "../components/ui/Alert";
import { Button } from "../components/ui/Button";
import { Checkbox } from "../components/ui/Checkbox";
import { Field, Input } from "../components/ui/Field";
import { describedBy } from "../components/ui/fieldUtils";
import { PasswordInput } from "../components/ui/PasswordInput";
import { toast } from "../components/ui/toastStore";
import { useLoginMutation } from "../hooks/useAuthQueries";
import { getApiErrorMessage } from "../lib/getApiErrorMessage";
import {
  loginSchema,
  type LoginFormValues,
} from "../lib/validation/authSchemas";
import { setRememberMe, useAuthStore } from "../store/authStore";

interface LoginLocationState {
  from?: { pathname?: string; search?: string };
  email?: unknown;
}

function loginErrorMessage(error: unknown) {
  // On this form a 401 means wrong credentials, not an expired session.
  if (isAxiosError(error) && error.response?.status === 401) {
    return "That email and password don't match. Try again, or reset your password.";
  }
  return getApiErrorMessage(error);
}

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const authStatus = useAuthStore((state) => state.authStatus);
  const mutation = useLoginMutation();

  const state = location.state as LoginLocationState | null;
  const redirectTo = state?.from?.pathname
    ? `${state.from.pathname}${state.from.search ?? ""}`
    : "/";

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: typeof state?.email === "string" ? state.email : "",
      password: "",
      remember: true,
    },
  });

  useEffect(() => {
    if (authStatus === "authenticated") {
      navigate(redirectTo, { replace: true });
    }
  }, [authStatus, navigate, redirectTo]);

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

  const onSubmit = handleSubmit(({ email, password, remember }) => {
    setRememberMe(remember);
    mutation.mutate(
      { email, password },
      { onSuccess: () => toast.success("Welcome back!") },
    );
  });

  return (
    <>
      <AuthHeading title="Welcome back" subtitle="Log in to plan your next warm getaway." />

      <form className="grid gap-5" onSubmit={onSubmit} noValidate>
        <Alert>{mutation.isError ? loginErrorMessage(mutation.error) : null}</Alert>

        <Field label="Email address" htmlFor="login-email" error={errors.email?.message}>
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            icon={<Mail />}
            {...describedBy("login-email", errors.email?.message)}
            {...register("email")}
          />
        </Field>

        <Field label="Password" htmlFor="login-password" error={errors.password?.message}>
          <PasswordInput
            id="login-password"
            autoComplete="current-password"
            placeholder="Your password"
            {...describedBy("login-password", errors.password?.message)}
            {...register("password")}
          />
        </Field>

        <div className="-mt-1 flex items-center justify-between gap-3">
          <Checkbox label="Remember me" {...register("remember")} />
          <Link
            to="/forgot-password"
            className="text-[13px] font-semibold text-primary transition-colors hover:text-primary-strong"
          >
            Forgot password?
          </Link>
        </div>

        <Button type="submit" variant="primary" size="lg" block loading={mutation.isPending}>
          Log in
        </Button>
      </form>

      <p className="mt-7 text-sm text-text">
        New to Shelter?{" "}
        <Link
          to="/register"
          className="font-semibold text-primary transition-colors hover:text-primary-strong"
        >
          Create an account
        </Link>
      </p>
    </>
  );
}
