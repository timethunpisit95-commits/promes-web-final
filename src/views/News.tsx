import { getAll } from "@/lib/content";
import { tr, type Lang } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { PageHeader } from "@/components/Section";
import { NewsTile, newsCategories } from "@/components/NewsCard";
import { FilterGrid } from "@/components/FilterGrid";

export const meta = (lang: Lang) =>
  pageMeta(lang, "/news", lang === "th" ? "ข่าวสารและบทความ" : "News and articles",
    lang === "th" ? "กิจกรรม บทความ และข่าวประชาสัมพันธ์จาก Promes" : "Activities, articles and press releases from Promes");

export default function News({ lang }: { lang: Lang }) {
  const t = tr(lang);
  const news = getAll("news", lang);
  return (
    <>
      <PageHeader picture="news" title={t("ข่าวสารและบทความ", "News and articles")} />
      <FilterGrid
          listClassName="container-x grid gap-x-9.5 gap-y-9 pb-16 pt-9 sm:grid-cols-2 sm:pb-24 sm:pt-12 lg:grid-cols-6 lg:gap-y-14 lg:[&>li]:col-span-2 lg:[&>li:has([data-lead])]:col-span-3"
          control="buttons"
          countUnit={t("รายการ", "items")}
          allLabel={t("ทั้งหมด", "All")}
          emptyLabel={t("ยังไม่มีรายการในหมวดนี้", "Nothing in this category yet")}
          filters={[{ key: "category", label: t("หมวด", "Category"),
            options: Object.entries(newsCategories).map(([value, l]) => ({ value, label: l[lang] })) }]}
          items={news.map((n, i) => ({ id: n.slug, values: { category: n.category ?? "" }, card: <NewsTile lang={lang} item={n} as="h2" lead={i < 2} /> }))}
      />
    </>
  );
}
