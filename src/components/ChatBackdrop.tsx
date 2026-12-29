import { getImageProps } from "next/image";
import tall from "../../public/images/headers/chat-tall.webp";
import wide from "../../public/images/headers/chat-wide.webp";

/** พื้นหลังหน้าจอถามตอบ: แท่นวงแหวนแสงด้านล่าง กล่องถามตอบลอยสองข้าง ตรงกลางโล่งไว้วางข้อความ ขอบล่างไล่สีต่อกับ Hero (สร้างด้วย docs/art/chat.cpp) */
export function ChatBackdrop() {
  const common = { alt: "", sizes: "100vw" } as const;
  const { props: { srcSet: wideSet } } = getImageProps({ ...common, src: wide });
  const { props: { srcSet: tallSet, ...img } } = getImageProps({ ...common, src: tall, loading: "eager", fetchPriority: "high" });
  return (
    <>
      <picture>
        <source media="(min-aspect-ratio: 3/5)" srcSet={wideSet} sizes="(min-aspect-ratio: 8/5) 100vw, 160vh" />
        <source srcSet={tallSet} sizes="100vw" />
        <img {...img} decoding="sync" className="absolute inset-0 -z-20 size-full object-cover object-bottom" />
      </picture>
      <div aria-hidden="true" className="chat-shade absolute inset-0 -z-10" />
    </>
  );
}
