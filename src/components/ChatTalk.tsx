"use client";
import Link from "next/link";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { match } from "@/lib/chat-match";
import type { ChatContent } from "@/lib/content";
import { href, tr, type Lang } from "@/lib/i18n";

/** หนึ่งคำถาม: item = ลำดับเรื่องใน chat.items (-1 = นอกเนื้อหา), typed = พิมพ์เอง */
type Turn = { text: string; item: number; typed: boolean };
type Chat = {
  lang: Lang; chat: ChatContent; turns: Turn[]; typing: boolean;
  pick: (i: number) => void; type: (text: string) => void; restart: () => void;
  /** ให้ช่องพิมพ์รับโฟกัสต่อหลังส่งคำถาม */
  refocus: React.RefObject<boolean>;
};
const ChatContext = createContext<Chat | null>(null);

export const useChat = () => {
  const c = useContext(ChatContext);
  if (!c) throw new Error("ต้องอยู่ใน ChatProvider");
  return c;
};

/** เก็บบทสนทนาไว้ที่เดียว หน้าจอแรกของเว็บ (ChatHome) กับหน้าต่างในหน้าอื่น (ChatGuide) จึงคุยต่อกันได้ */
export function ChatProvider({ lang, chat, children }: { lang: Lang; chat: ChatContent; children: React.ReactNode }) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [typing, setTyping] = useState(false);
  const refocus = useRef(false);
  useEffect(() => {
    if (!typing) return;
    const timer = setTimeout(() => setTyping(false), 650);
    return () => clearTimeout(timer);
  }, [typing, turns]);
  const add = (turn: Turn) => { setTurns((a) => [...a, turn]); setTyping(true); };
  const pick = (i: number) => add({ text: chat.items[i].q, item: i, typed: false });
  const type = (text: string) => add({ text, item: match(text, chat.items), typed: true });
  const restart = () => { setTurns([]); setTyping(false); };
  return <ChatContext value={{ lang, chat, turns, typing, pick, type, restart, refocus }}>{children}</ChatContext>;
}

const linkStyle = "inline-flex min-h-11 items-center font-bold text-sky underline underline-offset-4 hover:text-white";

/**
 * บทสนทนา: พิมพ์ถามได้ หรือเลือกคำถามแนะนำ ตอบจากเนื้อหาใน content/chat/{th,en}.md เท่านั้น
 * ไม่ได้ต่อกับ AI และไม่ส่งข้อความออกจากเบราว์เซอร์ (วิธีจับคู่อยู่ที่ src/lib/chat-match.ts)
 * intro = สิ่งที่แสดงแทนคำทักทายก่อนถามข้อแรก (หน้าจอแรกของเว็บ: ช่องพิมพ์และคำถามเรียงกลางจอ)
 */
export function ChatTalk({ intro, onLeave, className = "" }: { intro?: React.ReactNode; onLeave?: () => void; className?: string }) {
  const { lang, chat, turns, typing, pick } = useChat();
  const t = tr(lang);
  const log = useRef<HTMLDivElement>(null);
  const last = useRef<HTMLParagraphElement>(null);
  const start = intro && turns.length === 0;

  // เลื่อนให้คำถามล่าสุดอยู่บนสุด จะได้อ่านคำตอบตั้งแต่ต้น
  useEffect(() => {
    if (log.current) log.current.scrollTop = last.current ? last.current.offsetTop - 16 : 0;
  }, [turns, typing]);

  // ปุ่มที่กดจะหายไป จึงย้ายโฟกัสมาที่บทสนทนา
  const focus = () => log.current?.focus({ preventScroll: true });
  // คำถามแนะนำที่ยังไม่ได้ถาม แสดงทีละ 4 ข้อ ข้อถัดไปขึ้นมาแทนเมื่อถามไปแล้ว
  const asked = new Set(turns.map((x) => x.item));
  const rest = chat.items.map((x, i) => (x.suggest && !asked.has(i) ? i : -1)).filter((i) => i >= 0).slice(0, 4);
  const bot = "chat-line max-w-[92%] rounded-[1.25rem] rounded-bl-md bg-[#0b2745] px-4 py-3";
  const chip = "min-h-11 cursor-pointer rounded-[1.375rem] border border-white/30 bg-[#041a36]/70 px-4 py-2 text-left font-medium text-white transition-colors hover:bg-sky hover:text-heading";

  return (
    <div ref={log} tabIndex={start ? -1 : 0} role="log" aria-label={t("บทสนทนา", "Conversation")}
      className={`relative flex min-h-0 flex-col gap-3 -outline-offset-4! ${start ? "items-center" : "items-start overflow-y-auto"} ${className}`}>
      {start ? intro : <p className={bot}>{chat.greeting}</p>}
      {turns.map((turn, n) => {
        const x = turn.item < 0 ? null : chat.items[turn.item];
        const latest = n === turns.length - 1;
        return (
          <div key={n} className="flex w-full flex-col items-start gap-3">
            <p ref={latest ? last : undefined} className="chat-line max-w-[85%] self-end rounded-[1.25rem] rounded-br-md bg-sky px-4 py-2.5 font-semibold text-heading wrap-anywhere">{turn.text}</p>
            {latest && typing ? (
              <p className={`${bot} flex gap-1.5 py-4.5`}>
                <span className="sr-only">{t("กำลังตอบ", "Answering")}</span>
                {[0, 1, 2].map((d) => <span key={d} aria-hidden className="chat-dot size-2 rounded-full bg-sky" style={{ animationDelay: `${d * 0.15}s` }} />)}
              </p>
            ) : x ? (
              <div className={bot}>
                {/* พิมพ์เอง: บอกว่าเข้าใจเป็นเรื่องไหน */}
                {turn.typed && x.keys.length > 0 && x.links && <p className="mb-0.5 text-base font-semibold text-sky">{x.q}</p>}
                <p>{x.a}</p>
                {x.list && <ul className="mt-2 list-disc space-y-0.5 pl-5 marker:text-sky">{x.list.map((l) => <li key={l}>{l}</li>)}</ul>}
                {x.links && (
                  <p className="mt-1.5 flex flex-wrap gap-x-5">
                    {x.links.map((l) => <Link key={l.path} href={href(lang, l.path)} onClick={onLeave} className={linkStyle}>{l.label} →</Link>)}
                  </p>
                )}
              </div>
            ) : (
              <div className={bot}>
                <p>{chat.outside}</p>
                <p className="mt-1.5"><Link href={href(lang, "/contact")} onClick={onLeave} className={linkStyle}>{t("ถามทีม Promes", "Ask the Promes team")} →</Link></p>
              </div>
            )}
          </div>
        );
      })}

      {!typing && rest.length > 0 && (
        <ul className={`flex w-full gap-1.5 pt-1 ${intro ? "flex-wrap sm:gap-2.5" : "flex-col items-start"} ${start ? "justify-center" : "chat-line"}`} aria-label={t("คำถามแนะนำ", "Suggested questions")}>
          {rest.map((i) => <li key={i}><button type="button" onClick={() => { pick(i); focus(); }} className={chip}>{chat.items[i].q}</button></li>)}
        </ul>
      )}
    </div>
  );
}

