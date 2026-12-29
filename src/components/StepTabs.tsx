"use client";
import { useState } from "react";
import { MenuArrow } from "@/components/MenuArrow";
import { MarkTodos } from "@/components/Todo";
import type { ProcessStep } from "@/lib/content";

/**
 * รายการอยู่ซ้ายบนพื้นดำ กดแล้วรายละเอียดขึ้นทางขวา (มือถือ: ขยายลงใต้รายการที่กด)
 * ใช้กับขั้นตอนการทำงานในหน้าแรก (content/process/th.md และ en.md) และบริการรอบ Dify (DifyServices.tsx)
 */
export function StepTabs({ id, title, intro, resultLabel, steps }: { id: string; title: string; intro?: string; resultLabel?: string; steps: ProcessStep[] }) {
  const [active, setActive] = useState(0);
  return (
    <section aria-labelledby={id} className="relative border-t border-line bg-white">
      <div className="on-dark bg-heading px-(--gutter) py-14 text-white lg:w-(--menu-side) lg:py-20 lg:pr-12">
        <h2 id={id} className="text-[1.8125rem] font-bold leading-snug sm:text-[2rem]">{title}</h2>
        {intro && <p className="mt-1.5">{intro}</p>}
        <ol className="mt-4">
          {steps.map((s, i) => {
            const on = i === active;
            return (
              <li key={s.name}>
                <h3>
                  <button type="button" aria-expanded={on} aria-controls={`${id}-${i + 1}`} onClick={() => setActive(i)}
                    className="flex min-h-16 w-full cursor-pointer items-center gap-4 border-b border-white/50 text-left text-xl transition-colors hover:text-sky aria-expanded:text-sky lg:min-h-19 lg:text-[1.4375rem]">
                    {s.icon
                      ? <svg aria-hidden viewBox="0 0 24 24" className="size-7 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={s.icon} /></svg>
                      : <span aria-hidden className="w-5 tabular-nums">{i + 1}</span>}
                    {s.name}
                    <MenuArrow on={on} accordion />
                  </button>
                </h3>
                <div id={`${id}-${i + 1}`} hidden={!on} className="step-detail">
                  <p className="text-balance text-2xl font-bold leading-snug text-heading xl:text-[2.125rem] xl:leading-snug"><MarkTodos>{s.short}</MarkTodos></p>
                  <ul className="mt-6 grid gap-x-7 gap-y-4 xl:mt-9 xl:grid-cols-3">
                    {s.points.map((p) => <li key={p} className="border-t border-heading pt-3"><MarkTodos>{p}</MarkTodos></li>)}
                  </ul>
                  {s.note && <p className="mt-7 xl:mt-9"><MarkTodos>{s.note}</MarkTodos></p>}
                  {s.result && <p className="mt-7 bg-scene-sky px-5 py-4 text-heading xl:mt-11"><b className="mr-2">{resultLabel}</b><MarkTodos>{s.result}</MarkTodos></p>}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
