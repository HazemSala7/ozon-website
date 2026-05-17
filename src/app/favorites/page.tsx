import { getLocale } from "@/i18n/server";
import { getDict } from "@/i18n/dictionaries";
import FavoritesView from "./FavoritesView";

export const dynamic = "force-dynamic";

export default async function FavoritesPage() {
  const locale = await getLocale();
  const t = getDict(locale);
  return <FavoritesView t={t} locale={locale} />;
}
