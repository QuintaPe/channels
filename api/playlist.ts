import type { IncomingMessage, ServerResponse } from "node:http";
import { servePlaylist } from "../src/lib/server.js";

export default function handler(_req: IncomingMessage, res: ServerResponse) {
  return servePlaylist(res);
}
