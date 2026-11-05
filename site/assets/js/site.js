/* Rosy. One module. The wrapped bar and the chocolate travel down the whole page on one fixed canvas; every scene below the hero
   is one statement, one button and the product. */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],body=document.body,root=document.documentElement;
const q=new URLSearchParams(location.search),reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
/* a path through keyframes [u,value]: monotone cubic, so it keeps its speed through a key, never overshoots, and rests where two keys are equal */
const slopes=k=>{const n=k.length,h=[],d=[],m=new Array(n).fill(0);for(let i=0;i<n-1;i++){h[i]=k[i+1][0]-k[i][0];d[i]=(k[i+1][1]-k[i][1])/h[i]}
  for(let i=1;i<n-1;i++)if(d[i-1]*d[i]>0){const a=2*h[i]+h[i-1],b=h[i]+2*h[i-1];m[i]=(a+b)/(a/d[i-1]+b/d[i])}return k.m=m};
const track=(k,p)=>{const n=k.length;if(p<=k[0][0])return k[0][1];if(p>=k[n-1][0])return k[n-1][1];const m=k.m||slopes(k);let i=1;while(k[i][0]<p)i++;
  const x0=k[i-1][0],h=k[i][0]-x0,t=(p-x0)/h,t2=t*t,t3=t2*t;return (2*t3-3*t2+1)*k[i-1][1]+(t3-2*t2+t)*h*m[i-1]+(3*t2-2*t3)*k[i][1]+(t3-t2)*h*m[i]};
const IMG='assets/img/',SEQ='assets/seq/';
/* the illustration set (one sprite). VB = each drawing's box */
const VB={"sun":[799,797],"suna":[733,736],"sunf":[799,797],"sunr":[799,797],"moon":[707,632],"cres":[590,582],"cacao":[405,420],"rasp":[308,436],"lion":[435,415],"hazel":[425,364],"ashwa":[386,445],"hand":[443,350],"house":[318,447],"snap":[444,296],"clock":[417,390],"chair":[358,412],"desk":[442,372],"parcel":[413,410],"rise":[448,433],"cloud":[447,235],"star":[406,406],"cap":[382,400],"coffee":[422,398],"cordy":[304,413],"pist":[357,333],"tea":[391,404],"orange":[429,313],"saffron":[287,425],"stack5":[406,294],"drawer":[406,354],"s0":[216,215],"s1":[227,204],"s2":[211,149],"s3":[201,176],"s4":[214,238],"s5":[171,218],"s6":[130,214],"s7":[146,144],"s8":[72,65],"s11":[288,139],"s14":[183,209],"s15":[121,231],"s16":[219,169],"s18":[159,171],"s19":[190,190],"s20":[77,78],"s21":[194,159],"s23":[158,191],"s24":[170,146],"s25":[178,189]};
const IL=(n,st='')=>`<svg class="il" viewBox="0 0 ${VB[n][0]} ${VB[n][1]}"${st?` style="${st}"`:''} aria-hidden="true"><use href="${IMG}il.svg#${n}"/></svg>`;
/* hand-cut offcuts scattered tone on tone behind each scene: seeded, so the layout is the same on every visit */
const SCR=['s0','s1','s2','s3','s4','s5','s6','s7','s8','s11','s14','s15','s16','s19','s21','s23','s25','s24','s20'];
const rnd=seed=>()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* They sit against the left and right edges of the screen, the only place they are ever cropped: each is kept wholly inside its own scene
   from top to bottom, so no shape is sliced by the line between two scenes. */
function scraps(){const vw=innerWidth/100;$$('[data-scraps]').forEach(el=>{const [n,seed]=el.dataset.scraps.split(',').map(Number),r=rnd(seed),H=el.clientHeight,Wd=el.clientWidth;if(!H)return;
  let h='';for(let i=0;i<n;i++){const k=SCR[(r()*SCR.length)|0],w=Math.max((13+r()*10)*vw,120),a=(r()*360)|0,ar=a*Math.PI/180,hh=VB[k][1]/VB[k][0]*w,ry=r(),rx=r(),
      half=(Math.abs(w*Math.sin(ar))+Math.abs(hh*Math.cos(ar)))/2+8,band=H/n,lo=Math.max(i*band,half),hi=Math.min((i+1)*band,H-half);if(H<half*2)continue;
    const y=hi>lo?lo+ry*(hi-lo):Math.min(Math.max((i+.5)*band,half),H-half),left=(i+seed)%2===0;
    h+=IL(k,`--x:${((left?-.02+rx*.05:1.02-rx*.05)*Wd).toFixed(0)}px;--y:${y.toFixed(0)}px;--w:${w.toFixed(0)}px;--a:${a}deg`)}el.innerHTML=h})}
scraps();

/* ---------- tickers ---------- */
const tick=(el,items,il)=>{const run=items.map((t,i)=>`<span>${t}${IL(il[i%il.length])}</span>`).join('');el.innerHTML=run+run+run+run};
tick($('#tk'),['One square a day','Perky at 7','Steady at 11','Bright at 3','Easy at 6','Mellow at 9','Free shipping over $40','Tempered in Philadelphia'],['sun','rise','cloud','sun','star','moon','sun','moon']);
tick($('#tk2'),['Perky at 7','Steady at 11','Bright at 3','Easy at 6','Mellow at 9'],['rise','cloud','sun','star','moon']);

/* ---------- The products: ray-traced turntables about the long axis, a frame every 2.5 degrees (the whole-5-degree frames load first).
   What is on screen is always a blend of the two nearest frames, so the turn is continuous instead of stepping. ---------- */
