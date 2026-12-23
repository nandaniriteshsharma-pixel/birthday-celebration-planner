import { createFileRoute } from "@tanstack/react-router";
import { PageSections } from "@/components/site/sections";
import { pageHead } from "@/lib/site";

export const Route = createFileRoute("/")({
  head: ({ matches }) => pageHead(matches, "home"),
  component: () => <PageSections slug="home" />,
});
