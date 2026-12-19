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

// Interactive local portfolio terminal. Commands are fixed, read-only responses.
(()=>{const form=document.getElementById('terminal-form'),input=document.getElementById('terminal-input'),out=document.getElementById('terminal-output');if(!form||!input||!out)return;const replies={help:'Available commands: whoami, skills, projects, approach, contact, clear.\nThis is a local portfolio demo; no system commands are executed.',whoami:'Hariruban P\nAI Cybersecurity Engineer | Application Security | AI × Security\nBuilding practical security tools and learning through hands-on engineering.',skills:'Security: WAPT, VAPT fundamentals, API security review, OWASP ZAP, Burp Suite, Nmap, Wireshark.\nEngineering: Python, Bash, Django, Flask, React, REST APIs.\nData: pandas, Plotly, scikit-learn, Streamlit.',projects:'Featured builds:\n• Ghost Proxy — in development\n• CodeShield — in development\n• Automated Web Vulnerability Scanner — Python / OWASP ZAP\n• Digital Forensics & Incident Response Platform — Flask\nUse the Projects section for the full portfolio.',approach:'01 Scope with written permission.\n02 Map the approved attack surface.\n03 Test safely and methodically.\n04 Validate evidence and impact.\n05 Report clear remediation.\n06 Retest fixes and document residual risk.',contact:'For authorised freelance WAPT / VAPT and API security enquiries:\nphariruban@gmail.com\nUse the Contact section to connect.'};function run(raw){const cmd=raw.trim().toLowerCase();if(!cmd)return;if(cmd==='clear'){out.textContent='';return;}const p=document.createElement('p');p.innerHTML='<span class="term-key">visitor@portfolio:~$</span> '+cmd.replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));out.appendChild(p);const ans=document.createElement('p');ans.textContent=replies[cmd]||'Command not recognised. Type help to see the available commands.';out.appendChild(ans);out.scrollTop=out.scrollHeight;}form.addEventListener('submit',e=>{e.preventDefault();run(input.value);input.value='';});document.querySelectorAll('[data-command]').forEach(b=>b.addEventListener('click',()=>{run(b.dataset.command);input.focus();}));})();

(()=>{const c=document.getElementById('threat-globe-canvas');if(!c)return;const x=c.getContext('2d');let w=0,h=0,d=1,t=0,id=0,ro;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;const nodes=[[48,18],[72,38],[105,-8],[132,28],[165,-18],[198,42],[225,8],[252,-25],[285,32],[315,-8],[340,22]];const land=[[-.82,-.2],[-.7,-.42],[-.48,-.38],[-.4,-.1],[-.52,.12],[-.38,.38],[-.58,.62],[-.75,.4],[-.9,.1],[-.12,-.35],[.04,-.52],[.22,-.42],[.34,-.2],[.24,.04],[.1,.18],[.18,.42],[.02,.56],[-.1,.28],[-.24,.12],[.42,-.38],[.62,-.32],[.84,-.08],[.72,.12],[.5,.16],[.4,-.05]];function size(){const r=c.getBoundingClientRect();d=Math.min(devicePixelRatio||1,2);w=r.width;h=r.height;c.width=Math.max(1,Math.round(w*d));c.height=Math.max(1,Math.round(h*d));x.setTransform(d,0,0,d,0,0)}function draw(){x.clearRect(0,0,w,h);const cx=w/2,cy=h/2,R=Math.min(w*.35,h*.39),a=t*.003;const grad=x.createRadialGradient(cx-R*.35,cy-R*.4,R*.08,cx,cy,R*1.15);grad.addColorStop(0,'rgba(34,105,130,.42)');grad.addColorStop(.72,'rgba(10,32,50,.82)');grad.addColorStop(1,'rgba(5,13,24,.1)');x.save();x.translate(cx,cy);x.fillStyle=grad;x.beginPath();x.arc(0,0,R,0,Math.PI*2);x.fill();x.save();x.beginPath();x.arc(0,0,R,0,Math.PI*2);x.clip();for(let k=-3;k<=3;k++){const yy=k*R*.25,ww=Math.sqrt(Math.max(0,R*R-yy*yy));x.beginPath();x.ellipse(0,yy,ww,Math.max(3,R*.045),0,0,Math.PI*2);x.strokeStyle='rgba(98,218,226,.19)';x.lineWidth=1;x.stroke()}for(let k=0;k<8;k++){x.beginPath();x.ellipse(0,0,R*Math.abs(Math.cos(k*Math.PI/8)),R,0,0,Math.PI*2);x.strokeStyle='rgba(98,218,226,.17)';x.stroke()}x.beginPath();land.forEach(([u,v],i)=>{const px=(u*Math.cos(a)-.15*Math.sin(a))*R,py=v*R*.78;i?x.lineTo(px,py):x.moveTo(px,py)});x.closePath();x.fillStyle='rgba(65,181,187,.18)';x.fill();x.strokeStyle='rgba(95,229,224,.35)';x.stroke();const projected=nodes.map(([lon,lat],i)=>{const L=lon*Math.PI/180+a, B=lat*Math.PI/180;return{x:R*Math.cos(B)*Math.sin(L),y:-R*Math.sin(B),z:Math.cos(B)*Math.cos(L),i}}).filter(p=>p.z>-.18);projected.forEach((p,i)=>{const q=projected[(i+3)%projected.length];x.beginPath();x.moveTo(p.x,p.y);x.quadraticCurveTo((p.x+q.x)/2,(p.y+q.y)/2-16,q.x,q.y);x.strokeStyle='rgba(111,139,255,.32)';x.lineWidth=1.2;x.stroke()});projected.forEach(p=>{const pulse=1+Math.sin(t*.07+p.i)*.55;x.beginPath();x.arc(p.x,p.y,2.1*pulse,0,Math.PI*2);x.fillStyle=p.i%3?'#68e5e1':'#b49bff';x.shadowBlur=14;x.shadowColor=x.fillStyle;x.fill();x.shadowBlur=0});x.restore();x.strokeStyle='rgba(98,228,232,.35)';x.lineWidth=1.2;x.beginPath();x.ellipse(0,0,R*1.16,R*.28,-.18,0,Math.PI*2);x.stroke();x.restore();if(!reduced){t++;id=requestAnimationFrame(draw)}}size();draw();if('ResizeObserver'in window){ro=new ResizeObserver(()=>{cancelAnimationFrame(id);size();draw()});ro.observe(c)}window.addEventListener('pagehide',()=>{cancelAnimationFrame(id);if(ro)ro.disconnect()},{once:true})})();
(()=>{const f=document.getElementById('freelance-enquiry');if(!f)return;f.addEventListener('submit',e=>{e.preventDefault();if(!f.reportValidity())return;const d=new FormData(f),body=['Name: '+d.get('name'),'Email: '+d.get('email'),'Organisation: '+(d.get('organisation')||'Not provided'),'Service: '+d.get('service'),'Target: '+d.get('target'),'Timeline: '+d.get('timeline'),'Authorisation: '+(d.get('authorised')?'Confirmed for discussion; written approval required before testing':''),'Brief: '+d.get('brief')].join('\\n');document.getElementById('enquiry-feedback').textContent='Opening your email app. Please review and send the enquiry there.';location.href='mailto:phariruban@gmail.com?subject='+encodeURIComponent('Freelance security enquiry — '+d.get('service'))+'&body='+encodeURIComponent(body)})})();


