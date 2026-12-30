// Builds the static Pilaco site into dist/. Run: node build.mjs
// Public address and path prefix: siteUrl and base in src/config.json ("https://pilaco.co.il" and "/" once the domain is connected).
import fs from 'node:fs';
// The shop files are added when the shop opens; until then the menu link is dropped.
const {shopMode,shopBody}=fs.existsSync('shop.mjs')?await import('./shop.mjs'):{shopMode:()=>false};
const cfg=JSON.parse(fs.readFileSync('src/config.json','utf8'));
const URL_=(process.env.SITE_URL||cfg.siteUrl).replace(/\/$/,''),BASE=process.env.BASE||cfg.base;if(process.env.FORUM_URL)cfg.supabaseUrl=process.env.FORUM_URL;
const read=f=>fs.readFileSync('src/'+f,'utf8'),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const TOPICS={fit:'כושר',food:'תזונה',train:'אימונים',health:'בריאות'},NEWS='מה חדש בעולם הכושר';
// New file address on every build, so a returning visitor never gets new pages with old styles.
const VER=Date.now().toString(36);
const L=cfg.links,TODAY=new Date().toISOString().slice(0,10);
const arts=fs.readdirSync('src/articles').filter(f=>f.endsWith('.json')).map(f=>JSON.parse(read('articles/'+f))).filter(a=>a.approved===true)
 .sort((a,b)=>b.date.localeCompare(a.date)||(a.order??0)-(b.order??0));
const day=d=>new Date(d).toLocaleDateString('he-IL',{timeZone:'Asia/Jerusalem',day:'numeric',month:'long',year:'numeric'});

let posts=[],reps=[],forumOk=false;
if(cfg.supabaseUrl){const get=async t=>{const r=await fetch(`${cfg.supabaseUrl}/rest/v1/${t}`,{headers:{apikey:cfg.supabaseKey}});if(!r.ok)throw new Error(t+' '+r.status);return r.json()};
 try{posts=await get('forum_posts?select=id,topic,title,body,name,created_at&order=created_at.desc&limit=500');reps=await get('forum_replies?select=id,post_id,body,name,created_at&order=created_at.asc&limit=5000');forumOk=true}
 catch(e){if(process.env.STRICT)throw e;console.warn('forum not loaded:',e.message)}}

