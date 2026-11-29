import { type Channel, type PlaylistData } from "./playlist.functions";
import { type EpgData, type Programme } from "./epg.functions";

export function formatTime(t: number): string {
  const d = new Date(t);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function sameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/** "hoy a las 10:00", "ayer a las 10:00" or "18 sep a las 10:00". */
export function formatUpdatedAt(t: number): string {
  const d = new Date(t);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  const time = formatTime(t);
  if (sameDay(d, today)) return `hoy a las ${time}`;
  if (sameDay(d, yesterday)) return `ayer a las ${time}`;
  return `${d.toLocaleDateString([], { day: "numeric", month: "short" })} a las ${time}`;
}

export function formatDayLabel(t: number): string {
  const d = new Date(t);
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);
  if (sameDay(d, today)) return "Hoy";
  if (sameDay(d, tomorrow)) return "Mañana";
  return d.toLocaleDateString([], { weekday: "long", day: "2-digit", month: "short" });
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

export function resolveProgrammes(channel: Channel, epg: EpgData | null): Programme[] {
  if (!epg) return [];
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
  return [];
}
