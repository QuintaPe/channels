import { useState } from "react";
import { Tv } from "lucide-react";

interface ChannelLogoProps {
  src: string;
  alt: string;
  /** "sm" for group headers (36 px), "md" for channels (44 px). */
  size?: "sm" | "md";
  /** Extra classes for the box (border, background, radius). */
  className?: string;
}

/**
 * In production logos go through Vercel's image optimizer (vercel.json "images"):
 * the originals add up to ~4.4 MB, some 2560 px wide for a 44 px box. Hosts not
 * in that allow-list fail there and fall back to the original URL.
 */
function optimized(src: string): string {
  return import.meta.env.PROD && src.startsWith("https://")
    ? `/_vercel/image?url=${encodeURIComponent(src)}&w=96&q=75`
    : src;
}

/** Square logo box: optimized logo, then the original, then a TV icon. */
export function ChannelLogo({ src, alt, size = "md", className = "" }: ChannelLogoProps) {
  const [failed, setFailed] = useState<string[]>([]);
  const current = src ? [optimized(src), src].find((url) => !failed.includes(url)) : undefined;
  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden ${
        size === "sm" ? "h-9 w-9" : "h-11 w-11"
      } ${className}`}
    >
      {current ? (
        <img
          src={current}
          alt={alt}
          className="h-full w-full object-contain p-1"
          loading="lazy"
          decoding="async"
          onError={() => setFailed((list) => [...list, current!])}
        />
      ) : (
        <Tv className="h-5 w-5 text-muted-foreground" />
      )}
    </div>
  );
}
