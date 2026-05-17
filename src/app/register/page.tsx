import { getLocale } from "@/i18n/server";
import { getDict } from "@/i18n/dictionaries";
import AuthShell from "@/components/AuthShell";
import RegisterForm from "./RegisterForm";

export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  const locale = await getLocale();
  const t = getDict(locale);
  return (
    <AuthShell
      t={t}
      locale={locale}
      title={t.register_title}
      subtitle={t.register_subtitle}
    >
      <RegisterForm t={t} locale={locale} />
    </AuthShell>
  );
}
