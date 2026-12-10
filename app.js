/* Чисто — «Протрите экран» */
(()=>{
const {$,$$,reduce,fine}=Kit;
Kit.hold=!reduce;
const fmt=n=>Math.round(n).toLocaleString('ru-RU');

/* ---------- шапка ---------- */
const hd=$('#hd');let y0=0;
addEventListener('scroll',()=>{const y=scrollY;hd.classList.toggle('off',y>y0&&y>500);y0=y},{passive:true});

/* ---------- калькулятор + чек ---------- */
let K=1,R=1,B=1,shown=0;
const TN={1:'обычная',1.7:'генеральная',2.2:'после ремонта'};
const seg=$('#type'),segp=$('#segp'),rcl=$('#rcl'),sumEl=$('#sum'),lines=new Map();
const pill=(b,a)=>gsap.to(segp,{x:b.offsetLeft-5,width:b.offsetWidth,duration:a?.6:0,ease:'expo.out'});
const plural=(n,a,b,c)=>n%10===1&&n%100!==11?a:(n%10>=2&&n%10<=4&&(n%100<10||n%100>=20)?b:c);
function calc(anim=true){
  const base=Math.round((2500+R*1200+B*800)*K/100)*100;let s=base,h=(1.5+R*.6+B*.4)*K;
  const want=[['base',`Уборка ${TN[K]} · ${R} комн. · ${B} с/у`,base]];
  $$('#ex input:checked').forEach(i=>{s+=+i.value;h+=.4;want.push([i.dataset.n,i.dataset.n,+i.value])});
  /* строки чека: новые «печатаются», убранные — исчезают */
  const keys=new Set(want.map(w=>w[0]));
  lines.forEach((li,k)=>{if(!keys.has(k)){lines.delete(k);reduce?li.remove():gsap.to(li,{height:0,opacity:0,marginTop:-10,duration:.35,ease:'power2.in',onComplete:()=>li.remove()})}});
  want.forEach(([k,n,v])=>{let li=lines.get(k);
    if(!li){li=document.createElement('li');rcl.append(li);lines.set(k,li);li.innerHTML=`<span></span><span></span>`;
      if(anim&&!reduce)gsap.from(li,{height:0,opacity:0,y:-10,duration:.5,ease:'expo.out'})}
    li.children[0].textContent=n;li.children[1].textContent=fmt(v)});
  $('#hrs').textContent=(Math.round(h*2)/2).toString().replace('.',',');
  const o={v:shown};gsap.to(o,{v:s,duration:anim&&!reduce?.8:0,ease:'power3.out',onUpdate:()=>sumEl.textContent=fmt(o.v)});shown=s;
  if(anim&&!reduce)gsap.fromTo('#rc',{rotate:-1.2},{rotate:0,duration:.8,ease:'elastic.out(1,.4)'});
  $('#lsum').textContent=`Ваш расчёт: ${TN[K]} уборка, ${R} ${plural(R,'комната','комнаты','комнат')} — ${fmt(s)} RSD`;
}
const setK=b=>{seg.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));K=+b.dataset.k;pill(b,true);calc()};
seg.addEventListener('click',e=>{const b=e.target.closest('button');if(b)setK(b)});
$('#calc').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;
  const was=[R,B];if(b.dataset.c==='r')R=Math.min(6,Math.max(1,R+ +b.dataset.d));else B=Math.min(4,Math.max(1,B+ +b.dataset.d));
  if(was[0]===R&&was[1]===B)return;const el=$('#'+b.dataset.c);el.textContent=b.dataset.c==='r'?R:B;
  if(!reduce)gsap.fromTo(el,{yPercent:+b.dataset.d>0?60:-60,opacity:0},{yPercent:0,opacity:1,duration:.4,ease:'back.out(2)'});calc()});
$('#ex').addEventListener('change',()=>calc());
$$('.cov').forEach(a=>a.addEventListener('click',()=>setK(seg.querySelector(`[data-k="${a.dataset.k}"]`))));
calc(false);
Kit.ready(()=>pill(seg.querySelector('.on'),false));addEventListener('resize',()=>pill(seg.querySelector('.on'),false));

