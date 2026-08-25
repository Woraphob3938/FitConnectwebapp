import { cn } from "@/lib/utils";
import type { ComponentProps } from "react";

export default function Label({ className, ...props }: ComponentProps<"label">) {
  return (
    <label
      className={cn("text-sm font-medium leading-none text-ink", className)}
      {...props}
    />
  );
}