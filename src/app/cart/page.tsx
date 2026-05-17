import { getLocale } from "@/i18n/server";
import { getDict } from "@/i18n/dictionaries";
import CartView from "./CartView";

export const dynamic = "force-dynamic";

export default async function CartPage() {
  const locale = await getLocale();
  const t = getDict(locale);
  return <CartView t={t} locale={locale} />;
}
