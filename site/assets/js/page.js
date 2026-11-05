/* Rosy, inner pages: header, menus, bag, forms, questions, the shop list and the bar you can turn.
   Prices and products come from catalog.js (built from content/products.json). The turntable code is turn.js (built from the homepage's). */
import {SKU,VB,FREE,SHIP,DEMO,CODE,PCT} from './catalog.js';
import {Seq,put,cast,shade,STEP,NF} from './turn.js';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],body=document.body,root=document.documentElement;
const ROOT=root.dataset.root||'',IMG=ROOT+'assets/img/',reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t;
const money=n=>'$'+(Number.isInteger(n)?n:n.toFixed(2));
const IL=(n,st='')=>`<svg class="il" viewBox="0 0 ${VB[n][0]} ${VB[n][1]}"${st?` style="${st}"`:''} aria-hidden="true"><use href="${IMG}il.svg#${n}"/></svg>`;

/* ---------- hand-cut offcuts: against the left and right edges only, each wholly inside its own scene ---------- */
const SCR=['s0','s1','s2','s3','s4','s5','s6','s7','s8','s11','s14','s15','s16','s19','s21','s23','s25','s24','s20'];
const rnd=seed=>()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function scraps(){const vw=innerWidth/100;$$('[data-scraps]').forEach(el=>{const [n,seed]=el.dataset.scraps.split(',').map(Number),r=rnd(seed),H=el.clientHeight,Wd=el.clientWidth;if(!H)return;
  let h='';for(let i=0;i<n;i++){const k=SCR[(r()*SCR.length)|0],w=Math.max((13+r()*10)*vw,120),a=(r()*360)|0,ar=a*Math.PI/180,hh=VB[k][1]/VB[k][0]*w,ry=r(),rx=r(),
      half=(Math.abs(w*Math.sin(ar))+Math.abs(hh*Math.cos(ar)))/2+8,band=H/n,lo=Math.max(i*band,half),hi=Math.min((i+1)*band,H-half);if(H<half*2)continue;
    const y=hi>lo?lo+ry*(hi-lo):Math.min(Math.max((i+.5)*band,half),H-half),left=(i+seed)%2===0;
    h+=IL(k,`--x:${((left?-.02+rx*.05:1.02-rx*.05)*Wd).toFixed(0)}px;--y:${y.toFixed(0)}px;--w:${w.toFixed(0)}px;--a:${a}deg`)}el.innerHTML=h})}
scraps();

/* ---------- header takes the colour of the scene under it ---------- */
const TONE={cream:['var(--cocoa)','var(--cream)'],rasp:['var(--cream)','var(--rasp)'],plum:['var(--blush)','var(--plum)'],blush:['var(--cocoa)','var(--blush)']};
const toned=$$('[data-hd]');let toneNow='';
function tone(){const y=(parseFloat(getComputedStyle(root).getPropertyValue('--hdr'))||68)/2;
  for(const s of toned){const r=s.getBoundingClientRect();if(r.top<=y&&r.bottom>y){if(s.dataset.hd!==toneNow){toneNow=s.dataset.hd;const c=TONE[toneNow];root.style.setProperty('--hd',c[0]);root.style.setProperty('--hdbg',c[1])}return}}}

/* ---------- reveals and statements, once ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
$$('[data-rv]').forEach(el=>io.observe(el));
const sts=$$('[data-st]');
sts.forEach(el=>{const out=[];el.childNodes.forEach(n=>{if(n.nodeType===3){n.textContent.split(/(\s+)/).forEach(t=>{if(!t)return;if(/^\s+$/.test(t)){out.push(document.createTextNode(' '));return}
      const w=document.createElement('span');w.className='wd';w.textContent=t;out.push(w)})}else{n.classList.add('wd');out.push(n)}});
  el.replaceChildren(...out);const ws=out.filter(n=>n.nodeType===1);ws.forEach((w,i)=>w.style.setProperty('--o',(i/ws.length*.74).toFixed(3)));el._t=reduce?1:0;el.style.setProperty('--t',el._t)});
function assemble(){const H=innerHeight;sts.forEach(el=>{if(el._t>=1)return;const r=el.getBoundingClientRect(),t=clamp((H*.98-r.top)/(H*.28));if(t>el._t){el._t=t;el.style.setProperty('--t',t.toFixed(3))}})}

/* ---------- bag (shared with the homepage through localStorage) ---------- */
let bag={};try{bag=JSON.parse(localStorage.getItem('rosy-bag'))||{}}catch(e){}
const drawer=$('#bag'),linesEl=$('[data-lines]');let lenis=null,lastFocus=null,code='';try{code=sessionStorage.getItem('rosy-code')||''}catch(e){}
const keys=()=>Object.keys(bag).filter(k=>bag[k]>0&&SKU[k]);
const totals=()=>{const ks=keys(),sub=ks.reduce((s,k)=>s+bag[k]*SKU[k].p,0),once=ks.filter(k=>!SKU[k].m).reduce((s,k)=>s+bag[k]*SKU[k].p,0),n=ks.reduce((s,k)=>s+bag[k],0);
  const off=code===CODE?Math.round(once*PCT)/100:0,ship=!n||sub>=FREE?0:SHIP;return{ks,sub,once,n,off,ship,total:sub-off+ship}};