const STEP=2.5,NF=144,SPAN=1.36,WIN=innerWidth<=820?8:12,mod=(i,n)=>((i%n)+n)%n,circ=(i,c)=>{const d=mod(i-c,NF);return Math.min(d,NF-d)};
class Seq{constructor(name,len){this.name=name;this.len=len;this.lp=new Array(NF);this.blob=new Array(NF);this.n=0;this.fade=0;this.bm=new Map();this.pend=new Set();this.cs=new Map();this.mix=null}
  load(i){i=mod(i,NF);if(this.lp[i])return this.lp[i];const t=i*25;
    return this.lp[i]=fetch(`${SEQ}${this.name}-${i%2?String(t).padStart(4,'0'):String(t/10).padStart(3,'0')}.webp`).then(r=>r.ok?r.blob():null).then(b=>{if(b){this.blob[i]=b;if(!(i%2))this.n++}},()=>{})}
  /* Frames are unpacked off the main thread into bitmaps: a window of them around the angle on screen, reaching further ahead the way it is
     turning. Showing a new frame never costs a decode in the middle of a scroll, and only a few dozen frames are held at a time. */
  warm(pos,key){const c=Math.round(pos),now=performance.now(),o=this.cs.get(key),dir=o&&c!==o[0]?Math.sign(c-o[0]):o?o[2]:0;this.cs.set(key,[c,now,dir]);
    for(let d=0;d<=WIN+10;d++)for(const s of d?[1,-1]:[1]){if(d>WIN&&s!==dir)continue;const i=mod(c+s*d,NF);if(this.blob[i]&&!this.bm.has(i)&&!this.pend.has(i)){this.pend.add(i);
      createImageBitmap(this.blob[i]).then(b=>{this.pend.delete(i);this.bm.set(i,b)},()=>this.pend.delete(i))}}
    if(this.bm.size>WIN*2+26)this.trim(now)}
  trim(now){for(const [k,v] of this.cs)if(now-v[1]>2500)this.cs.delete(k);
    for(const [i,b] of this.bm){let keep=false;for(const v of this.cs.values())if(circ(i,mod(v[0],NF))<=WIN+12){keep=true;break}if(!keep){b.close();this.bm.delete(i)}}}
  /* the picture for an angle: the nearest unpacked frame below and above it, mixed in proportion */
  frame(deg,key='main'){const p=deg/STEP,i0=Math.floor(p+1e-6);this.warm(p,key);let lo=null,hi=null;
    for(let a=0;a<8;a++)if(this.bm.has(mod(i0-a,NF))){lo=i0-a;break}for(let b=1;b<9;b++)if(this.bm.has(mod(i0+b,NF))){hi=i0+b;break}
    if(lo===null&&hi===null){let best=null,bd=1e9;for(const i of this.bm.keys()){const d=circ(i,mod(i0,NF));if(d<bd){bd=d;best=i}}return best===null?null:this.bm.get(best)}
    if(lo===null)return this.bm.get(mod(hi,NF));if(hi===null)return this.bm.get(mod(lo,NF));const f=(p-lo)/(hi-lo),A=this.bm.get(mod(lo,NF)),B=this.bm.get(mod(hi,NF));if(f<.02)return A;if(f>.98)return B;
    const w=A.width,h=A.height;if(!this.mix){this.mix=document.createElement('canvas');this.mx=this.mix.getContext('2d')}if(this.mix.width!==w||this.mix.height!==h){this.mix.width=w;this.mix.height=h}
    const x=this.mx;x.globalCompositeOperation='copy';x.globalAlpha=1-f;x.drawImage(A,0,0,w,h);x.globalCompositeOperation='lighter';x.globalAlpha=f;x.drawImage(B,0,0,w,h);return this.mix}}
const S={bright:new Seq('pack-bright',1.06),mellow:new Seq('pack-mellow',1.06),dark:new Seq('choc-dark',0.94),milk:new Seq('choc-milk',0.94)};
async function preload(){const first=Math.round(335/STEP);await Promise.all([S.bright.load(first),S.dark.load(first)]);
  for(let d=2;d<=NF/2;d+=2)for(const s of [1,-1]){S.bright.load(first+s*d);S.dark.load(first+s*d)}
  await new Promise(r=>setTimeout(r,600));for(let d=0;d<=NF/2;d+=2)for(const s of [1,-1]){S.mellow.load(s*d);S.milk.load(s*d)}
  await new Promise(r=>setTimeout(r,1200));for(let d=1;d<NF/2;d+=2)for(const s of [1,-1]){S.bright.load(first+s*d);S.dark.load(first+s*d)}      // then the frames in between
  for(let d=1;d<NF/2;d+=2)for(const s of [1,-1]){S.mellow.load(s*d);S.milk.load(s*d)}}
function put(c,src,x,y,ang,len,seqLen,alpha=1){const sw=src.naturalWidth||src.width,sh=src.naturalHeight||src.height,w=len*SPAN/seqLen,h=w*sh/sw;
  c.save();c.globalAlpha=alpha;c.translate(x,y);c.rotate(ang);c.drawImage(src,-w/2,-h/2,w,h);c.restore()}
/* Real cast shadows: each shape was rendered turning above a floor that only catches shadow, in the product's own light (72 angles a sheet,
   black with the density in alpha). The light on the page comes from the top left whatever way the object lies, so the shadow is laid
   back along that one direction. lift = how far above the surface the object is (1 = as rendered). */
const SH={pack:new Image(),choc:new Image()};SH.pack.src=SEQ+'shadow-pack.webp';SH.choc.src=SEQ+'shadow-choc.webp';
const SCW=320,SCH=160,SSPAN=1.6,LIGHT=[.656,.755],SOFF={pack:.0965,choc:.084};
function cells(c,im,deg,str,x,y,w,h){const p=deg/5,i0=Math.floor(p),f=p-i0;for(const [i,a] of [[i0,1-f],[i0+1,f]]){if(a<.01)continue;const n=mod(i,72);c.globalAlpha=a*str;c.drawImage(im,(n%9)*SCW,(n/9|0)*SCH,SCW,SCH,x,y,w,h)}}
function cast(c,kind,deg,x,y,ang,len,seqLen,str=1,lift=1,op='source-over'){const im=SH[kind];if(!im.naturalWidth||str<=0)return;const ppu=len/seqLen,o=SOFF[kind]*ppu,w=SSPAN*ppu;
  c.save();c.globalCompositeOperation=op;c.translate(x+LIGHT[0]*o*lift,y+LIGHT[1]*o*lift);c.rotate(ang);c.translate(-LIGHT[0]*o,-LIGHT[1]*o);cells(c,im,deg,str,-w/2,-w/4,w,w/2);c.restore()}
