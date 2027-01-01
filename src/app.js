{
const CFG=__CFG__,LINKS=CFG;
const $=i=>document.getElementById(i),all=s=>document.querySelectorAll(s);

/* מערכת שעות, לפי שעון ישראל */
const DAYS=['ראשון','שני','שלישי','רביעי','חמישי','שישי'],SHORT=['א׳','ב׳','ג׳','ד׳','ה׳','ו׳'],HE={PWRLACO:'פילאקו','POWER PILACO':'כוח פילאקו',POWERLIFT:'כוח קלאסי',PILACO:'פילאטיס מכשירים',PURE:'פילאטיס מכשירים'};
const now=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Jerusalem',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));return[['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.weekday),p.hour+':'+p.minute]};
let flt='a',day=now()[0]%6;
const drawW=()=>{const t=now()[0];all('#filt button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f==flt));
$('days').innerHTML=SHORT.map((d,i)=>`<button data-d="${i}" aria-pressed="${i==day}" aria-label="יום ${DAYS[i]}">${d}</button>`).join('');
$('week').innerHTML=WEEK.map((c,i)=>`<div class="${i==day?'sel':''} ${i==t?'now':''}"><h3>${DAYS[i]}</h3>${c.filter(x=>flt=='a'||x[1]==flt).map(x=>`<a class="cls ${x[1]}" href="${LINKS.book}"><b>${x[0]}</b><span>${x[2]}</span><span class="dim">${HE[x[2]]||'כוח'}</span></a>`).join('')}</div>`).join('')};
const drawN=()=>{const[d,h]=now();for(let i=0;i<8;i++){const j=(d+i)%7,c=(WEEK[j]||[]).filter(x=>i||x[0]>h);if(!c.length)continue;const k=[...new Set(c.filter(x=>x[0]==c[0][0]).map(x=>x[1]=='s'?'כוח':'פילאטיס מכשירים'))];
$('next').innerHTML=`<b>השיעור הבא: ${i==0?'היום':i==1?'מחר':'יום '+DAYS[j]}, ${c[0][0]}</b><span>${k.join(' או ')}</span>`;return}};

/* סינון מאמרים ושיחות */
const filter=(list,key,all_)=>{let n=0;[...$(list).children].forEach(e=>{e.hidden=key!=all_&&e.dataset.t!=key&&!(list=='alist'&&e.dataset.t.split(' ').includes(key));if(!e.hidden)n++});return n};

/* נגן: הרוטינה "פתיחת בוקר" מהאפליקציה */
const R=[['הליכה במקום עדינה','מרימים את הברכיים בעדינות.',2,30],['הרמת כתפיים קלה','בישיבה, מרימים ידיים לגובה הכתפיים ומורידים לאט.',1,30],['מתיחות צוואר וכתפיים','מטים את הראש לאט לכל צד ומחזיקים, ואז מסובבים כתפיים לאחור.',1,30],['פלאנק על הברכיים','נשענים על האמות והברכיים, מחזקים את הבטן וממשיכים לנשום.',2,20]];
const S=R.flatMap(r=>Array.from({length:r[2]},(_,i)=>({n:r[0],d:r[1],sec:r[3],set:r[2]>1?`סט ${i+1} מתוך ${r[2]}.`:''})));
let pl={i:-1,run:false};const C=2*Math.PI*96,tot=()=>pl.rest?45:S[pl.i].sec;
const begin=(i,rest)=>{pl={i,rest,run:true,left:rest?45:S[i].sec};pl.end=Date.now()+pl.left*1000};
const next=()=>{if(pl.i<0)begin(0,false);else if(pl.i>=S.length-1&&!pl.rest)pl={i:S.length,run:false};else pl.rest?begin(pl.i+1,false):begin(pl.i,true)};
const drawP=()=>{let h;
if(pl.i<0)h=`<h3>פתיחת בוקר</h3><p>חמש דקות עדינות. אפשר לנסות עכשיו, כאן בעמוד.</p><ol>${R.map(r=>`<li><span>${r[0]}</span><span class="dim">${r[2]>1?r[2]+' סטים, ':''}${r[3]} שניות</span></li>`).join('')}</ol><button class="btn y" data-p="next">מתחילים</button>`;
else if(pl.i>=S.length)h=`<h3>סיימתם. כל הכבוד.</h3><p>באפליקציה אפשר לשמור את האימון ולראות את הרצף שלכם.</p><div class="row"><a class="btn y" href="${LINKS.app}">כניסה לרוטינה</a><button class="btn o" data-p="again">עוד פעם</button></div>`;
else{const x=S[pl.rest?pl.i+1:pl.i];h=`<div class="dial"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="96"/><circle class="on" id="arc" cx="100" cy="100" r="96" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-pl.left/tot())}"/></svg><b id="left" aria-live="off">${pl.left}</b></div><div><h3>${pl.rest?'מנוחה':x.n}</h3><p>${pl.rest?'הבא: '+x.n:x.d+' '+x.set}</p></div><div class="row"><button class="btn y" data-p="pause">${pl.run?'עצירה':'המשך'}</button><button class="btn o" data-p="next">${pl.rest?'דילוג על המנוחה':'הבא'}</button></div>`}
$('player').innerHTML=h};
setInterval(()=>{if(!pl.run)return;const ms=Math.max(0,pl.end-Date.now());pl.left=Math.ceil(ms/1000);if(!pl.left){next();drawP()}else if($('left')){$('left').textContent=pl.left;$('arc').setAttribute('stroke-dashoffset',C*(1-ms/1000/tot()))}},200);

/* פורום: הודעה חדשה נשמרת כממתינה לאישור */
all('form[data-forum]').forEach(f=>f.addEventListener('submit',async e=>{e.preventDefault();
const er=f.querySelector('.err'),ok=f.querySelector('.ok'),bt=f.querySelector('.btn'),d=Object.fromEntries([...new FormData(f)].map(([k,v])=>[k,v.trim()]));er.textContent=ok.textContent='';
if(d.site){ok.textContent='תודה.';return}delete d.site;if(Object.values(d).some(v=>!v)){er.textContent='צריך למלא את כל השדות.';return}
if(f.dataset.post)d.post_id=f.dataset.post;bt.disabled=true;
try{if(!CFG.url)throw 0;const r=await fetch(`${CFG.url}/rest/v1/${f.dataset.post?'forum_replies':'forum_posts'}`,{method:'POST',headers:{apikey:CFG.key,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(d)});if(!r.ok)throw 0;
const n=f.elements.name.value;f.reset();f.elements.name.value=n;ok.textContent='קיבלנו, תודה. ההודעה תעלה אחרי אישור.'}catch{er.textContent='ההודעה לא נשלחה. נסו שוב בעוד כמה דקות.'}finally{bt.disabled=false}}));
const val=i=>$(i).value.trim();

/* הודעת וואטסאפ מוכנה */
const msg=()=>{const[n,w,t,m]=['c-n','c-w','c-t','c-m'].map(val);$('wa').href=LINKS.wa+'?text='+encodeURIComponent(`היי, כאן ${n}. ${/ארגון|אונליין/.test(w)?'אשמח לשמוע פרטים':'אשמח לקבוע אימון ניסיון בפילאקו'}.\nמעניין אותי: ${w}\nנוח לי: ${t}${m?'\n'+m:''}`)};
if($('cf')){const o=new URLSearchParams(location.search).get('t')=='team'&&document.querySelector('option[data-t=team]');if(o)o.selected=true;$('wa').addEventListener('click',e=>{msg();const bad=!val('c-n');$('cerr').textContent=bad?'כתבו שם, ואז אפשר להמשיך.':'';if(bad){e.preventDefault();$('c-n').focus()}});
$('cf').addEventListener('input',()=>{msg();$('cerr').textContent=''});$('cf').addEventListener('submit',e=>{e.preventDefault();$('wa').click()});msg()}

const hd=document.querySelector('header'),menu=o=>{hd.classList.toggle('open',o);$('menu').setAttribute('aria-expanded',o);$('menu').setAttribute('aria-label',o?'סגירה':'תפריט')};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
if(b.id=='menu')menu(!hd.classList.contains('open'));
if(d.f){flt=d.f;drawW()}if(d.d){day=+d.d;drawW()}if(d.ac||d.fc){b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x==b));if(d.ac)filter('alist',d.ac,'all');else $('fnone').hidden=filter('flist',d.fc,'הכול')>0}
if(d.p){if(d.p=='next')next();if(d.p=='again')begin(0,false);if(d.p=='pause'){pl.run=!pl.run;if(pl.run)pl.end=Date.now()+pl.left*1000}drawP()}});
const bar=()=>hd.classList.toggle('solid',scrollY>40||'solid'in document.body.dataset);addEventListener('scroll',bar,{passive:true});bar();
const REVIEWS=REVIEWS_JSON;
// A different Google review on each visit, word for word from src/reviews.json
if($('review')){const v=REVIEWS[Math.floor(Math.random()*REVIEWS.length)];document.querySelector('#review blockquote').textContent=`"${v.t}"`;document.querySelector('#review .dim').textContent=v.n+', ביקורת בגוגל'}
if($('week')){const h=location.hash.slice(1);if(h=='s'||h=='p')flt=h;drawW()}if($('next'))drawN();if($('player'))drawP();

