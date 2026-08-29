import Image from "next/image";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
  height?: number;
  width?: number;
  priority?: boolean;
}

export default function BrandLogo({
  className,
  height = 36,
  width = 135,
  priority = false,
}: BrandLogoProps) {
  return (
    <div className={cn("inline-flex items-center select-none", className)}>
      <Image
        src="/logo.png"
        alt="FitConnect Logo"
        width={width}
        height={height}
        priority={priority}
        className="h-9 w-auto object-contain"
      />
    </div>
  );
}
