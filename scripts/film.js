// The film for any other set of cards. video.mjs adds this after anim.js, and only when the page lists its own cards.
// The nine keep the moves they have in anim.js, played at a new time. Optional cards bring their own moves here.
// A join belongs to the card that is leaving, so every order works: the coin still falls, the coupon still tears.
window.ready=window.ready.then(()=>{
const {P,T,L,cl,io,spr,back,lin,split,count,tn,IG,F,coin,halves}=window.kit,native=window.render,nativeEV=window.EV,BAR=5/3,OUTRO=4.6;
const NINE=['cover','bill','tokens','cache','regular','hours','shipping','stickers','roles'],A0=[0,3.33333,6.66667,10,13.33333,16.66667,20,22.5,25,29.6];
const X=[2.6,5.95,10.05,12.95,15.72,18.5,21.5,23.88].map(IG),E=[3.1,6.75,10.55,13.6,16.2,18.98,22,24.45].map(IG),Z=F.map(f=>f.style.zIndex);
const sq=x=>x*x,Q=(s,e)=>e.querySelector(s),A=(s,e)=>[...e.querySelectorAll(s)];

// ---------- the running order: every card starts on a beat, the last one on a bar
let at=0;const cards=document.body.dataset.cards.split(' ').map(k=>{const n=NINE.indexOf(k),nat=n<0?2*BAR:A0[n+1]-A0[n];return {k,n,nat,len:nat,lead:n<0?.22:A0[n+1]-X[n],tail:n<0?.38:E[n]-A0[n+1],el:Q('.f[data-card="'+k+'"]',document)}});
cards.forEach((c,i)=>{if(i===cards.length-1){const wait=Math.ceil(at/BAR-.01)*BAR-at;if(wait>.01){cards[i-1].len+=wait;at+=wait}}c.s=at;at+=c.len});
const last=cards[cards.length-1],total=last.s+OUTRO;
cards.filter(c=>c.n<0).forEach(c=>{const e=c.el,t=e.querySelector(':scope>.xc');c.title=t?split(t):[];c.num=Q('.num',e);if(c.num)tn(c.num);c.cap=Q('.cap',e);c.ft=Q('.ft',e)});

// ---------- how each optional card moves in. u = seconds since the card started
const land=(u,a,d=.17)=>P(u,a,d,sq);
function head(c,u,from={y:-260}){
 c.title.forEach((w,i)=>{const p=P(u,.04+i*.08,.5,spr);T(w,{x:L(from.x||0,0,p),y:L(from.y||0,0,p),s:L(from.s||1,1,p),o:P(u,.04+i*.08,.06,lin)})});
 if(c.num){if(/\d/.test(c.num._c?c.num._c.t:c.num.textContent))count(c.num,P(u,.35,1));c.num.style.transformOrigin='0 60%';T(c.num,{o:P(u,.3,.08,lin),s:1+.07*Math.sin(Math.PI*cl((u-1.3)/.25))})}
 if(c.cap)T(c.cap,{o:P(u,.6,.15,lin)});if(c.ft)T(c.ft,{o:P(u,1.6,.2,lin)})}
const step=(n,most,all)=>Math.min(most,all/Math.max(1,n));
const IN={
 lineup(c,u){head(c,u);const cols=A('.col',c.el),who=A('.who',c.el),num=A('.n',c.el);
  cols.map((e,i)=>[i,e.offsetHeight]).sort((a,b)=>a[1]-b[1]).forEach(([i,h],k)=>{const a=.4+k*.22,p=P(u,a,.6,back);T(cols[i],{sy:Math.max(.001,p)});
   T(who[i],{y:h*(1-p),s:P(u,a,.35,back)});T(num[i],{y:h*(1-p),o:P(u,a+.15,.1,lin)});count(tn(num[i].firstChild),P(u,a+.1,.7))})},
 night(c,u){head(c,u,{y:120});A('.sr',c.el).forEach((s,i)=>s.style.opacity=.35+.65*Math.abs(Math.sin(u*2.2+i*1.7)));T(Q('.moon',c.el),{y:L(-420,0,P(u,.1,.9,spr)),r:L(-60,0,P(u,.1,.9))});
  const w=A('.lw',c.el),d=step(w.length,.05,1.3);w.forEach((e,i)=>{e.dataset.o??=e.getAttribute('opacity');e.setAttribute('opacity',e.dataset.o*P(u,.5+i*d,.12,lin))});
  T(Q('.sign',c.el),{s:P(u,1.95,.35,back),r:L(-14,0,P(u,1.95,.5,spr))})},
 together(c,u){head(c,u,{x:-700});const p=P(u,.45,1.25,io),m=Q('.mark',c.el),f=Q('.fill',c.el);f.style.transform='scaleX('+p+')';
  T(m,{x:(1-p)*(84-m.offsetLeft),r:-360*(1-p),s:P(u,.35,.25,back)});count(tn(m),p);A('.who',c.el).forEach((e,i)=>T(e,{x:L(900,0,P(u,1.5+i*.14,.5)),o:P(u,1.5+i*.14,.1,lin)}))},
 stock(c,u){head(c,u,{s:.4});A('.board',c.el).forEach((e,i)=>T(e,{x:L(i%2?1100:-1100,0,P(u,.15+i*.09,.5))}));
  const it=A('.it',c.el),d=step(it.length,.07,1.35);it.forEach((e,i)=>{const p=land(u,.55+i*d,.22);T(e,{y:L(-1500,0,p)+Math.sin(Math.PI*cl((u-.77-i*d)/.14))*-8,o:p>0?1:0})})},
 wall(c,u){head(c,u);const w=A('.wt',c.el),d=step(w.length,.05,1.4);w.forEach((e,i)=>T(e,{s:P(u,.4+i*d,.28,back),o:P(u,.4+i*d,.06,lin)}))},
 ratio(c,u){head(c,u,{s:1.7});const d=A('.pd',c.el);d.forEach((e,i)=>T(e,{y:L(60,0,P(u,.6+i*.1,.3)),sy:Math.max(.001,P(u,.6+i*.1,.4,back)),r:L(i%2?18:-18,0,P(u,.6+i*.1,.6,spr))}));
  const b=Q('.band',c.el);b.style.transformOrigin='0 60%';T(b,{s:L(1.6,1,land(u,1.95)),o:P(u,1.95,.05,lin)})},
 change(c,u){head(c,u,{x:700});A('.strip',c.el).forEach((e,i)=>T(e,{y:-(e.offsetHeight+30)*(1-P(u,.5+i*.65,.65,io))}))},
 // a card of the user's own: whatever is on it comes up piece by piece
 other(c,u){head(c,u,{y:160});const e=[...c.el.children].filter(x=>!x.matches('.tag,.num,.cap,.ft')&&x!==c.el.querySelector(':scope>.xc')),d=step(e.length,.12,1.2);e.forEach((x,i)=>T(x,{y:L(120,0,P(u,.5+i*d,.45)),o:P(u,.5+i*d,.12,lin)}))}};
// sounds for those moves: [kind, seconds since the card started, strength]
const HITS={
 lineup:c=>[0,1,2,3].slice(0,A('.col',c.el).length).map(k=>['thud',.62+k*.22,.3+.07*k]),
 night:c=>{const n=A('.lw',c.el).length,d=step(n,.05,1.3);return [...Array(n)].map((_,i)=>['click',.5+i*d,.07]).concat([['thud',2.1,.4]])},
 together:()=>[...Array(10)].map((_,i)=>['click',.65+i*.085,.12]).concat([['ping',1.6,.2]]),
 stock:c=>{const n=A('.it',c.el).length,d=step(n,.07,1.35);return [...Array(n)].map((_,i)=>['thud',.77+i*d,.16])},
 wall:c=>{const n=A('.wt',c.el).length,d=step(n,.05,1.4);return [...Array(Math.ceil(n/2))].map((_,i)=>['click',.45+i*2*d,.1])},
 ratio:()=>[...Array(10)].map((_,i)=>['click',.65+i*.1,.16]).concat([['thud',2.12,.55]]),
 change:()=>[['whoosh',.8,.22],['whoosh',1.45,.22]],other:()=>[['thud',.6,.3]]};

// ---------- how each optional card leaves. q = 0 to 1, g = a copy of the leaving card, n = style for the next one
const inset=(r,e,f=e)=>'inset('+[r.top*(1-e),(1080-r.right)*(1-f),(1920-r.bottom)*(1-e),r.left*(1-f)].map(v=>v+'px').join(' ')+')';
const flap=document.createElement('div');flap.style.cssText='position:absolute;inset:0;z-index:48;visibility:hidden;background:linear-gradient(135deg,#FFF 20%,#E4DED0)';document.body.append(flap);
const OUT={
 // the winner is launched and the lane behind it opens
 lineup(q,g,n,c){const e=P(q,0,.55,io),i=A('.col',g).findIndex(x=>x.matches('.win')),up=-(c.r.top+40)*e;n.clipPath=inset(c.r,e,P(q,.4,.6,io));for(const s of ['.who','.n'])A(s,g)[i].style.translate='0 '+up+'px'},
 // the brightest window opens
 night(q,g,n,c){n.clipPath=inset(c.r,P(q,0,1,io))},
 // the marker runs back and pulls the next card in
 together(q,g,n,c){const x=L(1080,0,P(q,0,1,io)),m=Q('.mark',g),m0=c.r.left,to=Math.min(m0,x-c.r.width);n.transform='translateX('+x+'px)';m.style.translate=(to-m0)+'px 0';Q('.fill',g).style.transform='scaleX('+cl((to-24)/(m0-24||1))+')'},
 // the shelves break up into boxes
 stock(q,g,n){let d='';for(let y=0;y<9;y++)for(let x=0;x<5;x++){const s=109*P(q,((x*3+y*5)%11)/11*.5,.5,io);if(s>0){const a=x*216+108,b=y*216+108;d+='M'+(a-s)+' '+(b-s)+'h'+2*s+'v'+2*s+'h'+-2*s+'z'}}n.clipPath=d?'path("'+d+'")':'inset(50%)'},
 // the screen switches off
 wall(q,g){g.style.zIndex=47;g.style.transform='scale('+L(1,0,P(q,.55,.45,io))+','+L(1,.006,P(q,0,.55,io))+')';g.style.filter='brightness('+(1+5*P(q,.2,.4,lin))+')'},
 // the card peels off like a sticker
 change(q,g){const k=L(3000,-60,P(q,0,1,io)),page=[[0,0],[1080,0],[1080,1920],[0,1920]],cut=side=>{const o=[];page.forEach((a,i)=>{const b=page[(i+1)%4],da=side*(a[0]+a[1]-k),db=side*(b[0]+b[1]-k);if(da>=0)o.push(a);if(da*db<0){const f=da/(da-db);o.push([L(a[0],b[0],f),L(a[1],b[1],f)])}});return o},poly=p=>p.length>2?'polygon('+p.map(v=>v[0]+'px '+v[1]+'px').join(',')+')':'inset(50%)';
  g.style.zIndex=47;g.style.clipPath=poly(cut(-1));flap.style.visibility='visible';flap.style.clipPath=poly(cut(1).map(([x,y])=>[k-y,k-x]))},
 // the card is sent back
 ratio(q,g){const a=P(q,0,.25,io),b=P(q,.2,.8,sq);g.style.zIndex=47;g.style.transform='translate('+(1500*b-40*a)+'px,'+(-1100*b+40*a)+'px) rotate('+(28*b-2*a)+'deg) scale('+(1-.08*a)+')'},
 // dealt on top
 other(q,g,n){const e=P(q,0,1,io);n.transform='translateY('+1990*(1-e)+'px) rotate('+7*(1-e)+'deg)'}};

// ---------- draw one moment
const of=(o,c)=>o[c.k]||o.other,WAIT=.02;let ghosts=[];
const disc=document.createElement('div');disc.style.cssText='position:absolute;inset:0;z-index:45;visibility:hidden';document.body.append(disc);
// time on the nine-card clock. A card with time to spare waits just before it leaves
const clock=(c,t)=>{const u=t-c.s,wait=c.len-c.nat,stop=c.nat-c.lead-WAIT;return A0[c.n]+(wait<.01||u<stop?u:Math.max(stop,u-wait))};
const clear=()=>{F.forEach(f=>f.style.visibility='hidden');coin.style.display='none';halves.forEach(h=>h.style.visibility='hidden')};
const draw=(c,t)=>{if(c.n<0){clear();c.el.style.visibility='visible';of(IN,c)(c,t-c.s)}else native(clock(c,t))};
const alone=c=>{clear();Object.assign(c.el.style,{visibility:'visible',transform:'',clipPath:''})};
const keep=(e,z)=>{const g=e.cloneNode(true);g.style.zIndex=z;document.body.append(g);ghosts.push(g);return g};
function render(t){
 ghosts.forEach(g=>g.remove());ghosts=[];F.forEach((f,i)=>f.style.zIndex=Z[i]);disc.style.visibility=flap.style.visibility='hidden';
 const j=cards.findIndex((c,i)=>i&&t>=c.s-cards[i-1].lead&&t<c.s+cards[i-1].tail);
 if(j<0){const c=cards.findLast(x=>t>=x.s-1e-6)||cards[0];draw(c,t);alone(c);return}
 const a=cards[j-1],b=cards[j];
 if(a.n>=0&&b.n===a.n+1){native(t<b.s?clock(a,t):A0[b.n]+t-b.s);F.slice(9).forEach(f=>f.style.visibility='hidden');return}
 const next={visibility:'visible',transform:'',clipPath:'',zIndex:46};
 if(a.n<0){draw(a,t);alone(a);of(OUT,a)(cl((t-b.s+a.lead)/(a.lead+a.tail)),keep(a.el,44),next,a)}
 else{const n=F[a.n+1].style,T0=clock(a,t),stamp=a.k==='regular'||a.k==='stickers';
  if(stamp){native(T0-.1);next.clipPath=n.visibility==='visible'?n.clipPath:'circle(0px)'}
  native(T0);next.visibility=n.visibility;next.transform=n.transform;
  // the last stamp or sticker spreads in its own colour first, then the next card opens inside it
  if(stamp)Object.assign(disc.style,{visibility:n.visibility,background:n.background,clipPath:n.clipPath});else next.clipPath=n.clipPath;
  if(F[a.n].style.visibility==='visible')keep(F[a.n],44);halves.forEach(h=>{if(h.style.visibility==='visible')keep(h,47)});
  if(coin.style.display!=='none'){const g=keep(coin,48),p=P(T0,IG(6.38),.4,sq);if(p>0)g.style.transform='translateY('+1300*p+'px) rotate('+40*p+'deg)'}}
 draw(b,t);alone(b);Object.assign(b.el.style,next)}

// ---------- measure what the joins start from, then hand over
cards.filter(c=>c.n<0).forEach(c=>{of(IN,c)(c,c.len);const e=Q('.win,.best,.mark',c.el);if(e)c.r=e.getBoundingClientRect()});
window.render=render;
window.EV=()=>{const e=nativeEV(),own={rows:1,coins:2,saved:3,stamps:4,punch:5,bars:5,tape:6,stickers:7,cards:8},by=n=>cards.find(c=>c.n===n),o={};
 for(const k in own){const c=by(own[k]),m=t=>c.s+t-A0[c.n];o[k]=Array.isArray(e[k])?(c?e[k].map(m):[]):(c?m(e[k]):null)}
 o.film={total,last:Math.round(last.s/BAR)+1,start:{},next:{},hits:[]};
 cards.forEach((c,i)=>{const n=cards[i+1];if(c.n>=0){o.film.start[c.k]=c.s-A0[c.n];if(n)o.film.next[c.k]=n.s}else{of(HITS,c)(c).forEach(([k,u,g])=>o.film.hits.push([k,c.s+u,g]));o.film.hits.push(['whoosh',n.s,.3])}});return o};
window.FILM={total,cards:cards.map(c=>[c.k,c.s])};render(0);return true});
