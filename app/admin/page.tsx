import { redirect } from "next/navigation";
import { AdminApp } from "@/components/AdminApp";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getSessionUser();
  if (!user) redirect("/?signin=1");
  if (!user.isAdmin) redirect("/");
  return <AdminApp adminName={user.name || user.email} />;
}
