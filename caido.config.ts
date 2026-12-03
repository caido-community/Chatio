import { resolve } from "path";

import { defineConfig } from "@caido-community/dev";
import tailwindcss from "@tailwindcss/vite";
import vue from "@vitejs/plugin-vue";

const id = "chatio";
export default defineConfig({
  id,
  name: "Chatio",
  description: "An AI-powered assistant for hackers and security professionals built for Caido",
  version: "2.2.0",
  author: {
    name: "Amr Elsagaei",
    email: "info@amralsagaei.com",
    url: "https://amralsagaei.com",
  },
  plugins: [
    {
      kind: "backend",
      id: "backend",
      root: "packages/backend",
    },
    {
      kind: "frontend",
      id: "frontend",
      root: "packages/frontend",
      backend: {
        id: "backend",
      },
      vite: {
        plugins: [vue(), tailwindcss()],
        build: {
          rollupOptions: {
            external: ["@caido/sdk-frontend"],
          },
        },
        resolve: {
          alias: [
            {
              find: "@",
              replacement: resolve("packages/frontend/src"),
            },
          ],
        },
      },
    },
  ],
});
