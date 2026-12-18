{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>n.toLocaleString('ru-RU').replace(/ /g,' ');
const pl=(n,a,b,c)=>n%10===1&&n%100!==11?a:(n%10>=2&&n%10<=4&&(n%100<10||n%100>=20)?b:c);

/* ===== стол: найденные вещи раскладываются сами ===== */
const SV={
 remote:`<svg viewBox="0 0 60 200"><rect x="2" y="2" width="56" height="196" rx="16" fill="#2a2d33"/><rect x="8" y="8" width="44" height="184" rx="12" fill="#32363d"/><circle cx="30" cy="26" r="7" fill="#d9483b"/><circle cx="30" cy="70" r="15" fill="#454a52"/><circle cx="30" cy="70" r="6" fill="#5c626b"/>${[110,132,154,176].map(y=>[18,30,42].map(x=>`<circle cx="${x}" cy="${y}" r="4.5" fill="#575d66"/>`).join('')).join('')}</svg>`,
 sock:`<svg viewBox="0 0 120 170"><defs><clipPath id="sockc"><path d="M28 4h52v92c0 14 8 22 22 30l8 5c12 8 10 26-4 30-8 2-16 0-24-4L36 136C18 127 22 110 26 96Z"/></clipPath></defs><g clip-path="url(#sockc)"><rect width="120" height="170" fill="#e8b84a"/>${[20,48,76,104,132].map(y=>`<rect y="${y}" width="120" height="12" fill="#26408f"/>`).join('')}<rect width="120" height="18" fill="#26408f"/></g></svg>`,
 ring:`<svg viewBox="0 0 60 76"><path d="M30 4c-6 0-8 6-5 10" stroke="#b98d2c" stroke-width="3" fill="none"/><circle cx="30" cy="44" r="24" stroke="#d1a43c" stroke-width="5.5" fill="none"/><circle cx="30" cy="44" r="24" stroke="#f3d27e" stroke-width="1.5" fill="none" stroke-dasharray="20 120" transform="rotate(-60 30 44)"/></svg>`,
 key:`<svg viewBox="0 0 170 64"><circle cx="32" cy="32" r="28" fill="#c8a44d"/><circle cx="22" cy="32" r="8" fill="#f7f6f2"/><rect x="56" y="25" width="108" height="14" rx="3" fill="#c8a44d"/><path d="M120 39h10v12h8V39h8v8h8V39h10" fill="#c8a44d"/><rect x="56" y="29" width="104" height="3" fill="#e2c477"/></svg>`,
 button:`<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="28" fill="#7a5238"/><circle cx="30" cy="30" r="20" fill="none" stroke="#5e3e29" stroke-width="2.5"/>${[[24,24],[36,24],[24,36],[36,36]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.6" fill="#3a2619"/>`).join('')}</svg>`,
 batt:`<svg viewBox="0 0 172 52"><rect x="2" y="4" width="152" height="44" rx="8" fill="#3d7a5a"/><rect x="2" y="4" width="152" height="12" rx="6" fill="#4f906d"/><rect x="152" y="16" width="16" height="20" rx="4" fill="#c4c8cc"/><text x="70" y="35" font-family="Nunito" font-weight="900" font-size="20" text-anchor="middle" fill="#e9f3ec">AA 1,5 V</text></svg>`,
 lego:`<svg viewBox="0 0 124 70"><rect x="2" y="10" width="120" height="58" rx="5" fill="#d6382c"/>${[0,1].map(r=>[0,1,2,3].map(c=>`<circle cx="${20+c*28}" cy="${26+r*26}" r="10" fill="#e45244" stroke="#b42c22" stroke-width="2"/>`).join('')).join('')}</svg>`,
 money:`<svg viewBox="0 0 250 116"><rect x="4" y="6" width="170" height="84" rx="4" fill="#b9a275"/><rect x="12" y="14" width="154" height="68" rx="2" fill="none" stroke="#8f7a4d" stroke-width="2"/><text x="150" y="42" font-family="Nunito" font-weight="900" font-size="26" text-anchor="end" fill="#6d5a33">100</text><circle cx="52" cy="48" r="20" fill="#cdb98a" stroke="#8f7a4d" stroke-width="2"/>${[[194,40],[226,52],[198,84],[230,96]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="17" fill="#d4b04c" stroke="#a8862b" stroke-width="2"/><text x="${x}" y="${y+6}" font-family="Nunito" font-weight="900" font-size="15" text-anchor="middle" fill="#7a5f1c">10</text>`).join('')}</svg>`};
const IT=[['remote','под диваном',.575,.08,.085],['sock','за стиралкой',.70,.07,.15],['ring','у плинтуса',.885,.12,.07],
 ['key','на шкафу',.56,.58,.19],['lego','под кроватью',.80,.56,.15],['money','в куртке на стуле',.07,.70,.33],
 ['button','под шкафом',.60,.81,.06],['batt','за тумбочкой',.77,.82,.17]];
const IT_M={remote:[.69,.05,.085],sock:[.82,.05,.12],ring:[.75,.42,.08],key:[.05,.60,.26],lego:[.40,.59,.17],button:[.67,.60,.075],batt:[.62,.80,.2],money:[.05,.76,.38]};
const tb=$('#table');
const els=IT.map(([k,tg])=>{const d=document.createElement('div');d.className='it';d.dataset.k=k;d.innerHTML=SV[k]+`<span class="tg">${tg}</span>`;d.setAttribute('aria-hidden','true');tb.append(d);return d});
let W=0,H=0;
const tgt=(i)=>{const [k,,x,y,w]=IT[i];const m=innerWidth<=700&&IT_M[k];return m?{x:m[0],y:m[1],w:m[2]}:{x,y,w}};
const mess=()=>els.forEach((el,i)=>{const t=tgt(i);el.style.setProperty('--w',(t.w*W)+'px');el.style.setProperty('--x',(Math.random()*.75*W)+'px');el.style.setProperty('--y',(Math.random()*.7*H)+'px');el.style.setProperty('--r',(Math.random()*120-60).toFixed(0)+'deg')});
const tidy=(only)=>els.forEach((el,i)=>{if(only&&el!==only)return;const t=tgt(i);el.style.setProperty('--w',(t.w*W)+'px');el.style.setProperty('--x',(t.x*W)+'px');el.style.setProperty('--y',(t.y*H)+'px');el.style.setProperty('--r','0deg')});
function size(){const r=tb.getBoundingClientRect();W=r.width;H=r.height}
size();
let shown=false;
const NOTE=['Всё готово!','Помыли духовку и окна,','разобрали сушилку.','Всё, что нашли, —','на столе.','Хорошего вечера!'];
$('#note').innerHTML=NOTE.map(t=>`<p>${t}</p>`).join('')+'<p class="sig">Марина</p>';
function show(){if(shown)return;shown=true;
  if(RM){tidy();$$('#note p').forEach(p=>p.classList.add('on'));return}
  tidy();$$('#note p').forEach((p,i)=>setTimeout(()=>p.classList.add('on'),1000+i*850))}
if(RM)show();else{tb.classList.add('mess');mess();
  new IntersectionObserver((en,o)=>{if(en[0].isIntersecting){o.disconnect();setTimeout(()=>{tb.classList.remove('mess');show()},250)}},{threshold:.45}).observe(tb)}
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{const w=W;size();if(shown&&Math.abs(w-W)>2)tidy()},120)});
// разбросать можно — клинер всё вернёт
let drag=null;
els.forEach(el=>{
  el.addEventListener('pointerdown',e=>{const r=tb.getBoundingClientRect();const cx=parseFloat(el.style.getPropertyValue('--x')),cy=parseFloat(el.style.getPropertyValue('--y'));
    drag={el,dx:e.clientX-r.left-cx,dy:e.clientY-r.top-cy};el.classList.add('drag');clearTimeout(el._t);try{el.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()});
  el.addEventListener('pointermove',e=>{if(!drag||drag.el!==el)return;const r=tb.getBoundingClientRect();drag.t=(drag.t||0)*.8+Math.max(-30,Math.min(30,(e.movementX||0)*2))*.2;
    el.style.setProperty('--x',(e.clientX-r.left-drag.dx)+'px');el.style.setProperty('--y',(e.clientY-r.top-drag.dy)+'px');el.style.setProperty('--r',drag.t.toFixed(1)+'deg')});
  const up=()=>{if(!drag||drag.el!==el)return;drag=null;el.classList.remove('drag');el._t=setTimeout(()=>{if(shown)tidy(el)},900)};
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
});

/* ===== калькулятор = ваша записка ===== */
let K=1,R=1,B=1;
const TN={1:'поддерживающая',1.7:'генеральная',2.2:'после ремонта'};
function calc(){
  const base=Math.round((2500+R*1200+B*800)*K/100)*100;let s=base,h=(1.5+R*.6+B*.4)*K;const ex=[];
  const es=[];$$('#ex input:checked').forEach(i=>{s+=+i.value;h+=.4;ex.push(i.dataset.n);es.push(i.dataset.s)});
  const hh=Math.round(h*2)/2;
  const rr=R===1?'комнату':`${R} ${pl(R,'комнату','комнаты','комнат')}`,bb=B===1?'санузел':`${B} ${pl(B,'санузел','санузла','санузлов')}`;
  const L=['Всё готово!',`Убрали ${rr}, ${bb}, кухню и прихожую.`];
  if(K===1.7)L.push('Помыли шкафы внутри, люстры и двери.');
  if(K===2.2)L.push('Отмыли строительную пыль, затирку и краску.');
  if(ex.length)L.push('Ещё '+(ex.length>1?ex.slice(0,-1).join(', ')+' и '+ex[ex.length-1]:ex[0])+'.');
  const hw=hh%1?'часа':(hh%10===1&&hh%100!==11?'часа':'часов');
  L.push(`Заняло около ${String(hh).replace('.',',')} ${hw}.`);
  const n=$('#cnote');n.classList.add('fl');
  setTimeout(()=>{n.innerHTML=L.map(t=>`<p>${t}</p>`).join('')+`<p class="tot">${fmt(s)} ₽ — как договаривались.</p><p style="text-align:right">Марина</p>`;n.classList.remove('fl')},RM?0:160);
  $('#sum').textContent=fmt(s)+' ₽';
  $('#leadSum').textContent=`Ваш расчёт: ${TN[K]} уборка, ${R} ${pl(R,'комната','комнаты','комнат')}, ${B} ${pl(B,'санузел','санузла','санузлов')}${es.length?', '+es.join(', '):''}. Итого ${fmt(s)} ₽, и после уборки цена не изменится.`;
}
$$('#type button').forEach(b=>b.addEventListener('click',()=>{K=+b.dataset.k;$$('#type button').forEach(x=>x.setAttribute('aria-checked',String(x===b)));calc()}));
$$('.step button').forEach(b=>b.addEventListener('click',()=>{const d=+b.dataset.d;if(b.dataset.s==='r')R=Math.min(6,Math.max(1,R+d));else B=Math.min(4,Math.max(1,B+d));$('#rv').value=R;$('#bv').value=B;calc()}));
$('#ex').addEventListener('change',calc);
calc();

/* ===== чек-лист с галочками ручкой ===== */
const CH=[['Кухня',['Моем плиту, духовку снаружи и вытяжку','Протираем фасады и столешницы','Чистим раковину и смеситель','Моем микроволновку внутри','Выносим мусор и меняем пакет','Моем пол и плинтусы']],
 ['Санузел',['Отмываем плитку и швы','Чистим ванну, душевую и стекло','Дезинфицируем унитаз','Полируем зеркала и смесители','Протираем шкафчики','Моем пол']],
 ['Комнаты',['Протираем пыль на всех поверхностях','Пылесосим ковры и мебель','Протираем подоконники и батареи','Меняем постельное бельё','Чистим зеркала и стекло','Моем пол и плинтусы']],
 ['Прихожая',['Моем входную дверь и ручки','Протираем обувницу и полки','Чистим зеркало','Пылесосим коврик','Протираем выключатели','Моем пол']]];
const TICK='<svg viewBox="0 0 36 36" aria-hidden="true"><path d="M8 19 L15 26 L29 9"/></svg>';
$('#rooms').innerHTML=CH.map(([n],i)=>`<button type="button" role="tab" aria-selected="${i===0}" data-i="${i}">${n}</button>`).join('');
let cur=0,tk=null,seen=false;
function room(i){cur=i;$$('#rooms button').forEach((b,k)=>{b.setAttribute('aria-selected',String(k===i));b.tabIndex=k===i?0:-1});
  $('#chk').innerHTML=CH[i][1].map(t=>`<li><span class="bx">${TICK}</span><span class="tx">${t}</span></li>`).join('');live(0);if(seen)run()}
function live(n){$('#live').textContent=`Марина, ${CH[cur][0].toLowerCase()}: ${n} из 6`}
function run(){clearInterval(tk);let n=0;const li=$$('#chk li');tk=setInterval(()=>{if(n>=li.length){clearInterval(tk);return}li[n].classList.add('done');n++;live(n)},RM?10:650)}
$('#rooms').addEventListener('click',e=>{const b=e.target.closest('button');if(b)room(+b.dataset.i)});
$('#rooms').addEventListener('keydown',e=>{const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(!d)return;e.preventDefault();const n=(cur+d+CH.length)%CH.length;room(n);$$('#rooms button')[n].focus()});
room(0);
new IntersectionObserver((en,o)=>{if(en[0].isIntersecting){o.disconnect();seen=true;run()}},{threshold:.4}).observe($('.sheet'));

/* ===== сообщение накануне ===== */
const msg=$('#msg');
if(!RM){msg.classList.add('wait');new IntersectionObserver((en,o)=>{if(en[0].isIntersecting){o.disconnect();setTimeout(()=>msg.classList.remove('wait'),1300)}},{threshold:.6}).observe(msg)}

/* ===== заявка ===== */
$('#form').addEventListener('submit',e=>{e.preventDefault();const n=$('#fn').value.trim(),p=$('#fp').value.trim();
  const okp=p.replace(/\D/g,'').length>=10;$('#ferr').hidden=okp;if(!okp){$('#fp').focus();return}
  $('#form').hidden=true;const ok=$('#ok');ok.hidden=false;
  ok.innerHTML=`<p class="big">${n?esc(n)+', записали!':'Записали!'}</p><p>Позвоним в течение 15 минут, чтобы выбрать время. Накануне пришлём имя и фото клинера.</p>`;ok.focus()});
}
