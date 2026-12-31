/* חנות: חלונות מוצר, הודעות וואטסאפ, והקולב */
{
const wa='__WA__';
document.addEventListener('click',e=>{const o=e.target.closest('[data-open]');if(o)document.getElementById('d-'+o.dataset.open).showModal();
if(e.target.closest('[data-close]')||e.target.nodeName==='DIALOG')e.target.closest('dialog').close();
const a=e.target.closest('[data-ask]');if(a){const d=a.closest('[data-name]'),s=d.querySelector('input:checked');a.href=wa+'?text='+encodeURIComponent('היי, ראיתי בחנות באתר את "'+d.dataset.name+'"'+(s?', מידה '+s.value:'')+'. אשמח לעדכון כשזה במלאי.')}});

for(const root of document.querySelectorAll('.rail')){
const q=s=>root.querySelector(s),stage=q('.stage'),G=[...root.querySelectorAll('.g')],names=[...root.querySelectorAll('.pn p')],infos=[...root.querySelectorAll('.info')],N=G.length,calm=matchMedia('(prefers-reduced-motion:reduce)');
let W,H,x=N>>1,v=0,to=x,open=false,t=0,tv=0,sw=0,sv=0,cur=-1,hov=-1,drag=null,raf=0,last=0,moved=false;
const mod=n=>(n%N+N)%N,off=(a,i)=>mod(a-i+N/2)-N/2;
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n)),ease=a=>a*a*(3-2*a),wide=()=>W>900;
const size=()=>{W=stage.clientWidth;H=stage.clientHeight-parseFloat(getComputedStyle(stage).getPropertyValue('--ry'))-34;root.style.setProperty('--top',stage.offsetTop+68+'px');G.forEach(g=>g.style.height=g.dataset.size*H+'px');draw()};
const draw=()=>{const g0=Math.max(W*.21,132),g1=Math.max(W*.115,56);
G.forEach((g,i)=>{const u=off(x,i),a=Math.abs(u),s=Math.sign(u),on=i==cur,f=a<1?a*g0:g0+(a-1)*g1;
let X=s*f,Z=-Math.min(a,1)*90-a*14,R=-s*ease(Math.min(a,1))*(i==hov&&!open?48:66),k=1,o=1;
if(on){const h=+g.dataset.size,w=g.offsetWidth;k=1+t*(Math.min((wide()?1.24:1.02)/h,1.75,W*(wide()?.36:.84)/w)-1);if(wide())X-=t*W*.2}else{X+=s*t*W*.55;o=(1-t)*clamp((N/2-a)*3,0,1)}
g.style.transform=`translate3d(${X.toFixed(1)}px,0,${Z.toFixed(1)}px) rotateY(${R.toFixed(2)}deg) rotateZ(${(sw*(.7+(i*37%10)/22)).toFixed(2)}deg) scale(${k.toFixed(3)})`;g.style.opacity=o<.99?Math.max(o,0).toFixed(2):'';g.style.pointerEvents=t>.5&&!on?'none':''});
const c=mod(Math.round(x));if(c!=cur&&!open){cur=c;q('.op').dataset.count='shop/open/'+infos[c].dataset.id;names.forEach((n,i)=>n.hidden=i!=c);G.forEach((g,i)=>g.toggleAttribute('data-on',i==c));draw()}};
const tick=now=>{let dt=Math.min(.032,(now-last)/1000||.016);last=now;const v0=v;
if(!drag){v+=((to-x)*70-v*13)*dt;x+=v*dt}
tv+=(((open?1:0)-t)*42-tv*12)*dt;t+=tv*dt;
sv+=((v-v0)*-26-sw*60*dt-sv*2.6*dt)+(drag?-drag.v*.35*dt*60:0)*.12;sw=clamp(sw+sv*dt,-9,9);
if(!drag&&Math.abs(v)+Math.abs(to-x)<.002&&Math.abs(tv)+Math.abs((open?1:0)-t)<.002&&Math.abs(sw)+Math.abs(sv)<.05){x=to;v=0;t=open?1:0;tv=sw=sv=0;raf=0;draw();return}
draw();raf=requestAnimationFrame(tick)};
const run=()=>{if(calm.matches&&!drag){x=to;t=open?1:0;v=tv=sw=sv=0;draw();return}if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}};
const go=i=>{if(open)return;to=i;run()},near=i=>Math.round(to-off(to,i));
const room=()=>{const n=infos[cur];root.style.minHeight=open&&wide()?n.offsetTop+n.offsetHeight+36+'px':''};
const setOpen=(b,focus)=>{if(b==open)return;if(b){to=Math.round(x);v=0}open=b;root.classList.toggle('open',b);infos.forEach((n,i)=>n.hidden=!(b&&i==cur));room();G.forEach((g,i)=>g.inert=b&&i!=cur);if(focus)(b?infos[cur].querySelector('h3'):G[cur]).focus({preventScroll:true});run()};
G.forEach((g,i)=>{g.addEventListener('click',()=>{if(moved)return;if(open)setOpen(false);else if(i==cur&&Math.abs(off(x,i))<.3)q('.op').click();else go(near(i))});
g.addEventListener('focus',()=>{if(g.matches(':focus-visible'))go(near(i))});
g.addEventListener('pointerenter',e=>{if(e.pointerType=='mouse'){hov=i;run();draw()}});g.addEventListener('pointerleave',()=>{hov=-1;draw()})});
q('.op').addEventListener('click',()=>{x=to;draw();setOpen(true,true)});
root.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>go(Math.round(to)+ +b.dataset.go)));
root.querySelectorAll('.info .x').forEach(b=>b.addEventListener('click',()=>setOpen(false,true)));
root.addEventListener('keydown',e=>{if(e.key=='Escape')setOpen(false,true);if(e.target.matches('input'))return;const d={ArrowLeft:1,ArrowRight:-1}[e.key];if(d&&!open){e.preventDefault();go(Math.round(to)+d);if(e.target.matches('.g'))G[mod(to)].focus({preventScroll:true})}});
/* גרירה באצבע או בעכבר: הבגד הבא מגיע משמאל */
const px=()=>Math.max(W*.21,132);
stage.addEventListener('pointerdown',e=>{moved=false;if(open||e.button)return;drag={id:e.pointerId,x0:e.clientX,x,px:e.clientX,at:e.timeStamp,v:0,live:false}});
addEventListener('pointermove',e=>{if(!drag||e.pointerId!=drag.id)return;const dx=e.clientX-drag.x0;if(!drag.live){if(Math.abs(dx)<6)return;drag.live=moved=true;stage.classList.add('drag');run()}
const n=drag.x+dx/px(),dt=Math.max(1,e.timeStamp-drag.at)/1000;drag.v=drag.v*.6+(n-x)/dt*.4;x=n;drag.px=e.clientX;drag.at=e.timeStamp});
const drop=e=>{if(!drag||e.pointerId!=drag.id)return;const d=drag;drag=null;stage.classList.remove('drag');if(!d.live)return;v=e.type=='pointercancel'||e.timeStamp-d.at>90?0:clamp(d.v,-14,14);to=Math.round(x+v*.16);run()};
addEventListener('pointerup',drop);addEventListener('pointercancel',drop);
let wl=0;stage.addEventListener('wheel',e=>{if(open||Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;e.preventDefault();if(e.timeStamp-wl<260||Math.abs(e.deltaX)<12)return;wl=e.timeStamp;go(Math.round(to)+(e.deltaX<0?1:-1))},{passive:false});
new ResizeObserver(size).observe(stage);const ro=new ResizeObserver(room);infos.forEach(n=>ro.observe(n));size();
/* כניסה: הבגדים מחליקים למקום בפעם הראשונה שרואים את הקולב */
if(!calm.matches&&stage.getBoundingClientRect().top>innerHeight*.6){new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){o.disconnect();if(!open&&!drag&&to==N>>1){x=to-2.2;draw();run()}}},{threshold:.35}).observe(stage)}
}
}
