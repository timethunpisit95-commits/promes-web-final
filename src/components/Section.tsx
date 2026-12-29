import { PictureBand } from "./PictureBand";

export type HeaderPicture = "solutions" | "products" | "services" | "case-studies" | "about" | "news" | "contact" | "careers" | "policy";

/** หัวหน้าเพจ: ภาพวัตถุประจำหน้าหน้าวงแหวนแสง โทนเข้มแบบเดียวกับหน้า solution (public/images/headers) หัวข้อชิดซ้าย วัตถุอยู่ขวา */
export function PageHeader({ picture, title, intro, top, icon, actions }: {
  picture: HeaderPicture; title: React.ReactNode; intro?: React.ReactNode; top?: React.ReactNode; icon?: React.ReactNode; actions?: React.ReactNode;
}) {
  return (
    <PictureBand src={`/images/headers/${picture}`} compact>
      {top}
      {icon && <div className="mb-6">{icon}</div>}
      <h1 className="text-4xl font-bold leading-tight sm:text-6xl sm:leading-tight">{title}</h1>
      {intro && <p className="mt-4 text-balance text-lg sm:text-[1.375rem]">{intro}</p>}
      {actions && <div className="mt-8 flex flex-wrap gap-3">{actions}</div>}
    </PictureBand>
  );
}
