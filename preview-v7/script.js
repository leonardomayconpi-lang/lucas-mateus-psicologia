"use strict";
const q = (selector, root=document) => root.querySelector(selector);
const qa = (selector, root=document) => [...root.querySelectorAll(selector)];
const menu = q("#navigation"), toggle = q(".menu-toggle");
function setMenu(open) {
  menu.classList.toggle("open",open);
  toggle.setAttribute("aria-expanded",String(open));
  toggle.setAttribute("aria-label",open ? "Fechar menu" : "Abrir menu");
}
toggle.addEventListener("click",()=>setMenu(toggle.getAttribute("aria-expanded")!=="true"));
qa("a",menu).forEach(link=>link.addEventListener("click",()=>setMenu(false)));
document.addEventListener("keydown",event=>{if(event.key==="Escape"&&toggle.getAttribute("aria-expanded")==="true"){setMenu(false);toggle.focus();}});
document.addEventListener("click",event=>{if(toggle.getAttribute("aria-expanded")==="true"&&!event.target.closest(".site-header"))setMenu(false);});
matchMedia("(min-width:861px)").addEventListener("change",event=>{if(event.matches)setMenu(false);});

function initTabs(selector,onSelect) {
  const root=q(selector), tabs=qa('[role="tab"]',root), panels=tabs.map(tab=>document.getElementById(tab.getAttribute("aria-controls")));
  let current=0;
  function select(index, focus=false) {
    current=Math.max(0,Math.min(index,tabs.length-1));
    tabs.forEach((tab,i)=>{tab.setAttribute("aria-selected",String(i===current));tab.tabIndex=i===current?0:-1;panels[i].hidden=i!==current;});
    if(focus)tabs[current].focus();
    onSelect?.(tabs[current],current);
  }
  tabs.forEach((tab,index)=>{
    tab.addEventListener("click",()=>select(index));
    tab.addEventListener("keydown",event=>{
      let next;
      if(["ArrowRight","ArrowDown"].includes(event.key))next=(index+1)%tabs.length;
      if(["ArrowLeft","ArrowUp"].includes(event.key))next=(index-1+tabs.length)%tabs.length;
      if(event.key==="Home")next=0;
      if(event.key==="End")next=tabs.length-1;
      if(next!==undefined){event.preventDefault();select(next,true);}
    });
  });
  select(0);
  return {select,get index(){return current;},get length(){return tabs.length;}};
}

