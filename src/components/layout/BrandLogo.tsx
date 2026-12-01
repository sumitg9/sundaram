import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  variant?: "transparent" | "dark-card" | "compact";
  className?: string;
  href?: string;
}

export function BrandLogo({
  variant = "transparent",
  className,
  href = "/",
}: BrandLogoProps) {
  const inner = (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <Image
        src={
          variant === "dark-card"
            ? "/brand/logo-ivory-dark.png"
            : "/brand/logo.png"
        }
        alt="Sundaram — The beauty of devotion"
        width={variant === "compact" ? 132 : 170}
        height={variant === "compact" ? 56 : 72}
        className={cn(
          "h-auto w-auto object-contain",
          variant === "compact" ? "max-h-11" : "max-h-14"
        )}
        priority
      />
    </span>
  );

  if (!href) return inner;
  return (
    <Link href={href} className="inline-flex items-center focus-visible:rounded-md">
      {inner}
    </Link>
  );
}
