import Image from "next/image";
import Link from "next/link";
import type { Entry } from "@/lib/content";
import { href, tr, type Lang } from "@/lib/i18n";
import { Arrow } from "./Arrow";

/** การ์ด solution: ภาพสามมิติเต็มการ์ด ตัวหนังสือขาวทับด้านล่าง (ภาพสร้างด้วย docs/art/solutions.cpp) */
export function SolutionCard({ lang, item, as: Title, large = false }: { lang: Lang; item: Entry; as: "h2" | "h3"; large?: boolean }) {
  return (
    <Link href={href(lang, `/solutions/${item.slug}`)}
      className={`on-dark group relative isolate flex h-full flex-col justify-end overflow-hidden bg-heading text-white ${large ? "min-h-105 sm:min-h-125 lg:min-h-140" : "min-h-105 lg:min-h-120"}`}>
      <Image src={`/images/solutions/${item.slug}-tall.webp`} alt="" fill sizes={large ? "(min-width: 48rem) 40rem, 100vw" : "(min-width: 64rem) 26rem, (min-width: 40rem) 50vw, 100vw"}
        className="-z-20 object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105" />
      <div className={`picture-text ${large ? "p-7 sm:p-9" : "p-6.5"}`}>
      <Title className={`text-balance font-bold leading-snug ${large ? "text-[1.625rem] leading-snug lg:text-[2rem] lg:leading-snug" : "text-2xl leading-snug"}`}>{item.title}</Title>
      <p className={`mt-1.5 text-balance ${large ? "text-lg" : "text-[1.0625rem]"}`}>{item.summary.split(/(on-premises?)/).map((x, i) => (i % 2 ? <span key={i} className="whitespace-nowrap">{x}</span> : x))}</p>
      <span className="flex items-center gap-2 pt-4 font-bold text-sky">{tr(lang)("ดูรายละเอียด", "Learn more")} <Arrow /></span>
      </div>
    </Link>
  );
}
