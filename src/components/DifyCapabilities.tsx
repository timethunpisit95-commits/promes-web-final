"use client";
import { useState } from "react";
import { MenuArrow } from "@/components/MenuArrow";
import type { Lang } from "@/lib/i18n";

type Text = { th: string; en: string };
type Capability = { name: Text; short: Text; d: string; points: Text[] };

// ชื่อความสามารถมาจาก brief คำอธิบายเรียบเรียงจากเอกสารของ Dify (docs.dify.ai) รอทีมยืนยัน (ดู docs/content-todo.md)
const capabilities: Capability[] = [
  {
    name: { th: "รองรับ LLM หลายค่าย", en: "Supports multiple LLM providers" },
    short: { th: "เลือกและเปลี่ยน LLM ได้จากที่เดียว", en: "Choose and switch LLMs in one place" },
    d: "M12 3l9 5-9 5-9-5 9-5zM3 12l9 5 9-5M3 16l9 5 9-5",
    points: [
      { th: "ใช้ได้ทั้งโมเดลของผู้ให้บริการ เช่น GPT, Claude และ Gemini และโมเดล open-source เช่น Llama", en: "Use models from providers such as GPT, Claude and Gemini, or open-source models such as Llama" },
      { th: "เชื่อมกับโมเดลที่ติดตั้งบนเครื่องของหน่วยงานเองได้", en: "Connect to models hosted on the agency's own servers" },
      { th: "แต่ละขั้นของ workflow เลือกใช้โมเดลต่างกันได้ ตามความยากของงานและงบประมาณ", en: "Use a different model at each workflow step to suit the task and the budget" },
    ],
  },
  {
    name: { th: "Agent framework", en: "Agent framework" },
    short: { th: "สร้าง AI ที่เลือกเครื่องมือและทำงานหลายขั้นได้เอง", en: "Build AI that picks its own tools and works through several steps" },
    d: "M5 8h14v11H5zM12 8V4M9 13h.01M15 13h.01M9.5 16h5M2 12v3M22 12v3",
    points: [
      { th: "กำหนดบทบาท คำสั่ง และเครื่องมือที่ agent ใช้ได้", en: "Set the agent's role, instructions and the tools it may use" },
      { th: "ใช้เครื่องมือที่มีให้ หรือเพิ่มเครื่องมือของหน่วยงานผ่าน API", en: "Use ready-made tools, or add the agency's own through an API" },
      { th: "agent เลือกเครื่องมือ ดูผลที่ได้ แล้วตัดสินใจว่าจะทำขั้นไหนต่อ", en: "The agent picks a tool, checks the result, then decides what to do next" },
    ],
  },
  {
    name: { th: "Low-code workflow", en: "Low-code workflow" },
    short: { th: "วางขั้นตอนงานด้วยการต่อกล่องบนหน้าจอ", en: "Lay out a process by connecting blocks on screen" },
    d: "M3 4h6v5H3zM15 4h6v5h-6zM9 15h6v5H9zM6 9v3h12V9M12 12v3",
    points: [
      { th: "ต่อขั้นตอน เช่น รับคำถาม ค้นเอกสาร ให้ LLM เรียบเรียง แล้วส่งคำตอบ", en: "Connect steps such as receiving a question, searching documents, drafting with an LLM and replying" },
      { th: "ใส่เงื่อนไข แยกเส้นทาง ทำซ้ำ หรือเพิ่ม code เฉพาะจุดที่จำเป็น", en: "Add conditions, branches and loops, or code only where it is needed" },
      { th: "ทดสอบทีละขั้นและดูผลของแต่ละขั้นได้ก่อนเปิดใช้งาน", en: "Test step by step and see each result before going live" },
    ],
  },
  {
    name: { th: "RAG engine", en: "RAG engine" },
    short: { th: "ให้ AI ตอบจากเอกสารของหน่วยงาน", en: "Let the AI answer from the agency's own documents" },
    d: "M4 6c0-4 14-4 14 0v4M4 6c0 4 14 4 14 0M4 6v12c0 2 3 3 6 3M16 13a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM18.5 19l3 3",
    points: [
      { th: "นำเข้าเอกสาร เช่น PDF และ Word แล้วระบบแบ่งเนื้อหาเป็นส่วนให้ค้นได้", en: "Import documents such as PDF and Word files, which are split into searchable sections" },
      { th: "ค้นได้ทั้งจากความหมายและจากคำที่ตรงกัน แล้วจัดลำดับผลที่เกี่ยวข้องที่สุด", en: "Search by meaning and by matching words, then rank the most relevant results" },
      { th: "แสดงเอกสารอ้างอิงคู่กับคำตอบได้ ผู้ใช้จึงตรวจย้อนกลับได้", en: "Show source documents alongside answers so users can check them" },
    ],
  },
  {
    name: { th: "API", en: "API" },
    short: { th: "นำแอป AI ไปใช้กับระบบเดิมของหน่วยงาน", en: "Bring AI apps into the agency's existing systems" },
    d: "M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16",
    points: [
      { th: "แอปที่เผยแพร่แล้วเรียกใช้ผ่าน API ได้ จากเว็บไซต์ แอปมือถือ หรือระบบงานภายใน", en: "Call published apps through an API from websites, mobile apps or internal systems" },
      { th: "เพิ่มและปรับปรุงเอกสารในคลังความรู้ผ่าน API ได้", en: "Add and update knowledge base documents through an API" },
      { th: "ออก API key แยกแต่ละแอปได้ จึงคุมสิทธิ์การเรียกใช้ทีละแอป", en: "Issue separate API keys for each app to control access app by app" },
    ],
  },
];

