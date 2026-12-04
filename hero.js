(() => {
  const hero=document.querySelector('[data-hero]');if(!hero)return;
  const slides=[...hero.children],controls=document.querySelector('.hero-controls'),pause=controls.querySelector('[data-hero-pause]');
  const caption=document.querySelector('.hero-caption'),counter=controls.querySelector('.hero-count');
  const motion=matchMedia('(prefers-reduced-motion: reduce)'),desktop=matchMedia('(min-width: 801px)');
  let current=0,timer,paused=false,busy=false,focused=false;
  function schedule(){
    clearTimeout(timer);
    if(!paused&&!busy&&!focused&&!document.hidden&&!motion.matches&&desktop.matches)timer=setTimeout(()=>show(current+1),8500);
    pause.hidden=motion.matches||!desktop.matches;
  }
  async function show(index){
    if(busy)return;busy=true;clearTimeout(timer);
    const next=(index+slides.length)%slides.length,img=slides[next].querySelector('img');
    try{
      if(img.dataset.src){img.srcset=img.dataset.srcset;img.src=img.dataset.src;delete img.dataset.src;delete img.dataset.srcset;img.loading='eager';}
      await img.decode();
      slides[current].classList.remove('is-active');slides[current].setAttribute('aria-hidden','true');
      current=next;slides[current].classList.add('is-active');slides[current].removeAttribute('aria-hidden');
      caption.firstElementChild.textContent=slides[current].dataset.title;counter.textContent=`${current+1} / ${slides.length}`;
    }catch{/* Keep the previous frame if an image is unavailable. */}
    finally{busy=false;schedule();}
  }
  controls.hidden=false;
  controls.querySelector('[data-hero-prev]').addEventListener('click',()=>show(current-1));
  controls.querySelector('[data-hero-next]').addEventListener('click',()=>show(current+1));
  pause.addEventListener('click',()=>{paused=!paused;pause.textContent=paused?'Reanudar':'Pausar';pause.setAttribute('aria-pressed',String(paused));schedule();});
  controls.addEventListener('focusin',()=>{focused=true;schedule();});
  controls.addEventListener('focusout',()=>{focused=false;schedule();});
  document.addEventListener('visibilitychange',schedule);motion.addEventListener('change',schedule);desktop.addEventListener('change',schedule);
  schedule();
})();
