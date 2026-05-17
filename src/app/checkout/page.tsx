import { getLocale } from "@/i18n/server";
import { getDict } from "@/i18n/dictionaries";
import CheckoutView from "./CheckoutView";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const locale = await getLocale();
  const t = getDict(locale);
  return <CheckoutView t={t} locale={locale} />;
}
