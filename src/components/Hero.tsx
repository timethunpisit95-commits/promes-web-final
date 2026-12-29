import { getImageProps } from "next/image";
import Link from "next/link";
import tall from "../../public/images/home/hero-tall.webp";
import wide from "../../public/images/home/hero-wide.webp";

/** ฉากเปิดหน้าแรก: เต็มจอ ข้อความใหญ่อยู่กลาง พื้นหลังเป็นภาพเอกสารเข้าชิป AI แล้วออกมาเป็น dashboard และแชท (สร้างด้วย docs/hero-render/ai-chip.cpp) */
export function Hero({
  eyebrow, title, subtitle, primary, secondary,
}: {
  eyebrow?: string; title: React.ReactNode; subtitle: string;
  primary: { label: string; href: string }; secondary: { label: string; href: string };
}) {
  const common = { alt: "", sizes: "100vw" } as const;
  const { props: { srcSet: wideSet } } = getImageProps({ ...common, src: wide });
  const { props: { srcSet: tallSet, ...img } } = getImageProps({ ...common, src: tall, loading: "lazy" });
  return (
    <section aria-labelledby="hero-title" className="hero on-dark relative isolate flex min-h-svh flex-col justify-center overflow-hidden bg-[#021230] pb-32 pt-28 text-white">
      <picture>
        <source media="(min-aspect-ratio: 3/5)" srcSet={wideSet} sizes="(min-aspect-ratio: 16/9) 100vw, 178vh" />
        <source srcSet={tallSet} sizes="100vw" />
        <img {...img} decoding="sync" className="absolute inset-0 -z-10 size-full object-cover object-bottom" />
      </picture>
      {/* เงามืดหลังข้อความ ให้ตัวหนังสือสีขาวอ่านชัด */}
      <div aria-hidden="true" className="hero-shade absolute inset-0 -z-10" />
      {/* ขอบบนไล่สีต่อจากหน้าจอถามตอบ */}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-[45svh] bg-linear-to-b from-[#04142c] to-transparent" />
      <div className="container-x text-center max-md:pb-[34vw]">
        {eyebrow && <p className="mb-5 text-lg font-semibold sm:text-xl">{eyebrow}</p>}
        <h1 id="hero-title" className="text-5xl font-bold leading-[1.2] sm:text-6xl lg:text-7xl lg:leading-[1.15] 2xl:text-8xl 2xl:leading-[1.15]">{title}</h1>
        <p className="mx-auto mt-6 max-w-2xl text-balance text-xl sm:text-2xl">{subtitle}</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link href={primary.href} className="btn min-h-13 rounded-full bg-white px-7 text-heading hover:bg-sky">{primary.label}</Link>
          <Link href={secondary.href} className="btn min-h-13 rounded-full border-white px-7 text-white hover:bg-white hover:text-heading">{secondary.label}</Link>
        </div>
      </div>
    </section>
  );
}
