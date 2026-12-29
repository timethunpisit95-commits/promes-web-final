# Promes website — ฉบับ final

รวมจากสองแบบ: เมนูลอยด้านล่างและภาพเปิดหน้าแรกจาก `promes-web-3` ส่วนหน้าแรกตั้งแต่ Solutions ลงไปและหน้าอื่นทั้งหมดจาก `promes-web-4` หน้าจอแรกเป็นถามตอบเกี่ยวกับ Promes เลื่อนลงจึงเป็นหน้าเว็บ สีและระยะทั้งหมดอยู่ใน `src/app/globals.css`

Next.js (App Router) + TypeScript + Tailwind CSS, static (SSG), เนื้อหาเป็น MDX ใน `content/`, ไทยที่ `/` และอังกฤษที่ `/en`

```bash
npm install
cp .env.example .env.local
npm run dev
```

- โครงสร้างหน้าและเนื้อหา: `docs/site-brief.md`
- ข้อมูลที่ยังขาด: `docs/content-todo.md`
- หน้าแต่ละหน้าเขียนครั้งเดียวใน `src/views/` แล้ว `src/app/(th)` กับ `src/app/(en)/en` เรียกใช้พร้อมระบุภาษา
- เมนู: `nav` ใน `src/lib/i18n.ts` แสดงใน `src/components/FloatingNav.tsx`
- คำถาม คำตอบ และคำที่ใช้จับคู่ของถามตอบ: `content/chat/th.md` และ `en.md` (จับคู่ใน `src/lib/chat-match.ts` แสดงใน `src/components/ChatHome.tsx` และ `ChatGuide.tsx`)
