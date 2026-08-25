import { cn } from "@/lib/utils";
import type { ComponentProps } from "react";

/** Loading placeholder primitive. */
export default function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse rounded-md bg-surface-muted", className)}
      {...props}
    />
  );
}