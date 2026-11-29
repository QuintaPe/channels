import { Clock } from "lucide-react";
import { isLive, type Programme } from "@/lib/epg.functions";
import { foldText, formatRemaining, formatTime } from "@/lib/utils";
import { useNow } from "@/lib/useNow";

interface EpgBlockProps {
  programmes: Programme[];
  /** Channel title, to skip filler programmes that are just the channel's name. */
  channelName: string;
}

/** Now / next for a channel card. The progress bar already says "on air". */
export function EpgBlock({ programmes, channelName }: EpgBlockProps) {
  const now = useNow();

  if (!programmes.length) {
    return <p className="text-[11px] text-muted-foreground">Sin guía disponible</p>;
  }

  const current = programmes.find((p) => isLive(p, now));
  const next = programmes.find((p) => p.start > now);
  // Guides fill gaps with a programme named like the channel ("DAZN Baloncesto").
  const isFiller = (p: Programme) => foldText(p.title) === foldText(channelName);

  const pct = current
    ? Math.min(100, Math.max(0, ((now - current.start) / (current.stop - current.start)) * 100))
    : 0;

  return (
    <div className="space-y-2">
      {current ? (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 whitespace-nowrap text-[10.5px] text-muted-foreground">
            <span>
              {formatTime(current.start)} – {formatTime(current.stop)}
            </span>
            <span className="text-foreground/80">{formatRemaining(current.stop, now)}</span>
          </div>
          {!isFiller(current) && (
            <p
              className="line-clamp-2 text-xs font-medium text-foreground"
              title={current.desc || current.title}
            >
              {current.title}
            </p>
          )}
          <div className="h-1 overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      ) : (
        <p className="text-[11px] text-muted-foreground">Sin emisión ahora</p>
      )}
      {next && !isFiller(next) && (
        <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <Clock className="h-3 w-3 shrink-0" />
          <span className="shrink-0 font-medium text-foreground/80">{formatTime(next.start)}</span>
          <span className="truncate text-foreground/90" title={next.title}>
            {next.title}
          </span>
        </div>
      )}
    </div>
  );
}
