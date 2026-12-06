"use client";

import { useState } from "react";
import { Building2 } from "lucide-react";
import { cn } from "@/lib/utils";

type PropertyImageProps = {
  src: string | undefined;
  alt: string;
  className?: string;
  imgClassName?: string;
};

/**
 * Remote property image (served from Cloudflare R2) with a branded gradient
 * fallback so the UI still looks polished when a listing has no photos or
 * an image fails to load.
 */
export function PropertyImage({
  src,
  alt,
  className,
  imgClassName,
}: PropertyImageProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={cn("relative overflow-hidden bg-navy-100", className)}>
      {failed || !src ? (
        <div
          role="img"
          aria-label={alt}
          className="flex size-full items-center justify-center bg-gradient-to-br from-navy-800 via-navy-700 to-gold-700"
        >
          <Building2 className="size-10 text-white/40" aria-hidden />
        </div>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- remote demo images with graceful fallback
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setFailed(true)}
          className={cn("size-full object-cover", imgClassName)}
        />
      )}
    </div>
  );
}
