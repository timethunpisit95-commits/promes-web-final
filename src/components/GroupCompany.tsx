import Image from "next/image";
import { tr, type Lang } from "@/lib/i18n";
import { site } from "@/lib/site";
import { Contour } from "@/components/Contour";
import { Todo } from "@/components/Todo";
import tree3Logo from "../../public/images/group/tree3-logo.png";

/** บริษัทในเครือ: ข้อมูล Tree(3) อยู่ซ้าย รายการ product อยู่ขวาบนพื้นดำ */
export function GroupCompany({ lang, name }: { lang: Lang; name: string }) {
  const t = tr(lang);
  const row = "border-b border-white/50 py-6";
  return (
    <section aria-labelledby="group-company" className="grid bg-white lg:min-h-150 lg:grid-cols-[5fr_4fr]">
      <div className="relative isolate flex flex-col items-start justify-center overflow-hidden px-(--gutter) py-15 lg:py-20 lg:pr-14">
        <Contour className="text-sky/35 max-lg:opacity-55" />
        <h2 id="group-company" className="text-[1.8125rem] font-bold leading-snug text-heading sm:text-4xl sm:leading-snug">{t("บริษัทในเครือ", "Group company")}</h2>
        <Image src={tree3Logo} alt="Tree(3) Intelligence" className="mt-7 h-14 w-auto sm:h-16" sizes="200px" />
        <p className="mt-7 font-bold text-accent">{t("บริษัทในเครือ Promes", "A Promes group company")}</p>
        <h3 className="mt-0.5 text-2xl font-bold leading-snug text-heading sm:text-[1.875rem] sm:leading-snug">{name}</h3>
        <p className="mt-1.5 text-lg">{t("Product ด้าน AI เช่น Tressence", "AI products such as Tressence")}</p>
        <p className="mt-4"><Todo>{t("คำอธิบายบริษัท Tree(3)", "Tree(3) company description")}</Todo></p>
        <a href={site.tree3Url} rel="noopener" className="btn-primary mt-7">tree3.asia ↗</a>
      </div>
      <div className="on-dark flex flex-col justify-center bg-heading px-(--gutter) py-14 text-white lg:py-20 lg:pl-14">
        <h3 className="text-lg text-sky sm:text-xl">Products</h3>
        <ul className="mt-2">
          <li className={row}>
            <a href="#tressence" className="group flex items-center justify-between gap-6 transition-colors hover:text-sky">
              <span>
                <span className="block text-[2rem] font-bold leading-snug sm:text-[2.5rem]">Tressence</span>
                <span className="mt-1 block text-lg">Intelligent Document Extraction <span className="whitespace-nowrap">(OCR + LLM)</span></span>
              </span>
              <svg aria-hidden viewBox="0 0 20 10" className="h-2.5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 1l9 8 9-8" /></svg>
            </a>
          </li>
          <li className={row}><Todo>{t("Product อื่นของ Tree(3)", "Other Tree(3) products")}</Todo></li>
        </ul>
      </div>
    </section>
  );
}