const thumb=s=>`<span class="th" style="background:var(--${s.bg})"><img src="${ROOT+s.th}" alt=""${s.flat?' style="width:88%;transform:none"':''}></span>`;
function renderBag(){const {ks,sub,n}=totals();
  $$('[data-bag-n]').forEach(e=>e.textContent=n);$('[data-total]').textContent=money(sub);
  $('[data-free]').textContent=!n?`Free shipping starts at $${FREE}.`:sub>=FREE?'Shipping’s on us.':`You’re ${money(FREE-sub)} away from free shipping.`;$('.free i').style.setProperty('--f',clamp(sub/FREE));
  linesEl.innerHTML=ks.length?ks.map(k=>{const s=SKU[k];return `<div class="line">${thumb(s)}<div><b>${s.n}</b><span>${s.d}</span><div class="qty"><button aria-label="One fewer ${s.n}" data-l="${k}" data-q="-1">−</button><output>${bag[k]}</output><button aria-label="One more ${s.n}" data-l="${k}" data-q="1">+</button></div></div><b class="pr">${money(bag[k]*s.p)}</b></div>`}).join('')
    :`<div class="empty"><img src="${IMG}piece-dark.webp" alt=""><p>Nothing in here yet. Which hour needs the help?</p><a class="btn" href="${ROOT}#shop">See the bars</a></div>`;
  const co=$('[data-tobag]');if(co){co.style.opacity=n?1:.4;co.style.pointerEvents=n?'':'none';co.setAttribute('aria-disabled',!n)}
  try{localStorage.setItem('rosy-bag',JSON.stringify(bag))}catch(e){}bagPage();railSync()}
/* the list page: a bar's Add button becomes a - 1 + counter once it is in the bag, and a line under the bars keeps the running total */
function railSync(){$$('[data-in]').forEach(o=>{const n=bag[o.dataset.in]||0;o.textContent=n;o.closest('.adder').classList.toggle('has',n>0)});
  const t=$('[data-tally]');if(t){const {sub,n}=totals();t.hidden=!n;if(n)$('span',t).textContent=n+' in your bag, '+money(sub)+'. '+(sub>=FREE?'Shipping’s on us.':money(FREE-sub)+' more and shipping is free.')}}
function openBag(o){if(o)lastFocus=document.activeElement;body.classList.toggle('bag-open',o);drawer.inert=!o;if(lenis)o?lenis.stop():lenis.start();if(o)setTimeout(()=>$('.x',drawer).focus(),60);else if(lastFocus)lastFocus.focus({preventScroll:true})}
document.addEventListener('click',e=>{const q=e.target.closest('[data-l]');if(q){const k=q.dataset.l,ad=q.closest('.adder');bag[k]=Math.max(0,(bag[k]||0)+ +q.dataset.q);renderBag();if(ad&&!bag[k])$('[data-add]',ad).focus();return}
  const t=e.target.closest('[data-bag-open],[data-bag-close],[data-add],[data-rm]');if(!t)return;
  if(t.matches('[data-bag-open]')){if(body.dataset.page==='bag')return;openBag(true)}else if(t.matches('[data-bag-close]'))openBag(false);
  else if(t.matches('[data-rm]')){bag[t.dataset.rm]=0;renderBag()}
  else{const k=t.dataset.add;bag[k]=(bag[k]||0)+1;renderBag();
    if(t.hasAttribute('data-quiet')){const ad=t.closest('.adder'),s=$('[data-said]');if(ad)$('[data-q="1"]',ad).focus();if(s)s.textContent=SKU[k].n+' added. '+bag[k]+' in your bag.'}else openBag(true)}});

