import { createFileRoute, Outlet } from "@tanstack/react-router";
import { AdminShell } from "@/components/admin/AdminShell";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "एडमिन पैनल — Bihar Board Exam Saathi" }, { name: "description", content: "Bihar Board Exam Saathi एडमिन" }, { name: "robots", content: "noindex" }] }),
  component: () => <AdminShell><Outlet /></AdminShell>,
});
