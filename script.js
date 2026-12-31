// Preserve previously shared About / Journey / Books deep links.
if(location.pathname==="/Karthikeya.in.github.io/"||location.pathname==="/Karthikeya.in.github.io/index.html"){
 const oldPages={"#about":"/Karthikeya.in.github.io/about/","#journey":"/Karthikeya.in.github.io/about/#journey","#books":"/Karthikeya.in.github.io/books/","#learning":"/Karthikeya.in.github.io/resources/#learning","#resources":"/Karthikeya.in.github.io/resources/#resources","#articles":"/Karthikeya.in.github.io/resources/#articles","#videos":"/Karthikeya.in.github.io/resources/#resources","#guides":"/Karthikeya.in.github.io/resources/#guides"};
 if(oldPages[location.hash])location.replace(oldPages[location.hash]);
}
const menu=document.querySelector('.menu'),nav=document.querySelector('#nav');
function closeMobileMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');}
menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));});
document.querySelectorAll('#nav a,.mobile-enquiry').forEach(link=>link.addEventListener('click',closeMobileMenu));
window.addEventListener('resize',()=>{if(innerWidth>650)closeMobileMenu();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){closeMobileMenu();menu.focus();}});

// Connect links use a visible focus treatment even inside an embedded viewer.
let connectTimer=null;
function highlightConnect(scroll,pointer=false){
 const target=document.getElementById("connect");
 if(!target)return;
 clearTimeout(connectTimer);target.classList.add("connect-active");
 if(scroll){const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;target.scrollIntoView({behavior:reduced?"auto":"smooth",block:"center"});target.focus({preventScroll:true});}
 connectTimer=setTimeout(()=>{target.classList.remove("connect-active");if(pointer&&document.activeElement===target)target.blur();},2600);
}
document.querySelectorAll('a[href="#connect"]').forEach(a=>a.addEventListener('click',e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 e.preventDefault();
 if(location.hash!=="#connect"){try{history.pushState(null,"","#connect");}catch{}}
 highlightConnect(true,e.detail>0);
}));
window.addEventListener("hashchange",()=>{const t=document.getElementById("connect");if(location.hash==="#connect")highlightConnect(false);else{clearTimeout(connectTimer);t?.classList.remove("connect-active");}});
if(location.hash==="#connect")highlightConnect(false);
// Close the additional-section menu after a selection or when leaving it.
document.querySelectorAll('.custom-menu').forEach(menu=>{
 menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{menu.open=false;}));
 menu.addEventListener('keydown',e=>{if(e.key==="Escape"){menu.open=false;menu.querySelector('summary')?.focus();}});
 document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false;});
});

// Explicitly scroll to internal destinations, including article/video/resource
// subsections, when a host viewer intercepts normal fragment navigation.
document.querySelectorAll('a[href^="#"]:not([href="#connect"])').forEach(a=>a.addEventListener("click",e=>{
 if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 const hash=a.getAttribute("href");
 if(!hash||hash==="#")return;
 const target=document.getElementById(hash.slice(1));
 if(!target)return;
 e.preventDefault();
 if(location.hash!==hash){try{history.pushState(null,"",hash);}catch{}}
 const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
 target.scrollIntoView({behavior:reduced?"auto":"smooth",block:"start"});
 if(!target.hasAttribute("tabindex"))target.setAttribute("tabindex","-1");
 target.focus({preventScroll:true});
}));

// Project enquiry: submit within this section; never send to social accounts.
const enquiryForm=document.getElementById("project-enquiry-form");
function syncOtherProject(){
 if(!enquiryForm)return;
 const other=enquiryForm.elements.other_project, show=enquiryForm.elements.service.value==="Other project";
 document.getElementById("other-project-field").hidden=!show;other.disabled=!show;other.required=show;
 if(!show)other.value="";
}
if(enquiryForm){enquiryForm.elements.service.addEventListener("change",syncOtherProject);syncOtherProject();}
if(enquiryForm)enquiryForm.addEventListener("submit",async e=>{
 e.preventDefault();const status=document.getElementById("enquiry-status"),button=enquiryForm.querySelector('button[type="submit"]');
 if(button.disabled)return;button.disabled=true;status.textContent="Sending your enquiry…";
 try{const data=Object.fromEntries(new FormData(enquiryForm));data.consent=data.consent==="on";
 const r=await fetch("/api/project-enquiry",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
 const v=await r.json();if(!r.ok)throw Error(v.error||"Unable to send enquiry.");enquiryForm.reset();syncOtherProject();status.textContent=v.message||"Thank you. Your enquiry has been received.";}
 catch(err){status.textContent=err.message||"Could not send. Please try again.";}
 finally{button.disabled=false;}
});

// The selected concept filters and full-size previews are progressive enhancements.
const galleryControls=document.getElementById("gallery-controls");
if(galleryControls){
 galleryControls.hidden=false;
 galleryControls.addEventListener("click",e=>{
  const button=e.target.closest("[data-gallery-filter]");if(!button)return;
  const selected=button.dataset.galleryFilter;
  galleryControls.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b===button)));
  document.querySelectorAll("[data-gallery-card]").forEach(card=>card.hidden=selected!=="all"&&card.dataset.galleryCard!==selected);
 });
}
const lightbox=document.getElementById("creative-lightbox");
if(lightbox&&typeof lightbox.showModal==="function"){
 let priorPreview=null,closeTimer=null;
 const closePreview=()=>{
  if(!lightbox.open||lightbox.classList.contains("preview-closing"))return;
  if(matchMedia("(prefers-reduced-motion: reduce)").matches){lightbox.close();return;}
  lightbox.classList.add("preview-closing");
  closeTimer=setTimeout(()=>{lightbox.close();},220);
 };
 document.querySelectorAll(".creative-preview").forEach(link=>link.addEventListener("click",e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();priorPreview=link;const image=lightbox.querySelector("img");
  image.src=link.href;image.alt=link.querySelector("img").alt;lightbox.querySelector("p").textContent=image.alt;
  lightbox.classList.remove("preview-closing");
  lightbox.showModal();
 }));
 lightbox.querySelector("button").addEventListener("click",closePreview);
 lightbox.addEventListener("cancel",e=>{e.preventDefault();closePreview();});
 lightbox.addEventListener("close",()=>{clearTimeout(closeTimer);lightbox.classList.remove("preview-closing");priorPreview?.focus();});
}

