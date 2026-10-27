'use strict';
/* =====================================================================
   GoFix VEB — main.dart dagi MIJOZ ilovasi bilan 1 xil vazifalar
   ===================================================================== */
const API='https://1-production-9aab.up.railway.app';
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const S={token:localStorage.getItem('token'),uid:localStorage.getItem('user_id'),name:localStorage.getItem('user_name'),phone:localStorage.getItem('phone'),role:localStorage.getItem('role'),lat:41.3111,lng:69.2797,cats:[],profs:null,pricing:null,page:'home',unread:0,locOK:false};

/* ---------- SVG ikonkalar ---------- */
const P={headset:'<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13" width="4" height="6" rx="1.5"/><rect x="17" y="13" width="4" height="6" rx="1.5"/><path d="M19 19c0 1.7-1.8 2.5-4 2.5h-1"/>',home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',wrench:'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.1L3 17.7 6.3 21l6.3-6.3a4 4 0 0 0 5.1-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',users:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1"/>',file:'<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',car:'<path d="M5 16v-5l2-5h10l2 5v5M3 16h18v3H3z"/><circle cx="7.5" cy="13" r=".6"/><circle cx="16.5" cy="13" r=".6"/>',heart:'<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',bell:'<path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/>',search:'<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',pin:'<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',chev:'<path d="m9 6 6 6-6 6"/>',back:'<path d="m15 6-6 6 6 6"/>',arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',truck:'<path d="M2 17V6h11v11M13 9h4l4 4v4h-3M2 17h2M8 17h7"/><circle cx="6" cy="17.5" r="2"/><circle cx="17" cy="17.5" r="2"/>',fuel:'<path d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h12M14 10h2a2 2 0 0 1 2 2v4a1.5 1.5 0 0 0 3 0V8l-3-3M6 8h6"/>',disc:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>',zap:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',tire:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v5M12 16v5M3 12h5M16 12h5"/>',send:'<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>',crown:'<path d="m3 7 4 4 5-7 5 7 4-4-2 12H5z"/>',star:'<path fill="currentColor" stroke="none" d="m12 2.5 3 6.3 6.9.9-5 4.8 1.3 6.8-6.2-3.5-6.2 3.5 1.3-6.8-5-4.8 6.9-.9z"/>',chat:'<path d="M21 12a8 8 0 0 1-11.5 7.2L3 21l1.8-5.5A8 8 0 1 1 21 12z"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',phone:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2z"/>',cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>',check:'<path d="m5 12 5 5L20 7"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',lock:'<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a7 7 0 0 1 14 0v1"/>',wash:'<path d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16"/><path d="M3 21h12M16 5c3 1 5 4 5 8M12 9c2 1 3 3 3 5"/>',bolt2:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',premium:'<path d="M12 2l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.5-4.8 2.5.9-5.4L4.2 7.7l5.4-.8z"/>',nav:'<path d="m3 11 19-8-8 19-2-9z"/>',spark:'<path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l2.5 2.5M16.5 16.5 19 19M19 5l-2.5 2.5M7.5 16.5 5 19"/>',plus:'<path d="M12 5v14M5 12h14"/>'};
const I=(n,s=20)=>`<svg class="i" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${P[n]||''}</svg>`;
const stars=(r,s=14)=>{let h='';for(let i=0;i<5;i++)h+=`<svg class="i ${i<Math.round(r)?'':'off'}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">${P.star}</svg>`;return `<span class="stars">${h}</span>`};
const CAR=`<svg class="car" viewBox="0 0 520 220" fill="none"><defs><linearGradient id="bd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a3550"/><stop offset="1" stop-color="#070b16"/></linearGradient></defs><ellipse cx="260" cy="196" rx="230" ry="14" fill="#000" opacity=".45"/><path d="M40 160c0-22 8-34 30-40l60-12 40-40c10-9 24-14 40-14h110c20 0 34 6 48 20l34 32 38 8c20 4 32 14 32 34v14c0 8-6 14-14 14H54c-8 0-14-6-14-14z" fill="url(#bd)" stroke="#3d4d78" stroke-width="1.5"/><path d="M178 70c8-7 18-10 30-10h104c14 0 24 4 34 13l24 24H146z" fill="#0d1428" stroke="#3d4d78"/><circle cx="118" cy="172" r="34" fill="#05070d" stroke="#46557f" stroke-width="3"/><circle cx="118" cy="172" r="17" fill="#1b2440"/><circle cx="410" cy="172" r="34" fill="#05070d" stroke="#46557f" stroke-width="3"/><circle cx="410" cy="172" r="17" fill="#1b2440"/><path d="M458 126l30 4c6 1 8 5 8 10l-30-2z" fill="#9ec5ff"/><path d="M62 132l20-2 6 8-26 2z" fill="#ff5b5b" opacity=".8"/><path d="M458 126l60 10" stroke="#6ca8ff" stroke-width="10" opacity=".25" stroke-linecap="round"/></svg>`;

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>n==null||n===0?'':Number(n).toLocaleString('ru').replace(/,/g,' ')+" so'm";
const fmtDT=d=>{if(!d)return'';try{const x=new Date(d);return `${String(x.getDate()).padStart(2,'0')}.${String(x.getMonth()+1).padStart(2,'0')}.${x.getFullYear()} ${String(x.getHours()).padStart(2,'0')}:${String(x.getMinutes()).padStart(2,'0')}`}catch(e){return d}};
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');setTimeout(()=>t.classList.remove('on'),2400)}
async function api(path,o={}){try{const r=await fetch(API+path,{method:o.m||'GET',headers:{'Content-Type':'application/json'},body:o.b?JSON.stringify(o.b):undefined});const d=await r.json().catch(()=>null);return{ok:r.ok,status:r.status,d,msg:d&&d.detail}}catch(e){return{ok:false,d:null,msg:"Server bilan aloqa yo'q"}}}
function modal(html){$('#box').innerHTML=html;$('#modal').hidden=false}
function closeModal(){$('#modal').hidden=true}
$('#modal').onclick=e=>{if(e.target.id==='modal')closeModal()};
function sheet(html){$('#sheet').innerHTML='<div class="grab"></div>'+html;$('#sheetWrap').hidden=false}
function closeSheet(){$('#sheetWrap').hidden=true}
$('#sheetWrap').onclick=e=>{if(e.target.id==='sheetWrap')closeSheet()};

