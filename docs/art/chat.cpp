// ภาพฉากเปิดหน้าแรก (path tracer): เอกสาร -> ชิป AI -> dashboard/แชท/เสียงประชุม
// clang++ -std=c++17 -O3 -ffast-math ai-chip.cpp -o ai-chip
// จอคอม: ./ai-chip 2880 1620 1 420 wide.ppm   มือถือ: ./ai-chip 960 2080 1 420 tall.ppm   แล้วแปลงเป็น webp
// ฉาก 2 (ห้องเซิร์ฟเวอร์) และ 3 (เมืองข้อมูล) คือแบบที่ไม่ได้เลือก
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <thread>
#include <vector>
#include <atomic>
#include <algorithm>
#include <functional>
using F=float; using std::max; using std::min;
struct V{F x=0,y=0,z=0;};
V operator+(V a,V b){return{a.x+b.x,a.y+b.y,a.z+b.z};} V operator-(V a,V b){return{a.x-b.x,a.y-b.y,a.z-b.z};}
V operator*(V a,F s){return{a.x*s,a.y*s,a.z*s};} V operator*(V a,V b){return{a.x*b.x,a.y*b.y,a.z*b.z};}
F dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} V cross(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
V norm(V a){return a*(1/sqrtf(dot(a,a)));} V mix(V a,V b,F t){return a*(1-t)+b*t;}
F cl(F x,F a=0,F b=1){return x<a?a:x>b?b:x;} F ss(F a,F b,F x){x=cl((x-a)/(b-a));return x*x*(3-2*x);}
struct R{uint32_t s;F operator()(){s^=s<<13;s^=s>>17;s^=s<<5;return (s>>8)*(1.f/16777216);}};
F hash(int a,int b=0){uint32_t h=a*374761393u+b*668265263u;h=(h^(h>>13))*1274126177u;h^=h>>16;return (h&0xffffff)/16777216.f;}
F noise(F x,F y){int i=floorf(x),j=floorf(y);F u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);
 return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v;}
int SC=1,VAR=0; F ASP=16/9.f;
// สี (linear): ฟ้า ขาว ดำ
const V SKYB{.20f,.62f,.93f},BLUE{.004f,.18f,.52f},WHITE{.85f,.95f,1.f},CYAN{.16f,.72f,1.f};
struct M{V alb{.02f,.03f,.05f},em;F rough=.3f,f0=.04f,thru=0;};
struct Box{V c,X,Y,Z,h;int m;int id;};
std::vector<Box> bx;
void box(V c,V h,F yaw,int m,int id=0,F pitch=0){V X{cosf(yaw),0,-sinf(yaw)},Z{sinf(yaw),0,cosf(yaw)},Y{0,1,0};
 V Y2=Y*cosf(pitch)+Z*sinf(pitch),Z2=Z*cosf(pitch)-Y*sinf(pitch);bx.push_back({c,X,Y2,Z2,h,m,id});}
F rr(F x,F y,F cx,F cy,F hx,F hy,F r){F a=fabsf(x-cx)-hx+r,b=fabsf(y-cy)-hy+r;return min(max(a,b),0.f)+hypotf(max(a,0.f),max(b,0.f))-r;}
F seg(F x,F y,F ax,F ay,F bx_,F by){F dx=bx_-ax,dy=by-ay,t=cl(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy));return hypotf(x-ax-dx*t,y-ay-dy*t);}
F fill(F d,F w=.006f){return cl(.5f-d/w);}
F lineS(F d,F th,F w=.006f){return fill(fabsf(d)-th,w);}
// ลายวงจรบนพื้น แผ่จากชิปกลาง
F circuit(F x,F z,F half,F&pulse){F ax=fabsf(x),az=fabsf(z);bool sx=ax>az;F u=sx?ax:az,v=sx?z:x;int side=sx?(x>0?0:1):(z>0?2:3);F sg=v<0?-1:1;v=fabsf(v);
 F best=9;int bi=0;const int N=8;for(int i=0;i<N;i++){F v0=.09f+i*(half-.12f)/(N-.4f),u0=half+.18f+(N-1-i)*.20f,V1=v0*(sx?3.6f:4.4f)+i*.12f,u1=u0+(V1-v0);
  F e=(sx?30:7)-3.f*hash(i,side+(sg>0?7:0));bool shrt=hash(i*3+1,side*5+(sg>0))<.28f;if(shrt)e=u1+.4f+1.8f*hash(i,99+side);
  F d=min(seg(u,v,half,v0,u0,v0),min(seg(u,v,u0,v0,u1,V1),seg(u,v,u1,V1,max(e,u1+.1f),V1)));
  if(shrt||!sx)d=min(d,fabsf(hypotf(u-max(e,u1+.1f),v-V1)-.075f)+.004f);
  if(d<best){best=d;bi=i;}}
 F ph=hash(bi,side*3+(sg>0?1:0))*5;F q=fmodf(u*.55f+ph,3.1f);pulse=ss(.0f,1.5f,q)*(q<1.55f?1:0);return best;}
// กล่องข้อความทึบ ขอบเรืองแสงเส้นเดียวต่อเนื่อง (id 20+ หางซ้าย, 30+ หางขวา)
F bub(int id,F x,F y,F hx,F hy){if(id>=30)x=-x;F by=hy*.20f;F a=rr(x,y,0,by,hx*.96f,hy*.74f,hy*.36f);
 F p[3][2]={{-hx*.62f,-hy*.40f},{-hx*.10f,-hy*.40f},{-hx*.66f,-hy*.93f}};F dd=1e9,sg=1e9;for(int i=0;i<3;i++){int j=(i+1)%3;dd=min(dd,seg(x,y,p[i][0],p[i][1],p[j][0],p[j][1]));F ex=p[j][0]-p[i][0],ey=p[j][1]-p[i][1];sg=min(sg,-(ex*(y-p[i][1])-ey*(x-p[i][0])));}
 F t=(sg>0?-dd:dd)-.035f*hy;F k=.10f*hy,h=max(k-fabsf(a-t),0.f)/k;return min(a,t)-h*h*k*.25f;}
