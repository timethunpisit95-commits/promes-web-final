import { formatDate, getAll } from "@/lib/content";
import { tr, type Lang } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { PageHeader } from "@/components/Section";
import { Contour } from "@/components/Contour";
import { Mdx } from "@/components/Mdx";
import { Todo } from "@/components/Todo";

export const meta = (lang: Lang) =>
  pageMeta(lang, "/careers", lang === "th" ? "ร่วมงานกับเรา" : "Careers",
    lang === "th" ? "วัฒนธรรมทีม ตำแหน่งที่เปิดรับ และวิธีสมัครงานกับ Promes" : "Team culture, open positions and how to apply at Promes");

export default function Careers({ lang }: { lang: Lang }) {
  const t = tr(lang);
  const h2 = "text-balance text-[1.8125rem] font-bold leading-snug sm:text-4xl sm:leading-snug";
  const team = getAll("careers", lang);
  return (
    <>
      <PageHeader picture="careers" title={t("ร่วมงานกับเรา", "Careers")} />
      {/* วัฒนธรรมทีม */}
      <section aria-labelledby="culture" className="relative isolate overflow-hidden bg-white py-15 sm:py-20">
        <Contour className="text-sky/35 max-lg:opacity-55" />
        <div className="container-x grid gap-x-14 gap-y-5 lg:grid-cols-[1fr_2fr]">
          <h2 id="culture" className={`${h2} text-heading`}>{t("วัฒนธรรมทีม", "Our culture")}</h2>
          <p className="border-t border-heading pt-4 text-lg"><Todo>{t("วัฒนธรรมทีม", "Team culture")}</Todo></p>
        </div>
      </section>

      {/* กิจกรรมภายใน: ภาพครึ่งจอ ข้อความครึ่งจอ สลับซ้ายขวา (มือถือ: ภาพอยู่บน) */}
      <section aria-labelledby="life" className="bg-surface pt-13 sm:pt-16">
        <h2 id="life" className={`${h2} container-x pb-8 text-heading sm:pb-10`}>{t("กิจกรรมภายในบริษัท", "Life at Promes")}</h2>
        <ul>
          {team.map((a, i) => {
            const flip = i % 2 === 1;
            return (
              <li key={a.slug} className="grid lg:min-h-[min(34rem,72svh)] lg:grid-cols-2">
                <div className={`grid min-h-64 place-items-center bg-brand-soft p-4 sm:min-h-90 ${flip ? "lg:order-2" : ""}`}>
                  <Todo>{t("ภาพกิจกรรม", "Event photo")}</Todo>
                </div>
                <div className={`flex flex-col justify-center px-(--gutter) py-12 sm:py-16 ${flip ? "bg-scene-sky lg:pr-14" : "bg-white lg:pl-14"}`}>
                  {a.date && <time dateTime={a.date} className="font-bold text-accent">{formatDate(a.date, lang)}</time>}
                  <h3 className="mt-1 text-balance text-[1.625rem] font-bold leading-snug text-heading sm:text-[2.25rem] sm:leading-[1.3]">{a.title}</h3>
                  <div className="mt-4 border-t border-heading pt-1"><Mdx source={a.body} large /></div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ตำแหน่งที่เปิดรับ และวิธีสมัคร */}
      <div className="on-dark relative isolate overflow-hidden glow-band py-15 text-white sm:py-20">
        <div className="container-x grid gap-x-14 gap-y-11 lg:grid-cols-2">
          <section aria-labelledby="positions">
            <h2 id="positions" className={h2}>{t("ตำแหน่งที่เปิดรับ", "Open positions")}</h2>
            <p className="mt-5 border-t border-white/50 pt-4 text-lg"><Todo>{t("ตำแหน่งที่เปิดรับ", "Open positions")}</Todo></p>
          </section>
          <section aria-labelledby="apply">
            <h2 id="apply" className={h2}>{t("วิธีสมัคร", "How to apply")}</h2>
            <p className="mt-5 border-t border-white/50 pt-4 text-lg"><Todo>{t("วิธีสมัคร และอีเมลรับสมัครงาน", "How to apply and the recruitment email")}</Todo></p>
          </section>
        </div>
      </div>
    </>
  );
}
