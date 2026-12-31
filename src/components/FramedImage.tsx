"use client";

import Image from "next/image";
import { ImageOff } from "lucide-react";
import { useState } from "react";
import {
  computeAutoFit,
  isNextImageOptimizable,
  type FrameFitMode,
} from "@/lib/media/frame-presets";

export function FramedImage({
  src,
  alt,
  aspectClass = "aspect-square",
  targetRatio = 1,
  fit = "auto",
  bgClass = "bg-paper-soft",
  paddingClass = "p-2",
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw",
  className = "",
  imgClassName = "",
  priority = false,
  roundedClass = "",
}: {
  src: string | null | undefined;
  alt: string;
  aspectClass?: string;
  targetRatio?: number;
  fit?: FrameFitMode;
  bgClass?: string;
  paddingClass?: string;
  sizes?: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  roundedClass?: string;
}) {
  const [failed, setFailed] = useState(false);
  const [resolvedFit, setResolvedFit] = useState<"cover" | "contain">(
    fit === "contain" ? "contain" : "cover"
  );

  const safeSrc = typeof src === "string" && src.trim() ? src.trim() : null;

  if (!safeSrc || failed) {
    return (
      <div
        className={`relative grid w-full place-items-center overflow-hidden ${aspectClass} ${bgClass} ${roundedClass} ${className}`}
        aria-label={alt}
      >
        <ImageOff className="h-7 w-7 text-slate-300" aria-hidden="true" />
      </div>
    );
  }

  const effectiveFit = fit === "auto" ? resolvedFit : fit;
  const optimizable = isNextImageOptimizable(safeSrc);

  function handleLoad(e: React.SyntheticEvent<HTMLImageElement>) {
    if (fit !== "auto") return;
    const img = e.currentTarget;
    if (img.naturalWidth > 0 && img.naturalHeight > 0) {
      setResolvedFit(
        computeAutoFit(img.naturalWidth, img.naturalHeight, targetRatio, 1)
      );
    }
  }

  const objectCls =
    effectiveFit === "contain"
      ? `object-contain ${paddingClass}`
      : "object-cover";

  return (
    <div
      className={`relative w-full overflow-hidden ${aspectClass} ${
        effectiveFit === "contain" ? bgClass : "bg-paper-soft"
      } ${roundedClass} ${className}`}
    >
      {optimizable ? (
        <Image
          src={safeSrc}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          loading={priority ? undefined : "lazy"}
          onLoad={handleLoad}
          onError={() => setFailed(true)}
          className={`${objectCls} ${imgClassName}`}
        />
      ) : (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={safeSrc}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          onLoad={handleLoad}
          onError={() => setFailed(true)}
          className={`absolute inset-0 h-full w-full ${objectCls} ${imgClassName}`}
        />
      )}
    </div>
  );
}
