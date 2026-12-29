"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { href, tr, type Lang } from "@/lib/i18n";

export const CONSENT_KEY = "promes-cookie-consent";
export const CONSENT_EVENT = "promes-consent";
/** เปิด banner อีกครั้งจากปุ่ม "ตั้งค่าคุกกี้" เพื่อเปลี่ยนหรือถอนความยินยอม */
export const OPEN_CONSENT_EVENT = "promes-open-consent";

export function readConsent(): "accepted" | "declined" | null {
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    return v === "accepted" || v === "declined" ? v : null;
  } catch {
    return null;
  }
}

/** ลบคุกกี้ของ Google Analytics เมื่อผู้ใช้ถอนความยินยอม */
function clearAnalyticsCookies() {
  const host = location.hostname;
  const domains = ["", host, `.${host}`, `.${host.split(".").slice(-2).join(".")}`];
  document.cookie.split(";").map((c) => c.split("=")[0].trim()).filter((n) => n.startsWith("_ga") || n === "_gid")
    .forEach((n) => domains.forEach((d) => {
      document.cookie = `${n}=; Max-Age=0; path=/${d ? `; domain=${d}` : ""}`;
    }));
}

type Choice = "accepted" | "declined";

export function CookieBanner({ lang }: { lang: Lang }) {
  const t = tr(lang);
  /** first = ถามครั้งแรก (ยังไม่เคยเลือก), settings = แผงตั้งค่าเมื่อเคยเลือกแล้ว */
  const [mode, setMode] = useState<"closed" | "first" | "settings">("closed");
  const [analytics, setAnalytics] = useState(false);
  const [pulse, setPulse] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (readConsent() === null) setMode("first");
    const reopen = () => {
      const c = readConsent();
      if (c === null) {
        setMode("first");
      } else {
        setAnalytics(c === "accepted");
        setMode("settings");
      }
      setPulse((n) => n + 1);
    };
    window.addEventListener(OPEN_CONSENT_EVENT, reopen);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, reopen);
  }, []);
  useEffect(() => {
    if (pulse) boxRef.current?.focus();
  }, [pulse]);
  useEffect(() => {
    if (mode !== "settings") return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMode("closed");
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode]);
  if (mode === "closed") return null;

  const save = (v: Choice) => {
    const before = readConsent();
    try { localStorage.setItem(CONSENT_KEY, v); } catch {}
    setMode("closed");
    if (before === "accepted" && v === "declined") {
      // สคริปต์ analytics โหลดไปแล้ว: ลบคุกกี้และโหลดหน้าใหม่เพื่อหยุดการเก็บข้อมูลทันที
      clearAnalyticsCookies();
      location.reload();
      return;
    }
    window.dispatchEvent(new Event(CONSENT_EVENT));
  };

  const policy = (
    <Link href={href(lang, "/cookie-policy")} className="font-semibold text-accent underline">
      {t("นโยบายคุกกี้", "cookie policy")}
    </Link>
  );

  if (mode === "settings") {
    return (
      <div ref={boxRef} tabIndex={-1} key={pulse} role="dialog" data-cookie aria-modal="false" aria-labelledby="cookie-settings-title"
        className="cookie-pulse fixed inset-x-3 bottom-24 z-50 max-h-[calc(100svh-7rem)] overflow-y-auto rounded-[1.5rem] border-2 border-heading bg-white text-base shadow-2xl outline-none sm:left-auto sm:right-6 sm:w-[27rem]">
        <div className="on-dark flex items-center justify-between gap-4 bg-heading px-6 py-3 text-white">
          <h2 id="cookie-settings-title" className="text-xl font-bold">{t("ตั้งค่าคุกกี้", "Cookie settings")}</h2>
          <button type="button" onClick={() => setMode("closed")} aria-label={t("ปิด", "Close")}
            className="-mr-3 grid size-11 shrink-0 place-items-center hover:text-sky">
            <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        <div className="px-6 pb-6">
        <ul className="divide-y divide-line border-b border-line">
          <li className="flex items-center justify-between gap-4 py-4">
            <div>
              <p className="font-bold text-heading">{t("คุกกี้ที่จำเป็น", "Necessary")}</p>
              <p className="mt-1 text-sm text-muted">{t("จำการตั้งค่านี้ไว้ ปิดไม่ได้", "Remembers this setting. Always on.")}</p>
            </div>
            <span className="shrink-0 text-sm font-semibold text-muted">{t("เปิดตลอด", "Always on")}</span>
          </li>
          <li className="flex items-center justify-between gap-4 py-4">
            <div>
              <p id="cookie-analytics-label" className="font-bold text-heading">{t("คุกกี้วิเคราะห์การใช้งาน", "Analytics")}</p>
              <p className="mt-1 text-sm text-muted">
                {analytics ? t("เปิดอยู่: เก็บสถิติการเข้าชม", "On: visit statistics are collected") : t("ปิดอยู่: ไม่เก็บสถิติการเข้าชม", "Off: no visit statistics are collected")}
              </p>
            </div>
            <button type="button" role="switch" aria-checked={analytics} aria-labelledby="cookie-analytics-label"
              onClick={() => setAnalytics((v) => !v)}
              className={`relative h-7 w-12 shrink-0 border-2 border-heading transition-colors ${analytics ? "bg-heading" : "bg-white"}`}>
              <span className={`absolute top-0.5 size-5 transition-all ${analytics ? "left-[calc(100%-1.375rem)] bg-sky" : "left-0.5 bg-heading"}`} />
            </button>
          </li>
        </ul>
        <p className="mt-4 text-sm">{t("อ่านรายละเอียดใน", "Details are in our")} {policy}</p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button type="button" onClick={() => setMode("closed")} className="btn-ghost rounded-full">{t("ยกเลิก", "Cancel")}</button>
          <button type="button" onClick={() => save(analytics ? "accepted" : "declined")} className="btn-primary rounded-full">{t("บันทึก", "Save")}</button>
        </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={boxRef} tabIndex={-1} key={pulse} role="dialog" data-cookie aria-live="polite" aria-labelledby="cookie-title"
      className={`cookie-first fixed inset-x-3 bottom-24 z-50 mx-auto max-w-5xl rounded-[1.5rem] border-2 border-heading bg-white px-5 py-4 text-base sm:px-7 shadow-2xl outline-none ${pulse ? "cookie-pulse" : ""}`}>
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-10">
        <div>
        <p id="cookie-title" className="text-lg font-bold text-heading">{t("การใช้คุกกี้", "Cookie consent")}</p>
        <p>
          {t("เว็บไซต์นี้ใช้คุกกี้เพื่อวิเคราะห์การใช้งานเมื่อคุณยินยอมเท่านั้น คุณเปลี่ยนใจได้ทุกเมื่อที่ “ตั้งค่าคุกกี้” ท้ายเว็บ อ่าน",
             "We use analytics cookies only with your consent. You can change this any time under “Cookie settings” at the bottom of the page. Read our")}{" "}
          {policy}
        </p>
        </div>
        {/* ปุ่มปฏิเสธและยอมรับมีน้ำหนักเท่ากัน ไม่ชี้นำให้กดยอมรับ */}
        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={() => save("declined")} className="btn-primary rounded-full px-7">{t("ปฏิเสธ", "Decline")}</button>
          <button type="button" onClick={() => save("accepted")} className="btn-primary rounded-full px-7">{t("ยอมรับ", "Accept")}</button>
        </div>
      </div>
    </div>
  );
}

export function CookieSettingsButton({ lang, className }: { lang: Lang; className?: string }) {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))} className={className}>
      {lang === "th" ? "ตั้งค่าคุกกี้" : "Cookie settings"}
    </button>
  );
}
