import type { Channel } from "./playlist.functions.js";

const EPG_URL =
  "https://raw.githubusercontent.com/davidmuma/EPG_dobleM/refs/heads/master/guiatv.xml";

/** Only programmes that end after now and start within this window are kept. */
const WINDOW_MS = 48 * 3600 * 1000;

export type Programme = {
  start: number; // epoch ms
  stop: number;
  title: string;
  desc: string;
};

export type EpgData = {
  /** XMLTV channel id -> programmes sorted by start. */
  byChannel: Record<string, Programme[]>;
  /** Lowercased channel id or display-name -> XMLTV channel id. */
  aliases: Record<string, string>;
};

export function isLive(p: Programme, now: number): boolean {
  return p.start <= now && p.stop > now;
}

/** XMLTV id of the channel's guide: by tvg-id, then by name without quality tags. */
function resolveEpgId(channel: Channel, epg: EpgData): string | null {
  // strip quality suffixes like "DAZN 1 720p **" -> "DAZN 1"
  const base = channel.name.replace(/\s+(?:\d{3,4}p|HD|SD|FHD|UHD).*$/i, "").trim();
  for (const c of [channel.tvgId, base, channel.name]) {
    if (!c) continue;
    if (epg.byChannel[c]?.length) return c;
    const aliased = epg.aliases[c.toLowerCase()];
    if (aliased && epg.byChannel[aliased]?.length) return aliased;
  }
  return null;
}

/** Shared empty result so memoized cards see the same reference every time. */
const NO_PROGRAMMES: Programme[] = [];

export function resolveProgrammes(channel: Channel, epg: EpgData | null): Programme[] {
  const id = epg && resolveEpgId(channel, epg);
  return id ? epg.byChannel[id] : NO_PROGRAMMES;
}

/**
 * Keeps only the guide of the given channels: the full XMLTV is ~35 MB, the
 * part the site shows is a few hundred KB. Matching gives the same result on
 * the trimmed data because every id it can return is kept.
 */
export function trimEpg(epg: EpgData, channels: Channel[]): EpgData {
  const ids = new Set(channels.map((c) => resolveEpgId(c, epg)).filter((id) => id !== null));
  return {
    byChannel: Object.fromEntries([...ids].map((id) => [id, epg.byChannel[id]])),
    aliases: Object.fromEntries(Object.entries(epg.aliases).filter(([, id]) => ids.has(id))),
  };
}

/** Drops programmes that already ended (a cached guide can be hours old). */
export function withoutEnded(epg: EpgData, now = Date.now()): EpgData {
  const byChannel = Object.fromEntries(
    Object.entries(epg.byChannel).map(([id, list]) => [id, list.filter((p) => p.stop > now)]),
  );
  return { ...epg, byChannel };
}

/** Browser side: the trimmed guide prepared by /api/epg (cached by the CDN). */
export async function loadEpg(): Promise<EpgData> {
  const res = await fetch("/api/epg", { signal: AbortSignal.timeout(60_000) });
  if (!res.ok) throw new Error(`No se pudo cargar la guía (${res.status})`);
  return res.json();
}

function parseXmltvTime(s: string): number {
  // Format: "20260523140000 +0200" or "20260523140000"
  const m = s.match(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})(?:\s*([+-]\d{2})(\d{2}))?/);
  if (!m) return 0;
  const [, Y, Mo, D, H, Mi, S, oh, om] = m;
  const t = Date.parse(`${Y}-${Mo}-${D}T${H}:${Mi}:${S}${oh ? `${oh}:${om}` : "Z"}`);
  return Number.isNaN(t) ? 0 : t;
}

function decodeEntities(s: string): string {
  return s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&amp;/g, "&");
}

function inner(block: string, tag: string): string {
  const m = block.match(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`));
  return m ? decodeEntities(m[1].trim()) : "";
}

/**
 * Removes every complete `<tag ...>...</tag>` element from the start of `buf`
 * up to the last closing tag, passing each one to `onBlock`. Returns the rest
 * (an element that has not finished downloading yet).
 */
function drainBlocks(buf: string, tag: string, onBlock: (block: string) => void): string {
  const close = `</${tag}>`;
  let end: number;
  while ((end = buf.indexOf(close)) !== -1) {
    const start = buf.lastIndexOf(`<${tag} `, end);
    if (start !== -1) onBlock(buf.slice(start, end + close.length));
    buf = buf.slice(end + close.length);
  }
  return buf;
}

/** Server side: streams the XMLTV guide so the ~35 MB file is never held in memory at once. */
export async function getEpg(): Promise<EpgData> {
  const res = await fetch(EPG_URL);
  if (!res.ok || !res.body) {
    throw new Error(`Failed to fetch EPG: ${res.status}`);
  }

  const now = Date.now();
  const cutoff = now + WINDOW_MS;
  const byChannel: Record<string, Programme[]> = {};
  const aliases: Record<string, string> = {};

  const onChannel = (block: string) => {
    const id = block.match(/<channel\s+id="([^"]+)"/)?.[1];
    if (!id) return;
    aliases[id.toLowerCase()] = id;
    for (const m of block.matchAll(/<display-name[^>]*>([\s\S]*?)<\/display-name>/g)) {
      const name = decodeEntities(m[1].trim()).toLowerCase();
      if (name && !aliases[name]) aliases[name] = id;
    }
  };

  const onProgramme = (block: string) => {
    const head = block.match(/<programme\s+start="([^"]+)"\s+stop="([^"]+)"\s+channel="([^"]+)"/);
    if (!head) return;
    const start = parseXmltvTime(head[1]);
    const stop = parseXmltvTime(head[2]);
    if (!start || !stop || stop <= now || start >= cutoff) return;
    (byChannel[decodeEntities(head[3])] ||= []).push({
      start,
      stop,
      title: inner(block, "title"),
      desc: inner(block, "desc"),
    });
  };

  const reader = res.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buf = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (value) buf += decoder.decode(value, { stream: !done });
    buf = drainBlocks(drainBlocks(buf, "channel", onChannel), "programme", onProgramme);
    if (done) break;
  }

  for (const list of Object.values(byChannel)) list.sort((a, b) => a.start - b.start);
  return { byChannel, aliases };
}