// หน้าจอ/เอกสาร: x,y อยู่ในพิกัดของแผง
V screen(int id,F x,F y,F hx,F hy,F&th){V e=mix(V{.004f,.030f,.075f},V{.008f,.07f,.16f},(y/hy+1)*.5f);th=.12f;F edge=rr(x,y,0,0,hx,hy,.07f);
 if(id>=20&&id<40){int k=id%10;th=0;F e0=bub(id,x,y,hx,hy);F by=hy*.20f;auto put=[&](F d,V c){e=mix(e,c,fill(d));};
  if(k==9)return mix(BLUE*.55f,CYAN*.55f,cl(y/hy*.5f+.5f));
  bool wh=k>=5;F g=cl(y/hy*.5f+.5f);e=wh?mix(V{.30f,.46f,.62f},V{.62f,.78f,.90f},g):mix(V{.006f,.060f,.20f},V{.012f,.20f,.56f},g);V ink=wh?V{.012f,.13f,.42f}:WHITE*1.25f;V ink2=wh?V{.03f,.30f,.70f}:CYAN*1.1f;
  if(k%5==0)for(int i=-1;i<=1;i++)put(hypotf(x-i*hx*.36f,y-by)-hy*.125f,ink);
  if(k%5==1)for(int i=0;i<3;i++){F w=hx*(i==0?.68f:i==1?.56f:.36f);put(rr(x,y,-hx*.70f+w,by+hy*(.34f-.34f*i),w,hy*.055f,hy*.05f),i?ink2:ink);}
  if(k%5==2){put(rr(x,y,hx*.0f,by-hy*.02f,hx*.5f,hy*.34f,hy*.08f),ink2);for(int i=0;i<4;i++)put(rr(x,y,hx*(-.33f+.22f*i),by-hy*.26f+hy*.07f*(i+1),hx*.06f,hy*.07f*(i+1),.01f),wh?WHITE:ink);}
  if(k%5==3){put(hypotf(x,(y-by-hy*.0f))-hy*.40f,ink);put(hypotf(x,y-by)-hy*.31f,e*0.f+(wh?V{.5f,.66f,.8f}:V{.01f,.12f,.36f}));put(rr(x,y,0,by-hy*.10f,hy*.045f,hy*.13f,.02f),ink);put(hypotf(x,y-by-hy*.15f)-hy*.055f,ink);}
  e=mix(e,V{.55f,1.7f,2.5f}*(wh?.9f:1.1f),lineS(e0+.030f,.017f));return e;}
 if(id<10){// เอกสาร
  th=0;e=V{.50f,.62f,.72f};auto p=[&](F cx,F cy,F w,F h,V c){e=mix(e,c,fill(rr(x,y,cx,cy,w,h,min(w,h)*.4f)));};
  V ink{.10f,.22f,.36f};p(-hx*.42f,hy*.80f,hx*.36f,.045f,BLUE*.6f);p(hx*.68f,hy*.78f,.09f,.09f,V{.01f,.25f,.62f});
  for(int i=0;i<11;i++){F w=hx*(.62f+.2f*hash(i,id));if(i%5==4)w*=.55f;p(-hx*.84f+w,hy*(.52f-i*.125f),w,.017f,ink);}
  F sy=hy*(-.15f+.5f*hash(id,5));F g=expf(-fabsf(y-sy)*9)*(y>sy?1:.15f);e=mix(e,V{.1f,.75f,1.3f},g*.65f);e=e+V{.5f,1.6f,2.4f}*fill(fabsf(y-sy)-.012f);
  F hi=rr(x,y,-hx*.1f,hy*(.52f-3*.125f),hx*.78f,.045f,.03f);e=e+V{.02f,.35f,.7f}*lineS(hi,.008f);return e*V{.40f,.50f,.60f};}
 e=e+CYAN*(.9f*lineS(edge+.02f,.010f));
 auto put=[&](F d,V c){e=mix(e,c,fill(d));};
 put(rr(x,y,-hx*.55f,hy*.80f,hx*.30f,.035f,.03f),WHITE*.8f);for(int i=0;i<3;i++)put(hypotf(x-hx*(.66f+.10f*i),y-hy*.8f)-.028f,CYAN*.7f);
 if(id==10){// dashboard
  for(int i=0;i<8;i++){F bh=hy*(.16f+.62f*(.35f+.65f*i/7.f)*(.75f+.4f*hash(i,3)));F cx=hx*(-.78f+i*.222f);put(rr(x,y,cx,-hy*.78f+bh*.5f,hx*.07f,bh*.5f,.02f),i==7?WHITE*1.1f:mix(BLUE*1.2f,CYAN,i/7.f));}
  F px=0,py=0;for(int i=0;i<8;i++){F cx=hx*(-.78f+i*.222f),cy=hy*(-.10f+.075f*i+.13f*hash(i,8));if(i){put(seg(x,y,px,py,cx,cy)-.012f,WHITE);}put(hypotf(x-cx,y-cy)-.032f,WHITE*1.3f);px=cx;py=cy;}
 }else if(id==11){// แชท
  put(rr(x,y,hx*.26f,hy*.44f,hx*.58f,hy*.15f,.09f),V{.02f,.36f,.80f});put(rr(x,y,hx*.26f,hy*.44f,hx*.44f,.022f,.02f),WHITE);
  put(rr(x,y,-hx*.14f,-hy*.10f,hx*.70f,hy*.28f,.09f),WHITE*.82f);for(int i=0;i<3;i++)put(rr(x,y,-hx*(.14f+(i==2?.2f:0)),-hy*(-.04f+.14f*i),hx*(i==2?.36f:.56f),.02f,.02f),BLUE*.7f);
  put(rr(x,y,hx*.40f,-hy*.62f,hx*.44f,hy*.13f,.09f),V{.02f,.36f,.80f});for(int i=0;i<3;i++)put(hypotf(x-hx*(.25f+.15f*i),y+hy*.62f)-.032f,WHITE);
 }else if(id==12){// เสียงประชุม
  for(int i=0;i<27;i++){F cx=hx*(-.84f+i*.0646f);F a=(.12f+.88f*fabsf(sinf(i*.55f)*cosf(i*.23f+.6f)))*hy*.36f;put(rr(x,y,cx,hy*.20f,hx*.018f,a,.012f),i<15?WHITE:CYAN*.7f);}
  for(int i=0;i<3;i++)put(rr(x,y,-hx*(.12f+.1f*i),-hy*(.42f+.17f*i),hx*(.70f-.1f*i),.022f,.02f),CYAN*.55f);
 }else{// ค้นหาความรู้: โครงข่ายเล็ก
  F nx[9],ny[9];for(int i=0;i<9;i++){F a=i*.785f,r=i==8?0:(.45f+.25f*hash(i,4));nx[i]=cosf(a)*r*hx;ny[i]=sinf(a)*r*hy-.05f*hy;}
  for(int i=0;i<8;i++){put(seg(x,y,nx[8],ny[8],nx[i],ny[i])-.008f,CYAN*.7f);put(seg(x,y,nx[i],ny[i],nx[(i+1)%8],ny[(i+1)%8])-.006f,CYAN*.35f);}
  for(int i=0;i<9;i++)put(hypotf(x-nx[i],y-ny[i])-(i==8?.13f:.05f),i==8?WHITE:CYAN);}
 return e;}
