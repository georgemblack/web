import cloudflareLint from "@cloudflare/oxlint-config/vite-plus";
import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig } from "vite-plus";

export default defineConfig({
  lint: {
    extends: [cloudflareLint],
    env: cloudflareLint.env,
    ignorePatterns: [...cloudflareLint.ignorePatterns, "*.gen.ts", ".cloudflare/**"],
    options: { typeAware: true, typeCheck: true },
    rules: {
      // Workers send console output to Workers Logs, so logging is intentional.
      "no-console": "off",
    },
  },
  fmt: {
    importOrder: ["^(@/|[./])"],
    importOrderSeparation: true,
    sortPackageJson: false,
    ignorePatterns: ["*.gen.ts", "pnpm-lock.yaml", ".cloudflare/**"],
  },
  plugins: [
    cloudflare({
      // The `cf workers types` command makes the types, so the plugin does not.
      types: { generate: false },
    }),
  ],
});