/* ---------- форма ---------- */
$('#f').addEventListener('submit',e=>{e.preventDefault();let ok=true;
  e.target.querySelectorAll('[required]').forEach(i=>{const b=!i.value.trim();i.classList.toggle('err',b);if(b)ok=false});
  if(!ok)return;e.target.hidden=true;const o=$('#ok');o.hidden=false;ScrollTrigger.refresh();
  if(!reduce){gsap.from(o,{scale:.8,opacity:0,duration:.8,ease:'back.out(2)'});burst(o.parentElement,o.offsetLeft+o.offsetWidth/2,o.offsetTop+o.offsetHeight/2)}});

/* ---------- до / после ---------- */
const baw=$('#baw'),baa=$('#baa'),hand=$('#hand');const BA={p:50};
const setBA=()=>{baa.style.clipPath=`inset(0 0 0 ${BA.p}%)`;hand.style.left=BA.p+'%'};
let drag=false;const mv=x=>{const r=baw.getBoundingClientRect();BA.p=Math.min(100,Math.max(0,(x-r.left)/r.width*100));gsap.killTweensOf(BA);setBA()};
baw.addEventListener('pointerdown',e=>{drag=true;baw.setPointerCapture(e.pointerId);mv(e.clientX)});
baw.addEventListener('pointermove',e=>drag&&mv(e.clientX));
['pointerup','pointercancel'].forEach(t=>baw.addEventListener(t,()=>drag=false));
setBA();

/* ---------- чек-лист ---------- */
const CH=[['Кухня',['Моем плиту, духовку снаружи и вытяжку','Протираем фасады и столешницы','Чистим раковину и смеситель до блеска','Моем микроволновку внутри','Выносим мусор и меняем пакет','Моем пол и плинтусы']],
 ['Санузел',['Отмываем плитку и швы','Чистим ванну, душевую и стекло','Дезинфицируем унитаз','Полируем зеркала и смесители','Протираем шкафчики','Моем пол']],
 ['Комнаты',['Протираем пыль на всех поверхностях','Пылесосим ковры и мебель','Протираем подоконники и батареи','Меняем постельное бельё','Чистим зеркала и стекло','Моем пол и плинтусы']],
 ['Прихожая',['Моем входную дверь и ручки','Протираем обувницу и полки','Чистим зеркало','Пылесосим коврик','Протираем выключатели','Моем пол']]];
const chk=$('#chk'),apps=$('#apps'),roomBtns=$$('#rooms button'),bars=$$('#rooms i b');let curRoom=-1,curN=-1;
const ICK='<svg viewBox="0 0 16 16"><path d="M3 8.5l3.2 3L13 4.5"/></svg>';
function room(i,n){
  if(i!==curRoom){curRoom=i;curN=-1;chk.innerHTML=CH[i][1].map(t=>`<li><span class="ck">${ICK}</span><span class="tx">${t}</span></li>`).join('');
    roomBtns.forEach((b,k)=>b.classList.toggle('on',k===i));
    if(!reduce)gsap.from(chk.children,{x:30,opacity:0,duration:.5,stagger:.04,ease:'expo.out'})}
  if(n!==curN){curN=n;[...chk.children].forEach((li,k)=>li.classList.toggle('done',k<n));apps.textContent=`${CH[i][0]} · ${n} из 6`}
}
room(0,0);

/* ---------- пузыри (лопаются) ---------- */
const bubs=$('#bubs');
function burst(host,x,y){const cols=['#1E6BFF','#8FB3FF','#22C55E','#fff'];
  for(let i=0;i<14;i++){const d=document.createElement('i');const s=gsap.utils.random(6,14);
    Object.assign(d.style,{position:'absolute',left:x+'px',top:y+'px',width:s+'px',height:s+'px',borderRadius:'50%',background:cols[i%4],pointerEvents:'none',zIndex:5});host.append(d);
    gsap.to(d,{x:gsap.utils.random(-140,140),y:gsap.utils.random(-140,100),opacity:0,scale:.3,duration:gsap.utils.random(.7,1.2),ease:'power3.out',onComplete:()=>d.remove()})}}

