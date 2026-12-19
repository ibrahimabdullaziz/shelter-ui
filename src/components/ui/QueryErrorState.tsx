import { CircleAlert, RotateCw } from "lucide-react";
import { getApiErrorMessage } from "../../lib/getApiErrorMessage";
import { cn } from "../../lib/cn";
import { Button } from "./Button";

interface QueryErrorStateProps {
  error: unknown;
  onRetry: () => void;
  className?: string;
}

export function QueryErrorState({ error, onRetry, className }: QueryErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-wrap items-center gap-3 rounded-card border border-danger/20 bg-danger-soft px-4 py-3 text-sm text-danger",
        className,
      )}
    >
      <CircleAlert className="size-5 shrink-0" aria-hidden="true" />
      <p className="flex-1">{getApiErrorMessage(error)}</p>
      <Button
        variant="outline"
        size="sm"
        onClick={onRetry}
        icon={<RotateCw className="size-3.5" aria-hidden="true" />}
      >
        Retry
      </Button>
    </div>
  );
}
