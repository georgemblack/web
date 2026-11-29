import cloudflare from "@cloudflare/oxlint-config/vite-plus";
import { defineConfig } from "vite-plus";

export default defineConfig({
  lint: {
    extends: [cloudflare],
    env: cloudflare.env,
    ignorePatterns: [...cloudflare.ignorePatterns, "*.gen.ts", "worker-configuration.d.ts"],
    options: { typeAware: true, typeCheck: true },
    rules: {
      // Workers send console output to Workers Logs, so logging is intentional.
      "no-console": "off",
    },
    overrides: [
      {
        // Astro provides the `Astro` global inside component scripts.
        files: ["**/*.astro"],
        globals: { Astro: "readonly" },
      },
    ],
  },
  fmt: {
    importOrder: ["^(@/|[./])"],
    importOrderSeparation: true,
    sortPackageJson: false,
    ignorePatterns: ["*.gen.ts", "pnpm-lock.yaml", "worker-configuration.d.ts"],
  },
});
