import { getLocale } from "@/i18n/server";
import OrdersView from "./OrdersView";

export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const locale = await getLocale();
  return <OrdersView locale={locale} />;
}
