import type { Lang } from "@/lib/i18n";
import Image from "next/image";

// คำอธิบายเรียบเรียงจาก README และเอกสารของ Dify (docs.dify.ai)
const parts = [
  {
    name: "LLMOps", art: "dify-llmops",
    th: "ดูแลแอป AI หลังเปิดใช้งาน ดูประวัติการทำงาน ปริมาณ token ที่ใช้ และขั้นตอนที่ช้า เพื่อนำไปปรับปรุง",
    en: "Look after AI apps once they are live: review run logs, token usage and slow steps, then improve them.",
  },
  {
    name: "Workflow", art: "dify-workflow",
    th: "ต่อขั้นตอนการทำงานของ AI บนหน้าจอ เช่น รับเรื่อง แยกประเภท ร่างคำตอบ แล้วให้เจ้าหน้าที่ตรวจ",
    en: "Connect the steps of an AI task on screen, such as receiving a request, sorting it, drafting a reply and having staff review it.",
  },
  {
    name: "RAG", art: "dify-rag",
    th: "ให้ AI ค้นจากเอกสารที่หน่วยงานใส่ไว้ก่อน แล้วใช้เนื้อหาที่พบมาตอบคำถาม",
    en: "The AI first searches documents your agency has added, then uses what it finds to answer the question.",
  },
  {
    name: "Agent", art: "dify-agent",
    th: "AI ที่เลือกใช้เครื่องมือเองเพื่อทำงานที่ได้รับ เช่น ค้นข้อมูล เรียก API หรือจัดทำรายงาน",
    en: "AI that chooses its own tools to complete a task, such as finding information, calling an API or preparing a report.",
  },
];

/** หน้า Dify: การ์ดดำ 4 ใบ ภาพสามมิติอยู่บน ชื่อและคำอธิบายอยู่ล่าง */
export function DifyPartsCards({ lang }: { lang: Lang }) {
  return (
    <ul className="grid gap-7 sm:grid-cols-2 xl:grid-cols-4 xl:gap-6">
      {parts.map((x) => (
        <li key={x.name} className="flex flex-col bg-heading text-white">
          <Image src={`/images/art/${x.art}.webp`} alt="" width={960} height={640} sizes="(min-width: 80rem) 20rem, (min-width: 40rem) 50vw, 100vw" className="h-auto w-full" />
          <h3 className="px-6 pt-5 text-[1.625rem] font-bold leading-snug">{x.name}</h3>
          <p className="px-6 pb-7 pt-1.5 text-[1.0625rem]">{x[lang]}</p>
        </li>
      ))}
    </ul>
  );
}
