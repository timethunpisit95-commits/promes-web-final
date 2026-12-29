import Image from "next/image";
import Link from "next/link";
import { href, tr, type Lang } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { PageHeader } from "@/components/Section";
import { CTASection } from "@/components/CTASection";
import { Arrow } from "@/components/Arrow";
import { Contour } from "@/components/Contour";
import { Todo } from "@/components/Todo";

export const meta = (lang: Lang) =>
  pageMeta(lang, "/services", "Services",
    lang === "th" ? "ที่ปรึกษา พัฒนาระบบ อบรม และ MA" : "Consulting, system development, training and MA");

export default function Services({ lang }: { lang: Lang }) {
  const t = tr(lang);
  const items = [
    {
      id: "consulting", title: t("AI และ Data Consulting", "AI and Data Consulting"),
      points: lang === "th" ? ["ศึกษาความต้องการ", "จัดทำแผน", "ช่วยร่างขอบเขตงาน"] : ["Requirements study", "Planning", "Help drafting the scope of work"],
      link: { path: "/government", label: t("ข้อมูลสำหรับร่าง TOR", "Information for TOR drafting") },
    },
    {
      id: "development", title: t("พัฒนาและส่ง\u2060มอบระบบ AI", "AI system development and delivery"),
      link: { path: "/solutions", label: t("ดู Solutions ภาครัฐ", "View government solutions") },
    },
    {
      id: "training", title: t("อบรมและ workshop", "Training and workshops"),
      points: ["AI/GPT workshop", "Dify"],
      link: { path: "/contact?topic=training", label: t("สอบถามเรื่องอบรม", "Ask about training") },
    },
    {
      id: "ma", title: t("บำรุงรักษาและสนับสนุน (MA)", "Maintenance and support (MA)"),
    },
  ];

  return (
    <>
      <PageHeader picture="services" title="Services" intro={t("ที่ปรึกษา พัฒนาระบบ อบรม และ MA", "Consulting, system development, training and MA")} />
      {/* แต่ละบริการ: ภาพครึ่งจอ ข้อมูลครึ่งจอ สลับซ้ายขวา (มือถือ: ภาพอยู่บน) */}
      {items.map((x, i) => (
        <section key={x.id} id={x.id} className="grid lg:min-h-[min(38rem,78svh)] lg:grid-cols-2">
          <div className={`relative min-h-72 bg-heading sm:min-h-100 ${i % 2 ? "lg:order-2" : ""}`}>
            <Image src={`/images/art/service-${x.id}.webp`} alt="" fill sizes="(min-width: 64rem) 50vw, 100vw" className="object-cover" priority={i === 0} />
          </div>
          <div className={`relative isolate flex flex-col items-start justify-center overflow-hidden px-(--gutter) py-13 sm:py-16 ${i % 2 ? "bg-scene-sky lg:pr-14" : "bg-white lg:pl-14"}`}>
            {i % 2 === 0 && <Contour className="text-sky/35 max-lg:opacity-55" seed={i} />}
            <h2 className="text-balance text-[1.8125rem] font-bold leading-snug text-heading sm:text-[2.5rem] sm:leading-[1.3]">{x.title}</h2>
            {x.points ? (
              <ul className="mt-5 w-full max-w-xl border-t border-heading">
                {x.points.map((p) => <li key={p} className="border-b border-heading/45 py-3.5 text-xl text-heading sm:text-[1.375rem]">{p}</li>)}
              </ul>
            ) : (
              <p className="mt-5"><Todo>{t("รายละเอียดบริการ", "Service details")}</Todo></p>
            )}
            {x.link && (
              <Link href={href(lang, x.link.path)} className="group mt-6 inline-flex min-h-11 items-center gap-2.5 text-lg font-bold text-heading underline-offset-4 hover:underline">
                {x.link.label} <Arrow />
              </Link>
            )}
          </div>
        </section>
      ))}
      <CTASection lang={lang} />
    </>
  );
}
