import Link from "next/link";
import { notFound } from "next/navigation";
import { getAll, getOne, splitSections } from "@/lib/content";
import { href, tr, type Lang } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { PictureBand } from "@/components/PictureBand";
import { NavLayout } from "@/components/SectionNav";
import { Mdx } from "@/components/Mdx";
import { CaseStudyCard } from "@/components/CaseStudyCard";
import { CTASection } from "@/components/CTASection";
import { Todo } from "@/components/Todo";
import { Arrow } from "@/components/Arrow";

export const params = (lang: Lang) => getAll("solutions", lang).map((s) => ({ slug: s.slug }));

export function meta(lang: Lang, slug: string) {
  const s = getOne("solutions", lang, slug);
  return s ? pageMeta(lang, `/solutions/${slug}`, s.title, s.summary) : {};
}

export default function SolutionDetail({ lang, slug }: { lang: Lang; slug: string }) {
  const t = tr(lang);
  const s = getOne("solutions", lang, slug);
  if (!s) notFound();
  const related = getAll("case-studies", lang).filter((c) => c.solution === slug);
  const { lead, sections } = splitSections(s.body);
  const relatedTitle = t("ผลงานที่เกี่ยวข้อง", "Related work");
  const items = [...sections.map((x) => x.title), relatedTitle].map((title, i) => ({ id: `section-${i + 1}`, title }));
  const section = "border-t border-heading py-12 first:border-0 sm:py-16";
  const heading = "mb-6 text-balance text-[1.75rem] font-bold leading-snug text-heading sm:text-4xl sm:leading-snug";
  return (
    <>
      {/* หัวหน้าเพจ: ภาพของ solution นี้ ตัวหนังสือทับ */}
      <PictureBand src={`/images/solutions/${s.slug}`}>
        <Link href={href(lang, "/solutions")} className="group mb-4 inline-flex min-h-11 items-center gap-2.5 font-bold text-sky underline-offset-4 hover:underline">
          <span aria-hidden className="rotate-180"><Arrow /></span>{t("Solutions ภาครัฐ", "Government solutions")}
        </Link>
        <h1 className="text-balance text-4xl font-bold leading-tight sm:text-5xl sm:leading-tight xl:text-6xl xl:leading-tight">{s.title}</h1>
        <p className="mt-4 max-w-2xl text-balance text-lg sm:text-[1.375rem]">{s.summary}</p>
      </PictureBand>

      <NavLayout label={t("หัวข้อในหน้านี้", "On this page")} items={items}>
        {lead && <div className="py-12"><Mdx source={lead} large /></div>}
        {sections.map((x, i) => (
          <section key={x.title} id={items[i].id} className={section}>
            <h2 className={heading}>{x.title}</h2>
            <Mdx source={x.body} large />
          </section>
        ))}
        <section id={items[sections.length].id} className={section}>
          <h2 className={heading}>{relatedTitle}</h2>
          {related.length ? (
            <ul className="grid gap-7 sm:grid-cols-2">
              {related.map((c) => <li key={c.slug}><CaseStudyCard lang={lang} item={c} /></li>)}
            </ul>
          ) : (
            <p className="text-lg sm:text-xl"><Todo>{t("ผลงานที่เกี่ยวข้องกับ solution นี้", "Case studies for this solution")}</Todo></p>
          )}
        </section>
      </NavLayout>
      <CTASection lang={lang} title={t("ขอคำปรึกษาเรื่องนี้", "Discuss this solution with us")} />
    </>
  );
}