/* the floor's shadows go on a light map (white = lit) with "darken", so where two shadows cross the deeper one wins and they never add up;
   the layer is multiplied onto the page, so the page's own colour shows through */
const shEl=$('#sh'),sctx=shEl.getContext('2d'),cellC=document.createElement('canvas');cellC.width=SCW;cellC.height=SCH;const cellX=cellC.getContext('2d');let SQ=.5;
function shade(kind,deg,x,y,ang,len,seqLen,str=1,lift=1){const im=SH[kind];if(!im.naturalWidth||str<=0)return;const ppu=len/seqLen*SQ,o=SOFF[kind]*ppu,w=SSPAN*ppu;
  cellX.globalAlpha=1;cellX.fillStyle='#fff';cellX.fillRect(0,0,SCW,SCH);cells(cellX,im,deg,1,0,0,SCW,SCH);
  sctx.save();sctx.globalCompositeOperation='darken';sctx.globalAlpha=str;sctx.translate(x*SQ+LIGHT[0]*o*lift,y*SQ+LIGHT[1]*o*lift);sctx.rotate(ang);sctx.translate(-LIGHT[0]*o,-LIGHT[1]*o);sctx.drawImage(cellC,-w/2,-w/4,w,w/2);sctx.restore()}

/* ---------- One timeline for the whole page ----------
   u 0..1 hero (the sun, through the sun, Bright, Mellow) · 1..2 raspberry spreads back out from the bar · then one unit a scene:
   2..3 statement · 3..4 six squares · 4..5 what's inside · 5..6 Fishtown · 6..7 the bars · 7..8 footer.
   x,y in viewport fractions from centre, rz = angle on the page, roll = turn about the long axis (degrees), lw/lh = length as a share of the viewport. */
const trackEl=$('.track'),pin=$('.pin'),canvas=$('#gl'),ctx=canvas.getContext('2d'),stage=$('#stage'),zoom=$('#zoom'),tkEl=$('.pin>.ticker');
const SC=[$('.say'),$('.ritual'),$('.inside'),$('.made'),$('.light'),$('.ftr')],rit=SC[1];
const K={d:{x:[[0,.06],[.4,.325],[1,.325],[2,.3],[3,.3],[3.3,1.1],[3.82,1.1],[3.92,0],[7.2,0],[8,.02]],
            y:[[0,.155],[.4,0],[1,0],[2,.05],[3,.02],[3.92,.03],[7,.03],[7.01,1.5],[7.25,1.5],[8,.2]],
            rz:[[0,.16],[.42,1.22],[.63,1.22],[.78,1.3],[1,1.26],[2,1.36],[3,1.3],[3.3,1.1],[3.82,.3],[3.92,-.09],[7.2,-.5],[8,-.2]],
            roll:[[0,-25],[.4,365],[.63,370],[.78,530],[1,535],[2,725],[3,740],[3.3,800],[3.82,1000],[3.92,1085],[7.2,1300],[8,1445]],
            lw:[[0,.56],[.4,.56],[1,.56],[2,1],[3,1],[3.3,.62],[7.2,.62],[8,.66]],lh:[[0,.9],[.4,.76],[1,.76],[2,1.28],[3,1.28],[3.3,2],[7.2,2],[8,.9]],
            sx:[[0,-.04],[.4,-.1],[1,-.1],[2,-.13],[7.2,-.13],[8,-.07]],sy:[[0,-.04],[.4,.03],[1,.03],[2,.02],[7.2,.02],[8,-.05]],srz:[[0,-.62],[.4,-.14],[1,-.14],[2,-.1],[7.2,-.1],[8,-.6]]},
         m:{x:[[0,0],[3,0],[3.3,1.5],[3.82,1.5],[3.92,0],[8,0]],
            y:[[0,-.02],[.4,-.17],[1,-.17],[2,.3],[3,.27],[3.92,-.02],[7,-.02],[7.01,1.5],[7.3,1.5],[8,.27]],
            rz:[[0,.34],[.42,.2],[.63,.2],[.78,.28],[1,.24],[2,.42],[3,.36],[3.3,.8],[3.92,1.3],[7.2,.6],[8,.2]],
            roll:[[0,-20],[.4,365],[.63,370],[.78,530],[1,535],[2,725],[3,740],[3.3,800],[3.82,1000],[3.92,1085],[7.2,1300],[8,1445]],
            lw:[[0,.8],[.4,.9],[1,.9],[2,1.25],[3,1.25],[3.3,2],[7.2,2],[8,.82]],lh:[[0,.9],[3,.9],[3.3,.5],[7.2,.5],[8,.9]],
            sx:[[0,-.04],[.4,-.02],[7.2,-.02],[8,-.03]],sy:[[0,-.075],[.4,.105],[1,.105],[2,.12],[7.2,.12],[8,-.03]],srz:[[0,-.72],[.4,-.3],[7.2,-.3],[8,-.3]]}};
