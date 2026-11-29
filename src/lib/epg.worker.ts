/// <reference lib="webworker" />
import { getEpg } from "./epg.functions";

/** Downloads and parses the guide off the main thread, then posts the result once. */
getEpg().then(
  (data) => self.postMessage({ ok: true, data }),
  (error) => self.postMessage({ ok: false, error: String(error) }),
);
