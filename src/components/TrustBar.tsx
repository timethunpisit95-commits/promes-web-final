import { site } from "@/lib/site";
import { tr, type Lang } from "@/lib/i18n";
import { Todo } from "./Todo";

/** แถบดำใต้ภาพเปิด: ISO ตราตัวแทน และโลโก้ลูกค้า */
export function TrustBar({ lang }: { lang: Lang }) {
  const t = tr(lang);
  return (
    <section aria-label={t("มาตรฐานและความน่าเชื่อถือ", "Standards and credentials")} className="on-dark bg-heading text-white">
      <ul className="container-x flex flex-wrap items-center justify-between gap-x-11 gap-y-3.5 py-6 max-sm:flex-col max-sm:items-start">
        {site.iso.map((s) => <li key={s} className="font-semibold">{s}</li>)}
        <li><Todo>{t("ตราตัวแทน Dify", "Dify partner badge")}</Todo></li>
        <li><Todo>{t("โลโก้หน่วยงานลูกค้า", "Client logos")}</Todo></li>
      </ul>
    </section>
  );
}
