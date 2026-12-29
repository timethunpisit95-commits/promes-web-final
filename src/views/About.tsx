import Link from "next/link";
import { href, tr, type Lang } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";
import { PageHeader } from "@/components/Section";
import { GroupWeb } from "@/components/GroupWeb";
import { DifyLogo } from "@/components/DifyLogo";
import { Contour } from "@/components/Contour";
import { Todo } from "@/components/Todo";

export const meta = (lang: Lang) =>
  pageMeta(lang, "/about", lang === "th" ? "เกี่ยวกับเรา" : "About us",
    lang === "th" ? "ประวัติ ผู้บริหาร มาตรฐาน และโครงสร้างกลุ่มบริษัท Promes" : "History, leadership, standards and group structure of Promes");

export default function About({ lang }: { lang: Lang }) {
  const t = tr(lang);
  const h2 = "text-balance text-[1.8125rem] font-bold leading-snug sm:text-4xl sm:leading-snug";
  return (
    <>
      <PageHeader picture="about" title={t("เกี่ยวกับเรา", "About us")} />

      {/* ประวัติและพันธกิจ */}
      <section aria-labelledby="history" className="relative isolate overflow-hidden bg-white py-15 sm:py-20">
        <Contour className="text-sky/35 max-lg:opacity-55" />
        <div className="container-x grid gap-x-14 gap-y-7 lg:grid-cols-[2fr_3fr]">
          <h2 id="history" className={`${h2} text-heading`}>{t("ประวัติและพันธกิจ", "History and mission")}</h2>
          <div className="grid gap-x-9 gap-y-8 sm:grid-cols-2">
            <div className="border-t border-heading pt-4">
              <h3 className="text-2xl font-bold leading-snug text-heading">{t("ประวัติ", "History")}</h3>
              <p className="mt-3"><Todo>{t("ประวัติบริษัท", "Company history")}</Todo></p>
            </div>
            <div className="border-t border-heading pt-4">
              <h3 className="text-2xl font-bold leading-snug text-heading">{t("พันธกิจ", "Mission")}</h3>
              <p className="mt-3"><Todo>{t("พันธกิจ", "Mission")}</Todo></p>
            </div>
          </div>
        </div>
      </section>

      {/* ผู้บริหาร 3 ท่าน: พื้นที่รูปสีขาว ข้อมูลสีเดียวกันและขนาดเท่ากันทุกใบ ให้ทุกท่านเท่าเทียมกัน */}
      <section aria-labelledby="leadership" className="bg-scene-sky py-15 sm:py-24">
        <div className="container-x">
          <h2 id="leadership" className={`${h2} text-heading`}>{t("ผู้บริหาร", "Leadership")}</h2>
          <ul className="mt-8 grid gap-7 md:grid-cols-3 lg:gap-9">
            {[1, 2, 3].map((n) => (
              <li key={n} className="on-dark flex flex-col bg-heading text-white">
                <div className="grid aspect-[4/5] place-items-center bg-white p-4 text-center text-ink max-md:aspect-[4/3]">
                  <Todo>{t("ภาพผู้บริหาร", "Photo")}</Todo>
                </div>
                <div className="px-6 py-7">
                  <h3 className="text-2xl font-bold leading-snug"><Todo>{t("ชื่อ-นามสกุล", "Name")}</Todo></h3>
                  <p className="mt-3 text-lg"><Todo>{t("ตำแหน่ง", "Position")}</Todo></p>
                  <p className="mt-5"><Todo>{t("ประวัติย่อ", "Short bio")}</Todo></p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* มาตรฐาน ISO: แถบเล็ก */}
      <section aria-labelledby="iso" className="bg-white text-heading">
        <div className="container-x flex flex-wrap items-center gap-x-14 gap-y-4 py-9">
          <h2 id="iso" className="text-2xl font-bold">{t("มาตรฐาน ISO", "ISO standards")}</h2>
          <ul className="flex flex-wrap gap-x-11 gap-y-3">
            {site.iso.map((s) => (
              <li key={s} className="flex items-center gap-3 text-xl font-bold">
                <svg aria-hidden viewBox="0 0 24 24" className="size-9 shrink-0 text-brand" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3zM9 12l2 2 4-4" /></svg>
                {s}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <GroupWeb lang={lang} />

      {/* พันธมิตรเทคโนโลยี: โลโก้ซ้ายบนพื้นขาว ข้อมูลขวา */}
      <section id="partners" className="bg-scene-sky py-15 text-heading sm:py-24">
        <div className="container-x">
          <h2 className={h2}>{t("พันธมิตรเทคโนโลยี", "Technology partners")}</h2>
          <div className="mt-8 grid bg-white lg:grid-cols-[2fr_3fr]">
            <div className="grid min-h-48 place-items-center border-line-strong p-6 max-lg:border-b lg:border-r"><DifyLogo large /></div>
            <div className="p-6 sm:p-10">
              <h3 className="text-[2rem] font-bold leading-snug">Dify</h3>
              <p className="mt-2 text-lg">{t("แพลตฟอร์ม open-source สำหรับสร้าง AI application", "An open-source platform for building AI applications")}</p>
              <p className="mt-1 text-lg">{t("Promes เป็นตัวแทน Dify แต่เพียงผู้เดียวในประเทศไทย", "Promes is the exclusive Dify representative in Thailand")}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href={href(lang, "/dify")} className="btn-primary">{t("รู้จัก Dify Thailand", "About Dify Thailand")}</Link>
                <a href="https://dify.ai" rel="noopener" className="btn-ghost">dify.ai ↗</a>
              </div>
            </div>
          </div>
          <p className="mt-7"><Todo>{t("พันธมิตรเทคโนโลยีอื่น", "Other technology partners")}</Todo></p>
        </div>
      </section>

      {/* ที่ตั้งสำนักงาน: ข้อมูลซ้าย แผนที่ขวาชิดขอบจอ */}
      <section aria-labelledby="office" className="grid bg-white lg:grid-cols-[2fr_3fr]">
        <div className="flex flex-col justify-center px-(--gutter) py-14 lg:py-20 lg:pr-12">
          <h2 id="office" className={`${h2} text-heading`}>{t("ที่ตั้งสำนักงาน", "Office location")}</h2>
          <address className="mt-6 border-t border-heading pt-4 not-italic">
            <h3 className="text-xl font-bold text-heading">{t("ที่อยู่", "Address")}</h3>
            <p className="mt-2"><Todo>{t("ที่อยู่", "Address")}</Todo></p>
          </address>
        </div>
        <div className="grid min-h-72 place-items-center bg-surface p-6 lg:min-h-[26rem]">
          <Todo>{t("แผนที่", "Map")}</Todo>
        </div>
      </section>
    </>
  );
}
