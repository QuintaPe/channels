import { defineConfig, type Connect } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsconfigPaths from "vite-tsconfig-paths";
import { serveM3u, servePlaylist } from "./src/lib/m3u-response";

/** Same routes Vercel serves from /api (see vercel.json), for `vite dev` / `vite preview`. */
const apiRoutes: Connect.NextHandleFunction = (req, res, next) => {
  const path = req.url?.split("?")[0];
  if (path === "/canales.m3u") void serveM3u(req, res, "raw");
  else if (path === "/canales_manifest.m3u") void serveM3u(req, res, "manifest");
  else if (path === "/api/playlist") void servePlaylist(res);
  else next();
};

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    tsconfigPaths(),
    {
      name: "api-routes",
      configureServer: (server) => void server.middlewares.use(apiRoutes),
      configurePreviewServer: (server) => void server.middlewares.use(apiRoutes),
    },
  ],
});
