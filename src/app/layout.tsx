import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import WhatsAppFab from "@/components/WhatsAppFab";
import BottomNav from "@/components/BottomNav";
import Toaster from "@/components/Toaster";
import { getLocale } from "@/i18n/server";
import { isRTL } from "@/i18n/dictionaries";

const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["latin", "arabic"],
});

export const metadata: Metadata = {
  title: "Ozon.ps أوزون",
  description: "Ozon.ps أوزون — Shop online with fast delivery in Palestine.",
  icons: { icon: "/logo.png" },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  const dir = isRTL(locale) ? "rtl" : "ltr";
  return (
    <html
      lang={locale}
      dir={dir}
      className={`${cairo.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body
        className="min-h-full flex flex-col bg-gray-50 font-[var(--font-cairo)]"
        suppressHydrationWarning
      >
        <Header locale={locale} />
        <div className="flex-1">{children}</div>
        <Footer locale={locale} />
        <CartDrawer locale={locale} />
        <WhatsAppFab />
        <BottomNav locale={locale} />
        <Toaster />
      </body>
    </html>
  );
}