if(reduce){$('#pl').remove();$('#dirt').remove();$('#wh').textContent='Так выглядит квартира после нас';$('#wp').textContent='100';
  roomBtns.forEach((b,i)=>b.addEventListener('click',()=>room(i,6)));room(0,6);return}

/* ---------- ГРЯЗЬ: canvas, которую стираешь курсором ---------- */
const wipe=$('#wipe'),cv=$('#dirt'),ctx=cv.getContext('2d'),img=wipe.querySelector('img'),wp=$('#wp'),wh=$('#wh');
const G=28;let grid=new Uint8Array(G*G),cleared=0,done=false,W=0,H=0,dpr=1,brush=60,last=null,touched=false;
function paintDirt(){
  const r=wipe.getBoundingClientRect();dpr=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;
  cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);brush=Math.max(46,W*.1);
  grid=new Uint8Array(G*G);cleared=0;
  /* та же фотография, но мутная и пыльная */
  const iw=img.naturalWidth,ih=img.naturalHeight,s=Math.max(W/iw,H/ih),dw=iw*s,dh=ih*s;
  ctx.globalCompositeOperation='source-over';
  try{ctx.filter='blur(2.5px) saturate(.5)'}catch(e){}
  ctx.drawImage(img,(W-dw)/2,(H-dh)/2,dw,dh);ctx.filter='none';
  ctx.globalCompositeOperation='multiply';ctx.fillStyle='rgba(150,128,92,.62)';ctx.fillRect(0,0,W,H);
  ctx.globalCompositeOperation='source-over';ctx.fillStyle='rgba(205,195,170,.22)';ctx.fillRect(0,0,W,H);
  const rnd=gsap.utils.random;
  for(let i=0;i<34;i++){const x=rnd(0,W),y=rnd(0,H),rr=rnd(30,140);const g=ctx.createRadialGradient(x,y,0,x,y,rr);
    g.addColorStop(0,`rgba(${rnd(70,110)|0},${rnd(55,85)|0},${rnd(30,50)|0},${rnd(.18,.4)})`);g.addColorStop(1,'rgba(80,60,30,0)');ctx.fillStyle=g;ctx.fillRect(x-rr,y-rr,rr*2,rr*2)}
  for(let i=0;i<900;i++){ctx.fillStyle=`rgba(${rnd(40,90)|0},${rnd(35,70)|0},${rnd(20,40)|0},${rnd(.25,.7)})`;ctx.beginPath();ctx.arc(rnd(0,W),rnd(0,H),rnd(.4,2.2),0,7);ctx.fill()}
  ctx.strokeStyle='rgba(255,255,255,.12)';ctx.lineCap='round';
  for(let i=0;i<6;i++){ctx.lineWidth=rnd(8,22);ctx.beginPath();const x=rnd(0,W),y=rnd(0,H);ctx.moveTo(x,y);ctx.quadraticCurveTo(x+rnd(-120,120),y+rnd(-80,80),x+rnd(-220,220),y+rnd(-60,60));ctx.stroke()}
  ctx.globalCompositeOperation='destination-out';
}
function stamp(x,y){
  const g=ctx.createRadialGradient(x,y,0,x,y,brush);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.55,'rgba(0,0,0,.9)');g.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=g;ctx.fillRect(x-brush,y-brush,brush*2,brush*2);
  const rc=brush*.62,cw=W/G,ch=H/G;
  for(let gx=Math.max(0,((x-rc)/cw)|0);gx<=Math.min(G-1,((x+rc)/cw)|0);gx++)for(let gy=Math.max(0,((y-rc)/ch)|0);gy<=Math.min(G-1,((y+rc)/ch)|0);gy++){
    const cx=(gx+.5)*cw,cy=(gy+.5)*ch;if((cx-x)**2+(cy-y)**2<rc*rc&&!grid[gy*G+gx]){grid[gy*G+gx]=1;cleared++}}
}
function stroke(x,y){if(done)return;
  if(last){const dx=x-last.x,dy=y-last.y,d=Math.hypot(dx,dy),st=brush*.22;for(let t=st;t<d;t+=st)stamp(last.x+dx*t/d,last.y+dy*t/d)}
  stamp(x,y);last={x,y};const p=Math.round(cleared/(G*G)*100);wp.textContent=Math.min(99,p);
  if(p>=58)finish()}
