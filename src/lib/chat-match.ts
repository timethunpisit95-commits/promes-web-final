/**
 * จับคู่สิ่งที่ผู้ใช้พิมพ์กับเรื่องใน content/chat/{th,en}.md ทำงานในเบราว์เซอร์ ไม่ใช้ AI และไม่ส่งข้อความออกไปไหน
 * 1. พบ keys (คำเฉพาะของเรื่อง)                         → ตอบ
 * 2. พบ hints (คำกว้างๆ) และพูดถึง Promes/Dify/หน่วยงาน   → ตอบ
 * 3. พบ hints และแทบไม่มีคำอื่นเหลือ เช่น "ราคาเท่าไหร่ครับ" → ตอบ ("ราคาทองวันนี้" เหลือ "ทองวันนี้" จึงไม่ตอบ)
 * ไม่เข้าข้อไหนเลย = นอกเนื้อหา (คืน -1) ถ้าพบหลายเรื่อง เลือกเรื่องที่ตรงกับคำยาวที่สุด
 */
export type Topic = { q: string; keys: string[]; hints: string[] };

/** ชื่อที่บอกว่าถามเรื่องของเรา แต่ยังไม่บอกว่าถามอะไร จึงให้คะแนนน้อยกว่าคำเฉพาะเรื่อง */
const context = ["promes", "โพรมิส", "พรอมิส", "โปรเมส", "dify", "ดิฟาย", "ดีฟาย", "หน่วยงาน", "โครงการ", "บริษัทคุณ", "บริษัทนี้", "ของคุณ", "ทางบริษัท", "your company", "your team", "your system", "ai", "เอไอ", "agency", "project"];

/** คำที่ไม่เปลี่ยนเรื่องของคำถาม */
const filler = [
  ..."ครับผม ครับ คับ ค่ะ คะ นะ จ้า จ๊ะ หน่อย บ้าง ไหม มั้ย มั๊ย ไม๊ หรือเปล่า รึเปล่า หรือไม่ หรือ อะไร ยังไง อย่างไร เท่าไหร่ เท่าไร ที่ไหน ไหน ใคร เมื่อไหร่ ทำไม แบบไหน กี่ อยากทราบ อยากรู้ อยากได้ อยาก ต้องการ สอบถาม ขอถาม ขอข้อมูล ข้อมูล รายละเอียด ช่วย บอก อธิบาย แนะนำ เรื่อง เกี่ยวกับ เกี่ยว กับ คือ เป็น มี ของ ที่ ได้ ให้ ใช้ ทำ ดู ขอ ถาม ตอบ และ แล้ว ไป มา จะ ต้อง ควร สามารถ ว่า นี้ นั้น ใน จาก บน ด้วย เลย ทั้งหมด หลัก ปัจจุบัน ตอนนี้ เล่า ฟัง คุณ เรา ผม ฉัน ดิฉัน หนู พี่ ทาง ทีม บริษัท ระบบ บริการ โครงการ หน่วยงาน งาน ขาย ถ้า สนใจ".split(" "),
  ..."a an the is are am was do does did can could would will you your yours we our us i me my it its this that these those of for to in on at with and or about what which who whom how when where why any some have has get got give take tell explain show know want need like please there be if more much many offer provide use using promes company thailand".split(" "),
];

