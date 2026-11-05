/* built by tools/build.py from the homepage script (site.js): the turntable frames, blending and cast shadows. Do not edit. */
const ROOT=document.documentElement.dataset.root||'',SEQ=ROOT+'assets/seq/';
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
const cellC=document.createElement('canvas');cellC.width=SCW;cellC.height=SCH;const cellX=cellC.getContext('2d');
/* a floor shadow on a light map (white = lit) with darken, so crossing shadows never add up; q = light map pixels per canvas pixel */
function shade(sctx,q,kind,deg,x,y,ang,len,seqLen,str=1,lift=1){const im=SH[kind];if(!im.naturalWidth||str<=0)return;const ppu=len/seqLen*q,o=SOFF[kind]*ppu,w=SSPAN*ppu;
  cellX.globalAlpha=1;cellX.fillStyle='#fff';cellX.fillRect(0,0,SCW,SCH);cells(cellX,im,deg,1,0,0,SCW,SCH);
  sctx.save();sctx.globalCompositeOperation='darken';sctx.globalAlpha=str;sctx.translate(x*q+LIGHT[0]*o*lift,y*q+LIGHT[1]*o*lift);sctx.rotate(ang);sctx.translate(-LIGHT[0]*o,-LIGHT[1]*o);sctx.drawImage(cellC,-w/2,-w/4,w,w/2);sctx.restore()}
export {Seq,put,cast,shade,STEP,NF};
