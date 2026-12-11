/* LeadPilot public interactions: navigation, theme toggle and smooth card carousels.
   The old Three.js hero orb has intentionally been removed to keep the dashboard preview clear. */
(()=>{
 'use strict';
 const init=()=>{
   const menu=document.getElementById('publicMenuToggle');
   const nav=document.getElementById('publicNavLinks');
   if(menu&&nav&&!menu.dataset.bound){
     menu.dataset.bound='1';
     menu.addEventListener('click',()=>{
       const open=nav.classList.toggle('is-open');
       menu.setAttribute('aria-expanded',String(open));
       menu.setAttribute('aria-label',open?'Close menu':'Open menu');
       menu.textContent=open?'×':'☰';
     });
     nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{
       nav.classList.remove('is-open');menu.setAttribute('aria-expanded','false');
       menu.setAttribute('aria-label','Open menu');menu.textContent='☰';
     }));
   }
   const theme=document.getElementById('publicThemeToggle');
   if(theme&&!theme.dataset.bound){
     theme.dataset.bound='1';
     const update=()=>{
       const light=document.body.classList.contains('light-theme');
       theme.textContent=light?'☾':'☀';
       theme.setAttribute('aria-label',light?'Switch to dark mode':'Switch to light mode');
       theme.title=light?'Switch to dark mode':'Switch to light mode';
     };
     try{if(localStorage.getItem('leadpilot-theme')==='light')document.body.classList.add('light-theme');}catch(e){}
     update();
     theme.addEventListener('click',()=>{
       const light=document.body.classList.toggle('light-theme');
       try{localStorage.setItem('leadpilot-theme',light?'light':'dark');}catch(e){}
       update();
       const dashboardTheme=document.getElementById('themeToggleBtn');
       if(dashboardTheme){dashboardTheme.textContent=light?'☾':'☀';dashboardTheme.setAttribute('aria-label',light?'Switch to dark mode':'Switch to light mode');}
     });
     const dashboardTheme=document.getElementById('themeToggleBtn');
     if(dashboardTheme)dashboardTheme.addEventListener('click',()=>setTimeout(update,0));
   }
   // Build continuous, touch-friendly right-to-left card tracks without changing card content.
   document.querySelectorAll('#features .public-feature-grid, .workflow-steps').forEach((container,index)=>{
     if(container.dataset.lpCarousel==='ready')return;
     const cards=Array.from(container.children);
     if(cards.length<2)return;
     container.dataset.lpCarousel='ready';
     const track=document.createElement('div');
     track.className='lp-auto-track';
     cards.forEach(card=>track.appendChild(card));
     cards.forEach(card=>{
       const clone=card.cloneNode(true);
       clone.setAttribute('aria-hidden','true');
       clone.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
       track.appendChild(clone);
     });
     container.appendChild(track);
     container.classList.add('lp-auto-carousel');
     track.style.setProperty('--lp-carousel-duration',index===0?'34s':'42s');
   });
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
