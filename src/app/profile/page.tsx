import { getLocale } from "@/i18n/server";
import ProfileView from "./ProfileView";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const locale = await getLocale();
  return <ProfileView locale={locale} />;
}