/* ---------- xarita yordamchilari (Leaflet) ---------- */
let _maps=[];
function killMaps(){_maps.forEach(m=>{try{m.remove()}catch(e){}});_maps=[]}
function makeMap(el,center,zoom=13){const m=L.map(el,{center,zoom});L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap'}).addTo(m);_maps.push(m);return m}
async function roadRoute(a,b){try{const r=await fetch(`https://router.project-osrm.org/route/v1/driving/${a.lng},${a.lat};${b.lng},${b.lat}?overview=full&geometries=geojson`).then(x=>x.json());if(r.routes&&r.routes.length)return r.routes[0].geometry.coordinates.map(c=>[c[1],c[0]])}catch(e){}return[[a.lat,a.lng],[b.lat,b.lng]]}
const userIcon=L.divIcon({className:'',html:'<div style="width:16px;height:16px;border-radius:50%;background:#2f6bff;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.3)"></div>',iconSize:[16,16],iconAnchor:[8,8]});
const svcIcon=L.divIcon({className:'',html:'<div style="width:30px;height:30px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:#1f4fd6;border:3px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,.35);display:grid;place-items:center"></div>',iconSize:[30,30],iconAnchor:[15,28]});
const drvIcon=L.divIcon({className:'',html:'<div style="width:34px;height:34px;border-radius:50%;background:#fff;border:2px solid #2f6bff;box-shadow:0 3px 10px rgba(0,0,0,.3);display:grid;place-items:center;color:#2f6bff"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+P.truck+'</svg></div>',iconSize:[34,34],iconAnchor:[17,17]});

/* ---------- joylashuv ---------- */
function getLocation(){return new Promise(res=>{if(!navigator.geolocation)return res(null);navigator.geolocation.getCurrentPosition(p=>{S.lat=p.coords.latitude;S.lng=p.coords.longitude;S.locOK=true;res({lat:S.lat,lng:S.lng})},()=>res(null),{timeout:10000})})}
async function requireLocation(){let loc=await getLocation();if(loc)return loc;const okc=confirm("Chaqiruv/buyurtma uchun joylashuv (GPS) kerak. Joylashuvni yoqasizmi?");if(!okc)return null;loc=await getLocation();return loc}

/* ---------- ish vaqti tekshiruvi (main.dart dagidek) ---------- */
const WD=['Dushanba','Seshanba','Chorshanba','Payshanba','Juma','Shanba','Yakshanba'];
function isOpenNow(s){const pt=s.provider_type||'auto_service';if(pt!=='auto_service')return true;const now=new Date();const off=s.day_off;if(off&&off!=="Dam olish kuni yo'q"&&WD[now.getDay()===0?6:now.getDay()-1]===off)return false;const wh=s.working_hours;if(!wh||!wh.includes('-'))return true;const p=wh.split('-');if(p.length!==2)return true;const pa=p[0].trim().split(':'),pb=p[1].trim().split(':');if(pa.length!==2||pb.length!==2)return true;const f=[+pa[0],+pa[1]],t=[+pb[0],+pb[1]];if(isNaN(f[0])||isNaN(t[0]))return true;const nm=now.getHours()*60+now.getMinutes(),fm=f[0]*60+f[1],tm=t[0]*60+t[1];return fm<=tm?(nm>=fm&&nm<tm):(nm>=fm||nm<tm)}
function closedWarn(name){alert(`${name||'Bu servis'} hozir ishlamayapti — ish vaqti tugagan yoki bugun dam olish kuni. Iltimos, ish vaqtida qayta urinib ko'ring.`)}

/* ---------- nav ---------- */
const NAV=[['home','home','Bosh sahifa'],['types','grid','Xizmatlar'],['masters','users','Ustalar va servislar'],['orders','file','Buyurtmalarim'],['cars','car','Mening mashinalarim'],['notifs','chat','Xabarlar'],['history','clock','Buyurtmalar tarixi'],['faq','help',"Ko'p beriladigan savollar"],['profile','settings','Profil sozlamalari']];
const TABS=['home','orders','masters','profile'];
let CHAT_TIMER=null;
function stopChat(){if(CHAT_TIMER){clearInterval(CHAT_TIMER);CHAT_TIMER=null}}
function drawNav(){
  $('#nav').innerHTML=NAV.map(n=>`<a data-p="${n[0]}" class="${S.page===n[0]?'on':''}">${I(n[1],19)}${n[2]}${n[0]==='notifs'&&S.unread?`<span class="bdg">${S.unread}</span>`:''}</a>`).join('');
  $('#tabbar').innerHTML=NAV.filter(n=>TABS.includes(n[0])).map(n=>`<a data-p="${n[0]}" class="${S.page===n[0]?'on':''}">${I(n[1],22)}${n[2].split(' ')[0]}</a>`).join('');
  document.body.classList.toggle('aipage',S.page==='ai');
  $('#bellN').hidden=!S.unread;$('#bellN').textContent=S.unread;
  $('#uname').textContent=S.name||'Kirish';$('#ava').textContent=(S.name||'?')[0].toUpperCase();
}
function go(p,arg){if(p==='notifs'&&!need())return;stopTicks();stopChat();killMaps();closeSheet();if(p!=='search'&&$('#q'))$('#q').value='';S.page=p;drawNav();scrollTo(0,0);$('#view').innerHTML='<div class="empty full">Yuklanmoqda...</div>';const PG={home,types:typesPage,masters:mastersPage,orders:ordersPage,cars:carsPage,history:historyPage,profile:profilePage,notifs:notifsPage,ai:aiPage,faq:faqPage,profs:professionsPage};(PG[p]||home)(arg)}
document.addEventListener('click',e=>{const a=e.target.closest('[data-p]');if(a){go(a.dataset.p);document.body.classList.remove('menu')}});
$('#burger').onclick=()=>document.body.classList.toggle('menu');
$('#bell').onclick=()=>{if(!need())return;go('notifs')};
$('#userBtn').onclick=()=>S.token?go('profile'):loginScreen();
/* ---------- QIDIRUV: yozilgan matn o'chmaydi, natijalar jonli yangilanadi ---------- */
let qt,SRCH={p:null,t:0,seq:0};
const hay=o=>Object.entries(o||{}).filter(([k,v])=>v!=null&&typeof v!=='object'&&!/logo|image|photo|avatar/i.test(k)&&!String(v).startsWith('data:')).map(([,v])=>v).join(' ').toLowerCase();
async function searchPage(q){
  const seq=++SRCH.seq;
  if(S.page!=='search'||!$('#sRes')){
    stopChat();killMaps();closeSheet();S.page='search';drawNav();scrollTo(0,0);
    $('#view').innerHTML='<div class="col full"><div class="pagehead"><h1>Qidiruv natijalari</h1></div><div class="card" id="sRes"><div class="empty">Qidirilmoqda...</div></div></div>';
  }
  if(!SRCH.p||Date.now()-SRCH.t>60000){
    SRCH.t=Date.now();
    SRCH.p=(async()=>{await Promise.all([getLocation(),loadCats()]);
      const [a,b]=await Promise.all([api(`/api/services?lat=${S.lat}&lng=${S.lng}&radius=50`),api(`/api/masters?lat=${S.lat}&lng=${S.lng}`)]);
      return {svc:a.ok?a.d:[],mst:b.ok?b.d:[]}})();
  }
  const {svc,mst}=await SRCH.p;
  if(seq!==SRCH.seq||S.page!=='search'||!$('#sRes'))return;
  const words=q.toLowerCase().split(/\s+/).filter(Boolean);
  const match=o=>{const h=hay(o);return words.every(w=>h.includes(w))};
  const sv=svc.filter(match);
  const tp=S.cats.filter(c=>!['evacuator','fuel','auto_service'].includes(c.id)&&match(c));
  const ms=mst.filter(match).sort((a,b)=>((a.distance??1e9)-(b.distance??1e9))||((b.rating||0)-(a.rating||0)));
  const sp=' style="margin-top:18px"';
  $('#sRes').innerHTML=(tp.length||sv.length||ms.length)
    ?(tp.length?`<h2 class="sec">Xizmat turlari</h2><div id="sTypes">${tp.map(it=>{const pr=_carType==='Krossover'?((+it.price_crossover)||0):((+it.price_sedan)||(+it.price)||0);
        return `<div class="svcrow" data-catgo="${it.id}" data-name="${esc(it.name)}"><div class="ic c2" id="sci-${it.id}" style="width:44px;height:44px;margin:0;flex:none">${it.has_image?'':I('wrench',20)}</div><span class="nm">${esc(it.name)}</span><span class="pr">${pr>0?money(pr):''}</span><span style="color:var(--t3)">${I('chev',18)}</span></div>`}).join('')}</div>`:'')
     +(sv.length?`<h2 class="sec"${tp.length?sp:''}>Xizmat va servislar</h2><div class="list">${sv.map(s=>svcRow(s)).join('')}</div>`:'')
     +(ms.length?`<h2 class="sec"${tp.length||sv.length?sp:''}>Ustalar</h2><div id="mList">${ms.map((m,i)=>masterRow(m,i)).join('')}</div>`:'')
    :`<div class="empty">"${esc(q)}" bo'yicha hech narsa topilmadi</div>`;
  $$('#sRes [data-catgo]').forEach(el=>el.onclick=()=>locationChoice(el.dataset.catgo,el.dataset.name));
  tp.forEach(async c=>{if(c.has_image&&c.id&&!isNaN(+c.id)){const r=await api(`/api/service-types/${c.id}/image`);const el=document.getElementById('sci-'+c.id);if(r.ok&&r.d.image_url&&el){el.style.backgroundImage=`url(${r.d.image_url})`;el.innerHTML='';el.classList.add('img')}}});
  $$('#sRes [data-svc]').forEach(el=>el.onclick=()=>serviceDetail(+el.dataset.svc));
  $$('#sRes [data-master]').forEach(el=>el.onclick=()=>masterBook(ms[+el.dataset.master]));
}
$('#q').oninput=()=>{clearTimeout(qt);qt=setTimeout(()=>{const v=$('#q').value.trim();
  if(v)searchPage(v);
  else if(S.page==='search'){SRCH.seq++;go('home')}},300)};
async function unread(){if(!S.uid)return;const r=await api('/api/notifications/unread-count?user_id='+S.uid);S.unread=r.ok?(r.d.unread_count??0):0;drawNav()}
function need(){if(S.token)return true;loginScreen();return false}

/* =====================================================================
   AUTH — main.dart dagi oqimlar: telefon→SMS→parol, ro'yxatdan o'tish,
   parolni tiklash, test raqam avto-kirish
   ===================================================================== */
const TEST_PHONE='+998889791007',TEST_PASS='asliddin';
const isTestPhone=p=>p.replace(/\D/g,'')===TEST_PHONE.replace(/\D/g,'');
const normPhone=p=>'+998'+p.replace(/\D/g,'').replace(/^998/,'');
const fmtPhoneIn=p=>{const d=p.replace(/\D/g,'').slice(0,9);let out='';for(let i=0;i<d.length;i++){out+=d[i];if(i===1||i===4||i===6)out+=' '}return out.trim()};

function saveAuth(d,phone){S.token=d.token;S.uid=String(d.user_id);S.role=d.role||'user';S.name=d.name||phone;S.phone=phone;
  localStorage.setItem('token',S.token);localStorage.setItem('user_id',S.uid);localStorage.setItem('role',S.role);localStorage.setItem('phone',phone);localStorage.setItem('user_name',S.name);
  unread();toast('Xush kelibsiz!');go('home')}
function logout(){['token','user_id','role','user_name','phone'].forEach(k=>localStorage.removeItem(k));AIH.length=0;AI_CID=null;Object.assign(S,{token:null,uid:null,name:null,role:null,unread:0});drawNav();go('home')}

async function autoLoginTest(){const r=await api('/api/login',{m:'POST',b:{phone:TEST_PHONE,password:TEST_PASS}});if(r.ok)saveAuth(r.d,TEST_PHONE);else toast(r.msg||'Xatolik')}

function authShell(title,sub,inner){return `<div class="col" style="max-width:460px;margin:30px auto"><div class="card" style="padding:28px">
 <div style="text-align:center;margin-bottom:20px"><div style="width:70px;height:70px;border-radius:22px;background:linear-gradient(135deg,#2f6bff,#5b9bff);display:grid;place-items:center;color:#fff;margin:0 auto 14px;box-shadow:0 12px 26px rgba(47,107,255,.35)"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${P.car}</svg></div>
 <h2 style="justify-content:center;font-size:20px">${title}</h2><p style="color:var(--t2);font-size:12.5px;margin-top:6px;line-height:1.5">${sub}</p></div>${inner}</div></div>`}

function loginScreen(){
  S.page='auth';drawNav();
  $('#view').innerHTML=authShell('Kirish','Telefon raqamingiz va parolingizni kiriting.',`
   <div class="field"><label>Telefon raqam</label><div style="display:flex;gap:0;border:1px solid var(--b);border-radius:12px;overflow:hidden"><span style="padding:11px 14px;background:#f5f8ff;font-weight:700;border-right:1px solid var(--b)">+998</span><input id="lp" inputmode="numeric" placeholder="90 123 45 67" style="border:0!important;box-shadow:none!important"></div></div>
   <div class="field"><label>Parol</label><div style="position:relative"><input id="lw" type="password" placeholder="Parolingizni kiriting" style="padding-right:42px"><span id="le" style="position:absolute;right:12px;top:50%;transform:translateY(-50%);cursor:pointer;color:var(--t3)">${I('eye',18)}</span></div></div>
   <button class="btn w" id="lb">Kirish</button>
   <p style="text-align:center;margin-top:14px;font-size:12.5px"><a id="lf" style="color:var(--p);font-weight:700;cursor:pointer">Parol esdan chiqdimi?</a></p>
   <p style="text-align:center;margin-top:10px;font-size:12.5px;color:var(--t2)">Akkauntingiz yo'qmi? <a id="lr" style="color:var(--p);font-weight:700;cursor:pointer">Ro'yxatdan o'tish</a></p>`);
  const inp=$('#lp');inp.oninput=()=>inp.value=fmtPhoneIn(inp.value);
  $('#le').onclick=()=>{const i=$('#lw');i.type=i.type==='password'?'text':'password'};
  $('#lr').onclick=()=>registerScreen();
  $('#lf').onclick=()=>forgotScreen(0,inp.value.replace(/\D/g,''));
  let busy=false;
  const doLogin=async()=>{
    if(busy)return;busy=true;
    const d=inp.value.replace(/\D/g,'');if(d.length!==9){busy=false;return toast('To\'liq raqam kiriting')}
    const phone=normPhone(d);
    if(isTestPhone(phone)){busy=false;return autoLoginTest()}
    if(!$('#lw').value){busy=false;return toast('Parolni kiriting')}
    const btn=$('#lb');btn.disabled=true;btn.textContent='Kirilmoqda...';
    // SMS faqat shu yerda, 1 marta: backend parolni tekshirib, kerak bo'lsa yuboradi
    const r=await api('/api/login',{m:'POST',b:{phone,password:$('#lw').value}});
    btn.disabled=false;btn.textContent='Kirish';busy=false;
    if(!r.ok)return toast(r.msg||'Xatolik');
    if(r.d.requires_otp)return loginOtpScreen(phone);
    saveAuth(r.d,phone)};
  $('#lb').onclick=doLogin;$('#lw').onkeydown=e=>{if(e.key==='Enter')doLogin()};inp.onkeydown=e=>{if(e.key==='Enter')doLogin()};
}
/* Login 2-bosqich: backend yuborgan YAGONA SMS kodni kiritish */
function loginOtpScreen(phone){
  S.page='auth';drawNav();
  $('#view').innerHTML=authShell('Kirishni tasdiqlash',`<b>${esc(phone)}</b> raqamiga yuborilgan kodni kiriting.`,otpBoxes('lo')+`
   <button class="btn w" id="lb" style="margin-top:8px">Tasdiqlash</button>
   <p style="text-align:center;margin-top:12px;font-size:12px;color:var(--t2)"><a id="lr" style="color:var(--p);font-weight:700;cursor:pointer">Kodni qayta yuborish</a></p>`);
  const verify=async code=>{
    const r=await api('/api/login/verify-otp',{m:'POST',b:{phone,code}});
    if(!r.ok){toast(r.msg||'Noto\'g\'ri kod');clearOtp('lo');return}
    saveAuth(r.d,phone)};
  otpBind('lo',verify);
  $('#lb').onclick=()=>{const c=getOtp('lo');if(c.length===4)verify(c);else toast('Kodni kiriting')};
  $('#lr').onclick=async()=>{const r=await api('/api/send-otp',{m:'POST',b:{phone}});
    toast(r.ok?'Kod qayta yuborildi':(r.msg||'Xatolik'))};
}
/* 4 xonali OTP (ilovadagi kabi qutilar) */
function otpBoxes(id){let h='<div class="otp">';for(let i=0;i<4;i++)h+=`<input id="${id}-${i}" inputmode="numeric" maxlength="1">`;return h+'</div>'}
function getOtp(id){let c='';for(let i=0;i<4;i++)c+=$('#'+id+'-'+i).value;return c}
function clearOtp(id){for(let i=0;i<4;i++)$('#'+id+'-'+i).value='';$('#'+id+'-0').focus()}
function otpBind(id,cb){const els=[0,1,2,3].map(i=>$('#'+id+'-'+i));els.forEach((el,i)=>{el.oninput=()=>{el.value=el.value.replace(/\D/g,'').slice(-1);if(el.value&&i<3)els[i+1].focus();if(getOtp(id).length===4)cb(getOtp(id))};el.onkeydown=e=>{if(e.key==='Backspace'&&!el.value&&i>0)els[i-1].focus()}});els[0].focus()}

function registerScreen(step=0,ph=''){
  S.page='auth';drawNav();
  if(step===0){$('#view').innerHTML=authShell('Ro\'yxatdan o\'tish','Tasdiqlash kodi SMS orqali yuboriladi.',`
   <div class="field"><label>Telefon raqam</label><div style="display:flex;border:1px solid var(--b);border-radius:12px;overflow:hidden"><span style="padding:11px 14px;background:#f5f8ff;font-weight:700;border-right:1px solid var(--b)">+998</span><input id="rp" inputmode="numeric" placeholder="90 123 45 67" style="border:0!important;box-shadow:none!important"></div></div>
   <button class="btn w" id="rb">Davom etish</button>
   <p style="text-align:center;margin-top:16px;font-size:12.5px;color:var(--t2)">Hisobingiz bormi? <a id="rl" style="color:var(--p);font-weight:700;cursor:pointer">Kirish</a></p>`);
   const inp=$('#rp');inp.oninput=()=>inp.value=fmtPhoneIn(inp.value);
   const cont=async()=>{const d=inp.value.replace(/\D/g,'');if(d.length!==9)return toast('To\'liq raqam kiriting');const phone=normPhone(d);
     if(isTestPhone(phone))return autoLoginTest();
     const r=await api('/api/send-otp',{m:'POST',b:{phone}});if(!r.ok)return toast(r.msg||'SMS yuborilmadi');registerScreen(1,phone)};
   $('#rb').onclick=cont;inp.onkeydown=e=>{if(e.key==='Enter')cont()};$('#rl').onclick=()=>loginScreen(0);
  }else if(step===1){$('#view').innerHTML=authShell('Tasdiqlash kodi',`<b>${ph}</b> raqamiga yuborilgan kodni kiriting.`,otpBoxes('ro')+`
   <button class="btn w" style="margin-top:8px">Tasdiqlash</button>`).replace('<button class="btn w"','<button class="btn w" id="rb2"');
   otpBind('ro',async code=>{const r=await api('/api/verify-otp',{m:'POST',b:{phone:ph,code}});if(!r.ok)return toast(r.msg||'Noto\'g\'ri kod'),clearOtp('ro');registerScreen(2,ph)});
   $('#rb2').onclick=()=>{const c=getOtp('ro');if(c.length===4)api('/api/verify-otp',{m:'POST',b:{phone:ph,code:c}}).then(r=>{if(r.ok)registerScreen(2,ph);else toast(r.msg||'Noto\'g\'ri kod')})};
  }else{$('#view').innerHTML=authShell('Profil ma\'lumotlari','O\'zingiz haqingizda ma\'lumotni kiriting.',`
   <div class="field"><label>Ism</label><input id="rn" placeholder="Masalan: Asliddin"></div>
   <div class="field"><label>Familiya (ixtiyoriy)</label><input id="rln" placeholder="Masalan: Xurramov"></div>
   <div class="field"><label>Parol</label><input id="rpw" type="password" placeholder="Kamida 6 ta belgi"></div>
   <div class="field"><label>Parolni tasdiqlang</label><input id="rpw2" type="password" placeholder="Parolni qayta kiriting"></div>
   <button class="btn w" id="rb3">Ro'yxatdan o'tish</button>`);
   $('#rb3').onclick=async()=>{
     const name=$('#rn').value.trim(),ln=$('#rln').value.trim(),p1=$('#rpw').value,p2=$('#rpw2').value;
     if(!name)return toast('Ismingizni kiriting');
     if(p1.length<6)return toast('Parol kamida 6 ta belgi');
     if(p1!==p2)return toast('Parollar mos kelmadi');
     const full=ln?name+' '+ln:name;
     const r=await api('/api/register',{m:'POST',b:{phone:ph,name:full,password:p1,city:'Toshkent'}});
     if(!r.ok)return toast(r.msg||'Ro\'yxatdan o\'tmadi');
     saveAuth(r.d,ph)};
  }
}

function forgotScreen(step=0,ph=''){
  S.page='auth';drawNav();
  if(step===0){$('#view').innerHTML=authShell('Parolni tiklash','Akkauntingizga ulangan telefon raqamni kiriting, unga SMS kod yuboramiz.',`
   <div class="field"><label>Telefon raqam</label><div style="display:flex;border:1px solid var(--b);border-radius:12px;overflow:hidden"><span style="padding:11px 14px;background:#f5f8ff;font-weight:700;border-right:1px solid var(--b)">+998</span><input id="fp" inputmode="numeric" value="${esc(ph)}" style="border:0!important;box-shadow:none!important"></div></div>
   <button class="btn w" id="fb">Kod yuborish</button>`);
   const inp=$('#fp');inp.oninput=()=>inp.value=fmtPhoneIn(inp.value);
   $('#fb').onclick=async()=>{const d=inp.value.replace(/\D/g,'');if(d.length!==9)return toast('To\'liq raqam kiriting');const phone=normPhone(d);
     const r=await api('/api/forgot-password/send-otp',{m:'POST',b:{phone}});if(!r.ok)return toast(r.msg||'SMS yuborilmadi');forgotScreen(1,phone)};
  }else if(step===1){$('#view').innerHTML=authShell('Tasdiqlash kodi',`<b>${ph}</b> raqamiga yuborilgan kodni kiriting.`,otpBoxes('fo')+`<button class="btn w" id="fb2" style="margin-top:8px">Tasdiqlash</button>`);
   otpBind('fo',async code=>{const r=await api('/api/forgot-password/verify-otp',{m:'POST',b:{phone:ph,code}});if(!r.ok)return toast(r.msg||'Noto\'g\'ri kod'),clearOtp('fo');forgotScreen(2,ph,code)});
   $('#fb2').onclick=()=>{const c=getOtp('fo');if(c.length===4)api('/api/forgot-password/verify-otp',{m:'POST',b:{phone:ph,code:c}}).then(r=>{if(r.ok)forgotScreen(2,ph,c);else toast(r.msg||'Noto\'g\'ri kod')})};
  }else{$('#view').innerHTML=authShell('Yangi parol','Yangi parolni o\'ylab toping va uni ikki marta kiriting.',`
   <div class="field"><label>Yangi parol</label><input id="f1" type="password" placeholder="Kamida 6 ta belgi"></div>
   <div class="field"><label>Yangi parolni takrorlang</label><input id="f2" type="password" placeholder="Parolni qayta kiriting"></div>
   <button class="btn w" id="fb3">Parolni saqlash va kirish</button>`);
   $('#fb3').onclick=async()=>{const p1=$('#f1').value,p2=$('#f2').value;
     if(p1.length<6)return toast('Parol kamida 6 ta belgi');
     if(p1!==p2)return toast('Parollar bir xil emas');
     const r=await api('/api/forgot-password/reset',{m:'POST',b:{phone:ph,code:window._fcode||undefined,new_password:p1}});
     if(!r.ok)return toast(r.msg||'Parol yangilanmadi');saveAuth(r.d,ph)};
   window._fcode=arguments[2];
  }
}

/* =====================================================================
   YORDAMCHI: kategoriyalar, narxlar, mashina tekshiruvi
   ===================================================================== */
async function loadCats(){if(!S.cats.length){const r=await api('/api/categories');if(r.ok)S.cats=(r.d||[]).map(c=>c.id==='fuel'?Object.assign({},c,{name:'Benzin chaqirish'}):c)}
  // rasmlarni lazy yuklash (ilovadagi LazyCategoryIconImage kabi)
  S.cats.forEach(async c=>{if(c.has_image&&c.id&&!isNaN(+c.id)){const r=await api(`/api/service-types/${c.id}/image`);const el=document.getElementById('ci-'+c.id);if(r.ok&&r.d.image_url&&el){el.style.backgroundImage=`url(${r.d.image_url})`;el.innerHTML='';el.classList.add('img')}}})}
async function loadPricing(){if(!S.pricing){const r=await api('/api/pricing');if(r.ok)S.pricing=r.d}}
async function ensureCar(){
  const r=await api('/api/cars?user_id='+S.uid);
  if(r.ok&&r.d.length)return true;
  const add=confirm("Buyurtma berish uchun avval mashinangiz ma'lumotlarini kiriting.\n\nMashina qo'shasizmi?");
  if(!add)return false;
  await addCarSheet();
  const r2=await api('/api/cars?user_id='+S.uid);
  return r2.ok&&r2.d.length>0;
}
function addCarSheet(){return new Promise(res=>{
  sheet(`<h3 style="margin-bottom:16px">Mashina qo'shish</h3>
   <div class="field"><label>Model</label><input id="cm" placeholder="Masalan: Cobalt"></div>
   <div class="field"><label>Ishlab chiqarilgan yil</label><input id="cy" inputmode="numeric" maxlength="4" placeholder="Masalan: 2023"></div>
   <div class="field"><label>Davlat raqami</label><input id="cp" placeholder="Masalan: 01 A 123 BC"></div>
   <div class="field"><label>Rangi (ixtiyoriy)</label><input id="cc" placeholder="Masalan: Oq"></div>
   <div class="field"><label>Yoqilg'i turi</label><select id="cf"><option value="">Tanlang</option><option>Benzin</option><option>Gaz</option><option>Dizel</option><option>Elektr</option></select></div>
   <button class="btn w" id="cs">Saqlash</button>`);
  $('#cs').onclick=async()=>{const model=$('#cm').value.trim();if(!model)return toast('Modelni kiriting');
    const r=await api('/api/cars?user_id='+S.uid,{m:'POST',b:{model,plate_number:$('#cp').value.trim()||null,year:+$('#cy').value||null,color:$('#cc').value.trim()||null,fuel_type:$('#cf').value||null,is_primary:false}});
    if(!r.ok)return toast(r.msg||'Mashina qo\'shilmadi');closeSheet();toast('Mashina qo\'shildi');res(true)};
})}
const phoneSheet=(title,sub,pricingField)=>{loadPricing().then(()=>{const ph=(S.pricing&&S.pricing[pricingField])||'+998770907394';
  sheet(`<div style="display:flex;gap:14px;align-items:center;margin-bottom:14px"><div class="thumb">${I('phone',22)}</div><div><h3 style="margin:0">${title}</h3><small style="color:var(--t2)">${sub}</small></div></div>
   <div class="row"><span>Telefon</span><b>${esc(ph)}</b></div><br>
   <a class="btn w" href="tel:${esc(ph)}">${I('phone',16)} Qo'ng'iroq qilish</a>`)})};

/* =====================================================================
   BOSH SAHIFA — main.dart dagi HomeTab bilan bir xil
   ===================================================================== */
/* ---- Bosh sahifa bannerlari: har 4 soniyada chapdan o'ngga almashadi ---- */
const HERO_FILES=['banner.png','banner3.png','banner4.png','banner5.png','banner6.png'];
const HERO={i:0,hold:false,last:Date.now()};
function heroDots(box){const n=box.querySelectorAll('.hs').length;box.querySelector('.hdots').innerHTML=n>1?Array.from({length:n},(_,j)=>`<i data-k="${j}" class="${j===HERO.i?'on':''}"></i>`).join(''):''}
function heroShow(k,dir){
  const box=$('#heroSl');if(!box)return;
  const sl=[...box.querySelectorAll('.hs')];if(sl.length<2)return;
  k=((k%sl.length)+sl.length)%sl.length;
  if(k===HERO.i||!sl[HERO.i])return;
  if(!dir)dir=1;                       // 1: oldinga (o'ngdan chapga), -1: orqaga (chapdan o'ngga)
  HERO.last=Date.now();
  const cur=sl[HERO.i],nxt=sl[k];
  sl.forEach(x=>{if(x!==cur&&x!==nxt)x.classList.remove('on','out','rev','left')});
  // yangi banner kirish tomonida (oldinga - o'ng, orqaga - chap) animatsiyasiz joylashtiriladi
  nxt.classList.add('reset');nxt.classList.remove('on','out','rev');nxt.classList.toggle('left',dir<0);void nxt.offsetWidth;nxt.classList.remove('reset');
  // keyin ikkalasi bir vaqtda suriladi
  cur.classList.remove('on','left');cur.classList.add('out');cur.classList.toggle('rev',dir<0);nxt.classList.add('on');
  HERO.i=k;
  box.querySelectorAll('.hdots i').forEach((d,j)=>d.classList.toggle('on',j===k));
  setTimeout(()=>{if(cur.classList.contains('out')){cur.classList.add('reset');cur.classList.remove('out','rev','left');void cur.offsetWidth;cur.classList.remove('reset')}},1250);
}
function heroBad(img){   // rasm topilmasa — shu banner olib tashlanadi
  const box=$('#heroSl');const sl=img.closest('.hs');if(!box||!sl)return;
  sl.remove();
  const left=[...box.querySelectorAll('.hs')];
  if(!left.length){box.style.display='none';return}
  left.forEach((x,j)=>{x.classList.remove('out','rev','left');x.classList.toggle('on',j===0)});
  HERO.i=0;heroDots(box);
}
setInterval(()=>{if(HERO.hold||document.hidden||Date.now()-HERO.last<4000)return;heroShow(HERO.i+1,1)},500);
document.addEventListener('click',e=>{const d=e.target.closest&&e.target.closest('#heroDots i');if(d){const k=+d.dataset.k;return heroShow(k,k>HERO.i?1:-1)}});
document.addEventListener('mouseover',e=>{if(e.target.closest&&e.target.closest('#heroSl'))HERO.hold=true});
document.addEventListener('mouseout',e=>{if(e.target.closest&&e.target.closest('#heroSl'))HERO.hold=false});
(()=>{let x0=null;
  document.addEventListener('touchstart',e=>{const b=e.target.closest&&e.target.closest('#heroSl');x0=b?e.touches[0].clientX:null;if(b)HERO.hold=true},{passive:true});
  document.addEventListener('touchend',e=>{HERO.hold=false;if(x0===null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>40)heroShow(HERO.i+(dx<0?1:-1),dx<0?1:-1)},{passive:true});
})();
/* Sichqoncha bilan sudrash (kompyuterda): chapga sudrasangiz - keyingisi, o'ngga - oldingisi */
(()=>{let mx=null;
  document.addEventListener('mousedown',e=>{const b=e.target.closest&&e.target.closest('#heroSl');if(b&&e.button===0){mx=e.clientX;HERO.hold=true}});
  document.addEventListener('mouseup',e=>{if(mx===null)return;const dx=e.clientX-mx;mx=null;if(Math.abs(dx)>40)heroShow(HERO.i+(dx<0?1:-1),dx<0?1:-1)});
  document.addEventListener('dragstart',e=>{if(e.target.closest&&e.target.closest('#heroSl'))e.preventDefault()});
})();

async function home(){
  HERO.i=0;
  await Promise.all([loadCats(),loadPricing(),getLocation(),loadProfs()]);
  const extra=S.cats.filter(c=>c.id==='evacuator');
  extra.sort((a,b)=>a.id==='evacuator'?-1:1);
  const price=id=>{if(!S.pricing)return'';if(id==='evacuator')return money(S.pricing.evacuator_price);if(id==='fuel')return money(S.pricing.fuel_delivery_fee);return''};
  const iconFor=n=>({'local_shipping':'truck','local_gas_station':'fuel','build':'wrench','battery':'zap','tire':'tire','tech_support':'wrench','diagnostics':'search','oil_change':'fuel','electrician':'zap','engine':'settings','ac':'settings'})[n]||'wrench';
  const extraRow=c=>`<div class="svcrow" data-extra="${c.id}"><div class="ic" id="ci-${esc(c.id)}" style="width:42px;height:42px;margin:0;flex:none">${c.image_url?'' :I(iconFor(c.icon),20)}</div><span class="nm">${esc(c.id==='fuel'?'Benzin chaqirish':c.name)}</span><span class="pr">${price(c.id)}</span><span style="color:var(--t3)">${I('chev',18)}</span></div>`;
  const plainRow=(icon,label,act)=>`<div class="svcrow" data-${act}="1"><div class="ic c2" style="width:42px;height:42px;margin:0;flex:none">${I(icon,20)}</div><span class="nm">${label}</span><span style="color:var(--t3)">${I('chev',18)}</span></div>`;

  $('#view').innerHTML=`<div class="col">
   <div class="hero2" id="heroSl">${HERO_FILES.map((f,k)=>`<div class="hs ${k===0?'on':''}"><span class="hb" style="background-image:url('${f}')"></span><img src="${f}" alt="GoFix ${k+1}" onerror="heroBad(this)"></div>`).join('')}<div class="hdots" id="heroDots">${HERO_FILES.map((_,k)=>`<i data-k="${k}" class="${k===0?'on':''}"></i>`).join('')}</div></div>
   <div class="grid4">
     <div class="feat f1" id="w-near"><span class="fi">${I('nav',24)}</span><b>Yaqin atrofdagi servislar</b><small>Atrofingizdagi servislarni xaritada toping</small><span class="go">${I('arrow',16)}</span></div>
     <div class="feat f3" id="w-masters"><span class="fi">${I('users',24)}</span><b>Ustalar kategoriya bo'yicha</b><small>Ustalarni kasbi bo'yicha tanlang</small><span class="go">${I('arrow',16)}</span></div>
     <div class="feat f4" id="w-prem"><span class="fi">${I('crown',24)}</span><b>Premium servis</b><small>VIP xizmatlar va imtiyozlar</small><span class="go">${I('arrow',16)}</span></div>
     <div class="feat f2" id="w-cars"><span class="fi">${I('car',24)}</span><b>Mashinalarim</b><small>Avtomobilingiz haqida ma'lumotlar</small><span class="go">${I('arrow',16)}</span></div>
   </div>
   <section class="card" id="profCard"><h2 class="sec">Usta kategoriyasi<a id="profAll">Barchasi ${I('chev',13)}</a></h2>
     <div class="tick" id="profRow"><div class="tick-track"></div></div>
   </section>
   <section class="card" id="svcCard"><h2 class="sec">Xizmat turlari<a id="svcAll">Barchasi ${I('chev',13)}</a></h2>
     <div class="tick" id="svcRow"><div class="tick-track"></div></div>
   </section>
   <div class="premban" id="premBan"><img src="banner2.png" alt="Premium xizmat" onerror="this.parentElement.classList.add('nofile')"><span class="promo-fb">${I('crown',16)} Premium xizmat</span><button type="button" class="promo-btn" id="promoBtn">Batafsil ${I('arrow',16)}</button></div>
   <section class="card"><h2 class="sec">Qo'shimcha xizmatlar</h2>
     ${extra.map(extraRow).join('')}
     ${plainRow('wash','Avto yuvish manzillari','loc-carwash')}
     ${plainRow('fuel','Yoqilg\'i quyish manzillari','loc-gasstation')}
   </section>
  </div>
  <div class="col">
   <div class="card" id="aiCard"></div>
   <div class="card faqcard" data-p="faq"><span class="faqic">${I('help',22)}</span><div style="flex:1"><b>Ko'p beriladigan savollar</b><small>Savolingiz bormi? Javoblar va AI yordam</small></div><span style="color:var(--t3)">${I('chev',18)}</span></div>
   <div class="card"><h2 class="sec">Tezkor harakatlar</h2>
     <div class="act">
       <div id="q-evac"><span class="ai a">${I('truck',22)}</span>Evakuator chaqirish</div>
       <div id="q-fuel"><span class="ai g">${I('fuel',22)}</span>Benzin chaqirish</div>
       <div id="q-electric"><span class="ai v">${I('zap',22)}</span>Elektr chaqirish</div>
       <div id="q-carwash"><span class="ai o">${I('wash',22)}</span>Avto yuvishni chaqirish</div>
     </div>
   </div>
   <div class="card" id="nearCard"><h2 class="sec">Yaqin atrofdagi servislar</h2><div class="empty">Yuklanmoqda...</div></div>
  </div>`;

  // 4 ta asosiy bo'lim (ilovadagi wheel grid bilan bir xil yo'nalishlar)
  $('#w-near').onclick=()=>nearbyMapPage();
  $('#w-cars').onclick=()=>{if(!need())return;carsPage()};
  $('#w-masters').onclick=()=>mastersPage();
  $('#w-prem').onclick=()=>premiumPage();
  $('#q-evac').onclick=()=>callOutList('evacuator');
  $('#q-fuel').onclick=()=>locationChoice('fuel','Benzin chaqirish');
  // qo'shimcha xizmatlar
  $$('#view [data-extra]').forEach(el=>{const c=S.cats.find(x=>x.id===el.dataset.extra);el.onclick=()=>locationChoice(c.id,c.name)});
  $$('#view [data-loc-carwash]').forEach(el=>el.onclick=()=>locationsPage('carwash','Avto yuvish manzillari'));
  $$('#view [data-loc-gasstation]').forEach(el=>el.onclick=()=>locationsPage('gasstation','Yoqilg\'i quyish manzillari'));
  $('#q-electric').onclick=()=>phoneSheet('Elektr chaqirish','Elektr chaqirish uchun qo\'ng\'iroq qiling','electric_delivery_phone');
  $('#q-carwash').onclick=()=>phoneSheet('Avto yuvishni chaqirish','Avto yuvishni chaqirish uchun qo\'ng\'iroq qiling','carwash_call_phone');
  drawProfHome();drawSvcHome();
  $('#promoBtn').onclick=()=>premiumPage();
  aiAssistant();rvMountHome();
  // yaqin servislar
  const r=await api(`/api/masters?lat=${S.lat}&lng=${S.lng}`);
  const list=[...(r.ok?r.d:[])].sort((a,b)=>((a.distance??1e9)-(b.distance??1e9))||((b.rating||0)-(a.rating||0))).slice(0,5);
  $('#nearCard').innerHTML=`<h2 class="sec">Yaqin atrofdagi servislar<a id="nearAll">Barchasi ${I('chev',13)}</a></h2>`+(list.length?`<div id="nearMasters">${list.map((m,i)=>masterRow(m,i)).join('')}</div>`:'<div class="empty">Usta topilmadi</div>');
  $('#nearAll').onclick=()=>nearbyMapPage();
  $$('#nearMasters [data-master]').forEach(el=>el.onclick=()=>masterBook(list[+el.dataset.master]));
  loadCats();
}
function svcRow(s){const thumb=(s.logo_url&&String(s.logo_url).startsWith('data:'))?`<div class="thumb" style="background-image:url(${s.logo_url})"></div>`:`<div class="thumb">${I('wrench',20)}</div>`;
  return `<div data-svc="${s.id}">${thumb}<span style="flex:1;min-width:0"><b>${esc(s.name)}</b><small>${stars(s.rating||0,11)} ${esc(s.rating||'—')}${s.distance!=null?' · '+Number(s.distance).toFixed(1)+' km':''}</small></span><span class="tag ${isOpenNow(s)?'':'x'}">${isOpenNow(s)?'Ochiq':'Yopiq'}</span></div>`}

/* =====================================================================
   AI YORDAMCHI — SHABLON (faqat UI, backend integratsiyasi keyin qo'shiladi)
   ===================================================================== */
function aiAssistant(){
  const el=$('#aiCard');if(!el)return;
  el.classList.add('aihero');
  el.innerHTML=`<div class="aih-top"><svg class="aibot" viewBox="0 0 80 84" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="rbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cfdcf7"/></linearGradient></defs><line x1="40" y1="6" x2="40" y2="16" stroke="#dbe6ff" stroke-width="3" stroke-linecap="round"/><circle cx="40" cy="5" r="4" fill="#7fe3ff"/><rect x="6" y="34" width="8" height="16" rx="4" fill="#dbe6ff"/><rect x="66" y="34" width="8" height="16" rx="4" fill="#dbe6ff"/><rect x="12" y="15" width="56" height="46" rx="20" fill="url(#rbg)"/><rect x="19" y="23" width="42" height="30" rx="13" fill="#1a3a8f"/><ellipse cx="31" cy="37" rx="4.5" ry="6" fill="#7fe3ff"/><ellipse cx="49" cy="37" rx="4.5" ry="6" fill="#7fe3ff"/><path d="M34 46q6 5 12 0" stroke="#7fe3ff" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M22 64h36q6 0 6 8v8H16v-8q0-8 6-8z" fill="url(#rbg)"/><circle cx="40" cy="72" r="3.5" fill="#2f6bff"/></svg><div><b>AI yordamchi</b><p>Muammoingizni yozing, biz eng yaxshi yechimni topamiz.</p></div></div>
   <button class="aih-btn" data-p="ai">${I('spark',17)}<span>AI yordamchiga kirish</span>${I('chev',16)}</button>`;
}

/* =====================================================================
   XIZMAT TURLARI — CarServiceTypesScreen (Sedan/Krossover, qidiruv, narxlar)
   ===================================================================== */
let _carType='Sedan';
async function typesPage(){
  await loadCats();
  const items=S.cats.filter(c=>!['evacuator','fuel','auto_service'].includes(c.id));
  $('#view').innerHTML=`<div class="col full">
   <div class="pagehead"><button class="backbtn" data-p="home">${I('back',18)}</button><h1>Xizmat turlari</h1></div>
   <div class="card">
    <div class="seg" style="max-width:340px;margin-bottom:14px"><button id="ctS" class="${_carType==='Sedan'?'on':''}">Sedan</button><button id="ctC" class="${_carType==='Krossover'?'on':''}">Krossover</button></div>
    <label class="search" style="max-width:340px;margin:0 0 14px">${I('search',16)}<input id="tq" placeholder="Qidirish"></label>
    <div id="tList"></div>
   </div></div>`;
  const draw=()=>{const q=($('#tq').value||'').toLowerCase();
    const list=items.filter(it=>!q||(it.name||'').toLowerCase().includes(q));
    $('#tList').innerHTML=list.length?list.map(it=>{const pr=_carType==='Krossover'?((+it.price_crossover)||0):((+it.price_sedan)||(+it.price)||0);
      return `<div class="svcrow" data-catgo="${it.id}" data-name="${esc(it.name)}"><div class="ic c2" id="ci-${it.id}" style="width:44px;height:44px;margin:0;flex:none">${it.has_image?'':I('wrench',20)}</div><span class="nm">${esc(it.name)}</span><span class="pr">${pr>0?money(pr):''}</span><span style="color:var(--t3)">${I('chev',18)}</span></div>`}).join(''):'<div class="empty">Hech narsa topilmadi</div>';
    $$('#tList [data-catgo]').forEach(el=>el.onclick=()=>locationChoice(el.dataset.catgo,el.dataset.name));
    loadCats()};
  $('#ctS').onclick=()=>{_carType='Sedan';typesPageKeep()};$('#ctC').onclick=()=>{_carType='Krossover';typesPageKeep()};
  function typesPageKeep(){$('#ctS').className=_carType==='Sedan'?'on':'';$('#ctC').className=_carType==='Krossover'?'on':'';draw()}
  $('#tq').oninput=draw;draw();
}
/* xizmat turi tanlangach: xarita yoki ro'yxat (ilovadagi ServiceLocationChoiceScreen) */
function locationChoice(catId,name){
  const mastersFlow=!isNaN(+catId)&&catId!=='';
  $('#view').innerHTML=`<div class="col full" style="max-width:560px;margin:20px auto">
   <div class="pagehead"><button class="backbtn" id="bk">${I('back',18)}</button><h1>${esc(name)}</h1></div>
   <div class="card">
    <h2 class="sec" style="margin-bottom:6px">${mastersFlow?'Ustani qanday tanlaysiz?':'Servis joyini qanday tanlaysiz?'}</h2>
    <p style="color:var(--t2);font-size:12px;margin-bottom:18px">Davom etish uchun quyidagi ikki usuldan birini tanlang</p>
    <div class="svcrow" id="lc-map"><div class="ic c2" style="width:48px;height:48px;margin:0;flex:none">${I('pin',22)}</div><div style="flex:1"><b style="font-size:14px">Xarita orqali tanlash</b><br><small style="color:var(--t2)">${mastersFlow?'Servislarni xaritada ko\'ring, servisni bosib ustalarni reyting bo\'yicha tanlang':'Yaqin atrofdagi servislarni xaritada ko\'ring va eng yaqinini tanlang'}</small></div><span style="color:var(--t3)">${I('chev',18)}</span></div>
    <div class="svcrow" id="lc-list"><div class="ic c4" style="width:48px;height:48px;margin:0;flex:none">${I(mastersFlow?'users':'star',22)}</div><div style="flex:1"><b style="font-size:14px">${mastersFlow?'Ustalar ro\'yxatidan tanlash':'Ro\'yxat bo\'yicha tanlash'}</b><br><small style="color:var(--t2)">${mastersFlow?'Sizga eng yaqin ustalar birinchi, eng uzoqdagilari oxirida':'Servislar ro\'yxatidan tanlang'}</small></div><span style="color:var(--t3)">${I('chev',18)}</span></div>
   </div></div>`;
  $('#bk').onclick=()=>['evacuator','fuel','auto_service'].includes(catId)?go('home'):typesPage();
  $('#lc-map').onclick=()=>nearbyMapPage(catId||'auto_service',name);
  $('#lc-list').onclick=()=>mastersFlow?mastersPage({cat:catId,name}):categoryServicesPage(catId,name);
}
/* raqamli xizmat turi emas (evakuator/fuel/auto_service): servislar ro'yxati */
async function categoryServicesPage(catId,name){
  await getLocation();
  const r=await api(`/api/services?lat=${S.lat}&lng=${S.lng}&radius=25&category=${encodeURIComponent(catId)}`);
  const list=r.ok?r.d:[];
  $('#view').innerHTML=`<div class="col full"><div class="pagehead"><button class="backbtn" id="bk">${I('back',18)}</button><h1>${esc(name)}</h1></div>
   <div class="card">${list.length?`<div class="list">${list.map(svcRow).join('')}</div>`:'<div class="empty">Bu xizmat turi bo\'yicha hozircha servis topilmadi</div>'}</div></div>`;
  $('#bk').onclick=()=>locationChoice(catId,name);
  $$('[data-svc]').forEach(el=>el.onclick=()=>serviceDetail(+el.dataset.svc,name));
}

/* =====================================================================
   YAQIN ATROFDAKI SERVISLAR XARITASI — ilovadagi NearbyServicesMapScreen
   ===================================================================== */
async function nearbyMapPage(catId,catName,focus){
  await getLocation();
  const params=catId?`&category=${encodeURIComponent(catId)}`:'';
  const title=focus?(focus.name+' — yo\'nalish'):(catId==='evacuator'?'Yaqin atrofdagi evakuatorlar':catId==='fuel'?'Yaqin atrofdagi benzin ijrochilari':'Yaqin atrofdagi servislar');
  $('#view').innerHTML=`<div class="col full"><div class="pagehead"><button class="backbtn" id="bk">${I('back',18)}</button><h1>${esc(title)}</h1><span style="flex:1"></span><button class="btn sm o" id="nearestBtn">${I('nav',15)} Eng yaqinini tanlash</button></div>
   <div class="card"><div class="mapbox" id="map"></div></div></div>`;
  $('#bk').onclick=()=>['evacuator','fuel','auto_service'].includes(catId)?go('home'):typesPage();
  const center=[S.lat,S.lng];
  const map=makeMap($('#map'),center,13);
  L.marker(center,{icon:userIcon}).addTo(map);
  let services=[];
  if(focus){services=[focus];}
  else{const r=await api(`/api/services?lat=${S.lat}&lng=${S.lng}&radius=25${params}`);services=r.ok?r.d:[]}
  let routeLine=null;
  const dist=s=>{if(s.latitude==null||s.longitude==null)return 1e9;return Math.hypot(s.latitude-S.lat,s.longitude-S.lng)*111};
  services.forEach(s=>{if(s.latitude==null||s.longitude==null)return;
    L.marker([s.latitude,s.longitude],{icon:svcIcon}).addTo(map).on('click',async()=>{
      map.setView([s.latitude,s.longitude],14);
      if(routeLine)map.removeLayer(routeLine);
      routeLine=L.polyline(await roadRoute({lat:S.lat,lng:S.lng},{lat:s.latitude,lng:s.longitude}),{color:'#2f6bff',weight:4}).addTo(map);
      const mastersFlow=focus==null&&(!catId||catId==='auto_service'||(!isNaN(+catId)&&catId!==''));
      if(mastersFlow){const mr=await api(`/api/services/${s.id}/masters${catId&&!isNaN(+catId)?'?category='+catId:''}`);serviceMastersSheet(s,catId||'',catName||'',mr.ok?mr.d:[])}
      else serviceSheet(s);
    })});
  $('#nearestBtn').onclick=()=>{if(!services.length)return toast('Servis topilmadi');
    let best=null,bd=1e18;for(const s of services){const d=dist(s);if(d<bd){bd=d;best=s}}
    if(best){map.setView([best.latitude,best.longitude],14);toast('Eng yaqin: '+best.name)}};
  if(focus&&focus.latitude!=null){map.setView([focus.latitude,focus.longitude],14);routeLine=L.polyline(await roadRoute({lat:S.lat,lng:S.lng},{lat:focus.latitude,lng:focus.longitude}),{color:'#2f6bff',weight:4}).addTo(map)}
}
/* servis kartochkasi (bottom sheet) — ilovadagi _ServiceBottomSheet */
function serviceSheet(s){
  const callOutOnly=s.provider_type==='evacuator'||s.provider_type==='fuel';
  sheet(`<h3 style="margin-bottom:4px">${esc(s.name)}</h3>
   ${s.address?`<small style="color:var(--t2);display:flex;align-items:center;gap:5px;margin-bottom:8px">${I('pin',13)} ${esc(s.address)}</small>`:''}
   <div style="display:flex;gap:14px;font-size:12px;color:var(--t2);margin-bottom:16px">${s.rating?`<span>${stars(s.rating,12)} ${s.rating}</span>`:''}${s.distance!=null?`<span>${Number(s.distance).toFixed(1)} km</span>`:''}${s.car_model?`<span>${esc(s.car_model)}</span>`:''}</div>
   <div style="display:flex;gap:10px">
    ${s.phone?`<a class="btn o" style="width:52px;height:48px;border-radius:14px;flex:none;padding:0" href="tel:${esc(s.phone)}">${I('phone',18)}</a>`:''}
    <button class="btn w" id="sb">${callOutOnly?'Chaqirish':'Bronlash / Xizmatga yozilish'}</button>
   </div>`);
  $('#sb').onclick=()=>{closeSheet();
    if(callOutOnly)callOutSheet(s);
    else{if(!isOpenNow(s))return closedWarn(s.name);serviceDetail(s.id)}};
}
/* xaritada servis bosilganda: shu servisdagi ustalar (reyting bo'yicha) */
function serviceMastersSheet(s,catId,catName,masters){
  sheet(`<h3 style="margin-bottom:4px">${esc(s.name)}</h3>
   ${s.address?`<small style="color:var(--t2);display:flex;gap:5px;align-items:center;margin-bottom:4px">${I('pin',13)} ${esc(s.address)}</small>`:''}
   ${s.distance!=null?`<small style="color:var(--t2)">${Number(s.distance).toFixed(1)} km</small>`:''}
   <h2 class="sec" style="margin:14px 0 4px;font-size:15px">Ustani tanlang</h2>
   <small style="color:var(--t3)">Reytingi eng yuqori usta birinchi</small>
   <div style="margin-top:10px">${masters.length?masters.map((m,i)=>masterRow(m,i)).join(''):'<div class="empty">Bu servisda usta topilmadi</div>'}</div>`);
  $$('#sheet [data-master]').forEach(el=>el.onclick=()=>{const m=masters[+el.dataset.master];
    if(!isOpenNow(m))return closedWarn(m.service_name);closeSheet();masterBook(m,catName)});
}
/* usta tanlangach: xizmat turi tanlanmagan bo'lsa, avval xizmat turini tanlatadi */
async function masterBook(m,catName){
  if(!isOpenNow(m))return closedWarn(m.service_name);
  const go2=cat=>bookingPage({serviceName:m.service_name,serviceId:m.service_id,category:cat,masterId:m.master_id,masterName:m.name});
  if(catName)return go2(catName);
  const r=await api('/api/services/'+m.service_id);
  const cats=((r.ok&&r.d.categories)||[]).filter(c=>c.is_active!==false);
  if(!cats.length)return toast('Bu servisda xizmat turlari topilmadi');
  const sel=new Set();
  sheet(`<h3 style="margin-bottom:2px">${esc(m.name)}</h3><small style="color:var(--t2)">${esc(m.service_name||'')}</small>
   <h2 class="sec" style="margin:14px 0 8px;font-size:15px">Xizmat turini tanlang</h2>
   <div id="mcList"></div><button class="btn w" id="mcGo" style="margin-top:14px">Davom etish</button>`);
  const draw=()=>{$('#mcList').innerHTML=cats.map(c=>{const on=sel.has(c.category);
    return `<div class="svcrow ${on?'sel':''}" data-mc="${esc(c.category)}"><span class="cb">${on?I('check',13):''}</span><span class="nm">${esc(c.category)}</span><span class="pr">${c.price?money(c.price):''}</span></div>`}).join('');
    $$('#mcList [data-mc]').forEach(el=>el.onclick=()=>{const n=el.dataset.mc;sel.has(n)?sel.delete(n):sel.add(n);draw()})};
  draw();
  $('#mcGo').onclick=()=>{if(!sel.size)return toast('Iltimos, avval xizmat turini tanlang');closeSheet();go2([...sel].join(', '))};
}
function masterRow(m,i){return `<div class="svcrow" data-master="${i}">
  <div class="ic c2" style="width:46px;height:46px;margin:0;flex:none">${I('user',20)}</div>
  <div style="flex:1;min-width:0"><b style="font-size:13.5px">${esc(m.name)}</b><br>
   <small style="color:var(--p);font-weight:600">${esc(m.profession||'')}${m.experience_years?' · '+m.experience_years+' yil tajriba':''}</small><br>
   <small style="color:var(--t2)">${esc(m.service_name||'')}${m.distance!=null?' · '+m.distance+' km':''}</small></div>
  <div style="text-align:right"><small>${stars(m.rating||0,11)}<br><b style="font-size:12px">${m.review_count?m.rating:'—'}</b>${m.review_count?` <span style="color:var(--t3)">(${m.review_count})</span>`:''}</small></div></div>`}

/* =====================================================================
   USTA KATEGORIYASI — admin kiritgan kasblar (rasm bilan), reyting bo'yicha
   ===================================================================== */
const PIMG={};   // kasb rasmlari keshi: id -> data-URL
async function loadProfs(force){if(force||!S.profs){const r=await api('/api/professions');S.profs=r.ok?(r.d||[]):[]}return S.profs}
/* reyting yuqori kasb birinchi; ustasi yo'q kasblar oxirida */
const profRank=(a,b)=>((b.masters_count>0)-(a.masters_count>0))||((b.rating||0)-(a.rating||0))||((b.masters_count||0)-(a.masters_count||0))||String(a.name).localeCompare(String(b.name));
const profCard=p=>`<div class="pcard" data-prof="${p.id}"><div class="ic pi" ${p.has_image?`data-pimg="${p.id}"`:''}>${I('wrench',26)}</div><b>${esc(p.name)}</b><small>${p.masters_count||0} usta${p.rating>0?` · <span class="pst">★</span> ${(+p.rating).toFixed(1)}`:''}</small></div>`;
/* rasmlar ro'yxatni to'xtatmaydi: har biri alohida (lazy) yuklanadi */
async function paintProfImgs(){
  const ids=[...new Set($$('[data-pimg]').map(e=>e.dataset.pimg))];
  await Promise.all(ids.map(async id=>{
    if(!(id in PIMG)){const r=await api(`/api/professions/${id}/image`);PIMG[id]=(r.ok&&r.d&&r.d.image_url)||''}
    if(!PIMG[id])return;
    $$(`[data-pimg="${id}"]`).forEach(el=>{el.style.backgroundImage=`url(${PIMG[id]})`;el.innerHTML='';el.classList.add('img')});
  }));
}
function bindProfCards(){$$('[data-prof]').forEach(el=>el.onclick=()=>{const p=(S.profs||[]).find(x=>x.id===+el.dataset.prof);if(p)professionMastersPage(p)})}
/* ===== O'ngdan chapga bittalab almashib turadigan lenta (xizmat turlari va usta kategoriyalari) ===== */
const TICKS=[];
function stopTicks(){while(TICKS.length)clearInterval(TICKS.pop())}
function ticker(box,items,mk,after,gap=12,every=2600){
  const track=box.querySelector('.tick-track');if(!track||!items.length)return;
  track.innerHTML='';
  const L=items.length,mod=n=>((n%L)+L)%L;
  const start=Math.min(L,7);let head=0,busy=false,paused=false,last=Date.now();
  const vis=()=>Math.ceil(parseFloat(getComputedStyle(box).getPropertyValue('--n'))||5);
  const gp=()=>parseFloat(getComputedStyle(box).getPropertyValue('--g'))||gap;
  const make=(i,cls)=>{const w=document.createElement('div');w.innerHTML=mk(items[mod(i)]).trim();const el=w.firstChild;if(cls)el.classList.add(cls);return el};
  for(let k=0;k<start;k++)track.appendChild(make(k));
  after&&after();
  // dir: 1 = oldinga (o'ngdan chapga), -1 = orqaga (chapdan o'ngga)
  const step=dir=>{
    if(busy||!document.body.contains(track)||L<=vis())return;
    busy=true;last=Date.now();
    const unlock=setTimeout(()=>{busy=false},1500);
    let gone,el,enter,leave=null;
    if(dir>0){
      gone=track.firstElementChild;
      el=make(head+start,'');track.appendChild(el);head=mod(head+1);
      after&&after();
      enter=track.children[vis()];          // o'ng tomondan ko'rinadigan joyga kirib keladigan karta
      enter.classList.add('tin');
      const dist=gone.getBoundingClientRect().width+gp();
      gone.classList.add('tout');
      track.style.transition='transform .7s cubic-bezier(.65,0,.35,1)';
      track.style.transform=`translateX(-${dist}px)`;
    }else{
      gone=track.lastElementChild;
      el=make(head-1,'tin');track.insertBefore(el,track.firstChild);head=mod(head-1);
      after&&after();
      enter=el;
      const dist=el.getBoundingClientRect().width+gp();
      track.style.transition='none';track.style.transform=`translateX(-${dist}px)`;void track.offsetWidth;
      leave=track.children[vis()];          // o'ng chetdan chiqib ketadigan karta
      leave.classList.add('tout');
      track.style.transition='transform .7s cubic-bezier(.65,0,.35,1)';
      track.style.transform='translateX(0)';
    }
    setTimeout(()=>{gone.remove();track.style.transition='none';track.style.transform='';enter.classList.remove('tin');if(leave)leave.classList.remove('tout');busy=false;clearTimeout(unlock)},740);
  };
  if(L<=start&&L<=vis())return;
  const id=setInterval(()=>{
    if(!document.body.contains(track)){clearInterval(id);return}
    if(paused||document.hidden||Date.now()-last<every-100)return;
    step(1);
  },every);
  TICKS.push(id);
  // sichqoncha ustida to'xtaydi
  box.onmouseenter=()=>paused=true;
  box.onmouseleave=()=>paused=false;
  // qo'l (touch) yoki sichqoncha bilan sudrash: chapga - keyingisi, o'ngga - oldingisi
  let x0=null,dragged=false;
  const end=x=>{
    if(x0===null)return;
    const dx=x-x0;x0=null;
    dragged=Math.abs(dx)>10;setTimeout(()=>dragged=false,0);
    if(Math.abs(dx)>40)step(dx<0?1:-1);
    last=Date.now();
  };
  box.onpointerdown=e=>{if(e.pointerType==='mouse'&&e.button!==0)return;x0=e.clientX;paused=true};
  box.onpointerup=e=>{end(e.clientX);if(e.pointerType!=='mouse')setTimeout(()=>paused=false,2500)};
  box.onpointercancel=()=>{x0=null};
  box.onpointerleave=e=>{if(e.pointerType==='mouse'){end(e.clientX);paused=false}};
  box.ondragstart=e=>e.preventDefault();
  if(box._clk)box.removeEventListener('click',box._clk,true);
  box._clk=e=>{if(dragged){e.stopImmediatePropagation();e.preventDefault()}};
  box.addEventListener('click',box._clk,true);
}
const cntOf=o=>+(o.orders_count||o.order_count||o.total_orders||o.orders||0)||0;
function drawProfHome(){
  const box=$('#profRow');if(!box)return;
  stopTicks();
  const top=[...(S.profs||[])].sort((a,b)=>(cntOf(b)-cntOf(a))||profRank(a,b)).slice(0,15);
  if(!top.length){$('#profCard').style.display='none';return}
  $('#profAll').onclick=()=>go('profs');
  ticker(box,top,profCard,paintProfImgs);
  box.onclick=e=>{const c=e.target.closest('[data-prof]');if(!c)return;const p=(S.profs||[]).find(x=>x.id===+c.dataset.prof);if(p)professionMastersPage(p)};
}
/* Xizmat turlari: eng ko'p buyurtma qilingan 15 tasi */
const SIMG={};
async function paintSvcImgs(){
  const ids=[...new Set($$('[data-simg]').map(e=>e.dataset.simg))];
  await Promise.all(ids.map(async id=>{
    if(!(id in SIMG)){const r=await api(`/api/service-types/${id}/image`);SIMG[id]=(r.ok&&r.d&&r.d.image_url)||''}
    if(!SIMG[id])return;
    $$(`[data-simg="${id}"]`).forEach(el=>{el.style.backgroundImage=`url(${SIMG[id]})`;el.innerHTML='';el.classList.add('img')});
  }));
}
const svcCard=c=>{const pr=(+c.price_sedan)||(+c.price)||0;return `<div class="pcard" data-svc2="${esc(c.id)}" data-name="${esc(c.name)}"><div class="ic pi c2" ${(c.has_image&&!isNaN(+c.id))?`data-simg="${esc(c.id)}"`:''}>${I('wrench',26)}</div><b>${esc(c.name)}</b><small>${pr>0?money(pr)+' dan':'Xizmat'}</small></div>`};
async function drawSvcHome(){
  const box=$('#svcRow');if(!box)return;
  const items=S.cats.filter(c=>!['evacuator','fuel','auto_service'].includes(c.id));
  if(!items.length){$('#svcCard').style.display='none';return}
  const top=items.map((c,i)=>[c,i]).sort((a,b)=>(cntOf(b[0])-cntOf(a[0]))||(a[1]-b[1])).map(x=>x[0]).slice(0,15);
  $('#svcAll').onclick=()=>go('types');
  ticker(box,top,svcCard,paintSvcImgs);
  box.onclick=e=>{const c=e.target.closest('[data-svc2]');if(c)locationChoice(c.dataset.svc2,c.dataset.name)};
}
/* "Barchasi": barcha kasblar (bosh sahifadagi 5 tadan tashqari ham) */
async function professionsPage(){
  await loadProfs(true);
  const all=[...(S.profs||[])].sort(profRank);
  $('#view').innerHTML=`<div class="col full"><div class="pagehead"><button class="backbtn" data-p="home">${I('back',18)}</button><h1>Usta kategoriyasi</h1></div>
   <div class="card">${all.length?`<div class="profgrid">${all.map(profCard).join('')}</div>`:'<div class="empty">Hozircha kasblar mavjud emas</div>'}</div></div>`;
  bindProfCards();paintProfImgs();
}
/* Saralash: yaqinlik / reyting / ikkalasi birgalikda (o'rinlar yig'indisi bo'yicha) */
function sortMasters(list,byDist,byRate){
  const D=(x,y)=>(x.distance??1e9)-(y.distance??1e9);
  const R=(x,y)=>((y.rating||0)-(x.rating||0))||((y.review_count||0)-(x.review_count||0));
  const a=[...list];
  if(byDist&&byRate){
    const rd=new Map([...a].sort(D).map((m,i)=>[m,i])),rr=new Map([...a].sort(R).map((m,i)=>[m,i]));
    return a.sort((x,y)=>((rd.get(x)+rr.get(x))-(rd.get(y)+rr.get(y)))||D(x,y)||R(x,y));
  }
  return a.sort(byRate?(x,y)=>R(x,y)||D(x,y):(x,y)=>D(x,y)||R(x,y));
}
/* Kasb tanlandi: shu kasbdagi ustalar ro'yxati */
async function professionMastersPage(prof){
  killMaps();stopChat();
  $('#view').innerHTML=`<div class="col full"><div class="pagehead"><button class="backbtn" id="bk">${I('back',18)}</button><h1>${esc(prof.name)}</h1></div><div class="card"><div class="empty">Yuklanmoqda...</div></div></div>`;
  $('#bk').onclick=()=>go('home');
  await getLocation();
  const r=await api(`/api/masters?lat=${S.lat}&lng=${S.lng}&profession_id=${prof.id}`);
  const list=r.ok?(r.d||[]):[];
  let byDist=true,byRate=false,vis=[];
  $('#view').innerHTML=`<div class="col full"><div class="pagehead"><button class="backbtn" id="bk">${I('back',18)}</button><h1>${esc(prof.name)}</h1></div>
   <div class="card">
    <div class="sortbar"><small>Saralash:</small><div class="chips" id="sortChips"><span class="chip ci on" data-s="d">${I('pin',13)} Yaqinligi</span><span class="chip ci" data-s="r">${I('star',13)} Reytingi</span></div></div>
    <p class="sorthint" id="sortHint"></p>
    <div id="mList"></div></div></div>`;
  $('#bk').onclick=()=>go('home');
  const hint=()=>$('#sortHint').textContent=byDist&&byRate?'Yaqinlik va reyting birgalikda hisobga olinadi':byRate?'Reytingi eng yuqori usta birinchi':'Sizga eng yaqin usta birinchi';
  const draw=()=>{
    vis=sortMasters(list,byDist,byRate);hint();
    $('#mList').innerHTML=vis.length?vis.map((m,i)=>masterRow(m,i)).join(''):'<div class="empty">Bu kasbda hozircha ustalar mavjud emas</div>';
    $$('#mList [data-master]').forEach(el=>el.onclick=()=>masterServicesPage(vis[+el.dataset.master],prof));
  };
  /* ikkalasini ham tanlash mumkin; kamida bittasi doim yoniq turadi */
  $$('#sortChips .chip').forEach(c=>c.onclick=()=>{
    const k=c.dataset.s;
    if(k==='d'){if(byDist&&!byRate)return;byDist=!byDist}else{if(byRate&&!byDist)return;byRate=!byRate}
    c.classList.toggle('on',k==='d'?byDist:byRate);draw()});
  draw();
}
/* Usta tanlandi: aynan shu ustadagi xizmatlar -> tanlab buyurtma berish */
async function masterServicesPage(m,prof){
  if(!isOpenNow(m))return closedWarn(m.service_name);
  killMaps();
  $('#view').innerHTML='<div class="empty full">Yuklanmoqda...</div>';
  const r=await api(`/api/masters/${m.master_id}/services?service_id=${m.service_id}`);
  const list=r.ok?(r.d||[]):[];
  const sel=new Set();
  $('#view').innerHTML=`<div class="col full" style="max-width:640px;margin:0 auto">
   <div class="pagehead"><button class="backbtn" id="bk">${I('back',18)}</button><h1 style="font-size:18px">${esc(m.name)}</h1></div>
   <div class="card">
    <div style="display:flex;gap:12px;align-items:center;margin-bottom:14px"><div class="ic c2" style="width:54px;height:54px;margin:0;flex:none">${I('user',24)}</div>
     <div style="min-width:0"><b style="font-size:15px">${esc(m.name)}</b><br><small style="color:var(--p);font-weight:600">${esc(m.profession||prof.name)}${m.experience_years?' · '+m.experience_years+' yil tajriba':''}</small><br>
     <small style="color:var(--t2)">${esc(m.service_name||'')}${m.distance!=null?' · '+m.distance+' km':''}</small></div></div>
    <div style="display:flex;gap:8px;align-items:center;font-size:13px">${stars(m.rating||0,14)} <b>${m.review_count?m.rating:'—'}</b>${m.review_count?`<span style="color:var(--t2)">(${m.review_count} ta baho)</span>`:''}</div>
   </div>
   <div class="card"><h2 class="sec">Ustaning xizmatlari</h2><div id="msList"></div>
    <div id="msTotal"></div>
    <button class="btn w" id="msGo" style="margin-top:14px">Buyurtma berish</button></div></div>`;
  $('#bk').onclick=()=>professionMastersPage(prof);
  const draw=()=>{
    $('#msList').innerHTML=list.length?list.map(c=>{const on=sel.has(c.category);
      return `<div class="svcrow ${on?'sel':''}" data-ms="${esc(c.category)}"><span class="cb">${on?I('check',13):''}</span><span class="nm">${esc(c.category)}</span><span class="pr">${c.price?money(c.price):''}</span></div>`}).join(''):'<div class="empty">Bu ustada hozircha xizmatlar yo\'q</div>';
    const sum=list.filter(c=>sel.has(c.category)).reduce((t,c)=>t+(+c.price||0),0);
    $('#msTotal').innerHTML=sum>0?`<div class="row"><span>Jami</span><b>${money(sum)}</b></div>`:'';
    $$('#msList [data-ms]').forEach(el=>el.onclick=()=>{const n=el.dataset.ms;sel.has(n)?sel.delete(n):sel.add(n);draw()});
  };
  draw();
  $('#msGo').onclick=()=>{
    if(!sel.size)return toast('Iltimos, avval xizmat turini tanlang');
    bookingPage({serviceName:m.service_name,serviceId:m.service_id,category:[...sel].join(', '),masterId:m.master_id,masterName:m.name});
  };
}

/* =====================================================================
   USTALAR — ilovadagi PopularServicesScreen / CategoryMastersScreen
   ===================================================================== */
async function mastersPage(arg){
  await getLocation();killMaps();
  const cat=arg&&arg.cat,q=arg&&arg.query;
  const r=await api(`/api/masters?lat=${S.lat}&lng=${S.lng}${cat?'&category='+encodeURIComponent(cat):''}`);
  let list=r.ok?r.d:[];
  if(q)list=list.filter(m=>JSON.stringify(m).toLowerCase().includes(q.toLowerCase()));
  list=[...list].sort((a,b)=>((a.distance??1e9)-(b.distance??1e9))||((b.rating||0)-(a.rating||0)));
  const profs=[...new Set(list.map(m=>m.profession).filter(Boolean))].sort();
  let prof=null;
  $('#view').innerHTML=`<div class="col full"><div class="pagehead"><button class="backbtn" data-p="home">${I('back',18)}</button><h1>${cat&&arg.name?esc(arg.name):'Ustalar kategoriya bo\'yicha'}</h1></div>
   <div class="card">
    <div class="chips" id="profChips" style="margin-bottom:14px">${profs.length?`<span class="chip on" data-pf="">Barchasi</span>`+profs.map(p=>`<span class="chip" data-pf="${esc(p)}">${esc(p)}</span>`).join(''):''}</div>
    <div id="mList"></div></div></div>`;
  const draw=()=>{const vis=prof?list.filter(m=>m.profession===prof):list;
    $('#mList').innerHTML=vis.length?vis.map((m,i)=>masterRow(m,i)).join(''):'<div class="empty">Hozircha ustalar mavjud emas</div>';
    $$('#mList [data-master]').forEach(el=>el.onclick=()=>masterBook(vis[+el.dataset.master],arg&&arg.name))};
  $$('#profChips .chip').forEach(c=>c.onclick=()=>{prof=c.dataset.pf||null;$$('#profChips .chip').forEach(x=>x.classList.toggle('on',x===c));draw()});
  draw();
}

/* =====================================================================
   SERVIS DETALI — ilovadagi ServiceDetailScreen (xizmat tanlash, baholar)
   ===================================================================== */
async function serviceDetail(id,catName){
  killMaps();
  const r=await api('/api/services/'+id);if(!r.ok){toast('Servis topilmadi');return go('home')}
  const s=r.d;
  const selected=new Set();if(catName)s.categories.filter(c=>c.is_active&&c.category===catName).forEach(c=>selected.add(c.category));
  const callOutOnly=s.provider_type==='evacuator'||s.provider_type==='fuel';
  const logo=(s.logo_url&&String(s.logo_url).startsWith('data:'))?`<div style="width:92px;height:92px;border-radius:50%;background:#e5eeff url(${s.logo_url}) center/contain no-repeat;margin:0 auto"></div>`:`<div style="width:92px;height:92px;border-radius:50%;background:#e5eeff;display:grid;place-items:center;color:var(--p);margin:0 auto">${I('wrench',38)}</div>`;
  $('#view').innerHTML=`<div class="col full" style="max-width:640px;margin:0 auto">
   <div class="pagehead"><button class="backbtn" data-p="home">${I('back',18)}</button><h1 style="font-size:18px">${esc(s.name)}</h1></div>
   <div class="card">
    <div style="text-align:center;margin-bottom:14px">${logo}
     <h2 style="justify-content:center;font-size:19px;margin-top:12px">${esc(s.name)}</h2>
     <div style="display:flex;gap:8px;justify-content:center;align-items:center;margin-top:6px;font-size:13px">${stars(s.rating||0,15)} <b>${s.rating||0}</b> <span style="color:var(--t2)">(${s.review_count||0} ta baho)</span></div>
    </div>
    <div class="row"><span>Manzil</span><b style="text-align:right">${esc(s.address||'—')}</b></div>
    <div class="row"><span>Telefon</span><a href="tel:${esc(s.phone||'')}" style="color:var(--p);font-weight:700">${esc(s.phone||'—')}</a></div>
    <div class="row"><span>Ish vaqti</span><b>${esc(s.working_hours||'Belgilanmagan')}${s.day_off?', dam: '+esc(s.day_off):''}</b></div>
    ${s.car_model?`<div class="row"><span>Mashina</span><b>${esc(s.car_model)}</b></div>`:''}
    ${s.latitude&&s.longitude?`<button class="btn o w" style="margin-top:12px" id="showMap">${I('pin',15)} Xaritada ko'rish</button>`:''}
   </div>
   <div class="card"><h2 class="sec">Xizmatlar</h2><div id="catList"></div></div>
   ${(s.reviews||[]).length?`<div class="card"><h2 class="sec">Fikrlar</h2>${s.reviews.slice(0,10).map(rv=>`<div style="border-bottom:1px solid var(--b);padding:10px 0"><div style="display:flex;justify-content:space-between"><b style="font-size:13px">${esc(rv.user_name||'Mijoz')}</b>${stars(rv.rating,13)}</div>${rv.comment?`<p style="font-size:12.5px;color:var(--t2);margin-top:4px;line-height:1.5">${esc(rv.comment)}</p>`:''}</div>`).join('')}</div>`:''}
   <button class="btn w" id="orderBtn" style="position:sticky;bottom:16px">${callOutOnly?'Chaqirish':'Buyurtma berish'}</button>
  </div>`;
  const drawCats=()=>{$('#catList').innerHTML=s.categories.length?s.categories.map(c=>{const act=c.is_active!==false;const sel=selected.has(c.category);
    return `<div class="svcrow ${sel?'sel':''} ${act?'':'dis'}" data-cat="${esc(c.category)}"><span class="cb">${sel?I('check',13):''}</span><span class="nm" style="${act?'':'color:var(--t3)'}">${esc(c.category)}</span><span class="pr">${c.price?money(c.price):''}</span></div>`}).join(''):'<div class="empty">Xizmatlar ro\'yxati bo\'sh</div>';
    $$('#catList [data-cat]').forEach(el=>el.onclick=()=>{const n=el.dataset.cat;selected.has(n)?selected.delete(n):selected.add(n);drawCats()})};
  drawCats();
  $('#showMap')&&($('#showMap').onclick=()=>nearbyMapPage(null,null,{id:s.id,name:s.name,address:s.address,latitude:s.latitude,longitude:s.longitude,provider_type:s.provider_type}));
  $('#orderBtn').onclick=()=>{
    if(callOutOnly)return callOutSheet(s);
    if(!isOpenNow(s))return closedWarn(s.name);
    if(!selected.size)return toast('Iltimos, avval xizmat turini tanlang');
    bookingPage({serviceName:s.name,serviceId:s.id,category:[...selected].join(', ')})};
}

/* =====================================================================
   BUYURTMA BERISH — ilovadagi OrderBookingScreen
   ===================================================================== */
async function bookingPage(o){
  if(!need())return;
  let loc=null;const locBox=()=>$('#locSt');
  const checkLoc=async()=>{locBox().innerHTML='Joylashuv aniqlanmoqda...';loc=await requireLocation();
    locBox().innerHTML=loc?`<span style="color:var(--ok);display:flex;gap:6px;align-items:center">${I('check',15)} Joylashuv aniqlandi</span>`:`<span style="color:var(--er)">Joylashuv o'chiq — buyurtma uchun majburiy. <a id="rl2" style="cursor:pointer;text-decoration:underline">Qayta urinish</a></span>`;
    const rl=$('#rl2');rl&&(rl.onclick=checkLoc)};
  let orderType='now',sched=null;
  $('#view').innerHTML=`<div class="col full" style="max-width:560px;margin:0 auto">
   <div class="pagehead"><button class="backbtn" data-p="home">${I('back',18)}</button><h1>Buyurtma berish</h1></div>
   <div class="card">
    <div id="locSt" style="font-size:12.5px;color:var(--t2);margin-bottom:16px"></div>
    <div class="row"><span>Servis</span><b>${esc(o.serviceName)}</b></div>
    ${o.masterName?`<div class="row"><span>Usta</span><b>${esc(o.masterName)}</b></div>`:''}
    <div class="row"><span>Xizmat</span><b style="text-align:right;max-width:60%">${esc(o.category)}</b></div>
    <div class="seg" style="margin:16px 0"><button id="tNow" class="on">Hozir borish</button><button id="tSch">Bron qilish</button></div>
    <div id="schBox" style="display:none" class="field"><label>Bron sanasi va vaqti</label><input id="schIn" type="datetime-local"></div>
    <div class="field" style="margin-top:14px"><label>Qo'limcha izoh (ixtiyoriy)</label><textarea id="note" rows="3" placeholder="Izoh qoldiring..."></textarea></div>
    <button class="btn w" id="submitBtn">Buyurtmani tasdiqlash</button>
   </div></div>`;
  checkLoc();
  $('#tNow').onclick=()=>{orderType='now';$('#tNow').className='on';$('#tSch').className='';$('#schBox').style.display='none'};
  $('#tSch').onclick=()=>{orderType='scheduled';$('#tSch').className='on';$('#tNow').className='';$('#schBox').style.display='block'};
  $('#submitBtn').onclick=async()=>{
    if(orderType==='scheduled'){const v=$('#schIn').value;if(!v)return toast('Bron uchun sana va vaqtni tanlang');sched=new Date(v).toISOString()}
    if(!loc){await checkLoc();if(!loc)return toast('Buyurtma berish uchun joylashuvni yoqish shart')}
    if(!await ensureCar())return;
    const btn=$('#submitBtn');btn.disabled=true;btn.textContent='Yuborilmoqda...';
    const r=await api('/api/orders?user_id='+S.uid,{m:'POST',b:{service_id:o.serviceId,master_id:o.masterId||undefined,category:o.category,description:$('#note').value.trim()||undefined,user_latitude:S.lat,user_longitude:S.lng,order_type:orderType,scheduled_at:sched||undefined}});
    btn.disabled=false;btn.textContent='Buyurtmani tasdiqlash';
    if(!r.ok)return toast(r.msg||'Buyurtma yaratilmadi');
    toast('Buyurtma yuborildi');orderDetailPage(r.d.id)};
}

/* =====================================================================
   EVAKUATOR / BENZIN CHAQIRISH — ilovadagi _CallOutRequestSheet
   ===================================================================== */
async function callOutList(kind){
  await getLocation();
  const r=await api(`/api/services?lat=${S.lat}&lng=${S.lng}&radius=50&category=${kind}`);
  const list=r.ok?r.d:[];
  const title=kind==='fuel'?'Benzin ijrochilari':'Evakuatorlar';
  $('#view').innerHTML=`<div class="col full"><div class="pagehead"><button class="backbtn" data-p="home">${I('back',18)}</button><h1>Yaqin atrofdagi ${title.toLowerCase()}</h1></div>
   <div class="card">${list.length?`<div class="list">${list.map(svcRow).join('')}</div>`:`<div class="empty">Hozircha faol (onlayn) ${title.toLowerCase()} yo'q</div>`}</div></div>`;
  $$('[data-svc]').forEach(el=>el.onclick=async()=>{const s=list.find(x=>x.id===+el.dataset.svc);callOutSheet(s)});
}
async function callOutSheet(s){
  if(!need())return;
  await loadPricing();await getLocation();
  const isFuel=s.provider_type==='fuel';
  let fuelType=null,isUrgent=null;
  const ft=(S.pricing&&S.pricing.fuel_types)||[];
  const total=()=>{if(!S.pricing)return null;
    if(isFuel){if(!fuelType)return null;const l=parseFloat($('#cl').value);if(!(l>0))return null;return (S.pricing.fuel_delivery_fee||0)+l*((ft.find(f=>f.id===fuelType)||{}).price_per_liter||0)}
    return S.pricing.evacuator_price||null};
  const drawTotal=()=>{const t=total();$('#totV').textContent=t!=null?money(t):'—';$('#cfBtn').disabled=!(t!=null&&isUrgent!=null&&fuelType||(!isFuel&&t!=null&&isUrgent!=null))};
  sheet(`<h3 style="margin-bottom:2px">${isFuel?'Benzin chaqirish':'Evakuator chaqirish'}</h3>
   <small style="color:var(--t2)">${esc(s.name)}</small>
   ${isFuel?`<div class="field" style="margin-top:14px"><label>Necha litr kerak?</label><input id="cl" type="number" value="10" min="1"></div>
   <div class="field"><label>Benzin turini tanlang</label><div class="chips" id="ftChips">${ft.map(f=>`<span class="chip" data-ft="${f.id}">${esc(f.label)} · ${money(f.price_per_liter)}/l</span>`).join('')}</div></div>`:''}
   <div class="row"><span>${isFuel?'Yetkazib berish + benzin narxi':'Chaqiruv narxi'}</span><b id="totV" style="color:var(--p)">—</b></div>
   <div class="field" style="margin-top:12px"><label>Chaqiruv turi</label>
    <div class="urg"><div id="uY" style="background:#ffecec;color:var(--er)">${I('zap',16)} Shoshilinch</div><div id="uN" style="background:#dcf7e6;color:var(--ok)">${I('check',16)} Shoshilinch emas</div></div></div>
   <button class="btn w" id="cfBtn" disabled>Chaqirishni tasdiqlash</button>`);
  if(isFuel){$('#cl').oninput=drawTotal;
    $$('#ftChips .chip').forEach(c=>c.onclick=()=>{fuelType=c.dataset.ft;$$('#ftChips .chip').forEach(x=>x.classList.toggle('on',x===c));drawTotal()})}
  $('#uY').onclick=()=>{isUrgent=true;$('#uY').style.cssText='background:var(--er);color:#fff';$('#uN').style.cssText='background:#dcf7e6;color:var(--ok)';drawTotal()};
  $('#uN').onclick=()=>{isUrgent=false;$('#uN').style.cssText='background:var(--ok);color:#fff';$('#uY').style.cssText='background:#ffecec;color:var(--er)';drawTotal()};
  drawTotal();
  $('#cfBtn').onclick=async()=>{
    if(!S.locOK){const l=await requireLocation();if(!l)return toast('Joylashuv yoqilishi shart')}
    if(!await ensureCar())return;
    const b={service_id:s.id,category:s.provider_type,user_latitude:S.lat,user_longitude:S.lng,order_type:'now',is_urgent:isUrgent};
    if(isFuel){b.liters=parseFloat($('#cl').value);b.fuel_type=fuelType}
    const r=await api('/api/orders?user_id='+S.uid,{m:'POST',b});
    if(!r.ok)return toast(r.msg||'Chaqiruv yuborilmadi');
    closeSheet();toast('Chaqiruv yuborildi');orderDetailPage(r.d.id)};
}

/* =====================================================================
   BUYURTMALARIM + DETAL + CHAT + BAHOLASH
   ===================================================================== */
const STINF={pending:['Kutilmoqda','w'],accepted:['Qabul qilindi','n'],on_way:['Yo\'lda','n'],arrived:['Yetib keldi',''],completed:['Yakunlandi',''],cancelled:['Bekor qilindi','x']};
async function ordersPage(){
  if(!need())return $('#view').innerHTML='<div class="empty full">Avval tizimga kiring</div>';
  const r=await api('/api/orders?user_id='+S.uid);const list=r.ok?r.d:[];
  $('#view').innerHTML=`<div class="col full"><div class="pagehead"><h1>Buyurtmalarim</h1></div>
   <div class="card">${list.length?`<div class="list">${list.map(o=>{const st=STINF[o.status]||[o.status,'n'];return `<div data-ord="${o.id}"><div class="thumb">${I('file',20)}</div><span style="flex:1"><b>#${o.id} ${esc(o.service_name||'')}</b><small>${esc(o.category||'')} · ${fmtDT(o.created_at)}</small></span><span class="tag ${st[1]}">${st[0]}</span></div>`}).join('')}</div>`:'<div class="empty">Hozircha buyurtmalar yo\'q</div>'}</div></div>`;
  $$('[data-ord]').forEach(el=>el.onclick=()=>orderDetailPage(+el.dataset.ord));
}
async function orderDetailPage(id){
  stopChat();killMaps();
  const r=await api('/api/orders/'+id);if(!r.ok)return toast('Buyurtma topilmadi'),go('orders');
  const o=r.d;const st=STINF[o.status]||[o.status,'n'];
  const drv=(o.driver_location&&o.status==='accepted')?o.driver_location:null;
  $('#view').innerHTML=`<div class="col full" style="max-width:640px;margin:0 auto">
   <div class="pagehead"><button class="backbtn" data-p="orders">${I('back',18)}</button><h1>Buyurtma #${o.id}</h1></div>
   <div class="card">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><span style="color:var(--t2);font-size:12.5px">Buyurtma holati</span><span class="tag ${st[1]}">${st[0]}</span></div>
    <div class="row"><span>Servis</span><b>${esc(o.service?.name||'—')}</b></div>
    ${o.master?`<div class="row"><span>Usta</span><b>${esc(o.master.name)}</b></div>`:''}
    <div class="row"><span>Xizmat</span><b style="text-align:right">${esc(o.category||'—')}</b></div>
    <div class="row"><span>Manzil</span><b style="text-align:right">${esc(o.service?.address||'—')}</b></div>
    ${o.price?`<div class="row"><span>Narx</span><b style="color:var(--ok)">${money(o.price)}</b></div>`:''}
    ${o.liters?`<div class="row"><span>Benzin</span><b>${o.liters} l · ${esc(o.fuel_type||'')}</b></div>`:''}
    ${o.description?`<div class="row"><span>Izoh</span><b style="text-align:right">${esc(o.description)}</b></div>`:''}
   </div>
   ${drv?`<div class="card"><h2 class="sec">Haydovchi joylashuvi</h2><div class="mapbox sm" id="map"></div></div>`:''}
   <div style="display:flex;flex-direction:column;gap:10px">
    ${drv?`<button class="btn o" id="trackBtn">${I('pin',16)} Xaritada kuzatish</button>`:''}
    ${(!drv&&o.status==='accepted'&&o.service?.latitude)?`<button class="btn o" id="dirBtn">${I('nav',16)} Servisga yo'nalish</button>`:''}
    <button class="btn" id="chatBtn">${I('chat',16)} Chat</button>
    ${o.status==='completed'?`<button class="btn" id="revBtn">${I('star',16)} Baholash</button>`:''}
   </div></div>`;
  if(drv){const map=makeMap($('#map'),[drv.lat,drv.lng],14);L.marker([drv.lat,drv.lng],{icon:drvIcon}).addTo(map);
    if(o.user_latitude){L.marker([o.user_latitude,o.user_longitude],{icon:userIcon}).addTo(map);roadRoute({lat:drv.lat,lng:drv.lng},{lat:o.user_latitude,lng:o.user_longitude}).then(p=>L.polyline(p,{color:'#2f6bff',weight:4}).addTo(map))}}
  $('#trackBtn')&&($('#trackBtn').onclick=()=>{killMaps();$('#view').innerHTML=`<div class="col full"><div class="pagehead"><button class="backbtn" id="bk">${I('back',18)}</button><h1>Kuzatish</h1></div><div class="card"><div class="mapbox" id="map"></div></div></div>`;$('#bk').onclick=()=>orderDetailPage(id);
    const map=makeMap($('#map'),[drv.lat,drv.lng],14);const mk=()=>L.marker([drv.lat,drv.lng],{icon:drvIcon}).addTo(map);mk();
    if(o.user_latitude){L.marker([o.user_latitude,o.user_longitude],{icon:userIcon}).addTo(map);roadRoute({lat:drv.lat,lng:drv.lng},{lat:o.user_latitude,lng:o.user_longitude}).then(p=>L.polyline(p,{color:'#2f6bff',weight:4}).addTo(map))}});
  $('#dirBtn')&&($('#dirBtn').onclick=()=>nearbyMapPage(null,null,{id:o.service.id,name:o.service.name,address:o.service.address,latitude:o.service.latitude,longitude:o.service.longitude}));
  $('#chatBtn').onclick=()=>chatPage(id,o.service?.name||'Chat');
  $('#revBtn')&&($('#revBtn').onclick=()=>reviewModal(o));
}
function reviewModal(o){let rating=5;
  modal(`<h3>Servisni baholang</h3><div style="display:flex;gap:8px;justify-content:center;margin:14px 0" id="rvStars">${[1,2,3,4,5].map(i=>`<span data-r="${i}" style="cursor:pointer;color:#ffb020"><svg width="34" height="34" viewBox="0 0 24 24" fill="currentColor">${P.star}</svg></span>`).join('')}</div>
  <div class="field"><label>Izoh (ixtiyoriy)</label><textarea id="rvTxt" rows="3"></textarea></div>
  <button class="btn w" id="rvSend">Yuborish</button>`);
  const paint=()=>$$('#rvStars span').forEach(sp=>sp.style.opacity=+sp.dataset.r<=rating?1:.3);
  $$('#rvStars span').forEach(sp=>sp.onclick=()=>{rating=+sp.dataset.r;paint()});paint();
  $('#rvSend').onclick=async()=>{const r=await api('/api/reviews?user_id='+S.uid,{m:'POST',b:{service_id:o.service.id,order_id:o.id,rating,comment:$('#rvTxt').value.trim()||undefined}});
    if(!r.ok)return toast(r.msg||'Xatolik');closeModal();toast('Rahmat! Bahongiz qabul qilindi.');window.rvReload&&rvReload()};
}
async function chatPage(orderId,name){
  if(!need())return;
  $('#view').innerHTML=`<div class="col full" style="max-width:640px;margin:0 auto;height:calc(100vh - 160px);display:flex">
   <div class="card" style="flex:1;display:flex;flex-direction:column;min-height:0">
    <div class="pagehead" style="margin-bottom:10px"><button class="backbtn" id="bk">${I('back',18)}</button><h1 style="font-size:17px">${esc(name)}</h1></div>
    <div class="chat" id="ch" style="flex:1;min-height:0"></div>
    <div style="display:flex;gap:8px"><input id="cm" placeholder="Xabar yozing..." style="flex:1;border:1px solid var(--b);border-radius:14px;padding:11px 14px;outline:0;min-width:0"><button class="btn" id="cb" style="padding:11px 16px">${I('send',16)}</button></div>
   </div></div>`;
  $('#bk').onclick=()=>orderDetailPage(orderId);
  const draw=async()=>{const r=await api('/api/chat/'+orderId);const l=r.ok?r.d:[];
    $('#ch').innerHTML=l.map(m=>`<div class="msg ${String(m.sender_id)===String(S.uid)?'me':''}"><b style="font-size:10.5px;opacity:.7;display:block">${esc(m.sender_name||'')}</b>${esc(m.message)}</div>`).join('');
    $('#ch').scrollTop=1e6};
  await draw();CHAT_TIMER=setInterval(draw,3000);
  const send=async()=>{const t=$('#cm').value.trim();if(!t)return;$('#cm').value='';
    await api('/api/chat',{m:'POST',b:{order_id:orderId,sender_id:+S.uid,message:t}});draw()};
  $('#cb').onclick=send;$('#cm').onkeydown=e=>{if(e.key==='Enter')send()};
}

/* =====================================================================
   MASHINALARIM / SEVIMLILAR / TARIX
   ===================================================================== */
async function carsPage(){
  if(!need())return $('#view').innerHTML='<div class="empty full">Avval tizimga kiring</div>';
  const r=await api('/api/cars?user_id='+S.uid);const list=r.ok?r.d:[];
  $('#view').innerHTML=`<div class="col full"><div class="pagehead"><h1>Mashinalarim</h1><span style="flex:1"></span><button class="btn sm" id="addC">${I('plus',14)} Mashina qo'shish</button></div>
   <div class="card">${list.length?`<div class="list">${list.map(c=>`<div><div class="thumb">${I('car',20)}</div><span style="flex:1"><b>${esc(c.model)}</b><small>${[c.year,c.color,c.plate_number].filter(Boolean).join(' · ')} ${c.fuel_type?'· '+esc(c.fuel_type):''}</small></span>${c.is_primary?'<span class="tag n">Asosiy</span>':''}</div>`).join('')}</div>`:'<div class="empty">Hozircha mashina qo\'shilmagan — pastdagi tugma orqali qo\'shing</div>'}</div></div>`;
  $('#addC').onclick=()=>addCarSheet().then(ok=>ok&&carsPage());
}
async function historyPage(){
  if(!need())return $('#view').innerHTML='<div class="empty full">Avval tizimga kiring</div>';
  const r=await api('/api/orders?user_id='+S.uid);const list=(r.ok?r.d:[]).slice().sort((a,b)=>(b.created_at||'').localeCompare(a.created_at||''));
  $('#view').innerHTML=`<div class="col full"><div class="pagehead"><h1>Buyurtmalar tarixi</h1></div>
   <div class="card">${list.length?`<div class="list">${list.map(o=>{const st=STINF[o.status]||[o.status,'n'];return `<div data-ord="${o.id}"><div class="thumb">${I('file',20)}</div><span style="flex:1"><b>#${o.id} ${esc(o.service_name||'')}</b><small>${esc(o.category||'')} · ${fmtDT(o.created_at)}</small></span><span class="tag ${st[1]}">${st[0]}</span></div>`}).join('')}</div>`:'<div class="empty">Hozircha buyurtmalar tarixi yo\'q</div>'}</div></div>`;
  $$('[data-ord]').forEach(el=>el.onclick=()=>orderDetailPage(+el.dataset.ord));
}

/* =====================================================================
   BILDIRISHNOMALAR
   ===================================================================== */
async function notifsPage(){
  if(!need())return $('#view').innerHTML='<div class="empty full">Avval tizimga kiring</div>';
  const r=await api('/api/notifications?user_id='+S.uid);const list=r.ok?r.d:[];
  $('#view').innerHTML=`<div class="col full"><div class="pagehead"><h1>Bildirishnomalar</h1><span style="flex:1"></span>${list.length?`<button class="btn sm o" id="rdAll">Barchasini o'qish</button>`:''}</div>
   <div class="card">${list.length?`<div class="list">${list.map(n=>`<div class="${n.is_read?'':'notifrow unread'}" data-nid="${n.id}" data-rid="${n.related_id}"><div class="thumb">${I('bell',18)}</div><span style="flex:1"><b>${esc(n.title)}</b><small>${esc(n.message)} · ${fmtDT(n.created_at)}</small></span></div>`).join('')}</div>`:'<div class="empty">Hozircha bildirishnoma yo\'q</div>'}</div></div>`;
  $('#rdAll')&&($('#rdAll').onclick=async()=>{await api('/api/notifications/read-all?user_id='+S.uid,{m:'PUT'});S.unread=0;drawNav();notifsPage()});
  $$('[data-nid]').forEach(el=>el.onclick=async()=>{await api(`/api/notifications/${el.dataset.nid}/read`,{m:'PUT'});unread();
    if(el.dataset.rid)orderDetailPage(+el.dataset.rid);else notifsPage()});
}

/* =====================================================================
   PREMIUM SERVIS — ilovadagi PremiumServiceScreen
   ===================================================================== */
function premiumPage(){
  const OP='+998770907394';
  const step=(n,ic,t,d,last)=>`<div style="display:flex;gap:12px;margin-bottom:${last?'0':'18px'}"><div style="width:38px;height:38px;border-radius:50%;background:#e5eeff;color:var(--p);display:grid;place-items:center;flex:none">${I(ic,17)}</div><div><b style="font-size:13px">${n}-bosqich: ${t}</b><p style="font-size:12px;color:var(--t2);margin-top:3px;line-height:1.5">${d}</p></div></div>`;
  $('#view').innerHTML=`<div class="col full" style="max-width:620px;margin:0 auto">
   <div class="pagehead"><button class="backbtn" data-p="home">${I('back',18)}</button><h1>Premium servis</h1></div>
   <div class="card" style="text-align:center;padding:26px">
    <div style="width:80px;height:80px;border-radius:50%;background:linear-gradient(135deg,#2f6bff,#5b9bff);display:grid;place-items:center;color:#fff;margin:0 auto 14px;box-shadow:0 14px 30px rgba(47,107,255,.35)">${I('crown',36)}</div>
    <h2 style="justify-content:center;font-size:18px">Premium servis nima?</h2>
   </div>
   <div class="card">
    ${step(1,'car','Mashinani olib ketamiz',"Siz ko'rsatgan manzilga borib, mashinangizni o'z vaqtida olib ketamiz — siz shu yerda kutib turishingiz shart emas.")}
    ${step(2,'wrench','Servisga yetkazamiz va ta\'mirlatamiz',"Mashinangizni tanlangan yoki eng mos avtoservislardan biriga olib borib, kerakli ta'mirlash ishlarini bajartiramiz.")}
    ${step(3,'home','Joyiga qaytarib qo\'yamiz',"Ta'mirlash tugagach, mashinangizni qaytadan siz ko'rsatgan manzilga olib borib qo'yamiz — to'liq 'eshikdan-eshikkacha' xizmat.",true)}
   </div>
   <div class="card" style="text-align:center">
    <h2 style="justify-content:center;font-size:15px">Premium servis operatori</h2>
    <p style="font-size:12.5px;color:var(--t2);margin:8px 0 14px;line-height:1.5">Buyurtma berish, mashinangizni olib ketish vaqtini va servisni tanlash uchun operatorimizga qo'ng'iroq qiling</p>
    <div style="font-size:21px;font-weight:800;color:var(--p);letter-spacing:.5px;margin-bottom:16px">${OP}</div>
    <a class="btn w" href="tel:${OP}">${I('phone',16)} Qo'ng'iroq qilish</a>
   </div></div>`;
}

/* =====================================================================
   MOYKA / ZAPRAVKA MANZILLARI — ilovadagi PartnerLocationsScreen
   ===================================================================== */
async function locationsPage(type,title){
  await getLocation();
  $('#view').innerHTML=`<div class="col full"><div class="pagehead"><button class="backbtn" data-p="home">${I('back',18)}</button><h1>${esc(title)}</h1></div>
   <div class="card"><div class="mapbox" id="map"></div></div></div>`;
  const r=await api(`/api/locations?location_type=${type}`);const list=r.ok?r.d:[];
  const map=makeMap($('#map'),[S.lat,S.lng],12);
  if(!list.length)toast('Hozircha xaritada manzil qo\'shilmagan');
  list.forEach(l=>{if(l.latitude==null)return;
    L.marker([l.latitude,l.longitude],{icon:svcIcon}).addTo(map).on('click',()=>{
      sheet(`<h3 style="margin-bottom:4px">${esc(l.name)}</h3><small style="color:var(--t2);display:flex;gap:5px;align-items:center;margin-bottom:16px">${I('pin',13)} ${esc(l.address||'')}</small>
      <a class="btn w" target="_blank" href="https://www.google.com/maps/search/?api=1&query=${l.latitude},${l.longitude}">${I('nav',16)} Yo'nalishni ko'rish</a>`)})});
}

/* =====================================================================
   PROFIL — tahrirlash, parol, akkauntni o'chirish, chiqish
   ===================================================================== */
async function profilePage(){
  if(!S.token)return $('#view').innerHTML=`<div class="col full" style="max-width:420px;margin:30px auto"><div class="card" style="text-align:center;padding:30px"><h2 style="justify-content:center;margin-bottom:16px">Profil</h2><button class="btn" id="li">Tizimga kirish</button></div></div>`,$('#li').onclick=()=>loginScreen();
  const r=await api('/api/users/me?phone='+encodeURIComponent(S.phone||''));
  $('#view').innerHTML=`<div class="col full" style="max-width:560px;margin:0 auto">
   <div class="card" style="text-align:center;padding:24px">
    <div style="width:84px;height:84px;border-radius:50%;background:linear-gradient(135deg,#d7e6ff,#e9f1ff);display:grid;place-items:center;color:var(--p);margin:0 auto 12px">${I('user',36)}</div>
    <h2 style="justify-content:center;font-size:19px">${esc(S.name||'Foydalanuvchi')}</h2>
    <p style="color:var(--t2);font-size:12.5px;margin-top:4px">${esc(S.phone||'')}</p>
   </div>
   <div class="card">
    <div class="svcrow" id="pEdit"><div class="ic c2" style="width:42px;height:42px;margin:0;flex:none">${I('user',19)}</div><span class="nm">Profilni tahrirlash</span><span style="color:var(--t3)">${I('chev',18)}</span></div>
    <div class="svcrow" id="pPass"><div class="ic c2" style="width:42px;height:42px;margin:0;flex:none">${I('lock',19)}</div><span class="nm">Parolni o'zgartirish</span><span style="color:var(--t3)">${I('chev',18)}</span></div>
    <div class="svcrow" id="pHist"><div class="ic c2" style="width:42px;height:42px;margin:0;flex:none">${I('clock',19)}</div><span class="nm">Buyurtmalar tarixi</span><span style="color:var(--t3)">${I('chev',18)}</span></div>
   </div>
   <button class="btn w dng" id="lo">Chiqish</button>
   <p style="text-align:center;margin-top:12px"><a id="del" style="color:var(--t3);font-size:12px;cursor:pointer;font-weight:600">Akkauntni o'chirish</a></p>
  </div>`;
  $('#lo').onclick=logout;
  $('#pEdit').onclick=()=>{modal(`<h3>Profilni tahrirlash</h3><div class="field"><label>Ism va familiya</label><input id="en" value="${esc(S.name||'')}"></div><button class="btn w" id="es">Saqlash</button>`);
    $('#es').onclick=async()=>{const nm=$('#en').value.trim();if(!nm)return toast('Ismingizni kiriting');
      const r=await api(`/api/users/me?phone=${encodeURIComponent(S.phone)}&name=${encodeURIComponent(nm)}`,{m:'PUT'});
      if(!r.ok)return toast(r.msg||'Saqlanmadi');S.name=nm;localStorage.setItem('user_name',nm);closeModal();drawNav();toast('Profil yangilandi');profilePage()}};
  $('#pPass').onclick=()=>{modal(`<h3>Parolni o'zgartirish</h3><div class="field"><label>Joriy parol</label><input id="p1" type="password"></div><div class="field"><label>Yangi parol</label><input id="p2" type="password"></div><div class="field"><label>Yangi parolni tasdiqlang</label><input id="p3" type="password"></div><button class="btn w" id="ps">Saqlash</button>`);
    $('#ps').onclick=async()=>{if($('#p2').value.length<6)return toast('Yangi parol kamida 6 ta belgi');if($('#p2').value!==$('#p3').value)return toast('Parollar mos kelmadi');
      const r=await api('/api/change-password',{m:'POST',b:{user_id:+S.uid,old_password:$('#p1').value,new_password:$('#p2').value}});
      if(!r.ok)return toast(r.msg||'Parol o\'zgartirilmadi');closeModal();toast('Parol muvaffaqiyatli o\'zgartirildi')}};
  $('#pHist').onclick=historyPage;
  $('#del').onclick=()=>{modal(`<h3>Akkauntni o'chirish</h3><p style="font-size:12.5px;color:var(--er);background:#ffecec;border-radius:12px;padding:12px;line-height:1.5;margin-bottom:14px">Bu amalni ortga qaytarib bo'lmaydi. Profilingiz, mashinalaringiz, buyurtmalar, sharhlar va chat yozishmalaringiz bazadan butunlay o'chiriladi.</p>
   <div class="field"><label>Parolingizni tasdiqlang</label><input id="dp" type="password"></div><button class="btn w dng" id="ds">Akkauntni butunlay o'chirish</button>`);
    $('#ds').onclick=async()=>{if(!confirm('Ishonchingiz komilmi? Bu amalni ortga qaytarib bo\'lmaydi.'))return;
      const r=await api('/api/delete-account',{m:'POST',b:{user_id:+S.uid,password:$('#dp').value}});
      if(!r.ok)return toast(r.msg||'Akkaunt o\'chirilmadi');closeModal();logout();toast('Akkauntingiz o\'chirildi')}};
}


/* =====================================================================
   AI YORDAMCHI — alohida bo'lim (matn, ovozli xabar, rasm)
   Claude kaliti: AI.key ga yoziladi (frontendda ishlaydi); bo'sh bo'lsa backend orqali
   ===================================================================== */
P.help='<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1.1.9-1.1 1.6M12 17h.01"/>';P.chat2='<path d="M4 5h16v11H9l-5 4z"/>';P.mic='<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>';
P.image='<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="m21 16-5-5-8 9"/>';
P.stop='<rect x="6" y="6" width="12" height="12" rx="2.5" fill="currentColor"/>';
P.trash='<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>';
const AI={
  key:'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',                 // <-- Claude API kalitini shu yerga yozing: 'sk-ant-api03-...'  (bo'sh bo'lsa, backend orqali ishlaydi)
  model:'claude-sonnet-5-5',
  endpoint:API+'/api/ai/chat',   // zaxira: kalit bo'sh bo'lsa, backenddagi endpoint ishlatiladi
  phone:'+998 77 090 73 94'
};
const AI_SYS=`Siz Gofix — online avtoservis ilovasining AI yordamchisisiz. Foydalanuvchi mashina muammosini yozma, ovozli (matnga aylantirilgan) yoki rasm orqali aytadi.
Javobingizda qisqa va tushunarli qilib bering:
1) ehtimoliy sabablar (eng ehtimolidan boshlab),
2) o'zi tekshirishi mumkin bo'lgan oddiy qadamlar,
3) xavf darajasi — agar haydashni davom ettirish xavfli bo'lsa, buni aniq va birinchi bo'lib ayting (masalan: tormoz, qizib ketish, moy bosimi),
4) qaysi turdagi ustaga yoki xizmatga murojaat qilish kerak — kerak bo'lsa ilovadagi "Xizmat turlari" yoki "Ustalar" bo'limidan buyurtma berishni tavsiya qiling.
Foydalanuvchi qaysi tilda yozsa (o'zbek lotin yoki rus), o'sha tilda javob bering. Aniq tashxis qo'ya olmasangiz, buni ochiq ayting va bitta aniqlashtiruvchi savol bering. Rasm noaniq bo'lsa, shuni ayting. Javob 150 so'zdan oshmasin, qisqa ro'yxatlardan foydalaning. Avtomobilga aloqador bo'lmagan mavzularga javob bermang.`;
const AIH=[];            // {role:'user'|'bot', text, img}
let AI_BUSY=false,AI_IMG=null,AI_REC=null;
let AI_CID=null;         // joriy suhbatning backenddagi id'si (tarix va statistika uchun)
const aiTime=v=>{if(!v)return null;const d=new Date(/Z$|[+-]\d\d:\d\d$/.test(v)?v:v+'Z');return isNaN(d)?null:d};
const aiFmt=d=>{const p=n=>String(n).padStart(2,'0');return `${p(d.getDate())}.${p(d.getMonth()+1)} ${p(d.getHours())}:${p(d.getMinutes())}`};
function aiGroup(d){if(!d)return'Oldinroq';const n=new Date(),a=new Date(n.getFullYear(),n.getMonth(),n.getDate()),b=new Date(d.getFullYear(),d.getMonth(),d.getDate());
  const k=Math.round((a-b)/864e5);return k<=0?'Bugun':k===1?'Kecha':k<7?'Oxirgi 7 kun':k<30?'Oxirgi 30 kun':'Oldinroq'}
// Asosiy chat backend orqali: suhbat saqlanadi (kirgan bo'lsa tarixda ko'rinadi) va admin statistikasiga tushadi.
async function aiBackend(messages){
  const body={messages,source:'web'};if(S.uid)body.user_id=+S.uid;if(AI_CID)body.conversation_id=AI_CID;
  let r;try{r=await fetch(AI.endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})}
  catch(e){throw new Error("Server bilan aloqa yo'q")}
  const d=await r.json().catch(()=>null);
  if(r.status===503)throw new Error('NOKEY');
  if(!r.ok||!d)throw new Error((d&&d.detail)||'AI xatolik berdi');
  if(d.conversation_id)AI_CID=d.conversation_id;
  return d.reply||'Javob olinmadi.';
}
const aiLang=()=>'uz-UZ';
const mdAI=t=>esc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').split('\n').map(l=>/^\s*[-*•]\s+/.test(l)?`<div class="li">${l.replace(/^\s*[-*•]\s+/,'')}</div>`:/^\s*\d+[.)]\s+/.test(l)?`<div class="li n">${l.trim()}</div>`:l.trim()?`<p>${l}</p>`:'').join('');
function aiMsgHTML(m){return m.role==='user'
  ?`<div class="am me">${m.img?`<img src="${m.img}" alt="">`:''}${m.text?`<span>${esc(m.text)}</span>`:''}</div>`
  :`<div class="am">${mdAI(m.text)}</div>`}
function aiBuildMessages(){
  const H=AIH.filter(m=>!m.err);
  const imgIdx=H.map((m,i)=>m.img?i:-1).filter(i=>i>=0).slice(-2);
  return H.map((m,i)=>{
    if(m.role==='bot')return{role:'assistant',content:m.text};
    const c=[];
    if(m.img&&imgIdx.includes(i))c.push({type:'image',source:{type:'base64',media_type:'image/jpeg',data:m.img.split(',')[1]}});
    c.push({type:'text',text:m.text||(m.img?'Rasmdagi muammoni tahlil qiling.':'')});
    return{role:'user',content:c}});
}
async function askAI(msgs,sys){
  const messages=msgs||aiBuildMessages();
  if(!sys){try{return await aiBackend(messages)}catch(e){if(e.message!=='NOKEY'||!AI.key)throw e}}
  let r;
  if(AI.key){   // to'g'ridan-to'g'ri Claude API (frontenddan)
    try{r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'Content-Type':'application/json','x-api-key':AI.key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model:AI.model,max_tokens:1000,system:sys||AI_SYS,messages})})}
    catch(e){throw new Error("Internet bilan aloqa yo'q")}
    const d=await r.json().catch(()=>null);
    if(!r.ok){
      const msg=(d&&d.error&&d.error.message)||'';
      if(r.status===401)throw new Error("AI kaliti noto'g'ri");
      if(/credit balance/i.test(msg))throw new Error("AI hisobida mablag' tugagan");
      if(r.status===429)throw new Error("AI hozir band, birozdan so'ng urinib ko'ring");
      throw new Error(msg||'AI xatolik berdi');
    }
    return ((d.content||[]).filter(b=>b.type==='text').map(b=>b.text).join('\n').trim())||'Javob olinmadi.';
  }
  // zaxira: backend orqali
  try{r=await fetch(AI.endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:sys?messages.map((m,i)=>i?m:{role:m.role,content:sys+'\n\n'+m.content}):messages})})}
  catch(e){throw new Error("Server bilan aloqa yo'q")}
  const d=await r.json().catch(()=>null);
  if(r.status===503)throw new Error('NOKEY');
  if(!r.ok||!d)throw new Error((d&&d.detail)||'AI xatolik berdi');
  return d.reply||'Javob olinmadi.';
}
function aiResize(file){return new Promise((res,rej)=>{const fr=new FileReader();fr.onerror=rej;
  fr.onload=()=>{const im=new Image();im.onerror=rej;im.onload=()=>{const k=Math.min(1,1280/Math.max(im.width,im.height));
    const c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);
    c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.85))};im.src=fr.result};
  fr.readAsDataURL(file)})}