F hgt(int i,int j){F x=i*.42f,z=j*.42f;F side=ss(1.2f,8.5f,fabsf(x));F n=noise(x*.38f+3,z*.38f)*.65f+noise(x*.9f+9,z*.9f+4)*.35f;
 F q=.10f+.16f*hash(i,j)+side*(.35f+3.5f*n*n)*(.75f+.5f*hash(i,j+77));return q;}
struct H{F t=1e9f;V n,l,h;int m=-1,id=0;bool front=false;};
H isect(V o,V d){H r;
 for(auto&b:bx){V p=o-b.c;F O[3]={dot(p,b.X),dot(p,b.Y),dot(p,b.Z)},D[3]={dot(d,b.X),dot(d,b.Y),dot(d,b.Z)},hh[3]={b.h.x,b.h.y,b.h.z};
  F t0=-1e9,t1=1e9;int ax=0;bool ok=true;for(int k=0;k<3;k++){F iv=1/(fabsf(D[k])<1e-9f?1e-9f:D[k]);F a=(-hh[k]-O[k])*iv,c=(hh[k]-O[k])*iv;if(a>c)std::swap(a,c);if(a>t0){t0=a;ax=k;}t1=min(t1,c);if(t0>t1){ok=false;break;}}
  if(!ok||t0<1e-3f||t0>r.t)continue;V l{O[0]+D[0]*t0,O[1]+D[1]*t0,O[2]+D[2]*t0};
  if(b.m==1&&b.id>=20&&b.id<40){if(ax!=2||bub(b.id,l.x*(D[2]<0?-1:1),l.y,b.h.x,b.h.y)>0)continue;}
  if(b.m==8){if(ax!=1||hypotf(l.x,l.z)>b.h.x)continue;}
  if((b.m==1)&&ax==2&&rr(l.x,l.y,0,0,b.h.x,b.h.y,.07f)>0)continue;
  r.t=t0;r.l=l;r.h=b.h;r.m=b.m;r.id=b.id;V A=ax==0?b.X:ax==1?b.Y:b.Z;F s=D[ax]>0?-1:1;r.n=A*s;r.front=ax==2;if(ax==0)r.front=false;if(b.m==4||b.m==2)r.id=b.id*10+ax;}
 if(SC==3){// ตารางแท่งข้อมูล (DDA)
  const F G=.42f,HM=4.9f;F t=1e-3f;if(o.y>HM){if(d.y>=0)return r;t=(HM-o.y)/d.y;}V p=o+d*t;int i=floorf(p.x/G+.5f),j=floorf(p.z/G+.5f);int si=d.x>0?1:-1,sj=d.z>0?1:-1;
  F ix=fabsf(d.x)<1e-7f?1e7f:1/d.x,iz=fabsf(d.z)<1e-7f?1e7f:1/d.z;
  for(int k=0;k<230;k++){F tx=((i+.5f*si)*G-o.x)*ix,tz=((j+.5f*sj)*G-o.z)*iz;F te=min(tx,tz);if(t>r.t||t>70)break;
   F hh=hgt(i,j),w=G*.43f;V c{i*G,0,j*G};F a0=(c.x-w-o.x)*ix,a1=(c.x+w-o.x)*ix,b0=(c.z-w-o.z)*iz,b1=(c.z+w-o.z)*iz;if(a0>a1)std::swap(a0,a1);if(b0>b1)std::swap(b0,b1);
   F iy=1/(fabsf(d.y)<1e-7f?1e-7f:d.y);F c0=(-1-o.y)*iy,c1=(hh-o.y)*iy;if(c0>c1)std::swap(c0,c1);F n0=max(a0,max(b0,c0)),n1=min(a1,min(b1,c1));
   if(n0<n1&&n0>1e-3f&&n0<r.t){r.t=n0;V q=o+d*n0;r.l={q.x-c.x,q.y,q.z-c.z};r.h={w,hh,w};r.m=6;r.id=i*4096+j;r.n=n0==a0?V{(F)-si,0,0}:n0==b0?V{0,0,(F)-sj}:V{0,1,0};r.front=n0==c0;break;}
   if(tx<tz){i+=si;}else j+=sj;t=te;if(d.y>0&&o.y+d.y*t>HM)break;}
 }else if(d.y<0){F t=-o.y/d.y;if(t>1e-3f&&t<r.t){r.t=t;r.n={0,1,0};r.l=o+d*t;r.m=0;}}
 return r;}
