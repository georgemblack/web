import { cloudflare } from "@cloudflare/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";
import cloudflareLint from "@cloudflare/oxlint-config/vite-plus";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";
import { defineConfig, lazyPlugins } from "vite-plus";

const config = defineConfig({
  fmt: {
    importOrder: ["^(@/|[./])"],
    importOrderSeparation: true,
    sortPackageJson: false,
    sortTailwindcss: {},
    ignorePatterns: ["*.gen.ts", "pnpm-lock.yaml", ".cloudflare/**"],
  },
  lint: {
    extends: [cloudflareLint],
    env: cloudflareLint.env,
    ignorePatterns: [...cloudflareLint.ignorePatterns, "*.gen.ts", ".cloudflare/**"],
    options: { typeAware: true, typeCheck: true },
    rules: {
      // Workers send console output to Workers Logs, so logging is intentional.
      "no-console": "off",
      // Server functions share names with the query helpers they wrap (for
      // example `getPost` calls `queries.getPost`), so namespaces keep them apart.
      "import/no-namespace": "off",
    },
    overrides: [
      {
        // React ignores what event handlers return, so async handlers are fine.
        files: ["**/*.tsx"],
        rules: {
          "typescript/no-misused-promises": ["error", { checksVoidReturn: { attributes: false } }],
        },
      },
    ],
  },
  test: { passWithNoTests: true },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  plugins: lazyPlugins(() => {
    if (process.env.VITEST) {
      return [];
    }

    return [
      devtools(),
      cloudflare({
        viteEnvironment: { name: "ssr" },
        // Read cloudflare.config.ts and write build output for the cf CLI.
        experimental: { newConfig: { cfBuildOutput: true, types: { generate: false } } },
      }),
      tailwindcss(),
      tanstackStart(),
      viteReact(),
    ];
  }),
});

export default config;
