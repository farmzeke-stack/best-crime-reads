import { redirect } from "next/navigation";
import { AdminApp } from "@/components/AdminApp";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string; tab?: string }>;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/?signin=1");
  if (!user.isAdmin) redirect("/");
  const params = await searchParams;
  if (params.tab === "about") redirect("/admin/about");
  const editId = Number(params.edit);
  return (
    <AdminApp
      adminName={user.name || user.email}
      initialEditId={Number.isInteger(editId) && editId > 0 ? editId : null}
    />
  );
}
