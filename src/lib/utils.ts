import { type Channel, type PlaylistData } from "./playlist.functions";
import { type EpgData, type Programme } from "./epg.functions";

export function formatTime(t: number): string {
  return new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

/** Calendar days from today to `t` (0 today, -1 yesterday, 1 tomorrow). */
function daysFromToday(t: number): number {
  const day = new Date(t).setHours(0, 0, 0, 0);
  const today = new Date().setHours(0, 0, 0, 0);
  return Math.round((day - today) / 86_400_000);
}

/** "hoy a las 10:00", "ayer a las 10:00" or "18 sep a las 10:00". */
export function formatUpdatedAt(t: number): string {
  const days = daysFromToday(t);
  const day =
    days === 0
      ? "hoy"
      : days === -1
        ? "ayer"
        : new Date(t).toLocaleDateString([], { day: "numeric", month: "short" });
  return `${day} a las ${formatTime(t)}`;
}

export function formatDayLabel(t: number): string {
  const days = daysFromToday(t);
  if (days === 0) return "Hoy";
  if (days === 1) return "Mañana";
  return new Date(t).toLocaleDateString([], { weekday: "long", day: "2-digit", month: "short" });
}

/** Runs a state update inside a View Transition when the browser supports it. */
export function startViewTransition(update: () => void): void {
  if (document.startViewTransition) document.startViewTransition(update);
  else update();
}

export type GroupOption = { name: string | null; label: string; count: number };

/** "Todos" (name null) followed by every group, for the group filters. */
export function groupOptions(data: PlaylistData): GroupOption[] {
  return [
    { name: null, label: "Todos", count: data.totalChannels },
    ...data.groups.map((g) => ({ name: g.name, label: g.name, count: g.channels.length })),
  ];
}

/** tvg-id is the clean channel name; the M3U name carries quality tags ("720p *"). */
export function channelTitle(channel: Channel): string {
  return channel.tvgId || channel.name;
}

/** Shared empty result so memoized cards see the same reference every time. */
const NO_PROGRAMMES: Programme[] = [];

export function resolveProgrammes(channel: Channel, epg: EpgData | null): Programme[] {
  if (!epg) return NO_PROGRAMMES;
  const candidates: string[] = [];
  if (channel.tvgId) candidates.push(channel.tvgId);
  // strip quality suffixes like "DAZN 1 720p **" -> "DAZN 1"
  const base = channel.name.replace(/\s+(?:\d{3,4}p|HD|SD|FHD|UHD).*$/i, "").trim();
  if (base) candidates.push(base);
  candidates.push(channel.name);
  for (const c of candidates) {
    const direct = epg.byChannel[c];
    if (direct?.length) return direct;
    const aliased = epg.aliases[c.toLowerCase()];
    if (aliased && epg.byChannel[aliased]?.length) return epg.byChannel[aliased];
  }
  return NO_PROGRAMMES;
}
