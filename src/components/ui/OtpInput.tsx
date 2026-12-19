import { motion, useAnimationControls } from "motion/react";
import {
  useEffect,
  useRef,
  type ClipboardEvent,
  type KeyboardEvent,
} from "react";
import { cn } from "../../lib/cn";
import { spring } from "../../lib/motion";

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  /** Accessible name for the group of boxes. */
  label?: string;
  /** Set to true to shake the row (e.g. after a wrong code). */
  invalid?: boolean;
  /** Turns the boxes olive, one after another. */
  success?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  "aria-describedby"?: string;
}

/**
 * One box per digit: typing moves forward, Backspace moves back,
 * arrows move between boxes, and pasting a code fills every box.
 */
export function OtpInput({
  value,
  onChange,
  length = 6,
  label = "Verification code",
  invalid = false,
  success = false,
  disabled = false,
  autoFocus = false,
  "aria-describedby": describedBy,
}: OtpInputProps) {
  const inputs = useRef<Array<HTMLInputElement | null>>([]);
  const row = useAnimationControls();
  const digits = Array.from({ length }, (_, index) => value[index] ?? "");

  useEffect(() => {
    if (invalid) {
      void row.start({
        x: [0, -8, 8, -6, 6, -3, 0],
        transition: { duration: 0.45 },
      });
    }
  }, [invalid, row]);

  const focusBox = (index: number) =>
    inputs.current[Math.max(0, Math.min(length - 1, index))]?.focus();

  const setDigit = (index: number, digit: string) => {
    const next = digits.slice();
    next[index] = digit;
    onChange(next.join("").slice(0, length));
  };

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Backspace" && !digits[index]) {
      event.preventDefault();
      setDigit(index - 1, "");
      focusBox(index - 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusBox(index - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      focusBox(index + 1);
    }
  };

  const handleChange = (index: number, raw: string) => {
    const typed = raw.replace(/\D/g, "");
    const current = digits[index];

    // One new digit, possibly next to the one already in the box.
    if (typed.length <= 1 || (typed.length === 2 && current)) {
      const digit = typed.length === 2 ? (typed[0] === current ? typed[1] : typed[0]) : typed;
      setDigit(index, digit);
      if (digit) focusBox(index + 1);
      return;
    }

    // Several digits at once: SMS autofill (iOS puts the whole code in the
    // first box) or a dropped/inserted string. Spread them from this box on.
    const next = (digits.slice(0, index).join("") + typed).slice(0, length);
    onChange(next);
    focusBox(next.length);
  };

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    if (!pasted) return;
    event.preventDefault();
    onChange(pasted);
    focusBox(pasted.length);
  };

  return (
    <motion.div
      animate={row}
      className="flex justify-center gap-2 sm:gap-2.5"
      role="group"
      aria-label={label}
      aria-describedby={describedBy}
    >
      {digits.map((digit, index) => (
        <motion.input
          key={index}
          ref={(element) => {
            inputs.current[index] = element;
          }}
          value={digit}
          disabled={disabled}
          autoFocus={autoFocus && index === 0}
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          aria-label={`Digit ${index + 1} of ${length}`}
          aria-invalid={invalid || undefined}
          onChange={(event) => handleChange(index, event.target.value)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onPaste={handlePaste}
          onFocus={(event) => event.target.select()}
          animate={
            success
              ? { scale: [1, 1.08, 1], transition: { delay: index * 0.05, duration: 0.3 } }
              : digit
                ? { scale: [1.08, 1], transition: spring.pop }
                : { scale: 1 }
          }
          className={cn(
            "size-11 rounded-input border bg-surface text-center font-display text-xl text-ink caret-primary transition-[border-color,box-shadow,background-color] duration-200 sm:size-12 sm:text-2xl",
            "focus:border-primary focus:shadow-[0_0_0_3px_var(--color-primary-soft)] focus:outline-none",
            success
              ? "border-olive bg-success-soft"
              : invalid
                ? "border-primary"
                : digit
                  ? "border-border-strong bg-canvas"
                  : "border-border-strong",
          )}
        />
      ))}
    </motion.div>
  );
}
