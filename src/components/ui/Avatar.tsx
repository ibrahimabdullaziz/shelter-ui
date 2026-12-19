import { cn } from "../../lib/cn";
import { initialsOf } from "../../lib/names";

interface AvatarProps {
  firstName?: string | null;
  lastName?: string | null;
  /** `soft`: terracotta tint (reviews). `olive`: the signed-in user. */
  tone?: "soft" | "olive";
  size?: "sm" | "md" | "lg";
  className?: string;
}


export function Avatar({
  firstName,
  lastName,
  tone = "soft",
  size = "md",
  className,
}: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-grid shrink-0 place-items-center rounded-full font-semibold",
        tone === "soft" ? "bg-primary-soft text-primary-strong" : "bg-olive text-white",
        size === "sm" && "size-7 text-[10px]",
        size === "md" && "size-10 text-xs",
        size === "lg" && "size-12 text-sm",
        className,
      )}
    >
      {initialsOf(firstName, lastName)}
    </span>
  );
}
