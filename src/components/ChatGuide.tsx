"use client";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import promesIcon from "../../public/images/brand/promes-icon.png";
import { tr } from "@/lib/i18n";
import { ChatInput, ChatNote, ChatTalk, useChat } from "./ChatTalk";

/**
 * ปุ่มถามตอบมุมขวาล่าง
 * หน้าแรก: ซ่อนไว้ตอนเห็นหน้าจอถามตอบ (ChatHome) เลื่อนพ้นแล้วจึงขึ้น กดแล้วพากลับไปหน้าจอนั้น
 * หน้าอื่น: กดแล้วเปิดหน้าต่างถามตอบ
 */
export function ChatGuide() {
  const { lang } = useChat();
  const t = tr(lang);
  const path = usePathname();
  const home = path === "/" || path === "/en";
  const [open, setOpen] = useState(false);
  const [inView, setInView] = useState(true);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpen(false);
    const chat = home && document.getElementById("chat");
    if (!chat) return;
    const seen = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "-25% 0px 0px" });
    seen.observe(chat);
    return () => { seen.disconnect(); setInView(true); };
  }, [home]);

  const close = () => { setOpen(false); button.current?.focus(); };
  const title = t("ถามเรื่อง Promes", "Ask about Promes");

  return (
    <>
      <button ref={button} type="button" hidden={home && inView} aria-label={title}
        aria-expanded={home ? undefined : open} aria-controls={home ? undefined : "chat-guide"}
        onClick={() => {
          if (home) {
            window.scrollTo({ top: 0 });
            document.querySelector<HTMLElement>("#chat [role=log]")?.focus({ preventScroll: true });
          } else if (open) close();
          else {
            setOpen(true);
            requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>("[role=log]")?.focus({ preventScroll: true }));
          }
        }}
        className="on-dark fixed bottom-4 right-3 z-30 flex h-15 min-w-15 cursor-pointer items-center justify-center gap-2.5 rounded-full bg-nav text-lg font-semibold text-white shadow-[0_8px_30px_rgb(0_0_0/0.3)] ring-1 ring-white/20 transition-colors hover:bg-brand max-[23.75rem]:bottom-24 sm:bottom-6 sm:right-6 2xl:px-6">
        <svg aria-hidden viewBox="0 0 24 24" className="size-7 text-sky" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d={open ? "M6 6l12 12M18 6L6 18" : "M4 5h16v11H10l-5 4v-4H4zM8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01"} />
        </svg>
        <span className="max-2xl:hidden">{title}</span>
      </button>

      {!home && (
        <div ref={panel} id="chat-guide" role="dialog" aria-modal="false" aria-labelledby="chat-title" hidden={!open}
          onKeyDown={(e) => { if (e.key === "Escape") close(); }}
          className="chat-panel on-dark fixed inset-x-3 bottom-24 z-30 overflow-hidden rounded-[1.75rem] bg-nav text-white shadow-[0_16px_60px_rgb(0_0_0/0.45)] ring-1 ring-sky/50 sm:left-auto sm:right-6 sm:w-[24rem]">
          <div className="flex max-h-[min(40rem,calc(100svh-7.5rem))] flex-col">
            <div className="flex items-center gap-3 border-b border-white/20 py-3 pl-4 pr-2">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white"><Image src={promesIcon} alt="" className="h-7 w-auto" sizes="24px" /></span>
              <h2 id="chat-title" className="text-lg font-bold leading-tight">{title}</h2>
              <button type="button" onClick={close} aria-label={t("ปิดหน้าต่างถามตอบ", "Close Q&A")}
                className="ml-auto grid size-11 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-white/15">
                <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </div>
            <ChatTalk onLeave={() => setOpen(false)} className="overscroll-contain p-4" />
            <div className="border-t border-white/20 px-3 pb-2.5 pt-3 text-sm text-white/80">
              <ChatInput />
              <p className="px-1.5 pt-2"><ChatNote /></p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
