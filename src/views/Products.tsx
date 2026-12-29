import Link from "next/link";
import { href, tr, type Lang } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";
import { PageHeader } from "@/components/Section";
import { PictureBand } from "@/components/PictureBand";
import { GroupCompany } from "@/components/GroupCompany";
import { Todo } from "@/components/Todo";

export const meta = (lang: Lang) =>
  pageMeta(lang, "/products", "Products",
    lang === "th" ? "Product ด้าน AI ของ Tree(3) Intelligence บริษัทในเครือ Promes" : "AI products from Tree(3) Intelligence, a Promes group company");

export default function Products({ lang }: { lang: Lang }) {
  const t = tr(lang);
  return (
    <>
      <PageHeader picture="products" title="Products" intro={t("Product ของบริษัทในเครือ Tree(3) Intelligence", "Products from our group company Tree(3) Intelligence")} />

      <GroupCompany lang={lang} name="Tree(3) Intelligence" />

      {/* Tressence */}
      <PictureBand as="section" id="tressence" labelledBy="tressence-title" src="/images/art/tressence">
        <h2 id="tressence-title" className="text-5xl font-bold leading-tight sm:text-7xl sm:leading-tight">Tressence</h2>
        <p className="mt-2 text-balance text-xl sm:text-2xl">Intelligent Document Extraction <span className="whitespace-nowrap">(OCR + LLM)</span></p>
        <Link href={href(lang, "/contact?topic=product")} className="btn mt-7 bg-white text-heading hover:bg-sky">{t("ขอทดลอง", "Request a trial")}</Link>
      </PictureBand>

      {/* Product อื่น: ยังไม่มีข้อมูล จึงเป็นแถบเล็ก */}
      <section aria-labelledby="other-products" className="bg-scene-sky py-14 text-heading sm:py-16">
        <div className="container-x flex flex-wrap items-center justify-between gap-x-12 gap-y-6">
          <div>
            <h2 id="other-products" className="text-[1.8125rem] font-bold leading-snug sm:text-4xl sm:leading-snug">{t("Product อื่นของ Tree(3)", "Other Tree(3) products")}</h2>
            <p className="mt-3"><Todo>{t("รายการ product ของ Tree(3) ที่จะแสดง พร้อมคำอธิบายและภาพ", "Tree(3) products to list, with descriptions and images")}</Todo></p>
          </div>
          <a href={site.tree3Url} rel="noopener" className="btn-primary">{t("ไปที่ tree3.asia ↗", "Visit tree3.asia ↗")}</a>
        </div>
      </section>
    </>
  );
}
