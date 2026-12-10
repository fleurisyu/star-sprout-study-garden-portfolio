// @lovable.dev/vite-tanstack-config already includes tanstackStart, react, tailwind, paths etc.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    server: { entry: "server" },
    // Static SPA shell so the client build can be hosted on Netlify with no runtime server.
    spa: { enabled: true },
  },
});
