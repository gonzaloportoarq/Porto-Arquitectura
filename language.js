(() => {
  const links=[...document.querySelectorAll('[data-language]')];
  if(!links.length)return;
  const current=document.documentElement.lang.startsWith('en')?'en':'es';
  const key='porto-language';
  for(const link of links)link.addEventListener('click',()=>{
    try{localStorage.setItem(key,link.dataset.language);}catch{/* Links work without storage. */}
  });
  try{
    const saved=localStorage.getItem(key);
    if(!saved){localStorage.setItem(key,current);return;}
    const counterpart=links.find(link=>link.dataset.language===saved);
    if(saved!==current&&counterpart)location.replace(counterpart.href+location.search+location.hash);
  }catch{/* Spanish remains the default when preferences cannot be stored. */}
})();
