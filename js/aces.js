/* ACES design runtime for the Durable site: loads each page's content, then runs the animations. */
(function () {
  var cs0 = document.currentScript, BASE = (cs0 && cs0.getAttribute('data-base')) || 'https://cdn.jsdelivr.net/gh/jeev132004-spec/ACES-final@main/', V = /@[0-9a-f]{40}\//.test(BASE) ? '' : '?t=' + Math.floor(Date.now() / 3600000);
  if (window.__acesLoaded) { window.__acesRender && window.__acesRender(); return; } window.__acesLoaded = true;
  function css(href) { if (document.querySelector('link[href="' + href + '"]')) return; var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; document.head.appendChild(l); }
  function js(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  css('https://fonts.googleapis.com/css2?family=Lato:wght@400;700&family=Merriweather:ital,wght@0,300;0,400;0,700;1,300&display=swap');
  css(BASE + 'css/aces.css' + V);
  function bleed() {
    document.querySelectorAll('.acesx').forEach(function (el) {
      var vw = document.documentElement.clientWidth, m = 0;
      el.style.flex = '0 0 auto'; el.style.maxWidth = 'none'; el.style.boxSizing = 'border-box';
      el.style.width = vw + 'px'; el.style.marginRight = '0px'; el.style.marginLeft = '0px';
      for (var i = 0; i < 12; i++) {
        var r = el.getBoundingClientRect();
        if (Math.abs(r.left) < 0.5) break;
        m -= r.left; el.style.marginLeft = m + 'px';
      }
    });
  }
  var busy = false;
  function run() {
    if (busy) return;
    var hosts = [].slice.call(document.querySelectorAll('.acesx[data-page]:not([data-aces-done])'));
    if (!hosts.length) return;
    busy = true;
    hosts.forEach(function (h) { h.setAttribute('data-aces-done', '1'); });
    if (window.ScrollTrigger) ScrollTrigger.getAll().forEach(function (t) { t.kill(); });
    Promise.all(hosts.map(function (h) {
      return fetch(BASE + 'pages/' + h.getAttribute('data-page') + '.html' + V).then(function (r) { return r.text(); }).then(function (t) { h.innerHTML = t;
        var others = [].slice.call(document.querySelectorAll('script[type="application/ld+json"]:not([data-aces-ld])')).map(function (x) { return x.textContent; }).join(' ');
        [].slice.call(h.querySelectorAll('script[data-aces-ld]')).forEach(function (x) { var m = x.textContent.match(/"@id":"([^"]+#webpage)"/); if (m && others.indexOf(m[1]) > -1) x.parentNode.removeChild(x); });
      });
    })).then(function () {
      bleed(); if (!window.__acesBleedOn) { window.__acesBleedOn = true; window.addEventListener('resize', bleed); }
      return js('https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js');
    }).then(function () { return js('https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js'); })
      .then(function () {
        var sc = window, el = document.querySelector('.acesx');
        for (var p = el && el.parentElement; p && p !== document.documentElement; p = p.parentElement) {
          var cs = getComputedStyle(p);
          if (/(auto|scroll)/.test(cs.overflowY) && p.scrollHeight > p.clientHeight + 5) { sc = p; break; }
        }
        window.__acesScroller = sc;
        ScrollTrigger.defaults({ scroller: sc === window ? window : sc });
        try { APP(); } catch (e) { console.error('ACES app', e); }
        if (document.querySelector('.acesx .hero2')) { try { HOME(); } catch (e) { console.error('ACES home', e); } }
        if (document.querySelector('.acesx .op3d:not([data-3d-done])')) {
          window.ACES_3D_BASE = BASE + 'media3d/';
          (window.__aces3dLib || (window.__aces3dLib = js('https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js')
            .then(function () { return js('https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/loaders/GLTFLoader.js'); })
            .then(function () { return js(BASE + 'js/proc3d.js' + V); })))
            .then(function () { window.__acesInit3d && window.__acesInit3d(); })
            .catch(function (e) { console.error('ACES 3D', e); document.documentElement.classList.add('no-3d'); });
        }
        setTimeout(function () { window.ScrollTrigger && ScrollTrigger.refresh(); }, 600);
        setTimeout(function () { bleed(); window.ScrollTrigger && ScrollTrigger.refresh(); }, 2000);
      }).catch(function (e) { console.error('ACES load', e); })
      .then(function () { busy = false; if (document.querySelector('.acesx[data-page]:not([data-aces-done])')) run(); });
  }
  window.__acesRender = run;
  // Durable swaps pages without reloading: render each new page block as it appears
  var mt; new MutationObserver(function () { clearTimeout(mt); mt = setTimeout(run, 120); }).observe(document.documentElement, { childList: true, subtree: true });
  function APP() { /* ACES site interactions (all pages). Each block runs only if its section exists. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const body = document.querySelector('.acesx') || document.body;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const G = window.gsap, ST = window.ScrollTrigger;
  const motion = !!(G && ST) && !reduce;
  if (!motion) document.querySelectorAll('.acesx').forEach((e) => e.classList.add('no-motion'));
  if (motion) G.registerPlugin(ST);
  const mobile = () => window.matchMedia('(max-width: 820px)').matches;

  /* ---------- header + menu ---------- */
  const bar = $('.bar');
  let lastY = 0;
  const onScroll = () => {
    if (!bar) return; const y = (window.__acesScroller && window.__acesScroller !== window ? window.__acesScroller.scrollTop : window.scrollY);
    bar.classList.toggle('is-solid', y > 40 || !bar.classList.contains('bar--over'));
    // the strip stays fixed in place: it never hides or shrinks while scrolling
    lastY = y;
  };
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

  // keep the current page's link in view on the scrollable strip
  const barNav = $('.bar__nav'), curLink = barNav && $('[aria-current]', barNav);
  if (barNav && curLink && barNav.scrollWidth > barNav.clientWidth) barNav.scrollLeft = Math.max(0, curLink.offsetLeft - 24);
  const menuBtn = $('.bar__menu'), menu = $('#menu'), scrim = $('.scrim');
  const setMenu = (open) => {
    if (!menuBtn) return;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    body.classList.toggle('menu-open', open);
    menu.inert = !open;
    if (open) {
      const first = menu.querySelector('a'); if (first) first.focus({ preventScroll: true });
      if (motion) G.fromTo($$('.menu__list li', menu), { x: 40, opacity: 0 }, { x: 0, opacity: 1, duration: .5, stagger: .04, ease: 'power3.out', delay: .15 });
    }
  };
  if (menu) menu.inert = true;
  menuBtn && menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  scrim && scrim.addEventListener('click', () => setMenu(false));
  menu && menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (menuBtn && menuBtn.getAttribute('aria-expanded') === 'true') { setMenu(false); menuBtn.focus(); }
    $$('.drawer.is-open, .theater.is-open').forEach(closeLayer);
  });

  /* ---------- overlay layers (team drawer, testimonial theater) ---------- */
  let lastFocus = null;
  function openLayer(el) { lastFocus = document.activeElement; el.hidden = false; requestAnimationFrame(() => el.classList.add('is-open')); body.style.overflow = 'hidden'; const c = $('.close', el); c && c.focus({ preventScroll: true }); }
  function closeLayer(el) { el.classList.remove('is-open'); body.style.overflow = ''; setTimeout(() => { el.hidden = true; }, reduce ? 0 : 450); lastFocus && lastFocus.focus({ preventScroll: true }); }
  $$('.drawer, .theater').forEach((el) => {
    el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('.close')) closeLayer(el); });
  });

  /* ---------- floating contact ---------- */
  const fab = $('.fab__btn'), fabPanel = $('#fab-panel');
  if (fab) {
    const setFab = (o) => { fab.setAttribute('aria-expanded', String(o)); fabPanel.hidden = !o; if (o && G && !reduce) G.fromTo(fabPanel, { scale: .85, opacity: 0, y: 10 }, { scale: 1, opacity: 1, y: 0, duration: .35, ease: 'back.out(1.6)' }); };
    fab.addEventListener('click', () => setFab(fab.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('click', (e) => { if (!e.target.closest('.fab')) setFab(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setFab(false); });
  }

  /* ---------- contact tabs + demo forms ---------- */
  const tabs = $$('.tabs [role=tab]'), ink = $('.tabs__ink');
  const moveInk = (t) => { if (!t || !ink) return; ink.style.width = t.offsetWidth + 'px'; ink.style.transform = `translate(${t.offsetLeft}px, ${t.offsetTop + t.offsetHeight - ink.parentElement.offsetHeight}px)`; };
  const select = (t) => { tabs.forEach((x) => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !on; }); moveInk(t); };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => { if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return; const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]; select(n); n.focus(); });
  });
  const curTab = () => tabs.find((t) => t.getAttribute('aria-selected') === 'true');
  window.addEventListener('load', () => { const h = location.hash; const t = h === '#pane-pro' ? $('#tab-pro') : null; if (t) select(t); moveInk(curTab()); }); window.addEventListener('resize', () => moveInk(curTab()));
  $$('.fab [data-tab]').forEach((a) => a.addEventListener('click', (e) => { const t = $('#' + a.dataset.tab); if (t) { e.preventDefault(); select(t); const c = $('#contact'); c && (window.__lenis ? window.__lenis.scrollTo(c) : c.scrollIntoView()); } }));
  $$('form[data-demo]').forEach((f) => f.addEventListener('submit', (e) => { e.preventDefault(); $('.form__note', f).textContent = 'Preview only. On the live site this form sends to ACES exactly as it does today.'; }));

  /* ---------- US map pins (shared by home + find care) ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  const CITY = { wi: [633.3, 175.9, 'Lakeshore Wisconsin', -14, -28, 'end'], ct: [879.4, 203.4, 'Southport, CT', -4, -32, 'end'], sc: [801.3, 414.9, 'Charleston, South Carolina', -20, 10, 'end'] };
  $$('svg.usmap').forEach((svg) => {
    const pinG = $('.usmap__pins', svg), routeG = $('.usmap__routes', svg);
    if (!pinG) return;
    const order = ['wi', 'ct', 'sc'];
    for (let i = 0; i < order.length - 1; i++) {
      const [x1, y1] = CITY[order[i]], [x2, y2] = CITY[order[i + 1]];
      const p = document.createElementNS(NS, 'path'); p.setAttribute('d', `M${x1} ${y1} Q ${(x1 + x2) / 2} ${Math.min(y1, y2) - 70} ${x2} ${y2}`); routeG.appendChild(p);
    }
    Object.entries(CITY).forEach(([k, [x, y, label, lx, ly, anchor]]) => {
      const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'pin pin--' + k); g.setAttribute('transform', `translate(${x} ${y})`);
      g.innerHTML = `<circle class="pin__pulse" r="18"/><path class="pin__head" d="M0 0 C -9 -12 -11 -16 -11 -21 A 11 11 0 1 1 11 -21 C 11 -16 9 -12 0 0 Z"/><circle r="4" cy="-21" fill="#fff"/><text class="pin__label" x="${lx}" y="${ly}" text-anchor="${anchor}">${label}</text>`;
      pinG.appendChild(g);
    });
  });

  /* ---------- network lines (hub to cards) ---------- */
  const net = $('.network');
  const drawNet = () => {
    if (!net) return; const svg = $('.network__lines', net); const box = net.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
    const hub = $('.network__hub', net).getBoundingClientRect();
    const cx = hub.left + hub.width / 2 - box.left, cy = hub.top + hub.height / 2 - box.top, r = hub.width / 2;
    $$('.node', net).forEach((n, i) => {
      const b = n.getBoundingClientRect(); const L = b.left - box.left, T = b.top - box.top, R = L + b.width, B = T + b.height;
      const nx = Math.max(L, Math.min(cx, R)), ny = Math.max(T, Math.min(cy, B));
      const a = Math.atan2(ny - cy, nx - cx); const sx = cx + Math.cos(a) * (r + 24), sy = cy + Math.sin(a) * (r + 24);
      const mx = (sx + nx) / 2, my = (sy + ny) / 2;
      $$('.route', svg)[i].setAttribute('d', `M${sx} ${sy} Q ${mx + (ny - sy) * .15} ${my - (nx - sx) * .15} ${nx} ${ny}`);
    });
  };
  drawNet(); window.addEventListener('resize', drawNet);

  /* ---------- team web lines ---------- */
  const web = $('.web');
  const drawWeb = () => {
    if (!web || mobile()) return; const svg = $('.web__lines', web); const box = web.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`); svg.innerHTML = '';
    const hub = $('.person--hub img', web).getBoundingClientRect(); const hx = hub.left + hub.width / 2 - box.left, hy = hub.top + hub.height / 2 - box.top;
    $$('.person:not(.person--hub) img', web).forEach((im) => {
      const b = im.getBoundingClientRect(); const x = b.left + b.width / 2 - box.left, y = b.top + b.height / 2 - box.top;
      const p = document.createElementNS(NS, 'path'); p.setAttribute('d', `M${hx} ${hy} Q ${(hx + x) / 2} ${Math.min(hy, y) - 40} ${x} ${y}`); svg.appendChild(p);
    });
  };
  drawWeb(); window.addEventListener('resize', drawWeb);
  $$('[data-person]').forEach((btn) => btn.addEventListener('click', () => {
    const d = $('#drawer'); const src = $('#' + btn.dataset.person);
    $('.drawer__photo', d).src = src.dataset.photo; $('.drawer__photo', d).alt = src.dataset.name;
    $('.drawer__body', d).innerHTML = src.innerHTML; openLayer(d);
  }));


  /* ---------- team: lines from the lead to each team member; storyboard frames open one at a time ---------- */
  /* team: filter surgeons by specialty */
  const chips = $$('.spec-chip');
  chips.forEach((c) => c.addEventListener('click', () => {
    const f = c.dataset.filter;
    chips.forEach((x) => x.classList.toggle('is-on', x === c));
    $$('.crew__grid .mate').forEach((m) => {
      const show = f === 'all' || m.dataset.spec === f;
      if (motion) { if (show) { m.hidden = false; G.fromTo(m, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .45, ease: 'power3.out' }); } else m.hidden = true; }
      else m.hidden = !show;
    });
  }));
  $$('.board .frame').forEach((d) => d.addEventListener('toggle', () => {
    if (!d.open) return; $$('.board .frame').forEach((o) => { if (o !== d) o.open = false; });
    if (G && !reduce) G.from($$('.frame__body > *', d), { y: 20, opacity: 0, duration: .6, stagger: .08, ease: 'power3.out' });
  }));

  /* ---------- testimonial theater ---------- */
  $$('[data-story]').forEach((btn) => btn.addEventListener('click', () => {
    const t = $('#theater'); const src = $('#' + btn.dataset.story);
    const img = $('.theater__media img', t);
    if (src.dataset.photo) { img.src = src.dataset.photo; img.alt = src.dataset.alt || ''; img.hidden = false; } else { img.hidden = true; }
    $('.theater__text', t).innerHTML = src.innerHTML; openLayer(t);
    if (motion) G.from($$('.theater__text > *', t), { y: 30, opacity: 0, duration: .7, stagger: .1, ease: 'power3.out', delay: .2 });
  }));

  /* ---------- podcast wave bars ---------- */
  $$('.cast__wave').forEach((w, k) => { w.innerHTML = Array.from({ length: 22 }, (_, i) => `<i style="height:${20 + Math.round(70 * Math.abs(Math.sin((i + 1) * (k + 2) * .7)))}%;animation-delay:${(i % 6) * .08}s"></i>`).join(''); });

  if (motion && $('.crew__grid')) { G.from('.mate', { y: 60, opacity: 0, duration: 1, stagger: .12, ease: 'power3.out', scrollTrigger: { trigger: '.crew__grid', start: 'top 80%', once: true } }); G.from('.thero__img', { scale: 1.08, duration: 1.6, ease: 'power3.out' }); }
  if (!motion) {
    $$('.flight__shot').forEach((s, i) => { if (i) s.style.clipPath = 'none'; });
    $$('.flight__step').forEach((s) => { s.style.opacity = 1; s.style.position = 'static'; s.style.transform = 'none'; s.style.fontSize = '1.5rem'; s.style.margin = '.4em 0'; });
    $$('.flight__end, .loc').forEach((e) => { e.style.opacity = 1; e.style.visibility = 'visible'; });
    $$('.lc-step').forEach((s) => s.classList.add('is-on'));
    return;
  }

  /* ---------- home intro: logo forms (wing, A, wordmark), then dive into the cross (about 1.5 s) ---------- */
  const intro = $('.intro');
  const heroIn = () => {
    const title = $('[data-split]');
    if (!title) return;
    title.innerHTML = title.textContent.trim().split(' ').map((w) => `<span class="w"><span>${w}</span></span>`).join(' ');
    G.timeline({ defaults: { ease: 'power3.out' } })
      .from($$('.w>span', title), { yPercent: 110, duration: .8, stagger: .06 })
      .from($$('.hero__sub, .hero__copy, .hero .actions, .film__sub, .film__copy > p, .film__copy .actions, .hud, .film__cue'), { y: 22, opacity: 0, duration: .7, stagger: .08 }, '-=.5')
      .from('.bar', { y: -20, opacity: 0, duration: .6 }, '<');
  };
  if (intro) {
    window.scrollTo(0, 0);
    const tl = G.timeline({ defaults: { ease: 'power3.out' }, onComplete: () => intro.classList.add('is-done') });
    tl.fromTo('.intro__part--wing', { clipPath: 'inset(26% 50% 18% 50%)' }, { clipPath: 'inset(26% 0% 18% 0%)', duration: .45, ease: 'power2.out' })
      .from('.intro__part--wing', { y: 18, duration: .45 }, 0)
      .fromTo('.intro__part--word', { y: -14, opacity: 0 }, { y: 0, opacity: 1, duration: .3 }, .25)
      .fromTo('.intro__part--team', { y: 10, opacity: 0, letterSpacing: 0 }, { y: 0, opacity: 1, duration: .3 }, .35)
      .to('.intro__logo', { scale: 28, transformOrigin: '50% 52%', duration: .7, ease: 'expo.in' }, .75)
      .to(intro, { opacity: 0, duration: .25, ease: 'none' }, 1.25)
      .add(heroIn, 1.2);
  } else { heroIn(); }

  /* ---------- page hero entrances ---------- */
  $$('.phero__inner, .subhero .wrap').forEach((el) => G.from(el.children, { y: 30, opacity: 0, duration: .9, stagger: .1, ease: 'power3.out', delay: .1 }));
  $$('.phero__media').forEach((m) => G.fromTo(m, { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: m.parentElement, start: 'top top', end: 'bottom top', scrub: true } }));

  /* ---------- generic reveals: elements stay visible at rest; they rise in once ---------- */
  $$('[data-rise]').forEach((g) => {
    const kids = g.dataset.rise === 'self' ? [g] : [...g.children];
    G.from(kids, { y: 40, opacity: 0, duration: .9, stagger: .09, ease: 'power3.out', scrollTrigger: { trigger: g, start: 'top 85%', once: true } });
  });
  $$('[data-slide]').forEach((g) => G.from(g.children, { x: 140, opacity: 0, duration: 1, stagger: .14, ease: 'power3.out', scrollTrigger: { trigger: g, start: 'top 80%', once: true } }));

  /* ---------- flight: four stills, each wipes up over the last (climb), jet rides the route ---------- */
  const flight = $('.flight');
  if (flight) {
    const shots = $$('.flight__shot', flight), steps = $$('.flight__step', flight);
    const tl = G.timeline({ scrollTrigger: { trigger: flight, start: 'top top', end: 'bottom bottom', scrub: .5 } });
    const n = shots.length; const seg = 10 / n;
    shots.forEach((s, i) => {
      const img = $('img', s);
      tl.fromTo(img, { yPercent: 4, scale: 1.08 }, { yPercent: -4, scale: 1, ease: 'none', duration: seg + 1 }, Math.max(0, i * seg - .5));
      if (i) tl.fromTo(s, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.inOut', duration: .9 }, i * seg - .45);
    });
    steps.forEach((s, i) => {
      const t = i * seg + .2;
      tl.fromTo(s, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .5, ease: 'power2.out' }, t);
      if (i < steps.length - 1) tl.to(s, { opacity: 0, y: -40, duration: .45, ease: 'power2.in' }, t + seg - .75);
    });
    tl.fromTo('.flight__jet', { top: '0%' }, { top: '100%', ease: 'none', duration: 10 }, 0)
      .to('.flight__steps, .flight__route', { opacity: 0, duration: .3 }, 9)
      .fromTo('.flight__end', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .6 }, 9.1);
  }

  /* ---------- founder ---------- */
  if ($('.founder')) {
    G.fromTo('.founder__photo img', { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.founder', start: 'top bottom', end: 'bottom top', scrub: true } });
    G.from('.founder__text > *', { x: 60, opacity: 0, duration: 1, stagger: .12, ease: 'power3.out', scrollTrigger: { trigger: '.founder', start: 'top 55%', once: true } });
  }

  /* ---------- network: hub grows, routes draw, cards branch out ---------- */
  if (net) {
    const routes = $$('.route', net);
    const tl = G.timeline({ scrollTrigger: { trigger: net, start: 'top 70%', once: true } });
    tl.from('.network__hub', { scale: .5, opacity: 0, duration: .9, ease: 'back.out(1.4)' });
    $$('.node', net).forEach((n, i) => {
      tl.fromTo(routes[i], { strokeDashoffset: 900, opacity: 0 }, { strokeDashoffset: 0, opacity: 1, duration: 1, ease: 'power2.out' }, .5 + i * .3)
        .from(n, { scale: .85, opacity: 0, duration: .9, ease: 'power3.out' }, .65 + i * .3);
    });
    G.to(routes, { strokeDashoffset: -64, duration: 3, ease: 'none', repeat: -1, delay: 2 });
  }

  /* ---------- home map band ---------- */
  const mb = $('.mapband');
  if (mb) {
    const tl = G.timeline({ scrollTrigger: { trigger: mb, start: 'top 60%', once: true } });
    tl.fromTo($('.usmap', mb), { scale: 2.6, transformOrigin: '80% 40%' }, { scale: 1, duration: 1.8, ease: 'power3.inOut' })
      .from($$('.st.on', mb), { fill: '#dbe5ec', duration: .6, stagger: .15 }, '-=.6')
      .from($$('.pin', mb), { y: -60, opacity: 0, duration: .7, stagger: .25, ease: 'bounce.out' }, '-=.2')
      .from($$('.pin__label', mb), { opacity: 0, duration: .5, stagger: .25 }, '-=.6')
      .from($$('.usmap__routes path', mb), { opacity: 0, duration: .8, stagger: .2 }, '-=.4')
      .from('.mapband__panel', { x: 80, opacity: 0, duration: 1, ease: 'power3.out' }, .4);
    G.to($$('.pin__pulse', mb), { attr: { r: 30 }, opacity: 0, duration: 1.8, repeat: -1, ease: 'power1.out', stagger: .4, delay: 3 });
  }

  /* ---------- find care: locations tour (zoom WI → SC → CT) ---------- */
  const locs = $('.locs');
  if (locs) {
    const svg = $('.usmap', locs); const cards = $$('.loc', locs);
    const m = mobile();
    const vb = (x, y, w) => { const h = w * (m ? 1.1 : 0.62); const cx = m ? x : x + w * 0.22; const cy = m ? y + h * 0.18 : y; return `${cx - w / 2} ${cy - h / 2} ${w} ${h}`; };
    const views = { all: '0 0 975 610', wi: vb(633, 190, 360), sc: vb(801, 405, 360), ct: vb(879, 205, 300) };
    const st = { v: 0 };
    const seq = ['all', 'wi', 'sc', 'ct', 'all'];
    const parse = (s) => s.split(' ').map(Number);
    const tl = G.timeline({ scrollTrigger: { trigger: locs, start: 'top top', end: 'bottom bottom', scrub: .6 } });
    const box = { x: 0, y: 0, w: 975, h: 610 };
    const apply = () => svg.setAttribute('viewBox', `${box.x} ${box.y} ${box.w} ${box.h}`);
    seq.forEach((k, i) => { if (!i) return; const [x, y, w, h] = parse(views[k]); tl.to(box, { x, y, w, h, duration: 1, ease: 'power2.inOut', onUpdate: apply }, (i - 1) * 1.6); });
    cards.forEach((c, i) => {
      const t = i * 1.6 + .8;
      tl.fromTo(c, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: .4 }, t);
      if (i < cards.length - 1) tl.to(c, { autoAlpha: 0, y: -40, duration: .4 }, t + 1.2);
    });
    G.from($$('.pin', locs), { y: -50, opacity: 0, duration: .7, stagger: .2, ease: 'bounce.out', scrollTrigger: { trigger: locs, start: 'top 70%', once: true } });
  }

  /* ---------- find care: lap chole steps ---------- */
  const lc = $('.lc');
  if (lc && !mobile()) {
    const steps = $$('.lc-step', lc); const n = steps.length;
    const parts = (i) => $$(`[data-s="${i}"]`, lc);
    $$('[data-s]', lc).forEach((p) => G.set(p, { opacity: 0 }));
    const tl = G.timeline({ scrollTrigger: { trigger: lc, start: 'top top', end: 'bottom bottom', scrub: .5,
      onUpdate: (self) => { const k = Math.min(n - 1, Math.floor(self.progress * n)); steps.forEach((s, i) => s.classList.toggle('is-on', i === k)); } } });
    for (let i = 0; i < n; i++) tl.to(parts(i), { opacity: 1, duration: .6, stagger: .1 }, i).to({}, { duration: .4 });
    tl.to('#lc-gb', { x: 0, y: 150, scale: .3, opacity: 0, transformOrigin: '50% 50%', duration: .8 }, n - 1 + .2);
    tl.to('#lc-belly', { scale: 1.04, transformOrigin: '50% 60%', duration: .6 }, 1);
  } else if (lc) { $$('[data-s]', lc).forEach((p) => G.set(p, { opacity: 1 })); steps_on(); }
  function steps_on() { $$('.lc-step').forEach((s) => s.classList.add('is-on')); }

  /* ---------- team reel: horizontal ride through full-screen portraits ---------- */
  const reel = $('.reel');
  if (reel) {
    const track = $('.reel__track', reel), cards = $$('.reel__card', reel), count = $('.reel__count', reel);
    const tl = G.timeline({ scrollTrigger: { trigger: reel, start: 'top top', end: 'bottom bottom', scrub: .6, snap: { snapTo: 1 / (cards.length - 1), duration: { min: .2, max: .6 }, delay: .05, ease: 'power2.inOut' },
      onUpdate: (s) => { if (count) count.textContent = `${Math.min(cards.length, Math.floor(s.progress * cards.length) + 1)} / ${cards.length}`; } } });
    tl.to(track, { x: () => -(track.scrollWidth - window.innerWidth), ease: 'none' });
    cards.forEach((c) => G.fromTo($('.reel__portrait', c) || $('img', c), { scale: 1.08 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: c, containerAnimation: tl, start: 'left right', end: 'right left', scrub: true } }));
  }

  /* ---------- about: jet rides the waypoints, dial needles swing ---------- */
  const wps = $('.waypoints');
  if (wps) {
    const jet = $('.waypoints__jet', wps);
    G.fromTo(jet, { left: mobile() ? -6 : '0%', top: mobile() ? '0%' : 6 }, mobile() ? { top: '100%', ease: 'none', scrollTrigger: { trigger: wps, start: 'top 75%', end: 'bottom 45%', scrub: true } } : { left: 'calc(100% - 30px)', ease: 'none', scrollTrigger: { trigger: wps, start: 'top 75%', end: 'bottom 40%', scrub: true } });
  }
  $$('.dial').forEach((d, i) => {
    const needle = $('.dial__needle', d), arc = $('.dial__arc', d);
    const tl = G.timeline({ scrollTrigger: { trigger: d, start: 'top 85%', once: true } });
    tl.fromTo(needle, { rotation: -120, svgOrigin: '90 90' }, { rotation: [40, 70, 20, 55][i % 4], svgOrigin: '90 90', duration: 1.6, ease: 'elastic.out(1, .5)' }, i * .1)
      .fromTo(arc, { strokeDashoffset: 380 }, { strokeDashoffset: [140, 100, 160, 120][i % 4], duration: 1.4, ease: 'power2.out' }, i * .1);
  });
  $$('.trait svg').forEach((s) => {
    const paths = $$('path, circle, line, polyline, rect', s);
    paths.forEach((p) => { const l = p.getTotalLength ? p.getTotalLength() : 200; p.style.strokeDasharray = l; p.style.strokeDashoffset = l; });
    G.to(paths, { strokeDashoffset: 0, duration: 1.4, stagger: .12, ease: 'power2.out', scrollTrigger: { trigger: s, start: 'top 85%', once: true } });
  });
  if ($('.pact')) G.fromTo('.pact__link path', { strokeDashoffset: 0 }, { strokeDashoffset: -52, duration: 1.6, repeat: -1, ease: 'none' });
  if ($('.finalword')) G.fromTo('.finalword img', { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.finalword', start: 'top bottom', end: 'bottom top', scrub: true } });


  /* ---------- about: jet descends the route as you scroll ---------- */
  const descent = $('.descent');
  if (descent) {
    const stops = $$('.stop', descent);
    const litStops = () => { const j = $('.descent__jet', descent).getBoundingClientRect(); stops.forEach((st) => { const ic = $('.stop__ic', st) || st; const r = ic.getBoundingClientRect(); st.classList.toggle('lit', j.top + j.height / 2 >= r.top + r.height / 2 - 4); }); };
    G.fromTo('.descent__jet', { top: '0%' }, { top: '100%', ease: 'none', onUpdate: litStops, scrollTrigger: { trigger: descent, start: 'top 70%', end: 'bottom 40%', scrub: .4 } });
  }
  /* about: a jet flies down the rail at the left edge; each section's icon lights as the jet reaches it */
  const rail = $('.rail');
  if (rail) {
    const wps = $$('.wp'), pts = $('.rail__pts', rail), fill = $('.rail__fill', rail), rj = $('.rail__jet', rail);
    const main = $('#main');
    let marks = [];
    const place = () => {
      const top = main.offsetTop, span = main.offsetHeight - window.innerHeight;
      pts.innerHTML = '';
      marks = wps.map((w) => { const y = w.getBoundingClientRect().top + (window.__acesScroller && window.__acesScroller !== window ? window.__acesScroller.scrollTop : window.scrollY) - window.innerHeight * .55; const f = Math.min(1, Math.max(0, (y - top) / span)); const i = document.createElement('i'); i.style.top = (f * 100) + '%'; pts.appendChild(i); return { w, f, i }; });
    };
    place(); window.addEventListener('load', place); window.addEventListener('resize', place);
    ST.create({ trigger: main, start: 'top top', end: 'bottom bottom', onUpdate: (s) => {
      const p = s.progress; rail.classList.toggle('on', (window.__acesScroller && window.__acesScroller !== window ? window.__acesScroller.scrollTop : window.scrollY) > window.innerHeight * .5);
      fill.style.height = (p * 100) + '%'; rj.style.top = (p * 100) + '%';
      marks.forEach((m) => { const on = p >= m.f - .002; m.w.classList.toggle('lit', on); m.i.classList.toggle('lit', on); });
    } });
    // on phones (no rail) each icon lights as its section comes into view
    if (window.innerWidth <= 1100) wps.forEach((w) => ST.create({ trigger: w, start: 'top 60%', onEnter: () => w.classList.add('lit'), onLeaveBack: () => w.classList.remove('lit') }));
  }
  /* about hero collage: shards slide in from alternating sides, then drift at different speeds */
  const shards = $$('.collage__strips .shard');
  if (shards.length) {
    G.from(shards, { yPercent: (i) => (i % 2 ? 110 : -110), duration: 1.3, stagger: .1, ease: 'power4.out', delay: .1 });
    if ($('.collage__copy')) G.from('.collage__copy > *', { y: 40, duration: 1, stagger: .12, ease: 'power3.out', delay: .55 });
    shards.forEach((sh, i) => G.to($('img', sh), { yPercent: [6, -8, 10, -6, 8][i % 5], ease: 'none', scrollTrigger: { trigger: sh.closest('section'), start: 'top top', end: 'bottom top', scrub: true } }));
  }
  $$('.stop__ph img').forEach((img) => G.fromTo(img, { scale: 1.02 }, { scale: 1.22, ease: 'none', scrollTrigger: { trigger: img.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } }));
  /* evolving waveform */
  const wa = $('.pr__wave--a'), wb = $('.pr__wave--b'), blip = $('.pr__blip');
  if (wb) {
    const wave = (amp, freq, ph) => { let d = ''; for (let x = 10; x <= 190; x += 4) { const y = 80 + Math.sin(x * freq + ph) * amp * Math.sin((x - 10) / 180 * Math.PI); d += (d ? 'L' : 'M') + x + ' ' + y.toFixed(1); } return d; };
    const o = { t: 0 };
    G.to(o, { t: 1, duration: 6, repeat: -1, ease: 'none', onUpdate: () => {
      const k = (Math.sin(o.t * Math.PI * 2) + 1) / 2;
      wa.setAttribute('d', wave(26, .05, o.t * 6.28));
      wb.setAttribute('d', wave(10 + 26 * k, .035 + .04 * k, o.t * 12.56));
      const bx = 10 + 180 * o.t, by = 80 + Math.sin(bx * (.035 + .04 * k) + o.t * 12.56) * (10 + 26 * k) * Math.sin((bx - 10) / 180 * Math.PI);
      blip.setAttribute('cx', bx); blip.setAttribute('cy', by);
    } });
  }
  /* film strip slides sideways with scroll */
  const strip = $('.filmstrip__track');
  if (strip) G.fromTo(strip, { x: 0 }, { x: () => -(strip.scrollWidth - window.innerWidth), ease: 'none', scrollTrigger: { trigger: '.filmstrip', start: 'top bottom', end: 'bottom top', scrub: .5, invalidateOnRefresh: true } });

  /* find care: body map */
  const bm = $('.bm');
  if (bm) {
    const btns = $$('.bm__item', bm), spots = $$('.spot', bm), lead = $('.bm__lead', bm);
    const svg = $('.bm__fig svg', bm);
    let auto = true, k = 0, timer;
    const pos = spots.map((s) => s.getAttribute('transform').match(/[\d.]+/g).map(Number));
    const pick = (key) => {
      const i = btns.findIndex((b) => b.dataset.p === key);
      btns.forEach((b) => b.setAttribute('aria-pressed', b.dataset.p === key));
      spots.forEach((s) => s.classList.toggle('on', s.dataset.p === key));
      const num = String(i + 1).padStart(2, '0'), name = $('span', btns[i]).textContent, desc = btns[i].dataset.d || '';
      $('.bm__num', bm).textContent = num; $('.bm__name', bm).textContent = name; $('.bm__desc', bm).textContent = desc;
      const tip = $('.bm__tip', bm);
      $('.bm__tip-n', tip).textContent = num; $('strong', tip).textContent = name; $('p', tip).textContent = desc;
      const [x, y] = pos[i]; const side = x < 150 ? -1 : 1;
      const ex = 14; const sideL = true;
      lead.setAttribute('x1', x); lead.setAttribute('y1', y); lead.setAttribute('x2', ex); lead.setAttribute('y2', y);
      // the box branches off the end of the leader line
      const m = svg.getScreenCTM(), fr = $('.bm__fig', bm).getBoundingClientRect(), pt = svg.createSVGPoint(); pt.x = ex; pt.y = y;
      const sp = pt.matrixTransform(m);
      tip.style.top = (sp.y - fr.top) + 'px'; tip.style.right = (fr.right - sp.x + 6) + 'px'; tip.style.left = 'auto';
      G.fromTo(tip, { opacity: 0, scale: .85, x: 14, yPercent: -50 }, { opacity: 1, scale: 1, x: 0, yPercent: -50, duration: .45, ease: 'back.out(1.8)', overwrite: true });
      G.fromTo(lead, { attr: { 'stroke-dashoffset': 40 } }, { attr: { 'stroke-dashoffset': 0 }, duration: .4, ease: 'power2.out' });
      bm.classList.add('has-pick'); k = i;
    };
    const stop = () => { auto = false; clearInterval(timer); };
    btns.forEach((b) => { b.addEventListener('click', () => { stop(); pick(b.dataset.p); }); b.addEventListener('mouseenter', () => { stop(); pick(b.dataset.p); }); });
    spots.forEach((s) => s.addEventListener('click', () => { stop(); pick(s.dataset.p); }));
    pick(btns[0].dataset.p);
    ST.create({ trigger: bm, start: 'top 60%', end: 'bottom 20%', onToggle: (s) => { clearInterval(timer); if (s.isActive && auto) timer = setInterval(() => pick(btns[(k + 1) % btns.length].dataset.p), 2200); } });
    G.from(spots, { scale: 0, transformOrigin: '50% 50%', opacity: 0, duration: .6, stagger: .06, ease: 'back.out(3)', scrollTrigger: { trigger: svg, start: 'top 75%', once: true } });
    const bodyP = $$('.bm__body', bm); bodyP.forEach((p) => { const l = p.getTotalLength(); p.style.strokeDasharray = l; p.style.strokeDashoffset = l; });
    G.to(bodyP, { strokeDashoffset: 0, duration: 2, ease: 'power2.inOut', scrollTrigger: { trigger: svg, start: 'top 80%', once: true } });
  }

  /* testimonials: photo drifts, quote mark lands, words light up as you read */
  $$('.voice').forEach((v) => {
    const img = $('.voice__photo', v);
    if (window.innerWidth > 820) G.fromTo(img, { yPercent: -4, scale: 1.12 }, { yPercent: 4, scale: 1.04, ease: 'none', scrollTrigger: { trigger: v, start: 'top bottom', end: 'bottom top', scrub: true } });
    G.from($('.voice__q', v), { scale: .3, rotate: -20, opacity: 0, duration: 1, ease: 'back.out(2)', scrollTrigger: { trigger: v, start: 'top 60%', once: true } });
    const p = $('.voice__quote p', v);
    p.innerHTML = p.textContent.trim().split(/\s+/).map((w) => `<span class="wd">${w}</span>`).join(' ');
    const wds = $$('.wd', p);
    ST.create({ trigger: v, start: 'top 65%', end: 'bottom 75%', scrub: true, onUpdate: (s) => { const n = Math.ceil(s.progress * 1.6 * wds.length); wds.forEach((w, i) => w.classList.toggle('on', i < n)); } });
    G.from($$('.voice__name, .voice__title, .voice__play', v), { y: 24, opacity: 0, duration: .8, stagger: .1, ease: 'power3.out', scrollTrigger: { trigger: p, start: 'top 70%', once: true } });
  });
  /* podcasts: covers rise in */
  if ($('.shelf')) G.from('.pod', { y: 50, opacity: 0, duration: .9, stagger: .07, ease: 'power3.out', scrollTrigger: { trigger: '.shelf', start: 'top 85%', once: true } });

  window.addEventListener('load', () => { drawNet(); drawWeb(); ST.refresh(); });
})();
 }
  function HOME() { /* Homepage scenes. Runs after app.js. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const G = window.gsap, ST = window.ScrollTrigger;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = window.matchMedia('(max-width: 820px)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const title = $('[data-drop]');
  if (!G || !ST || reduce) {
    const lg = $('.hero2__logo'); lg && (lg.style.display = 'none');
    $$('.item').forEach((i) => i.classList.add('done')); const pe = $('.panel__end'); pe && pe.classList.add('on');
    $$('.pins .pin').forEach((p) => (p.style.opacity = 1)); $$('.pins .st.on').forEach((s) => s.classList.add('lit')); $$('.coords li').forEach((l) => l.classList.add('on'));
    $$('.ps__row').forEach((r) => r.classList.add('on'));
    return;
  }

  /* ---------- 1. Hero: logo forms (about 0.8 s), flies to the header (0.7 s), headline comes down ---------- */
  title.innerHTML = title.innerHTML.trim().split(/<br\s*\/?>/i).map((line) => (line.trim().match(/[^.!?]+[.!?]?/g) || []).map((sen) => `<span class="nw">${sen.trim().split(/\s+/).map((w) => `<span class="w"><span>${w}</span></span>`).join(' ')}</span>`).join(' ')).join('<br>');
  const big = $('.hero2__logo'), headerLogo = $('.bar__logo');
  headerLogo && G.set(headerLogo, { opacity: 0 });
  G.set($$('.w>span', title), { yPercent: -115 });
  G.set(['.hero2__sub', '.hero2 .actions'], { opacity: 0, y: -24 });
  const flyTo = () => {
    const a = big.getBoundingClientRect(), b = headerLogo.getBoundingClientRect();
    return { x: b.left + b.width / 2 - (a.left + a.width / 2), y: b.top + b.height / 2 - (a.top + a.height / 2), scale: b.width / a.width };
  };
  const intro = G.timeline({ defaults: { ease: 'power3.out' }, delay: .15 });
  intro.fromTo('.hero2__logo .intro__part--wing', { clipPath: 'inset(26% 50% 18% 50%)' }, { clipPath: 'inset(26% 0% 18% 0%)', duration: .42, ease: 'power2.out' })
    .from('.hero2__logo .intro__part--wing', { y: 20, duration: .42 }, 0)
    .fromTo('.hero2__logo .intro__part--word', { y: -16, opacity: 0 }, { y: 0, opacity: 1, duration: .3 }, .22)
    .fromTo('.hero2__logo .intro__part--team', { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: .28 }, .34)
    .to(big, { ...(headerLogo ? flyTo() : { opacity: 0, scale: .7 }), xPercent: -50, yPercent: -50, duration: .7, ease: 'expo.inOut' }, .8)
    .set(headerLogo || {}, { opacity: 1 }, 1.48).set(big, { opacity: 0 }, 1.5)
    .to($$('.w>span', title), { yPercent: 0, duration: .8, stagger: .07, ease: 'back.out(1.2)' }, 1.15)
    .to(['.hero2__sub', '.hero2 .actions'], { opacity: 1, y: 0, duration: .6, stagger: .1 }, 1.45);
  window.addEventListener('resize', () => { if (intro.progress() === 1) big.style.display = 'none'; });
  G.to('.hero2__inner', { y: -80, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero2', start: 'top top', end: 'bottom top', scrub: true } });

  /* ---------- 1a. Problem first: each problem is struck out, then the ACES answer slides in ---------- */
  $$('.ps__row').forEach((row) => {
    const tl = G.timeline({ scrollTrigger: { trigger: row, start: 'top 80%', once: true, onEnter: () => row.classList.add('on') } });
    tl.from($('.ps__prob', row), { x: -30, opacity: 0, duration: .5, ease: 'power3.out' })
      .from($('.ps__arrow', row), { scaleX: mobile ? 1 : 0, scaleY: mobile ? 0 : 1, transformOrigin: mobile ? '50% 0' : '0 50%', duration: .45, ease: 'power2.out' }, '+=.35')
      .from($('.ps__sol', row), { x: 30, opacity: 0, duration: .6, ease: 'power3.out' }, '-=.1');
  });

  /* ---------- 1b. The ACES model: flowchart draws itself as you scroll ---------- */
  const chart = $('.flow__chart');
  if (chart) {
    const wires = $('.flow__wires', chart);
    const N = (k) => $(`.fl[data-n="${k}"]`, chart);
    const edges = [[0, 1], [1, 2], [1, 3], [1, 4], [2, 5], [3, 5], [4, 5]];
    let live = [], dots = [];
    const draw = () => {
      const c = chart.getBoundingClientRect();
      const box = (el) => { const r = el.getBoundingClientRect(); return { l: r.left - c.left, r: r.right - c.left, t: r.top - c.top, b: r.bottom - c.top, cx: r.left - c.left + r.width / 2, cy: r.top - c.top + r.height / 2 }; };
      let html = '';
      edges.forEach(([f, t], i) => {
        const A = box(N(f)), B = box(N(t)); let d, ax, ay, rot;
        if (B.l > A.r - 4) { const x1 = A.r, y1 = A.cy, x2 = B.l - 8, y2 = B.cy, m = (x1 + x2) / 2; d = `M${x1} ${y1} C${m} ${y1} ${m} ${y2} ${x2} ${y2}`; ax = x2; ay = y2; rot = 0; }
        else { const x1 = A.cx, y1 = A.b, x2 = B.cx, y2 = B.t - 8, m = (y1 + y2) / 2; d = `M${x1} ${y1} C${x1} ${m} ${x2} ${m} ${x2} ${y2}`; ax = x2; ay = y2; rot = 90; }
        html += `<path class="w w--ghost" d="${d}"/><path class="w w--live" data-i="${i}" d="${d}"/><path class="w__arrow" data-i="${i}" d="M0 -5 L8 0 L0 5 Z" transform="translate(${ax} ${ay}) rotate(${rot})"/><circle class="w__dot" data-i="${i}" r="3.5" cx="-99" cy="-99"/>`;
      });
      wires.innerHTML = html;
      live = $$('.w--live', wires); dots = $$('.w__dot', wires);
      live.forEach((p) => { const l = p.getTotalLength(); p.style.strokeDasharray = l; p.style.strokeDashoffset = l; p.dataset.l = l; });
      $$('.w__arrow', wires).forEach((a) => (a.style.opacity = 0));
    };
    draw();
    const nodes = $$('.fl', chart);
    G.set(nodes, { opacity: .18, y: 16 });
    const on = (k) => ({ opacity: 1, y: 0, duration: .5, onStart: () => N(k).classList.add('is-on'), onReverseComplete: () => N(k).classList.remove('is-on') });
    const wire = (i) => [live[i], { strokeDashoffset: 0, duration: .6, ease: 'none' }];
    const build = () => {
      const tl = G.timeline({ scrollTrigger: { trigger: chart, start: 'top 85%', end: mobile ? 'bottom 75%' : 'bottom 65%', scrub: .5 } });
      tl.to(N(0), on(0))
        .to(...wire(0)).set($$('.w__arrow', wires)[0], { opacity: 1 })
        .to(N(1), { ...on(1), scale: 1 }, '>-0.1')
        .addLabel('split');
      [1, 2, 3].forEach((i) => tl.to(...wire(i), 'split').set($$('.w__arrow', wires)[i], { opacity: 1 }, 'split+=0.6'));
      [2, 3, 4].forEach((k, j) => tl.to(N(k), on(k), `split+=${0.45 + j * .12}`));
      tl.addLabel('join');
      [4, 5, 6].forEach((i) => tl.to(...wire(i), 'join').set($$('.w__arrow', wires)[i], { opacity: 1 }, 'join+=0.6'));
      tl.to(N(5), { ...on(5), scale: 1.04 }, 'join+=0.5').to({}, { duration: .4 });
      return tl;
    };
    let tl = build();
    // pulses keep travelling along the finished wires
    const pulse = { t: 0 };
    G.to(pulse, { t: 1, duration: 2.4, repeat: -1, ease: 'none', onUpdate: () => {
      live.forEach((p, i) => { const l = +p.dataset.l, off = parseFloat(p.style.strokeDashoffset) || 0; const dot = dots[i]; if (off > 1) { dot.setAttribute('cx', -99); return; } const t = (pulse.t + (i < 1 ? 0 : i < 4 ? .33 : .66)) % 1; const pt = p.getPointAtLength(t * l); dot.setAttribute('cx', pt.x); dot.setAttribute('cy', pt.y); });
    } });
    const rebuild = () => { tl.scrollTrigger && tl.scrollTrigger.kill(); tl.progress(0).kill(); draw(); G.set(nodes, { opacity: .18, y: 16, scale: 1 }); nodes.forEach((n) => n.classList.remove('is-on')); tl = build(); ST.refresh(); };
    let rt, lw = window.innerWidth; window.addEventListener('resize', () => { if (window.innerWidth === lw) return; lw = window.innerWidth; clearTimeout(rt); rt = setTimeout(rebuild, 250); });
    window.addEventListener('load', () => setTimeout(rebuild, 50));
  }

  /* ---------- 2. Patient checklist ticks as you scroll ---------- */
  const items = $$('.item'), count = $('[data-count]'), end = $('.panel__end');
  if (!mobile) {
    ST.create({ trigger: '.preflight', start: 'top top', end: 'bottom bottom', onUpdate: (s) => {
      const n = Math.min(items.length, Math.floor(s.progress * (items.length + 1.2)));
      items.forEach((it, i) => it.classList.toggle('done', i < n)); count.textContent = `${n} / ${items.length}`; end.classList.toggle('on', n >= items.length);
    } });
  } else {
    items.forEach((it, i) => ST.create({ trigger: it, start: 'top 75%', once: true, onEnter: () => { it.classList.add('done'); count.textContent = `${i + 1} / ${items.length}`; if (i === items.length - 1) end.classList.add('on'); } }));
  }

  /* ---------- 3. Air / OR film breathes in ---------- */
  G.fromTo('.dual video', { scale: 1.08 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.dual', start: 'top bottom', end: 'bottom top', scrub: true } });

  /* ---------- 4. Network pulses travel out from the logo ---------- */
  const pulses = $$('.radar .pulse'), routes = $$('.radar .route'), travel = { t: 0 };
  G.to(travel, { t: 1, duration: 2.4, repeat: -1, ease: 'none', onUpdate: () => routes.forEach((r, i) => {
    if (!r.getAttribute('d')) return; const L = r.getTotalLength(); const t = (travel.t + i * .33) % 1; const p = r.getPointAtLength(L * t);
    pulses[i].setAttribute('cx', p.x); pulses[i].setAttribute('cy', p.y); pulses[i].setAttribute('opacity', Math.sin(Math.PI * t));
  }) });

  /* ---------- 5. Regional expansion: each state lights, a beam rises, the pin pops ---------- */
  const svg = $('.pins svg.usmap');
  if (svg) {
    svg.insertAdjacentHTML('afterbegin', '<defs><linearGradient id="beam" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#7cc1e6" stop-opacity="0"/><stop offset="1" stop-color="#7cc1e6" stop-opacity=".85"/></linearGradient></defs>');
    const order = ['wi', 'sc', 'ct'];
    const stateIdx = { wi: 0, sc: 1, ct: 2 };
    const lit = $$('.pins .st.on');
    const beams = order.map((k) => {
      const pin = $('.pins .pin--' + k); const tr = pin.getAttribute('transform').match(/[-\d.]+/g).map(Number);
      const r = document.createElementNS(NS, 'rect'); r.setAttribute('class', 'beam'); r.setAttribute('x', tr[0] - 3); r.setAttribute('width', 6); r.setAttribute('y', tr[1] - 160); r.setAttribute('height', 160); r.setAttribute('rx', 3);
      $('.usmap__pins', svg).insertBefore(r, $('.usmap__pins', svg).firstChild); G.set(r, { scaleY: 0, transformOrigin: '50% 100%', opacity: 0 }); return r;
    });
    // match each lit state path to its key by proximity to the pin
    const keyOfState = (p) => { const b = p.getBBox(); const c = [b.x + b.width / 2, b.y + b.height / 2]; let best = 'wi', d = 1e9; order.forEach((k) => { const tr = $('.pins .pin--' + k).getAttribute('transform').match(/[-\d.]+/g).map(Number); const dd = (tr[0] - c[0]) ** 2 + (tr[1] - c[1]) ** 2; if (dd < d) { d = dd; best = k; } }); return best; };
    const base = {}; order.forEach((k) => { base[k] = $('.pins .pin--' + k).getAttribute('transform').match(/[-\d.]+/g).map(Number); });
    const stateFor = {}; lit.forEach((p) => { stateFor[keyOfState(p)] = p; });
    const pop = (k, i) => {
      const tl = G.timeline();
      const st = stateFor[k]; st && st.classList.add('lit');
      tl.to(beams[i], { scaleY: 1, opacity: 1, duration: .45, ease: 'power2.out' })
        .fromTo('.pins .pin--' + k, { opacity: 0, x: base[k][0], y: base[k][1] - 70, scale: .4, transformOrigin: '50% 100%' }, { opacity: 1, x: base[k][0], y: base[k][1], scale: 1, duration: .8, ease: 'elastic.out(1, .55)' }, .2)
        .to(beams[i], { opacity: .25, duration: .8 }, .9)
        .fromTo($('.pins .pin--' + k + ' .pin__label'), { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: .4 }, .55);
      const li = $(`.coords li[data-k="${k}"]`); li && li.classList.add('on');
      if (i > 0) G.to($$('.pins .usmap__routes path')[i - 1], { opacity: .9, duration: .8, delay: .3 });
      return tl;
    };
    const unpop = (k, i) => {
      const st = stateFor[k]; st && st.classList.remove('lit');
      G.to('.pins .pin--' + k, { opacity: 0, y: base[k][1] - 30, duration: .3 }); G.to(beams[i], { scaleY: 0, opacity: 0, duration: .3 });
      const li = $(`.coords li[data-k="${k}"]`); li && li.classList.remove('on');
      if (i > 0) G.to($$('.pins .usmap__routes path')[i - 1], { opacity: 0, duration: .3 });
    };
    if (!mobile) {
      order.forEach((k, i) => ST.create({ trigger: '.pins', start: () => `top+=${(i * .28 + .05) * window.innerHeight * 1.4} top`, onEnter: () => pop(k, i), onLeaveBack: () => unpop(k, i) }));
    } else {
      ST.create({ trigger: '.pins', start: 'top 60%', once: true, onEnter: () => order.forEach((k, i) => G.delayedCall(i * .6, () => pop(k, i))) });
    }
    G.to($$('.pins .pin__pulse'), { attr: { r: 34 }, opacity: 0, duration: 1.8, repeat: -1, stagger: .4, ease: 'power1.out' });
    G.fromTo('.pins__map', { scale: .92 }, { scale: 1.04, ease: 'none', scrollTrigger: { trigger: '.pins', start: 'top bottom', end: 'bottom top', scrub: true } });
  }

  /* ---------- 6. Drifting cloud layer (small WebGL shader), used on the hero and the map ---------- */
  const shaderClouds = (cv, getProg) => {
    const gl = cv.getContext('webgl', { premultipliedAlpha: false, alpha: true }); if (!gl) return;
    const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    const fs = `precision mediump float;uniform vec2 r;uniform float t;uniform float s;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p*=2.02;a*=.5;}return v;}
      void main(){vec2 uv=gl_FragCoord.xy/r.xy;vec2 q=uv*vec2(r.x/r.y,1.)*2.0;q.x+=t*.035;q.y+=s*1.2;
        float c=fbm(q+fbm(q+t*.04));float d=smoothstep(.55,.9,c)*(1.-s*.7);
        gl_FragColor=vec4(vec3(.9,.95,1.),d*.5*smoothstep(.0,.8,uv.y));}`;
    const sh = (type, code) => { const o = gl.createShader(type); gl.shaderSource(o, code); gl.compileShader(o); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); gl.useProgram(pr);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(pr, 'r'), uT = gl.getUniformLocation(pr, 't'), uS = gl.getUniformLocation(pr, 's');
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    let on = false; new IntersectionObserver((e) => { on = e[0].isIntersecting; }).observe(cv);
    const size = () => { const d = Math.min(window.devicePixelRatio || 1, 1.25); cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d; gl.viewport(0, 0, cv.width, cv.height); };
    size(); window.addEventListener('resize', size);
    const t0 = performance.now();
    const loop = () => { if (on) { gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uT, (performance.now() - t0) / 1000); gl.uniform1f(uS, getProg()); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } requestAnimationFrame(loop); };
    loop();
  };
  let pinsProg = 0; ST.create({ trigger: '.pins', start: 'top bottom', end: 'bottom top', onUpdate: (s) => { pinsProg = s.progress; } });
  $$('canvas.clouds').forEach((cv) => shaderClouds(cv, () => (cv.classList.contains('pins__clouds') ? pinsProg : 0)));
})();
 }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