function aiStopRec(){if(AI_REC){try{AI_REC.stop()}catch(e){}AI_REC=null}}
function aiPage(){
  const pend=window._aiPend;window._aiPend=null;
  stopChat();AI_IMG=null;aiStopRec();
  const SRc=window.SpeechRecognition||window.webkitSpeechRecognition;
  $('#view').innerHTML=`<div class="col full" style="max-width:760px;margin:0 auto">
   <div class="pagehead" style="margin-bottom:0"><button class="backbtn" data-p="home">${I('back',18)}</button><h1>AI yordamchi</h1><span style="flex:1"></span><button class="backbtn" id="aiHist" title="Suhbatlar tarixi">${I('clock',18)}</button><button class="backbtn" id="aiClr" title="Yangi suhbat">${I('plus',18)}</button></div>
   <div class="card aichat">
    <div class="aimsgs" id="aiMsgs"></div>
    <div class="aiprev" id="aiPrev" hidden></div>
    <div class="aibar">
     <button class="aib" id="aiImgB" title="Rasm yuborish">${I('image',20)}</button>
     <button class="aib" id="aiMic" title="Ovozli xabar">${I('mic',20)}</button>
     <textarea id="aiTx" rows="1" placeholder="Muammoni yozing yoki ovoz/rasm yuboring..."></textarea>
     <button class="ai-send" id="aiGo">${I('send',17)}</button>
     <input type="file" id="aiFile" accept="image/*" hidden>
    </div>
   </div></div>`;
  const box=$('#aiMsgs'),tx=$('#aiTx');
  const scroll=()=>{box.scrollTop=box.scrollHeight};
  const draw=()=>{
    box.innerHTML=`<div class="am">Salom! Men Gofix AI yordamchisiman. Mashinangizdagi muammoni yozing, ovozli xabar yuboring yoki rasmga olib yuboring — sabablarini va nima qilish kerakligini tushuntirib beraman.</div>`
      +(AIH.length?'':`<div class="aichips">${['Mashinam qizib ketdi','Dvigatel g\'alati ovoz chiqaryapti','Tormoz yaxshi ishlamayapti','Akkumulyator o\'tirib qoldi'].map(t=>`<span class="chip" data-q="${esc(t)}">${esc(t)}</span>`).join('')}</div>`)
      +AIH.map(aiMsgHTML).join('')+(AI_BUSY?'<div class="am typing"><i></i><i></i><i></i></div>':'');
    $$('#aiMsgs [data-q]').forEach(el=>el.onclick=()=>send(el.dataset.q));
    scroll()};
  const prev=()=>{const pv=$('#aiPrev');pv.hidden=!AI_IMG;pv.innerHTML=AI_IMG?`<div class="pvi"><img src="${AI_IMG}" alt=""><button id="aiRmI" aria-label="O'chirish">${I('x',13)}</button></div>`:'';
    const rm=$('#aiRmI');rm&&(rm.onclick=()=>{AI_IMG=null;prev()})};
  async function send(text){
    if(AI_BUSY)return;aiStopRec();
    const t=(text??tx.value).trim();if(!t&&!AI_IMG)return;
    AIH.push({role:'user',text:t,img:AI_IMG});AI_IMG=null;tx.value='';tx.style.height='';prev();
    AI_BUSY=true;$('#aiGo').disabled=true;draw();
    try{const reply=await askAI();AIH.push({role:'bot',text:reply})}
    catch(e){
      const m=e.message==='NOKEY'?`AI yordamchi hali ulanmagan. Hozircha operatorga qo'ng'iroq qiling: ${AI.phone}`:`Javob olib bo'lmadi: ${e.message}`;
      AIH.push({role:'bot',text:m,err:true});
    }
    AI_BUSY=false;if($('#aiGo')){$('#aiGo').disabled=false;draw()}
  }
  $('#aiGo').onclick=()=>send();
  tx.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send()}};
  tx.oninput=()=>{tx.style.height='auto';tx.style.height=Math.min(tx.scrollHeight,120)+'px'};
  $('#aiImgB').onclick=()=>$('#aiFile').click();
  $('#aiFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
    try{AI_IMG=await aiResize(f);prev()}catch(err){toast('Rasmni o\'qib bo\'lmadi')}};
  const newChat=()=>{if(AI_BUSY)return;AIH.length=0;AI_CID=null;AI_IMG=null;prev();draw()};
  $('#aiClr').onclick=newChat;
  const openConv=async id=>{
    if(AI_BUSY)return;closeSheet();AI_BUSY=true;draw();
    const r=await api(`/api/ai/conversations/${id}?user_id=${S.uid}`);
    AI_BUSY=false;if(!$('#aiMsgs'))return;
    if(!r.ok||!r.d){toast("Suhbatni yuklab bo'lmadi");draw();return}
    AIH.length=0;(r.d.messages||[]).forEach(m=>AIH.push({role:m.role==='assistant'?'bot':'user',text:m.has_image?'📷 Rasm yuborilgan'+(m.text?'\n'+m.text:''):m.text}));
    AI_CID=id;AI_IMG=null;prev();draw()};
  $('#aiHist').onclick=async()=>{
    if(AI_BUSY)return;aiStopRec();
    if(!S.uid){sheet(`<div class="aihh"><h3>Suhbatlar tarixi</h3></div><div class="aihe">Suhbatlaringizni saqlash va keyin davom ettirish uchun tizimga kiring.</div><div style="text-align:center"><button class="btn" id="aiLog">Kirish</button></div>`);
      $('#aiLog').onclick=()=>{closeSheet();need()};return}
    sheet(`<div class="aihh"><h3>Suhbatlar tarixi</h3><button class="aihnew" id="aiHN">${I('plus',16)} Yangi suhbat</button></div><input class="aihq" id="aiHQ" placeholder="Suhbatlarni qidirish"><div id="aiHL"><div class="aihe">Yuklanmoqda...</div></div>`);
    $('#aiHN').onclick=()=>{closeSheet();newChat()};
    const r=await api(`/api/ai/conversations?user_id=${S.uid}`);
    if(!$('#aiHL'))return;
    if(!r.ok||!Array.isArray(r.d)){$('#aiHL').innerHTML=`<div class="aihe">Yuklab bo'lmadi</div>`;return}
    let items=r.d;
    const render=()=>{const q=($('#aiHQ').value||'').trim().toLowerCase();let last='',h='';
      items.filter(c=>!q||String(c.title).toLowerCase().includes(q)).forEach(c=>{const t=aiTime(c.updated_at),g=aiGroup(t);
        if(g!==last){last=g;h+=`<div class="aihg">${g}</div>`}
        h+=`<div class="aihi${c.id===AI_CID?' on':''}" data-id="${c.id}"><span class="aihic">${I('chat',17)}</span><div class="aiht"><b>${esc(c.title)}</b><small>${esc([c.topic,t&&aiFmt(t)].filter(Boolean).join(' • '))}</small></div><button class="aihd" data-del="${c.id}" title="O'chirish">${I('trash',16)}</button></div>`});
      $('#aiHL').innerHTML=h||`<div class="aihe">${q?'Hech narsa topilmadi':"Hali suhbatlar yo'q. AI yordamchiga savol bering — suhbatlar shu yerda saqlanadi."}</div>`;
      $$('#aiHL [data-id]').forEach(el=>el.onclick=e=>{if(!e.target.closest('[data-del]'))openConv(+el.dataset.id)});
      $$('#aiHL [data-del]').forEach(el=>el.onclick=async e=>{e.stopPropagation();if(!confirm("Suhbat tarixdan o'chirilsinmi?"))return;
        const id=+el.dataset.del,d=await api(`/api/ai/conversations/${id}?user_id=${S.uid}`,{m:'DELETE'});
        if(!d.ok)return toast("O'chirib bo'lmadi");items=items.filter(c=>c.id!==id);if(id===AI_CID)newChat();render()})};
    $('#aiHQ').oninput=render;render()};
  $('#aiMic').onclick=()=>{
    if(AI_REC){aiStopRec();return}
    if(!SRc)return toast('Bu brauzer ovozni matnga aylantirishni qo\'llamaydi (Chrome yoki Safari kerak)');
    const rec=new SRc();rec.lang=aiLang();rec.interimResults=true;rec.continuous=false;
    const base=tx.value?tx.value.trim()+' ':'';
    rec.onresult=ev=>{let tr='';for(const r of ev.results)tr+=r[0].transcript;tx.value=base+tr;tx.oninput()};
    rec.onerror=ev=>{if(ev.error==='not-allowed'||ev.error==='service-not-allowed')toast('Mikrofonga ruxsat bering');else if(ev.error!=='aborted'&&ev.error!=='no-speech')toast('Ovozni aniqlab bo\'lmadi')};
    rec.onend=()=>{AI_REC=null;const b=$('#aiMic');b&&b.classList.remove('rec');b&&(b.innerHTML=I('mic',20))};
    AI_REC=rec;$('#aiMic').classList.add('rec');$('#aiMic').innerHTML=I('stop',18);
    try{rec.start()}catch(e){AI_REC=null}
  };
  draw();
  if(pend)send(pend);
}

