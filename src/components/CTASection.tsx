import { getImageProps } from "next/image";
import Link from "next/link";
import tall from "../../public/images/art/start-tall.webp";
import wide from "../../public/images/art/start-wide.webp";
import { href, tr, type Lang } from "@/lib/i18n";
import { Arrow } from "./Arrow";

/** ปิดท้ายหน้า (ทุกหน้าใช้แบบเดียวกัน): หัวข้อใหญ่กับสองทางเลือกที่กดได้ทั้งกล่อง พื้นหลังเป็นภาพโต๊ะปรึกษาโครงการแบบจาง (สร้างด้วย docs/art/closing.cpp) */
export function CTASection({ lang, title }: { lang: Lang; title?: string }) {
  const t = tr(lang);
  const common = { alt: "", sizes: "100vw" } as const;
  const { props: { srcSet: wideSet } } = getImageProps({ ...common, src: wide });
  const { props: { srcSet: tallSet, ...img } } = getImageProps({ ...common, src: tall, loading: "lazy" });
  const choices = [
    { label: t("ขอคำปรึกษา", "Request a consultation"), text: t("ทำความเข้าใจโจทย์และวางแผนโครงการ", "Understand the problem and plan the project"), to: "/contact?topic=solution", style: "bg-white text-heading hover:bg-sky" },
    { label: t("ขอ demo", "Request a demo"), text: t("Solution ภาครัฐ, Dify และ Product", "Government solutions, Dify and products"), to: "/contact?intent=demo", style: "bg-brand text-white hover:bg-sky hover:text-heading" },
  ];
  return (
    <section className="closing on-dark relative isolate flex flex-col items-center overflow-hidden px-(--gutter) text-center text-white">
      <picture>
        <source media="(min-aspect-ratio: 3/5)" srcSet={wideSet} sizes="(min-aspect-ratio: 8/5) 100vw, 160vh" />
        <source srcSet={tallSet} sizes="100vw" />
        <img {...img} decoding="async" className="absolute inset-0 -z-10 size-full object-cover object-bottom" />
      </picture>
      <h2 className={`closing-title font-bold leading-[1.26] ${lang === "th" && !title ? "closing-title-th" : ""}`}>
        {title ?? (lang === "th"
          ? <><span className="sm:whitespace-nowrap">พร้อมเริ่ม<br className="sm:hidden" /><span className="whitespace-nowrap text-sky">โครงการ AI</span></span><br /><span className="whitespace-nowrap">ของหน่วยงานคุณ</span></>
          : <>Ready to start your agency&rsquo;s <span className="whitespace-nowrap text-sky">AI project?</span></>)}
      </h2>
      <ul className="mt-6.5 grid w-full max-w-82 gap-3 sm:max-w-3xl sm:grid-cols-2 sm:gap-4">
        {choices.map((c) => (
          <li key={c.to} className="flex">
            <Link href={href(lang, c.to)} className={`group flex w-full items-center justify-between gap-4 px-4.5 py-3.5 text-left transition-colors sm:px-5.5 sm:py-4 ${c.style}`}>
              <span>
                <span className="block text-[1.35rem] font-bold leading-snug lg:text-[1.6rem]">{c.label}</span>
                <span className="block text-balance text-[0.95rem] leading-normal sm:text-base">{c.text}</span>
              </span>
              <Arrow />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
