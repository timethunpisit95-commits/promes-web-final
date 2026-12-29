/**
 * แถบภาพสามมิติเต็มความกว้างจอ ตัวหนังสือขาวทับ (เงามืดอยู่ที่ .picture-text ใน globals.css)
 * จอคอม: ใช้ <src>-wide.webp วัตถุอยู่ขวา ข้อความซ้าย / มือถือ: ใช้ <src>-tall.webp วัตถุอยู่บน ข้อความล่าง
 * compact = เตี้ยกว่าปกติ ให้เห็นเนื้อหาด้านล่างด้วย (หัวของหน้าเมนู) / soft = เงาหลังข้อความแคบลง ให้เห็นวัตถุชัด
 */
export function PictureBand({ as: Tag = "header", id, labelledBy, src, compact, soft = compact, children }: {
  as?: "header" | "section"; id?: string; labelledBy?: string; src: string; compact?: boolean; soft?: boolean; children: React.ReactNode;
}) {
  const first = Tag === "header";
  return (
    <Tag id={id} aria-labelledby={labelledBy} className={`on-dark relative isolate flex overflow-hidden text-white max-lg:items-end lg:items-center bg-heading ${compact ? "lg:min-h-[min(36rem,84svh)]" : "min-h-[min(44rem,100svh)] lg:min-h-[min(46rem,100svh)]"}`}>
      <picture className="absolute inset-0 -z-20">
        <source media="(min-width: 64rem)" srcSet={`${src}-wide.webp`} width={2000} height={834} />
        {/* eslint-disable-next-line @next/next/no-img-element -- เลือกภาพตามสัดส่วนจอ */}
        <img src={`${src}-tall.webp`} alt="" width={800} height={1000} fetchPriority={first ? "high" : undefined} loading={first ? undefined : "lazy"} className="size-full object-cover max-lg:object-top lg:object-right" />
      </picture>
      <div className={`picture-text picture-text-side w-full px-(--gutter) pb-10 ${soft ? "picture-text-soft" : ""} ${compact ? "max-lg:mt-90" : "max-lg:mt-80"} sm:pb-14 lg:pb-16 lg:pr-0 ${first ? "lg:pt-(--top)" : "lg:pt-16"}`}>
        <div className="flex flex-col items-start lg:w-[calc(49vw-var(--gutter))]">{children}</div>
      </div>
    </Tag>
  );
}