// Cinematic interaction layer: pointer-aware card lighting and subtle ambient particles.
(()=> {
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine=window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  if(fine){
    document.querySelectorAll('.project-card,.skill-card,.service-card').forEach(card=>{
      card.addEventListener('pointermove',e=>{
        const r=card.getBoundingClientRect();
        card.style.setProperty('--mx',(e.clientX-r.left)+'px');
        card.style.setProperty('--my',(e.clientY-r.top)+'px');
      },{passive:true});
    });
  }
  if(reduced)return;
  const canvas=document.createElement('canvas');
  canvas.className='ambient-particles';
  canvas.setAttribute('aria-hidden','true');
  Object.assign(canvas.style,{position:'fixed',inset:'0',width:'100%',height:'100%',zIndex:'0',pointerEvents:'none',opacity:'.42'});
  document.body.prepend(canvas);
  const ctx=canvas.getContext('2d',{alpha:true});
  if(!ctx)return;
  let w=0,h=0,dpr=1,raf=0,points=[],last=0;
  const count=()=>Math.min(62,Math.max(22,Math.floor(w*h/26000)));
  function resize(){
    dpr=Math.min(window.devicePixelRatio||1,1.5);w=innerWidth;h=innerHeight;
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    points=Array.from({length:count()},()=>({x:Math.random()*w,y:Math.random()*h,vx:(Math.random()-.5)*.16,vy:(Math.random()-.5)*.16,r:.6+Math.random()*1.15,phase:Math.random()*6.28}));
  }
  function frame(now){
    if(now-last<32){raf=requestAnimationFrame(frame);return}last=now;
    ctx.clearRect(0,0,w,h);
    for(let i=0;i<points.length;i++){
      const p=points[i];p.x+=p.vx;p.y+=p.vy;p.phase+=.008;
      if(p.x<0||p.x>w)p.vx*=-1;if(p.y<0||p.y>h)p.vy*=-1;
      const alpha=.22+(.22*Math.sin(p.phase));
      ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle='rgba(108,226,226,'+alpha+')';ctx.fill();
      for(let j=i+1;j<points.length;j++){
        const q=points[j],dx=p.x-q.x,dy=p.y-q.y,dist=Math.hypot(dx,dy);
        if(dist<112){ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.strokeStyle='rgba(106,170,207,'+((1-dist/112)*.105)+')';ctx.lineWidth=.65;ctx.stroke()}
      }
    }
    raf=requestAnimationFrame(frame);
  }
  resize();raf=requestAnimationFrame(frame);
  window.addEventListener('resize',resize,{passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelAnimationFrame(raf);else if(!reduced)raf=requestAnimationFrame(frame)});
  window.addEventListener('pagehide',()=>cancelAnimationFrame(raf),{once:true});
})();

;(()=>{const buttons=[...document.querySelectorAll('[data-globe-mode]')];const label=document.getElementById('globe-mode-label');const output=document.getElementById('globe-event-text');if(!buttons.length||!label||!output)return;const modes={overview:['OVERVIEW / ALL REGIONS','SIMULATION READY · Illustrative event paths across a fictional connected environment.'],web:['WEB LAYER / APPLICATIONS','SIMULATED PATTERN · Example web-facing activity and application surface signals.'],identity:['IDENTITY / ACCESS','SIMULATED PATTERN · Example identity and access-control events across demo nodes.'],network:['NETWORK / CONNECTIVITY','SIMULATED PATTERN · Example network paths and service-to-service connections.']};buttons.forEach(button=>button.addEventListener('click',()=>{const mode=modes[button.dataset.globeMode];if(!mode)return;buttons.forEach(item=>{const active=item===button;item.classList.toggle('is-active',active);item.setAttribute('aria-pressed',String(active))});label.textContent=mode[0];output.textContent=mode[1]}));buttons.forEach(button=>button.setAttribute('aria-pressed',String(button.classList.contains('is-active'))));})();