const HP=.85,HD=.87;let HB=0,W=1,HH=1,DPR=1,mobile=false,u=0,tu=0,bar='bright';
function size(){W=innerWidth;HH=innerHeight;if(!W||!HH)return;DPR=Math.min(devicePixelRatio||1,1.75);canvas.width=Math.round(W*DPR);canvas.height=Math.round(HH*DPR);ctx.imageSmoothingQuality='high';shEl.width=Math.round(W*.5);shEl.height=Math.round(HH*.5);SQ=shEl.width/canvas.width;mobile=W<=820;measure();{const ft=SC[5],fw=$('.word',ft);if(fw)K.d.y[K.d.y.length-1][1]=K.m.y[K.m.y.length-1][1]=(HH-(ft.offsetHeight-fw.offsetTop-fw.offsetHeight/2))/HH-.5}      /* where the pack rests: across the middle of the footer's wordmark */if(!gone)bitPos=stageBits.map(b=>[b.offsetLeft,b.offsetTop]);trackH=trackEl.offsetHeight;lit=null}
function target(){const y=SY=scrollY,th=trackH=trackEl.offsetHeight;
  if(y<th-HH){const R=clamp(y/(th-HH)),d=clamp((R-HD)/(1-HD));tu=d>0?1+d:clamp(R/HP);return}
  for(let i=0;i<SC.length;i++){const s=SC[i],qq=(y+HH-s.offsetTop)/s.offsetHeight;if(qq<1||i===SC.length-1){tu=2+i+clamp(qq);return}}}
const ready=seq=>seq.n>=NF*.3||(seq===S.bright&&seq.n>0);
function draw(seq,deg,x,y,ang,len,alpha){if(!ready(seq))return;const src=seq.frame(deg);if(!src)return;seq.fade=Math.min(1,seq.fade+.04);put(ctx,src,x,y,ang,len,seq.len,alpha*seq.fade)}
// which wrapper is facing you: Bright, then Mellow between the two edge-on moments (450 and 630 degrees), then Bright again
const face=r=>ss(434,466,r)*(1-ss(614,646,r));
/* the turn follows the scroll; when it comes to rest it settles onto the nearest whole frame, so a still pack is one sharp picture, never two half-mixed */
const settle=()=>{let prev=null,calm=1,out=null;return(raw,dt)=>{if(prev===null){prev=raw;out=Math.round(raw/STEP)*STEP}const v=Math.abs(raw-prev)/Math.max(dt,.004);prev=raw;
  calm+=((v<.4?1:0)-calm)*(1-Math.exp(-dt*(v<.4?3:18)));const c=calm*calm*(3-2*calm);out+=(lerp(raw,Math.round(raw/STEP)*STEP,c)-out)*(1-Math.exp(-dt*14));return out}};
const turnP=settle(),turnC=settle(),DBG=q.has('dbg')?(window.__m=[]):null;
let mx=0,my=0,cmx=0,cmy=0,drop=q.has('still')?1:0,t0=performance.now(),last=t0,fc=0,lit=null;const litEl=$('.foot .btn');
function frame(now){requestAnimationFrame(frame);const tsec=(now-t0)/1000,dt=Math.min(.1,(now-last)/1000);last=now;
  u+=(tu-u)*(1-Math.exp(-dt*8));cmx+=(mx-cmx)*(1-Math.exp(-dt*5));cmy+=(my-cmy)*(1-Math.exp(-dt*5));
  if(drop<1)drop=clamp(drop+dt*.85);const e=1-Math.pow(1-drop,4),e2=1-Math.pow(1-clamp(drop*1.25-.25),4);
  if(u<2.02)apply(clamp(u),clamp(u-1));
  if(!(++fc%150)){const n=performance.now();for(const k in S)S[k].trim(n)}
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
  sctx.setTransform(1,0,0,1,0,0);sctx.globalCompositeOperation='source-over';sctx.globalAlpha=1;sctx.fillStyle='#fff';sctx.fillRect(0,0,shEl.width,shEl.height);
  const k=mobile?K.m:K.d,cw=ss(1.5,2,u),len=Math.min(track(k.lw,u)*lerp(W,Math.min(W,1500),cw),track(k.lh,u)*lerp(HH,Math.min(HH,940),cw))*DPR;      // past the hero the bar keeps one size on very large screens
  // after the six squares the bar leaves with the page, at scroll speed
  const away=u>3.95&&u<7.01?Math.max(0,scrollY-(rit.offsetTop+rit.offsetHeight-HH))/HH:0;if(away>1.5)return;
  const bx0=(.5+track(k.x,u))*W*DPR,by0=(.5+track(k.y,u)-away)*HH*DPR+Math.sin(tsec*.9)*len*.006,rz=track(k.rz,u)+Math.sin(tsec*.6)*.02;
  // the header is a solid strip from the statement on: the bar's top end stays clear of it instead of sliding underneath
  let push=0;if(cw>0&&!away){if(!HB)HB=hdrEl.offsetHeight||68;const top=(HB+14)*DPR,ext=(l,a,wd)=>l*.5*Math.abs(Math.sin(a))+l*wd*Math.abs(Math.cos(a));push=Math.max(0,top-(by0-ext(len,rz,.17)));
    if(u<3.3||u>7.05){const cl=len*.8;push=Math.max(push,top-(by0+track(k.sy,u)*HH*DPR-ext(cl,rz+track(k.srz,u),.2)))}push*=cw}
  const by=by0+push,bx=bx0+push*clamp(Math.cos(rz)/(Math.sin(rz)||1),-1,1);      // pushed along its own length, so its long edges stay on the lines they were on and keep clear of the text
  // the pointer: the pack, the chocolate and the floor are at three depths, so they slide against each other and lean a little. That part never changes frame, so it is perfectly smooth
  const ox=cmx*len*.05,oy=cmy*len*.05,lean=cmx*.045;
  const cur=cmx*9+cmy*4;      // and it turns a few degrees toward the pointer, through blended frames
  const roll=turnP(track(k.roll,u)+cur,dt)+lerp(-190,0,e),sroll=turnC(track(k.roll,Math.max(0,u-.012))+cur*.7,dt)+lerp(-55,0,e2);
  const px=bx+ox,py=by+oy+lerp(-HH*DPR*.95,0,e),pang=rz+lean,pl2=len*lerp(.82,1,e);if(DBG)DBG.push([now,u,roll,px,py]);
  const mel=u>3.3&&u<7&&bar!=='bright'&&S[bar]&&ready(S[bar]),m=mel?1:face(roll),pdeg=mel?roll-(bar==='mellow'?1095:1080):m>.5?roll-180:roll,pseq=mel?S[bar]:m>.5?S.mellow:S.bright,pstr=ready(pseq)?pseq.fade:0;
  const choc=u<3.3||u>7.05;let cx=0,cy=0,cang=0,cl=0;
  if(choc){cx=bx+ox*.4+track(k.sx,u)*W*DPR;cy=by+oy*.4+track(k.sy,u)*HH*DPR+lerp(HH*DPR*.95,0,e2);cang=rz+lean*.4+track(k.srz,u);cl=len*.8*lerp(.82,1,e2);
    shade('choc',sroll,cx-ox*.3,cy-oy*.3,cang,cl,S.dark.len,ready(S.dark)?S.dark.fade:0)}
  shade('pack',pdeg,px-ox*.7,py-oy*.7,pang,pl2,pseq.len,pstr,1.25);
  if(u<.08&&litEl){if(!lit){const r=litEl.getBoundingClientRect();lit=r.width?r:null}      // the button sits on top of the floor, so the shadow stops at it
    if(lit){const g=shEl.width/W;sctx.globalCompositeOperation='source-over';sctx.globalAlpha=clamp(1-u*14);sctx.fillStyle='#fff';sctx.beginPath();sctx.roundRect?sctx.roundRect(lit.left*g,lit.top*g,lit.width*g,lit.height*g,10*g):sctx.rect(lit.left*g,lit.top*g,lit.width*g,lit.height*g);sctx.fill()}}
  sctx.globalCompositeOperation='screen';sctx.globalAlpha=1;sctx.fillStyle='#4a1820';sctx.fillRect(0,0,shEl.width,shEl.height);      // a shadow is warm, not grey: lift the dark of the light map toward wine
  if(choc){const sm=face(sroll);if(sm<1)draw(S.dark,sroll,cx,cy,cang,cl,1);if(sm>0)draw(S.milk,sroll-180,cx,cy,cang,cl,sm);
    cast(ctx,'pack',pdeg,px-ox*.3,py-oy*.3,pang,pl2,pseq.len,pstr,.5,'source-atop')}      // the pack's shadow where it falls on the chocolate, which is nearer to it than the floor
  if(mel){draw(pseq,pdeg,px,py,pang,pl2,1);return}      // "open the next one": the bar you chose comes back
  if(m<1)draw(S.bright,roll,px,py,pang,pl2,1);if(m>0)draw(S.mellow,roll-180,px,py,pang,pl2,m)}
