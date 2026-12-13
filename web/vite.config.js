// Vite settings for the web app: turn on React and Tailwind, and proxy API calls.
// Used by `npm run dev` (dev server) and `npm run build` (production build).

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Any request starting with /api or /uploads goes to the Express server instead.
    // The browser thinks it's all one site, so there's no CORS setup and cookies just work.
    proxy: {
      "/api": "http://localhost:3001",
      "/uploads": "http://localhost:3001",
    },
  },
});
