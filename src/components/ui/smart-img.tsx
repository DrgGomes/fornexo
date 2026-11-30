"use client";

import { useState } from "react";
import { imageFallbacks, optimizedImage } from "@/lib/img";
import { cn } from "@/lib/utils";

/**
 * Imagem otimizada: carrega versao leve redimensionada; se o CDN falhar, cai para o original.
 * `size` = largura exibida em px (dobrada para telas retina).
 */
export function SmartImg({
  src,
  alt = "",
  size,
  height,
  fit,
  className,
  eager,
}: {
  src: string | null | undefined;
  alt?: string;
  size: number;
  height?: number;
  fit?: "cover" | "inside";
  className?: string;
  eager?: boolean;
}) {
  const [step, setStep] = useState(0);
  if (!src) return <span className={cn("block bg-zinc-100", className)} aria-hidden />;
  const candidates = [optimizedImage(src, size * 2, { height: height ? height * 2 : undefined, fit }), ...imageFallbacks(src, size * 2)].filter((u, i, a) => u && a.indexOf(u) === i);
  if (step >= candidates.length) return <span className={cn("block bg-zinc-100", className)} aria-hidden />;
  const url = candidates[step];
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
      decoding="async"
      className={className}
      onError={() => setStep((n) => n + 1)}
    />
  );
}