preload();
/* through the sun: its face opens onto the 3 pm world */
let hole={cx:0,cy:0,rx:60,ry:60};
function measure(){const sn=$('#sun');if(!sn||u>.004)return;const pr=pin.getBoundingClientRect(),r=sn.getBoundingClientRect();if(!r.width)return;
  hole={cx:r.left-pr.left+r.width*0.504,cy:r.top-pr.top+r.height*0.4966,rx:r.width*0.2228,ry:r.width*0.2228}}
const stageBits=$$('.bit',stage);
const setv=(el,n,v)=>{if(!el)return;const c=el._v||(el._v={});if(c[n]!==v){c[n]=v;el.style.setProperty(n,v)}};
const footEl=$('.foot'),hintEl=$('.hint'),nightEl=$('.night'),dawnEl=$('.dawn'),sbEl=$('#sb'),smEl=$('#sm'),w2Bits=$$('.w2 .bit'),hdrEl=$('.hdr'),raysEl=$('.sun .rays');let bitPos=[],trackH=0,SY=0,vis='',diving=false,big=false,gone=false;
/* the rays turn slowly while the sun waits. A spinning layer is redrawn whole at every zoom level, so the spin is held where it is for the dive and picks up from there afterwards */
function hold(on){if(!raysEl)return;if(on){const r=getComputedStyle(raysEl).rotate;raysEl.style.rotate=r&&r!=='none'?r:'0deg';raysEl.style.animation='none'}
  else{const a=parseFloat(raysEl.style.rotate)||0;raysEl.style.animationDelay=`${(-(a%360)/360*140).toFixed(2)}s`;raysEl.style.animation='';raysEl.style.rotate=''}}
function apply(p,d){const P=Math.min(p,.1).toFixed(4),D=d.toFixed(3);if(p>.006!==diving)hold(diving=p>.006);setv(footEl,'--p',P);setv(hintEl,'--p',P);setv(tkEl,'--d',D);
  const z=clamp(p/.4),k=1+Math.pow(z,2.6)*30,open=ss(.08,.34,p);
  const cov=p>.1&&hole.rx*k*open>Math.hypot(Math.max(hole.cx,W-hole.cx),Math.max(hole.cy,HH-hole.cy))+8;      // the hole is wider than the screen: nothing of the sun is left to see
  if(!cov){big=true;zoom.style.transformOrigin=`${hole.cx}px ${hole.cy}px`;zoom.style.transform=`scale(${k.toFixed(4)})`;
    {const g=`radial-gradient(ellipse ${Math.max(.6,hole.rx*k*open).toFixed(1)}px ${Math.max(.6,hole.ry*k*open).toFixed(1)}px at ${hole.cx}px ${hole.cy}px,transparent calc(100% - 1.5px),#000 100%)`;setv(stage,'-webkit-mask-image',g);setv(stage,'mask-image',g)}
    stageBits.forEach((b,i)=>{const o=bitPos[i]||[0,0];b.style.transform=`translate(${((o[0]-hole.cx)*(k-1)*.35).toFixed(1)}px,${((o[1]-hole.cy)*(k-1)*.35).toFixed(1)}px) scale(${(1+(k-1)*.12).toFixed(3)})`})}
  else if(big){big=false;zoom.style.transform='none';setv(stage,'-webkit-mask-image','none');setv(stage,'mask-image','none')}      // hidden now: no reason to keep a layer 31 times the screen
  const v=cov?'hidden':'visible';if(v!==vis){vis=v;stage.style.visibility=v}
  if(cov!==gone){gone=cov;stage.style.display=gone?'none':'';if(!gone)bitPos=stageBits.map(b=>[b.offsetLeft,b.offsetTop])}      // out of the page while it cannot be seen
  const t=ss(.66,.78,p),T=t.toFixed(3),W2=ss(.3,.42,p).toFixed(3);setv(nightEl,'--t',T);setv(dawnEl,'--dr',Math.pow(d,.55).toFixed(3));w2Bits.forEach(b=>{setv(b,'--t',T);setv(b,'--w2',W2);setv(b,'--d',D)});
  const ho=clamp(1-ss(.03,.09,p)+ss(.27,.31,p));setv(hdrEl,'opacity',ho.toFixed(2));hdrEl.classList.toggle('away',ho<.5);      // while you dive through the sun its rays sweep under the header, so the header steps aside
  sbEl.classList.toggle('on',p>.4&&p<.635);smEl.classList.toggle('on',p>=.76&&d<.05);
  body.classList.toggle('is-night',t>.45&&d<.5);body.classList.toggle('at-hero',p<=.3);
  if(SY<=trackH-34){setv(root,'--hd',p<.3||d>.35?'var(--cream)':t>.5?'var(--blush)':'var(--cocoa)');setv(root,'--hdbg','transparent')}
  setv(tkEl,'--tk-bg',p<.3?'var(--cocoa)':'var(--rasp)');setv(tkEl,'--tk-tx',p<.3?'var(--blush)':'var(--cream)')}
addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});

/* ---------- Header tone: the bar takes the colour of the section under it ---------- */
const TONE={cream:['var(--cocoa)','var(--cream)'],rasp:['var(--cream)','var(--rasp)'],plum:['var(--blush)','var(--plum)'],blush:['var(--cocoa)','var(--blush)']};
const toned=$$('[data-hd]');
function tone(){const y=parseFloat(getComputedStyle(root).getPropertyValue('--hdr'))/2||34;
  for(const s of toned){const r=s.getBoundingClientRect();if(r.top<=y&&r.bottom>y){const c=TONE[s.dataset.hd];setv(root,'--hd',c[0]);setv(root,'--hdbg',c[1]);return}}}

/* ---------- Reveals, once ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
$$('[data-rv]').forEach(el=>io.observe(el));
/* statements: the words are pressed in one after another as the line comes up the screen, once */
const sts=$$('[data-st]');
sts.forEach(el=>{const out=[];el.childNodes.forEach(n=>{if(n.nodeType===3){n.textContent.split(/(\s+)/).forEach(t=>{if(!t)return;if(/^\s+$/.test(t)){out.push(document.createTextNode(' '));return}
      const w=document.createElement('span');w.className='wd';w.textContent=t;out.push(w)})}else{n.classList.add('wd');out.push(n)}});
  el.replaceChildren(...out);const ws=out.filter(n=>n.nodeType===1);ws.forEach((w,i)=>w.style.setProperty('--o',(i/ws.length*.74).toFixed(3)));el._t=reduce?1:0;el.style.setProperty('--t',el._t)});
function assemble(){sts.forEach(el=>{if(el._t>=1)return;const r=el.getBoundingClientRect(),t=clamp((HH*.98-r.top)/(HH*.28));if(t>el._t){el._t=t;el.style.setProperty('--t',t.toFixed(3))}})}
/* the brand's particles drift at their own speed */
const pars=$$('[data-par]');
function drift(){pars.forEach(b=>{const r=b.parentElement.getBoundingClientRect();if(r.bottom<-200||r.top>HH+200)return;b.style.transform=`translate3d(0,${((r.top+r.height/2-HH/2)*+b.dataset.par).toFixed(1)}px,0)`})}

/* ---------- The bars: drag one to turn it over ---------- */
class Spin{constructor(cv){this.cv=cv;this.c=cv.getContext('2d');this.seq=S[cv.dataset.spin];this.rest=cv.dataset.spin==='mellow'?-5:5;this.key='shelf-'+cv.dataset.spin;this.roll=this.target=this.rest;this.v=0;this.drag=false;this.vis=false;this.run=false;this.t=Math.random()*9;this.last=0;
    new ResizeObserver(()=>this.size()).observe(cv);this.size();
    new IntersectionObserver(e=>{this.vis=e[0].isIntersecting;if(this.vis&&!this.run){this.run=true;this.last=performance.now();requestAnimationFrame(t=>this.loop(t))}},{rootMargin:'120px'}).observe(cv);
    let px=0,py=0;
    cv.addEventListener('pointerdown',e=>{this.drag=true;px=e.clientX;py=e.clientY;this.v=0;cv.setPointerCapture(e.pointerId)});
    cv.addEventListener('pointermove',e=>{if(!this.drag)return;const d=(e.clientX-px)*.7+(e.clientY-py)*.3;px=e.clientX;py=e.clientY;this.roll+=d;this.v=d});
    const up=()=>{if(!this.drag)return;this.drag=false;if(Math.abs(this.v)<.6)this.settle()};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up)}
  size(){const r=this.cv.getBoundingClientRect();if(!r.width)return;this.d=Math.min(devicePixelRatio||1,1.75);this.cv.width=Math.round(r.width*this.d);this.cv.height=Math.round(r.height*this.d)}
  settle(){this.v=0;this.target=this.rest+Math.round((this.roll-this.rest)/360)*360}      // it always comes back face up
  loop(now){if(!this.vis){this.run=false;return}requestAnimationFrame(t=>this.loop(t));const dt=Math.min(.1,(now-this.last)/1000);this.last=now;this.t+=dt;
    if(!this.drag){if(Math.abs(this.v)>=.6){this.roll+=this.v;this.v*=.94;if(Math.abs(this.v)<.6)this.settle()}else this.roll+=(this.target-this.roll)*(1-Math.exp(-dt*5))}
    const im=this.seq.frame(this.roll,this.key);if(!im)return;const c=this.c,w=this.cv.width,h=this.cv.height,len=Math.min(h*.88,w*1.25)/1.24,x=w*.5-len*.03,y=h*.49+Math.sin(this.t*.9)*h*.005;
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);c.imageSmoothingQuality='high';cast(c,'pack',this.roll,x,y,-1.13,len,this.seq.len,1,1);put(c,im,x,y,-1.13,len,this.seq.len)}}
$$('[data-spin]').forEach(cv=>new Spin(cv));