const thai = /[\u0e00-\u0e7f]/;
const clean = (s: string) => s.normalize("NFC").toLowerCase().replace(/\u0e4d\u0e32/g, "\u0e33").replace(/[’'\u0e46]/g, "");
/** ตัดวรรณยุกต์ ไม้ไต่คู้ การันต์ เพื่อให้คำที่สะกดต่างกันเล็กน้อยยังตรงกัน */
const fold = (s: string) => clean(s).replace(/[\u0e47-\u0e4c]/g, "");
/** ข้อความไทยติดกันไม่มีเว้นวรรค แต่คำอังกฤษหรือตัวเลขที่คั่นอยู่ยังนับเป็นช่องว่าง */
const thaiOnly = (s: string) => s.replace(/[a-z\d]+/g, "|").replace(/[^\u0e00-\u0e7f|]+/g, "");
const split = (s: string) => ({ words: fold(s).match(/[a-z]+|\d+/g) ?? [], text: thaiOnly(fold(s)), exact: thaiOnly(clean(s)) });

/** จำนวนตัวที่ต่างกันน้อยที่สุดระหว่าง key กับส่วนใดส่วนหนึ่งของ text (whole = ต้องเทียบทั้งคำ) สลับตัวติดกันนับเป็น 1 */
function distance(key: string, text: string, whole: boolean): number {
  let before: number[] = [];
  let row = Array.from({ length: text.length + 1 }, (_, j) => (whole ? j : 0));
  for (let i = 1; i <= key.length; i++) {
    const next = [i];
    for (let j = 1; j <= text.length; j++) {
      next[j] = Math.min(row[j - 1] + (key[i - 1] === text[j - 1] ? 0 : 1), row[j] + 1, next[j - 1] + 1);
      if (i > 1 && j > 1 && key[i - 1] === text[j - 2] && key[i - 2] === text[j - 1]) next[j] = Math.min(next[j], before[j - 2] + 1);
    }
    before = row;
    row = next;
  }
  return whole ? row[text.length] : Math.min(...row);
}

type Input = ReturnType<typeof split>;
function hasPart(part: string, input: Input, loose: boolean): boolean {
  // คำสั้นต้องตรงทั้งวรรณยุกต์ ไม่อย่างนั้น "ข่าว" จะตรงกับ "ข้าว"
  if (thai.test(part))
    return (fold(part).length <= 4 ? input.exact.includes(part) : input.text.includes(fold(part))) || (loose && fold(part).length >= 7 && input.text.split("|").some((x) => distance(fold(part), x, false) <= (fold(part).length >= 11 ? 2 : 1)));
  return input.words.some((w) =>
    w === part || w === `${part}s` || (part.length >= 6 && w.startsWith(part)) ||
    (loose && part.length >= 5 && w[0] === part[0] && distance(part, w, true) <= (part.length >= 9 ? 2 : 1)));
}

/** แยกคำค้นเป็นส่วนๆ ต้องพบครบทุกส่วน */
const parts = (key: string) => clean(key).match(/[a-z]+|\d+|[\u0e00-\u0e7f]+/g) ?? [];
const has = (key: string, input: Input, loose = false) => {
  const p = parts(key);
  return p.length > 0 && p.every((x) => hasPart(x, input, loose));
};
const size = (key: string) => fold(parts(key).join("")).length;

const fillerThai = filler.filter((w) => thai.test(w)).map(fold).sort((a, b) => b.length - a.length);
const fillerWords = new Set(filler.filter((w) => !thai.test(w)));

/** จำนวนตัวอักษรที่เหลือ เมื่อตัดคำที่พบและคำทั่วไปออก */
function leftover(input: Input, found: string[]): number {
  const cut = found.flatMap(parts).map(fold);
  let text = input.text;
  for (const w of [...cut.filter((x) => thai.test(x)).sort((a, b) => b.length - a.length), ...fillerThai]) text = text.split(w).join(" ");
  const words = input.words.filter((w) => !fillerWords.has(w) && !cut.some((c) => !thai.test(c) && (w === c || w === `${c}s` || (c.length >= 6 && w.startsWith(c)))));
  return text.replace(/[ |]/g, "").length + words.join("").length;
}

const isContext = new Set(context.map(fold));

export function match(question: string, topics: Topic[]): number {
  const folded = fold(question);
  const input = split(question);
  if (!input.text.replace(/\|/g, "") && !input.words.length) return -1;
  const same = topics.findIndex((t) => fold(t.q).replace(/\s|[?.]/g, "") === folded.replace(/\s|[?.]/g, ""));
  if (same >= 0) return same;

  const ours = context.some((c) => has(c, input));
  // รอบแรกเทียบแบบตรงตัว ถ้าไม่พบเลยจึงยอมให้สะกดผิดเล็กน้อย
  for (const loose of [false, true]) {
    let best = -1, score = 0;
    topics.forEach((t, i) => {
      const keys = t.keys.filter((k) => has(k, input, loose));
      const hints = t.hints.filter((h) => has(h, input, loose) && !(loose && has(h, input)));
      const long = (l: string[]) => Math.max(0, ...l.map(size));
      const strong = long(keys.filter((k) => !isContext.has(fold(k))));
      const hint = long(hints.filter((h) => !isContext.has(fold(h))));
      const s = strong ? 200 + strong
        : hint && ours ? 100 + hint
        : keys.length ? 50 + long(keys)
        : hints.length && (loose ? leftover(input, []) <= long(hints) + 1 : leftover(input, hints) <= 2) ? long(hints)
        : 0;
      if (s > score) { best = i; score = s; }
    });
    if (best >= 0) return best;
  }
  return -1;
}