/* ---------- ishga tushirish ---------- */
$('#city').innerHTML=I('pin',17)+' Toshkent shahri';$('#sIc').innerHTML=I('search',17);$('#bIc').innerHTML=I('bell',20);$('#burger').innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';
(()=>{const OP='+998 77 090 73 94';
  const side=$('#side');if(side&&!$('#sidePrem')){const d=document.createElement('div');d.id='sidePrem';d.className='prem';
   d.innerHTML=`<span class="prem-ic">${I('crown',20)}</span><b>Premium obuna</b><p>Ko'proq imtiyozlar, tezroq xizmat, maxsus takliflar!</p><button type="button" id="premSub">Obuna bo'lish</button>`;
   side.insertBefore(d,$('#sidefoot'));
   $('#premSub').onclick=()=>{sheet(`<div style="text-align:center;padding:4px 0 6px"><div style="width:64px;height:64px;border-radius:50%;background:linear-gradient(135deg,#2f6bff,#5b9bff);display:grid;place-items:center;color:#fff;margin:0 auto 12px">${I('crown',30)}</div><h3 style="margin:0 0 8px">Premium obuna</h3><p style="font-size:13px;color:var(--t2);line-height:1.55;margin:0 0 16px">Bu xizmat vaqtincha ishlamayapti. To'liq ma'lumot olish uchun operator bilan bog'laning.</p><div class="row" style="justify-content:center;gap:8px"><span>Operator</span><b>${OP}</b></div><br><a class="btn w" href="tel:${OP.replace(/\s/g,'')}">${I('phone',16)} Operatorga qo'ng'iroq qilish</a></div>`);document.body.classList.remove('menu')}}})();
