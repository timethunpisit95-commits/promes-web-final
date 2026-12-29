import type { Lang } from "@/lib/i18n";
import { getChat } from "@/lib/content";
import { TopBar } from "./TopBar";
import { FloatingNav } from "./FloatingNav";
import { ChatGuide } from "./ChatGuide";
import { ChatProvider } from "./ChatTalk";
import { Footer } from "./Footer";
import { CookieBanner } from "./CookieBanner";
import { Analytics } from "./Analytics";
import { OrganizationJsonLd } from "./JsonLd";

export function Shell({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return (
    <ChatProvider lang={lang} chat={getChat(lang)}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:bg-card focus:p-3 focus:text-heading">
        {lang === "th" ? "ข้ามไปเนื้อหาหลัก" : "Skip to content"}
      </a>
      <TopBar lang={lang} />
      <FloatingNav lang={lang} />
      <main id="main">{children}</main>
      <Footer lang={lang} />
      <ChatGuide />
      <CookieBanner lang={lang} />
      <Analytics />
      <OrganizationJsonLd />
    </ChatProvider>
  );
}
