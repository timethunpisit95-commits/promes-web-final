import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";

// ภาพ Open Graph (1200x630) สร้างครั้งเดียวตอน build ใช้เป็นภาพตัวอย่างเวลาแชร์ลิงก์
// ใช้ข้อความอังกฤษเพราะฟอนต์เริ่มต้นของ next/og ไม่มีตัวอักษรไทย
// [TODO: เปลี่ยนเป็นภาพตามแบรนด์เมื่อได้โลโก้ต้นฉบับและ brand guideline]
export const dynamic = "force-static";

const data = (type: string, file: Buffer) => `data:image/${type};base64,${file.toString("base64")}`;

export function GET() {
  const icon = data("png", fs.readFileSync(path.join(process.cwd(), "public/images/brand/promes-icon.png")));
  const background = data("jpeg", fs.readFileSync(path.join(process.cwd(), "src/app/og.png/background.jpg")));
  return new ImageResponse(
    (
      // ฉากเดียวกับหน้าแรก: ภาพชิป AI เป็นพื้นหลัง โลโก้ในกรอบขาว ข้อความอยู่กลาง
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", background: "#021230", color: "#ffffff", position: "relative" }}>
        {/* eslint-disable @next/next/no-img-element */}
        <img src={background} width={1200} height={630} alt="" style={{ position: "absolute", left: 0, top: 0 }} />
        <div style={{ position: "absolute", left: 0, top: 0, width: 1200, height: 630, backgroundImage: "linear-gradient(rgba(0,14,34,0.72), rgba(0,14,34,0.62) 70%, rgba(0,14,34,0))" }} />
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 48, padding: "10px 32px", borderRadius: 60, background: "#ffffff", color: "#000000", fontSize: 40, fontWeight: 700 }}>
          <img src={icon} height={52} alt="" />
          Promes
        </div>
        <div style={{ marginTop: 44, width: 1020, textAlign: "center", justifyContent: "center", fontSize: 84, fontWeight: 700, lineHeight: 1.12 }}>AI Solutions for Thai Government Agencies</div>
        <div style={{ marginTop: 26, fontSize: 35 }}>From consulting to production, built on Dify</div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
