(() => {
  'use strict';
  const galleries=[...document.querySelectorAll('[data-editorial-gallery]')];
  const desktop=matchMedia('(min-width: 701px)');
  for(const gallery of galleries){
    const figures=[...gallery.querySelectorAll('.editorial-item')];
    let previousWidth=-1,frame=0;
    function layout(){
      frame=0;
      if(!desktop.matches){
        gallery.classList.remove('editorial-ready');
        figures.forEach(figure=>figure.style.removeProperty('grid-row'));
        return;
      }
      gallery.classList.add('editorial-ready');
      const gap=parseFloat(getComputedStyle(gallery).paddingBottom)||40;
      const skyline=Array(12).fill(0);
      // Read intrinsic sizes first, then write placements to avoid repeated reflow.
      const sizes=figures.map(figure=>({figure,height:Math.ceil(figure.getBoundingClientRect().height),start:Number(figure.style.getPropertyValue('--editorial-start'))-1,span:Number(figure.style.getPropertyValue('--editorial-span'))}));
      for(const {figure,height,start,span} of sizes){
        const top=Math.max(...skyline.slice(start,start+span));
        figure.style.gridRow=`${Math.ceil(top)+1} / span ${Math.max(1,height)}`;
        for(let column=start;column<start+span;column++)skyline[column]=top+height+gap;
      }
    }
    function schedule(){if(!frame)frame=requestAnimationFrame(layout);}
    if('ResizeObserver' in window)new ResizeObserver(entries=>{
      const width=entries[0].contentRect.width;
      if(Math.abs(width-previousWidth)>.5){previousWidth=width;schedule();}
    }).observe(gallery);
    else addEventListener('resize',schedule,{passive:true});
    desktop.addEventListener('change',schedule);
    figures.forEach(figure=>figure.querySelector('img').addEventListener('load',schedule));
    if(document.fonts)document.fonts.ready.then(schedule);
    layout();
  }
})();
