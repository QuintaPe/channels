import type { IncomingMessage, ServerResponse } from "node:http";
import { getEpg, trimEpg } from "./epg.functions.js";
import { parsePlaylist } from "./playlist.functions.js";
import { fetchAcestreamPlaylist, fetchM3uManifest, fetchM3uRaw } from "./playlist.ipns.js";

const ROBOTS = "noindex, nofollow, noarchive, nosnippet, noimageindex";

/** Tipo que suelen esperar reproductores IPTV / HLS. */
const M3U_IPTV_CONTENT_TYPE = "application/vnd.apple.mpegurl";

/** Navegadores muestran el contenido como texto en lugar de abrir el reproductor. */
const M3U_TEXT_CONTENT_TYPE = "text/plain; charset=utf-8";

/**
 * Navegación en pestaña (Accept con text/html) → texto plano.
 * Clientes IPTV y descargas directas → tipo M3U habitual.
 * `?view=text` / `?view=iptv` fuerzan el formato.
 */
function resolveM3uContentType(accept: string | undefined, view: string | null): string {
  if (view === "text") return M3U_TEXT_CONTENT_TYPE;
  if (view === "iptv") return M3U_IPTV_CONTENT_TYPE;
  return accept?.toLowerCase().includes("text/html")
    ? M3U_TEXT_CONTENT_TYPE
    : M3U_IPTV_CONTENT_TYPE;
}

function sendError(res: ServerResponse, message: string): void {
  res.statusCode = 502;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify({ error: message }));
}

/**
 * Sirve /canales.m3u (getstream) o /canales_manifest.m3u (HLS).
 * Acepta `?ip=` (host del engine) y `?pid=` (id de reproductor).
 */
export async function serveM3u(
  req: IncomingMessage,
  res: ServerResponse,
  format: "raw" | "manifest",
): Promise<void> {
  res.setHeader("X-Robots-Tag", ROBOTS);
  try {
    const params = new URL(req.url ?? "/", "http://localhost").searchParams;
    const options = { ip: params.get("ip") || undefined, pid: params.get("pid") || undefined };
    const content = await (format === "manifest" ? fetchM3uManifest : fetchM3uRaw)(options);

    res.statusCode = 200;
    res.setHeader("Content-Type", resolveM3uContentType(req.headers.accept, params.get("view")));
    res.setHeader("Cache-Control", "public, max-age=300");
    res.end(content);
  } catch (error) {
    console.error(`M3U (${format}):`, error);
    sendError(res, "No se pudo generar la lista M3U");
  }
}

/** Sirve /api/playlist: la lista acestream:// que consume la web. */
export async function servePlaylist(res: ServerResponse): Promise<void> {
  try {
    const { text, generatedAt } = await fetchAcestreamPlaylist();
    res.statusCode = 200;
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    // Short stale window: a long stale-while-revalidate served day-old lists to the first visitor.
    res.setHeader(
      "Cache-Control",
      "public, s-maxage=300, stale-while-revalidate=300, stale-if-error=86400",
    );
    if (generatedAt) res.setHeader("X-Playlist-Generated", generatedAt);
    res.end(text);
  } catch (error) {
    console.error("playlist:", error);
    sendError(res, "No se pudo cargar la lista");
  }
}

/**
 * Sirve /api/epg: la guía ya recortada a los canales de la lista (unos cientos
 * de KB en lugar de los ~35 MB del XMLTV). La CDN la guarda 30 min.
 */
export async function serveEpg(res: ServerResponse): Promise<void> {
  try {
    const [{ text, generatedAt }, epg] = await Promise.all([fetchAcestreamPlaylist(), getEpg()]);
    const channels = parsePlaylist(text, generatedAt).groups.flatMap((g) => g.channels);
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "public, s-maxage=1800, stale-while-revalidate=3600");
    res.end(JSON.stringify(trimEpg(epg, channels)));
  } catch (error) {
    console.error("epg:", error);
    sendError(res, "No se pudo cargar la guía");
  }
}
