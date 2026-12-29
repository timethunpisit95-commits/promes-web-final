import Image from "next/image";
import Link from "next/link";
import { getAll, getProcess } from "@/lib/content";
import { href, tr, type Lang } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";
import { ChatBackdrop } from "@/components/ChatBackdrop";
import { ChatHome } from "@/components/ChatHome";
import { Hero } from "@/components/Hero";
import { TrustBar } from "@/components/TrustBar";
import { DifyLogo } from "@/components/DifyLogo";
import { Contour } from "@/components/Contour";
import { Todo } from "@/components/Todo";
import { CaseStudyCard } from "@/components/CaseStudyCard";
import { NewsTile } from "@/components/NewsCard";
import { StepTabs } from "@/components/StepTabs";
import { SectionHead } from "@/components/SectionHead";
import { SolutionCard } from "@/components/SolutionCard";
import { Arrow } from "@/components/Arrow";
import { CTASection } from "@/components/CTASection";
import tree3Logo from "../../public/images/group/tree3-logo.png";

export const meta = (lang: Lang) => {
  const m = pageMeta(lang, "/",
    lang === "th" ? "Promes — AI Solution สำหรับหน่วยงานภาครัฐไทย" : "Promes — AI Solutions for Thai Government Agencies",
    lang === "th"
      ? "AI Solution สำหรับหน่วยงานภาครัฐไทย ตั้งแต่ที่ปรึกษาจนถึงระบบใช้งานจริง บนแพลตฟอร์ม Dify"
      : "AI solutions for Thai government agencies, from consulting to production systems, built on the Dify platform");
  // ชื่อหน้าแรกมีคำว่า Promes อยู่แล้ว ไม่ให้ layout ต่อ "| Promes" ซ้ำ
  return { ...m, title: { absolute: String(m.title) } };
};

const cards = "grid gap-x-9.5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 lg:gap-y-11.5";

/** ส่วนพื้นขาวที่มีลายเส้นโค้งจางๆ อยู่ด้านหลัง */
function Band({ seed, flip, children }: { seed: number; flip?: boolean; children: React.ReactNode }) {
  return (
    <section className="relative isolate overflow-hidden bg-white py-15 sm:py-24">
      <Contour seed={seed} className={`text-sky/35 max-lg:opacity-55 ${flip ? "-scale-x-100" : ""}`} />
      <div className="container-x">{children}</div>
    </section>
  );
}

