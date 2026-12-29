import Image from "next/image";
import Link from "next/link";
import type { Entry } from "@/lib/content";
import { href, type Lang } from "@/lib/i18n";
import { MarkTodos } from "@/components/Todo";
import card1 from "../../public/images/headers/card-1.webp";
import card2 from "../../public/images/headers/card-2.webp";
import card3 from "../../public/images/headers/card-3.webp";

const pictures = [card1, card2, card3];

/**
 * ผลงานแบบการ์ดดำ (หน้าแรก และหัวข้อผลงานที่เกี่ยวข้องในหน้า solution)
 * large = การ์ดสูงมีภาพสามมิติ ใช้ในหน้ารวมผลงาน (seed = ลำดับการ์ด ให้แต่ละใบได้ภาพคนละมุม)
 */
export function CaseStudyCard({ lang, item, as: H = "h3", large = false, seed = 0 }: {
  lang: Lang; item: Entry; as?: "h2" | "h3"; large?: boolean; seed?: number;
}) {
  return (
    <Link href={href(lang, `/case-studies/${item.slug}`)}
      className={`group on-dark relative isolate flex h-full flex-col gap-3 overflow-hidden px-6.5 pb-7.5 pt-6.5 text-white transition-colors ${large ? "bg-[#04101f] hover:bg-[#0b3a5a] min-h-96 lg:min-h-125" : "bg-heading hover:bg-[#0b3a5a] min-h-64 lg:min-h-85"}`}>
      {large && (
        <span aria-hidden className="absolute inset-x-0 top-0 -z-10 h-7/10 mask-b-from-55% mask-b-to-100%">
          <Image src={pictures[seed % pictures.length]} alt="" fill sizes="(min-width: 64rem) 33vw, (min-width: 40rem) 50vw, 100vw" className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105" />
        </span>
      )}
      {item.agencyType && <p className={large ? "self-start bg-[#04101f] px-2.5 py-1 text-sky" : "text-sky"}><MarkTodos>{item.agencyType}</MarkTodos></p>}
      <H className={`mt-auto font-bold leading-snug ${large ? "text-[1.625rem]" : "text-[1.375rem]"}`}><MarkTodos>{item.title}</MarkTodos></H>
      {item.agency && <p><MarkTodos>{item.agency}</MarkTodos></p>}
      <p><MarkTodos>{item.summary}</MarkTodos></p>
    </Link>
  );
}
