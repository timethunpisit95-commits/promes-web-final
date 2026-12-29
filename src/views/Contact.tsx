import { tr, type Lang } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { PageHeader } from "@/components/Section";
import { ContactForm } from "@/components/ContactForm";
import { Todo } from "@/components/Todo";

export const meta = (lang: Lang) =>
  pageMeta(lang, "/contact", lang === "th" ? "ติดต่อ" : "Contact",
    lang === "th" ? "ขอคำปรึกษา ขอ demo และข้อมูลติดต่อ Promes" : "Request a consultation or demo, and contact details for Promes");

export default function Contact({ lang }: { lang: Lang }) {
  const t = tr(lang);
  const h2 = "text-balance text-[1.8125rem] font-bold leading-snug text-heading sm:text-4xl sm:leading-snug";
  const info: { k: string; d: string }[] = [
    { k: t("ที่อยู่", "Address"), d: "M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" },
    { k: t("โทรศัพท์", "Phone"), d: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" },
    { k: t("อีเมล", "Email"), d: "M3 6h18v12H3zM3 7l9 6 9-6" },
    { k: "Facebook", d: "M14 8h3V4h-3a4 4 0 0 0-4 4v2H7v4h3v7h4v-7h3l1-4h-4V8z" },
    { k: "LinkedIn", d: "M4 9h4v11H4zM6 4a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM10 9h4v1.5a4 4 0 0 1 6 3.5v6h-4v-5.5a2 2 0 0 0-4 0V20h-2z" },
  ];
  return (
    <>
      <PageHeader picture="contact" title={t("ติดต่อ", "Contact")} intro={t("ขอคำปรึกษา ขอ demo หรือสอบถามข้อมูล", "Request a consultation, a demo or more information")} />
      {/* ช่องทางติดต่ออยู่แถบดำด้านซ้าย ฟอร์มอยู่ขวาบนพื้นขาว */}
      <div className="lg:grid lg:grid-cols-[var(--menu-side)_minmax(0,1fr)]">
        <section aria-labelledby="details" className="on-dark bg-heading px-(--gutter) py-12 text-white lg:py-16 lg:pr-12">
          <h2 id="details" className="text-[1.625rem] font-bold leading-snug">{t("ช่องทางติดต่อ", "Contact details")}</h2>
          <ul className="mt-5 grid gap-x-9.5 border-t border-white/50 sm:max-lg:grid-cols-2 sm:max-lg:border-0">
            {info.map(({ k, d }) => (
              <li key={k} className="flex items-start gap-4 border-b border-white/50 py-4.5">
                <svg aria-hidden viewBox="0 0 24 24" className="mt-0.5 size-7 shrink-0 text-sky" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
                <div>
                  <h3 className="text-lg font-bold">{k}</h3>
                  <p className="mt-1"><Todo>{k}</Todo></p>
                </div>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="message" className="bg-white px-(--gutter) py-13 lg:py-16 lg:pl-19">
          <h2 id="message" className={`${h2} mb-8`}>{t("ส่งข้อความถึงเรา", "Send us a message")}</h2>
          <ContactForm lang={lang} />
        </section>
      </div>
      {/* แผนที่ */}
      <section aria-labelledby="office-map" className="bg-scene-sky lg:grid lg:grid-cols-[var(--menu-side)_minmax(0,1fr)]">
        <h2 id="office-map" className={`${h2} px-(--gutter) py-10 lg:py-16 lg:pr-12`}>{t("แผนที่สำนักงาน", "Office map")}</h2>
        <div className="grid min-h-72 place-items-center bg-surface p-6 lg:min-h-[28rem]"><Todo>{t("แผนที่", "Map")}</Todo></div>
      </section>
    </>
  );
}
