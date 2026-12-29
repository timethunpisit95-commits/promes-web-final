import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import type { Lang } from "./i18n";

export type Collection = "solutions" | "case-studies" | "news" | "careers";

export type Entry = {
  slug: string;
  title: string;
  summary: string;
  date: string;
  tags: string[];
  cover?: string;
  order?: number;
  body: string;
  /** case studies */
  agency?: string;
  agencyType?: string;
  solution?: string;
  duration?: string;
  /** news: activity | article | press */
  category?: string;
  /** news: คำบรรยายภาพหน้าปก สถานที่ ผู้จัด และภาพเพิ่มเติม */
  coverAlt?: string;
  /** สัดส่วนภาพหน้าปก กว้าง / สูง (ไม่ใส่ = 4 / 3) */
  coverRatio?: string;
  place?: string;
  host?: string;
  gallery?: { src: string; alt: string }[];
};

const root = path.join(process.cwd(), "content");

export function getAll(col: Collection, lang: Lang): Entry[] {
  const dir = path.join(root, col, lang);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => {
      const { data, content } = matter(fs.readFileSync(path.join(dir, f), "utf8"));
      return {
        ...data,
        slug: f.replace(/\.mdx$/, ""),
        title: String(data.title ?? ""),
        summary: String(data.summary ?? ""),
        date: data.date ? String(data.date) : "",
        tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
        body: content,
      } as Entry;
    })
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || b.date.localeCompare(a.date));
}

export function getOne(col: Collection, lang: Lang, slug: string): Entry | undefined {
  return getAll(col, lang).find((e) => e.slug === slug);
}

/** แสดงวันที่ตามภาษา เช่น 5 ก.พ. 2568 / 5 Feb 2025 (ว่างถ้าไม่มีวันที่) */
export function formatDate(date: string, lang: Lang, month: "short" | "long" = "short") {
  if (!date) return "";
  const d = new Date(`${date}T00:00:00`);
  if (Number.isNaN(d.getTime())) return date;
  return d.toLocaleDateString(lang === "th" ? "th-TH" : "en-GB", { day: "numeric", month, year: "numeric" });
}

/** แยกเนื้อหา MDX เป็นหัวข้อตาม "## " เพื่อจัดเป็นแถว หัวข้ออยู่ซ้าย เนื้อหาอยู่ขวา */
export function splitSections(body: string) {
  const [lead, ...rest] = body.split(/^## +/m);
  return {
    lead: lead.trim(),
    sections: rest.map((part) => {
      const [title, ...lines] = part.split("\n");
      return { title: title.trim(), body: lines.join("\n").trim() };
    }),
  };
}

/** ขั้นตอนการทำงานในหน้าแรก แก้ข้อความได้ที่ content/process/th.md และ en.md */
/** icon = เส้นไอคอนที่ใช้แทนเลขขั้น, note = ข้อความต่อท้ายรายการ (ใช้กับบริการรอบ Dify) */
export type ProcessStep = { name: string; short: string; points: string[]; result?: string; icon?: string; note?: string };

export function getProcess(lang: Lang): ProcessStep[] {
  return matter(fs.readFileSync(path.join(root, "process", `${lang}.md`), "utf8")).data.steps;
}

/** ถามตอบเกี่ยวกับ Promes (ChatTalk.tsx) แก้คำถาม คำตอบ และคำที่ใช้จับคู่ได้ที่ content/chat/th.md และ en.md */
export type ChatItem = { id: string; suggest?: boolean; q: string; a: string; keys: string[]; hints: string[]; list?: string[]; links?: { label: string; path: string }[] };
export type ChatContent = { title: string; hint: string; greeting: string; outside: string; items: ChatItem[] };

export function getChat(lang: Lang): ChatContent {
  const read = (l: Lang) => matter(fs.readFileSync(path.join(root, "chat", `${l}.md`), "utf8")).data as ChatContent;
  const { title, hint, greeting, outside, items } = read(lang);
  // รวมคำของทั้งสองภาษา พิมพ์ภาษาไหนก็จับคู่ได้ คำตอบเป็นภาษาของหน้าที่เปิดอยู่
  const other = new Map(read(lang === "th" ? "en" : "th").items.map((x) => [x.id, x]));
  const both = (id: string, k: "keys" | "hints", own?: string[]) => [...new Set([...(own ?? []), ...(other.get(id)?.[k] ?? [])])];
  return { title, hint, greeting, outside, items: items.map((x) => ({ ...x, keys: both(x.id, "keys", x.keys), hints: both(x.id, "hints", x.hints) })) };
}
