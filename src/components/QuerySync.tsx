"use client";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";

/** แจ้งค่าใน URL (เช่น ?topic=dify) ทั้งตอนเปิดหน้า และตอนกดลิงก์ในเมนูขณะอยู่หน้านั้นแล้ว */
export function QuerySync({ onChange }: { onChange: (q: URLSearchParams) => void }) {
  return <Suspense fallback={null}><Reader onChange={onChange} /></Suspense>;
}

function Reader({ onChange }: { onChange: (q: URLSearchParams) => void }) {
  const query = useSearchParams()?.toString() ?? "";
  // อ่านใหม่เฉพาะเมื่อ URL เปลี่ยน ไม่ทับสิ่งที่ผู้ใช้เลือกเอง
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => onChange(new URLSearchParams(query)), [query]);
  return null;
}
