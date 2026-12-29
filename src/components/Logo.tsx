import Image from "next/image";
import Link from "next/link";
import promesIcon from "../../public/images/brand/promes-icon.png";
import { href, type Lang } from "@/lib/i18n";

/** รูปเปลวไฟ + Promes กดแล้วไปหน้าแรก ใช้ทั้งด้านบนของทุกหน้าและท้ายเว็บ (large) */
export function Logo({ lang, className = "", priority, large = false }: { lang: Lang; className?: string; priority?: boolean; large?: boolean }) {
  return (
    // [TODO: เปลี่ยนเป็นไฟล์โลโก้ต้นฉบับเมื่อได้ brand guideline]
    <Link href={href(lang, "/")} className={`flex min-h-11 w-fit items-center font-bold tracking-tight ${large ? "gap-4 text-6xl leading-none sm:gap-5 sm:text-[5.25rem]" : "gap-2.5 text-xl"} ${className}`}>
      <Image src={promesIcon} alt="" priority={priority} className={`w-auto ${large ? "h-16 sm:h-23" : "h-8"}`} sizes={large ? "56px" : "24px"} />
      Promes
    </Link>
  );
}