const T=read('template.html'),view=v=>{const m=T.split(`<div data-v="${v}"`)[1];const s=m.slice(m.indexOf('>')+1);const end=s.search(/\n<div data-v=|\n<\/main>/);return s.slice(0,end).trim().replace(/<\/div>$/,'')};
const footer=T.match(/<footer>[\s\S]*<\/footer>/)[0].replace('<a href="#rutina">רוטינה</a>',m=>m+(cfg.shop||process.env.SHOP?'<a href="#shop">חנות</a>':'')),SHOP=shopMode(cfg),noShop=h=>SHOP?h:h.replace(/<a href="#shop">[^<]*<\/a>/g,''),header=noShop(T.match(/<header>[\s\S]*<\/header>/)[0]),biz=T.match(/ld\+json">(.*?)<\/script>/)[1];
const PATH={home:'',classes:'classes/',schedule:'schedule/',rutina:'rutina/',shop:'shop/',articles:'articles/',forum:'forum/',contact:'contact/',strength:'strength/',pilates:'pilates/',personal:'personal/',adults:'adults/'};
const fix=h=>h.replace(/href="#([\w-]+)"/g,(m,k)=>k in PATH?`href="${BASE}${PATH[k]}"`:m).replace(/data-l="(\w+)"/g,(m,k)=>`href="${esc(L[k])}"`).replace(/(src|srcset)="img\//g,`$1="${BASE}img/`);
const card=(a,H='h3')=>`<a href="${BASE}articles/${a.id}/"><div class="im"><img src="${BASE}img/${a.img}.jpg" alt="" loading="lazy" width="1500" height="1000"></div><span class="dim">${TOPICS[a.t]}</span><${H}>${esc(a.h)}</${H}><p>${esc(a.l)}</p></a>`;
const ld=o=>`<script type="application/ld+json">${JSON.stringify(o).replace(/</g,'\\u003c')}</script>`;
const crumbs=list=>ld({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:list.map(([n,p],i)=>({'@type':'ListItem',position:i+1,name:n,item:URL_+'/'+p}))});
// The "what's new" corner: articles with "news": true. It appears once the first one is approved.
const fresh=arts.filter(a=>a.news===true),corner=(n,H)=>`<div class="stack news" id="news"><h2>${NEWS}</h2><div class="mag even">${fresh.slice(0,n).map(a=>card(a,H)).join('')}</div></div>`;
const pages=[];
const page=(path,{title,desc,nav,body,head='',img='thumb',type='website',index=true,mod})=>{
 let hd=fix(header),ft=fix(footer).replace('פרטיות באפליקציה</a>',`פרטיות באפליקציה</a><a href="${BASE}privacy/">פרטיות ונגישות</a>`);
 if(nav!=null)hd=hd.replace(`<nav id="nav" aria-label="ראשי">`,'$&').replace(new RegExp(`(<nav[\\s\\S]*?)<a href="${BASE}${PATH[nav]}"`),`$1<a aria-current="page" href="${BASE}${PATH[nav]}"`);
 const u=`${URL_}/${path}`;
 const html=`<!DOCTYPE html>
<html lang="he" dir="rtl"><head><meta charset="utf-8">
<title>${esc(title)}</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="${esc(desc)}">
${index?`<link rel="canonical" href="${esc(u)}">`:'<meta name="robots" content="noindex">'}
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="${type}"><meta property="og:url" content="${esc(u)}"><meta property="og:image" content="${URL_}/img/${img}.jpg"><meta property="og:locale" content="he_IL"><meta property="og:site_name" content="פילאקו">
<link rel="icon" href="${BASE}img/icon.png"><link rel="apple-touch-icon" href="${BASE}img/icon.png"><meta name="theme-color" content="#0a0a0a">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+Hebrew:wdth,wght@75..100,300..900&display=swap">
<link rel="stylesheet" href="${BASE}style.css?v=${VER}">
${head}
</head><body${(nav==='articles'&&!path.match(/articles\/./))||path==='privacy/'?' data-solid':''}>
<a class="skip" href="#main">דילוג לתוכן</a>
${hd}
<main id="main">
${body}
</main>
${ft}
<script src="${BASE}schedule.js?v=${VER}"></script><script src="${BASE}app.js?v=${VER}"></script>
</body></html>
`;
 const dir='dist/'+(path.endsWith('.html')?'':path);fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.endsWith('.html')?'dist/'+path:dir+'index.html',html);
 if(index)pages.push([u,mod])};

fs.rmSync('dist',{recursive:true,force:true});fs.mkdirSync('dist');fs.cpSync('src/img','dist/img',{recursive:true});fs.copyFileSync('src/style.css','dist/style.css');fs.copyFileSync('src/schedule.js','dist/schedule.js');
fs.writeFileSync('dist/app.js',read('app.js').replace('REVIEWS_JSON',()=>JSON.stringify(JSON.parse(read('reviews.json')))).replace('__CFG__',()=>JSON.stringify({base:BASE,book:L.book,wa:L.wa,app:L.app,url:cfg.supabaseUrl,key:cfg.supabaseKey})));
fs.writeFileSync('dist/.nojekyll','');
// Google Search Console ownership file. Removing it drops the site's verification.
for(const f of ['google946d2a97bf97154d.html'])fs.writeFileSync('dist/'+f,'google-site-verification: '+f);

page('',{nav:'home',title:'פילאקו PILACO | אימוני כוח ופילאטיס מכשירים ביקנעם',desc:'האתר הרשמי של פילאקו: סטודיו בוטיק ביקנעם עילית לאימוני כוח ופילאטיס מכשירים בקבוצות קטנות. מערכת שעות, אימון ניסיון ומגזין כושר ותזונה.',head:ld(Object.assign(JSON.parse(biz),{'@id':URL_+'/#studio',url:URL_+'/',image:URL_+'/img/thumb.jpg',logo:URL_+'/img/icon.png'}))+ld({'@context':'https://schema.org','@type':'WebSite',name:'פילאקו',alternateName:['PILACO','Pilaco','סטודיו פילאקו','פילאקו יקנעם'],url:URL_+'/',inLanguage:'he',publisher:{'@id':URL_+'/#studio'}}),body:fix(view('home')).replace('id="home-a"></div>',()=>`id="home-a">${arts.slice(0,4).map(a=>card(a)).join('')}</div>`)});
page('classes/',{nav:'classes',title:'סטודיו לאימונים וכושר ביקנעם | פילאקו',desc:'סטודיו לאימונים ביקנעם עילית: אימוני כוח בקבוצות קטנות, פילאטיס על שישה מכשירי רפורמר, מסלול משולב ואימון אישי בסטודיו פילאקו ביקנעם.',body:fix(view('classes')).replace(/(schedule\/)" data-f="(\w)"/g,'$1#$2"')});
// One page per service: people search for the service and the town, and each page answers that one search.
const faqLd=q=>ld({'@context':'https://schema.org','@type':'FAQPage',mainEntity:q.map(([n,t])=>({'@type':'Question',name:n,acceptedAnswer:{'@type':'Answer',text:t}}))});
const service=(path,{title,desc,h,l,img,alt,name,body,faq,f,ft,tags})=>page(path,{nav:'classes',title,desc,img,
 head:ld({'@context':'https://schema.org','@type':'Service',name,serviceType:name,description:desc,url:`${URL_}/${path}`,areaServed:'יקנעם עילית',provider:{'@id':URL_+'/#studio','@type':'ExerciseGym',name:'פילאקו PILACO',url:URL_+'/'}})+faqLd(faq)+crumbs([['בית',''],['אימונים','classes/'],[name,path]]),
 body:`<section class="title"><nav class="crumbs" aria-label="פירורי לחם"><a href="${BASE}">בית</a> / <a href="${BASE}classes/">אימונים</a> / ${name}</nav><h1>${h}</h1><p class="lead">${l}</p><div class="row"><a class="btn y" href="${BASE}contact/">קובעים אימון ניסיון</a>${f?`<a class="btn o" href="${BASE}schedule/#${f}">${ft}</a>`:`<a class="btn o" href="tel:+972525407339">052-540-7339</a>`}</div></section><img class="cover" src="${BASE}img/${img}.jpg" alt="${alt}" width="1500" height="1000"><section class="band light"><div class="read">${body}<h2>שאלות נפוצות</h2>${faq.map(([q,a])=>`<h3>${q}</h3><p>${a}</p>`).join('')}<div class="row"><a class="btn k" href="${BASE}contact/">קובעים אימון ניסיון</a><a class="go" href="${esc(L.maps)}">109 ביקורות בגוגל, 4.9</a></div></div></section><section class="band light more"><div class="in"><h2>לקרוא לפני האימון</h2><div class="mag even">${[...arts.filter(a=>tags.includes(a.t)),...arts.filter(a=>!tags.includes(a.t))].slice(0,3).map(x=>card(x)).join('')}</div></div></section>`});
const WHERE='הצאלים 1, בניין ההסתדרות, יקנעם עילית.';
service('pilates/',{name:'פילאטיס מכשירים',title:'פילאטיס מכשירים ביקנעם | סטודיו פילאקו',desc:'פילאטיס מכשירים ביקנעם עילית: שיעורי רפורמר בקבוצה קטנה, שישה מכשירים בסטודיו נפרד, בוקר וערב. מתאים גם למתחילים. קובעים אימון ניסיון.',h:'פילאטיס מכשירים ביקנעם',l:'שיעורי רפורמר בסטודיו נפרד ושקט, עם שישה מכשירים בלבד ותשומת לב לכל תנועה.',img:'reformer',alt:'מכשיר רפורמר לפילאטיס',f:'p',ft:'שעות הפילאטיס',tags:['health','train'],
 body:`<h2>איך נראה שיעור</h2><p>עובדים על מכשיר הרפורמר, עם קפיצים שנותנים התנגדות או עזרה לפי הצורך. כל אחד על מכשיר משלו, והמאמן עובר ביניכם ומתקן תוך כדי תנועה.</p><h2>למי זה מתאים</h2><p>למי שמתחילים עכשיו ולמי שכבר מתאמנים. אם יש פציעה, מגבלה או הריון, ספרו למאמן לפני השיעור והתייעצו עם רופא.</p><h2>מתי</h2><p>שיעורי בוקר בימים ראשון עד רביעי ושישי, ושיעורי ערב בימים ראשון עד חמישי. השעות המדויקות ב<a href="${BASE}schedule/#p">מערכת השעות</a>.</p><h2>רוצים גם כוח?</h2><p>במסלול המשולב מתאמנים בפילאטיס וב<a href="${BASE}strength/">אימוני כוח</a> באותו שבוע, במנוי אחד.</p>`,
 faq:[['כמה אנשים יש בשיעור?','עד שישה, אחד על כל מכשיר רפורמר.'],['צריך ניסיון קודם?','לא. מספרים למאמן שזו הפעם הראשונה, והוא מתאים את התרגילים.'],['איפה הסטודיו?',WHERE],['איך קובעים אימון ניסיון?','משאירים כמה פרטים בעמוד צור קשר, או מתקשרים ל-052-540-7339.']]});
service('strength/',{name:'אימוני כוח',title:'אימוני כוח ביקנעם בקבוצות קטנות | סטודיו פילאקו',desc:'אימוני כוח ביקנעם עילית בקבוצות קטנות: מוט, משקולות וטכניקה, בוקר וערב, וגם אימון אישי אחד על אחד. קובעים אימון ניסיון בפילאקו.',h:'אימוני כוח ביקנעם',l:'מוט, משקולות וטכניקה בקבוצה קטנה, עם מאמן שרואה אתכם. חלופה לחדר כושר גדול.',img:'bar',alt:'מוט עם משקולות באימון כוח',f:'s',ft:'שעות אימוני הכוח',tags:['fit','train'],
 body:`<h2>איך נראה אימון</h2><p>עובדים עם מוט, משקולות ומשקל גוף. העומס עולה בהדרגה משבוע לשבוע, והדגש הוא על טכניקה ובטיחות.</p><h2>סוגי האימונים</h2><p>PWRLACO, POWER PILACO, POWERLIFT שהוא אימון הכוח הקלאסי, ואימון פונקציונאלי ביום ראשון בערב.</p><h2>אימון אישי ביקנעם</h2><p>אחד על אחד עם מאמן, לפי המטרה, הקצב והמגבלות שלכם. כל הפרטים בעמוד <a href="${BASE}personal/">אימון אישי</a>.</p><h2>מתי</h2><p>אימוני בוקר בימים ראשון עד שישי, ואימוני ערב בימים ראשון עד חמישי. השעות המדויקות ב<a href="${BASE}schedule/#s">מערכת השעות</a>.</p><h2>רוצים לשלב?</h2><p>במסלול המשולב מוסיפים <a href="${BASE}pilates/">פילאטיס מכשירים</a> באותו שבוע, במנוי אחד.</p>`,
 faq:[['מחפשים חדר כושר ביקנעם. מה שונה כאן?','בפילאקו מתאמנים בשיעור קבוע, בקבוצה קטנה ועם מאמן.'],['מתאים למי שאף פעם לא הרימו משקולות?','כן. מתחילים מטכניקה וממשקל קל, ומתקדמים בקצב שלכם.'],['איפה הסטודיו?',WHERE],['איך קובעים אימון ניסיון?','משאירים כמה פרטים בעמוד צור קשר, או מתקשרים ל-052-540-7339.']]});
service('personal/',{name:'אימון אישי',title:'אימונים אישיים ביקנעם, מאמן כושר אישי | פילאקו',desc:'אימונים אישיים ביקנעם עילית: אימון אישי אחד על אחד עם מאמן כושר, לפי המטרה והקצב שלכם, וגם אימון אישי באיגרוף קלאסי. קובעים אימון ניסיון.',h:'אימונים אישיים ביקנעם',l:'אחד על אחד עם מאמן כושר, לפי המטרה, הקצב והמגבלות שלכם.',img:'kettle',alt:'קטלבלים לאימון אישי',f:'',ft:'',tags:['fit','health'],
 body:`<h2>איך זה עובד</h2><p>מספרים למאמן מה המטרה, מה הניסיון שלכם ואם יש פציעה או מגבלה. האימון נבנה סביב זה, והמאמן איתכם לאורך כל האימון.</p><h2>למי זה מתאים</h2><p>למי שרוצים תשומת לב מלאה, למי שחוזרים להתאמן אחרי הפסקה ולמי שמעדיפים ללמוד טכניקה לפני שמצטרפים לקבוצה. אם יש בעיה רפואית, מתייעצים עם רופא לפני שמתחילים.</p><h2>אימון אישי באיגרוף קלאסי</h2><p>אפשר לקבוע גם אימון אישי באיגרוף קלאסי, אחד על אחד עם מאמן.</p><h2>אימון אישי או קבוצה קטנה?</h2><p>באימון אישי הכול סביבכם. בקבוצה קטנה מתאמנים עם עוד אנשים, בשעות קבועות ועם מאמן. אפשר לקרוא על <a href="${BASE}strength/">אימוני הכוח</a> ועל <a href="${BASE}pilates/">פילאטיס מכשירים</a> ולבחור.</p>`,
 faq:[['יש אימוני איגרוף בפילאקו?','כן, באימון אישי: איגרוף קלאסי, אחד על אחד עם מאמן.'],['צריך להיות בכושר כדי להתחיל?','לא. מתחילים מהמקום שבו אתם נמצאים.'],['איפה מתאמנים?',WHERE],['איך קובעים?','משאירים כמה פרטים בעמוד צור קשר, או מתקשרים ל-052-540-7339.']]});
service('adults/',{name:'אימונים למבוגרים',title:'אימונים למבוגרים ביקנעם, אימון אישי ואחרי פציעה | פילאקו',desc:'אימונים למבוגרים ביקנעם עילית: אימון אישי, כוח ושיווי משקל, חזרה לאימונים אחרי פציעה ושיקום, וגם ליווי אונליין מהבית. קובעים אימון ניסיון.',h:'אימונים למבוגרים ביקנעם',l:'מתמחים בעבודה עם מבוגרים ועם פציעות. אימון אישי בסטודיו או ליווי אונליין, בקצב שלכם.',img:'chair',alt:'כיסא לתרגילי קימה וישיבה',f:'',ft:'',tags:['health','fit'],
 body:`<h2>אימון אישי למבוגרים</h2><p>אחד על אחד עם מאמן. עובדים על כוח, שיווי משקל וטווח תנועה, כדי שיהיה קל יותר לקום מהכיסא, לעלות במדרגות ולסחוב קניות.</p><h2>למה דווקא כוח ושיווי משקל</h2><p>ארגון הבריאות העולמי ממליץ לבני 65 ומעלה לשלב אימוני שיווי משקל וכוח בשלושה ימים בשבוע או יותר, כדי לשמור על התפקוד ולעזור במניעת נפילות. <a href="https://www.ncbi.nlm.nih.gov/books/NBK566046/">להמלצות המלאות, באנגלית</a></p><h2>אחרי פציעה ושיקום</h2><p>את האימונים מוביל בן חיים ניסים, מאמן שיקומי. חוזרים להתאמן בהדרגה. מתחילים ממה שהגוף מאפשר היום, מתאימים כל תרגיל למגבלה ומעלים עומס רק כשמוכנים. מתחילים אחרי אישור של רופא או פיזיותרפיסט, ולפי ההנחיות שלהם. האימון לא מחליף טיפול רפואי או פיזיותרפיה.</p><h2>ליווי אונליין</h2><p>מתאמנים מהבית עם תוכנית אישית ומאמן שמלווה אתכם מרחוק. מתאים למי שקשה להם להגיע לסטודיו, או רוצים להמשיך להתאמן גם בין האימונים.</p>`,
 faq:[['אף פעם לא התאמנתי. זה מאוחר מדי?','לא. מתחילים מתרגילים פשוטים ומתקדמים בהדרגה.'],['אפשר להתאמן עם פציעה או כאב?','קודם מתייעצים עם רופא או פיזיותרפיסט. אחרי שיש אישור, מספרים למאמן מה מותר ומה לא, והוא מתאים את האימון.'],['איך קובעים אימון או ליווי אונליין?','משאירים כמה פרטים בעמוד צור קשר, או מתקשרים ל-052-540-7339.'],['איפה הסטודיו?',WHERE]]});
page('schedule/',{nav:'schedule',title:'מערכת שעות | סטודיו פילאקו יקנעם',desc:'שעות אימוני הכוח והפילאטיס בסטודיו פילאקו ביקנעם, וקישור להרשמה לשיעור.',body:fix(view('schedule'))});
page('rutina/',{nav:'rutina',title:'רוטינה, אפליקציית האימון הביתי של פילאקו',desc:'אימונים קצרים בבית עם טיימר, תוכנית אישית מהמאמן ומעקב התקדמות. אפשר לנסות רוטינת בוקר בעמוד.',body:fix(view('rutina'))});
if(SHOP){fs.copyFileSync('src/shop.css','dist/shop.css');page('shop/',{nav:'shop',index:false,img:'shop/wear',title:'חנות פילאקו',desc:'החנות של סטודיו פילאקו.',head:`<link rel="stylesheet" href="${BASE}shop.css">`,body:fix(shopBody(cfg,esc))})}
page('articles/',{nav:'articles',title:'מגזין פילאקו: כושר, תזונה, אימונים ובריאות',desc:'מאמרים קצרים וברורים על אימוני כוח, תזונה, תנועה ובריאות, מסטודיו פילאקו ביקנעם.',body:fix(view('articles')).replace('<div class="tabs" id="achips">',m=>(fresh.length?corner(3,'h3')+'<h2>כל המאמרים</h2>':'')+m).replace('id="achips"></div>',()=>`id="achips">${Object.entries({all:'הכול',...(fresh.length?{news:'מה חדש'}:{}),...TOPICS}).map(([k,v])=>`<button data-ac="${k}" aria-pressed="${k=='all'}">${v}</button>`).join('')}</div>`).replace('id="alist"></div>',()=>`id="alist">${[...arts.filter(a=>!fresh.slice(0,3).includes(a)),...fresh.slice(0,3)].map(a=>card(a,'h2').replace('<a ',`<a data-t="${a.t}${a.news===true?' news':''}" `)).join('')}</div>`)});
for(const a of arts){const more=[...arts.filter(x=>x!==a&&x.t===a.t),...arts.filter(x=>x.t!==a.t)].slice(0,3),mod=a.updated||a.date;
 page(`articles/${a.id}/`,{nav:'articles',type:'article',img:a.img,mod,title:`${a.seo||a.h} | פילאקו`,desc:a.desc||a.l,
 head:ld({'@context':'https://schema.org','@type':'Article',headline:a.h,description:a.l,image:`${URL_}/img/${a.img}.jpg`,datePublished:a.date,dateModified:mod,inLanguage:'he',keywords:(a.tags||[TOPICS[a.t]]).join(', '),author:{'@type':'Organization',name:'צוות פילאקו',url:URL_+'/'},publisher:{'@type':'Organization',name:'פילאקו',logo:{'@type':'ImageObject',url:URL_+'/img/logo-yellow.png'}},mainEntityOfPage:`${URL_}/articles/${a.id}/`})+crumbs([['בית',''],['מגזין','articles/'],[a.h,`articles/${a.id}/`]]),
 body:`<img class="cover" src="${BASE}img/${a.img}.jpg" alt="" width="1500" height="1000"><section class="band light"><article class="read"><nav class="crumbs" aria-label="פירורי לחם"><a href="${BASE}">בית</a> / <a href="${BASE}articles/">מגזין</a> / ${a.news===true?`<a href="${BASE}articles/#news">${NEWS}</a>`:TOPICS[a.t]}</nav><h1>${esc(a.h)}</h1><p class="lead">${esc(a.l)}</p><p class="sm dim">מאת צוות פילאקו, עודכן ב-<time datetime="${mod}">${day(mod)}</time></p>${a.b}${a.tags?`<p class="sm dim">${a.tags.map(t=>'#'+esc(t.replace(/ /g,'_'))).join(' ')}</p>`:''}<p>רוצים להתאמן איתנו ביקנעם? הנה <a href="${BASE}strength/">אימוני הכוח</a> ו<a href="${BASE}pilates/">שיעורי הפילאטיס</a> שלנו.</p><p class="sm dim">${a.s?'מקור: '+a.s+'. ':''}מידע כללי שאינו תחליף לייעוץ רפואי.</p><div class="row"><a class="btn k" href="${BASE}contact/">קובעים אימון ניסיון</a><a class="go" href="${BASE}forum/">יש שאלה? לפורום</a></div></article></section><section class="band light more"><div class="in"><h2>עוד במגזין</h2><div class="mag even">${more.map(x=>card(x)).join('')}</div></div></section>`})}

const cnt=n=>n==1?'<b>1</b>תגובה':`<b>${n}</b>תגובות`;
const row=p=>`<a data-t="${esc(p.topic)}" href="${BASE}forum/${p.id}/"><h2>${esc(p.title)}</h2><span class="n">${cnt(reps.filter(r=>r.post_id==p.id).length)}</span><span class="dim">${esc(p.topic)}, ${esc(p.name)}, ${day(p.created_at)}</span></a>`;
const FT=['אימונים','תזונה','בריאות','רוטינה'];
const RULES=`<p class="sm dim">כל הודעה עוברת אישור לפני שהיא עולה. היא תהיה גלויה לכולם, אז לא כותבים פרטים רפואיים אישיים או טלפון. במקרה דחוף מתקשרים למד"א, 101. <a href="${BASE}privacy/">פרטיות</a></p>`;
const hp='<label class="hp" aria-hidden="true">אתר<input name="site" tabindex="-1" autocomplete="off"></label>';
page('forum/',{nav:'forum',title:'פורום כושר, תזונה ובריאות | פילאקו',desc:'שאלות ותשובות על אימוני כוח, פילאטיס, תזונה ובריאות, בפורום של סטודיו פילאקו ביקנעם.',
 body:`<section class="title"><h1>פורום</h1><p class="lead">שואלים, עונים ולומדים אחד מהשני.</p></section><section class="band tight"><div class="in forum"><div class="stack wide"><div class="tabs" id="fchips">${['הכול',...FT].map((c,i)=>`<button data-fc="${c}" aria-pressed="${!i}">${c}</button>`).join('')}</div><div class="flist" id="flist">${posts.map(row).join('')}</div><p id="fnone"${posts.length?' hidden':''}>עוד אין כאן שיחות. אפשר לפתוח את הראשונה.</p></div><form data-forum="post"><h2>שיחה חדשה</h2><label>שם או כינוי<input name="name" maxlength="40" required></label><label>נושא<select name="topic">${FT.map(t=>`<option>${t}</option>`).join('')}</select></label><label>כותרת<input name="title" minlength="4" maxlength="90" required></label><label>השאלה שלכם<textarea name="body" minlength="5" maxlength="1500" required></textarea></label>${hp}<p class="err" role="alert"></p><p class="ok" role="status"></p><button class="btn y">שליחה לאישור</button>${RULES}</form></div></section>`});
// A link to one of our own articles inside a forum post shows as the article's headline.
const ART=/https:\/\/pilaco\.co\.il\/articles\/([a-z0-9-]+)\//g,art=id=>arts.find(a=>a.id===id);
const plain=t=>t.replace(ART,(m,id)=>art(id)?.h??m);
const linked=t=>esc(t).replace(ART,(m,id)=>art(id)?`<a class="go" href="${BASE}articles/${id}/">${esc(art(id).h)}</a>`:m);
for(const p of posts){const rs=reps.filter(r=>r.post_id==p.id);page(`forum/${p.id}/`,{nav:'forum',title:`${p.title} | פורום פילאקו`,desc:plain(p.body).slice(0,150),mod:(rs.at(-1)||p).created_at.slice(0,10),
 head:ld({'@context':'https://schema.org','@type':'DiscussionForumPosting',headline:p.title,text:plain(p.body),datePublished:p.created_at,author:{'@type':'Person',name:p.name},url:`${URL_}/forum/${p.id}/`,comment:rs.map(r=>({'@type':'Comment',text:r.body,datePublished:r.created_at,author:{'@type':'Person',name:r.name}}))}),
 body:`<section class="band first"><div class="in forum"><div class="stack wide thread"><a class="go" href="${BASE}forum/">כל השיחות</a><h1>${esc(p.title)}</h1><p class="dim">${esc(p.topic)}, ${esc(p.name)}, ${day(p.created_at)}</p><p class="pre">${linked(p.body)}</p>${rs.map(r=>`<div class="say"><b>${esc(r.name)} <span class="dim sm">${day(r.created_at)}</span></b><p>${esc(r.body)}</p></div>`).join('')}</div><form data-forum="reply" data-post="${p.id}"><h2>תגובה</h2><label>שם או כינוי<input name="name" maxlength="40" required></label><label>מה דעתכם?<textarea name="body" minlength="2" maxlength="1500" required></textarea></label>${hp}<p class="err" role="alert"></p><p class="ok" role="status"></p><button class="btn y">שליחה לאישור</button>${RULES}</form></div></section>`})}
page('contact/',{nav:'contact',title:'אימון ניסיון ויצירת קשר | סטודיו פילאקו יקנעם',desc:'קובעים אימון ניסיון בכוח או בפילאטיס מכשירים. הצאלים 1, יקנעם עילית, 052-540-7339.',body:fix(view('contact'))});
page('privacy/',{title:'פרטיות ונגישות | פילאקו',desc:'איזה מידע נשמר באתר פילאקו, ואיך פונים אלינו.',body:`<section class="band light first">${read('privacy.html').replaceAll('{BASE}',BASE)}</section>`});
page('404.html',{title:'העמוד לא נמצא | פילאקו',desc:'העמוד לא נמצא.',index:false,body:`<section class="title"><h1>העמוד לא נמצא</h1><p class="lead">אולי הקישור השתנה. אפשר להמשיך מעמוד הבית או מהמגזין.</p><div class="row"><a class="btn y" href="${BASE}">לעמוד הבית</a><a class="btn o" href="${BASE}articles/">למגזין</a></div></section>`});
fs.writeFileSync('dist/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(([u,m])=>`<url><loc>${esc(u)}</loc>${m?`<lastmod>${m}</lastmod>`:''}</url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync('dist/robots.txt',`User-agent: *\nAllow: /\nSitemap: ${URL_}/sitemap.xml\n`);
console.log(`${pages.length} pages, ${arts.length} articles, forum ${forumOk?posts.length+' posts':'not loaded'}`);
