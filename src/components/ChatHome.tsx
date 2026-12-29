"use client";
import { ChatInput, ChatNote, ChatTalk, useChat } from "./ChatTalk";

/** หน้าจอแรกของเว็บ: ถามตอบเต็มจอ เลื่อนลงแล้วเป็นหน้าเว็บตามปกติ (พื้นหลังไล่สีต่อกับภาพเปิดใน Hero) */
export function ChatHome({ children }: { children?: React.ReactNode }) {
  const { lang, chat, turns } = useChat();
  const talking = turns.length > 0;
  return (
    <section id="chat" aria-labelledby="chat-home-title"
      className={`chat-home on-dark relative isolate flex flex-col items-center overflow-hidden bg-[#04142c] px-(--gutter) pt-22 sm:pt-24 text-white ${talking ? "h-svh min-h-[36rem]" : `min-h-[max(100svh,49.5rem)] justify-center sm:min-h-svh ${lang === "en" ? "max-[22.4rem]:pt-38" : ""}`}`}>
      {children}
      {/* ระหว่างคุย หรี่เส้นแสงด้านล่างลง ไม่ให้แย่งสายตากับช่องพิมพ์ */}
      {talking && <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-linear-to-t from-[#04142c] via-[#04142c]/80 to-transparent" />}
      {/* จอคอม: ขนาดหัวข้อคิดจากขนาดภาพพื้นหลัง เพื่อไม่ให้ชนวัตถุสองข้าง */}
      <p id="chat-home-title" className={talking ? "sr-only" : `text-balance text-center font-bold leading-[1.25] sm:text-6xl lg:text-[clamp(3.75rem,min(7vw,max(5vw,8.9vh)-0.5rem),5.5rem)] lg:leading-[1.15] ${lang === "th" ? "text-4xl min-[22.5rem]:text-[2.75rem] min-[24rem]:text-5xl [@media(max-height:30rem)]:sm:text-[2.75rem]" : "text-[min(2.25rem,(100vw-2rem)/11)] sm:max-w-[max(62vw,96svh)] [@media(max-height:50rem)]:sm:text-[2.75rem]"}`}>{chat.title.replace("เกี่ยวกับ", "เกี่ยว\u2060กับ")}</p>
      <ChatTalk intro={
        <>
          <p className="mt-3 text-center text-xl sm:mt-5 sm:text-2xl">{chat.hint}</p>
          <ChatInput big className="mb-2 mt-4 max-w-3xl sm:mb-4 sm:mt-6" />
        </>
      }
        className={`w-full text-lg ${talking ? "max-w-3xl flex-1 px-1 py-4 sm:px-4" : "max-w-5xl"}`} />
      {talking && <ChatInput big className="mt-2 max-w-3xl" />}
      <p className={`px-2 text-center text-base text-white/85 ${talking ? "py-2" : "chat-note mb-2 mt-4 sm:mt-8"}`}>
        <ChatNote /> <span aria-hidden className="max-sm:hidden">·</span> <span className="whitespace-nowrap max-sm:block">{lang === "th" ? "เลื่อนลงเพื่อดูเว็บไซต์" : "Scroll down for the website"}</span>
      </p>
    </section>
  );
}
