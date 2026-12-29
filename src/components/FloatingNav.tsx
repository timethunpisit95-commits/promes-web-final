import { href, nav, type Lang } from "@/lib/i18n";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { DesktopNav, HomeLink, MobileNav } from "./NavLinks";

/** เมนูลอยอยู่กลางล่างของจอทุกหน้า: เปลวไฟ = หน้าแรก, รายการเมนู, สลับภาษา */
export function FloatingNav({ lang }: { lang: Lang }) {
  const items = nav.map((n) => ({ href: href(lang, n.path), label: n[lang] }));
  const label = lang === "th" ? "เมนูหลัก" : "Main menu";
  return (
    <div className="on-dark pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-4 sm:pb-6">
      <div className="pointer-events-auto flex items-center gap-1 rounded-full bg-nav p-1.5 text-white shadow-[0_8px_30px_rgb(0_0_0/0.3)] ring-1 ring-white/20">
        <HomeLink href={href(lang, "/")} label={lang === "th" ? "หน้าแรก" : "Home"} />
        <DesktopNav items={items} label={label} />
        <MobileNav items={items} label={label} button={lang === "th" ? "เมนู" : "Menu"} />
        <LanguageSwitcher lang={lang} />
      </div>
    </div>
  );
}
