/* ECE VİP — CHRONOS SIGNATURE GOLD. No libraries, no new exam date source. */
(()=>{
'use strict';
const root=document.getElementById('ece-chronos');if(!root)return;
const section=root.closest('#sinav-takvimi'),scene=root.querySelector('.ec-scene'),back=root.querySelector('.ec-back'),front=root.querySelector('.ec-front'),core=root.querySelector('.ec-core');
const bc=back.getContext('2d'),fc=front.getContext('2d');
const buttons=Array.from(root.querySelectorAll('[data-ec-index][data-date]')),grid=root.querySelector('.ec-grid');
if(buttons.length!==4)return;
const names=['LGS','TYT','MEB-AGS','KPSS'],dates=buttons.map(x=>x.dataset.date),days=[0,0,0,0],tau=Math.PI*2;
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
let w=1,h=1,t=0,last=0,spread=0,opened=false,fast=false,speed=1,paused=reduce.matches,visible=false,selected=-1,ax=.19,ay=.12,tx=.19,ty=.12,frameId=0;
function tick(){
 const now=Date.now();
 const pad=n=>String(n).padStart(2,'0');
 dates.forEach((d,i)=>{
  const target=Date.parse(d+'T00:00:00+03:00');
  const diff=target-now;
  const seconds=Math.max(0,Math.ceil(diff/1000));
  const remaining=Math.floor(seconds/86400);
  const h=pad(Math.floor(seconds/3600)%24),m=pad(Math.floor(seconds/60)%60),s=pad(seconds%60);
  days[i]=String(remaining);
  const button=buttons[i];
  const setText=(el,value)=>{if(el&&el.textContent!==value)el.textContent=value};
  setText(button.querySelector('strong'),days[i]);
  const isPast=diff<=0,sameDay=new Date(now+3*3600000).toISOString().slice(0,10)===d;
  setText(button.querySelector('.ec-unit'),isPast?(sameDay?'SINAV GÜNÜ':'TARİHİ GEÇTİ'):'GÜN KALDI');
  const clock=button.querySelector('.ec-live-clock');
  if(clock){clock.hidden=isPast;for(const [key,val] of [['h',h],['m',m],['s',s]])setText(clock.querySelector('[data-ec-time="'+key+'"]'),val)}
  const calendarDays=Math.ceil(diff/86400000);
  const tip=isPast?(sameDay?'Sınav günü: Belgelerinizi kontrol edin, zamanı planlayın ve sakin kalın.':'Bu sınav tarihi geçti. Sonraki sınav takvimini resmî kaynaktan takip edin.'):calendarDays<=30?'Son 30 gün: deneme analizi, yanlış tekrarları ve süre yönetimine ağırlık verin.':calendarDays<=90?'Yaklaşan dönem: düzenli deneme yapın, eksik konuları küçük hedeflerle tamamlayın.':'Geniş hazırlık dönemi: temel konuları pekiştirin, haftalık soru hedefi belirleyin.';
  setText(button.closest('.ec-exam-item')?.querySelector('.ec-exam-tip p'),tip);
 });
}
function resize(){if(!bc||!fc)return;w=Math.max(1,scene.clientWidth);h=Math.max(1,scene.clientHeight);const d=Math.min(window.devicePixelRatio||1,w<600?1.5:2);for(const c of [back,front]){c.width=Math.round(w*d);c.height=Math.round(h*d);c.getContext('2d').setTransform(d,0,0,d,0,0)}draw()}
function rot(p,x,y,z){let[a,b,c]=p;[b,c]=[b*Math.cos(x)-c*Math.sin(x),b*Math.sin(x)+c*Math.cos(x)];[a,c]=[a*Math.cos(y)+c*Math.sin(y),-a*Math.sin(y)+c*Math.cos(y)];return[a*Math.cos(z)-b*Math.sin(z),a*Math.sin(z)+b*Math.cos(z),c]}
function project(p){const [x,y,z]=rot(p,ax,ay,0),k=850/(850-z);return[w/2+x*k,h/2+y*k,z,k]}
function ring(r,width,x,y,z,spin,offset,index){
 const out=[],count=w<600?80:112;
 for(let i=0;i<count;i++){const a=i*tau/count+spin,b=(i+1)*tau/count+spin,R=r+(index===0&&i%7===0?2:0);
 const pts=[[R,a],[R,b],[r-width,b],[r-width,a]].map(([d,v])=>{const p=rot([d*Math.cos(v),d*Math.sin(v),0],x,y,z);p[2]+=offset;return project(p)});
 const depth=pts.reduce((s,p)=>s+p[2],0)/4,light=(Math.cos(a-.8+z)+1)/2;out.push({pts,depth,light})}
 return out
}
function face(p){const ctx=p.depth>0?fc:bc;ctx.beginPath();p.pts.forEach((v,i)=>i?ctx.lineTo(v[0],v[1]):ctx.moveTo(v[0],v[1]));ctx.closePath();const l=p.light;ctx.fillStyle='hsl(40,'+(37+l*22)+'%,'+(28+l*43)+'%)';ctx.fill();ctx.strokeStyle='#f2d49b33';ctx.lineWidth=.3;ctx.stroke()}
function draw(){
 if(!bc||!fc)return;
 bc.clearRect(0,0,w,h);fc.clearRect(0,0,w,h);
 const cr=core.offsetWidth/2,r=Math.max(25,Math.min(w*.30,h*.30)),cx=w/2,cy=h/2;
 const glow=bc.createRadialGradient(cx,cy,Math.min(cr*.5,r),cx,cy,Math.max(cr*.5+1,r*1.8));glow.addColorStop(0,'#cfaa5820');glow.addColorStop(1,'#cfaa5800');bc.fillStyle=glow;bc.fillRect(0,0,w,h);
 for(let j=0;j<2;j++){bc.beginPath();bc.arc(cx,cy,r+12+j*11,0,tau);bc.strokeStyle='#c8a25230';bc.lineWidth=.65;bc.stroke()}
 for(let i=0;i<96;i++){const a=i*tau/96-t*.025,R=r+22;bc.beginPath();bc.moveTo(cx+R*Math.cos(a),cy+R*Math.sin(a));bc.lineTo(cx+(R-(i%8===0?8:3))*Math.cos(a),cy+(R-(i%8===0?8:3))*Math.sin(a));bc.strokeStyle=i%8===0?'#d1b27888':'#c8a25233';bc.stroke()}
 const cfg=[[1.06,5,.25,.20,.15,.24,0],[.94,4,1.07,.35,.52,-.30,1],[1.16,3.5,.55,1.05,1.10,.18,-1]];
 let parts=[];cfg.forEach(([scale,ww,x,y,z,v,o],i)=>parts.push(...ring(r*scale,ww,x+t*.13*(i%2?-1:1),y+t*.105,z+t*.062,v*t,spread*o*r*.23,i)));
 parts.sort((a,b)=>a.depth-b.depth);parts.forEach(face);
 // Sparse mathematical engravings, kept behind the central brand.
 const eq=['π','φ','∑','∫','f(x)','x²','sin θ','lim','∞','eⁱπ + 1 = 0','∇f','a² + b² = c²'];
 for(let i=0;i<eq.length;i++){const a=i*tau/eq.length+t*.032,rx=Math.min(w/2-27,r*(i%2?1.35:1.58)),ry=Math.min(h/2-22,r*(i%2?1.25:1.48));const x=cx+rx*Math.cos(a),y=cy+ry*Math.sin(a);if(Math.hypot(x-cx,y-cy)<cr+13)continue;bc.fillStyle='rgba(220,193,143,'+(.30+.12*Math.sin(t*.4+i))+')';bc.font='italic '+(w<450?10:12)+'px Georgia';bc.textAlign='center';bc.fillText(eq[i],x,y)}
 // Four complete orbits: the horizontal and vertical radii never cross the brand.
 const towers=[];
 const maxX=Math.max(22,w/2-32),maxY=Math.max(22,h/2-44);
 const rx=Math.min(maxX,Math.max(cr+32,r*1.36)+spread*8),ry=Math.min(maxY,Math.max(cr+36,r*1.06)+spread*6);
 for(let i=0;i<4;i++){const a=t*.22+i*tau/4,depth=Math.sin(a),sel=selected===i,k=1+depth*.08,ww=(sel?49:39)*k,hh=ww*1.48;towers.push({i,a,depth,sel,ww,hh,x:cx+rx*Math.cos(a),y:cy+ry*Math.sin(a)})}
 towers.sort((a,b)=>a.depth-b.depth);
 for(const q of towers){const {i,depth,sel,ww,hh,x,y}=q,ctx=depth>0?fc:bc;
 ctx.save();ctx.translate(x-ww/2,y-hh/2);
 const g=ctx.createLinearGradient(0,0,ww,hh);g.addColorStop(0,'#294052');g.addColorStop(.6,'#091624');g.addColorStop(1,'#635031');
 ctx.shadowColor='#e3ba70';ctx.shadowBlur=sel?12:2;ctx.fillStyle=g;ctx.fillRect(0,0,ww,hh);ctx.strokeStyle=sel?'#ffe6b0':'#b3945e';ctx.lineWidth=.8;ctx.strokeRect(0,0,ww,hh);ctx.shadowBlur=0;
 ctx.fillStyle='#b59a6b';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(5,-5);ctx.lineTo(ww+5,-5);ctx.lineTo(ww,0);ctx.fill();
 ctx.fillStyle='#79633f';ctx.beginPath();ctx.moveTo(ww,0);ctx.lineTo(ww+5,-5);ctx.lineTo(ww+5,hh-5);ctx.lineTo(ww,hh);ctx.fill();
 ctx.textAlign='center';ctx.fillStyle='#edd6a8';ctx.font='bold 7px system-ui';ctx.fillText(names[i],ww/2,12);ctx.font=(ww*.47)+'px Georgia';ctx.fillText(days[i],ww/2,hh*.66);ctx.font='6px system-ui';ctx.fillText('GÜN',ww/2,hh*.87);ctx.restore()}
 // Clear only the front layer over the brand face; its gold rim remains part of the sculpture.
 fc.save();fc.globalCompositeOperation='destination-out';fc.fillStyle='#000';fc.beginPath();fc.arc(cx,cy,cr*.97,0,tau);fc.fill();fc.restore();
}
function schedule(){if(bc&&fc&&!frameId&&visible&&!paused&&!document.hidden)frameId=requestAnimationFrame(frame)}
function stop(){if(frameId){cancelAnimationFrame(frameId);frameId=0}last=0}
function frame(now){frameId=0;const dt=last?Math.min(.05,(now-last)/1000):0;last=now;if(visible&&!paused&&!document.hidden){speed+=((fast?2.8:1)-speed)*.05;t+=dt*speed;ax+=(tx-ax)*.055;ay+=(ty-ay)*.055;spread+=((opened?1:0)-spread)*.055;draw();schedule()}}
tick();resize();
grid.hidden=false;
if('ResizeObserver'in window)new ResizeObserver(resize).observe(scene);else window.addEventListener('resize',resize);
if('IntersectionObserver'in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible){last=0;draw();schedule()}else stop()},{rootMargin:'0px'}).observe(root);else{visible=true;schedule()}
const refresh=()=>{tick();if(visible||paused)draw()};
setInterval(()=>{tick();if(paused&&visible)draw()},1000);window.addEventListener('focus',refresh);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else{refresh();schedule()}});
buttons.forEach((b,i)=>b.addEventListener('click',()=>{selected=selected===i?-1:i;buttons.forEach((x,j)=>x.setAttribute('aria-pressed',String(j===selected)));draw()}));
// The medallion itself retains an accessible pause action without a visible control strip.
core.setAttribute('role','button');core.setAttribute('tabindex','0');
function label(){const text=paused?'CHRONOS animasyonunu başlat':'CHRONOS animasyonunu durdur';core.setAttribute('aria-label','ECE VİP MATEMATİK AKADEMİ — '+text);core.setAttribute('title',text);core.setAttribute('aria-pressed',String(paused))}
function toggleMotion(){paused=!paused;label();if(paused)stop();else{last=0;schedule()}}
label();core.addEventListener('click',toggleMotion);core.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggleMotion()}});
if(reduce.addEventListener)reduce.addEventListener('change',e=>{if(e.matches){paused=true;stop();label();draw()}});
back.addEventListener('pointermove',e=>{if(paused||e.pointerType==='touch')return;const q=back.getBoundingClientRect();tx=(e.clientY-q.top)/h*.85-.4;ty=(e.clientX-q.left)/w*1.1-.55});
back.addEventListener('pointerleave',()=>{tx=.19;ty=.12});
schedule();
})();
