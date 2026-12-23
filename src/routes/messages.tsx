import { createFileRoute } from "@tanstack/react-router";
import { PageSections } from "@/components/site/sections";
import { pageHead } from "@/lib/site";

export const Route = createFileRoute("/messages")({
  head: ({ matches }) => pageHead(matches, "messages"),
  component: () => <PageSections slug="messages" />,
});
