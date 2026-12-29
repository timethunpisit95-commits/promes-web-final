import Image from "next/image";
import logo from "../../public/images/partners/dify.svg";

/** โลโก้ Dify บนกรอบขาว (ตัวหนังสือในโลโก้เป็นสีดำ จึงต้องมีพื้นขาวรองเมื่ออยู่บนฉากสี) */
export function DifyLogo({ large = false }: { large?: boolean }) {
  return (
    <span className={`inline-flex bg-white ${large ? "rounded-3xl px-10 py-7 sm:px-14 sm:py-9" : "rounded-2xl px-7 py-5"}`}>
      <Image src={logo} alt="Dify" unoptimized className={large ? "h-16 w-auto sm:h-24" : "h-11 w-auto sm:h-14"} />
    </span>
  );
}
