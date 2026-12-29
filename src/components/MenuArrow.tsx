/**
 * ลูกศรของแถบเมนูทุกแห่ง (เมนูหลัก, หัวข้อในหน้า, ขั้นตอนการทำงาน, บริการและความสามารถของ Dify)
 * รายการที่กำลังดู: ลูกศรหนาขึ้นและเลื่อนออกมาเล็กน้อย ทิศทางเหมือนเดิม
 * accordion = มือถือรายละเอียดขยายลงใต้รายการ ลูกศรจึงชี้ลง / down = ชี้ลงทุกขนาดจอ
 */
export function MenuArrow({ on, accordion = false, down = false }: { on: boolean; accordion?: boolean; down?: boolean }) {
  const move = down ? "translate-y-1" : accordion ? "max-lg:translate-y-1 lg:translate-x-2.5" : "translate-x-2.5";
  const turn = down ? "mr-1.5 rotate-90" : accordion ? "max-lg:mr-1.5 max-lg:rotate-90" : "";
  return (
    <svg aria-hidden viewBox="0 0 10 20" fill="none" stroke="currentColor"
      className={`ml-auto h-5 w-2.5 shrink-0 overflow-visible transition-all duration-300 ${turn} ${on ? `scale-120 stroke-[4] ${move}` : "stroke-[1.5] opacity-70"}`}>
      <path d="M1 1l8 9-8 9" />
    </svg>
  );
}
