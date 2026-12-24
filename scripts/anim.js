// The nine cards as a 29.6 s film. render(t) draws any moment, so frames can be captured one by one.
// video.mjs adds this to cards.html; every number is read from the cards themselves.
window.ready=Promise.resolve(window.fitted).then(async()=>{
const Q=(s,r=document)=>r.querySelector(s),A=(s,r=document)=>[...r.querySelectorAll(s)];
const cl=x=>Math.max(0,Math.min(1,x)),L=(a,b,p)=>a+(b-a)*p;
const out=x=>x>=1?1:1-Math.pow(2,-10*x),io=x=>x<.5?8*x**4:1-(-2*x+2)**4/2,inn=x=>x*x*x,lin=x=>x;
const spr=x=>x>=1?1:1-Math.exp(-6.5*x)*Math.cos(11*x)*(1-x*.0);
const back=x=>1+2.4*(x-1)**3+1.4*(x-1)**2;
const P=(t,a,d,e=out)=>e(cl((t-a)/d));
const F=A('.f');F.forEach(f=>f.style.display='block');
const base=new Map();
function T(el,{x=0,y=0,s=1,r=0,sx=1,sy=1,o}={}){if(!base.has(el))base.set(el,el.style.transform||'');
 el.style.transform=`translate(${x}px,${y}px) ${base.get(el)} rotate(${r}deg) scale(${s*sx},${s*sy})`;if(o!==undefined)el.style.opacity=o}
function split(el,mode){const res=[];[...el.childNodes].forEach(n=>{if(n.nodeType!==3)return;const f=document.createDocumentFragment();
 n.textContent.split(/(\s+)/).forEach(w=>{if(!w.trim()){f.append(w);return}
  const s=document.createElement('span');s.style.cssText='display:inline-block;white-space:nowrap';
  if(mode==='l')[...w].forEach(c=>{const k=document.createElement('span');k.style.display='inline-block';k.textContent=c;s.append(k);res.push(k)});else{s.textContent=w;res.push(s)}
  f.append(s)});n.replaceWith(f)});return res}
// count an element up to the number it already shows, keeping its own format ($, B, %, decimals)
function count(el,p){let d=el._c;if(!d){const m=el.textContent.match(/^([^\d]*)([\d,.]*\d)(.*)$/s)||[0,'',0,''];d=el._c={t:el.textContent,a:m[1],v:+String(m[2]).replace(/,/g,''),k:(String(m[2]).split('.')[1]||'').length,z:m[3]}}
 el.textContent=p>=1?d.t:d.a+(d.v*p).toLocaleString('en-US',{minimumFractionDigits:d.k,maximumFractionDigits:d.k})+d.z}
const tn=el=>{el.style.fontVariantNumeric='tabular-nums';return el};
const S=[0,3,6.5,10.25,13.25,16,18.75,21.75,24.25],END=29;
[1,1,3,4,2,5,6,6,7].forEach((z,i)=>F[i].style.zIndex=z);
const tit=F.map(f=>f.querySelector(':scope>.xc'));
// 1
const p1=Q('.sh',F[0]);{const w=document.createElement('div');w.style.cssText='position:absolute;left:0;right:0;top:334px;bottom:0;overflow:hidden';p1.replaceWith(w);p1.style.top='0px';w.append(p1)}
const sub1=split([...F[0].children].find(e=>e.textContent==='You kept the receipts.'));
// 2
const p2=Q('.sh',F[1]),rows=A('.row,hr',p2),big2=tn(Q('.xc',p2)),pp2=Q('.pp',p2),kids2=[...pp2.children],w2=split(tit[1]);
const coin=document.createElement('div');coin.style.cssText='position:absolute;left:390px;top:810px;width:300px;height:300px;z-index:20;border-radius:50%;background:#FFC52B;border:16px solid #D8930F;box-shadow:inset 0 0 0 22px #FFC52B,inset 0 0 0 30px #D8930F,0 20px 40px #0005;font:900 150px/268px Archivo;font-stretch:62%;text-align:center;color:#A96A05';coin.textContent='T';document.body.append(coin);
// 3
const coins=A('svg g',F[2]),x3=A(':scope>.xc',F[2]),n3=tn(x3[1]),cap3=x3[1].nextElementSibling,ft3=Q('.ft',F[2]);
let lv=[],si=-1;{let li=0;coins.forEach(g=>{if(g.previousElementSibling&&g.previousElementSibling.tagName==='ellipse'){si++;li=0}lv.push([Math.max(si,0),li++]);g.dataset.b=g.getAttribute('transform')})}
const lk=1.89/Math.max(.4,...lv.map(([s,l])=>s*.07+l*.046)),laT=([s,l])=>6.62+(s*.07+l*.046)*lk;
const el3=A('svg>ellipse',F[2]);
// 4
const l4=split(tit[3],'l'),p4=Q('.sh',F[3]),n4=tn(Q('.xc',p4)),sq=A('.gr i',F[3]),r4=F[3].children[3],n98=tn(Q('.xc',r4));
sq.forEach(i=>i.dataset.c=i.style.background);
// 5
const n5=tn(tit[4]),p5=Q('.sh',F[4]),st=A('.st i',p5),d42=p5.firstChild.lastElementChild.firstElementChild,d42t=d42.textContent,d42n=parseInt(d42t.replace(/,/g,'')),cof=d42.nextElementSibling,cap5=F[4].children[1];
st.forEach(s=>s.dataset.o=s.style.opacity);d42.style.fontVariantNumeric='tabular-nums';
const stT=i=>STO[i];
// 6
const w6=split(tit[5]),p6=Q('.sh',F[5]),bars=A('.hr',p6),ft6=A('.ft span',F[5]);
// 7
const tape=F[6].children[1],p7=Q('.sh',F[6]),svg7=Q('svg',p7),r7=A('rect',svg7),n7=tn(A('.xc',p7)[1]),g3=A('.g3 p',p7);
const cap7=n7.nextElementSibling;cap7.style.willChange='transform';
const laser=document.createElement('div');laser.style.cssText='position:absolute;top:880px;width:8px;height:274px;background:#F0441E;left:60px';svg7.parentNode.append(laser);
// 8
const l8=split(tit[7],'l'),stk=A('.sh',F[7]),ft8=Q('.ft',F[7]);
// 9
const p9=A('.sh',F[8]),x9=A(':scope>.xc',F[8]),sub9=x9[0].nextElementSibling,ship=split(x9[1]),ft9=Q('.ft',F[8]);
let halves;
// beat map: 144 BPM, bar = 1.6667 s. [new time, choreography time]
const BM=[[0,0],[3.33333,2.85],[5.41667,5.1],[6.66667,6.33],[8.95833,8.95],[10,10.3],[13.33333,12.95],[16.66667,15.72],[20,18.74],[20.41667,19.42],[20.83333,19.75],[21.66667,20.9],[22.5,21.75],[22.91667,22.17],[25,23.88],[26.66667,25.76],[27.08333,26.26],[29.6,29]];
const G=(()=>{const n=BM.length,h=[],d=[],m=[];for(let i=0;i<n-1;i++){h[i]=BM[i+1][0]-BM[i][0];d[i]=(BM[i+1][1]-BM[i][1])/h[i]}
 m[0]=d[0];m[n-1]=d[n-2];for(let i=1;i<n-1;i++){const a=2*h[i]+h[i-1],b=h[i]+2*h[i-1];m[i]=(a+b)/(a/d[i-1]+b/d[i])}
 return t=>{let i=0;while(i<n-2&&t>=BM[i+1][0])i++;const u=(t-BM[i][0])/h[i],u2=u*u,u3=u2*u;return (2*u3-3*u2+1)*BM[i][1]+(u3-2*u2+u)*h[i]*m[i]+(-2*u3+3*u2)*BM[i+1][1]+(u3-u2)*h[i]*m[i+1]}})();
const STN=[];{const b=.416667;let x=13.33333+b;[[2,b/2],[4,b/4],[6,b/6],[30,b/8]].forEach(([n,d])=>{for(let i=0;i<n;i++){STN.push(x);x+=d}})}
const S42=STN.slice(),nst=st.length;STN.length=0;for(let i=0;i<nst;i++){const q=nst>1?i*41/(nst-1):41,k=Math.floor(q);STN.push(L(S42[k],S42[Math.min(41,k+1)],q-k))}
const STO=STN.map(t=>G(t)-.1),SKO=[...stk].map((_,i)=>G(22.91667+i*.208333)-.17),SHO=[26.66667,27.08333,27.29167,27.5].map(t=>G(t)-.16),PRO=[0,1,2,3,4].map(i=>G(.104+.3125*i));
const IG=o=>{let a=0,b=29.6;for(let i=0;i<40;i++){const m=(a+b)/2;G(m)<o?a=m:b=m}return a};
window.EV=()=>({coins:lv.map(v=>IG(laT(v)+.34)),stamps:STN,stickers:[...stk].map((_,i)=>22.91667+i*.208333),rows:rows.map((_,i)=>IG(3.02+i*.08)),bars:bars.map((_,i)=>IG(16.5+i*.052)),cards:[...p9].map((_,i)=>IG(24.46+i*.16)),saved:IG(11.6),punch:IG(16.36),tape:IG(18.85)});
function scene4(t){
 l4.forEach((c,i)=>T(c,{y:L(-420,0,P(t,10.3+i*.035,.5,spr))}));
 T(p4,{x:L(900,0,P(t,10.2,.9,spr)),r:L(14,0,P(t,10.2,.9,spr))});
 count(n4,P(t,10.7,.9));
 sq.forEach((q,i)=>{const p=P(t,11.25+(i%10+Math.floor(i/10))*.035,.3,back);q.style.background=p>0?q.dataset.c:'transparent';q.style.transform=`scale(${p})`});
 T(r4,{o:P(t,11.2,.15,lin)});count(n98,P(t,11.25,.9))}
function render(T0){const t=G(T0);
 const vis=(i,a,b)=>F[i].style.visibility=(t>=a&&t<b)?'visible':'hidden';
 // s1
 vis(0,0,3.1);vis(1,2.6,6.75);const y12=P(t,2.6,.5,io);T(F[0],{y:1920*y12});
 const k=[.3,.46,.58,.74,.86,1];let p=k[0];for(let i=1;i<k.length;i++)p+=(k[i]-k[i-1])*P(t,PRO[i-1],.17,io);
 T(p1,{y:-1150*(1-p)});sub1.forEach((w,i)=>T(w,{y:L(40,0,P(t,1.6+i*.09,.35)),o:P(t,1.6+i*.09,.1,lin)}));
 // s2
 T(F[1],{y:-1920*(1-y12)});
 w2.forEach((w,i)=>T(w,{s:L(.4,1,P(t,2.95+i*.2,.45,spr)),o:P(t,2.95+i*.2,.06,lin)}));
 T(p2,{y:L(-700,0,P(t,2.75,.85,spr)),r:L(5,0,P(t,2.75,1,spr))});
 rows.forEach((r,i)=>r.style.clipPath=`inset(-10px ${100-100*P(t,3.02+i*.08,.18,lin)}% -10px 0)`);
 const q2=P(t,4.35,.85);count(big2,q2);big2.style.transformOrigin='0 60%';
 T(kids2[1],{o:P(t,4.25,.08,lin)});T(big2,{s:1+.1*Math.sin(Math.PI*cl((t-5.1)/.25)),o:P(t,4.3,.08,lin)});
 T(kids2[3],{o:P(t,5.2,.15,lin)});kids2[4].style.clipPath=`inset(0 ${100-100*P(t,5.25,.35,lin)}% 0 0)`;
 // coin + circle
 coin.style.display=(t>5.95&&t<6.75)?'block':'none';
 {const f=P(t,5.95,.38,x=>x*x),g=P(t,6.38,.32,io);coin.style.transform=`translate(${L(0,-406,g)}px,${L(-1300,0,f)+L(0,640,g)}px) scale(${L(1,.28,g)}) scaleX(${Math.abs(Math.cos(f*Math.PI*2))<.08?.08:Math.cos(f*Math.PI*2)*(t<6.33?1:1)})`}
 vis(2,6.33,10.55);F[2].style.clipPath=`circle(${L(0,1250,P(t,6.33,.45,io))}px at 540px 960px)`;
 // s3
 const wt=P(t,6.6,.6);x3[0].style.fontWeight=L(100,900,wt);T(x3[0],{o:P(t,6.55,.1,lin)});
 let landed=0;coins.forEach((g,i)=>{const a=laT(lv[i]),f=P(t,a,.34,x=>x*x);if(f>=1)landed++;g.style.opacity=f>0?1:0;
  const m=g.dataset.b.match(/translate\(([-\d.]+),([-\d.]+)\)(.*)/),b=Math.sin(Math.PI*cl((t-a-.34)/.12))*-7;g.setAttribute('transform',`translate(${m[1]},${+m[2]+L(-1500,0,f)+b})${m[3]}`)});
 el3.forEach((e,i)=>e.style.opacity=.55*P(t,6.75+i*.07,.2,lin));
 count(n3,landed/Math.max(1,coins.length));T(n3,{o:P(t,6.9,.1,lin),s:1+.07*Math.sin(Math.PI*cl((t-8.95)/.25))});n3.style.transformOrigin='100% 50%';
 T(cap3,{o:P(t,9.0,.15,lin),x:L(60,0,P(t,9,.4))});T(ft3,{o:P(t,7.2,.2,lin)});
 // 3>4
 const x34=P(t,10.05,.5,io);T(F[2],{x:-1080*x34});
 const rip=t>=12.95;vis(3,10.05,12.95);T(F[3],{x:1080*(1-x34)});if(!rip)scene4(t);
 halves.forEach((h,i)=>{h.style.visibility=rip&&t<13.6?'visible':'hidden';const a=P(t,12.95,.14),b=P(t,13.05,.5,inn);T(h,{y:(i?1:-1)*(12*a+1250*b),r:(i?-1:1)*(1*a+7*b)})});
 // s5
 vis(4,12.9,16.2);count(n5,P(t,13.25,.9));T(cap5,{o:P(t,13.7,.15,lin)});
 let c=0,j=0;st.forEach((s,i)=>{const a=stT(i),f=P(t,a,.1,x=>x*x);if(f>=1)c++;s.style.opacity=f>0?s.dataset.o*Math.min(1,f*2):0;const grow=i===nst-1?1+.25*P(t,15.6,.15,io):1;T(s,{s:L(2.4,1,f)*grow});j+=Math.exp(-(((t-a-.1)<0?9:(t-a-.1))*22))});
 T(p5,{s:L(.88,1,P(t,13.05,.6,spr)),y:4*Math.min(1,j),r:-.25*Math.min(1,j)});
 d42.textContent=c>=nst?d42t:d42t.replace(/^[\d,]+/,Math.min(d42n,c*Math.ceil(d42n/nst)));T(cof,{o:P(t,15.35,.15,lin)});
 // s6
 vis(5,15.72,18.98);F[5].style.clipPath=`circle(${L(st[0].offsetWidth/2,2100,P(t,15.72,.45,io))}px at ${C42[0]}px ${C42[1]}px)`;
 w6.forEach((w,i)=>T(w,{x:L(i===1?0:i?700:-700,0,P(t,16+i*.07,.5)),y:i===1?L(-400,0,P(t,16.07,.5)):0}));
 T(p6,{y:L(-1750,0,P(t,16.05,.55,back)),r:L(-5,0,P(t,16.05,.8,spr))});
 bars.forEach((b,i)=>{const a=16.38+i*.052;b.children[1].style.transformOrigin='0 50%';b.children[1].style.transform=`scaleX(${P(t,a,.4,back)})`;b.children[0].style.opacity=P(t,a-.1,.08,lin);b.children[2].style.opacity=.75*P(t,a+.2,.1,lin)});
 ft6.forEach((f,i)=>T(f,{o:P(t,[16.9,17.4][i],.15,lin)}));
 // s7
 vis(6,18.5,22);const y7=P(t,18.5,.48,io),x78=P(t,21.5,.5,io);T(F[6],{y:1920*(1-y7),x:1080*x78});T(F[5],{y:-500*y7});
 tape.style.transformOrigin='50% 0';T(tape,{sy:P(t,18.85,.35,io)});
 T(p7,{s:L(1.7,1,P(t,19.2,.22,x=>x*x)),r:L(-9,0,P(t,19.2,.22)),o:P(t,19.2,.07,lin),y:6*Math.sin(Math.PI*cl((t-19.42)/.14))});
 T(cap7,{o:P(t,19.5,.15,lin)});
 const lp=P(t,19.75,1.15,x=>x<.5?2*x*x:1-(-2*x+2)**2/2),lx=lp*800;laser.style.transform=`translateX(${lx-4}px)`;laser.style.opacity=t>19.65&&t<20.98?1:0;
 let done=0,all=0;r7.forEach(r=>{const w=+r.getAttribute('width'),x=+r.getAttribute('x'),v=w*w;all+=v;const on=lx>=x+w/2;if(on)done+=v;r.style.opacity=on?1:.16});count(n7,all?done/all:1);
 g3.forEach((g,i)=>T(g,{y:L(36,0,P(t,20.85+i*.09,.35,back)),o:P(t,20.85+i*.09,.08,lin)}));
 // s8
 vis(7,21.5,24.45);T(F[7],{x:-1080*(1-x78)});
 l8.forEach((c,i)=>T(c,{r:L(i%2?38:-38,0,P(t,21.8+i*.025,.6,spr)),s:L(.5,1,P(t,21.8+i*.025,.35,back))}));
 stk.forEach((s,i)=>{const a=SKO[i],f=P(t,a,.17,x=>x*x);T(s,{s:L(2,1,f)*(1-.05*Math.sin(Math.PI*cl((t-a-.17)/.14)))*(i===2?1+.12*P(t,23.75,.15,io):1),r:L(i%2?22:-22,0,f),o:P(t,a,.05,lin)})});
 T(ft8,{o:P(t,23.1,.15,lin)});
 // s9
 vis(8,23.88,99);F[8].style.clipPath=`circle(${L(0,2000,P(t,23.88,.45,io))}px at ${CO[0]}px ${CO[1]}px)`;
 x9[0].style.fontWeight=L(100,900,P(t,24.1,.55));T(sub9,{o:P(t,24.4,.15,lin)});
 p9.forEach((s,i)=>T(s,{y:L(1700,0,P(t,24.3+i*.16,.7,x=>1-Math.pow(1-x,4)*Math.cos(x*2.2))),r:L(i%2?16:-16,0,P(t,24.3+i*.16,.75))}));
 ship.forEach((w,i)=>{const a=SHO[i];T(w,{s:L(i?1.5:1.8,1,P(t,a,.16,x=>x*x)),o:P(t,a,.05,lin)});w.style.transformOrigin='0 60%'});
 T(ft9,{o:P(t,26.8,.25,lin)});
}
let C42=[900,1500],CO=[235,970];
function init(){ // measure at rest, then build torn halves
 const c=e=>{const r=e.getBoundingClientRect();return[(r.left+r.right)/2,(r.top+r.bottom)/2]};C42=c(st[nst-1]);CO=c(stk[2]);
 scene4(12.95);const z=[];for(let i=0;i<=54;i++)z.push([i*20,780+(i%2?9:-9)]);
 halves=[0,1].map(i=>{const h=F[3].cloneNode(true);h.style.zIndex=4;h.style.transform='';const pts=i?[...z,[1080,1920],[0,1920]]:[[0,0],[1080,0],...z.slice().reverse()];
  h.style.clipPath='polygon('+pts.map(p=>p.join('px ')+'px').join(',')+')';h.style.transformOrigin='540px 780px';document.body.append(h);return h});
 render(0)}
init();
window.render=render;window.kit={P,T,L,cl,io,spr,back,lin,split,count,tn,IG,F,coin,halves}; // for film.js
return true});