$('#sidefoot').innerHTML=`<div class="sup"><span class="sup-ic">${I('headset',24)}</span><div><small>Qo'llab-quvvatlash</small><b>+998 77 090 73 94</b><span>24/7</span></div></div>`;
getLocation();drawNav();unread();
if(S.token)go('home');else loginScreen();
/* =====================================================================
   KO'P BERILADIGAN SAVOLLAR + AI javob
   ===================================================================== */
const FAQ=[
 {i:'home',t:"Saytdan foydalanish",q:[
  ["Gofix nima va u qanday ishlaydi?","Gofix — online avtoservis. Siz kerakli xizmatni tanlaysiz, yaqin atrofdagi servis yoki ustani xaritada yoki ro'yxatda ko'rasiz, buyurtma berasiz va holatini (qabul qilindi, yo'lda, yetib keldi, yakunlandi) sayt ichida kuzatib borasiz."],
  ["Buyurtma berish uchun ro'yxatdan o'tish kerakmi?","Xizmatlar va servislarni ko'rish uchun kerak emas. Buyurtma berish, mashinalaringizni saqlash, xabarlar va baholash uchun telefon raqamingiz orqali kirish (SMS kod bilan) talab qilinadi."],
  ["Kerakli xizmatni qanday topaman?","Chap menyudagi «Xizmatlar» bo'limidan Sedan yoki Krossover uchun xizmat turi va narxlarni ko'ring, yoki yuqoridagi qidiruv maydoniga xizmat yoki usta nomini yozing."]]},
 {i:'file',t:"Buyurtmalar",q:[
  ["Buyurtmam holatini qayerdan ko'raman?","«Buyurtmalarim» bo'limida har bir buyurtma holati ko'rsatiladi. Buyurtma ichida usta bilan yozishish (chat) ham mumkin. Holat o'zgarsa «Xabarlar» bo'limiga bildirishnoma keladi."],
  ["Buyurtmani bekor qilsam bo'ladimi?","Buyurtma ochilgan sahifada bekor qilish imkoniyati bor bo'lsa, shu yerdan bekor qilasiz. Agar usta allaqachon yo'lga chiqqan bo'lsa, avval chat orqali kelishing yoki operatorga qo'ng'iroq qiling."],
  ["Narxlar qanday aniqlanadi?","Narx xizmat turiga va mashina turiga (Sedan yoki Krossover) bog'liq. Aniq narxlar «Xizmatlar» bo'limida ko'rsatilgan; qo'shimcha kelishuvlar usta bilan chatda hal qilinadi."]]},
 {i:'truck',t:"Maxsus xizmatlar",q:[
  ["Evakuator yoki benzinni qanday chaqiraman?","Bosh sahifadagi «Tezkor harakatlar» bo'limidan «Evakuator chaqirish» yoki «Benzin chaqirish» ni bosing, yaqin atrofdagi ijrochilar ro'yxatidan tanlang."],
  ["Avto yuvish va yoqilg'i quyish manzillarini qayerdan topaman?","Bosh sahifadagi «Qo'shimcha xizmatlar» bo'limida «Avto yuvish manzillari» va «Yoqilg\'i quyish manzillari» bor — ular xaritada va ro'yxatda ko'rsatiladi."]]},
 {i:'crown',t:"Premium va baholash",q:[
  ["Premium servis nima?","Premium servis — VIP xizmatlar va qo'shimcha imtiyozlar bo'limi. Batafsil ma'lumot va ulanish uchun «Premium servis» sahifasini oching yoki operator bilan bog'laning: +998 77 090 73 94."],
  ["Xizmatni qanday baholayman?","Buyurtmangiz «Yakunlandi» holatiga o'tgach, buyurtma sahifasida yoki «Mijozlar fikrlari» blokidagi «Fikr bildirish» tugmasi orqali 1 dan 5 gacha baho qo'yib, izoh qoldirasiz."]]}
];
const FAQ_SYS=`Siz Gofix — online avtoservis veb-saytining yordamchisisiz. Foydalanuvchining sayt haqidagi savollariga qisqa, aniq va do'stona javob bering.
Saytda bor bo'limlar: Bosh sahifa, Xizmatlar (Sedan/Krossover narxlari), Ustalar va servislar (xarita/ro'yxat, reyting), Buyurtmalarim (holat, usta bilan chat, yakunlangach baholash), Mening mashinalarim, Xabarlar, Buyurtmalar tarixi, Profil sozlamalari, Premium servis, AI yordamchi (mashina muammosini matn/ovoz/rasm bilan tahlil qiladi). Tezkor harakatlar: evakuator chaqirish, benzin chaqirish, elektr chaqirish va avto yuvishni chaqirish (telefon orqali). Moyka va zapravka manzillari bor. Kirish telefon raqam va SMS kod orqali.
Aniq narx, to'lov, bekor qilish shartlari yoki shikoyat kabi siz bilmagan narsalarni o'ylab topmang — operatorga murojaat qilishni ayting: +998 77 090 73 94 (24/7). Foydalanuvchi qaysi tilda yozsa (o'zbek lotin yoki rus), shu tilda javob bering. Javob 100 so'zdan oshmasin. Mashina nosozligi diagnostikasi so'ralsa, qisqa umumiy yo'l-yo'riq bering va batafsil tahlil uchun «AI yordamchi» bo'limini tavsiya qiling. Mavzudan tashqari savollarga javob bermang.`;
const FAQH=[];let FAQ_BUSY=false;
function faqPage(){
  stopChat();
  const groups=FAQ.map(g=>`<section class="card faqg"><h2 class="sec"><span style="display:flex;align-items:center;gap:8px"><span class="faqgi">${I(g.i,17)}</span>${g.t}</span></h2>${g.q.map(x=>`<div class="fq" data-t="${esc((x[0]+' '+x[1]).toLowerCase())}"><button type="button" class="fq-q"><span>${esc(x[0])}</span>${I('chev',18)}</button><div class="fq-a"><div><p>${esc(x[1])}</p></div></div></div>`).join('')}</section>`).join('');
  $('#view').innerHTML=`<div class="col full" style="max-width:820px;margin:0 auto">
   <div class="pagehead"><button class="backbtn" data-p="home">${I('back',18)}</button><h1>Ko'p beriladigan savollar</h1></div>
   <label class="search" style="max-width:none;margin:0">${I('search',16)}<input id="fqS" placeholder="Savollar ichidan qidirish..."></label>
   <div id="fqList" class="col">${groups}<div class="empty" id="fqNone" hidden>Hech narsa topilmadi — pastda savolingizni yozing, AI javob beradi.</div></div>
   <div class="card faqask" id="faqAsk">
    <div class="aih-top"><span class="faqbot">${I('spark',26)}</span><div><b>Savolingiz qoldimi?</b><p>Yozing — AI yordamchi javob beradi</p></div></div>
    <div class="aih-in"><input id="fqIn" placeholder="Savolingizni yozing..." maxlength="400"><button class="aih-send" id="fqGo" aria-label="Yuborish">${I('send',17)}</button></div>
    <div class="faqchips">${["Buyurtmani qanday beraman?","Qanday baholayman?","Operator bilan qanday bog'lanaman?"].map(t=>`<span class="chip" data-q="${esc(t)}">${esc(t)}</span>`).join('')}</div>
    <div class="faqlog" id="fqLog" hidden></div>
   </div></div>`;
  $$('.fq-q').forEach(b=>b.onclick=()=>b.parentElement.classList.toggle('open'));
  $('#fqS').oninput=e=>{const q=e.target.value.trim().toLowerCase();let n=0;
    $$('.fq').forEach(f=>{const ok=!q||f.dataset.t.includes(q);f.hidden=!ok;if(ok)n++;if(q&&ok)f.classList.add('open')});
    $$('.faqg').forEach(g=>g.hidden=!g.querySelector('.fq:not([hidden])'));$('#fqNone').hidden=n>0};
  const log=$('#fqLog'),inp=$('#fqIn');
  const draw=()=>{log.hidden=!FAQH.length;log.innerHTML=FAQH.map(aiMsgHTML).join('')+(FAQ_BUSY?'<div class="am typing"><i></i><i></i><i></i></div>':'');log.scrollTop=log.scrollHeight};
  async function send(text){
    const t=(text??inp.value).trim();if(!t||FAQ_BUSY)return;
    FAQH.push({role:'user',text:t});inp.value='';FAQ_BUSY=true;draw();
    log.scrollIntoView({behavior:'smooth',block:'nearest'});
    try{const m=FAQH.filter(x=>!x.err).slice(-10).map(x=>({role:x.role==='bot'?'assistant':'user',content:x.text}));
      FAQH.push({role:'bot',text:await askAI(m,FAQ_SYS)})}
    catch(e){FAQH.push({role:'bot',err:true,text:e.message==='NOKEY'?`AI hozircha ulanmagan. Operatorga qo'ng'iroq qiling: ${AI.phone}`:`Javob olib bo'lmadi: ${e.message}`})}
    FAQ_BUSY=false;if($('#fqLog')){draw();log.scrollIntoView({behavior:'smooth',block:'nearest'})}
  }
  $('#fqGo').onclick=()=>send();inp.onkeydown=e=>{if(e.key==='Enter')send()};
  $$('.faqchips [data-q]').forEach(c=>c.onclick=()=>send(c.dataset.q));
  draw();
}

