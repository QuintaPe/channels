import { fileURLToPath } from "node:url";
import { defineConfig, type Connect } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { serveEpg, serveM3u, servePlaylist } from "./src/lib/server";

/** Same routes Vercel serves from /api (see vercel.json), for `vite dev` / `vite preview`. */
const apiRoutes: Connect.NextHandleFunction = (req, res, next) => {
  const path = req.url?.split("?")[0];
  if (path === "/canales.m3u") void serveM3u(req, res, "raw");
  else if (path === "/canales_manifest.m3u") void serveM3u(req, res, "manifest");
  else if (path === "/api/playlist") void servePlaylist(res);
  else if (path === "/api/epg") void serveEpg(res);
  else next();
};

export default defineConfig({
  // Same "@/*" alias as tsconfig.json paths.
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "api-routes",
      configureServer: (server) => void server.middlewares.use(apiRoutes),
      configurePreviewServer: (server) => void server.middlewares.use(apiRoutes),
    },
  ],
});