/* ---------- One bar is six afternoons: a square goes each day as you scroll ---------- */
const tilesEl=$('.tiles'),stampsEl=$('.stamps'),rotEl=$('.rot'),CUTS=[0,.157,.325,.493,.661,.827,1],DAYS=['Mon','Tue','Wed','Thu','Fri','Sat'];
const CUT2=[0,.172,.333,.494,.656,.818,1];      // the three newer bars are one mould
const BAR={perky:{img:'bar-latte',ar:'1420/382',cuts:CUT2,ic:'rise',word:'mornings',note:'One square at 7 am. Then the day can start.',btn:'Add Perky'},
           steady:{img:'bar-pist',ar:'1420/382',cuts:CUT2,ic:'cloud',word:'middays',note:'One square at 11 am. The long middle, sorted.',btn:'Add Steady'},
           bright:{img:'bar-dark',ar:'1420/302',cuts:CUTS,ic:'sun',word:'afternoons',note:'One square at 3 pm. That’s the whole routine.',btn:'Add Bright'},
           easy:{img:'bar-blond',ar:'1420/382',cuts:CUT2,ic:'star',word:'evenings',note:'One square at 6 pm. Work is over.',btn:'Add Easy'},
           mellow:{img:'bar-milk',ar:'1177/287',cuts:CUTS,ic:'moon',word:'nights',note:'One square at 9 pm. Then the couch.',btn:'Add Mellow'}};
let eaten=-1;
tilesEl.innerHTML=CUTS.slice(0,6).map((l,i)=>{const w=CUTS[i+1]-l;return `<i class="tile" style="left:${l*100}%;width:${w*100+.15}%;background-size:${100/w}% 100%;background-position:${l/(1-w)*100}% 0;--tx:${i%2?10:-10}%;--rot:${i%2?9:-8}deg"></i><img class="crumb" src="${IMG}snap-crumbs.webp" alt="" style="left:${(l+w/2)*100}%">`}).join('');
stampsEl.innerHTML=DAYS.map((d,i)=>`<span class="stamp" style="left:${CUTS[i]*100}%;width:${(CUTS[i+1]-CUTS[i])*100}%;--sr:${[-14,9,-6,17,-10,7][i]}deg"><span class="si"></span><b>${d}</b></span>`).join('');
const tiles=$$('.tile',tilesEl),crumbs=$$('.crumb',tilesEl),stamps=$$('.stamp',stampsEl);
function setBar(k){bar=k;const b=BAR[k],c=b.cuts;rotEl.style.setProperty('--ar',b.ar);stamps.forEach(s=>$('.si',s).innerHTML=IL(b.ic));
  tiles.forEach((t,i)=>{const l=c[i],w=c[i+1]-l,ts=t.style;ts.backgroundImage=`url(${IMG}${b.img}.webp)`;ts.left=l*100+'%';ts.width=w*100+.15+'%';ts.backgroundSize=100/w+'% 100%';ts.backgroundPosition=l/(1-w)*100+'% 0';
    crumbs[i].style.left=(l+w/2)*100+'%';stamps[i].style.left=l*100+'%';stamps[i].style.width=w*100+'%'});
  if(!S[k]){const s=S[k]=new Seq('pack-'+k,1.06);for(let d=0;d<=NF/2;d+=2)for(const g of [1,-1])s.load(g*d);setTimeout(()=>{for(let d=1;d<NF/2;d+=2)for(const g of [1,-1])s.load(g*d)},900)}      // its wrapper, for when the bar comes back
  $('[data-rw]').textContent=b.word;const add=$('[data-radd]');add.dataset.add=k;add.firstChild.textContent=b.btn+' ';
  $$('.pick button').forEach(x=>x.setAttribute('aria-selected',x.dataset.bar===k));eaten=-1;ritual()}
$$('.pick button').forEach(x=>x.addEventListener('click',()=>setBar(x.dataset.bar)));
function ritual(){const r=rit.getBoundingClientRect(),pr=clamp(-r.top/(r.height-HH)),n=clamp(Math.floor(pr*7.5),0,6);if(n===eaten)return;
  tiles.forEach((t,i)=>{const g=i<n;if(g&&!t.classList.contains('gone')&&eaten>=0&&!reduce){const c=crumbs[i];c.classList.remove('go');void c.offsetWidth;c.classList.add('go')}t.classList.toggle('gone',g)});
  stamps.forEach((s,i)=>s.classList.toggle('on',i<n));
  eaten=n;const left=6-n;$('[data-left]').textContent=left;$('[data-leftw]').textContent=left===1?'square left':'squares left';$('[data-rnote]').textContent=left?BAR[bar].note:'Sunday? Open the next one.'}

/* ---------- What's inside: the lines slide past each other ---------- */
const ins=SC[2],lines=$$('.words li');
function slide(){if(mobile)return;const r=ins.getBoundingClientRect();if(r.bottom<0||r.top>HH)return;const pr=clamp((HH-r.top)/(r.height+HH))-.5;lines.forEach(l=>l.style.setProperty('--sx',((pr-.5)*+l.dataset.dr*5).toFixed(2)))}

