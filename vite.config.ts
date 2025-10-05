import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { componentTagger } from "lovable-tagger";

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    mode === "development" && componentTagger() // only in dev
  ].filter(Boolean),
  server: {
    host: "localhost",
    port: 5173, // must match netlify.toml port/targetPort
    strictPort: true,
    proxy: {
      "/.netlify/functions": "http://localhost:8888" // functions port
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
