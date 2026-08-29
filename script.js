(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = window.matchMedia('(hover:hover) and (pointer:fine)').matches;

  /* ---------------------------------------------------------------------
     Loader
  --------------------------------------------------------------------- */
  const loader = document.getElementById('loader');
  document.body.classList.add('no-scroll');

  function hideLoader(){
    loader.classList.add('is-hidden');
    document.body.classList.remove('no-scroll');
  }
  const loaderDelay = reduceMotion ? 300 : 2400;
  window.addEventListener('load', () => setTimeout(hideLoader, loaderDelay));
  // safety net in case 'load' is slow to fire
  setTimeout(hideLoader, loaderDelay + 3000);

  /* ---------------------------------------------------------------------
     Custom cursor
  --------------------------------------------------------------------- */
  if (canHover && !reduceMotion) {
    const dot = document.getElementById('cursorDot');
    const ring = document.getElementById('cursorRing');
    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let rx = mx, ry = my;

    window.addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%,-50%)`;
    });

    function ringLoop(){
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%)`;
      requestAnimationFrame(ringLoop);
    }
    ringLoop();

    document.querySelectorAll('[data-cursor-hover], a, button').forEach(el => {
      el.addEventListener('mouseenter', () => ring.classList.add('is-active'));
      el.addEventListener('mouseleave', () => ring.classList.remove('is-active'));
    });
  } else {
    document.getElementById('cursorDot')?.remove();
    document.getElementById('cursorRing')?.remove();
  }

  /* ---------------------------------------------------------------------
     Scroll progress bar + nav state + back-to-top
  --------------------------------------------------------------------- */
  const progressBar = document.getElementById('progressBar');
  const nav = document.getElementById('nav');
  const toTop = document.getElementById('toTop');

  function onScroll(){
    const scrollTop = window.scrollY;
    const height = document.documentElement.scrollHeight - window.innerHeight;
    const pct = height > 0 ? (scrollTop / height) * 100 : 0;
    progressBar.style.width = pct + '%';

    nav.classList.toggle('is-scrolled', scrollTop > 40);
    toTop.classList.toggle('is-visible', scrollTop > 700);
  }
  window.addEventListener('scroll', onScroll, { passive:true });
  onScroll();

  toTop.addEventListener('click', () => window.scrollTo({ top:0, behavior: reduceMotion ? 'auto' : 'smooth' }));

  /* ---------------------------------------------------------------------
     Mobile nav
  --------------------------------------------------------------------- */
  const burger = document.getElementById('navBurger');
  const navMobile = document.getElementById('navMobile');

  function closeMobileNav(){
    navMobile.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
  }
  burger.addEventListener('click', () => {
    const open = navMobile.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', String(open));
  });
  navMobile.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMobileNav));

  /* ---------------------------------------------------------------------
     Drip dividers (signature motif)
  --------------------------------------------------------------------- */
  const rootStyle = getComputedStyle(document.documentElement);
  const colorMap = {
    cream: rootStyle.getPropertyValue('--cream-2').trim() || '#fbf5e9',
    cocoa: rootStyle.getPropertyValue('--cocoa-950').trim() || '#190c07'
  };

  document.querySelectorAll('.divider').forEach(divider => {
    const dripColor = colorMap[divider.dataset.above] || colorMap.cocoa;
    const bgColor = colorMap[divider.dataset.below] || colorMap.cream;
    divider.style.background = bgColor;

    const row = document.createElement('div');
    row.className = 'drip-row';
    const count = window.innerWidth < 640 ? 16 : 30;

    for (let i = 0; i < count; i++) {
      const drip = document.createElement('span');
      drip.className = 'drip';
      const h = 10 + Math.round(Math.sin(i * 1.7) * 10 + Math.random() * 22);
      drip.style.height = Math.max(8, h) + 'px';
      drip.style.background = dripColor;
      drip.style.animationDelay = (i % 7) * 0.18 + 's';
      row.appendChild(drip);
    }
    divider.appendChild(row);
  });

  /* ---------------------------------------------------------------------
     Scroll reveal (IntersectionObserver)
  --------------------------------------------------------------------- */
  document.querySelectorAll('.feature-list li[data-reveal]').forEach((el, i) => {
    el.style.setProperty('--i', i);
  });

  const revealTargets = document.querySelectorAll('[data-reveal]');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
  revealTargets.forEach(el => revealObserver.observe(el));

  const cakeStack = document.querySelector('[data-reveal-cake]');
  if (cakeStack) {
    const cakeObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          cakeObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.35 });
    cakeObserver.observe(cakeStack);
  }

  /* ---------------------------------------------------------------------
     Hero: mousemove tilt + scroll parallax
  --------------------------------------------------------------------- */
  const heroTilt = document.getElementById('heroTilt');
  const heroStage = document.querySelector('.hero__stage');

  if (heroTilt && canHover && !reduceMotion) {
    heroStage.addEventListener('mousemove', (e) => {
      const rect = heroStage.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      heroTilt.style.transform = `rotateX(${(-py * 14).toFixed(2)}deg) rotateY(${(px * 16).toFixed(2)}deg)`;
    });
    heroStage.addEventListener('mouseleave', () => {
      heroTilt.style.transform = '';
    });
  }

  const heroSection = document.getElementById('hero');
  const heroCopy = document.querySelector('.hero__copy');
  let ticking = false;

  function parallaxHero(){
    if (!heroSection) return;
    const rect = heroSection.getBoundingClientRect();
    const progress = Math.min(Math.max(-rect.top / (rect.height * 0.9), 0), 1);
    if (!reduceMotion) {
      heroStage.style.transform = `translateY(${progress * 60}px) scale(${1 - progress * 0.08})`;
      heroCopy.style.transform = `translateY(${progress * 40}px)`;
      heroCopy.style.opacity = String(1 - progress * 1.1);
    }
    ticking = false;
  }
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(parallaxHero);
      ticking = true;
    }
  }, { passive:true });
  parallaxHero();

  /* ---------------------------------------------------------------------
     Hero particle crumbs (canvas)
  --------------------------------------------------------------------- */
  const canvas = document.getElementById('particleCanvas');
  if (canvas && !reduceMotion) {
    const ctx = canvas.getContext('2d');
    let particles = [];
    let w, h;

    function resize(){
      w = canvas.width = canvas.offsetWidth;
      h = canvas.height = canvas.offsetHeight;
    }
    function makeParticles(){
      const count = w < 700 ? 18 : 34;
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.4 + Math.random() * 2.6,
        speed: 0.15 + Math.random() * 0.35,
        drift: (Math.random() - 0.5) * 0.4,
        sway: Math.random() * Math.PI * 2,
        opacity: 0.15 + Math.random() * 0.35,
        color: Math.random() > 0.7 ? '201,154,74' : '122,75,46'
      }));
    }
    resize();
    makeParticles();
    window.addEventListener('resize', () => { resize(); makeParticles(); });

    function draw(){
      ctx.clearRect(0, 0, w, h);
      particles.forEach(p => {
        p.sway += 0.01;
        p.y -= p.speed;
        p.x += Math.sin(p.sway) * 0.3 + p.drift * 0.05;
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${p.opacity})`;
        ctx.fill();
      });
      requestAnimationFrame(draw);
    }
    draw();
  }

  /* ---------------------------------------------------------------------
     Tilt effect for cards / menu items / gallery
  --------------------------------------------------------------------- */
  function attachTilt(selector, strength){
    if (!canHover || reduceMotion) return;
    document.querySelectorAll(selector).forEach(card => {
      card.style.transformStyle = 'preserve-3d';
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-py * strength).toFixed(2)}deg) rotateY(${(px * strength).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }
  attachTilt('[data-tilt]', 8);
  attachTilt('[data-tilt-sm]', 5);

  /* ---------------------------------------------------------------------
     Menu tabs
  --------------------------------------------------------------------- */
  const tabs = document.querySelectorAll('.menu__tab');
  const items = document.querySelectorAll('.menu-item');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => { t.classList.remove('is-active'); t.setAttribute('aria-selected','false'); });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected','true');
      const cat = tab.dataset.cat;
      items.forEach(item => {
        item.hidden = item.dataset.cat !== cat;
      });
    });
  });

  /* ---------------------------------------------------------------------
     Footer year
  --------------------------------------------------------------------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

})();
