import Image from "next/image";
import { tr, type Lang } from "@/lib/i18n";
import { site } from "@/lib/site";
import promesIcon from "../../public/images/brand/promes-icon.png";
import tree3Logo from "../../public/images/group/tree3-logo.png";

/**
 * ฉากโครงสร้างกลุ่มบริษัท: ครึ่งบนสีเข้มเป็น Promes ครึ่งล่างสีขาวเป็น Tree(3)
 * มีเส้นเดียวลากข้ามรอยต่อ ป้าย "บริษัทในเครือ" อยู่ตรงรอยต่อพอดี
 * จุดแสงหนึ่งจุดวิ่งช้าๆ จากบนลงล่าง (ปิดเมื่อผู้ใช้ตั้งค่าลดการเคลื่อนไหว)
 */
export function GroupWeb({ lang }: { lang: Lang }) {
  const t = tr(lang);
  return (
    <section aria-labelledby="group-structure" className="text-center">
      <div className="on-dark relative isolate flex flex-col items-center glow-band px-(--gutter) pb-32 pt-15 text-white sm:pt-24">
        <h2 id="group-structure" className="text-[1.8125rem] font-bold leading-snug sm:text-4xl sm:leading-snug">{t("โครงสร้างกลุ่มบริษัท", "Group structure")}</h2>
        <h3 className="mt-10 flex items-center justify-center gap-3.5 text-[2.75rem] font-bold leading-none sm:mt-12 sm:text-6xl">
          <Image src={promesIcon} alt="" className="h-14 w-auto sm:h-18" sizes="60px" />
          Promes
        </h3>
        <p className="mt-5 max-w-3xl text-balance text-lg sm:text-xl">{t("Solution, ที่ปรึกษา, พัฒนาและส่งมอบระบบให้หน่วยงานรัฐ, ตัวแทน Dify ในไทย",
          "Solutions, consulting, system development and delivery for government agencies; Dify representative in Thailand")}</p>

        {/* เส้นเชื่อม: ครึ่งบนฟ้าอ่อน ครึ่งล่างดำ */}
        <div className="absolute inset-x-0 bottom-0 z-10 h-40 translate-y-1/2">
          <span aria-hidden className="absolute left-1/2 top-0 h-1/2 w-0.5 -translate-x-1/2 bg-sky" />
          <span aria-hidden className="absolute bottom-0 left-1/2 h-1/2 w-0.5 -translate-x-1/2 bg-heading" />
          <span aria-hidden className="absolute -top-1.5 left-1/2 size-3.5 -translate-x-1/2 bg-sky" />
          <span aria-hidden className="absolute -bottom-1.5 left-1/2 size-3.5 -translate-x-1/2 bg-heading" />
          <span aria-hidden className="group-flow absolute left-1/2 top-0 size-3 -translate-x-1/2 rounded-full bg-scene-sky shadow-[0_0_0_5px_rgb(124_207_245/0.45)] motion-reduce:hidden" />
          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap bg-sky px-6 py-2.5 text-lg font-bold text-heading">
            {t("บริษัทในเครือ", "Group company")}
          </span>
        </div>
      </div>

      <div className="flex flex-col items-center bg-white px-(--gutter) pb-15 pt-30 sm:pb-20">
        <h3><Image src={tree3Logo} alt="Tree(3) Intelligence" className="h-16 w-auto sm:h-20" sizes="230px" /></h3>
        <p className="mt-5 text-lg text-ink sm:text-xl">{t("Product ด้าน AI เช่น Tressence", "AI products such as Tressence")}</p>
        <a href={site.tree3Url} rel="noopener" className="mt-2 inline-flex min-h-11 items-center text-lg font-semibold text-accent hover:underline">tree3.asia ↗</a>
      </div>
    </section>
  );
}