export default function Home({ lang }: { lang: Lang }) {
  const t = tr(lang);
  const solutions = getAll("solutions", lang);
  const cases = getAll("case-studies", lang).slice(0, 3);
  const news = getAll("news", lang).slice(0, 3);

  return (
    <div>
      <ChatHome><ChatBackdrop /></ChatHome>

      <Hero
        eyebrow={t("ตัวแทน Dify แต่เพียงผู้เดียวในประเทศไทย", "Exclusive Dify representative in Thailand")}
        title={lang === "th" ? <>AI Solution<br /> สำหรับหน่วยงานภาครัฐไทย</> : <>AI Solutions<br /> for Thai Government Agencies</>}
        subtitle={t("ตั้งแต่ที่ปรึกษาจนถึงระบบใช้งานจริง บนแพลตฟอร์ม Dify", "From consulting to production systems, built on the Dify platform")}
        primary={{ label: t("ปรึกษาโครงการ", "Discuss your project"), href: href(lang, "/contact") }}
        secondary={{ label: t("ดู Solutions", "View solutions"), href: href(lang, "/solutions") }}
      />

      <TrustBar lang={lang} />

      {/* Solutions */}
      <Band seed={0.4}>
        <SectionHead title={t("Solutions ภาครัฐ", "Government solutions")} more={{ label: t("ดู Solutions ทั้งหมด", "All solutions"), href: href(lang, "/solutions") }} />
        <ul className={cards}>
          {solutions.map((x) => (
            <li key={x.slug}><SolutionCard lang={lang} item={x} as="h3" /></li>
          ))}
        </ul>
      </Band>

      {/* Dify */}
      <section aria-labelledby="home-dify" className="on-dark bg-heading py-20 text-center text-white sm:py-26">
        <div className="container-x">
          <h2 id="home-dify"><DifyLogo /></h2>
          <p className="mx-auto mb-8 mt-7 max-w-4xl text-balance text-[1.3125rem] font-semibold leading-[1.55] sm:text-3xl sm:leading-[1.55]">
            {t("แพลตฟอร์ม open-source สำหรับสร้าง AI application โดย Promes เป็นตัวแทน Dify แต่เพียงผู้เดียวในประเทศไทย",
               "An open-source platform for building AI applications. Promes is the exclusive Dify representative in Thailand.")}
          </p>
          <Link href={href(lang, "/dify")} className="btn bg-white text-heading hover:bg-sky">{t("รู้จัก Dify Thailand", "About Dify Thailand")}</Link>
        </div>
      </section>

      {/* Products: ข้อความซ้าย ภาพเอกสารเข้าเครื่อง AI ขวา */}
      <section aria-labelledby="home-products" className="grid lg:min-h-160 lg:grid-cols-[5fr_4fr]">
        <div className="flex flex-col items-start justify-center bg-scene-sky px-(--gutter) py-14 text-heading lg:py-20 lg:pr-16">
          <h2 id="home-products" className="text-xl font-bold sm:text-[1.375rem]">{t("Products จากบริษัทในเครือ Tree(3)", "Products from our group company Tree(3)")}</h2>
          <h3 className="mt-1 text-[2.875rem] font-bold leading-tight sm:text-[4rem]">Tressence</h3>
          <p className="mt-1 text-lg sm:text-xl">Intelligent Document Extraction (OCR + LLM)</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={href(lang, "/products")} className="btn-primary">{t("ดู Products", "View products")}</Link>
            <a href={site.tree3Url} rel="noopener" className="btn border-heading hover:bg-heading hover:text-white">tree3.asia ↗</a>
          </div>
          <Image src={tree3Logo} alt="Tree(3) Intelligence" className="mt-11 h-14.5 w-auto bg-white px-3.5 py-2.5" sizes="200px" />
          <p className="mt-4"><Todo>{t("Product อื่นของ Tree(3)", "Other Tree(3) products")}</Todo></p>
        </div>
        <div className="relative min-h-85 bg-heading"><Image src="/images/art/tressence-square.webp" alt="" fill sizes="(min-width: 64rem) 45vw, 100vw" className="object-cover" /></div>
      </section>

      {/* ผลงานเด่น + ตัวเลขสรุป */}
      <Band seed={2.1} flip>
        <SectionHead title={t("ผลงานเด่น", "Featured work")} more={{ label: t("ดูผลงานทั้งหมด", "All case studies"), href: href(lang, "/case-studies") }} />
        <ul className={cards}>
          {cases.map((c) => <li key={c.slug}><CaseStudyCard lang={lang} item={c} /></li>)}
        </ul>
        <dl aria-label={t("ตัวเลขสรุป", "Key figures")} className="mt-10 grid gap-x-9.5 gap-y-3.5 sm:grid-cols-3 lg:mt-16">
          {[t("โครงการ", "Projects"), t("หน่วยงาน", "Agencies"), t("ปีประสบการณ์", "Years of experience")].map((label) => (
            <div key={label} className="flex flex-wrap items-center justify-between gap-2 border-t border-heading pt-3.5 text-heading">
              <dt className="font-bold">{label}</dt>
              <dd><Todo>{t("จำนวน", "Number")}</Todo></dd>
            </div>
          ))}
        </dl>
      </Band>

      <StepTabs id="process" title={t("ขั้นตอนการทำงาน", "How we work")} resultLabel={t("สิ่งที่ได้", "What you get")} steps={getProcess(lang)} />

      {/* ข่าวล่าสุด */}
      <Band seed={0.4}>
        <SectionHead title={t("ข่าวและกิจกรรมล่าสุด", "Latest news and activities")} more={{ label: t("ดูข่าวสารทั้งหมด", "All news"), href: href(lang, "/news") }} />
        <ul className={cards}>
          {news.map((n) => <li key={n.slug}><NewsTile lang={lang} item={n} /></li>)}
        </ul>
      </Band>

      <CTASection lang={lang} />
    </div>
  );
}
