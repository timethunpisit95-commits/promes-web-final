import Link from "next/link";
import { href, tr, type Lang } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";
import { PictureBand } from "@/components/PictureBand";
import { NavLayout, SectionNav } from "@/components/SectionNav";
import { Todo } from "@/components/Todo";

export const meta = (lang: Lang) =>
  pageMeta(lang, "/government", lang === "th" ? "สำหรับหน่วยงานรัฐ" : "For government agencies",
    lang === "th" ? "ข้อมูลประกอบการจัดซื้อจัดจ้างและการร่าง TOR" : "Information for procurement and TOR drafting");

/** ปุ่มดาวน์โหลดที่ยังไม่มีไฟล์: แสดงเป็นกรอบเส้นประพร้อม TODO แทนลิงก์เสีย */
function PendingFile({ children }: { children: React.ReactNode }) {
  return (
    <p className="inline-flex min-h-11 items-center gap-3 border border-dashed bg-white border-line-strong px-4 py-2 text-sm">
      <svg aria-hidden viewBox="0 0 24 24" className="size-5 shrink-0 text-muted" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
      </svg>
      <Todo>{children}</Todo>
    </p>
  );
}

export default function Government({ lang }: { lang: Lang }) {
  const t = tr(lang);
  const sections = [
    { id: "company", title: t("ข้อมูลนิติบุคคลและคุณสมบัติผู้เสนอราคา", "Company registration and bidder qualifications") },
    { id: "standards", title: t("มาตรฐานและใบรับรอง", "Standards and certifications") },
    { id: "security", title: t("แนวทางความปลอดภัย, PDPA, ที่ตั้งข้อมูล", "Security, PDPA and data location") },
    { id: "deployment", title: t("รูปแบบการติดตั้ง", "Deployment options") },
    { id: "tor", title: t("ขอข้อมูลประกอบการร่าง TOR และราคากลาง", "Request information for TOR and reference pricing") },
    { id: "profile", title: "Company profile" },
  ];
  const body: Record<string, React.ReactNode> = {
    company: (
      <dl className="border-t border-heading">
        {[
          t("ชื่อนิติบุคคล", "Registered name"),
          t("เลขทะเบียนนิติบุคคล", "Company registration number"),
          t("ที่อยู่ตามทะเบียน", "Registered address"),
          t("คุณสมบัติผู้เสนอราคา", "Bidder qualifications"),
        ].map((k) => (
          <div key={k} className="grid gap-x-8 gap-y-1.5 border-b border-line-strong py-5 sm:grid-cols-2">
            <dt className="text-xl font-bold text-heading">{k}</dt>
            <dd className="text-lg"><Todo>{k}</Todo></dd>
          </div>
        ))}
      </dl>
    ),
    standards: (
      <ul className="grid gap-6 sm:grid-cols-2">
        {site.iso.map((s) => (
          <li key={s} className="flex flex-col items-start gap-7 bg-scene-sky p-6 sm:p-8">
            <svg aria-hidden viewBox="0 0 24 24" className="size-16 shrink-0 text-heading" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3zM9 12l2 2 4-4" /></svg>
            <h3 className="text-2xl font-bold leading-snug text-heading sm:text-[1.75rem]">{s}</h3>
            <PendingFile>{t("ไฟล์ใบรับรองฉบับปัจจุบัน", "Current certificate file")}</PendingFile>
          </li>
        ))}
      </ul>
    ),
    security: (
      <ul className="grid gap-x-10 gap-y-7 sm:grid-cols-3">
        {[t("แนวทางความปลอดภัย", "Security practices"), "PDPA", t("ที่ตั้งข้อมูล", "Data location")].map((k) => (
          <li key={k} className="border-t border-heading pt-4">
            <h3 className="text-xl font-bold leading-snug text-heading">{k}</h3>
            <p className="mt-3"><Todo>{k}</Todo></p>
          </li>
        ))}
      </ul>
    ),
    deployment: (
      <ul className="grid gap-6 sm:grid-cols-3">
        {[
          { k: "On-premise", d: "M4 4h16v7H4zM4 13h16v7H4zM8 7.5h.01M8 16.5h.01M12 7.5h4M12 16.5h4" },
          { k: t("Cloud ภาครัฐ", "Government cloud"), d: "M7 18a4 4 0 0 1-.5-8 6 6 0 0 1 11.5 1.5A3.5 3.5 0 0 1 17.5 18H7z" },
          { k: "Hybrid", d: "M3 13h8v7H3zM6 16.5h.01M14 11a3 3 0 0 1-.3-6 4.5 4.5 0 0 1 8.3 1.5A2.5 2.5 0 0 1 21 11h-7zM7 13V9h7M17 11v5h-6" },
        ].map(({ k, d }) => (
          <li key={k} className="on-dark flex items-center gap-5 bg-heading p-5 text-white sm:flex-col sm:items-start sm:gap-12 sm:p-6">
            <svg aria-hidden viewBox="0 0 24 24" className="size-14 shrink-0 text-sky sm:size-20" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
            <h3 className="text-[1.375rem] font-bold leading-snug sm:text-2xl">{k}</h3>
          </li>
        ))}
      </ul>
    ),
    tor: (
      <div className="on-dark relative isolate flex flex-col items-start gap-7 overflow-hidden glow-band p-7 text-white sm:p-12">
        <p className="text-balance text-2xl font-bold leading-snug sm:text-[2rem] sm:leading-snug">{t("ข้อมูลประกอบการร่าง TOR และราคากลาง", "Information for TOR drafting and reference pricing")}</p>
        <Link href={href(lang, "/contact?topic=solution")} className="btn bg-white text-heading hover:bg-sky">{t("ขอข้อมูล", "Request information")}</Link>
      </div>
    ),
    profile: <PendingFile>{t("Company profile ไฟล์ PDF", "Company profile PDF")}</PendingFile>,
  };
  const navLabel = t("หัวข้อในหน้านี้", "On this page");

  return (
    <>
      <PictureBand src="/images/art/government" soft>
        <h1 className="text-balance text-4xl font-bold leading-tight sm:text-5xl sm:leading-tight xl:text-6xl xl:leading-tight">{t("สำหรับหน่วยงานรัฐ", "For government agencies")}</h1>
        <p className="mt-4 max-w-2xl text-balance text-lg sm:text-[1.375rem]">{t("ข้อมูลประกอบการจัดซื้อจัดจ้างและการร่าง TOR", "Information for procurement and TOR drafting")}</p>
      </PictureBand>
      <NavLayout label={navLabel} items={sections}>
        <div className="pt-12 lg:hidden"><SectionNav label={navLabel} items={sections} onMobile /></div>
        {sections.map((s) => (
          <section key={s.id} id={s.id} className="border-t border-heading py-12 first-of-type:border-0 sm:py-16">
            <h2 className="mb-7 text-balance text-[1.75rem] font-bold leading-snug text-heading sm:text-4xl sm:leading-snug">{s.title}</h2>
            {body[s.id]}
          </section>
        ))}
      </NavLayout>
    </>
  );
}
