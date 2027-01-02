// The shop page and the hanging rail, "under construction" version: no prices, no orders. Products and rail order: src/shop.json.
// "shop": "soon" in src/config.json shows it, false hides the page, the menu link and the rail on the home page.
import fs from 'node:fs';
export const shopMode=cfg=>process.env.SHOP||cfg.shop||false;
// A group with "hidden": true stays in the file but is not built.
const load=()=>{const S=JSON.parse(fs.readFileSync('src/shop.json','utf8'));return{...S,groups:S.groups.filter(g=>!g.hidden)}};
const wordmark=()=>fs.readFileSync('src/wordmark.svg','utf8').trim();
const SIZES=['S','M','L','XL'];
const sizeset=(x,p)=>x.sizes?`<fieldset><legend>מידה</legend>${SIZES.map((s,i)=>`<label><input type="radio" name="${p}-${x.id}" value="${s}"${i==1?' checked':''}><span>${s}</span></label>`).join('')}</fieldset>`:'';
const details=(x,p,cfg,esc)=>`<p class="pr">בקרוב</p><p>${esc(x.t)}</p>${sizeset(x,p)}<a class="btn ${p=='s'?'y':'k'}" data-ask data-count="shop/notify/${x.id}" href="${esc(cfg.links.wa)}">עדכנו אותי כשזה במלאי</a><p class="sm dim">הכפתור פותח הודעת וואטסאפ מוכנה אלינו. התמונה להמחשה בלבד, והמוצר הסופי יכול להיות שונה. המחיר יפורסם כשהחנות תיפתח.</p>`;
export const railHtml=(cfg,esc,home)=>{
 const S=load(),all=S.groups.flatMap(g=>g.items),R=S.rail.map(r=>({...all.find(x=>x.id==r.id),...r}));
 const pic=(r,c,n='')=>`<img class="${c}" src="img/shop/rail/${n}${r.img}.webp" alt="" width="${r.w}" height="${r.h}" draggable="false">`;
 return `<section class="rail" id="rail" aria-label="הקולקציה של לאקו על קולב"><div class="rh">${home?`<h2>${wordmark()}</h2>`:'<h2>על הקולב</h2>'}<p>${home?`בגדי הספורט של פילאקו, בהקמה. `:''}מחליקים בין הבגדים, ולוחצים כדי לפתוח.</p></div>
<div class="stage"><i class="bar"></i><div class="scene">${R.map(r=>`<button class="g" aria-label="${esc(r.n)}, בקרוב" data-size="${r.size}" style="--ar:${r.w}/${r.h};--t:${r.depth/2}px">${pic(r,'sh','s-')}${[6,5,4,3,2,1].map(k=>pic(r,'l l'+k,'b-')).join('')}${pic(r,'l0')}</button>`).join('')}</div></div>
<div class="plate"><button class="ar" data-go="-1" aria-label="הבגד הקודם"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4l8 8-8 8"/></svg></button><div class="pn" aria-live="polite">${R.map(r=>`<p hidden><b>${esc(r.n)}</b><span>בקרוב</span></p>`).join('')}</div><button class="ar" data-go="1" aria-label="הבגד הבא"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg></button><button class="btn k op">פתיחה</button></div>
${R.map(r=>`<div class="info" data-id="${r.id}" data-name="${esc(r.n)}" hidden><button class="x">חזרה לקולב</button><h3 tabindex="-1">${esc(r.n)}</h3>${details(r,home?'h':'r',cfg,esc)}${home?'<a class="go" href="#shop">לכל החנות</a>':''}</div>`).join('')}</section>`};
export const shopBody=(cfg,esc)=>{
 const G=load().groups,wm=wordmark();
 const card=x=>`<button data-open="${x.id}" data-count="shop/open/${x.id}" aria-haspopup="dialog"><span class="im"><img src="img/shop/${x.img}.jpg" alt="${esc(x.n)}" width="900" height="1129" loading="lazy"><span class="tag">בקרוב</span></span><span class="c"><span>${esc(x.n)}</span></span><p class="dim">${esc(x.d)}</p></button>`;
 const grp=g=>`<section class="band${g.brand||g.equip?'':' tight'}" id="${g.id}"><div class="in">${g.brand?`<div class="dep-h">${wm}</div>`:g.equip?'<div class="dep-h"><h2>ציוד לבית</h2></div>':''}<h3>${esc(g.title)}</h3><div class="goods">${g.items.map(card).join('')}</div></div></section>`;
 const dlg=x=>`<dialog id="d-${x.id}" aria-labelledby="h-${x.id}" data-id="${x.id}" data-name="${esc(x.n)}"><img src="img/shop/${x.back||x.img}.jpg" alt="${esc(x.balt||(x.back?'מבט מאחור':''))}" width="900" height="1129" loading="lazy"><div><button class="x" data-close>סגירה</button><h2 id="h-${x.id}">${esc(x.n)}</h2>${details(x,'s',cfg,esc)}</div></dialog>`;
 return fs.readFileSync('src/shop.html','utf8')
  .replace('{NOTE}','<p class="soon">החנות בהקמה. התמונות להמחשה. ראיתם משהו שאהבתם? פותחים אותו ולוחצים "עדכנו אותי כשזה במלאי".</p>')
  .replace('{RAIL}',()=>railHtml(cfg,esc,false))
  .replace('{CLOTHES}',()=>G.filter(g=>g.brand).map(grp).join('')).replace('{EQUIP}',()=>G.filter(g=>!g.brand).map(grp).join(''))+G.flatMap(g=>g.items).map(dlg).join('')};
