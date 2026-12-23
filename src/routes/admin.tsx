import { createFileRoute } from "@tanstack/react-router";
import { AdminApp } from "@/admin/admin-app";
import { isTab, type Tab } from "@/admin/tabs";

export const Route = createFileRoute("/admin")({
  // The editor's sign-in lives in the browser, so there is nothing to draw on the server.
  ssr: false,
  validateSearch: (search: Record<string, unknown>): { tab?: Tab } =>
    isTab(search["tab"]) ? { tab: search["tab"] } : {},
  head: () => ({
    meta: [{ title: "The editor's desk" }, { name: "robots", content: "noindex" }],
  }),
  component: Admin,
});

function Admin() {
  const { tab = "overview" } = Route.useSearch();
  return <AdminApp tab={tab} />;
}
