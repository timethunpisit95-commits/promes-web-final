"use client";
import { useEffect, useRef, useState } from "react";
import { MenuArrow } from "@/components/MenuArrow";

/** ระยะจากขอบบนจอที่ถือว่า "กำลังอ่านหัวข้อนี้" ต้องมากกว่า scroll-padding-top (1.5rem) */
const LINE = 200;

/** สารบัญด้านข้าง (onMobile = บนจอเล็กแสดงเป็นรายการก่อนเนื้อหา): หัวข้อที่กำลังอ่านอยู่ขึ้นสีเดียวกับตอนเอาเมาส์วาง และเปลี่ยนตามการเลื่อน */
export function SectionNav({ label, items, onMobile = false, panel }: {
  label: string; items: { id: string; title: string }[]; onMobile?: boolean;
  /** แถบดำเต็มความสูงจอชิดขอบซ้าย หน้าตาเดียวกับเมนูหลัก (วางใน NavLayout) */
  panel?: boolean;
}) {
  const [active, setActive] = useState(items[0]?.id);
  const held = useRef(false); // กดหัวข้อแล้วค้างไว้ที่หัวข้อนั้น จนกว่าผู้ใช้จะเลื่อนเอง
  const key = items.map((x) => x.id).join(" ");

  useEffect(() => {
    const ids = key.split(" ");
    const update = () => {
      if (held.current) return;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight - 8;
      const starts = ids.map((id) => (document.getElementById(id)?.getBoundingClientRect().top ?? 0) + y - LINE);
      // จอสูงจนหัวข้อท้ายๆ เลื่อนไปไม่ถึงเส้น: ย่อระยะลงตามส่วน ให้ทุกหัวข้อมีช่วงของตัวเอง
      const last = starts[starts.length - 1];
      const scale = max > 0 && last > max ? max / last : 1;
      let current = ids[0];
      ids.forEach((id, i) => { if (y >= starts[i] * scale) current = id; });
      setActive(current);
    };
    const release = () => { held.current = false; };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const input = ["wheel", "touchmove", "keydown", "pointerdown"] as const;
    input.forEach((e) => window.addEventListener(e, release, { passive: true }));
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      input.forEach((e) => window.removeEventListener(e, release));
    };
  }, [key]);

  const link = (id: string) => ({
    href: `#${id}`,
    "aria-current": active === id ? ("location" as const) : undefined,
    onClick: () => { held.current = true; setActive(id); },
  });

  if (panel) {
    return (
      <nav aria-label={label} className="sticky top-0 flex max-h-svh flex-col overflow-y-auto pb-(--dock) pt-12 pl-(--gutter) pr-12 max-lg:hidden">
        <p className="mb-2 text-lg font-bold">{label}</p>
        <ol>
          {items.map(({ id, title }) => (
            <li key={id}>
              <a {...link(id)} style={{ minHeight: `min(4.25rem, calc((100svh - 18rem) / ${items.length}))` }}
                className="group flex items-center justify-between gap-5 border-b border-white/50 py-1.5 text-lg leading-snug transition-colors duration-300 hover:text-sky aria-[current]:border-sky aria-[current]:text-sky xl:text-xl xl:leading-snug">
                <span className="text-balance">{title}</span>
                <MenuArrow on={active === id} />
              </a>
            </li>
          ))}
        </ol>
      </nav>
    );
  }

  return (
    <nav aria-label={label} className={`${onMobile ? "" : "max-lg:hidden"} lg:sticky lg:top-12 lg:self-start`}>
      <ul className="border-l-2 border-line">
        {items.map(({ id, title }) => (
          <li key={id}>
            <a
              {...link(id)}
              className="-ml-0.5 block border-l-2 border-transparent py-2.5 pl-5 font-semibold text-muted transition-colors hover:border-brand hover:text-brand aria-[current]:border-brand aria-[current]:text-brand"
            >
              {title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** หน้าที่มีหลายหัวข้อ: สารบัญบนแถบดำอยู่ซ้าย เนื้อหาอยู่ขวา (จอเล็กเหลือแต่เนื้อหา) */
export function NavLayout({ label, items, children }: { label: string; items: { id: string; title: string }[]; children: React.ReactNode }) {
  return (
    <div className="lg:grid lg:grid-cols-[var(--menu-side)_minmax(0,1fr)]">
      <div className="on-dark bg-heading text-white max-lg:hidden"><SectionNav panel label={label} items={items} /></div>
      <div className="px-(--gutter) lg:pl-19">{children}</div>
    </div>
  );
}
