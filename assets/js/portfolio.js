(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    });
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open navigation');
    }));
  }
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
  const progress = document.querySelector('.scroll-progress');
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.width = (max > 0 ? window.scrollY / max * 100 : 0) + '%';
  };
  updateProgress(); window.addEventListener('scroll', updateProgress, {passive:true});
  if (reduceMotion) return;
  document.documentElement.classList.add('js-motion');
  const revealTargets = ['.section-kicker','.about-copy','.portrait-wrap','.section-heading','.skill-card','.project-card','.timeline-item','.education-panel','.contact-panel','.footer'];
  const nodes = [...document.querySelectorAll(revealTargets.join(','))].filter(node => getComputedStyle(node).display !== 'none');
  nodes.forEach((node,index) => {
    node.classList.add('reveal');
    if(node.matches('.skill-card,.project-card')) {
      node.classList.add('stagger-item');
      node.style.setProperty('--reveal-delay',(index%4)*85+'ms');
    }
  });
  if('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}
    }),{threshold:.12,rootMargin:'0px 0px -35px 0px'});
    nodes.forEach(node=>observer.observe(node));
  } else nodes.forEach(node=>node.classList.add('is-visible'));
  const sections=[...document.querySelectorAll('main section[id]')];
  const navLinks=[...document.querySelectorAll('.nav a[href^="#"]')];
  if('IntersectionObserver' in window && navLinks.length) {
    const activeObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting)navLinks.forEach(link=>link.classList.toggle('active',link.getAttribute('href')==='#'+entry.target.id));
    }),{rootMargin:'-35% 0px -55% 0px'});
    sections.forEach(section=>activeObserver.observe(section));
  }
  // Ambient pointer light and layered parallax are desktop-only.
  if(window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
    const glow=document.querySelector('.pointer-glow');
    window.addEventListener('pointermove',event=>{
      if(glow){glow.style.left=event.clientX+'px';glow.style.top=event.clientY+'px';document.body.classList.add('pointer-active');}
    },{passive:true});
    const art=document.querySelector('.hero-art'),core=document.querySelector('.core');
    if(art&&core)art.addEventListener('pointermove',event=>{
      const rect=art.getBoundingClientRect(),x=(event.clientX-rect.left)/rect.width-.5,y=(event.clientY-rect.top)/rect.height-.5;
      core.style.transform='translate3d('+(x*13)+'px,'+(y*13)+'px,22px) rotateX('+(-y*5)+'deg) rotateY('+(x*7)+'deg)';
      art.style.transform='perspective(900px) rotateY('+(x*2.5)+'deg) rotateX('+(-y*2.5)+'deg)';
    });
    if(art)art.addEventListener('pointerleave',()=>{art.style.transform='';if(core)core.style.transform='';});
    document.querySelectorAll('.project-card,.skill-card').forEach(card=>{
      card.addEventListener('pointermove',event=>{
        const r=card.getBoundingClientRect(),x=(event.clientX-r.left)/r.width-.5,y=(event.clientY-r.top)/r.height-.5;
        card.style.transform='perspective(850px) rotateY('+(x*4)+'deg) rotateX('+(-y*4)+'deg) translateY(-5px)';
      });
      card.addEventListener('pointerleave',()=>{card.style.transform='';});
    });
  }
  // Tiny staggered entrance for the hero meta labels.
  document.querySelectorAll('.hero-meta span').forEach((item,i)=>item.style.animation='rise-in .7s '+(.62+i*.12)+'s both');
})();
// Subtle pointer parallax and reveal polish (disabled for touch / reduced motion)
(()=>{const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;const fine=window.matchMedia('(pointer:fine)').matches;if(reduce)return;document.querySelectorAll('.skill-card,.service-card,.project-card').forEach(el=>{el.addEventListener('pointermove',e=>{if(!fine)return;const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;el.style.transform='perspective(850px) rotateY('+(x*4)+'deg) rotateX('+(-y*4)+'deg) translateY(-4px)'});el.addEventListener('pointerleave',()=>{el.style.transform=''})});})();
