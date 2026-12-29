#!/bin/zsh
# เรนเดอร์ภาพ solution ทั้ง 6: wide = หัวหน้า solution บนจอคอม, tall = การ์ด และหัวหน้าเพจบนมือถือ (ต้องมี sharp สำหรับ conv.mjs)
clang++ -std=c++17 -O3 -ffast-math -march=native solutions.cpp -o solutions
n=(ai-chatbot-knowledge-management document-ai meeting-call-center-analytics news-research-intelligence data-platform-dashboard ai-infrastructure); z=(1.7 1.75 1.6 1.5 1.5 1)
for i in {1..6}; do
 ./solutions $i 800 1000 ${SPP:-280} 0 .32 1.25 $n[$i]-tall.ppm; ./solutions $i 2000 834 ${SPP:-280} .46 0 $z[$i] $n[$i]-wide.ppm; echo done $i
done
# หน้า Dify และ Products
S=${SPP:-280}
./solutions 8 2000 834 $S .33 0 1.75 tressence-wide.ppm; ./solutions 8 800 1000 $S -.08 .34 1.3 tressence-tall.ppm; ./solutions 8 900 900 $S -.06 .04 1.35 tressence-square.ppm
./solutions 9 960 640 $S 0 0 1.65 dify-llmops.ppm; ./solutions 10 960 640 $S 0 0 1.7 dify-rag.ppm; ./solutions 11 960 640 $S 0 0 1.55 dify-agent.ppm; ./solutions 12 960 640 $S 0 .02 1.55 dify-workflow.ppm
# Services
./solutions 14 1000 800 $S -.06 .06 1.7 service-consulting.ppm; ./solutions 15 1000 800 $S 0 .04 1.65 service-development.ppm; ./solutions 16 1000 800 $S 0 .02 1.6 service-training.ppm; ./solutions 17 1000 800 $S 0 .04 1.55 service-ma.ppm
# หัวของหน้าเมนู และการ์ดผลงาน: วัตถุหน้าวงแหวนแสง โทนเข้มแบบเดียวกับหน้า solution -> public/images/headers
S=${SPP:-320}
n=(solutions products services case-studies about news contact careers policy); w=(1.3 1.3 1.2 1.15 1.35 1.2 1.25 1.25 1.3); t=(1.05 1.05 .95 .9 1.05 .95 1 1 1.05)
for i in {1..9}; do ./solutions $((21+i)) 2000 834 $S .40 .04 $w[$i] $n[$i]-wide.ppm; ./solutions $((21+i)) 800 1000 $S .02 .18 $t[$i] $n[$i]-tall.ppm; done
# การ์ดผลงาน: เมืองเดียวกัน มองคนละมุม (ค่าท้าย = หมุนกล้อง)
./solutions 25 800 1000 $S -.16 .24 1.75 card-1.ppm 0; ./solutions 25 800 1000 $S .10 .24 1.75 card-2.ppm .55; ./solutions 25 800 1000 $S -.05 .20 2.2 card-3.ppm -.5
# สำหรับหน่วยงานรัฐ -> public/images/art
./solutions 18 2000 834 $S .40 .04 .98 government-wide.ppm; ./solutions 18 800 1000 $S .02 .18 .76 government-tall.ppm
# หน้าถามตอบ: แท่นวงแหวนแสงกับกล่องแชท (chat.cpp) -> public/images/headers
clang++ -std=c++17 -O3 -ffast-math -march=native chat.cpp -o chat
./chat 2400 1500 1 260 chat-wide.ppm 1; ./chat 900 1950 1 300 chat-tall.ppm 1
# หัวหน้าติดต่อ: หมุดเปลวไฟ Promes บนแผนที่ดิจิทัล (closing.cpp ฉาก 32) แทนไฟล์ contact ที่ได้จากลูปข้างบน -> public/images/headers
clang++ -std=c++17 -O3 -ffast-math -march=native closing.cpp -o closing
PV=0 ./closing 32 2000 834 300 .40 .04 1.2 contact-wide.ppm; PV=0 ./closing 32 800 1000 300 .02 .18 1 contact-tall.ppm
# ปิดท้ายหน้า: โต๊ะปรึกษาโครงการ (closing.cpp ฉาก 55) แล้วทำให้จางด้วย finish.mjs -> public/images/art
DK=1 ./closing 55 2000 1250 260 0 -.35 1 start-wide.ppm; DK=1 ./closing 55 900 1948 260 0 -.517 1 start-tall.ppm
node finish.mjs start-wide.ppm start-wide.webp; node finish.mjs start-tall.ppm start-tall.webp
