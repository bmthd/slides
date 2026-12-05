import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "slides",
    compatibilityDate: "2026-12-01",
    assets: {
      htmlHandling: "auto-trailing-slash",
      notFoundHandling: "404-page",
    },
    domains: ["slides.bmth.dev"],
    previewUrls: true,
  },
});
