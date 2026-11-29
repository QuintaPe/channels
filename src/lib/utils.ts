import { type Channel, type PlaylistData } from "./playlist.functions";

export function formatTime(t: number): string {
  return new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

/** "quedan 25 min", "quedan 1 h 10 min" until `stop`. */
export function formatRemaining(stop: number, now: number): string {
  const minutes = Math.max(1, Math.ceil((stop - now) / 60_000));
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `quedan ${h ? `${h} h${m ? ` ${m} min` : ""}` : `${m} min`}`;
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

/** Lowercase without accents, for search ("Fórmula" matches "formula"). */
export function foldText(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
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