function finish(){if(done)return;done=true;wh.textContent='Вот так — у вас дома ✨';
  const o={v:+wp.textContent};gsap.to(o,{v:100,duration:1,ease:'power2.out',onUpdate:()=>wp.textContent=Math.round(o.v)});
  gsap.to(cv,{opacity:0,duration:1.1,ease:'power2.inOut'});
  const sp=$('#spark');for(let i=0;i<9;i++){const s=document.createElement('i');s.style.left=gsap.utils.random(10,90)+'%';s.style.top=gsap.utils.random(10,80)+'%';sp.append(s);
    gsap.fromTo(s,{scale:0,rotate:0},{scale:gsap.utils.random(.6,1.4),rotate:90,duration:.5,delay:.3+i*.08,ease:'back.out(3)',yoyo:true,repeat:1,repeatDelay:.3,onComplete:()=>s.remove()})}}
const local=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
wipe.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||e.buttons){touched=true;const [x,y]=local(e);stroke(x,y)}});
wipe.addEventListener('pointerdown',e=>{touched=true;last=null;const [x,y]=local(e);stroke(x,y)});
wipe.addEventListener('pointerleave',()=>last=null);
/* демонстрация: губка сама проводит полосу; на телефоне — дочищает всё */
function demo(full){if(done)return;const pts=full?[[.1,.15],[.9,.2],[.15,.38],[.92,.45],[.1,.62],[.9,.7],[.12,.88],[.9,.92]]:[[.15,.3],[.55,.42],[.85,.3]];
  const o={i:0};last=null;const path=pts.map(([a,b])=>({x:a*W,y:b*H}));
  gsap.to(o,{i:path.length-1,duration:full?3.2:1.2,ease:'sine.inOut',onUpdate:()=>{if(touched&&!full)return;const k=Math.min(path.length-2,Math.floor(o.i)),t=o.i-k;
    stroke(path[k].x+(path[k+1].x-path[k].x)*t,path[k].y+(path[k+1].y-path[k].y)*t)},onComplete:()=>{last=null;if(full)finish()}})}
let rw;addEventListener('resize',()=>{clearTimeout(rw);rw=setTimeout(()=>{if(!done&&Math.abs(wipe.offsetWidth-W)>40){paintDirt();wp.textContent='0'}},250)});

/* ---------- прелоадер: ракель стирает туман ---------- */
const hs=new SplitText('#hh',{type:'lines,words',mask:'lines'});
gsap.set(hs.words,{yPercent:115});
gsap.set(['.hd','.hero-t .hu'],{opacity:0,y:24});
gsap.set(wipe,{clipPath:'inset(12% 12% 12% 12% round 44px)',scale:1.06});
Kit.stop();
const n={v:0},pln=$('#pln');
(img.decode?img.decode():Promise.resolve()).catch(()=>{}).then(()=>{paintDirt();
  gsap.timeline()
   .fromTo('#plsq',{left:'-2%'},{left:'102%',duration:1.5,ease:'power2.inOut'})
   .fromTo('#plf',{clipPath:'inset(0 0 0 0%)'},{clipPath:'inset(0 0 0 100%)',duration:1.5,ease:'power2.inOut'},0)
   .to(n,{v:100,duration:1.5,ease:'power2.inOut',onUpdate:()=>pln.textContent=Math.round(n.v)},0)
   .add(()=>{$('#pl').remove();Kit.start();Kit.release();intro()},'-=.25')});
