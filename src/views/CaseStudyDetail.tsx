import Link from "next/link";
import { notFound } from "next/navigation";
import { getAll, getOne, splitSections } from "@/lib/content";
import { href, tr, type Lang } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { PageHeader } from "@/components/Section";
import { Mdx } from "@/components/Mdx";
import { NavLayout } from "@/components/SectionNav";
import { MarkTodos } from "@/components/Todo";
import { Arrow } from "@/components/Arrow";
import { CTASection } from "@/components/CTASection";

export const params = (lang: Lang) => getAll("case-studies", lang).map((c) => ({ slug: c.slug }));

export function meta(lang: Lang, slug: string) {
  const c = getOne("case-studies", lang, slug);
  return c ? pageMeta(lang, `/case-studies/${slug}`, c.title, c.summary) : {};
}

export default function CaseStudyDetail({ lang, slug }: { lang: Lang; slug: string }) {
  const t = tr(lang);
  const c = getOne("case-studies", lang, slug);
  if (!c) notFound();
  const sol = c.solution ? getOne("solutions", lang, c.solution) : undefined;
  const facts: [string, React.ReactNode][] = [
    [t("หน่วยงาน", "Agency"), c.agency && <MarkTodos>{c.agency}</MarkTodos>],
    [t("ประเภทหน่วยงาน", "Agency type"), c.agencyType && <MarkTodos>{c.agencyType}</MarkTodos>],
    [t("ระยะเวลา", "Duration"), c.duration && <MarkTodos>{c.duration}</MarkTodos>],
    ["Solution", sol && <Link href={href(lang, `/solutions/${sol.slug}`)} className="underline underline-offset-4 hover:text-accent">{sol.title}</Link>],
  ].filter(([, v]) => v) as [string, React.ReactNode][];
  const { lead, sections } = splitSections(c.body);
  return (
    <>
      <PageHeader picture="case-studies"
        title={<MarkTodos>{c.title}</MarkTodos>}
        intro={<MarkTodos>{c.summary}</MarkTodos>}
        top={
          <Link href={href(lang, "/case-studies")} className="group mb-4 inline-flex min-h-11 items-center gap-2.5 font-bold text-sky underline-offset-4 hover:underline">
            <span aria-hidden className="rotate-180"><Arrow /></span>{t("ผลงานทั้งหมด", "All case studies")}
          </Link>
        }
      />
      {/* ข้อมูลโครงการ: แถบฟ้าอ่อน */}
      <dl className="container-x grid gap-x-9.5 gap-y-6 bg-scene-sky py-9 text-heading sm:grid-cols-2 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none">
        {facts.map(([k, v]) => (
          <div key={k} className="border-t border-heading pt-3">
            <dt>{k}</dt>
            <dd className="mt-1 text-xl font-bold leading-snug">{v}</dd>
          </div>
        ))}
      </dl>
      <NavLayout label={t("หัวข้อในหน้านี้", "On this page")} items={sections.map((x, i) => ({ id: `section-${i + 1}`, title: x.title }))}>
        {lead && <div className="py-12"><Mdx source={lead} large /></div>}
        {sections.map((x, i) => (
          <section key={x.title} id={`section-${i + 1}`} className="border-t border-heading py-12 first:border-0 sm:py-16">
            <h2 className="mb-6 text-balance text-[1.75rem] font-bold leading-snug text-heading sm:text-4xl sm:leading-snug">{x.title}</h2>
            <Mdx source={x.body} large />
          </section>
        ))}
      </NavLayout>
      <CTASection lang={lang} />
    </>
  );
}
