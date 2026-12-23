import { createFileRoute } from "@tanstack/react-router";
import { PageSections } from "@/components/site/sections";
import { pageHead } from "@/lib/site";

export const Route = createFileRoute("/memories")({
  head: ({ matches }) => pageHead(matches, "memories"),
  component: () => <PageSections slug="memories" />,
});
