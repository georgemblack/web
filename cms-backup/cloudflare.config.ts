import { bindings, defineConfig, triggers } from "cf/config";

export default defineConfig({
  accountId: "bc4564dd499c0a9b8a7bb79c9bd5ea6d",
  worker: {
    name: "cms-backup",
    compatibilityDate: "2026-02-19",
    entrypoint: "src/index.ts",
    workersDev: false,
    previewUrls: false,
    observability: {
      enabled: true,
    },
    // Back up the CMS data each day at 12:00 UTC.
    triggers: [triggers.scheduled({ schedule: "0 12 * * *" })],
    env: {
      WEB_DB: bindings.d1({
        name: "web",
        id: "9b0b56cc-daed-4e61-b4d2-a8ba33da1286",
      }),
      BACKUP_BUCKET: bindings.r2({
        name: "cms-backups",
      }),
    },
  },
});
