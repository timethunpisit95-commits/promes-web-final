// ภาพปิดท้ายหน้า: จางภาพ 40% ลงบนพื้นไล่สีน้ำเงิน ให้ข้อความเด่นกว่าภาพ
import {createRequire} from "module";import fs from "fs";const sharp=createRequire(import.meta.url)("sharp");
const [,,src,out,q="86"]=process.argv;
const b=fs.readFileSync(src);const h=b.subarray(0,40).toString("latin1").match(/^P6\n(\d+) (\d+)\n255\n/);const [w,H]=[+h[1],+h[2]];
const img=await sharp(b.subarray(h[0].length),{raw:{width:w,height:H,channels:3}}).blur(Math.max(.4,(w>H?w/1280:w/390)*.7)).ensureAlpha(.4).png().toBuffer();
const bg=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${H}"><linearGradient id="g" x2="0" y2="1"><stop stop-color="#03112e"/><stop offset=".6" stop-color="#062a66"/><stop offset="1" stop-color="#0a4392"/></linearGradient><rect width="100%" height="100%" fill="url(#g)"/></svg>`);
await sharp(bg).composite([{input:img}]).removeAlpha().webp({quality:+q,effort:6}).toFile(out);
