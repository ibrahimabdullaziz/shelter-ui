import { Eye, EyeOff, Lock } from "lucide-react";
import { motion } from "motion/react";
import { useState, type InputHTMLAttributes, type Ref } from "react";
import { cn } from "../../lib/cn";
import { passwordScore } from "../../lib/passwordScore";
import { Input } from "./Field";

interface PasswordInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  ref?: Ref<HTMLInputElement>;
}

export function PasswordInput(props: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <Input
      {...props}
      type={visible ? "text" : "password"}
      icon={<Lock />}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((value) => !value)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="grid size-8 place-items-center rounded-full text-text transition-colors hover:bg-sand-muted hover:text-ink"
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      }
    />
  );
}

/* ── Strength meter ──────────────────────────────────────────────── */


const labels = ["", "Weak", "Fair", "Good", "Strong"];
const segmentColor = [
  "",
  "bg-primary",
  "bg-star",
  "bg-olive",
  "bg-olive",
];

/** Four segments that fill in as the password gets stronger. */
export function StrengthMeter({ password }: { password: string }) {
  const score = passwordScore(password);
  const tooShort = password.length > 0 && password.length < 8;

  return (
    <div className="grid gap-1.5" aria-live="polite">
      <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4].map((segment) => (
          <span key={segment} className="h-1 overflow-hidden rounded-pill bg-sand-muted">
            <motion.span
              className={cn("block h-full rounded-pill", segmentColor[score])}
              initial={false}
              animate={{ scaleX: segment <= score ? 1 : 0 }}
              style={{ originX: 0 }}
              transition={{ duration: 0.3, delay: (segment - 1) * 0.05 }}
            />
          </span>
        ))}
      </div>
      {password && (
        <p className={cn("text-xs", tooShort ? "text-danger" : "text-success")}>
          {labels[score]}
          {tooShort ? " — use at least 8 characters." : " — at least 8 characters."}
        </p>
      )}
    </div>
  );
}
