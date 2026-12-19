import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { KeyRound, LockKeyhole, Mail } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { useState, type FormEvent, type ReactNode } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useLocation, useNavigate } from "react-router-dom";
import {
  forgotPassword,
  resendVerification,
  resetPassword,
  verifyEmail,
} from "../api/auth";
import { AuthCardHeader, AuthCardPage, AuthIcon, AuthStep } from "../components/auth/AuthCard";
import { Alert } from "../components/ui/Alert";
import { Button, ButtonLink } from "../components/ui/Button";
import { Field, Input } from "../components/ui/Field";
import { describedBy } from "../components/ui/fieldUtils";
import { OtpInput } from "../components/ui/OtpInput";
import { PasswordInput, StrengthMeter } from "../components/ui/PasswordInput";
import { SuccessCheck } from "../components/ui/SuccessCheck";
import { toast } from "../components/ui/toastStore";
import { useCountdown } from "../hooks/useCountdown";
import { formatCountdown } from "../lib/format";
import { getApiErrorMessage } from "../lib/getApiErrorMessage";
import {
  emailSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  type ForgotPasswordFormValues,
  type ResetPasswordFormValues,
} from "../lib/validation/authSchemas";
import { useAuthStore } from "../store/authStore";

/** The server waits this long between codes (see POST /auth/resend-verification). */
const RESEND_SECONDS = 60;
/** Lets the olive "correct code" animation play before the success step. */
const SUCCESS_DELAY_MS = 700;

/** `{ email, sent }` passed along by Sign up and Forgot password. */
function useHandoff() {
  const state = useLocation().state as { email?: unknown; sent?: unknown } | null;
  return {
    email: typeof state?.email === "string" ? state.email : "",
    sent: state?.sent === true,
  };
}

/** "Didn't get it? Resend code" — or "Resend code in 0:42" while waiting. */
function ResendLine({
  secondsLeft,
  pending,
  onResend,
}: {
  secondsLeft: number;
  pending: boolean;
  onResend: () => void;
}) {
  return (
    <p className="mt-6 text-center text-[13px] text-text" aria-live="polite">
      Didn’t get it?{" "}
      {secondsLeft > 0 ? (
        <span className="font-semibold text-muted tabular-nums">
          Resend code in {formatCountdown(secondsLeft)}
        </span>
      ) : (
        <button
          type="button"
          onClick={onResend}
          disabled={pending}
          className="font-semibold text-primary transition-colors hover:text-primary-strong disabled:opacity-60"
        >
          {pending ? "Sending…" : "Resend code"}
        </button>
      )}
    </p>
  );
}

/** Small text under the OTP boxes; also what they're described by. */
function CodeMessage({ id, children }: { id: string; children?: ReactNode }) {
  return (
    <p id={id} role={children ? "alert" : undefined} className="mt-3 min-h-5 text-center text-xs text-danger">
      {children}
    </p>
  );
}

function SuccessStep({
  title,
  children,
  action,
}: {
  title: string;
  children: ReactNode;
  action: ReactNode;
}) {
  return (
    <AuthStep>
      <AuthCardHeader icon={<SuccessCheck />} title={title}>
        {children}
      </AuthCardHeader>
      {action}
    </AuthStep>
  );
}

/* ── Verify email ────────────────────────────────────────────────── */

