import { memo } from "react";
import { type Channel, type Group } from "@/lib/playlist.functions";
import { type EpgData } from "@/lib/epg.functions";
import { ChannelCard } from "./ChannelCard";
import { ChannelLogo } from "./ChannelLogo";
import { resolveProgrammes } from "@/lib/epg.functions";

interface GroupSectionProps {
  group: Group;
  epg: EpgData | null;
  onOpenChannel: (channel: Channel) => void;
}

/** Memoized: an unchanged group (same object while the filter settles) is skipped. */
export const GroupSection = memo(function GroupSection({
  group,
  epg,
  onOpenChannel,
}: GroupSectionProps) {
  return (
    <section className="[contain-intrinsic-size:auto_640px] [content-visibility:auto]">
      <div className="mb-4 flex items-end justify-between gap-3 border-b border-border pb-3">
        <div className="flex items-center gap-3">
          {group.logo && (
            <ChannelLogo
              src={group.logo}
              alt=""
              size="sm"
              className="rounded-md border border-border bg-background"
            />
          )}
          <div>
            <h2 className="font-display text-lg font-semibold tracking-tight text-foreground">
              {group.name}
            </h2>
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
              {group.channels.length} canal{group.channels.length === 1 ? "" : "es"}
            </p>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
        {group.channels.map((c) => (
          <ChannelCard
            key={c.id}
            channel={c}
            programmes={resolveProgrammes(c, epg)}
            onOpen={onOpenChannel}
          />
        ))}
      </div>
    </section>
  );
});
