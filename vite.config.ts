import { createReadStream, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { defineConfig, type Plugin } from "vite";
import vinext from "vinext";
import { cloudflare } from "@cloudflare/vite-plugin";
import { staticAssetsAdapter } from "@vinext/cloudflare/cache/static-assets-adapter";
import { BASE_PATH } from "./app/base-path";

/* Só no `vite dev`: o vinext não serve /public sob o basePath em dev (no
   build e no Worker funciona). Serve /portfolio/<arquivo> a partir de public/. */
function devPublicUnderBasePath(): Plugin {
  const types: Record<string, string> = {
    ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp",
    ".svg": "image/svg+xml", ".pdf": "application/pdf", ".ico": "image/x-icon", ".mp4": "video/mp4",
  };
  return {
    name: "dev-public-under-basepath",
    apply: "serve",
    configureServer(server) {
      const root = join(server.config.root, "public");
      server.middlewares.use((req, res, next) => {
        const url = req.url?.split("?")[0] ?? "";
        if (!url.startsWith(`${BASE_PATH}/`)) return next();
        const file = normalize(join(root, decodeURIComponent(url.slice(BASE_PATH.length))));
        if (!file.startsWith(root)) return next();
        try {
          if (!statSync(file).isFile()) return next();
        } catch {
          return next();
        }
        res.setHeader("Content-Type", types[extname(file).toLowerCase()] ?? "application/octet-stream");
        createReadStream(file).pipe(res);
      });
    },
  };
}

export default defineConfig({
  plugins: [
    devPublicUnderBasePath(),
    vinext({
      cache: { cdn: staticAssetsAdapter() },
      prerender: { routes: "*" },
    }),
    cloudflare({
      viteEnvironment: {
        name: "rsc",
        childEnvironments: ["ssr"],
      },
    }),
  ],
});
