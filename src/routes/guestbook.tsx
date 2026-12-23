import { createFileRoute } from "@tanstack/react-router";
import { PageSections } from "@/components/site/sections";
import { pageHead } from "@/lib/site";

export const Route = createFileRoute("/guestbook")({
  head: ({ matches }) => pageHead(matches, "guestbook"),
  component: () => <PageSections slug="guestbook" />,
});
