import { createFileRoute } from "@tanstack/react-router";

import FileListing from "@/components/FileListing";
import { listFiles } from "@/data/files";

export const Route = createFileRoute("/images/")({
  component: ImagesPage,
  // TanStack Router hands over raw search params as a plain object.
  // oxlint-disable-next-line quality/no-unsafe-dictionary-type
  validateSearch: (search: Record<string, unknown>) => ({
    year: typeof search.year === "string" ? search.year : String(new Date().getFullYear()),
  }),
  loaderDeps: ({ search }) => ({ year: search.year }),
  loader: ({ deps }) => listFiles({ data: { year: Number(deps.year), type: ["IMAGE", "VIDEO"] } }),
});

function ImagesPage() {
  const files = Route.useLoaderData();
  const { year } = Route.useSearch();
  return <FileListing files={files} year={year} page="images" />;
}