/** ความสามารถหลักของ Dify: กดช่องไหน คำอธิบายขึ้นใต้แถว (มือถือและแท็บเล็ต: ขยายลงใต้รายการที่กด) */
export function DifyCapabilities({ lang }: { lang: Lang }) {
  const [active, setActive] = useState(0);
  return (
    <div className="mt-7 border-t border-heading lg:grid lg:grid-cols-5 lg:gap-x-6 lg:border-0">
      {capabilities.map((c, i) => {
        const on = i === active;
        return (
          <div key={c.name.en} className="lg:contents">
            <h3 className="border-b border-heading lg:row-start-1 lg:border-0">
              <button type="button" aria-expanded={on} aria-controls={`capability-${i + 1}`} onClick={() => setActive(i)}
                className="group flex w-full cursor-pointer items-center gap-5 py-3 text-left text-xl font-bold leading-snug text-heading lg:h-full lg:flex-col lg:items-stretch lg:gap-0 lg:py-0">
                <span className="grid size-16 shrink-0 place-items-center bg-heading text-sky transition-colors group-hover:bg-[#0b3a5a] group-aria-expanded:bg-sky group-aria-expanded:text-heading lg:aspect-5/3 lg:size-auto">
                  <svg aria-hidden viewBox="0 0 24 24" className="size-9 lg:size-16" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><path d={c.d} /></svg>
                </span>
                <span className="flex flex-1 items-center gap-3 lg:items-start lg:border-b-4 lg:border-transparent lg:pb-4 lg:pt-3.5 lg:group-aria-expanded:border-sky">
                  <span className="text-balance">{c.name[lang]}</span>
                  <MenuArrow on={on} down />
                </span>
              </button>
            </h3>
            <div id={`capability-${i + 1}`} hidden={!on} className="reveal bg-surface p-5 text-ink max-lg:border-b max-lg:border-heading sm:p-7 lg:col-span-5 lg:row-start-2 lg:min-h-60 lg:p-10">
              <p className="text-balance text-2xl font-bold leading-snug text-heading lg:text-[1.8125rem] lg:leading-snug">{c.short[lang]}</p>
              <ul className="mt-5 grid gap-x-7 gap-y-4 md:grid-cols-3 lg:mt-7">
                {c.points.map((p) => <li key={p.en} className="border-t border-heading pt-3">{p[lang]}</li>)}
              </ul>
            </div>
          </div>
        );
      })}
    </div>
  );
}
