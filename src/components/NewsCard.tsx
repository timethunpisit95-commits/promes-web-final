import Image from "next/image";
import Link from "next/link";
import { formatDate, type Entry } from "@/lib/content";
import { href, type Lang } from "@/lib/i18n";
import { Todo } from "@/components/Todo";

export const newsCategories = {
  activity: { th: "กิจกรรม", en: "Activities" },
  article: { th: "บทความ", en: "Articles" },
  press: { th: "ข่าวประชาสัมพันธ์", en: "Press releases" },
} as const;

/** การ์ดข่าว: ภาพอยู่บนสุด ตามด้วยหมวด วันที่ หัวข้อ และสรุป (lead = ข่าวเด่นสองช่องแรกของหน้าข่าวสาร) */
export function NewsTile({ lang, item, as: H = "h3", lead = false }: { lang: Lang; item: Entry; as?: "h2" | "h3"; lead?: boolean }) {
  const cat = newsCategories[item.category as keyof typeof newsCategories];
  const date = formatDate(item.date, lang);
  return (
    <Link href={href(lang, `/news/${item.slug}`)} data-lead={lead || undefined} className="group block h-full">
      <div className="relative grid aspect-5/3 place-items-center overflow-hidden bg-brand-soft p-4 text-ink">
        {item.cover
          ? <Image src={item.cover} alt="" fill sizes={`(min-width: 1024px) ${lead ? "50vw" : "33vw"}, (min-width: 640px) 50vw, 100vw`} className="object-cover object-top" />
          : <Todo>{lang === "th" ? "ภาพกิจกรรม" : "Event photo"}</Todo>}
      </div>
      <p className="mt-4 flex flex-wrap items-center gap-x-3.5 gap-y-1">
        {cat && <span className="font-semibold text-accent">{cat[lang]}</span>}
        {date ? <time dateTime={item.date} className="font-semibold text-accent">{date}</time> : <span className="text-base"><Todo>{lang === "th" ? "วันที่" : "Date"}</Todo></span>}
      </p>
      <H className={`mt-1 text-balance ${lead ? "text-[1.4375rem] lg:text-3xl lg:leading-snug" : "text-[1.4375rem]"} font-bold leading-snug text-heading decoration-2 underline-offset-4 group-hover:underline`}>{item.title}</H>
      <p className="mt-1 text-[1.0625rem]">{item.summary}</p>
    </Link>
  );
}
