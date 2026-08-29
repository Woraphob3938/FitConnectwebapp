import { cn } from "@/lib/utils";
import type { ComponentProps } from "react";

type ButtonVariant = "primary" | "outline" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-brand text-white hover:bg-brand-bright active:bg-brand focus-visible:outline-ink",
  outline:
    "border border-line bg-background text-ink hover:bg-surface-muted active:bg-brand-tint focus-visible:outline-brand",
  ghost:
    "text-ink hover:bg-surface-muted active:bg-brand-tint focus-visible:outline-brand",
  danger:
    "bg-danger text-white hover:bg-danger/90 active:bg-danger/80 focus-visible:outline-ink",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 rounded-md px-3 text-sm",
  md: "h-11 rounded-lg px-5 text-base",
  lg: "h-12 rounded-lg px-6 text-lg",
};

export interface ButtonProps extends ComponentProps<"button"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export default function Button({
  className,
  variant = "primary",
  size = "md",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 font-medium transition-colors",
        "focus-visible:outline-2 focus-visible:outline-offset-2",
        "disabled:pointer-events-none disabled:opacity-50",
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
      {...props}
    />
  );
}