function intro(){
  gsap.timeline()
   .to(hs.words,{yPercent:0,duration:1.2,stagger:.05,ease:'expo.out'})
   .to(['.hd','.hero-t .hu'],{opacity:1,y:0,duration:1,stagger:.08,ease:'expo.out'},.1)
   .to(wipe,{clipPath:'inset(0% 0% 0% 0% round 44px)',scale:1,duration:1.4,ease:'expo.inOut'},0)
   .add(()=>fine?demo(false):ScrollTrigger.create({trigger:wipe,start:'top 75%',once:true,onEnter:()=>demo(true)}),.9);
}
/* пузыри */
const mkBub=()=>{const b=document.createElement('span');b.className='bub';const s=gsap.utils.random(18,80);
  Object.assign(b.style,{width:s+'px',height:s+'px',left:gsap.utils.random(0,100)+'%',top:'100%'});bubs.append(b);
  const tw=gsap.to(b,{y:-(innerHeight+200),x:`+=${gsap.utils.random(-80,80)}`,duration:gsap.utils.random(9,16),ease:'none',delay:gsap.utils.random(0,6),onComplete:()=>{b.remove();mkBub()}});
  b.addEventListener('pointerenter',()=>{tw.kill();gsap.to(b,{scale:1.5,opacity:0,duration:.25,ease:'power2.out',onComplete:()=>{b.remove();mkBub()}});
    const r=b.getBoundingClientRect(),h=bubs.getBoundingClientRect();burst(bubs,r.left-h.left+r.width/2,r.top-h.top+r.height/2)})};
for(let i=0;i<(fine?12:6);i++)mkBub();

Kit.ready(()=>{
/* уход героя */
gsap.to('.hero-t',{y:-80,opacity:.3,ease:'none',scrollTrigger:{trigger:'#hero',start:'top top',end:'bottom top',scrub:true}});

/* услуги: карточки наезжают */
$$('.sv').forEach(s=>gsap.from(s,{y:120,rotate:2.5,opacity:0,duration:1.3,ease:'expo.out',scrollTrigger:{trigger:s,start:'top 88%'}}));

/* чек: выезжает из принтера */
gsap.from('#rc',{yPercent:-30,clipPath:'inset(0 0 100% 0)',duration:1.6,ease:'expo.out',scrollTrigger:{trigger:'.rc-w',start:'top 80%'}});
gsap.from('.cl-c',{y:80,opacity:0,duration:1.2,ease:'expo.out',scrollTrigger:{trigger:'.cl-c',start:'top 85%'}});

/* чек-лист: пункты отмечаются при прокрутке */
const st=ScrollTrigger.create({trigger:'.inc-pin',start:'top top',end:()=>'+='+innerHeight*3,pin:true,scrub:true,invalidateOnRefresh:true,
  onUpdate:s=>{const p=s.progress*4,i=Math.min(3,Math.floor(p)),k=Math.max(0,Math.min(6,Math.floor((p-i)*7.2)));room(i,i===3&&s.progress>.985?6:k);
    bars.forEach((b,j)=>gsap.set(b,{scaleX:Math.max(0,Math.min(1,p-j))}))}});
roomBtns.forEach((b,i)=>b.addEventListener('click',()=>Kit.scrollTo(st.start+(st.end-st.start)*(i/4+.02))));

/* до/после: ракель проезжает сам */
gsap.fromTo(BA,{p:92},{p:50,duration:1.8,ease:'expo.inOut',onUpdate:setBA,scrollTrigger:{trigger:baw,start:'top 70%'}});
gsap.from(baw,{clipPath:'inset(8% 6% 8% 6% round 44px)',ease:'none',scrollTrigger:{trigger:baw,start:'top bottom',end:'top 30%',scrub:true}});

/* шаги: линия прорисовывается */
const line=$('.st-line');
gsap.fromTo(line,{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)',ease:'none',scrollTrigger:{trigger:'#steps',start:'top 75%',end:'bottom 55%',scrub:true}});
gsap.from('.st',{y:50,opacity:0,duration:1,stagger:.15,ease:'expo.out',scrollTrigger:{trigger:'#steps',start:'top 75%'}});
gsap.from('.st b',{scale:0,duration:.8,stagger:.15,ease:'back.out(2.5)',scrollTrigger:{trigger:'#steps',start:'top 75%'}});

/* заявка */
gsap.from('.ld',{clipPath:'inset(10% 8% 10% 8% round 44px)',ease:'none',scrollTrigger:{trigger:'.ld',start:'top bottom',end:'top 40%',scrub:true}});

/* подвал */
const fb=new SplitText('.ft-big',{type:'chars'});
gsap.from(fb.chars,{yPercent:100,opacity:0,duration:1.2,stagger:.06,ease:'expo.out',scrollTrigger:{trigger:'.ft',start:'top 90%'}});
});
})();
