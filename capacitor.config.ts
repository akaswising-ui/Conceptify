import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.vidyadost.app",
  appName: "Vidyadost",
  webDir: "dist",
  bundledWebRuntime: false,
  android: { allowMixedContent: false },
  server: { androidScheme: "https" }
};

export default config;