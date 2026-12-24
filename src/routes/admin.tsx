import { createFileRoute } from "@tanstack/react-router";
import { AdminApp } from "@/admin/admin-app";

export const Route = createFileRoute("/admin")({
  // The editor's sign-in lives in the browser, so there is nothing to draw on the server.
  ssr: false,
  validateSearch: (search: Record<string, unknown>): { tab?: string } =>
    typeof search["tab"] === "string" ? { tab: search["tab"] } : {},
  head: () => ({
    meta: [{ title: "The editor's desk" }, { name: "robots", content: "noindex" }],
  }),
  component: Admin,
});

function Admin() {
  const { tab } = Route.useSearch();
  return <AdminApp tab={tab} />;
}
