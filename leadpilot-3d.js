/* LeadPilot public interactions: mobile navigation, theme, accessible auto/manual carousels and cookie consent. */
(()=>{
 'use strict';
 const $=(s,root=document)=>root.querySelector(s);
 const init=()=>{
  const menu=$('#publicMenuToggle'),nav=$('#publicNavLinks');
  if(menu&&nav&&!menu.dataset.bound){menu.dataset.bound='1';menu.addEventListener('click',()=>{const open=nav.classList.toggle('is-open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close menu':'Open menu');menu.textContent=open?'×':'☰';});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('is-open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open menu');menu.textContent='☰';}));}
  const theme=$('#publicThemeToggle');
  if(theme&&!theme.dataset.bound){theme.dataset.bound='1';const update=()=>{const light=document.body.classList.contains('light-theme');theme.textContent=light?'☾':'☀';theme.setAttribute('aria-label',light?'Switch to dark mode':'Switch to light mode');theme.title=light?'Switch to dark mode':'Switch to light mode';};try{if(localStorage.getItem('leadpilot-theme')==='light')document.body.classList.add('light-theme');}catch(e){}update();theme.addEventListener('click',()=>{const light=document.body.classList.toggle('light-theme');try{localStorage.setItem('leadpilot-theme',light?'light':'dark');}catch(e){}update();const t=$('#themeToggleBtn');if(t){t.textContent=light?'☾':'☀';t.setAttribute('aria-label',light?'Switch to dark mode':'Switch to light mode');}});const t=$('#themeToggleBtn');if(t)t.addEventListener('click',()=>setTimeout(update,0));}
  // Wrap original cards in a continuous track. Originals are preserved; clones are decorative only.
  document.querySelectorAll('#features .public-feature-grid,.workflow-steps').forEach((container,i)=>{
   if(container.dataset.lpCarousel==='ready')return;const cards=[...container.children];if(cards.length<2)return;container.dataset.lpCarousel='ready';
   const track=document.createElement('div');track.className='lp-auto-track';cards.forEach(card=>track.appendChild(card));
   cards.forEach(card=>{const clone=card.cloneNode(true);clone.setAttribute('aria-hidden','true');clone.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));clone.querySelectorAll('a,button,input,select,textarea').forEach(el=>el.setAttribute('tabindex','-1'));track.appendChild(clone);});
   container.appendChild(track);container.classList.add('lp-auto-carousel');track.style.setProperty('--lp-carousel-duration',i===0?'38s':'46s');
   // Pause when touched/focused so visitors can read or manually swipe cards.
   const pause=()=>{track.classList.add('lp-user-paused');clearTimeout(track._resumeTimer);track._resumeTimer=setTimeout(()=>track.classList.remove('lp-user-paused'),6500);};
   track.addEventListener('pointerdown',pause,{passive:true});track.addEventListener('touchstart',pause,{passive:true});track.addEventListener('focusin',pause);track.addEventListener('mouseenter',()=>track.classList.add('lp-user-paused'));track.addEventListener('mouseleave',()=>track.classList.remove('lp-user-paused'));
  });
  // Reveal cards safely (never leave them invisible if IntersectionObserver is unavailable).
  document.querySelectorAll('.workflow-steps>div').forEach(card=>card.classList.add('is-visible'));
  // Consent is stored locally. Reject means analytics remains denied; no essential storage is disabled.
  const banner=$('#lpCookieBanner');let choice=null;try{choice=localStorage.getItem('leadpilot-cookie-consent');}catch(e){}
  if(banner&&!choice)banner.hidden=false;
  const saveConsent=accepted=>{try{localStorage.setItem('leadpilot-cookie-consent',accepted?'accepted':'rejected');}catch(e){}if(typeof window.gtag==='function')window.gtag('consent','update',{analytics_storage:accepted?'granted':'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});if(banner)banner.hidden=true;};
  $('#lpCookieAccept')?.addEventListener('click',()=>saveConsent(true));$('#lpCookieReject')?.addEventListener('click',()=>saveConsent(false));
  $('#publicYear')?.replaceChildren(document.createTextNode(String(new Date().getFullYear())));
  const form=$('#publicEnquiryForm');if(form&&!form.dataset.lpBound){form.dataset.lpBound='1';form.addEventListener('submit',event=>{event.preventDefault();const note=$('#publicEnquiryFeedback');if(note){note.textContent='Thanks for your interest. This enquiry is not sent or saved yet because email/backend delivery is not connected. You can create an account to explore LeadPilot.';note.style.display='block';}});}
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();