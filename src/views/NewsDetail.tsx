import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDate, getAll, getOne, splitSections } from "@/lib/content";
import { href, tr, type Lang } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { Arrow } from "@/components/Arrow";
import { SectionHead } from "@/components/SectionHead";
import { Mdx } from "@/components/Mdx";
import { NewsTile, newsCategories } from "@/components/NewsCard";
import { Todo } from "@/components/Todo";

export const params = (lang: Lang) => getAll("news", lang).map((n) => ({ slug: n.slug }));

export function meta(lang: Lang, slug: string) {
  const n = getOne("news", lang, slug);
  return n ? pageMeta(lang, `/news/${slug}`, n.title, n.summary, { publishedTime: n.date }) : {};
}

export default function NewsDetail({ lang, slug }: { lang: Lang; slug: string }) {
  const t = tr(lang);
  const all = getAll("news", lang);
  const n = all.find((x) => x.slug === slug);
  if (!n) notFound();
  const cat = newsCategories[n.category as keyof typeof newsCategories];
  const more = all.filter((x) => x.slug !== slug).slice(0, 3);
  const { lead, sections } = splitSections(n.body);
  const facts: [string, React.ReactNode][] = [
    [t("หมวด", "Category"), cat?.[lang] ?? "-"],
    [t("วันที่จัดกิจกรรม", "Event date"), n.date ? <time dateTime={n.date}>{formatDate(n.date, lang, "long")}</time> : <Todo>{t("วันที่", "Date")}</Todo>],
    [t("สถานที่", "Venue"), n.place ?? <Todo>{t("สถานที่", "Venue")}</Todo>],
  ];
  if (n.host) facts.push([t("ผู้จัด", "Host"), n.host]);
  return (
    <>
      {/* หัวหน้าเพจ: พื้นน้ำเงินเรืองแสง หัวข้อซ้าย ภาพขวา */}
      <header className="on-dark relative isolate overflow-hidden glow-band pb-12 pt-(--top) text-white sm:pb-16">
        <div className="container-x grid items-center gap-x-14 gap-y-9 lg:grid-cols-2">
          <div>
            <Link href={href(lang, "/news")} className="group mb-4 inline-flex min-h-11 items-center gap-2.5 font-bold text-sky underline-offset-4 hover:underline">
            <span aria-hidden className="rotate-180"><Arrow /></span>{t("ข่าวสารทั้งหมด", "All news")}
          </Link>
            <p className="text-lg font-semibold text-sky">{[cat?.[lang], formatDate(n.date, lang)].filter(Boolean).join(" · ")}</p>
            <h1 className="mt-2 text-balance text-4xl font-bold leading-[1.3] sm:text-5xl sm:leading-[1.3]">{n.title}</h1>
          </div>
          <div className="relative grid aspect-5/3 place-items-center overflow-hidden bg-brand-soft p-4 text-ink">
            {n.cover
              ? <Image src={n.cover} alt={n.coverAlt || n.title} fill priority sizes="(min-width: 1024px) 50vw, 100vw" className={n.coverRatio ? "object-contain" : "object-cover"} />
              : <Todo>{t("ภาพกิจกรรม", "Event photo")}</Todo>}
          </div>
        </div>
      </header>

      {/* ข้อมูลงานอยู่ซ้าย รายละเอียดอยู่ขวา */}
      <div className="container-x grid gap-x-19 gap-y-10 bg-white py-14 sm:py-20 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <dl className="grid content-start gap-x-9.5 gap-y-5 self-start sm:grid-cols-2 lg:sticky lg:top-10 lg:grid-cols-1">
          {facts.map(([k, v]) => (
            <div key={k} className="border-t border-heading pt-3">
              <dt>{k}</dt>
              <dd className="mt-1 text-xl font-bold leading-snug text-heading">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="max-w-3xl">
          {lead && <div className="[&_p]:text-xl [&_p]:leading-relaxed [&_p]:text-heading sm:[&_p]:text-[1.625rem] sm:[&_p]:leading-[1.65] [&_.prose>:first-child]:mt-0"><Mdx source={lead} large /></div>}
          {sections.map((x) => (
            <section key={x.title} className="mt-10 border-t border-line-strong pt-9">
              <h2 className="mb-5 text-balance text-[1.75rem] font-bold leading-snug text-heading sm:text-3xl sm:leading-snug">{x.title}</h2>
              <div className="[&_.prose>:first-child]:mt-0"><Mdx source={x.body} large /></div>
            </section>
          ))}
        </div>
      </div>

      {n.gallery && n.gallery.length > 0 && (
        <section aria-label={t("ภาพจากงาน", "Photos")} className="container-x bg-white pb-16 sm:pb-24">
          <ul className="grid gap-x-9.5 gap-y-9 sm:grid-cols-2">
            {n.gallery.map((g) => (
              <li key={g.src} className="relative aspect-5/3 bg-brand-soft">
                <Image src={g.src} alt={g.alt} fill sizes="(min-width: 640px) 50vw, 100vw" className="object-cover" />
              </li>
            ))}
          </ul>
        </section>
      )}

      {more.length > 0 && (
        <section className="container-x bg-surface py-15 sm:py-20">
          <SectionHead title={t("ข่าวสารอื่น", "More news")} more={{ label: t("ดูข่าวสารทั้งหมด", "All news"), href: href(lang, "/news") }} />
          <ul className="grid gap-x-9.5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {more.map((m) => <li key={m.slug}><NewsTile lang={lang} item={m} /></li>)}
          </ul>
        </section>
      )}
    </>
  );
}