/* Visit count: page, whether the visit started here, the site it came from, phone or not.
   No cookies, no id, nothing kept in the visitor's browser. Only the studio can read the table.
   The studio opens /me/ once in each of its browsers; that leaves a mark there (localStorage nocount) and nothing is counted from it. */
const send=(path,entry,source)=>fetch(CFG.url+'/rest/v1/visits',{method:'POST',keepalive:true,headers:{apikey:CFG.key,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({path,entry,source,mobile:matchMedia('(pointer:coarse)').matches})}).catch(()=>{});
const canon=document.querySelector('link[rel=canonical]'),path=canon?new URL(canon.href).pathname:location.pathname.startsWith('/shop/')?location.pathname.toLowerCase():'',own=!!CFG.url&&!(()=>{try{return localStorage.nocount}catch{}})()&&(window.countTest||!navigator.webdriver&&['pilaco.co.il','www.pilaco.co.il'].includes(location.hostname));
const count=()=>{const nav=performance.getEntriesByType('navigation')[0];if(!own||!path||nav&&nav.type!='navigate')return;
let from='';try{from=new URL(document.referrer).hostname.replace(/^www\./,'')}catch{}
const entry=from!=location.hostname.replace(/^www\./,''),q=new URLSearchParams(location.search);
if(!entry)from='';else if(!from)from=q.get('utm_source')||(q.has('fbclid')?'facebook.com':q.has('gclid')?'google.com':'');
send(path,entry,from.toLowerCase().replace(/[^a-z0-9.-]/g,'').slice(0,80))};
/* A click on anything with data-count="shop/notify" is counted as /click/shop/notify, once per page view. */
const hit=new Set;document.addEventListener('click',e=>{const k=e.target.closest('[data-count]')?.dataset.count;if(own&&k&&!hit.has(k)){hit.add(k);send('/click/'+k,false,'')}});
count();
}
