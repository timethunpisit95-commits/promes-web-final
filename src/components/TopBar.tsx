import type { Lang } from "@/lib/i18n";
import { Logo } from "./Logo";

/** โลโก้บริษัทมุมซ้ายบนของทุกหน้า: ป้ายติดมุมจอ ตัดขอบเฉียง มีแถบฟ้าตามแนวขอบ กดแล้วไปหน้าแรก (รูปทรงอยู่ใน globals.css: logo-tab) */
export function TopBar({ lang }: { lang: Lang }) {
  return (
    <header className="logo-tab absolute left-0 top-0 z-30">
      <Logo lang={lang} className="text-heading" priority />
    </header>
  );
}
