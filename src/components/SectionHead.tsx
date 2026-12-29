import Link from "next/link";
import { Arrow } from "./Arrow";

/** หัวข้อของส่วน: ชื่ออยู่ซ้าย ลิงก์ดูทั้งหมดอยู่ขวา */
export function SectionHead({ title, more }: { title: string; more?: { label: string; href: string } }) {
  return (
    <div className="mb-7 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
      <h2 className="text-[1.8125rem] font-bold leading-snug text-heading sm:text-4xl">{title}</h2>
      {more && <Link href={more.href} className="group inline-flex min-h-11 items-center gap-2 font-bold text-heading underline-offset-4 hover:underline">{more.label} <Arrow /></Link>}
    </div>
  );
}
