import { tr, type Lang } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { ContactForm } from "@/components/ContactForm";
import { DifyHeader } from "@/components/DifyHeader";
import { DifyCapabilities } from "@/components/DifyCapabilities";
import { DifyPartsCards } from "@/components/DifyParts";
import { DifyServices } from "@/components/DifyServices";
import { Todo } from "@/components/Todo";

export const meta = (lang: Lang) =>
  pageMeta(lang, "/dify", "Dify Thailand",
    lang === "th" ? "Dify แพลตฟอร์มสร้าง AI application และ Promes ตัวแทนแต่เพียงผู้เดียวในประเทศไทย"
      : "Dify, the platform for building AI applications, and Promes, its exclusive representative in Thailand");

export default function Dify({ lang }: { lang: Lang }) {
  const t = tr(lang);
  const editions = ["Community", "Enterprise", t("การติดตั้ง on-premise", "On-premise deployment")];
  const reasons = [
    {
      title: t("ข้อมูลอยู่ในหน่วยงาน", "Data stays within the agency"),
      text: t("ติดตั้ง Dify แบบ on-premise บนเครื่องของหน่วยงานได้ เอกสารและประวัติการใช้งานจึงเก็บอยู่ในระบบของหน่วยงานเอง และเมื่อใช้คู่กับ LLM ที่ติดตั้งภายใน ข้อมูลที่ส่งให้ AI ประมวลผลก็ไม่ต้องออกไปภายนอก",
        "Dify can be installed on-premise on the agency's own servers, so documents and usage history are stored in the agency's systems. Paired with an LLM hosted in-house, data sent to the AI does not have to leave the agency either."),
    },
    {
      title: t("ตรวจสอบได้", "Auditable"),
      text: t("ดูย้อนหลังได้ว่าผู้ใช้ถามอะไร ระบบตอบอะไร และ workflow ทำงานผ่านขั้นตอนใดบ้าง อีกทั้ง Dify เปิดเผย source code ทีม IT จึงตรวจสอบการทำงานของแพลตฟอร์มได้",
        "Review what users asked, how the system answered and which steps each workflow ran. Dify's source code is also open, so IT teams can inspect how the platform works."),
    },
    {
      title: t("ไม่ผูกกับ LLM ค่ายเดียว", "Not locked in to a single LLM provider"),
      text: t("เลือก LLM ให้เหมาะกับงาน งบประมาณ และระดับความลับของข้อมูลได้ เมื่อต้องการเปลี่ยนรุ่นหรือเปลี่ยนค่าย ก็ปรับที่การตั้งค่าโมเดลโดยไม่ต้องสร้างระบบใหม่ทั้งหมด",
        "Choose an LLM that fits the task, the budget and the sensitivity of the data. To change models or providers, update the model settings instead of rebuilding the whole system."),
    },
  ];

  const h2 = "text-balance text-[1.8125rem] font-bold leading-snug sm:text-4xl sm:leading-snug";
  return (
    <>
      <DifyHeader lang={lang} />

      {/* Dify คืออะไร */}
      <section id="what" className="bg-white py-15 sm:py-24">
        <div className="container-x">
          <div className="grid gap-x-16 gap-y-6 lg:grid-cols-2">
            <div>
              <h2 className={`${h2} text-heading`}>{t("Dify คืออะไร", "What is Dify?")}</h2>
              <p className="mt-3 text-balance text-xl font-bold leading-snug text-accent sm:text-2xl sm:leading-snug">
                {t("แพลตฟอร์ม open-source สำหรับสร้าง AI application", "An open-source platform for building AI applications")}
              </p>
            </div>
            <div className="grid gap-5 text-lg">
              <p>
                {t("หน่วยงานใช้ Dify สร้างแชทบอท ผู้ช่วย AI และระบบงานอัตโนมัติที่ใช้ข้อมูลของหน่วยงานเองได้ โดยวางขั้นตอนการทำงานบนหน้าจอ จึงไม่ต้องเขียนโปรแกรมเองทั้งหมด",
                  "Agencies can use Dify to build chatbots, AI assistants and automated workflows that draw on their own data. Steps are laid out on screen, so not everything has to be coded by hand.")}
              </p>
              <p>
                {t("เมื่อสร้างเสร็จแล้ว เปิดใช้เป็นเว็บแอป ฝังแชทบอทไว้ในเว็บไซต์ หรือเชื่อมกับระบบเดิมผ่าน API ได้ และเลือกได้ว่าจะใช้งานบน cloud หรือติดตั้งบนเครื่องของหน่วยงานเอง",
                  "Finished apps can be published as web apps, embedded in a website as a chatbot, or connected to existing systems through an API. Dify can run in the cloud or on the agency's own servers.")}
              </p>
            </div>
          </div>
          <div className="mt-12 sm:mt-16"><DifyPartsCards lang={lang} /></div>
        </div>
      </section>

      {/* สถานะตัวแทน */}
      <section id="status" className="on-dark relative isolate overflow-hidden glow-band py-20 text-center text-white sm:py-28">
        <div className="container-x">
          <h2 className="text-lg text-sky sm:text-xl">{t("สถานะตัวแทนในประเทศไทย", "Our status in Thailand")}</h2>
          <p className="mx-auto mt-4 max-w-4xl text-balance text-[2rem] font-bold leading-[1.35] sm:text-5xl sm:leading-[1.35]">
            {lang === "th"
              ? <>Promes เป็นตัวแทน Dify <span className="whitespace-nowrap">แต่เพียงผู้เดียว</span>ในประเทศไทย</>
              : "Promes is the exclusive Dify representative in Thailand"}
          </p>
          <p className="mt-8 text-lg"><Todo>{t("เอกสารหรือโลโก้ยืนยันสถานะตัวแทน Dify", "Document or logo confirming Dify representation")}</Todo></p>
        </div>
      </section>

      {/* ความสามารถหลัก */}
      <section id="capabilities" className="bg-white py-15 sm:py-24">
        <div className="container-x">
          <h2 className={`${h2} text-heading`}>{t("ความสามารถหลัก", "Key capabilities")}</h2>
          <p className="mt-1.5">{t("คลิกแต่ละความสามารถเพื่อดูคำอธิบาย", "Select a capability to see what it does")}</p>
          <DifyCapabilities lang={lang} />
        </div>
      </section>

      {/* รุ่นและ license: ยังไม่มีรายละเอียด จึงเป็นแถบเล็ก */}
      <section aria-labelledby="dify-editions" className="bg-scene-sky py-12 text-heading sm:py-14">
        <div className="container-x grid gap-x-16 gap-y-6 lg:grid-cols-[auto_1fr]">
          <h2 id="dify-editions" className={h2}>{t("รุ่นและ license", "Editions and licensing")}</h2>
          <ul className="grid gap-x-7 gap-y-6 sm:grid-cols-3">
            {editions.map((e) => (
              <li key={e} className="border-t border-heading pt-3">
                <h3 className="text-xl font-bold">{e}</h3>
                <p className="mt-2"><Todo>{t("รายละเอียดและ license", "Details and licensing")}</Todo></p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <DifyServices lang={lang} />

      {/* เหตุผลที่เหมาะกับภาครัฐ */}
      <section id="public-sector" className="on-dark relative isolate overflow-hidden glow-band py-15 text-white sm:py-24">
        <div className="container-x">
          <h2 className={h2}>{t("เหตุผลที่เหมาะกับภาครัฐ", "Why it suits the public sector")}</h2>
          <ul className="mt-8 grid gap-x-9 gap-y-10 lg:grid-cols-3">
            {reasons.map((r) => (
              <li key={r.title} className="border-t border-sky pt-4">
                <h3 className="text-balance text-2xl font-bold leading-snug">{r.title}</h3>
                <p className="mt-2.5 text-[1.0625rem]">{r.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ตัวอย่างการใช้งานและ FAQ: ยังไม่มีข้อมูล จึงเป็นแถบเล็ก */}
      <section className="bg-white py-14">
        <div className="container-x grid gap-x-12 gap-y-8 sm:grid-cols-2">
          <div id="use-cases" className="border-t border-heading pt-4">
            <h2 className="text-2xl font-bold leading-snug text-heading">{t("ตัวอย่างการใช้งานและ template", "Use cases and templates")}</h2>
            <p className="mt-3"><Todo>{t("ตัวอย่างการใช้งานและ template", "Use cases and templates")}</Todo></p>
          </div>
          <div id="faq" className="border-t border-heading pt-4">
            <h2 className="text-2xl font-bold leading-snug text-heading">FAQ</h2>
            <p className="mt-3"><Todo>{t("คำถามที่พบบ่อย", "Frequently asked questions")}</Todo></p>
          </div>
        </div>
      </section>

      {/* ฟอร์ม */}
      <section id="request" className="bg-scene-sky py-15 sm:py-24">
        <div className="container-x grid gap-x-14 gap-y-7 lg:grid-cols-[1fr_2.2fr]">
          <h2 className={`${h2} text-heading`}>{t("ขอข้อมูล / ขอ demo", "Request information or a demo")}</h2>
          <div className="bg-white p-5 sm:p-10"><ContactForm lang={lang} defaultTopic="dify" /></div>
        </div>
      </section>
    </>
  );
}
