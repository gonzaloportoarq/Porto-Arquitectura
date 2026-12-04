(() => {
  const portfolio=document.querySelector('[data-portfolio]');
  if(!portfolio)return;
  const form=portfolio.querySelector('form'),cards=[...portfolio.querySelectorAll('.project')];
  const more=portfolio.querySelector('.portfolio-load'),empty=portfolio.querySelector('.portfolio-empty'),count=portfolio.querySelector('.portfolio-count');
  const search=form.querySelector('input'),filters={typology:'',disciplines:'',collection:''};
  const pageSize=Number(portfolio.dataset.pageSize)||12;
  let limit=pageSize;
  const normalize=value=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  function update(){
    const term=normalize(search.value);
    const matches=cards.filter(card=>Object.entries(filters).every(([key,value])=>!value||((key==='disciplines'||key==='typology')?(key==='typology'?(card.dataset.typologies||card.dataset.typology):card.dataset[key]).split(' ').includes(value):card.dataset[key]===value))&&normalize(card.dataset.search).includes(term));
    cards.forEach(card=>{card.hidden=true;});
    matches.slice(0,limit).forEach(card=>{card.hidden=false;});
    count.textContent=`${matches.length} ${matches.length===1?'proyecto':'proyectos'} · ${Math.min(limit,matches.length)} a la vista`;
    more.hidden=matches.length<=limit;empty.hidden=matches.length!==0;
  }
  form.hidden=false;
  form.addEventListener('submit',event=>event.preventDefault());
  form.addEventListener('click',event=>{
    const button=event.target.closest('[data-filter]');if(!button)return;
    filters[button.dataset.filter]=button.dataset.value;
    form.querySelectorAll(`[data-filter="${button.dataset.filter}"]`).forEach(other=>other.setAttribute('aria-pressed',String(other===button)));
    limit=pageSize;update();
  });
  search.addEventListener('input',()=>{limit=pageSize;update();});
  form.addEventListener('reset',()=>{
    Object.keys(filters).forEach(key=>{filters[key]='';});search.value='';limit=pageSize;
    form.querySelectorAll('[data-filter]').forEach(button=>button.setAttribute('aria-pressed',String(!button.dataset.value)));update();
  });
  more.addEventListener('click',()=>{
    const previous=cards.filter(card=>!card.hidden).length;limit+=pageSize;update();
    cards.filter(card=>!card.hidden)[previous]?.querySelector('a')?.focus({preventScroll:true});
  });
  update();
})();
