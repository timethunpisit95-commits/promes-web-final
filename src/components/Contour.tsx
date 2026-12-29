/** เส้นโค้งซ้อนกัน 40 เส้น ในกรอบ 1440 x 900 (ใช้กับภาพแชร์ลิงก์ og.png ด้วย) */
export const contourPath = (seed: number) =>
  Array.from({ length: 40 }, (_, i) => {
    const t = i / 40;
    const points = Array.from({ length: 25 }, (_, k) => {
      const u = k / 24;
      const y = 120 + t * 760 - 260 * Math.sin(u * 2.6 + seed) * (0.35 + t) + 70 * Math.sin(u * 6 + t * 2.4 + seed);
      return `${k * 60} ${Math.round(y)}`;
    });
    return `M${points.join("L")}`;
  }).join("");

/** ลายเส้นโค้งซ้อนกันเป็นพื้นหลัง (วางใน element ที่เป็น relative isolate) สีตาม text-* ที่ส่งมา */
export function Contour({ className = "text-sky/40", seed = 0.4 }: { className?: string; seed?: number }) {
  return (
    <svg aria-hidden viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" className={`absolute inset-0 -z-10 size-full ${className}`}>
      <path d={contourPath(seed)} fill="none" stroke="currentColor" />
    </svg>
  );
}