export function VerifyEmailPage() {
  const handoff = useHandoff();
  const authStatus = useAuthStore((state) => state.authStatus);
  const [email, setEmail] = useState(handoff.email);
  const [editingEmail, setEditingEmail] = useState(!handoff.email);
  const [emailError, setEmailError] = useState<string>();
  const [code, setCode] = useState("");
  const [wrongCode, setWrongCode] = useState(false);
  const [done, setDone] = useState(false);
  const countdown = useCountdown(handoff.sent ? RESEND_SECONDS : 0);

  const verify = useMutation({ mutationFn: verifyEmail });
  const resend = useMutation({ mutationFn: resendVerification });

  const checkEmail = () => {
    const parsed = emailSchema.safeParse(email);
    setEmailError(parsed.success ? undefined : parsed.error.issues[0]?.message);
    return parsed.success ? parsed.data : null;
  };

  const submit = (value: string) => {
    const address = checkEmail();
    if (!address || value.length !== 6 || verify.isPending) return;
    verify.mutate(
      { email: address, code: value },
      {
        onSuccess: () => window.setTimeout(() => setDone(true), SUCCESS_DELAY_MS),
        onError: () => setWrongCode(true),
      },
    );
  };

  const handleCodeChange = (value: string) => {
    setCode(value);
    setWrongCode(false);
    if (verify.isError) verify.reset();
    // Typing or pasting the last digit submits straight away.
    if (value.length === 6) submit(value);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (code.length !== 6) {
      setWrongCode(true);
      return;
    }
    submit(code);
  };

  const handleResend = () => {
    const address = checkEmail();
    if (!address) return;
    resend.mutate(address, {
      onSuccess: ({ retryAfterSeconds }) => {
        countdown.start(retryAfterSeconds || RESEND_SECONDS);
        // The server answers the same way for any address, so don't promise more.
        toast.info(`If ${address} still needs verifying, a new code is on its way.`);
      },
      onError: (error) => toast.error(getApiErrorMessage(error)),
    });
  };

  const codeMessage = verify.isError
    ? getApiErrorMessage(verify.error)
    : wrongCode
      ? "Enter all 6 digits."
      : undefined;

  return (
    <AuthCardPage>
      <AnimatePresence mode="wait" initial={false}>
        {done ? (
          <SuccessStep
            key="done"
            title="Email verified"
            action={
              authStatus === "authenticated" ? (
                <ButtonLink to="/" variant="primary" size="lg" block>
                  Start exploring
                </ButtonLink>
              ) : (
                <ButtonLink to="/login" state={{ email }} variant="primary" size="lg" block>
                  Continue to log in
                </ButtonLink>
              )
            }
          >
            You’re all set. Your account for <strong className="font-semibold text-ink">{email}</strong> is
            ready to go.
          </SuccessStep>
        ) : (
          <AuthStep key="form">
            <AuthCardHeader icon={<AuthIcon><Mail /></AuthIcon>} title="Check your inbox">
              {editingEmail ? (
                <>Enter your email and the 6-digit code we sent you.</>
              ) : (
                <>
                  We sent a 6-digit code to{" "}
                  <strong className="font-semibold text-ink">{email}</strong>.
                  <br />
                  Enter it below to verify your email.{" "}
                  <button
                    type="button"
                    onClick={() => setEditingEmail(true)}
                    className="font-semibold text-primary hover:text-primary-strong"
                  >
                    Not you?
                  </button>
                </>
              )}
            </AuthCardHeader>

            <form onSubmit={handleSubmit} noValidate>
              {editingEmail && (
                <Field label="Email address" htmlFor="verify-email" error={emailError} className="mb-5">
                  <Input
                    id="verify-email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    icon={<Mail />}
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setEmailError(undefined);
                    }}
                    {...describedBy("verify-email", emailError)}
                  />
                </Field>
              )}

              <OtpInput
                value={code}
                onChange={handleCodeChange}
                invalid={Boolean(codeMessage)}
                success={verify.isSuccess}
                disabled={verify.isPending || verify.isSuccess}
                autoFocus={!editingEmail}
                aria-describedby="verify-code-message"
              />
              <CodeMessage id="verify-code-message">{codeMessage}</CodeMessage>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                block
                className="mt-2"
                loading={verify.isPending}
                disabled={verify.isSuccess}
              >
                Verify email
              </Button>
            </form>

            <ResendLine
              secondsLeft={countdown.secondsLeft}
              pending={resend.isPending}
              onResend={handleResend}
            />
          </AuthStep>
        )}
      </AnimatePresence>
    </AuthCardPage>
  );
}

/* ── Forgot password ─────────────────────────────────────────────── */

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const handoff = useHandoff();
  const mutation = useMutation({ mutationFn: forgotPassword });
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: handoff.email },
  });

  const onSubmit = handleSubmit((values) =>
    mutation.mutate(values, {
      onSuccess: () =>
        navigate("/reset-password", { state: { email: values.email, sent: true } }),
    }),
  );

  return (
    <AuthCardPage>
      <AuthStep key="form">
        <AuthCardHeader icon={<AuthIcon><KeyRound /></AuthIcon>} title="Forgot your password?">
          Enter the email on your account and we’ll send you a code to reset it.
        </AuthCardHeader>

        <form className="grid gap-5" onSubmit={onSubmit} noValidate>
          <Alert>{mutation.isError ? getApiErrorMessage(mutation.error) : null}</Alert>
          <Field label="Email address" htmlFor="forgot-email" error={errors.email?.message}>
            <Input
              id="forgot-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              icon={<Mail />}
              autoFocus
              {...describedBy("forgot-email", errors.email?.message)}
              {...register("email")}
            />
          </Field>
          <Button type="submit" variant="primary" size="lg" block loading={mutation.isPending}>
            Send reset code
          </Button>
        </form>
      </AuthStep>
    </AuthCardPage>
  );
}

