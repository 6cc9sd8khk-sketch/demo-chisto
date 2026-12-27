(()=>{
'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0');
const pl=(n,a,b,c)=>n%10===1&&n%100!==11?a:(n%10>=2&&n%10<=4&&(n%100<10||n%100>=20)?b:c);

/* первый экран: по тусклому полу один раз проходит уборка */
const hero=$('.hero'),fin=()=>hero.classList.add('done');
if(RM)fin();else{
  const ready=i=>i.complete&&i.naturalWidth?i.decode().catch(()=>{}):new Promise(r=>{i.onload=i.onerror=r});
  Promise.race([Promise.all([ready($('#scA')),ready($('#scB'))]).then(()=>true),new Promise(r=>setTimeout(r,5000,false))]).then(ok=>{
    if(!ok||scrollY>innerHeight*.6)return fin();
    hero.classList.add('go');$('#dull').addEventListener('animationend',e=>{if(e.target.id==='dull')fin()});setTimeout(fin,3600);
  });
}
const hd=$('#hd');new IntersectionObserver(e=>hd.classList.toggle('on',!e[0].isIntersecting),{rootMargin:'-64px 0px 0px'}).observe(hero);

/* калькулятор */
let K=1,R=1,B=1,S=0;
const TN={1:'Поддерживающая',1.7:'Генеральная',2.2:'После ремонта'};
function calc(){
  S=Math.round((2500+R*1200+B*800)*K/100)*100;let h=(1.5+R*.6+B*.4)*K;const ex=[];
  $$('#ex input:checked').forEach(i=>{S+=+i.value;h+=.4;ex.push(i.dataset.s)});
  const hh=Math.round(h*2)/2,ht=`${String(hh).replace('.',',')} ${hh%1?'часа':pl(hh,'час','часа','часов')}`;
  $('#price').textContent=`${fmt(S)} ₽`.replace(' ₽','\u00a0₽');
  $('#hrs').textContent='Около '+ht;
  $('#rv').value=R;$('#bv').value=B;$('#rw').textContent=pl(R,'комната','комнаты','комнат');$('#bw').textContent=pl(B,'санузел','санузла','санузлов');
  $$('.step button').forEach(b=>{const r=b.dataset.s==='r',v=r?R:B;b.disabled=b.dataset.d==='-1'?v<=1:v>=(r?6:4)});
  $('#leadSum').textContent=`${TN[K]}, ${R}\u00a0${pl(R,'комната','комнаты','комнат')}, ${B}\u00a0${pl(B,'санузел','санузла','санузлов')}${ex.length?', '+ex.join(', '):''}: ${fmt(S)} ₽.`;
}
const ty=$$('#type button'),pick=b=>{K=+b.dataset.k;ty.forEach(x=>{x.setAttribute('aria-checked',String(x===b));x.tabIndex=x===b?0:-1});calc()};
const arrows=(list,on)=>list.forEach((b,i)=>b.addEventListener('keydown',e=>{const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(!d)return;e.preventDefault();const n=(i+d+list.length)%list.length;on(n);list[n].focus()}));
ty.forEach(b=>b.addEventListener('click',()=>pick(b)));arrows(ty,n=>pick(ty[n]));
$$('.step button').forEach(b=>b.addEventListener('click',()=>{const d=+b.dataset.d;if(b.dataset.s==='r')R=Math.min(6,Math.max(1,R+d));else B=Math.min(4,Math.max(1,B+d));calc()}));
$('#ex').addEventListener('change',calc);
calc();

/* что моем */
const CH=[['Кухня','kitchen','Белая кухня: чистая раковина и смеситель у большого окна',['Плита, вытяжка, духовка снаружи','Фасады и столешница','Раковина и смеситель','Микроволновка внутри','Мусор и новый пакет','Пол и плинтусы']],
 ['Санузел','bath','Ванная с зелёной плиткой, круглым зеркалом и свежими полотенцами',['Плитка и швы','Ванна, душ и стекло','Унитаз с дезинфекцией','Зеркала и смесители','Шкафчики снаружи','Пол']],
 ['Комнаты','room','Спальня со свежим белым бельём и медной лампой',['Пыль со всех поверхностей','Ковры и мягкая мебель','Подоконники и батареи','Свежее постельное бельё','Зеркала и стекло','Пол и плинтусы']],
 ['Прихожая','hang','Деревянные вешалки в чистом шкафу',['Входная дверь и ручки','Обувница и полки','Зеркало','Коврик','Выключатели','Пол']]];
$('#lsPh').innerHTML=CH.map(([,f,a],i)=>`<img ${i?'data-':''}src="img/${f}.webp" alt="${a}" loading="lazy" decoding="async">`).join('');
$('#rooms').innerHTML=CH.map(([n],i)=>`<button type="button" role="tab" id="t${i}" aria-controls="chk">${n}</button>`).join('');
const ph=$$('#lsPh img'),tabs=$$('#rooms button');
const load=()=>ph.forEach(i=>{if(i.dataset.src){i.src=i.dataset.src;delete i.dataset.src}});
function room(i){
  tabs.forEach((b,k)=>{b.setAttribute('aria-selected',String(k===i));b.tabIndex=k===i?0:-1});
  ph.forEach((p,k)=>{p.classList.toggle('on',k===i);p.setAttribute('aria-hidden',String(k!==i))});
  $('#chk').innerHTML=CH[i][3].map(t=>`<li>${t}</li>`).join('');$('#chk').setAttribute('aria-labelledby','t'+i);
}
tabs.forEach((b,i)=>b.addEventListener('click',()=>{load();room(i)}));arrows(tabs,n=>{load();room(n)});
room(0);
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();load()}},{rootMargin:'600px'}).observe($('#lsPh'));

/* заявка */
$('#form').addEventListener('submit',e=>{
  e.preventDefault();const n=$('#fn').value.trim(),p=$('#fp'),good=p.value.replace(/\D/g,'').length>=10;
  p.setAttribute('aria-invalid',String(!good));$('#ferr').textContent=good?'':'Нужен номер целиком, например +7 900 123-45-67';if(!good){p.focus();return}
  $('#form').hidden=true;const ok=$('#ok');ok.hidden=false;
  ok.innerHTML=`<p class="big">${n?esc(n)+', записали.':'Записали.'}</p><p>Перезвоним и договоримся о времени. Цена остаётся ${fmt(S)} ₽.</p>`;ok.focus();
});
$('#fp').addEventListener('input',()=>{$('#fp').removeAttribute('aria-invalid');$('#ferr').textContent=''});
})();
