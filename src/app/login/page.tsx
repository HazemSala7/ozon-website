import { getLocale } from "@/i18n/server";
import { getDict } from "@/i18n/dictionaries";
import AuthShell from "@/components/AuthShell";
import LoginForm from "./LoginForm";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const locale = await getLocale();
  const t = getDict(locale);
  return (
    <AuthShell t={t} locale={locale} title={t.login_title} subtitle={t.login_subtitle}>
      <LoginForm t={t} locale={locale} />
    </AuthShell>
  );
}
