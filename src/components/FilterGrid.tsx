"use client";
import { useState } from "react";
import { QuerySync } from "./QuerySync";

export type FilterItem = { id: string; values: Record<string, string>; card: React.ReactNode };
export type FilterDef = { key: string; label: string; options: { value: string; label: string }[] };

/**
 * กรองรายการตามเงื่อนไข
 * control "select" = ช่องเลือก (ใช้หลายเงื่อนไขพร้อมกันได้) / "buttons" = ปุ่มหมวด
 * จัดวางรายการด้วย listClassName
 */
export function FilterGrid({ items, filters, allLabel, emptyLabel, countUnit, listClassName, control = "select" }: {
  items: FilterItem[]; filters: FilterDef[]; allLabel: string; emptyLabel: string; countUnit: string; listClassName: string; control?: "select" | "buttons";
}) {
  const [sel, setSel] = useState<Record<string, string>>({});
  const shown = items.filter((i) => filters.every((f) => !sel[f.key] || i.values[f.key] === sel[f.key]));
  const buttons = control === "buttons";
  return (
    <div id="list" className="bg-white">
      {/* ลิงก์จากเมนู เช่น /news?category=activity */}
      <QuerySync onChange={(q) => setSel(Object.fromEntries(filters.flatMap((f) => {
        const v = q.get(f.key);
        return v && f.options.some((o) => o.value === v) ? [[f.key, v]] : [];
      })))} />
      <div className="bg-surface">
      <div className={`container-x flex flex-wrap justify-between gap-x-8 gap-y-5 py-7 ${buttons ? "items-center" : "items-end"}`}>
        <div className="flex min-w-0 flex-wrap gap-4 max-sm:w-full">
          {filters.map((f) => buttons ? (
            <div key={f.key} role="group" aria-label={f.label} className="flex flex-wrap gap-2">
              {[{ value: "", label: allLabel }, ...f.options].map((o) => (
                <button key={o.value} type="button" aria-pressed={(sel[f.key] ?? "") === o.value} onClick={() => setSel({ ...sel, [f.key]: o.value })}
                  className="min-h-12 border-2 border-heading bg-white px-5 text-lg font-bold text-heading transition-colors hover:bg-scene-sky aria-pressed:bg-heading aria-pressed:text-white">
                  {o.label}
                </button>
              ))}
            </div>
          ) : (
            <label key={f.key} className="flex w-full min-w-0 flex-col gap-1.5 font-semibold text-heading sm:w-auto">
              {f.label}
              <select
                className="min-h-13 w-full max-w-full border-2 border-line-strong bg-white px-5 text-lg font-normal text-ink sm:w-auto sm:min-w-64 sm:max-w-xs"
                value={sel[f.key] ?? ""}
                onChange={(e) => setSel({ ...sel, [f.key]: e.target.value })}
              >
                <option value="">{allLabel}</option>
                {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </label>
          ))}
        </div>
        <p role="status" className="text-lg text-ink">{shown.length} {countUnit}</p>
      </div>
      </div>
      {shown.length > 0 && (
        <ul className={listClassName}>
          {shown.map((i) => <li key={i.id}>{i.card}</li>)}
        </ul>
      )}
      {shown.length === 0 && <p className="bg-white px-4 py-28 text-center text-2xl font-bold text-heading sm:text-3xl">{emptyLabel}</p>}
    </div>
  );
}
