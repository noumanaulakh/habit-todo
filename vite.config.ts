import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// lovable-tagger is a dev-only Lovable tool. We import it dynamically so that
// production builds on Vercel never fail if the package isn't available.
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: { overlay: false },
  },
  plugins: [
    react(),
    // Only load tagger in development; silently skip if missing
    mode === "development" &&
      (() => {
        try {
          // eslint-disable-next-line @typescript-eslint/no-require-imports
          const { componentTagger } = require("lovable-tagger");
          return componentTagger();
        } catch {
          return null;
        }
      })(),
  ].filter(Boolean),
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
    dedupe: [
      "react",
      "react-dom",
      "react/jsx-runtime",
      "react/jsx-dev-runtime",
      "@tanstack/react-query",
      "@tanstack/query-core",
    ],
  },
}));
