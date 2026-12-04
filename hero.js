(() => {
  const hero=document.querySelector('[data-hero]');if(!hero)return;
  const slides=[...hero.children],controls=document.querySelector('.hero-controls');
  const dots=[...controls.querySelectorAll('[data-hero-dot]')],pause=controls.querySelector('[data-hero-pause]');
  const caption=document.querySelector('.hero-caption'),status=controls.querySelector('.hero-status');
  const motion=matchMedia('(prefers-reduced-motion: reduce)'),desktop=matchMedia('(min-width: 801px)');
  let current=0,timer,paused=false,busy=false,focused=false,hovered=false;
  function schedule(){
    clearTimeout(timer);
    if(!paused&&!busy&&!focused&&!hovered&&!document.hidden&&!motion.matches&&desktop.matches)timer=setTimeout(()=>show(current+1),8500);
    pause.hidden=motion.matches||!desktop.matches;
    pause.textContent=paused?controls.dataset.resumeLabel:controls.dataset.pauseLabel;
  }
  async function show(index,manual=false){
    if(manual){paused=true;schedule();}
    if(busy)return;busy=true;clearTimeout(timer);
    const next=(index+slides.length)%slides.length,img=slides[next].querySelector('img');
    try{
      if(img.dataset.src){img.srcset=img.dataset.srcset;img.src=img.dataset.src;delete img.dataset.src;delete img.dataset.srcset;img.loading='eager';}
      await img.decode();
      slides[current].classList.remove('is-active');slides[current].setAttribute('aria-hidden','true');
      current=next;slides[current].classList.add('is-active');slides[current].removeAttribute('aria-hidden');
      dots.forEach((dot,i)=>dot.setAttribute('aria-pressed',String(i===current)));
      caption.firstElementChild.textContent=slides[current].dataset.title;
      if(manual)status.textContent=`${controls.dataset.imageLabel} ${current+1} / ${slides.length}: ${slides[current].dataset.title}. ${controls.dataset.pausedStatus}`;
    }catch{/* Keep the previous frame if an image cannot be decoded. */}
    finally{busy=false;schedule();}
  }
  dots.forEach((dot,i)=>dot.addEventListener('click',()=>show(i,true)));
  pause.addEventListener('click',()=>{paused=!paused;schedule();status.textContent=paused?controls.dataset.pausedStatus:controls.dataset.playingStatus;});
  controls.addEventListener('focusin',()=>{focused=true;schedule();});
  controls.addEventListener('focusout',event=>{if(!controls.contains(event.relatedTarget)){focused=false;schedule();}});
  controls.addEventListener('pointerenter',()=>{hovered=true;schedule();});
  controls.addEventListener('pointerleave',()=>{hovered=false;schedule();});
  controls.addEventListener('keydown',event=>{if(event.key==='Escape'){paused=true;schedule();}});
  document.addEventListener('visibilitychange',schedule);motion.addEventListener('change',schedule);desktop.addEventListener('change',schedule);
  controls.hidden=false;schedule();
})();
