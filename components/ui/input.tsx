import { cn } from "@/lib/utils";
import type { ComponentProps } from "react";

export default function Input({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      className={cn(
        "h-11 w-full rounded-lg border border-line bg-background px-3.5 text-base text-ink outline-2 outline-offset-1 outline-transparent",
        "placeholder:text-ink-muted",
        "hover:bg-surface-muted",
        "focus-visible:border-brand focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand",
        "aria-invalid:border-danger",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}
