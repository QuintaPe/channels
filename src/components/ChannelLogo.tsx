import { useState } from "react";
import { Tv } from "lucide-react";

interface ChannelLogoProps {
  src: string;
  alt: string;
  /** Extra classes for the box (border, background, radius). */
  className?: string;
}

/** Square logo box; falls back to a TV icon when there is no logo or it fails to load. */
export function ChannelLogo({ src, alt, className = "" }: ChannelLogoProps) {
  const [failed, setFailed] = useState(false);
  return (
    <div
      className={`flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden ${className}`}
    >
      {src && !failed ? (
        <img
          src={src}
          alt={alt}
          className="h-full w-full object-contain p-1"
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : (
        <Tv className="h-5 w-5 text-muted-foreground" />
      )}
    </div>
  );
}
