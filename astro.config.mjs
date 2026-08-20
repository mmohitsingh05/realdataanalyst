// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import react from "@astrojs/react";

export default defineConfig({
  site: "https://realdataanalyst.com",
  i18n: {
    locales: ["en"],
    defaultLocale: "en",
  },
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [react()],
});
