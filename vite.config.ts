import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg"],
      manifest: {
        name: "Vidyadost — AI Learning Companion",
        short_name: "Vidyadost",
        description: "Learn languages, coding and school subjects with your AI Dost.",
        theme_color: "#050d1a",
        background_color: "#050d1a",
        display: "standalone",
        orientation: "portrait",
        start_url: "/",
        icons: [
          { src: "/pwa-192.png", sizes: "192x192", type: "image/png" },
          { src: "/pwa-512.png", sizes: "512x512", type: "image/png" }
        ]
      },
      workbox: {
        navigateFallback: "/index.html",
        globPatterns: ["**/*.{js,css,html,svg,woff2,png,webp}"],
        runtimeCaching: [
          {
            urlPattern: ({ request }) => request.destination === "image" || request.destination === "font",
            handler: "CacheFirst",
            options: { cacheName: "vidyadost-static", expiration: { maxEntries: 60, maxAgeSeconds: 2592000 } }
          }
        ]
      }
    })
  ],
  server: { port: 5173, strictPort: true }
});