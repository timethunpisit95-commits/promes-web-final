// ภาพสามมิติของ solution ทั้ง 6 (path tracer เขียนเอง: แก้ว โลหะ กระดาษ แสงฟุ้ง) โทนฟ้า ขาว ดำ
// clang++ -std=c++17 -O3 -ffast-math -march=native solutions.cpp -o solutions
// ./solutions <ฉาก 1-18: 1-6 solution, 7 Dify, 8 Tressence, 9-12 LLMOps RAG Agent Workflow, 13 โถงเสา (ไม่ได้ใช้บนเว็บ), 14-17 Services, 18 หน่วยงานรัฐ> <กว้าง> <สูง> <spp> <เลื่อนวัตถุแนวนอน> <เลื่อนแนวตั้ง> <ซูม> out.ppm   ดูค่าที่ใช้จริงใน render.sh
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <thread>
#include <vector>
#include <atomic>
#include <algorithm>
using F=float; using std::max; using std::min; using std::vector;
struct V{F x=0,y=0,z=0;};
V operator+(V a,V b){return{a.x+b.x,a.y+b.y,a.z+b.z};} V operator-(V a,V b){return{a.x-b.x,a.y-b.y,a.z-b.z};}
V operator*(V a,F s){return{a.x*s,a.y*s,a.z*s};} V operator*(V a,V b){return{a.x*b.x,a.y*b.y,a.z*b.z};}
F dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} V cross(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
F len(V a){return sqrtf(dot(a,a));} V norm(V a){return a*(1/len(a));} V mix(V a,V b,F t){return a*(1-t)+b*t;}
F cl(F x,F a=0,F b=1){return x<a?a:x>b?b:x;} F ss(F a,F b,F x){x=cl((x-a)/(b-a));return x*x*(3-2*x);}
struct R{uint32_t s;F operator()(){s^=s<<13;s^=s>>17;s^=s<<5;return (s>>8)*(1.f/16777216);}};
F hash(int a,int b=0){uint32_t h=a*374761393u+b*668265263u;h=(h^(h>>13))*1274126177u;h^=h>>16;return (h&0xffffff)/16777216.f;}
F noise(F x,F y){int i=floorf(x),j=floorf(y);F u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v;}
const V BLUE{.005f,.16f,.50f},CYAN{.14f,.66f,1.f},WHITE{.86f,.95f,1.f};
int SC=1;
enum{BOX,ELL,CAP,TOR,CYL,BUB};
enum{FLOOR,GLASS,GLASSB,PAPER,NEWS,CARD,METAL,DARK,GLOW,GLOWB,PLASTIC,MIC,RACK,BAR,SLAB,FROST,PLATE,LENS,NODE,RING};
struct P{int t;V c,X,Y,Z,h;F r;int m,id;V lo,hi,b;};
vector<P> ps;
void add(int t,V c,V h,F r,int m,int id=0,F yaw=0,F pitch=0,F roll=0){
 V X{cosf(yaw),0,-sinf(yaw)},Z{sinf(yaw),0,cosf(yaw)},Y{0,1,0};V Y2=Y*cosf(pitch)+Z*sinf(pitch),Z2=Z*cosf(pitch)-Y*sinf(pitch);
 V X3=X*cosf(roll)+Y2*sinf(roll),Y3=Y2*cosf(roll)-X*sinf(roll);
 V b=t==CAP?V{r,h.y+r,r}:t==TOR?V{h.x+r,h.x+r,r}:t==CYL?V{h.x,h.y,h.x}:t==BUB?V{h.x+.02f,h.y*1.62f,h.z+.02f}:h;b=b+V{.003f,.003f,.003f};
 V e{fabsf(X3.x)*b.x+fabsf(Y3.x)*b.y+fabsf(Z2.x)*b.z,fabsf(X3.y)*b.x+fabsf(Y3.y)*b.y+fabsf(Z2.y)*b.z,fabsf(X3.z)*b.x+fabsf(Y3.z)*b.y+fabsf(Z2.z)*b.z};
 ps.push_back({t,c,X3,Y3,Z2,h,r,m,id,c-e,c+e,b});}
void tube(V a,V b,F r,int m,int id=0){V d=b-a;F l=len(d);V y=d*(1/l),x=norm(cross(y,fabsf(y.y)<.9f?V{0,1,0}:V{1,0,0})),z=cross(x,y);V m0=(a+b)*.5f,e{l*.5f+r,l*.5f+r,l*.5f+r};
 V q{fabsf(d.x)*.5f+r+.003f,fabsf(d.y)*.5f+r+.003f,fabsf(d.z)*.5f+r+.003f};ps.push_back({CAP,m0,x,y,z,{0,l*.5f,0},r,m,id,m0-q,m0+q,{r+.003f,l*.5f+r+.003f,r+.003f}});}
const int PRI=77;struct TR{F v[6];int c;};vector<TR> TV;
F tri(F x,F y,F ax,F ay,F bx,F by,F cx,F cy){auto s=[&](F x0,F y0,F x1,F y1,F&sg){F ex=x1-x0,ey=y1-y0,wx=x-x0,wy=y-y0,t=cl((wx*ex+wy*ey)/(ex*ex+ey*ey));F dx=wx-ex*t,dy=wy-ey*t;sg=min(sg,(ex*wy-ey*wx));return dx*dx+dy*dy;};
 F sg=1e9;F d=min(s(ax,ay,bx,by,sg),min(s(bx,by,cx,cy,sg),s(cx,cy,ax,ay,sg)));d=sqrtf(d);return sg>0?-d:d;}
F rr(F x,F y,F hx,F hy,F r){F a=fabsf(x)-hx+r,b=fabsf(y)-hy+r;return min(max(a,b),0.f)+hypotf(max(a,0.f),max(b,0.f))-r;}
F sdf(const P&p,V q){switch(p.t){
 case BOX:{V a{fabsf(q.x)-p.h.x+p.r,fabsf(q.y)-p.h.y+p.r,fabsf(q.z)-p.h.z+p.r};return len({max(a.x,0.f),max(a.y,0.f),max(a.z,0.f)})+min(max(a.x,max(a.y,a.z)),0.f)-p.r;}
 case ELL:{V a{q.x/p.h.x,q.y/p.h.y,q.z/p.h.z},b{a.x/p.h.x,a.y/p.h.y,a.z/p.h.z};F k=len(a),g=len(b);return g<1e-6f?-min(p.h.x,min(p.h.y,p.h.z)):k*(k-1)/g;}
 case CAP:{F y=q.y-cl(q.y,-p.h.y,p.h.y);return sqrtf(q.x*q.x+y*y+q.z*q.z)-p.r;}
 case TOR:{F a=hypotf(q.x,q.y)-p.h.x;return hypotf(a,q.z)-p.r;}
 case CYL:{F a=hypotf(q.x,q.z)-p.h.x+p.r,b=fabsf(q.y)-p.h.y+p.r;return min(max(a,b),0.f)+hypotf(max(a,0.f),max(b,0.f))-p.r;}
 case PRI:{const F*v=TV[p.id].v;F d=tri(q.x,q.y,v[0],v[1],v[2],v[3],v[4],v[5])+.022f;F z=fabsf(q.z)-p.h.z+.022f;return min(max(d,z),0.f)+hypotf(max(d,0.f),max(z,0.f))-.022f;}
 default:{F s=p.id&1?-1:1;F x=q.x*s;F d=rr(q.x,q.y,p.h.x-p.r,p.h.y-p.r,p.h.y*.42f);F u=tri(x,q.y,-p.h.x*.62f,-p.h.y*1.55f,-p.h.x*.10f,-p.h.y*.7f,-p.h.x*.62f,-p.h.y*.7f);
  F k=.08f*p.h.y,hh=max(k-fabsf(d-u),0.f)/k;d=min(d,u)-hh*hh*k*.25f;F z=fabsf(q.z)-p.h.z+p.r;return min(max(d,z),0.f)+hypotf(max(d,0.f),max(z,0.f))-p.r;}}}
struct N{V lo,hi;int a,b,l=-1;};vector<N> bv;
int build(int a,int b){N n;n.lo={1e9,1e9,1e9};n.hi={-1e9,-1e9,-1e9};for(int i=a;i<b;i++){auto&p=ps[i];n.lo={min(n.lo.x,p.lo.x),min(n.lo.y,p.lo.y),min(n.lo.z,p.lo.z)};n.hi={max(n.hi.x,p.hi.x),max(n.hi.y,p.hi.y),max(n.hi.z,p.hi.z)};}
 int k=bv.size();n.a=a;n.b=b;bv.push_back(n);if(b-a>2){V e=n.hi-n.lo;int ax=e.x>e.y&&e.x>e.z?0:e.y>e.z?1:2;int m=(a+b)/2;std::nth_element(ps.begin()+a,ps.begin()+m,ps.begin()+b,[&](const P&p,const P&q){return ax==0?p.c.x<q.c.x:ax==1?p.c.y<q.c.y:p.c.z<q.c.z;});build(a,m);int r=build(m,b);bv[k].l=r;}return k;}
struct H{F t=1e9f;V n,l,ln;int m=-1,id=0;const P*p=0;};
void hitP(const P&p,V o,V d,H&r){V q=o-p.c;V O{dot(q,p.X),dot(q,p.Y),dot(q,p.Z)},D{dot(d,p.X),dot(d,p.Y),dot(d,p.Z)};
 F t0=0,t1=r.t;auto sl=[&](F o,F d,F h){F iv=1/(fabsf(d)<1e-9f?1e-9f:d);F a=(-h-o)*iv,b=(h-o)*iv;if(a>b)std::swap(a,b);t0=max(t0,a);t1=min(t1,b);};
 sl(O.x,D.x,p.b.x);sl(O.y,D.y,p.b.y);sl(O.z,D.z,p.b.z);if(t0>=t1)return;
 F t=t0;for(int i=0;i<90;i++){F s=fabsf(sdf(p,O+D*t));if(s<2.5e-4f){V l=O+D*t;const F e=6e-4f;F c=sdf(p,l);V n{sdf(p,l+V{e,0,0})-c,sdf(p,l+V{0,e,0})-c,sdf(p,l+V{0,0,e})-c};
   if(len(n)<1e-9f)return;n=norm(n);r.t=t;r.l=l;r.ln=n;r.n=norm(p.X*n.x+p.Y*n.y+p.Z*n.z);r.m=p.m;r.id=p.id;r.p=&p;return;}t+=s*.98f;if(t>t1)return;}}
H isect(V o,V d){H r;V iv{1/(fabsf(d.x)<1e-9f?1e-9f:d.x),1/(fabsf(d.y)<1e-9f?1e-9f:d.y),1/(fabsf(d.z)<1e-9f?1e-9f:d.z)};
 if(d.y<0){F t=-o.y*iv.y;if(t>1e-3f){r.t=t;r.n=r.ln={0,1,0};r.l=o+d*t;r.m=FLOOR;}}
 int st[48],n=0;if(!bv.empty())st[n++]=0;while(n){auto&k=bv[st[--n]];F a=(k.lo.x-o.x)*iv.x,b=(k.hi.x-o.x)*iv.x,t0=min(a,b),t1=max(a,b);a=(k.lo.y-o.y)*iv.y;b=(k.hi.y-o.y)*iv.y;t0=max(t0,min(a,b));t1=min(t1,max(a,b));a=(k.lo.z-o.z)*iv.z;b=(k.hi.z-o.z)*iv.z;t0=max(t0,min(a,b));t1=min(t1,max(a,b));
  if(t0>t1||t1<0||t0>r.t)continue;if(k.l<0)for(int i=k.a;i<k.b;i++)hitP(ps[i],o,d,r);else{st[n++]=k.l;st[n++]=&k-&bv[0]+1;}}
 return r;}
struct M{V alb{.02f,.03f,.05f},em;F rough=.3f,f0=.04f;V spec{1,1,1};bool glass=false;V abs;F ior=1.45f;};
F fill(F d,F w=.006f){return cl(.5f-d/w);}
// กระดาษ: x ขวา, y ขึ้นบนหน้า
V page(F x,F y,F hx,F hy,int id,V&em){V c{.70f,.76f,.82f};auto p=[&](F cx,F cy,F w,F h,V k){c=mix(c,k,fill(rr(x-cx,y-cy,w,h,min(w,h)*.3f),.008f));};V ink{.05f,.09f,.16f};
 F sx=0,sy=hy*.80f;F d=hypotf(x-sx,y-sy);c=mix(c,BLUE,fill(fabsf(d-hx*.11f)-.012f));c=mix(c,BLUE,fill(d-hx*.065f));p(0,hy*.60f,hx*.34f,.028f,ink);p(0,hy*.52f,hx*.22f,.020f,ink);
 for(int i=0;i<13;i++){F yy=hy*(.40f-i*.087f);F w=hx*(i%5==4?.45f:.78f-.08f*hash(i,id));p(-hx*.80f+w,yy,w,.0125f,mix(ink,c,.25f));}
 p(hx*.42f,-hy*.80f,hx*.28f,.011f,ink);p(hx*.42f,-hy*.87f,hx*.18f,.011f,ink);
 if(id==1){const F r[4][4]={{0,.60f,.40f,.050f},{-.30f,.40f-.087f*2,.54f,.034f},{-.20f,.40f-.087f*6,.64f,.034f},{-.42f,.40f-.087f*9,.42f,.034f}};for(auto&k:r){F e=rr(x-k[0]*hx,y-k[1]*hy,k[2]*hx,k[3]*hy,.02f);c=mix(c,V{.25f,.62f,.90f},fill(e)*.45f);em=em+V{.03f,.55f,1.2f}*fill(fabsf(e)-.008f);}}
 return c;}
V news(F x,F y,F hx,F hy,int id,V&em){V c{.66f,.72f,.78f},ink{.035f,.06f,.11f};auto p=[&](F cx,F cy,F w,F h,V k){c=mix(c,k,fill(rr(x-cx,y-cy,w,h,.004f),.008f));};
 p(0,hy*.86f,hx*.60f,hy*.050f,ink);p(0,hy*.76f,hx*.90f,.006f,ink);p(0,hy*.72f,hx*.90f,.004f,ink);p(-hx*.22f,hy*.62f,hx*.66f,hy*.034f,ink);p(-hx*.40f,hy*.53f,hx*.48f,hy*.030f,ink);
 bool L=id&1;F px=hx*(L?-.44f:.36f);F ph=rr(x-px,y-hy*.20f,hx*.44f,hy*.24f,.004f);if(ph<.01f){F u=(x-px)/(hx*.44f),v=(y-hy*.20f)/(hy*.24f);V g=mix(V{.02f,.18f,.42f},V{.20f,.56f,.86f},cl(v*.5f+.5f));for(int k=0;k<7;k++){F bx=-.85f+k*.28f,bh=-.9f+1.4f*hash(k,id+3);if(fabsf(u-bx)<.115f&&v<bh)g=V{.012f,.05f,.12f};}c=mix(c,g,fill(ph,.008f));}
 for(int col=0;col<4;col++){F cx=hx*(-.675f+col*.45f);for(int i=0;i<30;i++){F yy=hy*(.42f-i*.045f);if(fabsf(y-yy)>.03f)continue;if(yy>-hy*.08f&&fabsf(cx-px)<hx*.5f)continue;F w=hx*.20f*(hash(i,col+id*7)<.18f?.55f:1);p(cx-hx*.20f+w,yy,w,.0085f,mix(ink,c,.35f));
   if(id<3&&hash(i*3,col+id*11)<.16f){F e=rr(x-(cx-hx*.02f),y-yy,hx*.15f,.020f,.008f);em=em+V{.03f,.55f,1.15f}*(fill(e)*.8f);}}}
 return c;}
M mat(const H&h,V p){M m;V l=h.l,n=h.ln;switch(h.m){
 case FLOOR:{if((SC>=20||SC==18)){m.alb={.006f,.014f,.028f};m.rough=.13f+.05f*noise(p.x*1.4f,p.z*1.4f);m.f0=.06f;break;}m.alb={.006f,.014f,.028f};m.rough=.16f+.10f*noise(p.x*2.2f,p.z*2.2f);m.f0=.055f;
   if(SC==5||SC==1||SC==7||SC>=9){F gx=fabsf(p.x/1.1f-floorf(p.x/1.1f)-.5f),gz=fabsf(p.z/1.1f-floorf(p.z/1.1f)-.5f);F e=min(.5f-gx,.5f-gz)*1.1f;m.em=BLUE*(.35f*fill(e-.006f,.012f)*expf(-.0f*fabsf(p.x)));}
   if(SC==6){F gx=fabsf(p.x/1.2f-floorf(p.x/1.2f)-.5f),gz=fabsf(p.z/1.2f-floorf(p.z/1.2f)-.5f);F e=min(.5f-gx,.5f-gz)*1.2f;if(e<.008f){m.alb={.002f,.003f,.005f};m.f0=.01f;}m.rough=.08f+.05f*noise(p.x*4,p.z*4);m.f0=.08f;}break;}
 case GLASS:m.glass=true;m.abs={1.5f,.42f,.12f};break;
 case GLASSB:m.glass=true;m.abs={4.2f,1.15f,.22f};break;
 case LENS:m.glass=true;m.abs={.10f,.03f,.0f};m.ior=1.5f;break;
 case PLATE:{m.glass=true;m.abs={2.f,.5f,.1f};m.ior=1.2f;F e=rr(l.x,l.z,h.p->h.x-.03f,h.p->h.z-.03f,.05f);if(fabsf(n.y)>.8f)m.em=CYAN*(1.6f*fill(fabsf(e)-.012f));break;}
 case 78:{const V k[3]={{.010f,.17f,.50f},{.018f,.40f,.76f},{.15f,.62f,.92f}};m.alb=k[TV[h.id].c]*.8f;m.em=k[TV[h.id].c]*.30f;m.f0=.05f;m.rough=.10f;break;}
 case FROST:m.alb={.30f,.52f,.70f};m.rough=.35f;m.f0=.05f;break;
 case PAPER:{m.rough=.7f;m.f0=.03f;m.alb={.62f,.69f,.76f};if(n.y>.7f)m.alb=page(l.x,l.z,h.p->h.x,h.p->h.z,h.id,m.em);if(SC==2&&hypotf(p.x,p.z)>2.9f)m.alb=m.alb*V{.16f,.24f,.34f};break;}
 case NEWS:{m.rough=.75f;m.f0=.025f;m.alb={.5f,.57f,.64f};if(n.y>.7f)m.alb=news(l.x,l.z,h.p->h.x,h.p->h.z,h.id,m.em);m.alb=m.alb*mix(V{1,1,1},V{.10f,.17f,.27f},ss(1.6f,5.2f,hypotf(p.x-.5f,p.z+.2f)));break;}
 case CARD:{bool hot=h.id%7==3;m.rough=.38f;m.f0=.05f;m.alb=hot?V{.10f,.42f,.75f}:mix(V{.035f,.11f,.22f},V{.16f,.32f,.50f},hash(h.id,2));if(n.z<-.7f){F hx=h.p->h.x,hy=h.p->h.y;auto L=[&](F cx,F cy,F w,F hh){return fill(rr(l.x-cx*hx,l.y-cy*hy,w*hx,hh,.01f),.01f);};F k=L(-.4f,.62f,.42f,.030f);for(int i=0;i<4;i++)k=max(k,L(-.12f-(i==3?.2f:0),.24f-.24f*i,i==3?.5f:.70f,.016f)*.6f);m.alb=mix(m.alb,WHITE*.8f,k);if(hot)m.em=CYAN*(.22f+1.4f*k);}if(hot&&n.y>.7f)m.em=CYAN*2.2f;break;}
 case METAL:m.alb={0,0,0};m.f0=1;m.spec={.62f,.70f,.78f};m.rough=.20f;break;
 case DARK:m.alb={.010f,.016f,.026f};m.f0=.06f;m.rough=.28f;break;
 case GLOW:m.em=V{1.5f,2.5f,3.0f};break;
 case RING:{// วงแหวนแสง: สว่างจ้าช่วงเดียว แล้วค่อยๆ จางไปรอบวง
  if(h.id==1){F k=h.p->h.x-hypotf(l.x,l.z);m.alb={.001f,.002f,.004f};m.f0=0;m.rough=1;m.em=BLUE*(.55f*expf(-k*.9f)*expf(-powf(l.x/(SC==21?6.f:14.f),2)));{// ผิวโลก: จุดแสงคล้ายแผนที่ และลำแสงพุ่งออกจากขอบโลก
   F R=h.p->h.x,Y=fabsf(l.z),Z=sqrtf(max(0.f,R*R-l.x*l.x-Y*Y)),q=SC==21?.62f:.60f;F a=atan2f(Y,Z)*R/q,b=asinf(cl(l.x/R,-1,1))*R/q;F i=floorf(a+.5f);b+=.5f*fmodf(fabsf(i),2);F jn=floorf(b+.5f);F d=hypotf(a-i,b-jn);F wx=jn*.10f+1.1f*sinf(i*.17f+jn*.05f)+40.f,wy=i*.11f+1.1f*sinf(jn*.13f+1.f)+40.f;F ln=noise(wx*.8f+wy*.6f,wy*.8f-wx*.6f+90.f)*.62f+noise(wx*2.3f-wy*1.1f+200.f,wy*2.3f+wx*1.1f)*.38f;F on=ss(.47f,.56f,ln);F hs=hash((int)jn+900,(int)i+400);F fade=expf(-powf(l.x/(SC==21?9.f:19.f),2));m.em=m.em+mix(BLUE*1.2f,mix(CYAN,WHITE,.35f),hs)*(fill(d-.17f,.10f)*fade*(.07f+on*(.45f+1.6f*hs*hs)));
   {F kk=max(0.f,R-hypotf(l.x,Y))+.25f,sp=SC==21?.30f:.42f,t=l.x/kk/sp,ti=floorf(t+.5f),h1=hash((int)ti+500,7),dd=fabsf(t-ti)*sp*kk;F lw=.018f+.012f*kk;F seg=ss(.38f,.62f,noise(kk*(.9f+.8f*h1)+h1*40.f+50.f,h1*9.f+60.f));F br=h1<.62f?1.f:0.f;F fd2=expf(-powf(l.x/(SC==21?8.f:17.f),2))*ss(0.f,.8f,kk-.25f);m.em=m.em+mix(BLUE*1.3f,mix(CYAN,WHITE,.3f),seg)*(br*fd2*fill(dd-lw,lw*1.2f)*(.22f+1.9f*seg));}}
  break;}
  if(h.id==2){m.em=mix(BLUE,CYAN,.7f)*1.1f;break;}
  F a=atan2f(l.y,l.x);if(SC==20||SC==21){F k=expf(-powf(l.x/(SC==21?5.f:11.f),2));m.em=mix(BLUE,mix(CYAN,WHITE,.75f),k)*(.05f+4.2f*k);}
  else{F q=a-2.1f;while(q>3.1416f)q-=6.2832f;while(q<-3.1416f)q+=6.2832f;F k=expf(-q*q*.75f);m.em=mix(BLUE,mix(CYAN,WHITE,.6f),k)*(.28f+3.4f*k);}break;}
 case GLOWB:m.em=CYAN*1.9f;break;
 case PLASTIC:m.alb={.012f,.22f,.62f};m.f0=.05f;m.rough=.16f;m.em=BLUE*.12f;break;
 case MIC:{F a=atan2f(l.x,l.z)*h.p->r;F u=(a+l.y)*17,v=(a-l.y)*17;F e=min(fabsf(u-roundf(u)),fabsf(v-roundf(v)));m.f0=1;m.spec={.66f,.74f,.82f};m.rough=.24f;m.alb={0,0,0};if(e>.17f){m.f0=.03f;m.alb={.004f,.008f,.014f};m.spec={1,1,1};}break;}
 case RACK:{m.alb={.016f,.024f,.036f};m.rough=.30f;m.f0=.06f;int rk=h.id;F hx=h.p->h.x,H2=h.p->h.y*2;
   if(n.z<-.7f){F x=l.x,y=l.y+h.p->h.y,ez=hx-fabsf(x);if(ez<.022f)m.em=CYAN*(1.3f+1.4f*(hash(rk,1)>.55f));
    else if(ez>.075f&&y>.16f&&y<H2-.13f){F u=(y-.16f)/.118f;int k=u;F f=u-k,ty=hash(k,rk);if(f<.06f||f>.94f)m.alb={.001f,.002f,.003f};
     else{F zz=x/hx;int led=floorf((zz+1)*24);F lf=(zz+1)*24-led;if(ty<.52f){bool on=hash(led+k*57,rk*13+1)<.44f;if(led>4&&led<38&&fabsf(f-.5f)<.15f&&fabsf(lf-.5f)<.28f)m.em=on?mix(CYAN,WHITE,hash(led,k+rk))*(.9f+2.0f*hash(led*3,k)):BLUE*.12f;}
      else if(ty<.8f){bool hole=hypotf(lf-.5f,fmodf(f*4,1)-.5f)<.33f;if(hole)m.alb={.001f,.002f,.004f};m.em=BLUE*(hole?.14f:.03f);if(led>=43&&fabsf(f-.5f)<.2f)m.em=CYAN*2.f;}
      else{F q=fabsf(f-.5f);if(q<.06f&&fabsf(zz)<.8f)m.em=CYAN*(1.f+1.6f*hash(k,rk+9));}}}}break;}
 case BAR:{F u=(l.y+h.p->h.y+h.p->r)/(2*(h.p->h.y+h.p->r));F b=(h.id%100)/99.f;V c=mix(BLUE*.9f,mix(CYAN,WHITE,.55f),u*u);c=mix(BLUE*1.3f,mix(CYAN,WHITE,.35f),cl(u*1.1f));m.alb=c*.22f;m.f0=.05f;m.rough=.16f;m.em=c*(.12f+1.5f*b*u*u)*expf(-max(0.f,p.z-1.2f)*.10f);break;}
 case NODE:{m.alb={.008f,.060f,.165f};m.f0=.06f;m.rough=.16f;if(n.z<-.7f){F e=rr(l.x,l.y,h.p->h.x-.035f,h.p->h.y-.035f,.07f);m.em=CYAN*(1.5f*fill(fabsf(e)-.013f))+BLUE*(.16f+.22f*(l.y/h.p->h.y));}break;}
 case SLAB:{m.alb={.012f,.03f,.06f};m.rough=.14f;m.f0=.08f;if(n.y>.8f){F gx=fabsf(l.x/.9f-floorf(l.x/.9f)-.5f),gz=fabsf(l.z/.9f-floorf(l.z/.9f)-.5f);m.em=BLUE*(.9f*fill(min(.5f-gx,.5f-gz)*.9f-.006f,.010f));F e=rr(l.x,l.z,h.p->h.x-.07f,h.p->h.z-.07f,.05f);m.em=m.em+CYAN*(1.2f*fill(fabsf(e)-.010f));}break;}
 }return m;}
V HL{0,0,1};F HA=.34f,HK=16;
V sky(V d,bool cam){F y=d.y+(SC==21?.34f:0.f);V c=mix(V{.004f,.026f,.062f},V{.0008f,.004f,.011f},ss(-.02f,.42f,y));if((SC>=20||SC==18)){c=mix(V{.004f,.028f,.072f},V{.0008f,.004f,.012f},ss(-.02f,.42f,y));F k=max(0.f,1-dot(d,HL));c=c+V{.012f,.12f,.28f}*(HA*expf(-k*HK));}if(cam)return c;
 auto sb=[&](V a,F u,F v,V col){a=norm(a);V r=norm(cross({0,1,0},a)),w=cross(a,r);F k=dot(d,a);if(k<=0)return;F x=fabsf(dot(d,r)/k),z=fabsf(dot(d,w)/k);c=c+col*(ss(u*1.15f,u*.85f,x)*ss(v*1.15f,v*.85f,z));};
 sb({.55f,1.f,-.35f},.55f,.42f,V{2.3f,2.9f,3.3f});if(SC!=6)sb({-1.f,.55f,.15f},.30f,.75f,V{.25f,1.25f,2.3f}*(SC==5?.45f:1.f));sb({.35f,.42f,1.f},.9f,.13f,V{.18f,.75f,1.35f}*(SC>=5?.45f:1.f));sb({1.f,.35f,.1f},.12f,.7f,V{1.9f,2.5f,2.9f});if(SC!=2&&SC!=4)sb({-.3f,.5f,-1.f},.5f,.12f,V{.5f,.9f,1.2f});return c;}
F FOG=.05f,FOG0=11;
V trace(V o,V d,R&rn){V L,T{1,1,1};int b=0;bool cam=true,dim=false;F tot=0;for(int it=0;it<18;it++){H h=isect(o,d);if(h.m<0||h.t>80){L=L+T*sky(d,cam||dim);break;}
  V p=o+d*h.t;M m=mat(h,p);bool in=dot(h.n,d)>0;if(m.glass&&in)T=T*V{expf(-m.abs.x*h.t),expf(-m.abs.y*h.t),expf(-m.abs.z*h.t)};tot+=h.t;
  F fg=cam?1-expf(-max(0.f,tot-FOG0)*FOG):0;V e=m.em;if(b>0){F k=max(e.x,max(e.y,e.z));if(k>1.6f)e=e*(1.6f/k);}L=L+T*(e*(1-fg)+sky(norm({d.x,.02f,d.z}),true)*fg);T=T*(1-fg);
  V n=in?h.n*-1:h.n;F c=cl(-dot(n,d));
  if(m.glass){F eta=in?m.ior:1/m.ior,k=1-eta*eta*(1-c*c);F r0=(1-m.ior)/(1+m.ior);r0*=r0;F fr=1;if(k>0){F cc=in?sqrtf(k):c;fr=r0+(1-r0)*powf(1-cc,5);}
   if(!in&&h.m!=LENS)L=L+T*(CYAN*(.16f*powf(1-c,3)));
   if(rn()<fr){d=norm(d+n*(2*c));o=p+n*.0016f;if(it>0)cam=false;else cam=false;}else{d=norm(d*eta+n*(eta*c-sqrtf(k)));o=p-n*.0016f;}
   if(it>5&&rn()<.25f)break;if(it>5)T=T*1.333f;continue;}
  cam=false;dim=h.m==FLOOR&&SC>=18;if(++b>4)break;F fr=m.f0+(1-m.f0)*powf(1-c,5)*(1-m.rough*.6f);bool met=m.f0>.9f;F ps_=met?1:cl(fr+.15f,0,.95f);
  F a=6.2832f*rn(),u=rn();V t1=norm(cross(fabsf(n.y)<.9f?V{0,1,0}:V{1,0,0},n)),t2=cross(n,t1);
  if(rn()<ps_){V r=d+n*(2*c);F rg=m.rough*m.rough;F ph=atanf(rg*sqrtf(u/(1.0001f-u)));V s1=norm(cross(fabsf(r.y)<.9f?V{0,1,0}:V{1,0,0},r)),s2=cross(r,s1);V q=norm(r*cosf(ph)+(s1*cosf(a)+s2*sinf(a))*sinf(ph));d=dot(q,n)<=0?r:q;T=T*(met?m.spec:V{1,1,1}*(fr/ps_));}
  else{F s=sqrtf(u);d=norm(t1*(s*cosf(a))+t2*(s*sinf(a))+n*sqrtf(1-u));T=T*(m.alb*((1-fr)/(1-ps_)));}
  o=p+n*.0016f;F q=max(T.x,max(T.y,T.z));if(q<.004f)break;if(b>2){F k=cl(q*2,.1f,1);if(rn()>k)break;T=T*(1/k);}}
 return L;}
V ro,ta;F fl=1.9f,ap=.03f,fd=0;
// การ์ดขั้นตอนแบบ workflow: แผ่นแก้วตั้ง มีไอคอนและแถบข้อความเรืองแสง
void node(V c,F w,F h,F yw,int m,int bars=2){V x{cosf(yw),0,-sinf(yw)},z{sinf(yw),0,cosf(yw)};add(BOX,c,{w,h,.13f},.07f,m==GLASSB?NODE:m==GLASS?NODE:m,0,yw);V f=c-z*.145f;
 add(BOX,f-x*(w-.30f)+V{0,h-.28f,0},{.15f,.15f,.05f},.04f,FROST,0,yw);add(BOX,f-x*(w-.62f-w*.36f)+V{0,h-.28f,0},{w*.36f,.045f,.018f},.016f,GLOW,0,yw);
 for(int i=0;i<bars;i++){F q=(w-.18f)*(i%2?.62f:.92f);add(BOX,f-x*(w-.16f-q)+V{0,h-.66f-.22f*i,0},{q,.028f,.014f},.012f,GLOWB,0,yw);}}
void curve(V a,V b,F lift=0,F rad=.024f){V p=a;V d{(b.x-a.x)*.5f,lift,0};V c1=a+d,c2=b-V{d.x,-lift,0};for(int i=1;i<=22;i++){F t=i/22.f,u=1-t;V q=a*(u*u*u)+c1*(3*u*u*t)+c2*(3*u*t*t)+b*(t*t*t);tube(p,q,rad,GLOWB);p=q;}add(ELL,a,V{1,1,1}*.075f,0,GLOW);add(ELL,b,V{1,1,1}*.075f,0,GLOW);}
void scene(){
 if(SC==1){// ถามตอบจากคลังความรู้: แฟ้มเอกสารเรียงเป็นแถว + กล่องข้อความแก้ว
  ro={-3.2f,3.7f,-10.5f};ta={.55f,2.15f,-.6f};ap=.055f;fd=10.3f;
  for(int c=-4;c<=3;c++)for(int r=0;r<13;r++){int id=(c+4)*17+r*5;if(c<-1&&id%7==3)id++;F x=c*2.3f+.2f,z=-1.4f+r*.72f;F up=id%7==3?.42f:0;add(BOX,{x,.72f+up+.06f*hash(id,5),z},{.96f,.66f,.035f},.03f,CARD,id,0,.16f);}
  add(BUB,{.35f,3.35f,-1.1f},{1.75f,.98f,.20f},.09f,GLASS,0,-.30f,-.04f);for(int i=0;i<3;i++){F s=(i-1)*.62f;add(ELL,{.35f+s*cosf(.30f),3.35f,-1.1f+s*sinf(.30f)},{.155f,.155f,.115f},0,GLOW,0,-.3f);}
  add(BUB,{2.75f,1.95f,-2.3f},{1.02f,.56f,.17f},.08f,PLASTIC,1,-.42f,-.05f);for(int i=0;i<2;i++){V x{cosf(-.42f),0,-sinf(-.42f)},z{sinf(-.42f),0,cosf(-.42f)};V c=V{2.75f,1.95f+.15f-.28f*i,-2.3f}+z*-.185f+x*(i?-.18f:0.f);add(BOX,c,{i?.44f:.62f,.045f,.02f},.02f,GLOW,0,-.42f,-.05f);}
  add(BUB,{-1.9f,2.55f,1.6f},{.95f,.55f,.15f},.07f,GLASSB,1,-.1f,0);
  for(int i=0;i<34;i++){F a=hash(i,1),q=hash(i,2);F t=hash(i,3);V s{(a-.5f)*6,1.5f,q*4-1},e{.35f,2.6f,-1.f};V p=mix(s,e,t*.85f);add(ELL,p,V{1,1,1}*(.018f+.022f*hash(i,4)),0,GLOWB);}
 }else if(SC==2){// OCR: เอกสารซ้อน + แผ่นแก้วสแกน + ข้อมูลที่ดึงออกมา
  ro={-4.2f,6.6f,-6.6f};ta={.1f,1.05f,.0f};ap=.05f;fd=9.7f;fl=2.05f;
  for(int i=0;i<16;i++)add(BOX,{.05f*(hash(i,1)-.5f),.03f+i*.045f,.05f*(hash(i,2)-.5f)},{1.55f,.012f,2.1f},.008f,PAPER,9,.10f+.10f*(hash(i,3)-.5f));
  add(BOX,{0,.80f,0},{1.55f,.014f,2.1f},.008f,PAPER,1,.10f);
  add(BOX,{0,1.55f,.0f},{1.85f,.045f,2.4f},.03f,PLATE,0,.10f);
  V X{cosf(.1f),0,-sinf(.1f)},Z{sinf(.1f),0,cosf(.1f)};add(BOX,V{0,1.18f,0}+Z*.55f,{1.72f,.018f,.022f},.015f,GLOW,0,.10f);
  const F t[5][4]={{.35f,1.35f,.78f,1.80f},{-.65f,.62f,.62f,1.98f},{.85f,.05f,.70f,2.25f},{-.45f,-.75f,.80f,1.95f},{.95f,-1.50f,.56f,1.85f}};int k=0;for(auto&q:t){V c=X*q[0]+Z*q[1];c.y=q[3];add(BOX,c,{q[2],.060f,.24f},.045f,k==0||k==3?GLASSB:GLASS,k,.10f);V c2=c;c2.y+=.075f;add(BOX,c2-X*(q[2]*.22f),{q[2]*.56f,.012f,.030f},.011f,GLOW,0,.10f);add(ELL,c2+X*(q[2]*.72f),{.05f,.02f,.05f},0,GLOWB);tube({c.x,.85f,c.z},{c.x,q[3]-.07f,c.z},.0075f,GLOWB);k++;}
  for(int s=0;s<5;s++){const F q[5][3]={{-3.6f,4.4f,.25f},{-7.2f,7.4f,-.2f},{4.6f,1.8f,.4f},{1.3f,5.8f,-.05f},{-3.2f,9.6f,.1f}};int n=8+hash(s,9)*16;for(int i=0;i<n;i++)add(BOX,{q[s][0]+.1f*hash(i,s),.03f+i*.045f,q[s][1]+.1f*hash(i,s+7)},{1.55f,.012f,2.1f},.008f,PAPER,9,q[s][2]+.12f*(hash(i,s+3)-.5f));}
 }else if(SC==3){// ประชุมและ call center: ไมโครโฟน + คลื่นเสียง
  ro={-2.6f,2.5f,-10.f};ta={.2f,1.95f,0};ap=.060f;fd=9.6f;fl=2.0f;
  add(CAP,{1.15f,3.25f,-.9f},{0,.42f,0},.74f,MIC,0,.2f,-.12f,-.10f);add(CYL,{1.06f,2.62f,-.82f},{.80f,.10f,.8f},.05f,METAL,0,.2f,-.12f,-.10f);add(CYL,{.97f,1.95f,-.74f},{.60f,.62f,.6f},.10f,DARK,0,.2f,-.12f,-.10f);add(CYL,{.93f,1.62f,-.70f},{.615f,.030f,.6f},.02f,GLOWB,0,.2f,-.12f,-.10f);
  add(CYL,{.86f,.75f,-.64f},{.09f,.75f,.1f},.02f,METAL);add(CYL,{.86f,.07f,-.64f},{.95f,.07f,.9f},.05f,DARK);add(CYL,{.86f,.145f,-.64f},{.97f,.012f,.9f},.01f,METAL);
  for(int r=0;r<7;r++)for(int i=0;i<62;i++){F x=-10.5f+i*.36f,z=1.0f+r*.95f+.05f*(x-1)*(x-1)*.35f;F en=expf(-(x-1)*(x-1)*.028f)*.8f+.2f;F a=fabsf(sinf(i*.47f+r*1.1f)*cosf(i*.19f-r*.7f))*.8f+.2f*hash(i,r);F hh=.05f+2.0f*en*a*(1-.06f*r);add(CAP,{x,1.75f+.0f*r,z},{0,hh,0},.085f,BAR,(int)(99*cl(en*a*1.15f)));}
 }else if(SC==4){// วิเคราะห์ข่าวและงานวิจัย: หนังสือพิมพ์ + แว่นขยาย
  ro={-3.0f,6.0f,-6.6f};ta={.15f,.45f,.0f};ap=.045f;fd=8.6f;fl=1.95f;
  const F q[13][4]={{0,0,.16f,1},{3.3f,1.6f,-.30f,2},{-3.4f,1.0f,-.18f,0},{1.6f,4.0f,.10f,3},{-2.0f,4.6f,.35f,4},{4.9f,-1.6f,.22f,4},{-6.6f,3.1f,.15f,5},{5.6f,4.9f,.4f,6},{-5.6f,-1.3f,.38f,7},{-5.8f,6.8f,-.2f,3},{.4f,7.8f,-.25f,5},{2.0f,-3.4f,-.12f,7},{-2.6f,-3.2f,-.3f,6}};
  int k=0;for(auto&a:q){F y=.02f+.05f*(13-k);for(int s=0;s<3;s++)add(BOX,{a[0]+.03f*s,y-.012f*s,a[1]-.02f*s},{1.75f,.006f,2.35f},.004f,NEWS,a[3],a[2]+.012f*s);k++;}
  V c{.55f,1.75f,-.15f};F yw=.35f,pt=1.5708f-.20f;add(ELL,c,{1.12f,1.12f,.22f},0,LENS,0,yw,pt);add(TOR,c,{1.19f,1.19f,0},.105f,METAL,0,yw,pt);
  P&t=ps.back();V dir=norm(t.X*.78f-t.Y*.62f);tube(c+dir*1.27f,c+dir*1.62f,.085f,METAL);tube(c+dir*1.72f,c+dir*3.25f,.165f,DARK);tube(c+dir*1.66f,c+dir*1.70f,.185f,GLOWB);
 }else if(SC==5){// dashboard: กราฟแท่งแก้วบนฐาน
  ro={-5.0f,4.6f,-9.2f};ta={.1f,1.45f,0};ap=.055f;fd=10.2f;fl=1.95f;
  add(BOX,{0,.12f,0},{3.3f,.12f,2.4f},.06f,SLAB);
  for(int i=0;i<6;i++)for(int j=0;j<4;j++){F x=-2.6f+i*1.04f,z=-1.65f+j*1.1f;F hh=(.28f+.27f*i*(.75f+.5f*hash(i,j+4))+.16f*j)*.62f;int w=(i*3+j*5)%7;int m=w==0?PLASTIC:w==3?FROST:w%2?GLASS:GLASSB;add(BOX,{x,.25f+hh,z},{.36f,hh,.36f},.05f,m,i);if(m==GLASS||m==GLASSB)add(BOX,{x,.27f,z},{.27f,.012f,.27f},.01f,GLOWB);}
  V pr;for(int i=0;i<6;i++){V p{-2.6f+i*1.04f,1.55f+.42f*i+.45f*(hash(i,21)-.5f),-2.05f};add(ELL,p,V{.12f,.12f,.12f},0,GLOW);if(i)tube(pr,p,.035f,GLOWB);pr=p;}
  add(BOX,{-1.3f,2.55f,3.2f},{1.7f,1.25f,.05f},.04f,GLASSB,0,-.18f);{V x{cosf(-.18f),0,-sinf(-.18f)},z{sinf(-.18f),0,cosf(-.18f)};V c=V{-1.3f,2.55f,3.2f}-z*.09f;add(TOR,c-x*.8f,{.55f,.55f,0},.085f,GLOWB,0,-.18f);for(int i=0;i<4;i++)add(BOX,c+x*(.75f-.1f*(i%2))+V{0,.55f-.36f*i,0},{.62f-.1f*(i%2),.045f,.02f},.02f,GLOW,0,-.18f);}
  add(BOX,{3.0f,3.1f,3.6f},{1.2f,.85f,.05f},.04f,GLASS,0,.12f);for(int i=0;i<6;i++)add(BOX,{2.2f+i*.32f,2.5f+.09f*(i+1)+.1f*hash(i,2),3.48f},{.09f,.09f*(i+1)+.1f*hash(i,2),.02f},.02f,GLOWB,0,.12f);

 }else if(SC==7){// หน้า Dify: workflow จากแผ่นแก้วต่อกัน
  ro={-3.4f,3.5f,-10.4f};ta={.25f,2.0f,0};ap=.05f;fd=10.8f;fl=1.85f;
  node({-2.7f,2.0f,-.3f},.95f,.72f,0,GLASS);node({.0f,3.25f,.5f},1.05f,.78f,0,GLASSB,3);node({.2f,.95f,-.6f},1.05f,.72f,0,GLASS);node({3.0f,2.35f,.1f},1.10f,.92f,0,GLASS,4);
  curve({-1.72f,2.05f,-.3f},{-1.08f,3.25f,.5f});curve({-1.72f,1.95f,-.3f},{-.88f,.95f,-.6f});curve({1.08f,3.25f,.5f},{1.87f,2.55f,.1f});curve({1.28f,.95f,-.6f},{1.87f,2.15f,.1f});
  node({-5.7f,2.9f,3.2f},.9f,.66f,0,GLASSB);node({-6.0f,1.0f,1.6f},.9f,.66f,0,GLASSB);curve({-4.78f,2.9f,3.2f},{-3.68f,2.1f,-.3f});curve({-5.08f,1.0f,1.6f},{-3.68f,1.9f,-.3f});node({2.4f,4.7f,4.4f},.95f,.66f,0,GLASSB);node({-1.8f,4.6f,5.5f},.95f,.66f,0,GLASSB);curve({-.8f,4.6f,5.5f},{1.42f,4.7f,4.4f});
 }else if(SC==8){// Tressence: เอกสารผ่านเครื่องอ่าน ออกมาเป็นตารางข้อมูล
  ro={-3.6f,4.4f,-9.6f};ta={.15f,1.35f,0};ap=.05f;fd=10.2f;fl=1.95f;
  add(BOX,{0,.16f,0},{9.f,.16f,1.35f},.05f,DARK);for(int s=-1;s<=1;s+=2)add(BOX,{0,.33f,s*1.22f},{9.f,.018f,.03f},.012f,GLOWB);
  for(int s=-1;s<=1;s+=2)for(int q=-1;q<=1;q+=2)add(BOX,{q*.56f,1.55f,s*1.62f},{.15f,1.45f,.20f},.07f,METAL);add(BOX,{0,3.05f,0},{.74f,.30f,1.86f},.14f,NODE);add(BOX,{0,1.55f,-1.62f},{.46f,1.25f,.05f},.03f,GLASS);add(BOX,{0,1.55f,0},{.05f,1.22f,1.38f},.03f,GLASS);add(BOX,{-.70f,2.72f,0},{.03f,.03f,1.30f},.02f,GLOW);add(BOX,{.70f,2.72f,0},{.03f,.03f,1.30f},.02f,GLOW);add(BOX,{-.45f,3.08f,-1.845f},{.16f,.05f,.02f},.015f,GLOWB);add(BOX,{.18f,3.08f,-1.845f},{.34f,.03f,.02f},.012f,GLOW);
  for(int i=0;i<4;i++)for(int k=0;k<(i==0?1:4);k++){F x=-1.75f-i*2.15f;add(BOX,{x+.02f*k,.42f+(i==0?.55f:0.f)+.03f*(3-k),.02f*k},{.86f,.010f,1.12f},.006f,PAPER,i==0&&k==0?1:9,i==0?0.f:.05f*(hash(i,k)-.5f),0,i==0?.10f:0.f);}
  for(int c=0;c<3;c++)for(int rw=0;rw<4;rw++){V p{2.05f+c*1.18f,.72f+rw*.52f,-.55f};int m=rw==3?PLASTIC:(c+rw)%2?GLASS:GLASSB;add(BOX,p,{.54f,.215f,.10f},.05f,m==GLASS?NODE:m);V q=p-V{0,0,.115f};F w=.20f+.16f*hash(c,rw);add(BOX,q-V{.38f-w,0,0},{w,rw==3?.042f:.028f,.014f},.012f,rw==3?GLOW:GLOWB);}
  for(int i=0;i<22;i++){F t=hash(i,51);add(ELL,V{.5f+t*1.1f,.6f+2.f*hash(i,52),-.6f+1.2f*hash(i,53)},V{1,1,1}*(.018f+.03f*hash(i,54)),0,GLOWB);}
 }else if(SC==9){// LLMOps: แผงควบคุมและกราฟการทำงาน
  ro={-3.2f,3.6f,-8.6f};ta={0,1.75f,0};ap=.045f;fd=9.f;fl=2.1f;
  add(BOX,{0,2.35f,.6f},{2.5f,1.45f,.07f},.06f,GLASSB);V pr;const F yv[9]={1.7f,2.1f,1.95f,2.5f,2.3f,2.85f,2.65f,3.15f,3.35f};for(int i=0;i<9;i++){V p{-2.1f+i*.525f,yv[i]-.05f,.46f};add(ELL,p,V{1,1,1}*.075f,0,GLOW);if(i)tube(pr,p,.03f,GLOWB);pr=p;add(BOX,{p.x,1.05f+(yv[i]-1.45f)*.22f,.48f},{.13f,(yv[i]-1.45f)*.22f+.03f,.02f},.015f,PLASTIC);}
  add(BOX,{0,.20f,-1.1f},{2.5f,.16f,.95f},.08f,DARK,0,0,-.10f);for(int i=0;i<5;i++){F x=-2.f+i*1.f,z=-1.1f+.55f*(hash(i,3)*1.4f-.7f);add(BOX,{x,.37f,-1.1f},{.035f,.02f,.72f},.015f,GLOWB,0,0,-.10f);add(CYL,{x,.47f,z},{.21f,.10f,.21f},.05f,i==2?PLASTIC:METAL);}
 }else if(SC==10){// RAG: หยิบเอกสารที่ตรงคำถามมาตอบ
  ro={-3.0f,3.5f,-8.4f};ta={.05f,1.75f,-.1f};ap=.05f;fd=8.9f;fl=2.05f;
  for(int i=0;i<11;i++){bool hot=i==4;add(BOX,{-.9f+.02f*i,hot?1.75f:.90f,-1.3f+i*.42f},{1.35f,.88f,.035f},.03f,CARD,hot?3:i*7+1,0,.14f);}
  add(BUB,{1.75f,3.05f,-1.5f},{1.15f,.70f,.18f},.08f,PLASTIC,0,-.28f);{V x{cosf(-.28f),0,-sinf(-.28f)},z{sinf(-.28f),0,cosf(-.28f)};for(int i=0;i<3;i++){F w=i==2?.42f:.76f;add(BOX,V{1.75f,3.33f-.27f*i,-1.5f}-z*.195f-x*(.78f-w),{w,.042f,.02f},.016f,GLOW,0,-.28f);}}
  curve({-.35f,2.75f,.35f},{1.15f,3.5f,-1.2f},.5f);
 }else if(SC==11){// Agent: แกน AI เลือกใช้เครื่องมือรอบตัว
  ro={-3.4f,4.6f,-8.2f};ta={0,1.25f,0};ap=.045f;fd=9.7f;fl=2.0f;
  add(BOX,{0,.55f,0},{1.15f,.18f,1.15f},.07f,DARK);add(BOX,{0,.86f,0},{.78f,.15f,.78f},.06f,PLASTIC);add(BOX,{0,1.03f,0},{.52f,.02f,.52f},.02f,GLOW);add(BOX,{0,1.30f,0},{.62f,.16f,.62f},.08f,GLASS);for(int i=0;i<6;i++)for(int s=0;s<4;s++){F u=-.8f+.32f*i;V p=s==0?V{u,.42f,-1.32f}:s==1?V{u,.42f,1.32f}:s==2?V{-1.32f,.42f,u}:V{1.32f,.42f,u};add(BOX,p,s<2?V{.05f,.04f,.2f}:V{.2f,.04f,.05f},.02f,METAL);}
  const F q[5][3]={{-2.6f,2.0f,-.5f},{-1.55f,2.95f,1.7f},{1.0f,3.25f,1.9f},{2.75f,2.25f,.2f},{2.2f,1.2f,-2.0f}};for(int k=0;k<5;k++){V c{q[k][0],q[k][1],q[k][2]};F y=-.18f;V x{cosf(y),0,-sinf(y)},z{sinf(y),0,cosf(y)};add(BOX,c,{.62f,.62f,.12f},.12f,k%2?GLASSB:GLASS,0,y);V f=c-z*.14f;
   if(k==0){add(TOR,f+x*-.06f+V{0,.07f,0},{.22f,.22f,0},.045f,GLOW,0,y);tube(f+x*.10f+V{0,-.10f,0},f+x*.28f+V{0,-.28f,0},.045f,GLOW);}
   else if(k==1){for(int i=0;i<3;i++)add(BOX,f+V{0,.2f-.2f*i,0},{i==2?.2f:.34f,.045f,.02f},.016f,GLOW,0,y);}
   else if(k==2){for(int i=0;i<3;i++)add(BOX,f+x*(-.24f+.24f*i)+V{0,-.3f+.12f*(i+1),0},{.075f,.12f*(i+1),.02f},.016f,GLOW,0,y);}
   else if(k==3){tube(f+x*-.12f+V{0,.24f,0},f+x*-.34f,.04f,GLOW);tube(f+x*-.34f,f+x*-.12f+V{0,-.24f,0},.04f,GLOW);tube(f+x*.12f+V{0,.24f,0},f+x*.34f,.04f,GLOW);tube(f+x*.34f,f+x*.12f+V{0,-.24f,0},.04f,GLOW);}
   else{add(BOX,f,{.34f,.25f,.02f},.02f,GLOWB,0,y);tube(f+x*-.32f+V{0,.2f,-.03f},f+V{0,-.04f,-.03f},.03f,GLOW);tube(f+V{0,-.04f,-.03f},f+x*.32f+V{0,.2f,-.03f},.03f,GLOW);}
   V b=norm(V{c.x,0,c.z});tube(V{b.x*1.1f,.75f,b.z*1.1f},V{c.x-b.x*.1f,c.y-.62f,c.z},.022f,GLOWB);}
 }else if(SC==12){// Workflow: สามขั้นต่อกัน
  ro={-3.6f,3.1f,-8.8f};ta={0,1.75f,0};ap=.05f;fd=9.5f;fl=2.0f;
  node({-2.25f,1.35f,-.8f},.90f,.72f,-.05f,GLASS);node({.05f,2.55f,.2f},.95f,.78f,-.05f,GLASSB,3);node({2.35f,1.45f,-.3f},.92f,.75f,-.05f,GLASS);curve({-1.32f,1.4f,-.8f},{-.93f,2.55f,.2f});curve({1.03f,2.55f,.2f},{1.42f,1.5f,-.3f});node({2.2f,3.9f,3.4f},.9f,.66f,0,GLASSB);node({-2.4f,3.6f,4.0f},.9f,.66f,0,GLASSB);
 }else if(SC==13){// ปิดท้ายหน้าแรก: โถงเสาหน่วยงานรัฐ เส้นข้อมูลวิ่งเข้าหาแสงปลายทาง
  ro={0,1.75f,-7.5f};ta={0,2.35f,6};ap=.02f;fd=11;fl=1.25f;
  for(int i=0;i<11;i++)for(int s=-1;s<=1;s+=2)for(int r=0;r<2;r++){F x=s*(3.9f+r*3.3f),z=-2.4f+i*3.6f;
   add(BOX,{x,.22f,z},{.86f,.22f,.86f},.05f,DARK);add(BOX,{x,.46f,z},{.80f,.018f,.80f},.015f,GLOWB);add(CYL,{x,3.6f,z},{.54f,3.15f,.54f},.05f,r?METAL:NODE);add(CYL,{x,.62f,z},{.64f,.13f,.64f},.05f,METAL);add(CYL,{x,6.55f,z},{.64f,.13f,.64f},.05f,METAL);add(CYL,{x,6.38f,z},{.60f,.018f,.60f},.015f,GLOWB);add(BOX,{x,6.95f,z},{.86f,.26f,.86f},.05f,DARK);
   if(!r)for(int k=0;k<5;k++){F q=(k-2)*.36f,xx=x-s*(.545f*cosf(q)),zz=z-.545f*sinf(q)*1.f;add(BOX,{xx,3.5f,zz},{.012f,2.6f,.012f},.01f,k==2?GLOW:GLOWB);}}
  for(int s=-1;s<=1;s+=2)add(BOX,{s*5.5f,7.5f,16.f},{2.7f,.30f,21.f},.05f,DARK);
  for(int i=0;i<11;i++){add(BOX,{0,7.6f,-2.4f+i*3.6f},{2.9f,.14f,.22f},.04f,DARK);add(BOX,{0,7.44f,-2.4f+i*3.6f},{2.8f,.02f,.03f},.012f,GLOWB);}
  for(int s=-1;s<=1;s+=2)for(int k=0;k<4;k++){F x=s*(.45f+k*.62f);add(BOX,{x,.015f,16.f},{k==1?.022f:.012f,.012f,22.f},.01f,k==1?GLOW:GLOWB);for(int j=0;j<9;j++){F z=-5.f+42.f*hash(k*20+j,s+7);add(BOX,{x,.03f,z},{.05f,.03f,.05f+.5f*hash(j,k+3)},.02f,GLOW);}}
  add(BOX,{0,3.4f,38.f},{2.6f,3.4f,.1f},.05f,GLOWB);
 }else if(SC==14){// ที่ปรึกษา: แบบแผน + เข็มทิศ + หมุดของแต่ละขั้น
  ro={-3.4f,5.2f,-8.0f};ta={.1f,.85f,0};ap=.05f;fd=9.8f;fl=2.0f;
  add(BOX,{0,.10f,0},{3.3f,.09f,2.1f},.05f,SLAB);add(BOX,{-1.9f,.24f,.75f},{1.05f,.012f,.95f},.008f,PAPER,1,.16f);add(BOX,{-1.75f,.27f,.55f},{1.05f,.012f,.95f},.008f,PAPER,9,-.05f);
  add(CYL,{-1.35f,.52f,-.75f},{.92f,.20f,.92f},.07f,METAL);add(CYL,{-1.35f,.71f,-.75f},{.78f,.03f,.78f},.02f,PLASTIC);add(TOR,{-1.35f,.76f,-.75f},{.70f,.70f,0},.022f,GLOWB,0,0,1.5708f);for(int i=0;i<12;i++){F q=i*.5236f;V c{-1.35f+.56f*cosf(q),.76f,-.75f+.56f*sinf(q)};add(ELL,c,V{1,1,1}*(i%3?.022f:.045f),0,GLOW);}
  tube({-1.35f,.86f,-.75f},{-.98f,.86f,-.33f},.052f,GLOW);tube({-1.35f,.86f,-.75f},{-1.70f,.86f,-1.15f},.052f,GLOWB);add(ELL,{-1.35f,.88f,-.75f},{.1f,.1f,.1f},0,METAL);
  const F q[4][3]={{.25f,1.0f,-1.35f},{1.05f,1.35f,-.35f},{1.75f,1.75f,.55f},{2.55f,2.2f,1.35f}};V pr{-.35f,.24f,-1.15f};for(int i=0;i<4;i++){V b{q[i][0],.24f,q[i][2]};curve(pr,b,0,.03f);pr=b;add(CYL,{b.x,.28f,b.z},{.20f,.05f,.20f},.03f,PLASTIC);tube({b.x,.3f,b.z},{b.x,q[i][1],b.z},.025f,GLOWB);if(i<3){add(ELL,{b.x,q[i][1]+.22f,b.z},{.24f,.24f,.24f},0,GLASS);add(ELL,{b.x,q[i][1]+.22f,b.z},{.09f,.09f,.09f},0,GLOW);}else{add(BOX,{b.x+.42f,q[i][1]-.12f,b.z},{.42f,.25f,.04f},.03f,PLASTIC);add(BOX,{b.x+.42f,q[i][1]-.12f,b.z-.05f},{.22f,.035f,.02f},.015f,GLOW);}}
 }else if(SC==15){// พัฒนาระบบ: จอโค้ด + ชั้นของระบบที่ประกอบกัน
  ro={-3.4f,4.0f,-8.6f};ta={.0f,1.55f,0};ap=.05f;fd=9.4f;fl=2.0f;
  for(int i=0;i<4;i++){F y=.28f+i*.62f;V c{1.55f,y,.1f};add(BOX,c,{1.25f,.15f,1.25f},.07f,i==3?PLASTIC:i%2?GLASSB:NODE);add(BOX,{c.x,y+.16f,c.z},{1.05f,.012f,1.05f},.01f,i==3?SLAB:DARK);for(int k=0;k<4;k++)add(BOX,{c.x-.84f+k*.56f,y,c.z-1.27f},{k==0?.14f:.18f,.028f,.02f},.014f,k==0?GLOW:GLOWB);if(i<3)for(int a=-1;a<=1;a+=2)for(int b=-1;b<=1;b+=2)tube({c.x+a*.95f,y+.12f,c.z+b*.95f},{c.x+a*.95f,y+.5f,c.z+b*.95f},.022f,GLOWB);}
  add(BOX,{-1.45f,1.85f,-.3f},{1.35f,1.15f,.09f},.07f,NODE);for(int i=0;i<3;i++)add(ELL,{-2.6f+i*.17f,2.80f,-.42f},{.045f,.045f,.03f},0,i?GLOWB:GLOW);const F L[7][3]={{0,.5f,1},{.25f,.75f,0},{.25f,.45f,0},{.5f,.6f,1},{.5f,.35f,0},{.25f,.3f,0},{0,.25f,1}};for(int i=0;i<7;i++){F x0=-2.55f+L[i][0];add(BOX,{x0+L[i][1],2.50f-i*.25f,-.42f},{L[i][1],.032f,.018f},.014f,L[i][2]>0?GLOW:GLOWB);if(i%2==0)add(BOX,{x0+2*L[i][1]+.26f,2.50f-i*.25f,-.42f},{.16f,.032f,.018f},.014f,PLASTIC);}
  curve({-.08f,1.9f,-.3f},{.32f,2.14f,-.2f});curve({-.08f,1.5f,-.3f},{.32f,.9f,-.4f});add(BOX,{-1.45f,.12f,-.3f},{1.0f,.10f,.5f},.05f,DARK);add(BOX,{-1.45f,.45f,-.2f},{.12f,.32f,.08f},.04f,METAL);
 }else if(SC==16){// อบรม: จอสอน + โต๊ะเรียนที่มีโน้ตบุ๊ก
  ro={-3.6f,4.6f,-8.6f};ta={.1f,1.35f,.2f};ap=.05f;fd=9.6f;fl=2.0f;
  add(BOX,{0,2.35f,2.6f},{2.6f,1.35f,.08f},.06f,NODE);add(BOX,{-1.45f,2.45f,2.48f},{.72f,.72f,.04f},.10f,PLASTIC);add(BUB,{-1.45f,2.52f,2.40f},{.46f,.32f,.05f},.04f,GLOW);
  for(int i=0;i<5;i++){F w=i==0?.75f:.95f-.18f*(i%3);add(BOX,{-.25f+w,3.15f-i*.36f,2.48f},{w,i==0?.055f:.032f,.02f},.016f,i==0?GLOW:GLOWB);}
  for(int r=0;r<2;r++)for(int k=0;k<3;k++){V c{-2.0f+k*2.0f+r*.0f,.55f,.7f-r*1.9f};add(BOX,c,{.82f,.05f,.52f},.04f,DARK);for(int a=-1;a<=1;a+=2)add(BOX,{c.x+a*.7f,.26f,c.z},{.04f,.26f,.40f},.03f,METAL);add(BOX,{c.x,.63f,c.z-.10f},{.42f,.025f,.28f},.02f,METAL);add(BOX,{c.x,.90f,c.z+.24f},{.42f,.27f,.022f},.02f,PLASTIC,0,0,-.22f);add(BOX,{c.x,.90f,c.z+.205f},{.36f,.21f,.012f},.01f,SLAB,0,0,-.22f);add(BOX,{c.x-.08f,.96f,c.z+.18f},{.20f,.022f,.012f},.01f,GLOW,0,0,-.22f);add(BOX,{c.x-.02f,.87f,c.z+.16f},{.26f,.016f,.012f},.01f,GLOWB,0,0,-.22f);}
 }else if(SC==17){// MA: โล่ป้องกัน + เฟือง
  ro={-3.0f,3.2f,-8.4f};ta={.05f,1.65f,0};ap=.05f;fd=8.7f;fl=2.05f;
  auto gear=[&](V c,F r,int n,F ph,int m){add(CYL,c,{r,.16f,r},.05f,m,0,0,1.5708f);add(TOR,c-V{0,0,.17f},{r*.72f,r*.72f,0},.022f,GLOWB);add(CYL,c-V{0,0,.12f},{r*.30f,.10f,r*.30f},.04f,DARK,0,0,1.5708f);for(int i=0;i<n;i++){F q=ph+i*6.28318f/n;add(BOX,c+V{cosf(q)*(r+.10f),sinf(q)*(r+.10f),0},{.16f,r*.17f,.15f},.04f,m,0,0,0,q);}};
  gear({1.45f,2.45f,.8f},.98f,12,0,METAL);gear({2.35f,.98f,.5f},.62f,9,.2f,PLASTIC);gear({-2.15f,.95f,.9f},.68f,9,.1f,METAL);
  V c{-.45f,1.75f,-.7f};for(int i=0;i<15;i++){F t=i/14.f,y=1.35f-2.85f*t,w=t<.38f?1.08f:1.08f*sqrtf(max(0.f,1-powf((t-.38f)/.64f,2.1f)));add(BOX,c+V{0,y,0},{max(w,.08f),.108f,.13f},.03f,PLASTIC);}
  V a;for(int s=-1;s<=1;s+=2){for(int i=0;i<=14;i++){F t=i/14.f,y=1.48f-3.02f*t,w=t<.38f?1.16f:1.16f*sqrtf(max(0.f,1-powf((t-.38f)/.625f,2.1f)));V p=c+V{s*w,y,-.155f};if(i)tube(a,p,.035f,GLOW);a=p;}}tube(c+V{-1.16f,1.48f,-.155f},c+V{1.16f,1.48f,-.155f},.035f,GLOW);
  tube(c+V{-.50f,.10f,-.20f},c+V{-.12f,-.34f,-.20f},.085f,GLOW);tube(c+V{-.12f,-.34f,-.20f},c+V{.58f,.55f,-.20f},.085f,GLOW);
 }else if(SC==18){// สำหรับหน่วยงานรัฐ: อาคารราชการ
  ro={-6.2f,2.5f,-12.5f};ta={0,2.35f,0};ap=.05f;fd=13.2f;fl=1.75f;
  for(int i=0;i<4;i++){add(BOX,{0,.12f+i*.22f,0},{5.1f-i*.28f,.11f,3.1f-i*.28f},.02f,DARK);add(BOX,{0,.22f+i*.22f,-3.1f+i*.28f},{5.05f-i*.28f,.012f,.015f},.01f,GLOWB);}
  for(int k=0;k<6;k++)for(int r=0;r<2;r++){F x=-3.6f+k*1.44f,z=-1.85f+r*3.7f;add(CYL,{x,2.45f,z},{.30f,1.45f,.30f},.04f,NODE);add(CYL,{x,1.02f,z},{.40f,.09f,.40f},.03f,METAL);add(CYL,{x,3.88f,z},{.40f,.09f,.40f},.03f,METAL);if(!r)for(int j=-1;j<=1;j++)add(BOX,{x+j*.14f,2.45f,z-.30f+.03f*abs(j)},{.012f,1.25f,.012f},.01f,j?GLOWB:GLOW);}
  add(BOX,{0,2.4f,.4f},{3.4f,1.5f,1.5f},.04f,GLASS);for(int k=0;k<5;k++)add(BOX,{-2.88f+k*1.44f,2.1f,-1.02f},{.42f,1.05f,.04f},.03f,k==2?GLOWB:PLASTIC);
  add(BOX,{0,4.22f,0},{4.3f,.24f,2.4f},.05f,NODE);for(int i=0;i<9;i++){F t=i/9.f;add(BOX,{0,4.56f+i*.155f,0},{4.35f*(1-t)+.1f,.08f,2.3f},.02f,i==0?METAL:PLASTIC);}
  tube({-4.42f,4.5f,-2.34f},{0,6.02f,-2.34f},.04f,GLOW);tube({4.42f,4.5f,-2.34f},{0,6.02f,-2.34f},.04f,GLOW);tube({-4.42f,4.5f,-2.34f},{4.42f,4.5f,-2.34f},.04f,GLOW);add(TOR,{0,5.05f,-2.36f},{.30f,.30f,0},.03f,GLOW);add(ELL,{0,5.05f,-2.36f},{.12f,.12f,.05f},0,GLOW);
 }else if(SC==20||SC==21){// หน้าจอถามตอบ: ขอบโลกดิจิทัล ลำแสง และวัตถุสองข้าง วาดใน deco() (21 = มือถือ)
  ro={0,2.5f,-13.f};ta={0,3.3f,0};fd=12.6f;fl=1.75f;
 }else if(SC==22){// Solutions: แผ่นแก้ว 6 แผ่น หนึ่งแผ่นต่อหนึ่ง solution
  ro={-4.6f,2.5f,-10.6f};ta={0,2.35f,0};ap=.05f;fd=11.4f;fl=1.9f;const int ms[6]={GLASS,PLASTIC,GLASSB,GLASSB,GLASS,PLASTIC};
  for(int k=0;k<6;k++){V c{-2.15f+(k%3)*2.15f,k<3?3.55f:1.4f,(k%2?-.35f:.15f)};add(BOX,c,{.94f,.94f,.17f},.17f,ms[k]);V f=c-V{0,0,.20f};
   auto bar=[&](F x,F y,F w,F h,int m){add(BOX,f+V{x,y,0},{w,h,.03f},.022f,m);};
   if(k==0){add(BUB,f+V{0,.08f,0},{.50f,.34f,.05f},.03f,GLOW,0);}
   else if(k==1){bar(-.36f,0,.035f,.52f,GLOW);bar(.36f,0,.035f,.52f,GLOW);bar(0,.5f,.36f,.035f,GLOW);bar(0,-.5f,.36f,.035f,GLOW);for(int i=0;i<3;i++)bar(0,.24f-.24f*i,.22f,.035f,GLOWB);}
   else if(k==2){const F h[7]={.12f,.30f,.50f,.22f,.44f,.28f,.12f};for(int i=0;i<7;i++)bar(-.48f+.16f*i,0,.042f,h[i],i%2?GLOW:GLOWB);}
   else if(k==3){add(TOR,f+V{-.09f,.09f,0},{.32f,.32f,0},.06f,GLOW);tube(f+V{.16f,-.16f,0},f+V{.45f,-.45f,0},.07f,GLOW);}
   else if(k==4){for(int i=0;i<4;i++)bar(-.42f+.28f*i,-.46f+.12f*(i+1),.09f,.12f*(i+1),i==3?GLOW:GLOWB);}
   else for(int i=0;i<3;i++){bar(0,.36f-.36f*i,.48f,.13f,GLOWB);add(ELL,f+V{.32f,.36f-.36f*i,-.03f},{.05f,.05f,.04f},0,GLOW);}}
 }else if(SC==23){// Products: ลูกแก้ว 9 ลูก (3x3) ของ Tree(3)
  ro={-4.6f,2.9f,-9.8f};ta={0,2.25f,0};ap=.05f;fd=10.8f;fl=1.9f;const int ms[9]={GLASS,PLASTIC,LENS,PLASTIC,LENS,GLASS,GLASSB,GLASS,PLASTIC};
  
  for(int i=0;i<9;i++){V c{-1.5f+(i%3)*1.5f,.86f+(2-i/3)*1.5f,.0f};add(ELL,c,{.62f,.62f,.62f},0,ms[i]);if(ms[i]==GLASSB||ms[i]==GLASS)add(ELL,c,{.17f,.17f,.17f},0,GLOW);if(i%3<2)tube(c+V{.64f,0,0},c+V{.86f,0,0},.03f,GLOWB);if(i<6)tube(c-V{0,.64f,0},c-V{0,.86f,0},.03f,GLOWB);}
 }else if(SC==24){// Services: 4 ขั้น ที่ปรึกษา พัฒนา อบรม MA
  ro={-4.8f,4.1f,-10.f};ta={.1f,1.9f,0};ap=.05f;fd=11.2f;fl=1.9f;const int ms[4]={GLASSB,PLASTIC,GLASS,PLASTIC};V pr;
  for(int k=0;k<4;k++){F h=.35f+.38f*k,x=-2.55f+1.7f*k;add(BOX,{x,h,0},{.76f,h,.95f},.09f,ms[k]);add(BOX,{x,2*h+.012f,0},{.62f,.014f,.80f},.012f,GLOWB);V c{x,2*h+.95f,0};
   if(k==0){add(TOR,c,{.42f,.42f,0},.06f,METAL);tube(c+V{-.18f,-.2f,-.05f},c+V{.18f,.2f,-.05f},.05f,GLOW);}
   else if(k==1){tube(c+V{-.18f,.32f,0},c+V{-.5f,0,0},.06f,GLOW);tube(c+V{-.5f,0,0},c+V{-.18f,-.32f,0},.06f,GLOW);tube(c+V{.18f,.32f,0},c+V{.5f,0,0},.06f,GLOW);tube(c+V{.5f,0,0},c+V{.18f,-.32f,0},.06f,GLOW);}
   else if(k==2){add(BUB,c+V{0,.05f,0},{.58f,.38f,.14f},.06f,FROST,0);for(int i=-1;i<=1;i++)add(ELL,c+V{i*.24f,.05f,-.16f},{.07f,.07f,.05f},0,GLOW);}
   else{add(CYL,c,{.40f,.13f,.40f},.04f,METAL,0,0,1.5708f);add(TOR,c-V{0,0,.14f},{.24f,.24f,0},.035f,GLOW);for(int i=0;i<9;i++){F q=i*.69813f;add(BOX,c+V{cosf(q)*.47f,sinf(q)*.47f,0},{.11f,.09f,.12f},.03f,METAL,0,0,0,q);}}}
 }else if(SC==25){// ผลงาน: เมืองของหน่วยงานที่เชื่อมด้วยระบบเดียวกัน
  ro={-6.2f,5.2f,-12.f};ta={0,1.75f,0};ap=.05f;fd=14.2f;fl=1.9f;
  const F q[9][5]={{-3.0f,.3f,.62f,1.35f,.62f},{-2.5f,2.2f,.7f,2.0f,.6f},{-.6f,2.9f,.75f,2.55f,.65f},{1.4f,2.5f,.62f,1.75f,.62f},{3.0f,1.4f,.65f,2.2f,.65f},{3.2f,-.9f,.6f,1.1f,.6f},{1.9f,-2.6f,.6f,.7f,.6f},{-2.2f,-2.4f,.62f,.8f,.6f},{-3.7f,-1.2f,.45f,.6f,.45f}};
  for(int k=0;k<9;k++){auto&a=q[k];int m=k%3==0?PLASTIC:k%3==1?GLASSB:NODE;add(BOX,{a[0],.24f+a[3],a[1]},{a[2],a[3],a[4]},.06f,m);int n=a[3]*4;for(int i=0;i<n;i++)add(BOX,{a[0],.24f+.32f+i*.46f,a[1]-a[4]-.012f},{a[2]*.72f*(.55f+.45f*hash(i,k)),.045f,.016f},.012f,hash(i,k+9)<.35f?GLOW:GLOWB);}
  for(int i=0;i<3;i++)add(BOX,{0,.29f+i*.1f,-.4f},{1.65f-.1f*i,.05f,1.05f-.08f*i},.02f,FROST);for(int k=0;k<5;k++)add(CYL,{-1.12f+.56f*k,1.18f,-1.05f},{.125f,.66f,.125f},.03f,LENS);add(BOX,{0,1.15f,-.2f},{1.2f,.64f,.62f},.04f,PLASTIC);add(BOX,{0,1.92f,-.4f},{1.5f,.09f,.95f},.03f,FROST);for(int i=0;i<6;i++)add(BOX,{0,2.05f+i*.1f,-.4f},{1.5f*(1-i/6.f)+.05f,.05f,.9f},.015f,PLASTIC);tube({-1.5f,2.02f,-1.33f},{0,2.66f,-1.33f},.03f,GLOW);tube({1.5f,2.02f,-1.33f},{0,2.66f,-1.33f},.03f,GLOW);
  for(int k=0;k<9;k++){auto&a=q[k];V d=norm(V{a[0],0,a[1]});tube(d*1.5f+V{0,.26f,0},V{a[0]-d.x*.7f,.26f,a[1]-d.z*.7f},.03f,GLOW);}
 }else if(SC==26){// เกี่ยวกับเรา: โลโก้เปลวไฟ Promes ตามเหลี่ยมจริง ทำเป็นสามมิติ
  ro={-4.6f,2.7f,-10.f};ta={0,2.65f,0};ap=.045f;fd=10.9f;fl=1.85f;
  const F A[]={29.5f,1},B[]={37.5f,23},C[]={54,30},D[]={34,43.5f},E[]={9,60},FF[]={29.7f,65},G[]={53.5f,71},H_[]={20,101},I[]={.5f,119.5f},J[]={38,140},K[]={29.5f,93},L[]={56,112},M_[]={82,119.5f},N_[]={81,84.5f},O[]={59.5f,48},Q[]={45.5f,140};
  struct{const F*a,*b,*c;int k;}f[]={{A,B,C,1},{B,C,D,0},{C,E,FF,2},{C,FF,G,0},{E,FF,H_,1},{E,H_,I,0},{I,H_,J,1},{FF,G,K,2},{G,K,L,1},{G,L,M_,2},{G,M_,N_,0},{G,N_,O,1},{L,M_,Q,0}};int i=0;const F sc=.0345f;
  for(auto&t:f){F x[3],y[3];const F*p[3]={t.a,t.b,t.c};F lx=1e9,hx=-1e9,ly=1e9,hy=-1e9;for(int j=0;j<3;j++){x[j]=(p[j][0]-41.5f)*sc;y[j]=.32f+(140-p[j][1])*sc;lx=min(lx,x[j]);hx=max(hx,x[j]);ly=min(ly,y[j]);hy=max(hy,y[j]);}
   V c{(lx+hx)*.5f,(ly+hy)*.5f,0};TR q;for(int j=0;j<3;j++){q.v[2*j]=x[j]-c.x;q.v[2*j+1]=y[j]-c.y;}if((q.v[2]-q.v[0])*(q.v[5]-q.v[1])-(q.v[3]-q.v[1])*(q.v[4]-q.v[0])<0){std::swap(q.v[2],q.v[4]);std::swap(q.v[3],q.v[5]);}q.c=t.k;TV.push_back(q);add(PRI,c,{(hx-lx)*.5f,(hy-ly)*.5f,.26f},.02f,78,i,.10f*(hash(i,3)-.5f),.10f*(hash(i,5)-.5f));i++;}
  for(int k=0;k<40;k++)add(ELL,{4.4f*(hash(k,1)-.5f),.3f+5.f*hash(k,2),3.4f*(hash(k,3)-.5f)},V{1,1,1}*(.016f+.03f*hash(k,4)),0,GLOWB);
 }else if(SC==27){// ข่าวสาร: แผงข่าวแก้วลอยเรียงกัน
  ro={-4.4f,2.9f,-10.6f};ta={0,2.3f,0};ap=.055f;fd=10.4f;fl=1.9f;const F q[5][5]={{0,2.25f,-1.3f,1.32f,0},{-2.75f,2.7f,.6f,1.15f,1},{2.8f,2.75f,.5f,1.15f,2},{-1.2f,4.0f,3.4f,1.1f,1},{3.9f,1.6f,3.6f,1.1f,0}};
  for(auto&a:q){F w=a[3],h=w*1.28f;V c{a[0],a[1],a[2]};int k=a[4];add(BOX,c,{w,h,.09f},.09f,k==0?FROST:k==1?GLASSB:GLASS);V f=c-V{0,0,.115f};add(BOX,f+V{0,h*.38f,0},{w*.86f,h*.50f,.03f},.03f,PLASTIC);
   add(ELL,f+V{w*.42f,h*.62f,-.05f},{w*.13f,w*.13f,.04f},0,GLOW);for(int j=0;j<2;j++){V pk=f+V{w*(j?.30f:-.26f),h*(j?.34f:.56f),-.05f-.01f*j};F q=j?.36f:.50f,hh=pk.y-(f.y-h*.05f);tube(pk,pk+V{-w*q,-hh,0},.035f,GLOWB);tube(pk,pk+V{w*q,-hh,0},.035f,GLOWB);}
   for(int i=0;i<3;i++){F u=w*(i==0?.80f:i==1?.86f:.5f);add(BOX,f+V{-w*.86f+u,h*(-.34f-.19f*i),-.01f},{u,i==0?.062f:.034f,.02f},.02f,i==0?(k==0?PLASTIC:GLOW):(k==0?PLASTIC:GLOWB));}}
 }else if(SC==28){// ติดต่อ: ซองจดหมายแก้วกับกล่องข้อความ
  ro={-4.2f,2.9f,-9.8f};ta={.1f,2.2f,0};ap=.05f;fd=10.2f;fl=1.9f;V c{-.35f,2.0f,-.2f};F W=2.0f,Hq=1.32f;add(BOX,c,{W,Hq,.20f},.14f,PLASTIC,0,0,0);V f=c-V{0,0,.225f};
  tube(f+V{-W+.16f,Hq-.16f,0},f+V{0,-.12f,0},.05f,GLOW);tube(f+V{W-.16f,Hq-.16f,0},f+V{0,-.12f,0},.05f,GLOW);tube(f+V{-W+.16f,-Hq+.16f,0},f+V{-.62f,.22f,0},.028f,GLOWB);tube(f+V{W-.16f,-Hq+.16f,0},f+V{.62f,.22f,0},.028f,GLOWB);
  add(BUB,{2.15f,3.75f,-.9f},{1.12f,.70f,.20f},.09f,GLASS,1,.12f);for(int i=-1;i<=1;i++)add(ELL,V{2.15f+i*.40f,3.75f,-.9f-i*.05f},{.12f,.12f,.09f},0,GLOW);
  add(BUB,{-2.75f,3.9f,1.6f},{.95f,.58f,.18f},.08f,GLASSB,0,-.1f);for(int i=0;i<2;i++)add(BOX,{-2.80f-.12f*i,4.05f-.28f*i,1.38f},{i?.45f:.60f,.05f,.02f},.02f,GLOWB,0,-.1f);add(ELL,{2.7f,1.1f,1.2f},{.62f,.62f,.62f},0,LENS);
 }else if(SC==29){// ร่วมงานกับเรา: ทีมที่ยืนเป็นวง
  ro={-4.4f,3.7f,-10.4f};ta={0,1.65f,0};ap=.05f;fd=11.2f;fl=1.9f;
  const F q[7][2]={{-2.0f,-.5f},{-.15f,-1.5f},{1.85f,-.7f},{-1.35f,1.25f},{.75f,.9f},{2.1f,1.3f},{-.2f,2.3f}};const int ms[7]={GLASS,PLASTIC,GLASSB,PLASTIC,GLASS,PLASTIC,GLASSB};
  for(int k=0;k<7;k++){V p{q[k][0],0,q[k][1]};add(CAP,p+V{0,1.02f,0},{0,.36f,0},.44f,ms[k]);add(CYL,p+V{0,.24f,0},{.50f,.03f,.50f},.02f,GLOWB);add(ELL,p+V{0,2.28f,0},{.36f,.38f,.36f},0,ms[k]);}
 }else if(SC==30){// นโยบาย: โล่กับแม่กุญแจ
  ro={-3.8f,2.9f,-9.6f};ta={0,2.25f,0};ap=.05f;fd=9.8f;fl=1.9f;V c{0,2.35f,0};F g=1.35f;auto wd=[&](F t){return t<.38f?1.08f:1.08f*sqrtf(max(0.f,1-powf((t-.38f)/.64f,2.1f)));};
  for(int i=0;i<30;i++){F t=i/29.f;add(BOX,c+V{0,(1.35f-2.85f*t)*g,0},{max(wd(t),.08f)*g,.0735f,.17f},.002f,PLASTIC);}
  V a;for(int s=-1;s<=1;s+=2)for(int i=0;i<=28;i++){F t=i/28.f;V p=c+V{s*(wd(t)+.07f)*g,(1.46f-3.0f*t)*g,-.10f};if(i)tube(a,p,.045f,GLOW);a=p;}tube(c+V{-1.15f*g,1.46f*g,-.10f},c+V{1.15f*g,1.46f*g,-.10f},.045f,GLOW);
  add(BOX,c+V{0,-.18f,-.32f},{.62f,.48f,.16f},.10f,FROST);V l=c+V{0,.30f,-.32f};for(int i=0;i<16;i++){F u=i*3.14159f/16,v=(i+1)*3.14159f/16;tube(l+V{.38f*cosf(u),.18f+.38f*sinf(u),0},l+V{.38f*cosf(v),.18f+.38f*sinf(v),0},.075f,METAL);}tube(l+V{-.38f,-.05f,0},l+V{-.38f,.18f,0},.075f,METAL);tube(l+V{.38f,-.05f,0},l+V{.38f,.18f,0},.075f,METAL);
  add(ELL,c+V{0,-.10f,-.49f},{.12f,.12f,.04f},0,GLOWB);add(BOX,c+V{0,-.32f,-.485f},{.04f,.16f,.02f},.02f,GLOWB);
 }else{// ห้องเซิร์ฟเวอร์
  ro={3.4f,2.0f,-6.6f};ta={-.6f,1.62f,.6f};ap=.030f;fd=7.6f;fl=1.75f;FOG=.075f;FOG0=8;
  F yw=.62f;V x{cosf(yw),0,-sinf(yw)},z{sinf(yw),0,cosf(yw)};
  for(int r=0;r<3;r++)for(int i=-11;i<9;i++){V c=V{-.9f,0,.2f}+x*(i*1.06f)+z*(r*3.6f);c.y=1.62f;add(BOX,c,{.51f,1.62f,.62f},.02f,RACK,(i+20)*3+r*71,yw);}
  for(int i=-7;i<7;i++){V c=V{-.9f,3.95f,.2f}+x*(i*1.9f)-z*1.5f;add(BOX,c,{.75f,.02f,.05f},.015f,GLOW,0,yw);}
  for(int i=0;i<3;i++){V c=V{-.9f,0,.2f}+x*(1.06f*(-1+i*0))-z*(.62f+.42f);c.y=.72f+i*.62f;add(BOX,c,{.46f,.075f,.42f},.015f,DARK,0,yw);for(int k=0;k<4;k++){V q=c+x*(-.30f+k*.2f)+V{0,.085f,0};add(BOX,q,{.075f,.02f,.22f},.012f,k%2?METAL:GLOWB,0,yw);}}
 }}
// วงแหวนแสงบางๆ เส้นเดียวหลังวัตถุ (หัวของหน้าเมนู) หรือโลกดิจิทัลกับกล่องถามตอบ (หน้าถามตอบ)
void deco(){if(SC==20||SC==21){bool T=SC==21;ap=.004f;
  F R=T?26.f:60.f;ro.y+=100;ta.y+=100;V c{0,100+(T?-11.4f:-2.7f)-R,8.f};add(TOR,c,{R,0,0},.045f,RING);add(CYL,c+V{0,0,.3f},{R,.1f,R},.05f,RING,1,0,1.5708f);
  auto surf=[&](F x){return c.y+sqrtf(R*R-x*x);};
  {auto link=[&](F x1,F x2,F up){V p{x1,surf(x1),7.9f};for(int i=1;i<=40;i++){F t=i/40.f,x=x1+(x2-x1)*t;V q{x,surf(x)+up*4*t*(1-t),7.9f};tube(p,q,.022f,RING,2);p=q;}for(F x:{x1,x2})add(ELL,{x,surf(x),7.8f},V{1,1,1}*.10f,0,GLOW);};
   if(T){link(-8.5f,-3.f,1.5f);link(3.5f,9.f,1.9f);}else{link(-20.f,-12.5f,2.6f);link(-14.5f,-8.5f,1.5f);link(9.f,17.5f,2.9f);link(14.f,21.5f,1.7f);}}
  {ap=.018f;// วัตถุสองข้าง: กล่องถามตอบ 2 กล่อง แผงโครงข่าย และแผงกราฟ ตรงกลางโล่งไว้วางข้อความ
   auto obj=[&](V c,F yw,F sc,int kind){V X{cosf(yw)*sc,0,-sinf(yw)*sc},Z{sinf(yw)*sc,0,cosf(yw)*sc};auto P=[&](F x,F y,F z){return c+X*x+V{0,y*sc,0}+Z*z;};
    auto bar=[&](F x,F y,F w,F h,int m,F z=-.21f){add(BOX,P(x,y,z),V{w,h,.03f}*sc,.022f*sc,m,0,yw);};auto ln=[&](F x1,F y1,F x2,F y2,F rad,int m){tube(P(x1,y1,-.21f),P(x2,y2,-.21f),rad*sc,m);};auto dot=[&](F x,F y,F q,int m){add(ELL,P(x,y,-.21f),V{q,q,q*.8f}*sc,0,m,0,yw);};
    if(kind<2){add(BUB,c,V{1.62f,1.05f,.26f}*sc,.12f*sc,kind==0&&SC==20?GLASS:GLASSB,yw>0?1:0,yw);if(kind==0)for(int i=-1;i<=1;i++)add(ELL,P(i*.58f,0,0),V{.155f,.155f,.13f}*sc,0,GLOW,0,yw);else for(int i=0;i<3;i++){F q=i==0?1.05f:i==1?.86f:.55f;bar(-1.15f+q,.42f-.42f*i,q,.065f,i?GLOWB:GLOW,-.285f);}}
    else if(kind==2){add(BOX,c,V{1.5f,1.08f,.10f}*sc,.08f*sc,NODE,0,yw);bar(-.75f,.78f,.5f,.05f,GLOW);const F h[5]={.22f,.34f,.30f,.48f,.62f};F px=0,py=0;for(int i=0;i<5;i++){F x=-1.05f+.52f*i;bar(x,-.80f+h[i],.15f,h[i],GLOWB);F y=-.02f+h[i]*.75f;if(i)ln(px,py,x,y,.022f,GLOW);dot(x,y,.055f,GLOW);px=x;py=y;}}
    else{add(BOX,c,V{1.5f,1.08f,.10f}*sc,.08f*sc,NODE,0,yw);bar(-.75f,.80f,.5f,.05f,GLOW);for(int i=0;i<7;i++){F a=i*.8976f+.3f,q=.62f+.12f*(i%2),x=q*1.25f*cosf(a),y=-.12f+q*.85f*sinf(a),a2=(i+1)*.8976f+.3f,q2=i==6?.62f:.62f+.12f*((i+1)%2);ln(0,-.12f,x,y,.014f,GLOWB);ln(x,y,q2*1.25f*cosf(a2),-.12f+q2*.85f*sinf(a2),.010f,GLOWB);dot(x,y,.055f,GLOWB);}dot(0,-.12f,.12f,GLOW);}
   };
   if(T){obj({-5.6f,118.8f,1.f},-.20f,1.2f,0);obj({6.1f,119.2f,2.f},.38f,1.15f,1);}
    else{obj({-9.5f,105.7f,-.6f},-.42f,.94f,0);obj({-13.6f,101.4f,5.f},-.34f,1.12f,3);
     obj({9.6f,102.4f,-.6f},.42f,.94f,1);obj({13.1f,107.6f,4.5f},.34f,1.12f,2);}}
  return;}
 V e=norm(V{ro.x-ta.x,0,ro.z-ta.z});const F Q[11]={0,0,4.3f,3.7f,3.9f,4.9f,3.6f,4.5f,4.4f,3.9f,3.6f};F R=SC==18?7.2f:Q[SC-20];V c=V{ta.x,ta.y+(SC==18?.9f:.25f),ta.z}-e*(SC==18?5.f:2.8f);
 add(TOR,c,{R,R,0},.022f,RING,0,atan2f(-e.x,-e.z));}
int main(int c,char**v){SC=atoi(v[1]);int W=atoi(v[2]),Hh=atoi(v[3]),spp=atoi(v[4]);F shx=atof(v[5]),shy=atof(v[6]),zm=atof(v[7]);scene();if(SC>=20||SC==18)deco();build(0,ps.size());
 if(c>9){F q=atof(v[9]);V e=ro-ta;ro=ta+V{e.x*cosf(q)+e.z*sinf(q),e.y,e.z*cosf(q)-e.x*sinf(q)};}HL=norm(ta-ro);if(SC==20||SC==21){HL=norm(V{0,SC==21?-.42f:-.10f,1});HA=.33f;HK=SC==21?16:11;}V f=norm(ta-ro),rt=norm(cross({0,1,0},f)),up=cross(f,rt);// หน่วยจอ: ครึ่งด้านสั้น = 1
 F mn=min(W,Hh)*.5f;fl*=zm;vector<V> im(W*Hh);std::atomic<int> row{0};vector<std::thread> th;
 for(int k=0;k<(int)std::thread::hardware_concurrency();k++)th.emplace_back([&]{int y;while((y=row++)<Hh)for(int x=0;x<W;x++){R rn{uint32_t(x*1973+y*9277+26699)|1};for(int i=0;i<8;i++)rn();V s;
  for(int i=0;i<spp;i++){F sx=(x+rn()-W*.5f)/mn-shx*W*.5f/mn,sy=(Hh*.5f-y-rn())/mn-shy*Hh*.5f/mn;V d=f*fl+rt*sx+up*sy;V foc=ro+d*(fd/fl);F a=6.2832f*rn(),r=ap*sqrtf(rn());V o=ro+rt*(r*cosf(a))+up*(r*sinf(a));V q=trace(o,norm(foc-o),rn);F k=max(q.x,max(q.y,q.z));if(!(k<1e6f))continue;if(k>5)q=q*(5/k);s=s+q;}
  im[y*W+x]=s*(1.f/spp);}});for(auto&t:th)t.join();
 F S=min(W,Hh)/810.f;auto blur=[&](vector<V>&a,int w,int h,F sg){int r=ceilf(sg*2.6f);vector<F>k(r+1);F s=0;for(int i=0;i<=r;i++){k[i]=expf(-i*i/(2*sg*sg));s+=i?2*k[i]:k[i];}for(auto&q:k)q/=s;vector<V>b(w*h);
  for(int y=0;y<h;y++)for(int x=0;x<w;x++){V q;for(int i=-r;i<=r;i++)q=q+a[y*w+min(max(x+i,0),w-1)]*k[abs(i)];b[y*w+x]=q;}for(int y=0;y<h;y++)for(int x=0;x<w;x++){V q;for(int i=-r;i<=r;i++)q=q+b[min(max(y+i,0),h-1)*w+x]*k[abs(i)];a[y*w+x]=q;}};
 int D=4,w4=W/D,h4=Hh/D;vector<V> s4(w4*h4);for(int y=0;y<h4;y++)for(int x=0;x<w4;x++){V q;for(int j=0;j<D;j++)for(int i=0;i<D;i++)q=q+im[(y*D+j)*W+x*D+i];s4[y*w4+x]=q*(1.f/16);}
 auto A=s4,B=s4,C=s4;blur(A,w4,h4,max(.5f,1.6f*S));blur(B,w4,h4,7*S);blur(C,w4,h4,28*S);auto smp=[&](vector<V>&a,F x,F y){x=cl(x/D-.5f,0,w4-1.001f);y=cl(y/D-.5f,0,h4-1.001f);int i=x,j=y;F u=x-i,t=y-j;return mix(mix(a[j*w4+i],a[j*w4+i+1],u),mix(a[(j+1)*w4+i],a[(j+1)*w4+i+1],u),t);};
 FILE*o=fopen(v[8],"wb");fprintf(o,"P6\n%d %d\n255\n",W,Hh);R rn{777};for(int y=0;y<Hh;y++)for(int x=0;x<W;x++){V q=im[y*W+x]*.88f+smp(A,x+.5f,y+.5f)*.10f+smp(B,x+.5f,y+.5f)*.09f+smp(C,x+.5f,y+.5f)*.08f;q=q*1.1f;unsigned char px[3];F cc[3]={q.x,q.y,q.z};
  for(int k=0;k<3;k++){F a=max(0.f,cc[k]);a=(a*(2.51f*a+.03f))/(a*(2.43f*a+.59f)+.14f);a=cl(a);a=a<=.0031308f?a*12.92f:1.055f*powf(a,1/2.4f)-.055f;px[k]=cl(a*255+rn(),0,255);}fwrite(px,1,3,o);}fclose(o);}
