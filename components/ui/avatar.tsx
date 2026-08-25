import { cn } from "@/lib/utils";
import type { ComponentProps } from "react";

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export interface AvatarProps extends ComponentProps<"img"> {
  /** Display name used to render the initials fallback when no image exists. */
  name: string;
}

/**
 * Simple image avatar with an initials fallback. Intentionally dependency-free;
 * can be upgraded later if richer avatar behavior is needed.
 */
export default function Avatar({ className, name, src, alt, ...props }: AvatarProps) {
  if (!src) {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "flex size-10 shrink-0 select-none items-center justify-center rounded-full bg-brand-tint text-sm font-semibold text-brand",
          className,
        )}
      >
        {initials(name)}
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- arbitrary user-provided remote URLs; next/image requires domain config
    <img
      src={src}
      alt={alt ?? name}
      className={cn("size-10 shrink-0 rounded-full object-cover", className)}
      {...props}
    />
  );
}