(() => {
  'use strict';
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#navegacion');
  const header = document.querySelector('.site-header');
  const mobile = window.matchMedia('(max-width: 800px)');
  const navLinks = [...nav.querySelectorAll('a')];
  const localSection = link => {
    const url = new URL(link.href);
    return url.pathname === location.pathname && url.hash ? document.getElementById(url.hash.slice(1)) : null;
  };
  function setMenu(open, restoreFocus = false) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('.menu-label').textContent = open ? (toggle.dataset.closeLabel||'Cerrar') : (toggle.dataset.openLabel||'Menú');
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    for (const node of document.querySelectorAll('main, footer')) node.inert = open;
    if (restoreFocus) toggle.focus();
    if (open) hideWelcome();
  }
  document.body.classList.add('menu-ready');
  toggle.hidden = !mobile.matches;
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    setMenu(open);
    if (open) navLinks[0].focus();
  });
  for (const link of navLinks) link.addEventListener('click', () => {
    const wasOpen = toggle.getAttribute('aria-expanded') === 'true';
    setMenu(false);
    const section = localSection(link);
    if (wasOpen && section) { section.setAttribute('tabindex', '-1'); section.focus({preventScroll:true}); }
  });
  header.addEventListener('keydown', event => {
    if (toggle.getAttribute('aria-expanded') !== 'true') return;
    if (event.key === 'Escape') { event.preventDefault(); setMenu(false, true); }
    if (event.key === 'Tab') {
      const focusable=[...header.querySelectorAll('a,button')].filter(node=>!node.hidden&&node.getClientRects().length);
      const first = focusable[0];
      const last = focusable.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
  mobile.addEventListener('change', () => {
    const focusWasInNav = nav.contains(document.activeElement);
    setMenu(false); toggle.hidden = !mobile.matches;
    if (mobile.matches && focusWasInNav) toggle.focus();
  });
  const sections = navLinks.map(link => ({link,section:localSection(link)})).filter(item=>item.section);
  let framePending = false;
  function updateActiveLink() {
    if (sections.length) {
      let active = sections[0];
      for (const item of sections) if (item.section.getBoundingClientRect().top <= header.offsetHeight+80) active = item;
      for (const item of sections) {
        if (item===active) item.link.setAttribute('aria-current','location'); else item.link.removeAttribute('aria-current');
      }
    }
    framePending=false;
  }
  window.addEventListener('scroll',()=>{
    hideWelcome();
    if(!framePending){framePending=true;requestAnimationFrame(updateActiveLink);}
  },{passive:true});
  updateActiveLink();

  const welcome = document.querySelector('.whatsapp-welcome');
  function hideWelcome() { const node=document.querySelector('.whatsapp-welcome'); if(node) node.hidden=true; }
  if (welcome) {
    welcome.querySelector('button').addEventListener('click',hideWelcome);
    // One chance per session, shared by home, catalog and project pages.
    // If storage is unavailable, prefer silence to repeated invitations.
    let eligible=false;
    try { eligible=!sessionStorage.getItem('porto-whatsapp-welcome'); if(eligible)sessionStorage.setItem('porto-whatsapp-welcome','seen'); } catch { /* optional greeting */ }
    if(eligible) window.setTimeout(()=>{
      if(document.hidden || document.body.classList.contains('menu-open') || document.querySelector('dialog[open]')) return;
      welcome.style.visibility='hidden'; welcome.hidden=false;
      const box=welcome.getBoundingClientRect();
      const intersects=r=>r.width>0 && r.height>0 && r.left<box.right+8 && r.right>box.left-8 && r.top<box.bottom+8 && r.bottom>box.top-8;
      const blocked=[...document.querySelectorAll('h1,h2,h3,p,a,button')].some(node=>{
        if(welcome.contains(node)||node.closest('.whatsapp-float')||!node.getClientRects().length)return false;
        const range=document.createRange();range.selectNodeContents(node);
        return [...range.getClientRects()].some(intersects);
      });
      welcome.hidden=blocked; welcome.style.visibility='';
      if(!blocked)window.setTimeout(hideWelcome,6500);
    },4500);
    window.addEventListener('resize',hideWelcome,{passive:true});
    document.addEventListener('keydown',e=>{if(e.key==='Escape')hideWelcome();});
  }
})();
