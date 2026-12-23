import { createFileRoute } from "@tanstack/react-router";
import { AdminShell } from "@/admin/admin-shell";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [{ title: "Dashboard — A Little World for Harsh" }],
  }),
  component: () => <AdminShell>{null}</AdminShell>,
});
