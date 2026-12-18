/* =========================================================================
   main.js — 动效全部在这里
   依赖（vendor/）：gsap、ScrollTrigger、SplitText、Lenis
   结构：时钟 → 平滑滚动 → 光标 → 粒子 → 文字拆分 → 横向作品 → 联系页 →
         加载动画 → 启动
   ========================================================================= */
(() => {
  'use strict';

  const reduce  = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  const DESKTOP = '(min-width: 861px)';

  gsap.registerPlugin(ScrollTrigger, SplitText);

  /* ======================================================================
     1. 双时区时钟（页眉 + 页脚）
     ====================================================================== */
  const clocks = [...document.querySelectorAll('[data-clock]')];
  const fmt = {};
  function tickClocks() {
    const now = new Date();
    clocks.forEach(el => {
      const tz = el.dataset.clock;
      fmt[tz] = fmt[tz] || new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false });
      const city = el.dataset.city || '';
      el.textContent = (city ? city + ' ' : '') + fmt[tz].format(now);
    });
  }
  tickClocks();
  setInterval(tickClocks, 1000);

  /* ======================================================================
     2. Lenis 平滑滚动 + 锚点跳转
     ====================================================================== */
  const lenis = new Lenis({ lerp: reduce ? 1 : 0.09, smoothWheel: !reduce, wheelMultiplier: 1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();

  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (!id || id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { duration: 1.5, easing: t => 1 - Math.pow(1 - t, 4) });
    });
  });

  /* ======================================================================
     3. 自定义光标
     ====================================================================== */
  if (!isTouch) {
    const cur  = document.querySelector('.cursor');
    const dot  = cur.querySelector('.cursor-dot');
    const ring = cur.querySelector('.cursor-ring');
    gsap.set([dot, ring], { xPercent: -50, yPercent: -50 });

    const rx = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3.out' });
    const ry = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3.out' });
    const dx = gsap.quickTo(dot,  'x', { duration: 0.12, ease: 'power2.out' });
    const dy = gsap.quickTo(dot,  'y', { duration: 0.12, ease: 'power2.out' });

    window.addEventListener('mousemove', e => {
      document.body.classList.add('cursor-ready');
      rx(e.clientX); ry(e.clientY);
      dx(e.clientX); dy(e.clientY);
    }, { passive: true });

    document.querySelectorAll('a, button, [data-cursor]').forEach(el => {
      el.addEventListener('mouseenter', () => {
        const mode = el.dataset.cursor;
        cur.classList.toggle('is-view',  mode === 'view');
        cur.classList.toggle('is-hover', mode !== 'view');
      });
      el.addEventListener('mouseleave', () => cur.classList.remove('is-hover', 'is-view'));
    });
  }

  /* ======================================================================
     4. 粒子 canvas（麦色微尘）
     ====================================================================== */
  const canvas = document.getElementById('dust');
  if (canvas && !reduce) {
    const ctx = canvas.getContext('2d');
    let W = 0, H = 0, parts = [], raf = 0;
    const mouse = { x: -9999, y: -9999 };

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      makeParts();
    }

    function makeParts() {
      const count = W < 700 ? 46 : 110;
      parts = Array.from({ length: count }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        r: Math.random() * 1.5 + 0.4,
        a: Math.random() * 0.45 + 0.12,
        vy: -(Math.random() * 0.22 + 0.06),
        vx: (Math.random() - 0.5) * 0.12,
        ph: Math.random() * Math.PI * 2,
        sp: Math.random() * 0.012 + 0.004
      }));
    }

    function draw(now) {
      const t = now / 1000;
      ctx.clearRect(0, 0, W, H);
      for (const p of parts) {
        p.y += p.vy;
        p.x += p.vx + Math.sin(t * p.sp * 60 + p.ph) * 0.18;
        if (p.y < -12) { p.y = H + 12; p.x = Math.random() * W; }
        if (p.x < -12) p.x = W + 12;
        if (p.x > W + 12) p.x = -12;

        const near = Math.max(0, 1 - Math.hypot(p.x - mouse.x, p.y - mouse.y) / 170);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r + near * 1.4, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(217,178,95,${(p.a + near * 0.5).toFixed(3)})`;
        ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    }

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    window.addEventListener('mouseout', () => { mouse.x = -9999; mouse.y = -9999; });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else raf = requestAnimationFrame(draw);
    });

    resize();
    raf = requestAnimationFrame(draw);
  }

  /* ======================================================================
     5. 文字与滚动动效（字体加载完再拆字，避免换行位置算错）
     ====================================================================== */
  function initAnimations() {
    /* 5.1 About 大字：逐词从 15% 灰点亮到全白 */
    const st = document.querySelector('[data-split-words]');
    if (st && !reduce) {
      const split = SplitText.create(st, { type: 'words' });
      gsap.set(split.words, { opacity: 0.15 });
      gsap.to(split.words, {
        opacity: 1, ease: 'none', stagger: 0.04,
        scrollTrigger: { trigger: st, start: 'top 78%', end: 'bottom 58%', scrub: 0.6 }
      });
    }

    /* 5.2 小元素淡入：基本信息表、底部链接 */
    const fadeItems = gsap.utils.toArray('.facts li, .contact-links li');
    fadeItems.forEach((el, i) => {
      gsap.from(el, {
        y: 26, opacity: 0, duration: 0.9, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true }
      });
    });

    /* 5.3 作品：桌面端钉住 + 横向滚动 */
    const mm = gsap.matchMedia();
    mm.add(DESKTOP, () => {
      const track    = document.querySelector('.work-track');
      const work     = document.querySelector('.work');
      const progress = document.querySelector('[data-work-progress]');
      const counter  = document.querySelector('[data-work-index]');
      const projects = gsap.utils.toArray('.project');

      const distance = () => Math.max(0, track.scrollWidth - document.documentElement.clientWidth);

      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: work,
          start: 'top top',
          end: () => '+=' + distance(),
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: self => {
            const p = self.progress;
            if (progress) gsap.set(progress, { scaleX: p });
            if (counter) counter.textContent = String(Math.min(projects.length, Math.floor(p * projects.length) + 1)).padStart(2, '0');
          }
        }
      });

      /* 卡片里的图随横向滚动做一点错位视差 */
      projects.forEach(project => {
        const visual = project.querySelector('.visual-img, .project-visual img');
        if (!visual) return;
        gsap.fromTo(visual,
          { xPercent: -5, scale: 1.1 },
          {
            xPercent: 5, scale: 1.1, ease: 'none',
            scrollTrigger: {
              trigger: project,
              containerAnimation: tween,
              start: 'left right',
              end: 'right left',
              scrub: true
            }
          }
        );
      });

      return () => {
        /* 切回手机宽度时由 matchMedia 自动清理 */
      };
    });

    /* 5.4 Contact 大字：逐字上滚 hover */
    const big = document.querySelector('[data-roll]');
    if (big && !isTouch) {
      wrapChars(big);
      const chars = [...big.querySelectorAll('.ch')];
      const top   = chars.map(c => c.querySelector('i'));
      const bots  = chars.map(c => c.querySelector('.b'));

      /* .b 在 CSS 里放在 top:100%（可视区下方），用 yPercent -100 把它顶上来 */
      const rollIn = gsap.timeline({ paused: true });
      rollIn.to(top,  { yPercent: -105, duration: 0.55, ease: 'power3.inOut', stagger: 0.022 }, 0)
            .to(bots, { yPercent: -100, duration: 0.55, ease: 'power3.inOut', stagger: 0.022 }, 0);

      big.addEventListener('mouseenter', () => rollIn.restart());
      big.addEventListener('mouseleave', () => rollIn.reverse());
    }
  }

  /* 把元素里的每个字包成 .ch（含上下两层），嵌套标签（em、span）保持原样 */
  function wrapChars(root) {
    const frag = document.createDocumentFragment();

    function walk(node, parent) {
      if (node.nodeType === Node.TEXT_NODE) {
        for (const ch of node.textContent) {
          if (/\s/.test(ch)) { parent.appendChild(document.createTextNode(ch)); continue; }
          const span = document.createElement('span');
          span.className = 'ch';
          const a = document.createElement('i'); a.textContent = ch;
          const b = document.createElement('i'); b.className = 'b'; b.setAttribute('aria-hidden', 'true'); b.textContent = ch;
          span.append(a, b);
          parent.appendChild(span);
        }
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        const clone = node.cloneNode(false);
        [...node.childNodes].forEach(child => walk(child, clone));
        parent.appendChild(clone);
      }
    }

    [...root.childNodes].forEach(child => walk(child, frag));
    root.innerHTML = '';
    root.appendChild(frag);
  }

  /* ======================================================================
     6. 加载动画 + Hero 入场
     ====================================================================== */
  function playIntro() {
    const loader = document.querySelector('.loader');
    const countEl = loader.querySelector('[data-count]');
    const bar = loader.querySelector('[data-bar]');

    gsap.set('.hero-title .line-inner', { yPercent: 112 });
    gsap.set('.hero-meta, .hero-foot > *', { y: 26, opacity: 0 });
    gsap.set('.hero-glow', { opacity: 0 });

    const heroIn = () => {
      const tl = gsap.timeline();
      tl.to('.hero-glow', { opacity: 1, duration: 1.8, ease: 'power1.out' }, 0)
        .to('.hero-title .line-inner', { yPercent: 0, duration: 1.35, ease: 'expo.out', stagger: 0.09 }, 0.05)
        .to('.hero-meta, .hero-foot > *', { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', stagger: 0.09 }, 0.55);
      return tl;
    };

    const finish = () => {
      loader.style.display = 'none';
      document.body.classList.remove('is-loading');
      lenis.start();
      ScrollTrigger.refresh();
    };

    if (reduce) {
      gsap.set('.hero-title .line-inner', { yPercent: 0 });
      gsap.set('.hero-meta, .hero-foot > *, .hero-glow', { y: 0, opacity: 1 });
      finish();
      return;
    }

    const n = { v: 0 };
    const tl = gsap.timeline({ onComplete: finish });

    tl.to(n, {
      v: 100, duration: 1.55, ease: 'power2.inOut',
      onUpdate() {
        countEl.textContent = String(Math.round(n.v)).padStart(3, '0');
        bar.style.transform = `scaleX(${n.v / 100})`;
      }
    }, 0)
    .to('.loader-top span, .loader-count', { opacity: 0, y: -18, duration: 0.45, ease: 'power2.out', stagger: 0.04 }, 1.2)
    .to(loader, { yPercent: -100, duration: 1.05, ease: 'expo.inOut' }, 1.55)
    .add(heroIn(), 1.72);
  }

  /* ======================================================================
     7. 启动
     ====================================================================== */
  const boot = () => {
    initAnimations();
    playIntro();
  };

  if (document.fonts && document.fonts.ready) {
    Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2200))]).then(boot);
  } else {
    window.addEventListener('load', boot);
  }
})();
