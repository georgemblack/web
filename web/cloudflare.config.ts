import { bindings, defineConfig } from "cf/config";

export default defineConfig((ctx) => {
  // Previews use the staging database and bucket instead of production.
  const suffix = ctx.isPreview ? "-staging" : "";
  const databaseId = ctx.isPreview
    ? "5c3074de-26f0-4dec-8b18-896d1e7476e7"
    : "9b0b56cc-daed-4e61-b4d2-a8ba33da1286";

  return {
    accountId: "bc4564dd499c0a9b8a7bb79c9bd5ea6d",
    worker: {
      name: "web",
      // @astrojs/cloudflare v15 requires a compatibility date of 2026-08-04 or later.
      compatibilityDate: "2026-12-01",
      compatibilityFlags: ["nodejs_compat"],
      entrypoint: "src/worker.ts",
      workersDev: false,
      previewUrls: false,
      domains: [
        "george.black",
        // Previews are served from subdomains of this hostname only.
        { hostname: "previews.george.black", production: false, previews: true },
      ],
      observability: {
        enabled: true,
      },
      cache: {
        enabled: true,
      },
      env: {
        IMAGES: bindings.images(),
        WEB_DB: bindings.d1({
          name: `web${suffix}`,
          id: databaseId,
          dev: {
            remote: true,
          },
        }),
        WEB_FILES: bindings.r2({
          name: `web-files${suffix}`,
        }),
      },
    },
  };
});