/* =====================================================================
   MIJOZLAR FIKRLARI — har 3 soniyada almashadi (yon menyu + mobil bosh sahifa)
   ===================================================================== */
const RV={list:[],i:0,hold:false,t:null};
async function rvLoad(){
  let out=[];const r=await api('/api/reviews?limit=20');
  if(r.ok&&Array.isArray(r.d))out=r.d;
  if(!out.length){   // zaxira: servislar ichidagi fikrlarni yig'ish
    const s=await api(`/api/services?lat=${S.lat}&lng=${S.lng}&radius=50`);
    const L=(s.ok&&Array.isArray(s.d)?s.d:[]).filter(x=>x.review_count>0).slice(0,8);
    const D=await Promise.all(L.map(x=>api('/api/services/'+x.id)));
    D.forEach((d,k)=>{if(d.ok)(d.d.reviews||[]).forEach(v=>out.push({...v,service_name:L[k].name}))});
  }
  out=out.filter(v=>v&&v.rating&&(v.comment||'').trim()).sort((a,b)=>String(b.created_at||'').localeCompare(String(a.created_at||''))).slice(0,12);
  RV.list=out;RV.i=0;rvRender();
}
function rvBoxHTML(){return `<div class="rvhead"><b>${I('star',16)} Mijozlar fikrlari</b><span class="rvavg"></span></div><div class="rvstage"></div><div class="rvdots"></div><button type="button" class="rvadd">${I('star',15)} Fikr bildirish</button>`}
function rvRender(){
  const L=RV.list,avg=L.length?(L.reduce((a,v)=>a+(+v.rating||0),0)/L.length).toFixed(1):'';
  $$('.rvbox').forEach(b=>{
    b.querySelector('.rvavg').textContent=L.length?`${avg} · ${L.length} ta fikr`:'';
    b.querySelector('.rvstage').innerHTML=L.length?L.map((v,k)=>`<div class="rvslide ${k===RV.i?'on':''}">${stars(v.rating,14)}<p>${esc(v.comment)}</p><div class="rvwho"><span class="ava">${esc((v.user_name||'M')[0].toUpperCase())}</span><span><b>${esc(v.user_name||'Mijoz')}</b>${v.service_name?`<small>${esc(v.service_name)}</small>`:''}</span></div></div>`).join(''):`<div class="rvslide on"><p style="margin:4px 0 10px">Hozircha fikrlar yo'q. Xizmatdan foydalansangiz, birinchi bo'lib fikr bildiring!</p></div>`;
    b.querySelector('.rvdots').innerHTML=L.length>1?L.map((_,k)=>`<i data-k="${k}" class="${k===RV.i?'on':''}"></i>`).join(''):'';
    b.querySelector('.rvadd').onclick=rvAdd;
    b.querySelectorAll('.rvdots i').forEach(d=>d.onclick=()=>{RV.i=+d.dataset.k;rvPaint()});
    b.onmouseenter=b.ontouchstart=()=>RV.hold=true;b.onmouseleave=b.ontouchend=()=>RV.hold=false;
  });
}
function rvPaint(){$$('.rvbox').forEach(b=>{b.querySelectorAll('.rvslide').forEach((s,k)=>s.classList.toggle('on',k===RV.i));b.querySelectorAll('.rvdots i').forEach((d,k)=>d.classList.toggle('on',k===RV.i))})}
function rvMountHome(){const v=$('#view');if(!v||$('#rvHome'))return;const d=document.createElement('section');d.id='rvHome';d.className='card rvbox rvhome full';d.innerHTML=rvBoxHTML();v.appendChild(d);rvRender()}
async function rvAdd(){
  if(!need())return;
  const r=await api('/api/orders?user_id='+S.uid);
  const done=(r.ok?r.d:[]).filter(o=>o.status==='completed');
  const open=async id=>{const x=await api('/api/orders/'+id);if(!x.ok)return toast('Buyurtma topilmadi');closeSheet();rvModal(x.d)};
  if(done.length===1)return open(done[0].id);
  if(!done.length)return sheet(`<div style="text-align:center;padding:4px 0 6px"><h3 style="margin-bottom:8px">Fikr bildirish</h3><p style="font-size:13px;color:var(--t2);line-height:1.55;margin-bottom:16px">Baho qo'yish va fikr qoldirish uchun avval buyurtma berib, u yakunlanishi kerak. Xizmatdan so'ng shu yerda baholashingiz mumkin.</p><button class="btn w" data-p="types">Xizmat tanlash</button></div>`);
  sheet(`<h3 style="margin-bottom:12px">Qaysi buyurtmani baholaysiz?</h3>${done.map(o=>`<div class="svcrow" data-rvo="${o.id}"><div class="ic c2" style="width:40px;height:40px;margin:0">${I('file',18)}</div><span class="nm">#${o.id} ${esc(o.service_name||(o.service&&o.service.name)||'Buyurtma')}</span><span style="color:var(--t3)">${I('chev',18)}</span></div>`).join('')}`);
  $$('#sheet [data-rvo]').forEach(el=>el.onclick=()=>open(el.dataset.rvo));
}
window.rvReload=()=>rvLoad();
/* ---- "Mijozlar fikrlari" ustiga bosilganda — barcha fikrlar ---- */
async function rvAll(){
  sheet(`<h3 style="margin-bottom:12px">Mijozlar fikrlari</h3><p style="font-size:13px;color:var(--t2)">Yuklanmoqda...</p>`);
  let out=[];const r=await api('/api/reviews?limit=500');
  if(r.ok&&Array.isArray(r.d))out=r.d;
  if(!out.length)out=RV.list.slice();
  out=out.filter(v=>v&&v.rating&&(v.comment||'').trim()).sort((a,b)=>String(b.created_at||'').localeCompare(String(a.created_at||'')));
  const avg=out.length?(out.reduce((a,v)=>a+(+v.rating||0),0)/out.length).toFixed(1):'';
  const dt=v=>{const d=v.created_at?new Date(v.created_at):null;return d&&!isNaN(d)?d.toLocaleDateString('uz-UZ'):''};
  sheet(`<h3 style="margin-bottom:4px">Mijozlar fikrlari</h3>
   <p style="font-size:12px;color:var(--t2);margin-bottom:10px">${out.length?`${avg} · ${out.length} ta fikr`:''}</p>
   ${out.length?out.map(v=>`<div class="rvitem" style="border-bottom:1px solid var(--b);padding:12px 0"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="font-size:13px">${esc(v.user_name||'Mijoz')}</b>${stars(v.rating,13)}</div>${v.service_name?`<small style="color:var(--t3)">${esc(v.service_name)}</small>`:''}<p style="font-size:12.5px;color:var(--t2);margin-top:5px;line-height:1.55">${esc(v.comment)}</p>${dt(v)?`<small style="color:var(--t3)">${dt(v)}</small>`:''}</div>`).join(''):`<p style="font-size:13px;color:var(--t2)">Hozircha fikrlar yo'q.</p>`}
   <button type="button" class="btn w" id="rvAllAdd" style="margin-top:14px">${I('star',15)} Fikr bildirish</button>`);
  const b=$('#rvAllAdd');if(b)b.onclick=()=>{closeSheet();rvAdd()};
}
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('.rvbox');
  if(!b||e.target.closest('.rvadd')||e.target.closest('.rvdots'))return;
  rvAll();
});

(()=>{const side=$('#side');if(side&&!$('#sideRv')){const d=document.createElement('div');d.id='sideRv';d.className='rvbox rvside';d.innerHTML=rvBoxHTML();side.insertBefore(d,$('#sidePrem')||$('#sidefoot'));}
  RV.t=setInterval(()=>{if(RV.hold||document.hidden||RV.list.length<2)return;RV.i=(RV.i+1)%RV.list.length;rvPaint()},3000);
  rvRender();rvLoad()})();

/* ---- "Fikr bildirish" oynasi (Mijozlar fikrlari bloki uchun) ---- */
function rvModal(o){
  let rating=5;const LB=['','Yomon','Qoniqarsiz','Yaxshi','Juda yaxshi',"A'lo"];
  modal(`<h3 style="margin-bottom:4px">Fikr bildirish</h3>
   <p style="font-size:12px;color:var(--t2);margin-bottom:6px">${esc((o.service&&o.service.name)||'Servis')} · buyurtma #${o.id}</p>
   <div class="rvstars" id="rvStars">${[1,2,3,4,5].map(i=>`<button type="button" data-r="${i}" aria-label="${i} yulduz">${I('star',34)}</button>`).join('')}</div>
   <div class="rvlbl" id="rvLbl"></div>
   <div class="field"><label>Fikringiz</label><textarea id="rvTxt" rows="4" maxlength="500" placeholder="Xizmat sizga qanday yoqdi? Fikringizni yozing..."></textarea></div>
   <div style="display:flex;gap:10px"><button type="button" class="btn o" id="rvCancel" style="flex:1">Bekor qilish</button><button type="button" class="btn" id="rvSend" style="flex:1.4">Yuborish</button></div>`);
  const paint=()=>{$$('#rvStars button').forEach(b=>b.classList.toggle('on',+b.dataset.r<=rating));$('#rvLbl').textContent=LB[rating]};
  $$('#rvStars button').forEach(b=>b.onclick=()=>{rating=+b.dataset.r;paint()});paint();
  $('#rvCancel').onclick=closeModal;
  $('#rvSend').onclick=async()=>{
    const btn=$('#rvSend');btn.disabled=true;
    const r=await api('/api/reviews?user_id='+S.uid,{m:'POST',b:{service_id:o.service.id,order_id:o.id,rating,comment:$('#rvTxt').value.trim()||undefined}});
    if(!r.ok){btn.disabled=false;return toast(r.msg||'Xatolik')}
    closeModal();toast('Rahmat! Fikringiz qabul qilindi.');rvReload();
  };
}
