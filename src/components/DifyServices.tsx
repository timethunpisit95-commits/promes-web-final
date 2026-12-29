import { tr, type Lang } from "@/lib/i18n";
import { StepTabs } from "@/components/StepTabs";

type Text = { th: string; en: string };
type Service = { name: Text; short: Text; d: string; points: Text[]; todo?: Text };

// ชื่อบริการมาจาก brief ส่วนรายละเอียดเป็นร่าง รอทีมยืนยัน (ดู docs/content-todo.md)
const services: Service[] = [
  {
    name: { th: "ติดตั้ง", en: "Installation" },
    short: { th: "ติดตั้ง Dify ให้พร้อมใช้\u2060งานในระบบของหน่วยงาน", en: "Get Dify up and running in your agency's environment" },
    d: "M12 4v11M7 10l5 5 5-5M5 20h14",
    points: [
      { th: "เลือกรูปแบบการติดตั้งที่เหมาะกับหน่วยงาน แบบ on-premise หรือบน cloud", en: "Choose the setup that suits the agency: on-premise or in the cloud" },
      { th: "เตรียมเครื่องและติดตั้ง Dify", en: "Prepare the servers and install Dify" },
      { th: "เชื่อมต่อ LLM ที่เลือกใช้ และทดสอบก่อนเปิดใช้งาน", en: "Connect the chosen LLM and test before going live" },
    ],
  },
  {
    name: { th: "ปรับแต่ง", en: "Customization" },
    short: { th: "ปรับ Dify ให้เข้ากับงานและระบบเดิม", en: "Fit Dify to your work and existing systems" },
    d: "M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4",
    points: [
      { th: "สร้างแชทบอทและ workflow ตามขั้นตอนงานจริงของหน่วยงาน", en: "Build chatbots and workflows around how the agency actually works" },
      { th: "นำเอกสารของหน่วยงานเข้าระบบ เพื่อให้ AI ใช้ตอบคำถาม", en: "Add the agency's documents so the AI can use them to answer questions" },
      { th: "เชื่อมกับระบบเดิมผ่าน API", en: "Connect to existing systems through APIs" },
    ],
  },
  {
    name: { th: "อบรม", en: "Training" },
    short: { th: "สอนให้เจ้าหน้าที่ใช้และดูแล Dify ได้เอง", en: "Teach staff to use and manage Dify themselves" },
    d: "M3 4h18v12H3zM8 20h8M12 16v4M7 12l3-3 2 2 4-4",
    points: [
      { th: "พื้นฐานการสร้างแอป AI บน Dify", en: "The basics of building AI apps on Dify" },
      { th: "ฝึกสร้างแชทบอทและ workflow จากงานของผู้เข้าอบรม", en: "Hands-on practice building chatbots and workflows from participants' own work" },
      { th: "การดูแลระบบสำหรับทีม IT", en: "System administration for IT teams" },
    ],
  },
  {
    name: { th: "Support ภาษาไทย", en: "Thai-language support" },
    short: { th: "สอบถามและแจ้งปัญหาเป็นภาษาไทยได้", en: "Ask questions and report problems in Thai" },
    d: "M4 5h16v11H9l-5 4zM8 9h8M8 12h5",
    points: [
      { th: "ตอบคำถามเรื่องการใช้งานและการตั้งค่า", en: "Answers to questions about usage and settings" },
      { th: "ช่วยหาสาเหตุเมื่อแชทบอทหรือ workflow ทำงานผิดพลาด", en: "Help finding the cause when a chatbot or workflow goes wrong" },
    ],
    todo: { th: "ช่องทางและเวลาให้บริการ", en: "Support channels and hours" },
  },
  {
    name: { th: "MA", en: "MA" },
    short: { th: "ดูแลระบบต่อเนื่องหลังส่งมอบ", en: "Ongoing care after delivery" },
    d: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3zM9 12l2 2 4-4",
    points: [
      { th: "อัปเดต Dify เป็นรุ่นใหม่", en: "Updates to newer Dify versions" },
      { th: "ตรวจสถานะระบบและสำรองข้อมูล", en: "System health checks and data backups" },
      { th: "แก้ไขปัญหาที่พบระหว่างใช้งาน", en: "Fixes for problems found during use" },
    ],
    todo: { th: "ขอบเขตและระยะเวลา MA", en: "MA scope and term" },
  },
];

/** บริการรอบ Dify: รูปแบบเดียวกับขั้นตอนการทำงานในหน้าแรก คลิกบริการด้านซ้าย รายละเอียดขึ้นทางขวา */
export function DifyServices({ lang }: { lang: Lang }) {
  const t = tr(lang);
  return (
    <StepTabs id="services" title={t("บริการรอบ Dify", "Dify services")} intro={t("คลิกแต่ละบริการเพื่อดูรายละเอียด", "Select a service to see details")}
      steps={services.map((s) => ({
        name: s.name[lang], short: s.short[lang], icon: s.d,
        points: s.points.map((p) => p[lang]),
        note: s.todo && `[TODO: ${s.todo[lang]}]`,
      }))}
    />
  );
}
