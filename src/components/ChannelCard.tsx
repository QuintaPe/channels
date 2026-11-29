import { memo, useState } from "react";
import { Check, Copy, ChevronRight } from "lucide-react";
import { SignedIn } from "@clerk/clerk-react";
import { type Channel } from "@/lib/playlist.functions";
import { type Programme } from "@/lib/epg.functions";
import { channelTitle } from "@/lib/utils";
import { ChannelLogo } from "./ChannelLogo";
import { EpgBlock } from "./EpgBlock";

interface ChannelCardProps {
  channel: Channel;
  programmes: Programme[];
  onOpen: (channel: Channel) => void;
}

/** Memoized: typing in the search re-renders the list, not every unchanged card. */
export const ChannelCard = memo(function ChannelCard({
  channel,
  programmes,
  onOpen,
}: ChannelCardProps) {
  const [copied, setCopied] = useState(false);
  const acestreamUrl = `acestream://${channel.acestreamId}`;
  const title = channelTitle(channel);

  const copy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(acestreamUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // clipboard not available (e.g. insecure context): nothing to show
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onOpen(channel)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen(channel);
        }
      }}
      className="group relative flex cursor-pointer flex-col gap-3 rounded-lg border border-border bg-card p-3.5 transition-colors hover:border-primary/50 hover:bg-card/80 focus:outline-none focus-visible:ring-1 focus-visible:ring-primary"
    >
      <div className="flex items-center gap-3">
        <ChannelLogo
          src={channel.logo}
          alt={channel.name}
          className="rounded-md border border-border bg-background"
        />
        <h3 className="min-w-0 flex-1 self-center truncate text-[13px] font-semibold leading-tight tracking-tight text-foreground">
          {title}
        </h3>
        <SignedIn>
          <button
            type="button"
            onClick={copy}
            title={copied ? "Copiado" : `Copiar ${acestreamUrl}`}
            aria-label="Copiar enlace acestream"
            className="shrink-0 cursor-pointer rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
          </button>
        </SignedIn>
        <ChevronRight className="h-4 w-4 shrink-0 self-center text-muted-foreground/40 transition-colors group-hover:text-primary" />
      </div>

      <div className="border-t border-border/60 pt-3">
        <EpgBlock programmes={programmes} channelName={title} />
      </div>
    </div>
  );
});
