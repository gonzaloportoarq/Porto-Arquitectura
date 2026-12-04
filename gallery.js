(() => {
  'use strict';
  const dialog=document.querySelector('.image-viewer');
  if(!dialog || typeof dialog.showModal!=='function') return;
  const links=[...document.querySelectorAll('[data-gallery-link]')];
  if(!links.length)return;
  const image=dialog.querySelector('.viewer-image');
  const caption=dialog.querySelector('.viewer-caption');
  const counter=dialog.querySelector('.viewer-counter');
  const previous=dialog.querySelector('.viewer-prev');
  const next=dialog.querySelector('.viewer-next');
  const stage=dialog.querySelector('.viewer-stage');
  let index=0;
  let opener=null;
  let gesture=null;

  function show(position){
    index=(position+links.length)%links.length;
    const link=links[index];
    image.src=link.href;
    image.alt=link.querySelector('img').alt;
    caption.textContent=link.dataset.caption;
    counter.textContent=`${index+1} / ${links.length}`;
    previous.hidden=next.hidden=links.length<2;
  }
  function close(){if(dialog.open)dialog.close();}
  links.forEach((link,position)=>link.addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();opener=link;show(position);
    const welcome=document.querySelector('.whatsapp-welcome');if(welcome)welcome.hidden=true;
    document.body.classList.add('gallery-open');dialog.showModal();
  }));
  previous.addEventListener('click',()=>show(index-1));
  next.addEventListener('click',()=>show(index+1));
  dialog.querySelector('.viewer-close').addEventListener('click',close);
  dialog.addEventListener('click',event=>{if(event.target===dialog||event.target===stage)close();});
  dialog.addEventListener('keydown',event=>{
    if(event.key==='ArrowLeft'){event.preventDefault();show(index-1);}
    if(event.key==='ArrowRight'){event.preventDefault();show(index+1);}
    if(event.key==='Home'){event.preventDefault();show(0);}
    if(event.key==='End'){event.preventDefault();show(links.length-1);}
  });
  dialog.addEventListener('close',()=>{document.body.classList.remove('gallery-open');if(opener?.isConnected)opener.focus({preventScroll:true});});
  stage.addEventListener('pointerdown',event=>{
    if(event.pointerType==='touch' && !event.target.closest('button'))gesture={x:event.clientX,y:event.clientY,time:performance.now()};
  });
  stage.addEventListener('pointercancel',()=>{gesture=null;});
  stage.addEventListener('pointerup',event=>{
    if(!gesture)return;
    const x=event.clientX-gesture.x,y=event.clientY-gesture.y;
    if(Math.abs(x)>50 && Math.abs(x)>Math.abs(y)*1.5 && performance.now()-gesture.time<900)show(index+(x<0?1:-1));
    gesture=null;
  });
})();