V CHIP{0,0,2.2f};const F CH=1.25f;
M mat(const H&h,V p){M m;
 if(h.m==0&&SC==1&&VAR){m.alb={.010f,.030f,.060f};m.rough=.10f+.10f*noise(p.x*3,p.z*3);m.f0=.05f;
  if(VAR==1){F x=p.x,z=p.z-CHIP.z,q=hypotf(x,z),a=atan2f(z,x);F fd=expf(-max(0.f,z)*.30f)*expf(-max(0.f,q-3.f)*.10f);V e;
   for(int k=0;k<9;k++){F R0=2.35f+k*.62f+.10f*k*k*.5f;F an=(a+3.1416f)/6.2832f;int n=6+2*k;F u=an*n+hash(k,3)*3;int c=floorf(u);F on=hash(c%n,k+20)<.55f?1:.10f;F w=k%3==0?.030f:.014f;F gap=ss(.0f,.03f,min(u-c,1-(u-c))*(6.28f*R0/n));e=e+mix(BLUE*1.1f,CYAN*2.4f,on)*(fill(fabsf(q-R0)-w,.012f)*gap*(.12f+on*.8f));
     if(k%3==1){F tk=an*96*(k>4?2:1);F f=fabsf(tk-floorf(tk)-.5f);e=e+CYAN*(1.1f*fill(fabsf(q-R0-.16f)-.055f,.01f)*(f>.36f?0:f<.12f?1:0));}}
   {const int N=84;F u=(a+3.1416f)/6.2832f*N;int c=floorf(u);F d=fabsf(u-c-.5f)*6.2832f*q/N;F st=2.6f+4.5f*hash(c,71),en=st+3.f+14.f*hash(c,72);if(hash(c,70)<.62f&&q>st&&q<en){F pu=fmodf(q*.42f+hash(c,73)*4,2.4f);F v=ss(0,1.7f,pu)*(pu<1.75f?1:0);e=e+mix(BLUE,CYAN*3.0f,v)*fill(d-.016f,.012f);}F de=hypotf(d,q-en);if(hash(c,70)<.62f)e=e+CYAN*2.f*fill(fabsf(de-.07f)-.016f,.01f);}
   m.em=e*fd+BLUE*(.55f*expf(-max(0.f,q-1.6f)*.55f));}
  else{F u=p.x/.34f;int c=floorf(u);F d=fabsf(u-c-.5f)*.34f;F hh=hash(c,5);F sp=.10f+.16f*hash(c,6);F pu=fmodf(p.z*sp+hash(c,7)*7+40,1.f);F v=powf(pu,5)*1.f;F fd=expf(-max(0.f,p.z-3.f)*.055f);F w=hh<.18f?.030f:.012f;m.em=(mix(BLUE*.7f,CYAN*3.4f,v)*fill(d-w,.012f)*(hh<.75f?1:.12f)*(.35f+.65f*ss(0,3.f,fabsf(p.x))))*fd+BLUE*(.22f*expf(-fabsf(p.x)*.16f)*fd);
   F gz=fabsf(p.z/2.2f-floorf(p.z/2.2f)-.5f)*2.2f;m.em=m.em+BLUE*(.35f*fill(gz-.010f,.012f)*fd);}
 }
 else if(h.m==0&&SC==1){m.alb={.010f,.030f,.060f};m.rough=.10f+.10f*noise(p.x*3,p.z*3);m.f0=.05f;F pu;F d=circuit(p.x-CHIP.x,p.z-CHIP.z,CH,pu);F r=hypotf(p.x*.55f,p.z-CHIP.z);
  F fade=expf(-max(0.f,p.z-CHIP.z)*.42f)*expf(-max(0.f,fabsf(p.x)-9)*.2f);F l=cl((.022f-d)/.010f);m.em=mix(BLUE*.9f,CYAN*3.2f,pu)*(l*fade)+BLUE*(.16f*expf(-d*9)*fade*(.3f+pu));}
 else if(h.m==0){// พื้นห้องเซิร์ฟเวอร์
  m.alb={.012f,.022f,.036f};F gx=fabsf(fmodf(fabsf(p.x)+.6f,1.2f)-.6f),gz=fabsf(fmodf(p.z+60,1.2f)-.6f);F g=min(.6f-gx,.6f-gz);m.rough=.06f+.05f*noise(p.x*5,p.z*5);m.f0=.07f;if(g<.006f){m.alb={.002f,.004f,.007f};m.f0=.02f;}
  F s=fabsf(fabsf(p.x)-1.72f);if(s<.022f)m.em=CYAN*1.7f;}
 else if(h.m==1){if(h.front){F th;m.em=screen(h.id,h.l.x*(h.n.z>0?-1:1)*(1),h.l.y,h.h.x,h.h.y,th);m.thru=th;m.alb={.01f,.02f,.03f};m.f0=.04f;m.rough=.05f;}else{m.em=CYAN*.8f;}}
 else if(h.m==2){// ชิป
  F x=h.l.x,z=h.l.z;m.alb={.02f,.045f,.08f};m.f0=.25f;m.rough=.22f;if(h.id%10==1){F e=rr(x,z,0,0,CH-.10f,CH-.10f,.08f);m.em=CYAN*(2.2f*lineS(e,.014f));F e2=rr(x,z,0,0,CH-.24f,CH-.24f,.05f);m.em=m.em+BLUE*(1.4f*lineS(e2,.007f));
   F ax=x+.30f,az=z;F s=.10f;F d=min(seg(ax,az,-.40f,-.50f,-.02f,.50f),min(seg(ax,az,-.02f,.50f,.36f,-.50f),seg(ax,az,-.25f,-.14f,.21f,-.14f)));d=min(d,seg(x,z,.62f,-.50f,.62f,.50f));m.em=m.em+V{1.5f,2.9f,3.6f}*fill(d-s*.72f,.012f)+BLUE*(.9f*expf(-max(0.f,d-.07f)*7));}
  else m.em=CYAN*(h.l.y>.02f&&h.l.y<.07f?1.6f:0);}
 else if(h.m==4){// ตู้เซิร์ฟเวอร์ (ด้านหน้าหันเข้าทางเดิน = แกน x)
  m.alb={.018f,.026f,.038f};m.rough=.28f;m.f0=.06f;int ax=h.id%10,rk=h.id/10;if(ax==0){F z=h.l.z,y=h.l.y+h.h.y;F hz=h.h.z;F ez=hz-fabsf(z);
   if(ez<.022f){m.em=CYAN*(1.5f+1.2f*(hash(rk,1)>.6f));}
   else if(ez>.075f&&y>.16f&&y<h.h.y*2-.13f){F u=(y-.16f)/.118f;int k=u;F f=u-k;F ty=hash(k,rk);if(f<.06f||f>.94f)m.alb={.001f,.002f,.003f};
     else{F zz=z/hz;int led=floorf((zz+1)*24);F lf=(zz+1)*24-led;if(ty<.55f){// แถว LED
        bool on=hash(led+k*57,rk*13+1)<.42f;if(led>4&&led<38&&fabsf(f-.5f)<.13f&&fabsf(lf-.5f)<.26f)m.em=on?mix(CYAN,WHITE,hash(led,k+rk))*(.7f+1.7f*hash(led*3,k)):BLUE*.10f;}
       else if(ty<.8f){bool hole=hypotf(lf-.5f,(fmodf(f*4,1)-.5f))<.33f;if(hole)m.alb={.001f,.002f,.004f};m.em=BLUE*(hole?.10f:.02f);if(led>=44&&fabsf(f-.5f)<.2f)m.em=CYAN*1.8f;}
       else{F q=fabsf(f-.5f);if(q<.05f&&fabsf(zz)<.8f)m.em=CYAN*(.9f+1.3f*hash(k,rk+9));}}}
   }else m.alb={.012f,.02f,.03f};}
 else if(h.m==8){F q=hypotf(h.l.x,h.l.z);m.alb={.012f,.05f,.12f};m.f0=.12f;m.rough=.2f;if(h.id==0){m.em=CYAN*(q>h.h.x-.03f?.10f:0);}else if(h.id==2)m.em=CYAN*2.2f;else{F a=(atan2f(h.l.z,h.l.x)+3.1416f)/6.2832f;F tk=a*60;F f=fabsf(tk-floorf(tk)-.5f);m.em=BLUE*(.35f+.9f*expf(-q*1.4f))+CYAN*2.6f*lineS(q-(h.h.x-.07f),.020f)+CYAN*(1.6f*lineS(q-h.h.x*.70f,.012f))+CYAN*(1.2f*lineS(q-h.h.x*.82f,.05f)*(f<.2f?1:0))+WHITE*(2.2f*fill(q-h.h.x*.34f,.02f))+CYAN*(1.4f*lineS(q-h.h.x*.46f,.03f));}}
 else if(h.m==5){m.em=V{1.1f,2.3f,3.1f}*(h.id==1?1.15f:.8f);}
 else if(h.m==7){m.alb={.010f,.016f,.024f};m.rough=.35f;}
 else if(h.m==6){int i=h.id>=0?(h.id+2048)/4096:(h.id-2048)/4096,j=h.id-i*4096;F hh=h.h.y,hot=ss(.5f,3.2f,hh);F dist=expf(-max(0.f,p.z-6)*.045f);m.alb=mix(V{.006f,.03f,.07f},V{.02f,.13f,.30f},hot);m.rough=.22f;m.f0=.06f;
  F ex=h.h.x-fabsf(h.l.x),ez=h.h.z-fabsf(h.l.z);F lit=hash(i*7,j*3);
  if(h.front){F e=min(ex,ez);m.em=mix(BLUE*.5f,CYAN*1.1f,hot)*(.10f+.35f*hot)+mix(BLUE,CYAN,hot)*(e<.016f?1.5f:0);if(lit>.93f)m.em=V{.9f,2.0f,2.7f}*(.7f+hot);}
  else{F dn=hh-h.l.y;m.em=mix(BLUE,CYAN,hot)*(.55f*expf(-dn*2.4f))*(.25f+hot);if(lit>.93f)m.em=m.em+CYAN*(1.1f*expf(-dn*1.8f));F r=fmodf(h.l.y+9,.17f);if(r<.02f&&lit>.5f)m.em=m.em+CYAN*(.35f*hot*expf(-dn*.8f));}
  m.em=m.em*dist;}
 return m;}
