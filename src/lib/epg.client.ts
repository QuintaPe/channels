import { type EpgData } from "./epg.functions";

/**
 * Loads the guide in a Web Worker: parsing ~35 MB of XML on the main thread
 * froze typing and scrolling while it ran.
 */
export function loadEpg(): Promise<EpgData> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL("./epg.worker.ts", import.meta.url), { type: "module" });
    worker.onmessage = ({ data }) => {
      worker.terminate();
      if (data.ok) resolve(data.data);
      else reject(new Error(data.error));
    };
    worker.onerror = (event) => {
      worker.terminate();
      reject(new Error(event.message || "EPG worker failed"));
    };
  });
}