const display=q(".map-display"), canvas=q("#mind-art"), motion=q(".motion-button");
const ctx=canvas.getContext("2d"), motionPreference=matchMedia("(prefers-reduced-motion: reduce)");
const palette={emocoes:[164,231,205],relacoes:[215,188,251],rotina:[247,203,147],valores:[156,205,249]};
let theme="emocoes", animationId=0, elapsed=0, lastTime=0, visible=false, manuallyPaused=false, lastFrame=0;
const activeMotion=()=>visible&&!manuallyPaused&&!motionPreference.matches&&!document.hidden;
function drawArt(t=0){
  if(!ctx)return;
  const size=650,c=size/2,rgb=palette[theme],color=rgb.join(",");
  ctx.clearRect(0,0,size,size);
  const glow=ctx.createRadialGradient(c,c,12,c,c,size*.47);
  glow.addColorStop(0,"rgba("+color+",.2)");glow.addColorStop(.5,"rgba("+color+",.065)");glow.addColorStop(1,"rgba("+color+",0)");
  ctx.fillStyle=glow;ctx.fillRect(0,0,size,size);
  const phase=t*.00018;
  // Original route metaphors, not measurements or clinical results.
  function route(a,lane){
    const u=a*2-1,k=lane-9.5,move=Math.sin(phase+a*2)*9;
    if(theme==="emocoes")return [80+a*520,320+Math.sin(a*Math.PI*2+phase*.45)*95+Math.sin(a*Math.PI)*move+k*(8+4*Math.sin(a*Math.PI))];
    if(theme==="relacoes")return [64+a*536,325+(lane<10?-1:1)*Math.cos(a*Math.PI)*110+(lane%10-4.5)*10+move];
    if(theme==="rotina")return [65+a*525,325+Math.sin(a*Math.PI*3+phase*.4)*63+Math.sin(a*Math.PI*6+phase*.2)*22+k*(7+3*Math.sin(a*Math.PI))];
    const angle=-1.24+u*1.5+lane*.032,r=65+290*a;
    return [c+Math.cos(angle)*r,c+Math.sin(angle)*r+Math.sin(a*Math.PI)*k*6+move];
  }
  for(let lane=0;lane<20;lane++){
    ctx.beginPath();
    for(let j=0;j<=120;j++){
      const [x,y]=route(j/120,lane);
      if(j===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
    }
    const g=ctx.createLinearGradient(65,0,590,0);
    g.addColorStop(0,"rgba("+color+",.035)");g.addColorStop(.37,"rgba("+color+","+(lane%4===0?.37:.17)+")");
    g.addColorStop(.76,"rgba("+color+","+(lane===9?.96:lane%4===0?.53:.26)+")");g.addColorStop(1,"rgba("+color+",.08)");
    ctx.strokeStyle=g;ctx.lineWidth=lane===9?2.4:lane%4===0?1.6:.8;ctx.stroke();
  }
  for(let i=0;i<6;i++){
    const a=.26+i*.115;const [x,y]=route(a,(i*3+4)%20);
    ctx.beginPath();ctx.arc(x,y,i%3===0?3.2:1.8,0,Math.PI*2);ctx.fillStyle="rgba("+color+","+(i%3===0?.85:.53)+")";ctx.fill();
  }
} 
function frame(now) {
  if(!activeMotion()){animationId=0;lastTime=0;return;}
  if(lastTime)elapsed+=Math.min(now-lastTime,60);
  lastTime=now;
  if(now-lastFrame>40){drawArt(elapsed);lastFrame=now;}
  animationId=requestAnimationFrame(frame);
}
function syncMotion(){
  const paused=manuallyPaused||motionPreference.matches;
  document.body.classList.toggle("reduce-motion",paused);
  motion.setAttribute("aria-pressed",String(paused));
  motion.innerHTML=motionPreference.matches?'Movimento reduzido':paused?'<span aria-hidden="true">▶</span> Retomar movimento':'<span aria-hidden="true">Ⅱ</span> Pausar movimento';
  motion.disabled=motionPreference.matches;
  if(activeMotion()&&!animationId){lastTime=0;animationId=requestAnimationFrame(frame);}
  else if(!activeMotion()&&animationId){cancelAnimationFrame(animationId);animationId=0;lastTime=0;}
  drawArt(elapsed);
}
if(ctx){
  q(".map-art").classList.add("has-canvas");
  motion.hidden=false;
  motion.addEventListener("click",()=>{manuallyPaused=!manuallyPaused;syncMotion();});
  motionPreference.addEventListener("change",syncMotion);
  document.addEventListener("visibilitychange",syncMotion);
  if("IntersectionObserver" in window){
    new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;syncMotion();},{threshold:.06}).observe(display);
  }else{visible=true;syncMotion();}
  drawArt();
}
initTabs(".map-tabs",(tab)=>{
  theme=tab.dataset.theme;display.dataset.theme=theme;
  drawArt(elapsed);
});

const prev=q(".step-prev"), next=q(".step-next"), progress=q(".step-progress i");
q(".step-controls").hidden=false;
const steps=initTabs(".process-tabs",(_tab,index)=>{
  progress.style.width=((index+1)/3*100)+"%";
  prev.disabled=index===0;next.disabled=index===2;
});
prev.addEventListener("click",()=>steps.select(steps.index-1));
next.addEventListener("click",()=>steps.select(steps.index+1));

const search=q("#search-faq"), items=qa(".faq-list details"), noResults=q(".no-faq"), count=q(".search-count");
q(".faq-search").hidden=false;
const normalized=text=>text.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
function filterFAQ(){
  const words=normalized(search.value).split(/\s+/).filter(Boolean);
  let found=0;
  items.forEach(item=>{const text=normalized(item.textContent);const match=words.every(word=>text.includes(word));item.hidden=!match;if(match)found++;});
  noResults.hidden=found!==0;count.textContent=found===1?"1 dúvida encontrada":found+" dúvidas encontradas";
  scheduleScroll();
}
search.addEventListener("input",filterFAQ);
count.textContent=items.length+" dúvidas";

const messages={horarios:"Olá, Lucas! Gostaria de saber mais sobre horários e valores da psicoterapia online.",online:"Olá, Lucas! Gostaria de entender como funciona o atendimento psicológico online.",inicio:"Olá, Lucas! Gostaria de conversar sobre a possibilidade de iniciar a psicoterapia."};
qa('input[name="purpose"]').forEach(input=>input.addEventListener("change",()=>{
  if(!input.checked)return;
  const message=messages[input.value];
  q("#message-preview").textContent=message;
  q("#whatsapp").href="https://wa.me/5561982977876?text="+encodeURIComponent(message);
}));

