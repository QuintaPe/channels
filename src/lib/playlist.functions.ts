export type Channel = {
  id: string;
  name: string;
  tvgId: string;
  logo: string;
  acestreamId: string;
};

export type Group = {
  name: string;
  logo: string;
  channels: Channel[];
};

export type PlaylistData = {
  groups: Group[];
  totalChannels: number;
  /** When the publisher generated the list (ISO 8601), if known. */
  generatedAt: string | null;
};

function attr(line: string, key: string): string {
  return line.match(new RegExp(`${key}="([^"]*)"`))?.[1] ?? "";
}

export async function getPlaylist(): Promise<PlaylistData> {
  const res = await fetch("/api/playlist", { signal: AbortSignal.timeout(45_000) });
  if (!res.ok) {
    throw new Error(`No se pudo cargar la lista (${res.status})`);
  }
  return parsePlaylist(await res.text(), res.headers.get("X-Playlist-Generated"));
}

/**
 * Parses the acestream M3U: optional `#EXTGRP` lines (group order and logo), then
 * `#EXTINF` + `acestream://HASH` pairs. Groups keep their first-seen order.
 */
export function parsePlaylist(text: string, generatedAt: string | null): PlaylistData {
  const groups = new Map<string, Group>();
  const groupNamed = (name: string) => {
    let group = groups.get(name);
    if (!group) groups.set(name, (group = { name, logo: "", channels: [] }));
    return group;
  };

  let pending: { channel: Channel; group: string } | null = null;
  let totalChannels = 0;

  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (line.startsWith("#EXTGRP:")) {
      const name = attr(line, "group-title");
      if (name && !groups.has(name)) groupNamed(name).logo = attr(line, "group-logo");
    } else if (line.startsWith("#EXTINF")) {
      const comma = line.indexOf(",");
      pending = {
        group: attr(line, "group-title") || "OTROS",
        channel: {
          id: `c-${totalChannels}`,
          name: comma >= 0 ? line.slice(comma + 1).trim() : "Unknown",
          tvgId: attr(line, "tvg-id"),
          logo: attr(line, "tvg-logo"),
          acestreamId: "",
        },
      };
    } else if (line.startsWith("acestream://") && pending) {
      pending.channel.acestreamId = line.slice("acestream://".length);
      groupNamed(pending.group).channels.push(pending.channel);
      totalChannels++;
      pending = null;
    }
  }

  return {
    groups: [...groups.values()].filter((g) => g.channels.length > 0),
    totalChannels,
    generatedAt,
  };
}