/* ---------- Bag ---------- */
import {SKU} from './catalog.js';      // products and prices: content/products.json, built by tools/build.py
let bag={};try{bag=JSON.parse(localStorage.getItem('rosy-bag'))||{}}catch(e){}
const drawer=$('#bag'),linesEl=$('[data-lines]');let lenis=null,lastFocus=null;
function renderBag(){const keys=Object.keys(bag).filter(k=>bag[k]>0&&SKU[k]),sub=keys.reduce((s,k)=>s+bag[k]*SKU[k].p,0),n=keys.reduce((s,k)=>s+bag[k],0);
  $$('[data-bag-n]').forEach(e=>e.textContent=n);$('[data-total]').textContent='$'+sub;
  $('[data-free]').textContent=!n?'Free shipping starts at $40.':sub>=40?'Shipping’s on us.':`You’re $${40-sub} away from free shipping.`;$('.free i').style.setProperty('--f',clamp(sub/40));
  linesEl.innerHTML=keys.length?keys.map(k=>{const s=SKU[k];return `<div class="line"><span class="th" style="background:${s.bg}"><img src="${s.th}" alt=""${s.flat?' style="width:88%;transform:none"':''}></span><div><b>${s.n}</b><span>${s.d}</span><div class="qty"><button aria-label="One fewer ${s.n}" data-l="${k}" data-q="-1">−</button><output>${bag[k]}</output><button aria-label="One more ${s.n}" data-l="${k}" data-q="1">+</button></div></div><b class="pr">$${bag[k]*s.p}</b></div>`}).join('')
    :`<div class="empty"><img src="${IMG}piece-dark.webp" alt=""><p>Nothing in here yet. Which hour needs the help?</p><a class="btn" href="#shop" data-bag-close>See the bars</a></div>`;
  const co=$('[data-tobag]');co.style.opacity=n?1:.4;co.style.pointerEvents=n?'':'none';co.setAttribute('aria-disabled',!n);try{localStorage.setItem('rosy-bag',JSON.stringify(bag))}catch(e){}}
function openBag(o){if(o)lastFocus=document.activeElement;body.classList.toggle('bag-open',o);drawer.inert=!o;if(lenis)o?lenis.stop():lenis.start();if(o)setTimeout(()=>$('.x',drawer).focus(),60);else if(lastFocus)lastFocus.focus({preventScroll:true})}
linesEl.addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(!b)return;bag[b.dataset.l]=Math.max(0,(bag[b.dataset.l]||0)+ +b.dataset.q);renderBag()});
document.addEventListener('click',e=>{const t=e.target.closest('[data-bag-open],[data-bag-close],[data-add],[data-checkout]');if(!t)return;
  if(t.matches('[data-bag-open]'))openBag(true);else if(t.matches('[data-bag-close]'))openBag(false);
  else if(t.matches('[data-checkout]'))$('[data-conote]').textContent='This is a demo shop, so checkout stops here.';
  else{const k=t.dataset.add;bag[k]=(bag[k]||0)+1;renderBag();openBag(true)}});
renderBag();

/* ---------- Newsletter (demo) ---------- */
$('[data-news]').addEventListener('submit',e=>{e.preventDefault();const v=$('#em').value.trim(),m=$('.news .msg');
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)){m.textContent='That email doesn’t look right. Check it and try again.';$('#em').focus();return}
  m.textContent='Thanks. This is a demo shop, so no email was sent.';e.target.reset()});

/* ---------- Menus ---------- */
const dd=$('.dd'),ddt=$('.dd-t');let ddT,ddL=0;const ddPv=k=>$$('.pvw',dd).forEach(v=>v.classList.toggle('on',v.dataset.k===k));
const ddLoad=()=>{if(ddL)return;ddL=1;$$('img[data-src]',dd).forEach(i=>{i.src=i.dataset.src})};      // the stage's pictures: straight away where the menu can show (wide screens), otherwise only if it is ever opened
const ddSet=o=>{if(o)ddLoad();dd.classList.toggle('open',o);ddt.setAttribute('aria-expanded',o);if(!o)ddPv('')};if(matchMedia('(min-width:981px)').matches)ddLoad();
$$('.dd-l a[data-pv]',dd).forEach(a=>{const on=()=>ddPv(a.dataset.pv);a.addEventListener('pointerenter',on);a.addEventListener('focus',on)});$('.dd-l',dd).addEventListener('pointerleave',()=>ddPv(''));
dd.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){clearTimeout(ddT);ddSet(true)}});dd.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')ddT=setTimeout(()=>ddSet(false),160)});
ddt.addEventListener('click',()=>ddSet(!dd.classList.contains('open')));dd.addEventListener('focusout',e=>{if(!dd.contains(e.relatedTarget))ddSet(false)});
const burger=$('.burger'),menu=o=>{body.classList.toggle('menu-open',o);burger.setAttribute('aria-expanded',o);if(lenis)o?lenis.stop():lenis.start()};
burger.addEventListener('click',()=>menu(!body.classList.contains('menu-open')));
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(body.classList.contains('bag-open'))openBag(false);ddSet(false);if(body.classList.contains('menu-open'))menu(false)});
const OFF={'#shop':130,'#inside':70};
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const id=a.getAttribute('href'),el=id==='#top'?null:$(id);e.preventDefault();menu(false);ddSet(false);
  const y=el?el.getBoundingClientRect().top+scrollY+(OFF[id]||0):0;if(lenis)lenis.scrollTo(y,{duration:1.4});else scrollTo({top:y,behavior:reduce?'auto':'smooth'})});

/* ---------- Scroll ---------- */
function onScroll(){target();if(scrollY>trackEl.offsetHeight-34){tone();body.classList.remove('at-hero')}assemble();drift();ritual();slide()}
if(window.Lenis&&!reduce){lenis=new Lenis({lerp:.09});lenis.on('scroll',onScroll);(function raf(t){lenis.raf(t);requestAnimationFrame(raf)})(0)}
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',()=>{HB=0;size();scraps();onScroll()});
await document.fonts.ready;size();scraps();setTimeout(measure,1400);setBar('bright');onScroll();if(q.has('still'))u=tu;
body.classList.add('in');requestAnimationFrame(frame);window.__ready=true;