V sky(V d,bool cam){if(SC==1){F y=d.y;V c=mix(V{.0035f,.022f,.055f},V{.001f,.006f,.016f},ss(-.02f,.5f,y));F side=ss(.15f,.75f,fabsf(d.x));c=c+V{.004f,.045f,.11f}*(side*expf(-fabsf(y)*3.5f));if(!cam)c=c+V{.02f,.07f,.13f}*ss(.4f,1,y);return c;}
 if(SC==2)return V{.002f,.012f,.03f};
 F y=d.y;V c=mix(V{.006f,.075f,.19f},V{.001f,.006f,.02f},ss(-.03f,.34f,y));F s=ss(.1f,.7f,fabsf(d.x));c=c+V{.01f,.12f,.28f}*(s*expf(-max(0.f,y)*7)*.8f);if(!cam)c=c+V{.02f,.08f,.15f}*ss(.3f,1,y);return c;}
F fog(F t){return SC==2?1-expf(-max(0.f,t-3)*.055f):SC==3?1-expf(-max(0.f,t-9)*.040f):1-expf(-max(0.f,t-13)*.07f);}
V fogc(V d){return SC==2?V{.0025f,.030f,.080f}:sky({d.x,max(d.y,.0f),d.z},true);}
V trace(V o,V d,R&rn){V L,T{1,1,1};int b=0;for(int it=0;it<14;it++){H h=isect(o,d);if(h.m<0||h.t>90){L=L+T*sky(d,b==0);break;}
  V p=o+d*h.t;M m=mat(h,p);F fg=b==0?fog(h.t):0;V e=m.em;if(b>0){F k=max(e.x,max(e.y,e.z));if(k>1.4f)e=e*(1.4f/k);}L=L+T*(e*(1-fg)+fogc(d)*fg);T=T*(1-fg);
  if(m.thru>0&&rn()<m.thru){o=p+d*.002f;continue;}
  if(++b>3)break;V n=dot(h.n,d)>0?h.n*-1:h.n;F c=cl(-dot(n,d));F fr=m.f0+(1-m.f0)*powf(1-c,5);F ps=cl(fr*1.0f+.12f,0,.95f);
  F a=6.2832f*rn(),u=rn();V t1=norm(cross(fabsf(n.y)<.9f?V{0,1,0}:V{1,0,0},n)),t2=cross(n,t1);
  if(rn()<ps){V r=d-n*(2*dot(d,n));F rg=m.rough*m.rough;F ph=atanf(rg*sqrtf(u/(1.0001f-u)));V s1=norm(cross(fabsf(r.y)<.9f?V{0,1,0}:V{1,0,0},r)),s2=cross(r,s1);d=norm(r*cosf(ph)+(s1*cosf(a)+s2*sinf(a))*sinf(ph));if(dot(d,n)<=0)d=r;T=T*(fr/ps);}
  else{F s=sqrtf(u);d=norm(t1*(s*cosf(a))+t2*(s*sinf(a))+n*sqrtf(1-u));T=T*(m.alb*((1-fr)/(1-ps)));}
  o=p+n*.002f;if(max(T.x,max(T.y,T.z))<.004f)break;}
 return L;}
