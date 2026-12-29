import {createRequire} from "module";import fs from "fs";const sharp=createRequire(import.meta.url)("sharp");
const load=f=>{const b=fs.readFileSync(f);const h=b.subarray(0,40).toString("latin1").match(/^P6\n(\d+) (\d+)\n255\n/);return sharp(b.subarray(h[0].length),{raw:{width:+h[1],height:+h[2],channels:3}})};
const [,,mode,...a]=process.argv;
if(mode==="sheet"){const [out,cols,...fs_]=a;const ims=await Promise.all(fs_.map(f=>load(f).png().toBuffer({resolveWithObject:true})));const w=ims[0].info.width,h=ims[0].info.height;await sharp({create:{width:w*cols,height:h*Math.ceil(ims.length/cols),channels:3,background:"#fff"}}).composite(ims.map((x,i)=>({input:x.data,left:(i%cols)*w,top:Math.floor(i/cols)*h}))).jpeg({quality:88}).toFile(out)}
else await load(a[0]).webp({quality:+a[2],effort:6}).toFile(a[1]);