/** ช่องพิมพ์คำถาม (big = ช่องใหญ่สีขาวของหน้าจอแรก) */
export function ChatInput({ big, className = "" }: { big?: boolean; className?: string }) {
  const { lang, type, refocus } = useChat();
  const t = tr(lang);
  const [text, setText] = useState("");
  const input = useRef<HTMLInputElement>(null);
  // หน้าจอแรกย้ายช่องพิมพ์ลงด้านล่างเมื่อเริ่มคุย จึงโฟกัสให้ใหม่ พิมพ์ต่อได้ทันที
  useEffect(() => {
    if (refocus.current) input.current?.focus({ preventScroll: true });
    refocus.current = false;
  }, [refocus]);

  return (
    <form className={`relative w-full ${className}`}
      onSubmit={(e) => {
        e.preventDefault();
        const question = text.trim();
        if (!question) return input.current?.focus();
        // จอสัมผัส: เก็บแป้นพิมพ์ลงเพื่อให้เห็นคำตอบ
        if (matchMedia("(pointer: coarse)").matches) input.current?.blur();
        else refocus.current = true;
        type(question);
        setText("");
      }}>
      <input ref={input} value={text} onChange={(e) => setText(e.target.value)} maxLength={200} autoComplete="off" enterKeyHint="send"
        aria-label={t("พิมพ์คำถามเกี่ยวกับ Promes", "Type a question about Promes")} placeholder={t("พิมพ์คำถาม", "Type a question")}
        className={`w-full rounded-full border text-lg ${big ? "h-15 border-white bg-white pl-6 pr-17 text-heading shadow-[0_0_3.5rem_rgb(56_160_230/0.45)] placeholder:text-ink sm:h-17 sm:pl-8 sm:text-xl" : "h-14 border-sky/80 bg-[#041a36] pl-5 pr-15 text-white placeholder:text-white/75"}`} />
      <button aria-label={t("ส่งคำถาม", "Send question")}
        className={`absolute top-1/2 grid -translate-y-1/2 cursor-pointer place-items-center rounded-full transition-colors ${big ? "right-2 size-11 bg-heading text-white hover:bg-brand sm:size-13" : "right-1.5 size-11 bg-sky text-heading hover:bg-white"}`}>
        <svg aria-hidden viewBox="0 0 24 24" className="size-5.5" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M5.5 11.5L12 5l6.5 6.5" /></svg>
      </button>
    </form>
  );
}

/** บรรทัดใต้ช่องพิมพ์: ขอบเขตคำตอบ และปุ่มเริ่มใหม่เมื่อคุยไปแล้ว */
export function ChatNote() {
  const { lang, turns, restart } = useChat();
  const t = tr(lang);
  return (
    <>
      <span>{t("ตอบจากเนื้อหาบนเว็บไซต์ Promes", "Answers come from the Promes website")}</span>
      {turns.length > 0 && <button type="button" onClick={restart} className="ml-3 min-h-8 cursor-pointer font-semibold text-sky underline underline-offset-4 hover:text-white">{t("เริ่มใหม่", "Start over")}</button>}
    </>
  );
}