/* the bag page: every line, the code from the first-bar email, shipping and the total */
const bp=$('[data-bagpage]');
function bagPage(){if(!bp)return;const {ks,sub,n,off,ship,total,once}=totals(),list=$('[data-bl]',bp),sum=$('.sum',bp);
  $('[data-bfree]',bp).textContent=!n?`Free shipping starts at $${FREE}.`:ship===0?'Shipping’s on us.':`You’re ${money(FREE-sub)} away from free shipping.`;$('.bfree i',bp).style.setProperty('--f',n&&ship===0?1:clamp(sub/FREE));
  list.innerHTML=ks.length?ks.map(k=>{const s=SKU[k];return `<div class="ln">${thumb(s)}<div><b class="n">${s.n}</b><span class="d">${s.d}</span><div class="ctl"><div class="qty"><button aria-label="One fewer ${s.n}" data-l="${k}" data-q="-1">−</button><output>${bag[k]}</output><button aria-label="One more ${s.n}" data-l="${k}" data-q="1">+</button></div><button class="rm" data-rm="${k}">Remove</button></div></div><b class="pr">${money(bag[k]*s.p)}</b></div>`}).join('')
    :`<div class="bempty"><div class="be2">${IL('sun')}${IL('moon')}</div><p>Nothing in here yet. Which hour needs the help?</p><a class="btn" href="${ROOT}#shop">See the bars</a></div>`;
  $('[data-s-sub]',sum).textContent=money(sub);$('[data-s-ship]',sum).textContent=!n?'—':ship?money(ship):'Free';
  const offRow=$('[data-s-offrow]',sum);offRow.hidden=!off;$('[data-s-off]',sum).textContent='−'+money(off);$('[data-s-total]',sum).textContent=money(total);
  $('[data-pay]',sum).setAttribute('aria-disabled',!n);
  if(code&&code!==CODE)code='';$('[data-cm]',sum).textContent=off?`${CODE} applied: ${PCT}% off one-time bars.`:code===CODE&&once===0&&n?`${CODE} is for one-time bars; monthly bars are already a dollar less.`:$('[data-cm]',sum).dataset.keep||''}
if(bp){const inp=$('[data-code]',bp),cm=$('[data-cm]',bp);if(code===CODE)inp.value=code;
  $('[data-codeform]',bp).addEventListener('submit',e=>{e.preventDefault();const v=inp.value.trim().toUpperCase();cm.dataset.keep='';
    if(!v){code='';cm.dataset.keep='Type the code from your first-bar email.'}else if(v===CODE){code=v}else{code='';cm.dataset.keep='That code isn’t one of ours. Check the email and try again.'}
    try{sessionStorage.setItem('rosy-code',code)}catch(e){}bagPage()});
  $('[data-pay]',bp).addEventListener('click',()=>{if(!totals().n)return;$('[data-paynote]',bp).textContent=DEMO?'This is a demo shop, so checkout stops here. Nothing has been charged.':'Taking you to secure checkout.'})}
renderBag();

/* ---------- menus ---------- */
const dd=$('.dd'),ddt=$('.dd-t');let ddT,ddL=0;const ddPv=k=>$$('.pvw',dd).forEach(v=>v.classList.toggle('on',v.dataset.k===k));
const ddLoad=()=>{if(ddL)return;ddL=1;$$('img[data-src]',dd).forEach(i=>{i.src=i.dataset.src})};      // the stage's pictures: straight away where the menu can show (wide screens), otherwise only if it is ever opened
const ddSet=o=>{if(o)ddLoad();dd.classList.toggle('open',o);ddt.setAttribute('aria-expanded',o);if(!o)ddPv('')};if(matchMedia('(min-width:981px)').matches)ddLoad();
$$('.dd-l a[data-pv]',dd).forEach(a=>{const on=()=>ddPv(a.dataset.pv);a.addEventListener('pointerenter',on);a.addEventListener('focus',on)});$('.dd-l',dd).addEventListener('pointerleave',()=>ddPv(''));
dd.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){clearTimeout(ddT);ddSet(true)}});dd.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')ddT=setTimeout(()=>ddSet(false),160)});
ddt.addEventListener('click',()=>ddSet(!dd.classList.contains('open')));dd.addEventListener('focusout',e=>{if(!dd.contains(e.relatedTarget))ddSet(false)});
const burger=$('.burger'),menu=o=>{body.classList.toggle('menu-open',o);burger.setAttribute('aria-expanded',o);if(lenis)o?lenis.stop():lenis.start()};
burger.addEventListener('click',()=>menu(!body.classList.contains('menu-open')));
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(body.classList.contains('bag-open'))openBag(false);ddSet(false);if(body.classList.contains('menu-open'))menu(false)});
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const el=$(a.getAttribute('href'));if(!el)return;e.preventDefault();menu(false);
  const y=el.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(root).getPropertyValue('--hdr'))||68)-12;if(lenis)lenis.scrollTo(y,{duration:1.2});else scrollTo({top:y,behavior:reduce?'auto':'smooth'})});

