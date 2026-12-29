import Link from "next/link";
import { href, nav, tr, type Lang } from "@/lib/i18n";
import { site } from "@/lib/site";
import { Logo } from "./Logo";
import { Todo } from "./Todo";
import { CookieSettingsButton } from "./CookieBanner";

export function Footer({ lang }: { lang: Lang }) {
  const t = tr(lang);
  const more = [
    { path: "/government", label: t("สำหรับหน่วยงานรัฐ", "For government agencies") },
    { path: "/careers", label: t("ร่วมงานกับเรา", "Careers") },
    { path: "/privacy-policy", label: t("นโยบายความเป็นส่วนตัว", "Privacy policy") },
    { path: "/cookie-policy", label: t("นโยบายคุกกี้", "Cookie policy") },
  ];
  const link = "inline-flex min-h-8 items-center hover:text-sky hover:underline";
  return (
    <footer className="on-dark bg-heading text-white">
      <div className="container-x pb-(--dock) pt-16">
        <Logo lang={lang} large />
        <p className="mt-6 max-w-xl text-balance text-lg">
          {t("AI Solution สำหรับหน่วยงานภาครัฐไทย และตัวแทน Dify แต่เพียงผู้เดียวในประเทศไทย",
             "AI solutions for Thai government agencies and the exclusive Dify representative in Thailand")}
        </p>
        <div className="mt-14 grid gap-9 sm:grid-cols-2 lg:grid-cols-4">
          <nav aria-label={t("เมนูท้ายเว็บ", "Footer menu")} className="lg:col-span-2">
            <ul className="lg:columns-2 lg:gap-9">
              {nav.map((n) => <li key={n.path}><Link href={href(lang, n.path)} className={link}>{n[lang]}</Link></li>)}
            </ul>
          </nav>
          <ul>
            {more.map((m) => <li key={m.path}><Link href={href(lang, m.path)} className={link}>{m.label}</Link></li>)}
            <li><CookieSettingsButton lang={lang} className={`${link} cursor-pointer text-left`} /></li>
            <li><a href={site.tree3Url} className={link} rel="noopener">Tree(3) Intelligence ↗</a></li>
          </ul>
          <address className="space-y-3 not-italic">
            <p><Todo>{t("ที่อยู่", "Address")}</Todo></p>
            <p><Todo>{t("โทรศัพท์", "Phone")}</Todo></p>
            <p><Todo>{t("อีเมล", "Email")}</Todo></p>
            <p><Todo>Facebook</Todo></p>
            <p><Todo>LinkedIn</Todo></p>
          </address>
        </div>
        <p className="mt-14 border-t border-white/40 pt-5 text-sm">© {new Date().getFullYear()} Promes</p>
      </div>
    </footer>
  );
}
