/* Rosy, between pages. The screen fills with the six squares of a bar, in the colour of the page you are going to; that page's drawing
   pops up with its name; both step off again; the next page loads underneath and the squares shrink away.
   Built by tools/build.py from tools/nav.tpl.js: the route table (name, colours, drawing per page) comes from content/products.json.
   Runs on every page, homepage included. The arriving page is painted covered from an inline head style (html.tin, in the same colour),
   so there is never a flash of the new page before the squares leave. Nothing is carried across the navigation except that flat colour:
   the name and the drawing leave before the browser does. Reduced motion: plain navigation. */
(function(){
  var KEY='rosy-go',d=document,root=d.documentElement,ROOT=root.dataset.root||'',R={"":["Rosy","#F2401B","#FFF2E6","#D81E5B","sun"],"shop/":["All the bars","#FFC2D1","#D81E5B","#FFF2E6","stack5"],"whats-inside/":["What’s inside","#4E0D2A","#FFC2D1","#F2401B","cacao"],"story/":["Our story","#D81E5B","#FFF2E6","#F2401B","house"],"find-a-shop/":["Find a shop","#FFC2D1","#D81E5B","#FFF2E6","parcel"],"questions/":["Fair questions","#F7D6C6","#4E0D2A","#F2401B","chair"],"bag/":["Your bag","#FFF2E6","#D81E5B","#F2401B","parcel"],"shipping-returns/":["Shipping &amp; returns","#F7D6C6","#4E0D2A","#F2401B","parcel"],"privacy/":["Privacy","#F7D6C6","#4E0D2A","#F2401B","desk"],"terms/":["Terms","#F7D6C6","#4E0D2A","#F2401B","desk"],"perky/":["Perky","#FFC2D1","#D81E5B","#FFF2E6","rise"],"steady/":["Steady","#4E0D2A","#FFC2D1","#D81E5B","cloud"],"bright/":["Bright","#F2401B","#FFF2E6","#D81E5B","sun"],"easy/":["Easy","#F7D6C6","#4E0D2A","#F2401B","star"],"mellow/":["Mellow","#D81E5B","#FFC2D1","#F2401B","moon"],"day-and-night/":["Day &amp; Night","#D81E5B","#FFF2E6","#F2401B","sun"],"working-day/":["The Working Day","#4E0D2A","#FFC2D1","#F2401B","drawer"],"whole-day/":["The Whole Day","#F7D6C6","#D81E5B","#FFF2E6","stack5"]},VB={"cacao":[405,420],"chair":[358,412],"cloud":[447,235],"desk":[442,372],"drawer":[406,354],"house":[318,447],"moon":[707,632],"parcel":[413,410],"rise":[448,433],"stack5":[406,294],"star":[406,406],"sun":[799,797]},DEF=['','#F2401B','#FFF2E6','#D81E5B','sun'];
  if(matchMedia('(prefers-reduced-motion:reduce)').matches||!Element.prototype.animate){root.classList.remove('tin');try{sessionStorage.removeItem(KEY)}catch(e){}return}
  var IN='cubic-bezier(.22,1,.36,1)',OUT='cubic-bezier(.7,0,.2,1)',OFF='cubic-bezier(.6,0,.8,.3)',GAP=55,tr,cells,mid,busy=false;
  var css='.tr{position:fixed;inset:0;z-index:200;overflow:hidden;pointer-events:none;visibility:hidden}.tr.on{visibility:visible;pointer-events:auto}'+
    '.tr i{position:absolute;background:var(--tb);border-radius:42%;transform:scale(0);will-change:transform}'+
    '.tr i::after{content:"";position:absolute;inset:9%;border:3px solid rgba(42,8,18,.1);border-radius:28px}'+      /* the moulded edge of a square */
    '.tr-m{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:20px;padding:0 24px;text-align:center;color:var(--tf)}'+
    '.tr-m svg{width:150px;height:auto;--ck:var(--tk);overflow:visible;transform:scale(0)}'+
    '.tr-l{overflow:hidden;padding:10px 14px;max-width:92vw}'+      /* the mask is padded on every side, so no letter edge is shaved */
    '.tr-l b{display:block;font:400 96px/1 "Dela Gothic One",sans-serif;letter-spacing:-.04em;text-transform:uppercase;text-wrap:balance;transform:translateY(130%)}'+
    '@media (max-width:1199px){.tr-l b{font-size:64px}}@media (max-width:820px){.tr-l b{font-size:36px}.tr-m{gap:14px}.tr-m svg{width:104px}.tr i::after{border-width:2px;border-radius:18px}}';
  function build(){if(tr)return;var st=d.createElement('style');st.textContent=css;d.head.appendChild(st);
    tr=d.createElement('div');tr.className='tr';tr.setAttribute('aria-hidden','true');tr.innerHTML='<i></i><i></i><i></i><i></i><i></i><i></i><div class="tr-m"></div>';
    d.body.appendChild(tr);cells=[].slice.call(tr.querySelectorAll('i'));mid=tr.querySelector('.tr-m')}
  /* three squares by two on a wide screen, two by three on a tall one; each overlaps its neighbours by a pixel so no seam shows */
  function lay(){var cols=innerWidth>=innerHeight*.8?3:2,rows=6/cols;cells.forEach(function(c,i){var x=i%cols,y=(i/cols)|0,s=c.style;
    s.left='calc('+(x*100/cols)+'% - 1px)';s.top='calc('+(y*100/rows)+'% - 1px)';s.width='calc('+(100/cols)+'% + 2px)';s.height='calc('+(100/rows)+'% + 2px)';c._d=x+y})}
  function clear(){tr.classList.remove('on');cells.forEach(function(c){c.getAnimations().forEach(function(a){a.cancel()});c.style.transform='';c.style.borderRadius=''});mid.innerHTML=''}
  function cover(r,done){build();lay();tr.style.setProperty('--tb',r[1]);tr.style.setProperty('--tf',r[2]);tr.style.setProperty('--tk',r[3]);
    var v=VB[r[4]]||[100,100];mid.innerHTML='<svg viewBox="0 0 '+v[0]+' '+v[1]+'"><use href="'+ROOT+'assets/img/il.svg#'+r[4]+'"/></svg>'+(r[0]?'<div class="tr-l"><b>'+r[0]+'</b></div>':'');
    var sv=mid.firstChild,lb=mid.querySelector('b'),T=r[0]?900:700;tr.classList.add('on');
    cells.forEach(function(c){c.animate([{transform:'scale(0)',borderRadius:'42%'},{transform:'scale(1)',borderRadius:'0%'}],{duration:460,delay:c._d*GAP,easing:IN,fill:'forwards'})});
    sv.animate([{transform:'scale(0) rotate(-50deg)'},{transform:'scale(1) rotate(0deg)'}],{duration:480,delay:230,easing:'cubic-bezier(.3,1.5,.5,1)',fill:'forwards'});
    if(lb)lb.animate([{transform:'translateY(130%)'},{transform:'translateY(0)'}],{duration:480,delay:300,easing:IN,fill:'forwards'});
    setTimeout(function(){sv.animate([{transform:'scale(1) rotate(0deg)'},{transform:'scale(0) rotate(40deg)'}],{duration:220,easing:OFF,fill:'forwards'});
      if(lb)lb.animate([{transform:'translateY(0)'},{transform:'translateY(-130%)'}],{duration:220,easing:OFF,fill:'forwards'})},T);
    setTimeout(done,T+240)}
  function lift(bg){build();lay();mid.innerHTML='';tr.style.setProperty('--tb',bg);cells.forEach(function(c){c.style.transform='scale(1)';c.style.borderRadius='0%'});tr.classList.add('on');
    root.classList.remove('tin');root.style.removeProperty('--tc');
    var go=function(){cells.forEach(function(c){c.animate([{transform:'scale(1)',borderRadius:'0%'},{transform:'scale(0)',borderRadius:'42%'}],{duration:520,delay:c._d*GAP,easing:OUT,fill:'forwards'})});setTimeout(clear,520+3*GAP+60)};
    var t0=performance.now(),wait=function(){if(window.__ready||performance.now()-t0>1400)setTimeout(go,120);else setTimeout(wait,40)};wait()}
  var came='';try{came=sessionStorage.getItem(KEY)||'';sessionStorage.removeItem(KEY)}catch(e){}
  if(came){var bg=/^#[0-9a-f]{6}$/i.test(came)?came:DEF[1],run=function(){lift(bg)};if(d.body)run();else d.addEventListener('DOMContentLoaded',run)}else root.classList.remove('tin');
  var base=new URL(ROOT||'./',location.href).pathname;
  d.addEventListener('click',function(e){if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;var a=e.target.closest&&e.target.closest('a[href]');if(!a||a.target==='_blank'||a.hasAttribute('download'))return;
    var u;try{u=new URL(a.href,location.href)}catch(x){return}if(u.origin!==location.origin)return;
    var same=u.pathname.replace(/index\.html$/,'')===location.pathname.replace(/index\.html$/,'');if(same&&u.hash)return;      // an in-page link: the page's own script scrolls to it
    e.preventDefault();if(same){window.scrollTo({top:0,behavior:'smooth'});return}if(busy)return;busy=true;
    var r=R[u.pathname.indexOf(base)===0?u.pathname.slice(base.length).replace(/index\.html$/,''):'?']||DEF;
    cover(r,function(){try{sessionStorage.setItem(KEY,r[1])}catch(x){}location.href=u.href})},false);
  addEventListener('pageshow',function(e){if(e.persisted){busy=false;root.classList.remove('tin');if(tr)clear()}});
})();
