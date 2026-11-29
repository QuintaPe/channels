import type { IncomingMessage, ServerResponse } from "node:http";
import { serveM3u } from "../src/lib/m3u-response.js";

export default function handler(req: IncomingMessage, res: ServerResponse) {
  return serveM3u(req, res, "manifest");
}
