"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";
import promesIcon from "../../public/images/brand/promes-icon.png";

type Item = { href: string; label: string };

function useCurrent() {
  const path = usePathname() || "/";
  return (href: string) => path === href || path.startsWith(`${href}/`);
}

export function HomeLink({ href, label }: { href: string; label: string }) {
  const path = usePathname();
  return (
    <Link href={href} aria-label={label} aria-current={path === href ? "page" : undefined}
      className="grid size-12 shrink-0 place-items-center rounded-full bg-white hover:bg-brand-soft">
      <Image src={promesIcon} alt="" className="h-8 w-auto" sizes="24px" />
    </Link>
  );
}

/** จอคอม: แถบสีฟ้าใต้ตัวหนังสือไหลตามเมาส์ (หรือปุ่ม Tab) ไปทีละเมนู พอเอาเมาส์ออกก็ไหลกลับไปที่หน้าที่เปิดอยู่ */
export function DesktopNav({ items, label }: { items: Item[]; label: string }) {
  const current = useCurrent();
  const path = usePathname();
  const listRef = useRef<HTMLUListElement>(null);
  const pillRef = useRef<HTMLLIElement>(null);

  // เขียน style ตรงๆ ไม่ผ่าน state เพื่อให้แถบตามเมาส์ทันทีทุกครั้ง
  const moveTo = useCallback((el: HTMLElement | null | undefined) => {
    const pill = pillRef.current;
    if (!pill) return;
    const li = el?.closest("li");
    if (li) {
      // ถ้าแถบซ่อนอยู่ ให้โผล่ขึ้นตรงเมนูนั้นเลย ถ้าเห็นอยู่แล้วให้ไหลไปจากตำแหน่งเดิม
      pill.dataset.slide = String(pill.style.opacity === "1");
      pill.style.transform = `translateX(${li.offsetLeft}px)`;
      pill.style.width = `${li.offsetWidth}px`;
    }
    pill.style.opacity = li ? "1" : "0";
  }, []);
  const rest = useCallback(() => moveTo(listRef.current?.querySelector<HTMLElement>("[aria-current=page]")), [moveTo]);

  useEffect(() => {
    rest();
    window.addEventListener("resize", rest);
    document.fonts?.ready.then(rest); // ความกว้างเมนูเปลี่ยนเมื่อฟอนต์โหลดเสร็จ
    return () => window.removeEventListener("resize", rest);
  }, [path, rest]);

  return (
    <nav aria-label={label} className="hidden lg:block">
      <ul ref={listRef} className="relative flex items-center"
        onPointerOver={(e) => moveTo(e.target as HTMLElement)} onPointerLeave={rest}
        onFocus={(e) => moveTo(e.target)} onBlur={rest}>
        {items.map((i) => (
          <li key={i.href}>
            <Link
              href={i.href}
              aria-current={current(i.href) ? "page" : undefined}
              className="relative z-10 flex h-12 items-center whitespace-nowrap rounded-full px-3.5 text-base font-semibold xl:px-5 xl:text-lg"
            >
              {i.label}
            </Link>
          </li>
        ))}
        <li ref={pillRef} aria-hidden role="presentation" className="nav-pill" />
      </ul>
    </nav>
  );
}

/** มือถือ: กด "เมนู" แล้วรายการตัวใหญ่ขึ้นเต็มจอเหนือแถบเมนู */
export function MobileNav({ items, label, button }: { items: Item[]; label: string; button: string }) {
  const current = useCurrent();
  const path = usePathname();
  const ref = useRef<HTMLDetailsElement>(null);

  const close = () => { if (ref.current) ref.current.open = false; };
  useEffect(close, [path]);

  // ปิดเมนูเมื่อกด Escape แตะนอกเมนู หรือโฟกัสออกจากเมนู
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !ref.current?.open) return;
      close();
      ref.current.querySelector("summary")?.focus();
    };
    const onOutside = (e: Event) => { if (!ref.current?.contains(e.target as Node)) close(); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("focusin", onOutside);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("focusin", onOutside);
    };
  }, []);

  return (
    <details ref={ref} className="lg:hidden">
      <summary className="relative z-10 flex h-12 min-w-28 cursor-pointer list-none items-center justify-center rounded-full px-7 text-lg font-semibold hover:bg-white/15 [&::-webkit-details-marker]:hidden">
        {button}
      </summary>
      <nav aria-label={label} className="fixed inset-x-3 bottom-24 max-h-[calc(100svh-7.5rem)] overflow-y-auto rounded-[2rem] bg-nav p-3">
        <ul>
          {items.map((i) => (
            <li key={i.href}>
              <Link
                href={i.href}
                onClick={close}
                aria-current={current(i.href) ? "page" : undefined}
                className="block rounded-[1.5rem] px-5 py-2.5 text-2xl font-bold -outline-offset-4! hover:bg-white/15 aria-[current=page]:bg-brand"
              >
                {i.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </details>
  );
}
