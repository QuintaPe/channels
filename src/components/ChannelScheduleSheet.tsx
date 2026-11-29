import { useMemo } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { type Channel } from "@/lib/playlist.functions";
import { isLive, type Programme } from "@/lib/epg.functions";
import { channelTitle, formatDayLabel, formatTime } from "@/lib/utils";
import { useNow } from "@/lib/useNow";
import { ChannelLogo } from "./ChannelLogo";
import { LiveDot } from "./LiveDot";

interface ChannelScheduleSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  channel: Channel;
  programmes: Programme[];
}

/** Right-side panel with the channel's full guide, grouped by day. */
export function ChannelScheduleSheet({
  open,
  onOpenChange,
  channel,
  programmes,
}: ChannelScheduleSheetProps) {
  const now = useNow(open);

  const byDay = useMemo(() => {
    const map = new Map<string, Programme[]>();
    for (const p of programmes) {
      const key = new Date(p.start).toDateString();
      map.set(key, [...(map.get(key) ?? []), p]);
    }
    return [...map.entries()];
  }, [programmes]);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed inset-y-0 right-0 z-50 flex h-full w-full flex-col gap-4 border-l bg-background shadow-lg transition ease-in-out data-[state=closed]:duration-300 data-[state=open]:duration-500 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right sm:max-w-md">
          <div className="shrink-0 border-b border-border bg-background px-5 py-4">
            <div className="flex items-center gap-3">
              <ChannelLogo
                src={channel.logo}
                alt={channel.name}
                className="rounded-lg bg-secondary"
              />
              <div className="min-w-0 flex-1">
                <Dialog.Title className="truncate text-[15px] font-semibold leading-tight text-foreground">
                  {channelTitle(channel)}
                </Dialog.Title>
                <Dialog.Description className="truncate text-[12px] text-muted-foreground">
                  {channel.name}
                </Dialog.Description>
              </div>
              <Dialog.Close className="ml-2 shrink-0 cursor-pointer rounded-md p-1.5 text-muted-foreground opacity-70 transition-opacity hover:bg-secondary hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring">
                <X className="h-4 w-4" />
                <span className="sr-only">Cerrar</span>
              </Dialog.Close>
            </div>
          </div>

          <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
            {programmes.length === 0 && (
              <p className="rounded-md border border-dashed border-border bg-secondary/40 p-4 text-center text-sm text-muted-foreground">
                Sin guía disponible para este canal.
              </p>
            )}
            {byDay.map(([day, items]) => (
              <div key={day}>
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {formatDayLabel(items[0].start)}
                </h4>
                <ul className="space-y-2">
                  {items.map((p, i) => {
                    const live = isLive(p, now);
                    return (
                      <li
                        key={`${p.start}-${i}`}
                        className={`rounded-lg border p-3 ${
                          live
                            ? "border-primary/60 bg-primary/5"
                            : "border-border/70 bg-secondary/30"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono text-muted-foreground">
                            {formatTime(p.start)} – {formatTime(p.stop)}
                          </span>
                          {live && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-primary">
                              <LiveDot />
                              En directo
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-sm font-medium text-foreground">{p.title}</p>
                        {p.desc && <p className="mt-1 text-xs text-muted-foreground">{p.desc}</p>}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
