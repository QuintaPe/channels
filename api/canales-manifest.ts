import type { IncomingMessage, ServerResponse } from "node:http";
import { serveM3u } from "../src/lib/server.js";

export default function handler(req: IncomingMessage, res: ServerResponse) {
  return serveM3u(req, res, "manifest");
}
