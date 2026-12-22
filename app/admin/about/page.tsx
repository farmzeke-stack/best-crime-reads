import { redirect } from "next/navigation";
import { AdminAboutApp } from "@/components/AdminAboutApp";
import { getAboutContent } from "@/lib/about";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminAboutPage() {
  const user = await getSessionUser();
  if (!user) redirect("/?signin=1");
  if (!user.isAdmin) redirect("/");
  const about = await getAboutContent();
  return (
    <AdminAboutApp
      adminName={user.name || user.email}
      initialAbout={{
        curatorName: about.curatorName,
        headline: about.headline,
        intro: about.intro,
        standardBody: about.standardBody,
        curatorBio: about.curatorBio,
        sameAsUrls: about.sameAsUrls.join("\n"),
        gscVerificationToken: about.gscVerificationToken,
        bingVerificationToken: about.bingVerificationToken,
        updatedAt: about.updatedAt,
      }}
    />
  );
}