// Interactive pathway: choosing any step highlights the corresponding path and details.
document.querySelectorAll('.process-path').forEach(path=>{
 if(typeof path.querySelectorAll!=='function')return;
 const cards=[...path.querySelectorAll('.process-step')],selected=path.querySelector('.process-selected');
 if(!selected||cards.length===0)return;
 const choose=button=>{
  const step=Number(button.dataset.step);path.dataset.activeStep=String(step);
  cards.forEach(c=>{c.setAttribute('aria-pressed',String(c===button));c.dataset.reached=String(Number(c.dataset.step)<=step);});
  selected.querySelector('.process-selected-count').textContent='STEP '+String(step).padStart(2,'0')+' / '+String(cards.length).padStart(2,'0');
  selected.querySelector('strong').textContent=button.querySelector('.process-title').textContent;
  selected.querySelector('p').textContent=button.querySelector('.process-desc').textContent;
  selected.classList.remove('step-changed');requestAnimationFrame(()=>selected.classList.add('step-changed'));
 };
 cards.forEach((c,i)=>{c.addEventListener('click',()=>choose(c));c.addEventListener('keydown',e=>{const offset=['ArrowRight','ArrowDown'].includes(e.key)?1:['ArrowLeft','ArrowUp'].includes(e.key)?-1:0;if(offset){e.preventDefault();const next=cards[(i+offset+cards.length)%cards.length];next.focus();choose(next);}})});
 choose(cards[0]);
});

// Smooth bidirectional disclosure for work concepts, FAQs and learning cards.
// Native details remains usable if animation is unsupported or reduced motion is enabled.
document.querySelectorAll('.creative-detail,.faq-item,.resource-card,.book-excerpt,.project-disclosure,.service-disclosure').forEach(details=>{
 if(typeof details.querySelector!=='function')return;
 const summary=details.querySelector('summary'), content=summary?.nextElementSibling;
 if(!summary||!content||typeof content.animate!=='function')return;
 let intendedOpen=details.open, activeAnimation=null;
 summary.addEventListener('click',event=>{
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  event.preventDefault();
  intendedOpen=activeAnimation?!intendedOpen:!details.open;
  const currentHeight=details.open?content.getBoundingClientRect().height:0;
  const currentOpacity=details.open?Number(getComputedStyle(content).opacity)||0:0;
  if(activeAnimation){activeAnimation.cancel();activeAnimation=null;}
  if(intendedOpen)details.open=true;
  const targetHeight=intendedOpen?content.getBoundingClientRect().height:0;
  details.dataset.disclosureMotion=intendedOpen?'opening':'closing';
  content.style.overflow='hidden';
  const a=content.animate([{height:currentHeight+'px',opacity:currentOpacity},{height:targetHeight+'px',opacity:intendedOpen?1:0}],{duration:200,easing:'cubic-bezier(.22,.7,.35,1)',fill:'both'});
  activeAnimation=a;
  a.onfinish=()=>{
   if(activeAnimation!==a)return;
   activeAnimation=null;
   details.open=intendedOpen;
   delete details.dataset.disclosureMotion;
   a.cancel();
   content.style.overflow='';
  };
  a.oncancel=()=>{if(activeAnimation===a){activeAnimation=null;delete details.dataset.disclosureMotion;content.style.overflow='';}};
 });
});

// Reveal portfolio cards as they enter the viewport; never hide content.
if(typeof IntersectionObserver==='function'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const reveal=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(!entry.isIntersecting)return;
  const card=entry.target;reveal.unobserve(card);
  card.animate?.([{opacity:.7,transform:'translateY(9px)'},{opacity:1,transform:'translateY(0)'}],{duration:300,easing:'ease-out'});
 }),{threshold:.12});
 document.querySelectorAll('.card-reveal:not(.project):not(.featured)').forEach(card=>reveal.observe(card));
}

// Non-link informational cards provide brief touch feedback, not fake actions.
document.querySelectorAll('.about-focus-grid article,.credential-cards article,.project.small,.featured,.creative-service').forEach(card=>{
 if(typeof card.matches!=="function"||!card.matches(".about-focus-grid article,.credential-cards article,.project.small,.featured,.creative-service"))return;
 let timer;
 card.addEventListener('pointerdown',()=>{
  clearTimeout(timer);card.classList.add('card-touched');
  timer=setTimeout(()=>card.classList.remove('card-touched'),700);
 });
 card.addEventListener('pointercancel',()=>{clearTimeout(timer);card.classList.remove('card-touched');});
});