/* ---------- product page: how often, how many, add ---------- */
$$('[data-buy]').forEach(f=>{const base=f.dataset.buy,out=$('output',f),sum=$('[data-sum]',f);let n=1;
  const key=()=>base+(f.plan.value?'-'+f.plan.value:''),show=()=>{out.textContent=n;sum.textContent=money(SKU[key()].p*n)};
  f.addEventListener('change',show);f.addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(!b)return;n=clamp(n+ +b.dataset.q,1,12);show()});
  f.addEventListener('submit',e=>{e.preventDefault();bag[key()]=(bag[key()]||0)+n;renderBag();openBag(true)});show()});

/* ---------- what people say: one voice at a time ---------- */
$$('[data-voices]').forEach(v=>{const qs=$$('blockquote',v);let i=0;$('[data-vnext]',v).addEventListener('click',()=>{qs[i].classList.remove('on');i=(i+1)%qs.length;qs[i].classList.add('on')})});

/* ---------- questions: one opens, the others stay as they are ---------- */
$$('.qa button').forEach(b=>b.addEventListener('click',()=>{const on=b.closest('.qa').classList.toggle('on');b.setAttribute('aria-expanded',on)}));

/* ---------- find a shop: by city ---------- */
const chips=$$('[data-city]');if(chips.length){const rows=$$('.sl li'),count=$('[data-count]');const all=count.textContent;
  const pick=c=>{chips.forEach(b=>b.setAttribute('aria-pressed',b.dataset.city===c));let n=0;rows.forEach(r=>{const s=!c||r.dataset.c===c;r.hidden=!s;if(s)n++});count.textContent=c?`${n} ${n===1?'shop':'shops'} in ${c}`:all};
  chips.forEach(b=>b.addEventListener('click',()=>pick(b.dataset.city)))}

/* ---------- forms: checked in the browser; nothing is sent while this is a demo ---------- */
$$('[data-form]').forEach(f=>{const msg=$('.msg',f);
  const bad=el=>{const v=el.value.trim();if(el.required&&!v)return el.dataset.need||'This one’s needed.';if(el.type==='email'&&v&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v))return 'That email doesn’t look right.';return ''};
  const check=el=>{const m=bad(el),e=$('.err',el.closest('.fld'));el.setAttribute('aria-invalid',!!m);if(e)e.textContent=m;return !m};
  f.addEventListener('focusout',e=>{if(e.target.matches('input,select,textarea')&&e.target.getAttribute('aria-invalid')==='true')check(e.target)});
  f.addEventListener('submit',e=>{e.preventDefault();const els=$$('input,select,textarea',f),ok=els.map(check);const first=els[ok.indexOf(false)];
    if(first){msg.textContent='';first.focus();return}
    msg.textContent=DEMO?f.dataset.demo:f.dataset.done;f.reset()})});

