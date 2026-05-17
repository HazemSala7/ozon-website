import { getLocale } from "@/i18n/server";
import OrderDetailsView from "./OrderDetailsView";

export const dynamic = "force-dynamic";

type Params = { id: string };

export default async function OrderDetailsPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const locale = await getLocale();
  const { id } = await params;
  const orderId = Number(id);
  return <OrderDetailsView locale={locale} orderId={orderId} />;
}
