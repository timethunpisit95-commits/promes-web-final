import Image from "next/image";
import { tr, type Lang } from "@/lib/i18n";
import logo from "../../public/images/partners/dify.svg";

/**
 * หัวหน้าเพจ Dify: พื้นเรียบตามแนวเว็บ dify.ai (พื้นขาวไล่ลงเทาฟ้าอ่อน ขีดบางๆ ตัวหนังสือดำ น้ำเงิน #0033ff ตามโลโก้)
 * มีแค่โลโก้ที่มาจาก Dify ไม่ได้ใช้ภาพจากเว็บ dify.ai
 */
export function DifyHeader({ lang }: { lang: Lang }) {
  const t = tr(lang);
  return (
    <header className="relative isolate overflow-hidden bg-linear-to-b from-white to-[#e7ebf2] pb-14 pt-(--top) text-ink sm:pb-20 lg:flex lg:min-h-[min(42rem,100svh)] lg:items-center">
      <svg aria-hidden className="absolute inset-0 -z-10 size-full text-[#0033ff]/25">
        <defs>
          <pattern id="dify-ticks" width="112" height="112" patternUnits="userSpaceOnUse"><path d="M52 56.5h8" stroke="currentColor" /></pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#dify-ticks)" />
      </svg>
      <div className="container-x grid w-full items-center gap-x-16 gap-y-10 lg:grid-cols-[1.25fr_1fr]">
        <Image src={logo} alt="Dify" unoptimized priority className="h-20 w-auto sm:h-28 lg:order-last lg:h-auto lg:w-full lg:max-w-105 lg:justify-self-end" />
        <div>
          <h1 className="text-[2.75rem] font-bold leading-tight text-heading sm:text-7xl sm:leading-tight">Dify <span className="text-[#0033ff]">Thailand</span></h1>
          <p className="mt-3 max-w-2xl text-balance text-lg sm:text-[1.375rem]">{t("รู้จัก Dify สิทธิ์ตัวแทนในไทย และบริการรอบ Dify", "About Dify, its representation in Thailand and related services")}</p>
          <a href="#request" className="btn mt-7 bg-[#0033ff] text-white hover:bg-heading">{t("ขอข้อมูล / ขอ demo", "Request information or a demo")}</a>
        </div>
      </div>
    </header>
  );
}
