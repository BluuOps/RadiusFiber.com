// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import { SITE } from "./src/site.ts";

// Draft legal pages stay out of the sitemap until approved; render pages are build tooling.
const excluded = ["/render/", "/404", ...(SITE.policiesApproved ? [] : ["/privacy", "/terms"])];

export default defineConfig({
  site: "https://radiusfiber.com",
  trailingSlash: "never",
  build: { format: "file" },
  integrations: [sitemap({ filter: (page) => !excluded.some((p) => page.includes(p)) })],
  prefetch: { prefetchAll: false, defaultStrategy: "hover" },
});