/* ── Reset password ──────────────────────────────────────────────── */

export function ResetPasswordPage() {
  const handoff = useHandoff();
  const [done, setDone] = useState(false);
  const countdown = useCountdown(handoff.sent ? RESEND_SECONDS : 0);
  const mutation = useMutation({ mutationFn: resetPassword });
  const resend = useMutation({ mutationFn: forgotPassword });

  const {
    register,
    handleSubmit,
    control,
    getValues,
    trigger,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { email: handoff.email, code: "", password: "", confirmPassword: "" },
  });
  const password = useWatch({ control, name: "password" });

  const onSubmit = handleSubmit(({ email, code, password }) =>
    mutation.mutate(
      { email, code, password },
      { onSuccess: () => window.setTimeout(() => setDone(true), SUCCESS_DELAY_MS) },
    ),
  );

  const handleResend = async () => {
    if (!(await trigger("email"))) return;
    const email = getValues("email");
    resend.mutate(
      { email },
      {
        onSuccess: () => {
          countdown.start(RESEND_SECONDS);
          toast.info(`If ${email} has an account, a new code is on its way.`);
        },
        onError: (error) => toast.error(getApiErrorMessage(error)),
      },
    );
  };

  return (
    <AuthCardPage>
      <AnimatePresence mode="wait" initial={false}>
        {done ? (
          <SuccessStep
            key="done"
            title="Password updated"
            action={
              <ButtonLink to="/login" state={{ email: getValues("email") }} variant="primary" size="lg" block>
                Log in
              </ButtonLink>
            }
          >
            Your new password is set. Use it the next time you log in.
          </SuccessStep>
        ) : (
          <AuthStep key="form">
            <AuthCardHeader icon={<AuthIcon><LockKeyhole /></AuthIcon>} title="Choose a new password">
              {handoff.email ? (
                <>
                  Enter the code we sent to{" "}
                  <strong className="font-semibold text-ink">{handoff.email}</strong>, then pick a new
                  password.
                </>
              ) : (
                <>Enter your email, the reset code we sent you, and a new password.</>
              )}
            </AuthCardHeader>

            <form className="grid gap-5" onSubmit={onSubmit} noValidate>
              <Alert>{mutation.isError ? getApiErrorMessage(mutation.error) : null}</Alert>

              {!handoff.email && (
                <Field label="Email address" htmlFor="reset-email" error={errors.email?.message}>
                  <Input
                    id="reset-email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    icon={<Mail />}
                    {...describedBy("reset-email", errors.email?.message)}
                    {...register("email")}
                  />
                </Field>
              )}

              <div>
                <Controller
                  control={control}
                  name="code"
                  render={({ field, fieldState }) => (
                    <OtpInput
                      label="Reset code"
                      value={field.value}
                      onChange={field.onChange}
                      invalid={Boolean(fieldState.error)}
                      success={mutation.isSuccess}
                      disabled={mutation.isPending || mutation.isSuccess}
                      autoFocus={Boolean(handoff.email)}
                      aria-describedby="reset-code-message"
                    />
                  )}
                />
                <CodeMessage id="reset-code-message">{errors.code?.message}</CodeMessage>
              </div>

              <Field
                label="New password"
                htmlFor="reset-password"
                error={errors.password?.message}
                hint={<StrengthMeter password={password} />}
                className="-mt-3"
              >
                <PasswordInput
                  id="reset-password"
                  autoComplete="new-password"
                  placeholder="At least 8 characters"
                  {...describedBy("reset-password", errors.password?.message, true)}
                  {...register("password")}
                />
              </Field>

              <Field
                label="Confirm new password"
                htmlFor="reset-confirm"
                error={errors.confirmPassword?.message}
              >
                <PasswordInput
                  id="reset-confirm"
                  autoComplete="new-password"
                  placeholder="Type it again"
                  {...describedBy("reset-confirm", errors.confirmPassword?.message)}
                  {...register("confirmPassword")}
                />
              </Field>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                block
                loading={mutation.isPending}
                disabled={mutation.isSuccess}
              >
                Update password
              </Button>
            </form>

            <ResendLine
              secondsLeft={countdown.secondsLeft}
              pending={resend.isPending}
              onResend={() => void handleResend()}
            />
          </AuthStep>
        )}
      </AnimatePresence>
    </AuthCardPage>
  );
}
