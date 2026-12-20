/* Hebrew lean pages: reveals, hero line, count-ups, stage tabs, phone call bar, guide progress + toc. */
(function(){
  var d=document,rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var bar=d.querySelector('.bar'),cb=d.querySelector('.callbar'),hero=d.querySelector('.hero,.ghero'),chart=d.querySelector('.chart');
  function onScroll(){
    var y=scrollY;
    if(bar)bar.classList.toggle('sc',y>8);
    if(cb&&hero)cb.classList.toggle('on',y>hero.offsetHeight*.7);
    if(chart)chart.classList.toggle('gone',y>120);
    if(prog){var h=d.documentElement.scrollHeight-innerHeight;prog.style.transform='scaleX('+(h>0?Math.min(1,y/h):0)+')'}
  }
  var prog=d.querySelector('.progress');

  /* count-up: data-to, data-dec, data-pre, data-suf */
  function count(el){
    var to=+el.dataset.to,dec=+(el.dataset.dec||0),pre=el.dataset.pre||'',suf=el.dataset.suf||'';
    if(rm){el.textContent=pre+to.toFixed(dec)+suf;return}
    var t0=null,dur=1400;
    function f(t){if(!t0)t0=t;var p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,3);el.textContent=pre+(to*e).toFixed(dec)+suf;if(p<1)requestAnimationFrame(f)}
    requestAnimationFrame(f);
  }

  /* reveal */
  var els=d.querySelectorAll('.rv,.stag,.steps,.hl,[data-to]');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var t=e.target;t.classList.add('in');if(t.dataset.to)count(t);io.unobserve(t)}})},{rootMargin:'0px 0px -12% 0px'});
    els.forEach(function(el){io.observe(el)});
  }else els.forEach(function(el){el.classList.add('in')});

  /* hero line draws in */
  if(chart){
    var ps=chart.querySelectorAll('.draw');
    ps.forEach(function(p,i){
      var L=p.getTotalLength();p.style.strokeDasharray=L;p.style.strokeDashoffset=rm?0:L;
      if(!rm){p.getBoundingClientRect();p.style.transition='stroke-dashoffset '+(i?1.5:1)+'s cubic-bezier(.45,0,.2,1) '+(i?.95:.25)+'s'}
    });
    requestAnimationFrame(function(){requestAnimationFrame(function(){ps.forEach(function(p){p.style.strokeDashoffset=0});chart.classList.add('drawn')})});
  }

  /* stage tabs */
  var tabs=d.querySelectorAll('[role=tab]');
  function pick(b,focus){
    tabs.forEach(function(x){var on=x===b;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;var p=d.getElementById(x.getAttribute('aria-controls'));p.hidden=!on;p.classList.toggle('show',on)});
    if(focus)b.focus();
    if(window.goatcounter&&goatcounter.count)goatcounter.count({path:'he-stage-'+b.dataset.k,event:true});
  }
  tabs.forEach(function(b,i){
    b.addEventListener('click',function(){pick(b)});
    b.addEventListener('keydown',function(e){var k=e.key,n=null;
      if(k==='ArrowLeft'||k==='ArrowDown')n=tabs[(i+1)%tabs.length];
      if(k==='ArrowRight'||k==='ArrowUp')n=tabs[(i-1+tabs.length)%tabs.length];
      if(n){e.preventDefault();pick(n,true)}});
  });

  /* guide toc highlight */
  var tl=d.querySelectorAll('.toc a');
  if(tl.length&&'IntersectionObserver' in window){
    var map={};tl.forEach(function(a){map[a.getAttribute('href').slice(1)]=a});
    var io2=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){tl.forEach(function(a){a.classList.remove('on')});var a=map[e.target.id];if(a)a.classList.add('on')}})},{rootMargin:'-20% 0px -70% 0px'});
    Object.keys(map).forEach(function(id){var h=d.getElementById(id);if(h)io2.observe(h)});
  }

  addEventListener('scroll',onScroll,{passive:true});onScroll();
})();
/* phone menu */
(function(){var d=document,b=d.querySelector('.mbtn');if(!b)return;
function set(o){d.body.classList.toggle('open',o);b.setAttribute('aria-expanded',o)}
b.addEventListener('click',function(){set(!d.body.classList.contains('open'))});
d.querySelectorAll('.sheet a').forEach(function(a){a.addEventListener('click',function(){set(false)})});
d.addEventListener('keydown',function(e){if(e.key==='Escape')set(false)});
})();