F TS=0,TZ=1;// ภาพแนวตั้ง: เลื่อนเลนส์และมุมมองกว้างขึ้น
int main(int c,char**v){int W=atoi(v[1]),Hh=atoi(v[2]);SC=atoi(v[3]);int spp=atoi(v[4]);if(c>6)VAR=atoi(v[6]);if(VAR==1)CHIP.z=.35f;ASP=F(W)/Hh;
 V ro,ta;F fl,ap,fd;// fl = ระยะโฟกัสเทียบกับครึ่งความกว้าง
 if(SC==1){ro={0,3.55f,-8.4f};ta={0,2.75f,2.2f};fl=1.30f;ap=.050f;fd=10.6f;
  auto bb=[&](V p,F w,F yaw,int id){V z{sinf(yaw),0,cosf(yaw)};F h=w*.78f;for(int i=7;i>=1;i--)box(p+z*(i*.022f),{w,h,.004f},yaw,1,id/10*10+9);box(p,{w,h,.004f},yaw,1,id);};
  if(VAR){if(VAR==1){for(int i=0;i<6;i++)box({CHIP.x,.03f*i,CHIP.z},{2.0f,.012f,2.0f},0,8,i==4?2:0);for(int i=0;i<5;i++)box({CHIP.x,.18f+.03f*i,CHIP.z},{1.62f,.012f,1.62f},0,8,i==4?1:0);}
   if(VAR==1&&ASP<1){TS=.255f;TZ=.62f;V f=norm(ta-ro),rt=norm(cross({0,1,0},f)),up=cross(f,rt);F k=fl*TZ*(16/9.f)/ASP;auto at=[&](F X,F Y){F z=8,x=X/195-1,y=(1-Y/422)/ASP+TS/ASP;return ro+f*z+rt*(x*z/k)+up*(y*z/k);};F u=8/k/195;bb(at(327,62),43*u,.30f,30);bb(at(52,122),36*u,-.30f,26);}
   else if(VAR==1||VAR==2){bb({-5.05f,2.6f,-.3f},.92f,-.46f,20);bb({-7.35f,5.4f,3.6f},1.15f,-.36f,26);bb({5.0f,2.75f,-.2f},.94f,.46f,36);bb({7.4f,5.6f,3.8f},1.1f,.36f,30);}
  }else{
  box({CHIP.x,.10f,CHIP.z},{CH,.10f,CH},0,2);
  // ซ้าย: เอกสารไหลเข้า
  box({-6.1f,2.35f,-.4f},{.80f,1.10f,.02f},-.50f,1,1);box({-8.6f,4.5f,3.4f},{.80f,1.10f,.02f},-.42f,1,2);box({-6.6f,1.35f,4.2f},{.80f,1.10f,.02f},-.34f,1,3);box({-9.6f,2.0f,5.6f},{.80f,1.10f,.02f},-.34f,1,4);box({-6.4f,5.6f,5.0f},{.62f,.86f,.02f},-.30f,1,5);
  box({6.35f,2.30f,-.3f},{1.12f,.84f,.02f},.50f,1,10);box({8.7f,4.7f,3.2f},{1.05f,1.12f,.02f},.42f,1,11);box({6.9f,1.25f,4.0f},{1.15f,.74f,.02f},.34f,1,12);box({6.6f,5.6f,5.4f},{.95f,.74f,.02f},.30f,1,13);}
 }else if(SC==2){ro={0,1.62f,-1.2f};ta={0,1.72f,10};fl=1.12f;ap=.012f;fd=6;
  for(int k=0;k<34;k++)for(int s=-1;s<=1;s+=2)box({s*2.75f,1.42f,-.6f+k*.92f},{.75f,1.42f,.44f},0,4,k*2+(s>0)+1);
  box({0,3.65f,14},{6,.05f,18},0,7);for(int s=-1;s<=1;s+=2)for(int k=0;k<14;k++)box({s*1.28f,3.58f,.6f+k*2.3f},{.045f,.03f,.95f},0,5,k%3==1);
  box({0,1.8f,31},{6,3,.1f},0,7);
 }else{ro={0,3.5f,-7.2f};ta={0,3.05f,6};fl=1.25f;ap=.028f;fd=11;
  auto bb=[&](V p,F w,F yaw,int id){V z{sinf(yaw),0,cosf(yaw)};F h=w*.78f;for(int i=7;i>=1;i--)box(p+z*(i*.022f),{w,h,.004f},yaw,1,id/10*10+9);box(p,{w,h,.004f},yaw,1,id);};
  if(VAR){fd=9.5f;bb({-5.05f,3.35f,.6f},.90f,-.42f,20);bb({-7.6f,6.3f,4.4f},1.10f,-.34f,26);bb({5.05f,3.55f,.7f},.92f,.42f,36);bb({7.6f,6.4f,4.6f},1.05f,.34f,30);}}
 V f=norm(ta-ro),rt=norm(cross({0,1,0},f)),up=cross(f,rt);if(ASP<1)fl*=TZ*(16/9.f)/ASP;
 std::vector<V> im(W*Hh);std::atomic<int> row{0};std::vector<std::thread> th;
 for(int k=0;k<(int)std::thread::hardware_concurrency();k++)th.emplace_back([&]{int y;while((y=row++)<Hh)for(int x=0;x<W;x++){R rn{uint32_t(x*1973+y*9277+26699)|1};for(int i=0;i<8;i++)rn();V s;
   for(int i=0;i<spp;i++){F sx=((x+rn())/W*2-1),sy=(1-(y+rn())/Hh*2+TS)/ASP;V d=norm(f*fl+rt*sx+up*sy);V foc=ro+d*(fd/dot(d,f));F a=6.2832f*rn(),r=ap*sqrtf(rn());V o=ro+rt*(r*cosf(a))+up*(r*sinf(a));V q=trace(o,norm(foc-o),rn);F k=max(q.x,max(q.y,q.z));if(k>6)q=q*(6/k);s=s+q;}
   im[y*W+x]=s*(1.f/spp);}});
 for(auto&t:th)t.join();
 // เส้นแสงเสริม (บวกทับ): โครงข่ายบนท้องฟ้า / เส้นข้อมูล
 F S=Hh/810.f;auto proj=[&](V p,F&X,F&Y,F&z){V q=p-ro;z=dot(q,f);X=(dot(q,rt)/z*fl+1)*.5f*W;Y=(1-dot(q,up)/z*fl*ASP+TS)*.5f*Hh;};
 auto dot2=[&](F X,F Y,F r,V col){int R0=ceilf(r*3);for(int y=max(0,(int)Y-R0);y<=min(Hh-1,(int)Y+R0);y++)for(int x=max(0,(int)X-R0);x<=min(W-1,(int)X+R0);x++){F q=((x-X)*(x-X)+(y-Y)*(y-Y))/(r*r);im[y*W+x]=im[y*W+x]+col*expf(-q);}};
 auto line=[&](V a,V b,F r,V ca,V cb){F x0,y0,z0,x1,y1,z1;proj(a,x0,y0,z0);proj(b,x1,y1,z1);if(z0<.3f||z1<.3f)return;F L=hypotf(x1-x0,y1-y0);r*=S;int n=max(2,(int)(L/(r*.6f)));for(int i=0;i<=n;i++){F t=F(i)/n;dot2(x0+(x1-x0)*t,y0+(y1-y0)*t,r,mix(ca,cb,t)*.34f);}};
 if(SC==3){std::vector<V> p;for(int i=0;i<420&&p.size()<150;i++){F s=hash(i,1)<.5f?-1:1;F z=7+13*hash(i,2);F x=s*(2.2f+13*powf(hash(i,3),.8f));F y=4.1f+(.4f+5.2f*hash(i,4))*(.35f+.65f*ss(2,9,fabsf(x)));if(fabsf(x)/z<.40f)continue;if(VAR)continue;bool ok=true;for(auto&q:p)if(dot(q-V{x,y,z},q-V{x,y,z})<.7f)ok=false;if(ok)p.push_back({x,y,z});}
  for(size_t i=0;i<p.size();i++){F w=.35f+.65f*hash(i,9);for(size_t j=i+1;j<p.size();j++){V q=p[i]-p[j];F d=sqrtf(dot(q,q));if(d<2.7f&&p[i].x*p[j].x>0){F a=(1-d/2.7f);line(p[i],p[j],.75f,CYAN*(.55f*a),CYAN*(.55f*a));}}
   F X,Y,z;proj(p[i],X,Y,z);F r=S*(hash(i,11)<.16f?5.2f:2.6f)*10/z;dot2(X,Y,r,mix(CYAN,WHITE,w)*(1.5f+w));
   int gi=roundf(p[i].x/.42f),gj=roundf(p[i].z/.42f);if(hash(i,13)<.34f)line({gi*.42f,hgt(gi,gj),gj*.42f},p[i],.6f,CYAN*.7f,CYAN*.12f);}}
if(SC==1&&VAR){auto arc=[&](V a,V b,F lift,F ph){V m=(a+b)*.5f;m.y+=lift;V pr=a;for(int i=1;i<=70;i++){F t=i/70.f;V q=a*((1-t)*(1-t))+m*(2*t*(1-t))+b*(t*t);F g=powf(cl(1-fabsf(fmodf(t*2+ph,1)-.5f)*2.4f),2);line(pr,q,.9f,CYAN*(.12f+1.f*g),CYAN*(.12f+1.f*g));pr=q;}};
  if(VAR==1){if(ASP>1){arc({-4.7f,1.8f,-.2f},{-1.5f,.3f,.1f},-.7f,.1f);arc({-7.f,4.4f,3.5f},{-1.4f,.3f,.7f},-1.5f,.5f);arc({1.5f,.3f,.1f},{4.8f,2.1f,-.1f},-.8f,.3f);arc({1.4f,.3f,.7f},{7.2f,4.7f,3.7f},-1.6f,.7f);}
   for(int i=0;i<46;i++){F a=6.2832f*hash(i,31),q=1.55f*sqrtf(hash(i,32));V b{q*cosf(a),.32f,CHIP.z+q*sinf(a)};F h=.20f+.55f*hash(i,33);line(b,b+V{0,h,0},.9f,CYAN*(.45f),CYAN*0.f);F X,Y,z;proj(b+V{0,h*hash(i,34),0},X,Y,z);dot2(X,Y,S*(1.2f+1.8f*hash(i,35)),mix(CYAN,WHITE,hash(i,36))*1.1f);}}
  else for(int i=0;i<900;i++){F s=hash(i,1)<.5f?-1:1;F z=1+34*hash(i,2);F x=s*(4.2f+9*hash(i,3)),y=.3f+9.5f*hash(i,4);F L=2.5f+7*hash(i,5);{V q=V{x,y,z+L}-ro;F zz=dot(q,f);if(fabsf(dot(q,rt)/zz*fl)<.60f&&dot(q,up)/zz*fl*ASP>-.5f)continue;}{bool hit=false;for(int j=0;j<=12;j++){F X,Y,zz;proj({x,y,z+L*j/12},X,Y,zz);F yy=Y/Hh,xx=fabsf(X/W-.5f)*2;if(xx>.60f&&((yy>.15f&&yy<.35f)||(yy>.43f&&yy<.67f)))hit=true;}if(hit)continue;}F k=.25f+.9f*powf(hash(i,6),3);line({x,y,z},{x,y,z+L},.8f+.6f*k,mix(CYAN,WHITE,hash(i,7)*.5f)*k,BLUE*0.f);}}
 if(SC==1&&!VAR){// เส้นข้อมูลโค้งจากเอกสารเข้าชิป และจากชิปไปผลลัพธ์
  auto arc=[&](V a,V b,F lift,F ph){V m=(a+b)*.5f;m.y+=lift;V pr=a;for(int i=1;i<=60;i++){F t=i/60.f;V q=a*((1-t)*(1-t))+m*(2*t*(1-t))+b*(t*t);F g=powf(cl(1-fabsf(fmodf(t*2+ph,1)-.5f)*2.4f),2);line(pr,q,.8f,CYAN*(.10f+.9f*g),CYAN*(.10f+.9f*g));pr=q;}};
  V in{-1.2f,.2f,2.2f},ou{1.2f,.2f,2.2f};arc({-5.5f,1.4f,-.2f},in+V{0,0,-.4f},-.7f,.1f);arc({-7.9f,3.5f,3.2f},in,-.9f,.45f);arc({-5.9f,.9f,4.0f},in+V{0,0,.5f},-.35f,.8f);
  arc(ou+V{0,0,-.4f},{5.5f,1.6f,-.2f},-.9f,.3f);arc(ou,{7.8f,3.7f,3.1f},-1.3f,.7f);arc(ou+V{0,0,.5f},{5.9f,.8f,3.9f},-.35f,.0f);}
 // แสงฟุ้ง
 auto blur=[&](std::vector<V>&a,int w,int h,F sg){int r=ceilf(sg*2.6f);std::vector<F>k(r+1);F s=0;for(int i=0;i<=r;i++){k[i]=expf(-i*i/(2*sg*sg));s+=i?2*k[i]:k[i];}for(auto&q:k)q/=s;std::vector<V>b(w*h);
  for(int y=0;y<h;y++)for(int x=0;x<w;x++){V q;for(int i=-r;i<=r;i++)q=q+a[y*w+min(max(x+i,0),w-1)]*k[abs(i)];b[y*w+x]=q;}
  for(int y=0;y<h;y++)for(int x=0;x<w;x++){V q;for(int i=-r;i<=r;i++)q=q+b[min(max(y+i,0),h-1)*w+x]*k[abs(i)];a[y*w+x]=q;}};
 int D=4,w4=W/D,h4=Hh/D;std::vector<V> s4(w4*h4);for(int y=0;y<h4;y++)for(int x=0;x<w4;x++){V q;for(int j=0;j<D;j++)for(int i=0;i<D;i++)q=q+im[(y*D+j)*W+x*D+i];q=q*(1.f/16);s4[y*w4+x]=q;}
 auto A=s4,B=s4,C=s4;blur(A,w4,h4,1.6f*S);blur(B,w4,h4,7*S);blur(C,w4,h4,30*S);
 auto smp=[&](std::vector<V>&a,F x,F y){x=cl(x/D-.5f,0,w4-1.001f);y=cl(y/D-.5f,0,h4-1.001f);int i=x,j=y;F u=x-i,t=y-j;return mix(mix(a[j*w4+i],a[j*w4+i+1],u),mix(a[(j+1)*w4+i],a[(j+1)*w4+i+1],u),t);};
 FILE*o=fopen(v[5],"wb");fprintf(o,"P6\n%d %d\n255\n",W,Hh);R rn{777};for(int y=0;y<Hh;y++)for(int x=0;x<W;x++){V q=im[y*W+x]*.86f+smp(A,x+.5f,y+.5f)*.12f+smp(B,x+.5f,y+.5f)*.13f+smp(C,x+.5f,y+.5f)*.16f;
  q=q*(SC==2?1.25f:SC==3&&VAR?.72f:VAR?1.02f:1.2f);unsigned char px[3];F cc[3]={q.x,q.y,q.z};for(int k=0;k<3;k++){F a=max(0.f,cc[k]);a=(a*(2.51f*a+.03f))/(a*(2.43f*a+.59f)+.14f);a=cl(a);a=a<=.0031308f?a*12.92f:1.055f*powf(a,1/2.4f)-.055f;px[k]=cl(a*255+rn()*1.0f,0,255);}fwrite(px,1,3,o);}
 fclose(o);}
