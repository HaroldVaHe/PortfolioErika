import { defineConfig } from "astro/config";

// https://astro.build/config
export default defineConfig({
  // URL de ejemplo: cámbiala cuando el dominio final esté definido.
  site: "https://erika-alba.vercel.app",
  trailingSlash: "never",
  build: {
    inlineStylesheets: "auto",
  },
});
