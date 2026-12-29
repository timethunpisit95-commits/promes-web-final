import { getAll } from "@/lib/content";
import { tr, type Lang } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { PageHeader } from "@/components/Section";
import { Contour } from "@/components/Contour";
import { SolutionCard } from "@/components/SolutionCard";
import { CTASection } from "@/components/CTASection";

export const meta = (lang: Lang) =>
  pageMeta(lang, "/solutions", lang === "th" ? "Solutions ภาครัฐ" : "Government solutions",
    lang === "th" ? "รวม AI Solution ตามโจทย์ของหน่วยงานภาครัฐ" : "AI solutions organized by government agency needs");

export default function Solutions({ lang }: { lang: Lang }) {
  const t = tr(lang);
  return (
    <>
      <PageHeader picture="solutions" title={t("Solutions ภาครัฐ", "Government solutions")}
        intro={t("รวม solution ตามโจทย์หน่วยงาน", "Solutions organized by agency needs")} />
      <section className="relative isolate overflow-hidden bg-white py-15 sm:py-24">
        <Contour className="text-sky/35 max-lg:opacity-55" />
        <ul className="container-x grid gap-7 md:grid-cols-2 lg:gap-9">
          {getAll("solutions", lang).map((s) => (
            <li key={s.slug}><SolutionCard lang={lang} item={s} as="h2" large /></li>
          ))}
        </ul>
      </section>
      <CTASection lang={lang} />
    </>
  );
}