/* ---------- the bar you can turn ---------- */
class Viewer{constructor(el){this.el=el;const cfg=JSON.parse(el.dataset.view);this.cp=$('.vp',el);this.cs=$('.vs',el);this.c=this.cp.getContext('2d');this.s=this.cs.getContext('2d');
    this.L=cfg.layers.map((l,i)=>({...l,q:new Seq(l.seq,l.len),key:'v'+i,cur:{...l.v[0]},fade:0}));this.view=0;this.spin=0;this.goal=0;this.v=0;this.drag=false;this.vis=false;this.run=false;this.t=0;this.last=0;this.intro=reduce?1:0;
    for(const l of this.L){const first=Math.round(l.v[0].r/STEP);l.q.load(first).then(()=>{for(let d=2;d<=NF/2;d+=2)for(const s of [1,-1])l.q.load(first+s*d);setTimeout(()=>{for(let d=1;d<NF/2;d+=2)for(const s of [1,-1])l.q.load(first+s*d)},1500)})}
    new ResizeObserver(()=>this.size()).observe(el);this.size();
    new IntersectionObserver(e=>{this.vis=e[0].isIntersecting;if(this.vis&&!this.run){this.run=true;this.last=performance.now();requestAnimationFrame(t=>this.loop(t))}},{rootMargin:'100px'}).observe(el);
    let px=0,py=0;const cv=this.cp;
    cv.addEventListener('pointerdown',e=>{this.drag=true;px=e.clientX;py=e.clientY;this.v=0;cv.setPointerCapture(e.pointerId);cv.classList.add('grab');const tip=$('.tip',el);if(tip)tip.style.opacity=0});
    cv.addEventListener('pointermove',e=>{if(!this.drag)return;const d=(e.clientX-px)*.55+(e.clientY-py)*.3;px=e.clientX;py=e.clientY;this.spin+=d;this.goal=this.spin;this.v=d});
    const up=()=>{if(!this.drag)return;this.drag=false;cv.classList.remove('grab');if(Math.abs(this.v)<.6)this.rest()};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
    cv.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();this.goal=Math.round(this.goal/15)*15+(e.key==='ArrowRight'?15:-15)}});
    this.btns=$$('[data-v]',el);this.btns.forEach(b=>b.addEventListener('click',()=>{this.view=+b.dataset.v;this.goal=Math.round(this.spin/360)*360;this.v=0;this.btns.forEach(x=>x.setAttribute('aria-pressed',x===b))}))}
  size(){const r=this.el.getBoundingClientRect();if(!r.width)return;this.d=Math.min(devicePixelRatio||1,1.75);this.cp.width=Math.round(r.width*this.d);this.cp.height=Math.round(r.height*this.d);this.cs.width=Math.round(r.width*.5);this.cs.height=Math.round(r.height*.5);this.c.imageSmoothingQuality='high'}
  rest(){this.v=0;this.goal=Math.round(this.spin/STEP)*STEP}      // it always comes to rest on a whole frame, so a still bar is one sharp picture
  loop(now){if(!this.vis){this.run=false;return}requestAnimationFrame(t=>this.loop(t));const dt=Math.min(.1,(now-this.last)/1000);this.last=now;this.t+=dt;
    if(!this.drag){if(Math.abs(this.v)>=.6){this.spin+=this.v;this.goal=this.spin;this.v*=.94;if(Math.abs(this.v)<.6)this.rest()}else this.spin+=(this.goal-this.spin)*(1-Math.exp(-dt*7))}
    if(this.intro<1)this.intro=clamp(this.intro+dt*.8);const e=1-Math.pow(1-this.intro,4);
    const c=this.c,s=this.s,W=this.cp.width,H=this.cp.height,B=Math.min(W,H),q=this.cs.width/W,k=1-Math.exp(-dt*6);
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);s.setTransform(1,0,0,1,0,0);s.globalCompositeOperation='source-over';s.globalAlpha=1;s.fillStyle='#fff';s.fillRect(0,0,this.cs.width,this.cs.height);
    const P=this.L.map((l,i)=>{const g=l.v[this.view],u=l.cur;for(const n in g)u[n]+=(g[n]-u[n])*k;
      const im=l.q.frame(u.r+this.spin+lerp(-150,0,e),l.key);if(im)l.fade=Math.min(1,l.fade+.05);
      return{l,im,x:W*(.5+u.x),y:H*(.5+u.y+lerp(i%2?.9:-.9,0,e))+Math.sin(this.t*.9+i)*B*.004,a:u.a,len:B*u.s,deg:u.r+this.spin,o:u.o*l.fade}});
    for(const p of P)if(p.im&&p.o>.01)shade(s,q,p.l.kind,p.deg,p.x,p.y,p.a,p.len,p.l.len,p.o,p.l.lift||1);
    s.globalCompositeOperation='screen';s.globalAlpha=1;s.fillStyle='#4a1820';s.fillRect(0,0,this.cs.width,this.cs.height);      // a shadow is warm, not grey: lift the dark of the light map toward wine
    P.forEach((p,i)=>{if(!p.im||p.o<=.01)return;put(c,p.im,p.x,p.y,p.a,p.len,p.l.len,p.o);
      const n=P[i+1];if(n&&n.im&&n.o>.01)cast(c,n.l.kind,n.deg,n.x,n.y,n.a,n.len,n.l.len,n.o,.5,'source-atop')})}}
$$('[data-view]').forEach(el=>new Viewer(el));

/* ---------- scroll ---------- */
function onScroll(){tone();assemble()}
if(window.Lenis&&!reduce){lenis=new Lenis({lerp:.09});lenis.on('scroll',onScroll);(function raf(t){lenis.raf(t);requestAnimationFrame(raf)})(0)}
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',()=>{scraps();onScroll()});
await document.fonts.ready;scraps();onScroll();body.classList.add('in');window.__ready=true;
