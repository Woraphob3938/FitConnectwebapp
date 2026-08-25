import { cn } from "@/lib/utils";
import type { ComponentProps } from "react";

type BadgeVariant = "brand" | "outline" | "tint";

const variantClasses: Record<BadgeVariant, string> = {
  brand: "bg-brand text-white",
  outline: "border border-line text-ink-muted",
  tint: "bg-brand-tint text-brand",
};

export interface BadgeProps extends ComponentProps<"span"> {
  variant?: BadgeVariant;
}

export default function Badge({
  className,
  variant = "brand",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        variantClasses[variant],
        className,
      )}
      {...props}
    />
  );
}