const navLinks=qa('a[href^="#"]',menu), sections=navLinks.map(link=>document.getElementById(link.hash.slice(1))), contact=q("#contato"), scrollProgress=q(".reading-progress i"), floater=q(".floating-contact");let pending=false;
function updateScroll(){
  const max=Math.max(1,document.documentElement.scrollHeight-innerHeight);
  scrollProgress.style.transform="scaleX("+Math.min(1,Math.max(0,scrollY/max))+")";
  let active=0;const marker=Math.min(innerHeight*.45,220);
  sections.forEach((section,index)=>{if(section.getBoundingClientRect().top<marker)active=index;});
  const rect=contact.getBoundingClientRect();
  const contactActive=rect.top<marker&&rect.bottom>0;
  navLinks.forEach((link,i)=>i===active&&!contactActive?link.setAttribute("aria-current","location"):link.removeAttribute("aria-current"));
  floater.hidden=scrollY<420||(rect.top<innerHeight*.86&&rect.bottom>0);
  pending=false;
}
function scheduleScroll(){if(!pending){pending=true;requestAnimationFrame(updateScroll);}}
window.addEventListener("scroll",scheduleScroll,{passive:true});
window.addEventListener("resize",scheduleScroll,{passive:true});
qa("details").forEach(detail=>detail.addEventListener("toggle",scheduleScroll));
updateScroll();
// Visitor guide: ordinary navigation choices, never a clinical assessment.
const guide=q("#visitor-guide"), launcher=q(".guide-launch");
if(guide&&typeof guide.showModal==="function"){
  launcher.setAttribute("aria-haspopup","dialog");
  launcher.setAttribute("aria-controls","visitor-guide");
  launcher.addEventListener("click",event=>{event.preventDefault();guide.showModal();});
  q(".guide-close",guide).addEventListener("click",()=>guide.close());
  qa(".guide-paths a",guide).forEach(link=>link.addEventListener("click",()=>guide.close()));
  guide.addEventListener("click",event=>{if(event.target===guide){const r=guide.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)guide.close();}});
}

// Bespoke path motif links the hero and the interactive routes below.
const heroCanvas=q("#hero-path"), heroCtx=heroCanvas?.getContext("2d");
function drawHeroPath(){
  if(!heroCtx)return;
  const w=heroCanvas.clientWidth,h=heroCanvas.clientHeight;
  if(!w||!h)return;
  const ratio=Math.min(devicePixelRatio||1,1.5);
  heroCanvas.width=Math.round(w*ratio);heroCanvas.height=Math.round(h*ratio);
  heroCtx.setTransform(ratio,0,0,ratio,0,0);
  heroCtx.clearRect(0,0,w,h);
  const grad=heroCtx.createLinearGradient(w*.05,h*.82,w*.94,h*.2);
  grad.addColorStop(0,"rgba(195,227,199,.015)");grad.addColorStop(.35,"rgba(195,227,199,.035)");
  grad.addColorStop(.62,"rgba(211,237,202,.31)");grad.addColorStop(.86,"rgba(237,199,151,.47)");grad.addColorStop(1,"rgba(227,239,200,.045)");
  for(let i=0;i<24;i++){
    const d=(i-11.5)*h*.0122;
    heroCtx.beginPath();
    heroCtx.moveTo(-w*.06,h*.95+d*.8);
    heroCtx.bezierCurveTo(w*.23,h*.83+d*.95,w*.37,h*1.05-d*.5,w*.55,h*.58+d);
    heroCtx.bezierCurveTo(w*.7,h*.08-d*.6,w*.73,h*.05+d*1.2,w*1.07,h*.18-d*.7);
    heroCtx.strokeStyle=grad;heroCtx.lineWidth=i%6===0?1.6:.65;heroCtx.stroke();
  }
  const glow=heroCtx.createRadialGradient(w*.71,h*.31,0,w*.71,h*.31,w*.22);
  glow.addColorStop(0,"rgba(225,236,185,.115)");glow.addColorStop(1,"rgba(225,236,185,0)");
  heroCtx.fillStyle=glow;heroCtx.fillRect(0,0,w,h);
}
if(heroCtx){drawHeroPath();if("ResizeObserver" in window)new ResizeObserver(drawHeroPath).observe(heroCanvas.parentElement);else window.addEventListener("resize",drawHeroPath,{passive:true});}