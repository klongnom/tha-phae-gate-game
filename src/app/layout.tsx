import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { AppShell } from "@/components/AppShell";
import { getCurrentUser, getLang, toPublicProfile } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "THE LOST HISTORY: ปริศนาประวัติศาสตร์ประตูท่าแพ",
    template: "%s | THE LOST HISTORY",
  },
  description:
    "เกมสืบสวนประวัติศาสตร์ประตูท่าแพ จังหวัดเชียงใหม่ — A historical mystery detective game about Tha Phae Gate, Chiang Mai.",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  let lang: "th" | "en" = "th";
  let user = null;
  try {
    await ensureSeeded();
    lang = await getLang();
    const current = await getCurrentUser();
    user = current ? toPublicProfile(current) : null;
  } catch (err) {
    console.error("[layout] bootstrap failed", err);
  }

  return (
    <html lang={lang}>
      <body className="min-h-screen antialiased">
        <AppShell lang={lang} user={user}>
          {children}
        </AppShell>
      </body>
    </html>
  );
}
