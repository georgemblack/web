import { bindings, defineConfig } from "cf/config";

export default defineConfig((ctx) => {
  // Previews use the staging database and buckets instead of production.
  const suffix = ctx.isPreview ? "-staging" : "";
  const databaseId = ctx.isPreview
    ? "5c3074de-26f0-4dec-8b18-896d1e7476e7"
    : "9b0b56cc-daed-4e61-b4d2-a8ba33da1286";

  return {
    accountId: "bc4564dd499c0a9b8a7bb79c9bd5ea6d",
    worker: {
      name: "cms",
      compatibilityDate: "2025-09-02",
      compatibilityFlags: ["nodejs_compat"],
      entrypoint: "@tanstack/react-start/server-entry",
      workersDev: true,
      previewUrls: true,
      observability: {
        enabled: true,
      },
      env: {
        // CMS previews write staging data and must not purge production caches.
        // Spreading keeps WEB out of preview builds and optional in the generated types.
        // oxlint-disable-next-line quality/no-conditional-empty-object-spread
        ...(ctx.isPreview ? {} : { WEB: bindings.worker({ worker: "web" }) }),
        CF_ACCESS_TEAM_DOMAIN: bindings.text("https://georgeblack.cloudflareaccess.com"),
        CF_ACCESS_AUD: bindings.text(
          "062182c55c618311c41f164d20cc413d0637fc013d720108750a9e66155bd657",
        ),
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
