/* ACES preview top bar for every page of the Durable site */
(function () {
  if (window.__acesBar) return; window.__acesBar = true;
  var cs0 = document.currentScript, BASE = (cs0 && cs0.getAttribute('data-base')) || 'https://cdn.jsdelivr.net/gh/jeev132004-spec/ACES-final@main/';
  var CSS = "#main-body>section:has([id=\"68e7f85050a38addb5aef174\"]){order:2}#main-body>section:has([id=\"68e7f85050a38addb5aef174\"])~*{order:3}#main-body>section:has([id=\"68e7e6cb50a38addb5aef16b\"]){order:1}#aces-bar{ color-scheme:light; --blue:#106fa3; --blue-dark:#0b5a86; --blue-light:#7cc1e6; --sky:#eaf3f9; --mist:#f5f9fc; --steel:#dbe5ec; --grey:#545454; --ink:#000; --paper:#fff; --route:rgba(16,111,163,.6); --serif:\"Merriweather\",Georgia,\"Times New Roman\",serif; --sans:\"Lato\",system-ui,-apple-system,\"Segoe UI\",Roboto,sans-serif; --step--1:clamp(.84rem,.8rem + .15vw,.92rem); --step-0:clamp(1rem,.96rem + .2vw,1.1rem); --step-1:clamp(1.2rem,1.1rem + .45vw,1.45rem); --step-2:clamp(1.5rem,1.3rem + .9vw,2.1rem); --step-3:clamp(1.9rem,1.5rem + 1.8vw,3.1rem); --step-4:clamp(2.3rem,1.5rem + 3.4vw,4.8rem); --g:clamp(16px,4vw,56px); --gl:max(var(--g),env(safe-area-inset-left,0px)); --gr:max(var(--g),env(safe-area-inset-right,0px)); --max:1240px; --bar-h:66px; --ease:cubic-bezier(.22,.61,.36,1); box-sizing:border-box;font-family:var(--sans)}#aces-bar *,#aces-bar *::before,#aces-bar *::after{box-sizing:border-box}#aces-bar a{text-decoration:none}#aces-bar ul{margin:0}#aces-bar.bar{position:fixed;left:12px;right:12px;top:calc(10px + env(safe-area-inset-top,0px));z-index:50;height:var(--bar-h);display:flex;align-items:center;justify-content:space-between;padding-left:max(18px,env(safe-area-inset-left,0px));padding-right:max(10px,env(safe-area-inset-right,0px));border-radius:20px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.22);backdrop-filter:blur(14px) saturate(1.4);-webkit-backdrop-filter:blur(14px) saturate(1.4);box-shadow:0 10px 30px -18px rgba(0,0,0,.45);transition:background .4s var(--ease),transform .5s var(--ease),height .4s var(--ease),border-color .4s,box-shadow .4s}#aces-bar.bar.is-solid{background:rgba(255,255,255,.62);border-color:rgba(255,255,255,.7);box-shadow:0 14px 40px -20px rgba(0,30,60,.35)}#aces-bar.bar{overflow:hidden}.bar__plane{position:absolute;left:0;top:50%;width:16px;height:16px;margin-top:-8px;color:var(--blue-light);opacity:.8;pointer-events:none;z-index:2;animation:glide 22s linear infinite}.bar__plane svg{width:100%;height:100%;transform:rotate(90deg);display:block}.bar__plane::before{content:\"\";position:absolute;right:100%;top:50%;width:120px;height:2px;margin-top:-1px;border-radius:2px;background:linear-gradient(90deg,rgba(124,193,230,0),rgba(124,193,230,.7))}#aces-bar.bar.is-solid .bar__plane{color:var(--blue);opacity:.4}@keyframes glide{0%{transform:translate(-40px,3px)}25%{transform:translate(25vw,-3px)}50%{transform:translate(50vw,3px)}75%{transform:translate(75vw,-3px)}100%{transform:translate(calc(100vw + 140px),3px)}}.bar__brand,.bar__nav,.bar__right{position:relative;z-index:1}.bar__brand{display:flex;flex-direction:column;align-items:center;gap:.12rem;text-decoration:none;padding:.15rem .3rem;border-radius:10px}.bar__brand-t{font:700 .58rem/1 var(--sans);letter-spacing:.04em;color:var(--ink);white-space:nowrap}.bar__brand[aria-current=\"page\"] .bar__brand-t{color:var(--blue)}.bar--over:not(.is-solid) .bar__brand-t{color:var(--paper)}.bar--over:not(.is-solid) .bar__brand[aria-current=\"page\"] .bar__brand-t{color:var(--blue-light)}.bar__nav{display:none}.bar__nav ul{list-style:none;margin:0;padding:0;display:flex;align-items:center;gap:.15rem}.bar__nav a{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.22rem;padding:.3rem .45rem;border-radius:10px;font:700 .66rem/1 var(--sans);text-align:center;color:var(--ink);text-decoration:none;white-space:nowrap;transition:background .25s,color .25s}.bar__nav a:hover{background:rgba(127,127,127,.16)}.bar__nav svg{width:19px;height:19px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;opacity:.85}.bar__nav a[aria-current=\"page\"] svg{opacity:1}.bar__nav a[aria-current=\"page\"]{color:var(--blue)}.bar--over:not(.is-solid) .bar__nav a{color:var(--paper)}.bar--over:not(.is-solid) .bar__nav a[aria-current=\"page\"]{color:var(--blue-light)}#aces-bar.bar .bar__nav{display:block}@media (min-width:1100px){#aces-bar.bar .bar__nav{flex:1;margin-inline:1.5rem}.bar__nav ul{justify-content:space-evenly}}.bar--over:not(.is-solid){background:rgba(0,0,0,.28);border-color:rgba(255,255,255,.18)}.bar__menu{display:none!important}@media (max-width:1099px){#aces-bar{--bar-h:112px}#aces-bar.bar{height:auto;flex-wrap:wrap;row-gap:.25rem;padding-block:.55rem .45rem}#aces-bar.bar.is-small{height:auto}.bar__nav{order:3;flex:1 0 100%;margin-inline:-6px;overflow-x:auto;scrollbar-width:none;-webkit-mask:linear-gradient(90deg,transparent 0,#000 14px,#000 calc(100% - 22px),transparent 100%);mask:linear-gradient(90deg,transparent 0,#000 14px,#000 calc(100% - 22px),transparent 100%)}.bar__nav::-webkit-scrollbar{display:none}.bar__nav ul{width:max-content;padding-inline:6px 18px;gap:.1rem}.bar__nav a{padding:.3rem .55rem;font-size:.64rem}.bar__nav svg{width:18px;height:18px}#aces-bar.bar .bar__cta{display:inline-flex}}@media (min-width:821px) and (max-width:1099px){.bar__nav ul{width:auto;justify-content:space-between}}.bar__logo{display:block;width:84px}.bar__logo img{width:100%;height:auto;max-height:36px;object-fit:contain;object-position:center;transition:filter .35s var(--ease)}.bar--over:not(.is-solid) .bar__logo img{filter:brightness(0) invert(1)}.bar__right{display:flex;align-items:center;gap:.6rem}.bar__menu{width:48px;height:48px;border:0;border-radius:50%;background:transparent;display:grid;place-content:center;gap:4px;grid-auto-flow:column;cursor:pointer;transition:background .25s}.bar__menu:hover{background:rgba(127,127,127,.15)}.bar__menu span{width:5px;height:5px;border-radius:50%;background:var(--ink);transition:transform .3s var(--ease),background .3s}.bar--over:not(.is-solid) .bar__menu span{background:var(--paper)}.bar--over:not(.is-solid) .bar__cta{background:rgba(255,255,255,.14);border-color:rgba(255,255,255,.7)}.bar__menu[aria-expanded=\"true\"] span:nth-child(1){transform:translateX(9px)}.bar__menu[aria-expanded=\"true\"] span:nth-child(3){transform:translateX(-9px)}@media (max-width:820px){.bar__logo{width:104px}}#aces-bar.bar .bar__cta{padding:.5rem 1rem;font-size:.78rem;min-height:0}#aces-bar .btn{display:inline-flex;align-items:center;justify-content:center;gap:.5em;border-radius:999px;font:700 .78rem/1 var(--sans);letter-spacing:.02em;text-decoration:none;border:1.5px solid transparent;cursor:pointer;transition:background .25s var(--ease),color .25s var(--ease),border-color .25s var(--ease)}#aces-bar .btn--solid{background:var(--blue);color:var(--paper)}#aces-bar .btn--solid:hover{background:var(--blue-dark)}#aces-bar .bar__cta{padding:.55rem 1.1rem;min-height:0}header.sticky.top-0{display:none!important}#aces-bar-spacer{flex:none;height:calc(var(--aces-bar-h,66px) + 20px)}@media (max-width:1099px){#aces-bar-spacer{height:134px}}@media (max-width:820px){#aces-bar{--bar-h:94px}#aces-bar-spacer{height:112px}#aces-bar.bar{left:8px;right:8px;top:calc(6px + env(safe-area-inset-top,0px));padding:8px 8px 5px 12px;border-radius:16px;row-gap:2px}#aces-bar .bar__logo{width:62px}#aces-bar .bar__logo img{max-height:26px}#aces-bar .bar__cta{font-size:12.5px;padding:7px 15px;line-height:1}#aces-bar .bar__nav{margin-inline:0;overflow:visible;-webkit-mask:none;mask:none}#aces-bar .bar__nav ul{width:100%;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));padding:0;gap:0}#aces-bar .bar__nav a{font-size:10.5px;letter-spacing:0;line-height:1.1;padding:5px 1px 3px;gap:3px;white-space:normal}#aces-bar .bar__nav svg{width:17px;height:17px}#aces-bar.bar--over:not(.is-solid){background:rgba(8,18,32,.58);border-color:rgba(255,255,255,.16)}}@media (max-width:360px){#aces-bar .bar__nav a{font-size:9.5px}}", HTML = "<header class=\"bar\" id=\"aces-bar\"> <span class=\"bar__plane\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M12 1.5c.7 0 1.2 1 1.2 2.4V9l8.3 4.6v2.1l-8.3-2.5v5.1l2.4 1.8v1.6L12 20.8l-3.6.9v-1.6l2.4-1.8v-5.1l-8.3 2.5v-2.1L10.8 9V3.9c0-1.4.5-2.4 1.2-2.4z\"/></svg></span> <a class=\"bar__brand\" href=\"/\"><span class=\"bar__logo\"><img src=\"%BASE%img/logo.png\" alt=\"ACES National Surgical Team\" width=\"489\" height=\"239\"></span><span class=\"bar__brand-t\">ACES Care Model</span></a> <nav class=\"bar__nav\" aria-label=\"Primary\"><ul><li><a href=\"/about\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 11v6\"/><circle cx=\"12\" cy=\"7.6\" r=\".6\" fill=\"currentColor\"/></svg><span>About</span></a></li><li><a href=\"/join\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"9\" cy=\"8\" r=\"3.2\"/><path d=\"M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6\"/><circle cx=\"17\" cy=\"9\" r=\"2.5\"/><path d=\"M16 14.2c2.8.3 5 2.6 5 5.8\"/></svg><span>Our Team</span></a></li><li><a href=\"/sites\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12 21s-7-4.5-7-11a7 7 0 0 1 14 0c0 6.5-7 11-7 11z\"/><path d=\"M12 7v6M9 10h6\"/></svg><span>Find Care</span></a></li><li><a href=\"/testimonials\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M4 5h16v11H9l-5 4z\"/><path d=\"M8 9h8M8 12h5\"/></svg><span>Testimonials</span></a></li><li><a href=\"/podcast-links\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect x=\"9\" y=\"2\" width=\"6\" height=\"11\" rx=\"3\"/><path d=\"M5 10a7 7 0 0 0 14 0\"/><path d=\"M12 17v5M8 22h8\"/></svg><span>Podcast Links</span></a></li></ul></nav> <div class=\"bar__right\"> <a class=\"btn btn--solid btn--sm bar__cta\" href=\"/contact\">Contact</a> </div> </header>";
  var OVER = ['/', '/about', '/sites', '/testimonials', '/podcast-links'];
  if (!document.querySelector('link[href*="family=Lato"]')) { var f = document.createElement('link'); f.rel = 'stylesheet'; f.href = 'https://fonts.googleapis.com/css2?family=Lato:wght@400;700&family=Merriweather:ital,wght@0,300;0,400;0,700;1,300&display=swap'; document.head.appendChild(f); }
  var st = document.createElement('style'); st.id = 'aces-bar-css'; st.textContent = CSS; document.head.appendChild(st);
  var wrap = document.createElement('div'); wrap.innerHTML = HTML.replace('%BASE%', BASE); var bar = wrap.firstElementChild;
  document.body.appendChild(bar);
  function path() { var p = location.pathname.replace(/\/+$/, ''); return p || '/'; }
  function scroller() {
    var mb = document.getElementById('main-body');
    if (mb && /(auto|scroll)/.test(getComputedStyle(mb).overflowY) && mb.scrollHeight > mb.clientHeight + 5) return mb;
    return null;
  }
  function y() { var s = scroller(); return s ? s.scrollTop : (window.scrollY || document.documentElement.scrollTop); }
  function onScroll() { bar.classList.toggle('is-solid', y() > 40 || !bar.classList.contains('bar--over')); }
  var FORMS = { patients: '68e7e6cb50a38addb5aef16b', surgeons: '68e7f85050a38addb5aef174' }, jumped = null;
  function jump() {
    if (path() !== '/contact') return;
    var id = FORMS[location.hash.slice(1)];
    if (!id || jumped === location.href) return;
    var el = document.getElementById(id); if (!el) return;
    var sec = el.closest('section') || el, s = scroller();
    var off = bar.getBoundingClientRect().bottom + 12, d = sec.getBoundingClientRect().top - off;
    if (s) s.scrollTop += d; else window.scrollBy(0, d);
    jumped = location.href;
  }
  var lastPath = null, boundEl = null;
  function sync() {
    var p = path();
    var s = scroller(); if (s && s !== boundEl) { s.addEventListener('scroll', onScroll, { passive: true }); boundEl = s; }
    // spacer under the bar on Durable's own pages (the redesigned pages already leave room for it)
    var hdr = document.querySelector('header.sticky.top-0');
    var native = !document.querySelector('.acesx[data-page]');
    var sp = document.getElementById('aces-bar-spacer');
    if (native && hdr && !sp) { sp = document.createElement('div'); sp.id = 'aces-bar-spacer'; hdr.parentNode.insertBefore(sp, hdr.nextSibling); }
    if (!native && sp) sp.parentNode.removeChild(sp);
    if (p !== lastPath) {
      lastPath = p;
      bar.classList.toggle('bar--over', OVER.indexOf(p) > -1);
      [].slice.call(bar.querySelectorAll('a[aria-current]')).forEach(function (a) { a.removeAttribute('aria-current'); });
      [].slice.call(bar.querySelectorAll('.bar__brand, .bar__nav a')).forEach(function (a) { if (a.getAttribute('href') === p) a.setAttribute('aria-current', 'page'); });
      var nav = bar.querySelector('.bar__nav'), cur = nav && nav.querySelector('[aria-current]');
      if (nav && cur && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = Math.max(0, cur.offsetLeft - 24);
    }
    onScroll(); jump();
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  var t; new MutationObserver(function () { clearTimeout(t); t = setTimeout(sync, 80); }).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('popstate', sync);
  window.addEventListener('hashchange', function () { jumped = null; sync(); });

  /* "See how your surgery is done" pill: bottom-left on every page, opens the 3D procedure list */
  var PROCS = [['/gallbladder-removal-surgery', 'Gallbladder removal'], ['/hernia-repair-surgery', 'Hernia repair'], ['/cyst-and-mass-removal', 'Cyst & mass removal'], ['/lymph-node-biopsy', 'Lymph node biopsy'], ['/port-placement', 'Port placement']];
  var PCSS = "#aces-pill{position:fixed;z-index:119;left:max(16px,calc(env(safe-area-inset-left,0px) + 16px));bottom:max(16px,calc(env(safe-area-inset-bottom,0px) + 16px));display:grid;justify-items:start;gap:.6rem;font-family:\"Lato\",system-ui,-apple-system,\"Segoe UI\",Roboto,sans-serif;opacity:0;transform:translateY(12px);transition:opacity .5s cubic-bezier(.22,.61,.36,1),transform .5s cubic-bezier(.22,.61,.36,1);pointer-events:none;-webkit-text-size-adjust:100%}"
    + "#aces-pill.is-in{opacity:1;transform:none;pointer-events:auto}"
    + "#aces-pill *{box-sizing:border-box}"
    + "#aces-pill .pill__btn{display:flex;align-items:center;gap:.5rem;height:44px;padding:0 1.05rem 0 .85rem;border:0;border-radius:999px;background:#106fa3;color:#fff;font:700 14px/1 \"Lato\",system-ui,sans-serif;letter-spacing:.01em;cursor:pointer;box-shadow:0 12px 26px -10px rgba(16,111,163,.75);transition:background .25s,transform .25s;white-space:nowrap;-webkit-tap-highlight-color:transparent}"
    + "#aces-pill .pill__btn:hover{background:#0b5a86;transform:translateY(-2px)}"
    + "#aces-pill .pill__btn:focus-visible{outline:3px solid #7cc1e6;outline-offset:3px}"
    + "#aces-pill .pill__btn svg{width:20px;height:20px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}"
    + "#aces-pill .pill__menu{width:min(280px,calc(100vw - 32px));margin:0;padding:.5rem;list-style:none;background:rgba(255,255,255,.92);backdrop-filter:blur(16px) saturate(1.3);-webkit-backdrop-filter:blur(16px) saturate(1.3);border:1px solid rgba(16,111,163,.15);border-radius:18px;box-shadow:0 26px 50px -22px rgba(0,30,60,.55)}"
    + "#aces-pill .pill__menu[hidden]{display:none}"
    + "#aces-pill .pill__menu a{display:flex;align-items:center;justify-content:space-between;gap:.75rem;padding:.7rem .8rem;border-radius:12px;color:#0b2a3f;font:700 15px/1.25 \"Lato\",system-ui,sans-serif;text-decoration:none}"
    + "#aces-pill .pill__menu a:hover,#aces-pill .pill__menu a:focus-visible{background:#eaf3f9;color:#106fa3;outline:none}"
    + "#aces-pill .pill__menu a::after{content:\"\\2192\";color:#106fa3;font-weight:400}"
    + "#aces-pill .pill__menu li.pill__all{border-top:1px solid #dbe5ec;margin-top:.3rem;padding-top:.3rem}"
    + "#aces-pill .pill__menu li.pill__all a{color:#106fa3;font-weight:400}"
    + "#aces-pill .pill__menu li.pill__all a::after{content:none}"
    + "#aces-pill .pill__menu a[aria-current]{display:none}"
    + "@media (max-width:560px){#aces-pill .pill__btn{height:42px;font-size:13px;padding:0 .9rem 0 .75rem}}"
    + "@media (prefers-reduced-motion:reduce){#aces-pill{transition:none}}";
  var pst = document.createElement('style'); pst.id = 'aces-pill-css'; pst.textContent = PCSS; document.head.appendChild(pst);
  var pill = document.createElement('div'); pill.id = 'aces-pill';
  pill.innerHTML = '<ul class="pill__menu" id="aces-pill-menu" hidden>'
    + PROCS.map(function (x) { return '<li><a href="' + x[0] + '#see-3d">' + x[1] + '</a></li>'; }).join('')
    + '<li class="pill__all"><a href="/sites">All procedures</a></li></ul>'
    + '<button class="pill__btn" type="button" aria-expanded="false" aria-controls="aces-pill-menu">'
    + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8 20 7.4v9.2l-8 4.6-8-4.6V7.4z"/><path d="M4 7.4l8 4.6 8-4.6M12 12v9.2"/></svg>'
    + '<span class="pill__t">See how your surgery is done</span></button>';
  document.body.appendChild(pill);
  var pbtn = pill.querySelector('.pill__btn'), pmenu = pill.querySelector('.pill__menu'), plabel = pill.querySelector('.pill__t');
  function pillOpen(o) { pmenu.hidden = !o; pbtn.setAttribute('aria-expanded', o ? 'true' : 'false'); }
  pbtn.addEventListener('click', function (e) { e.stopPropagation(); pillOpen(pmenu.hidden); });
  document.addEventListener('click', function (e) { if (!pill.contains(e.target)) pillOpen(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pmenu.hidden) { pillOpen(false); pbtn.focus(); } });
  setTimeout(function () { pill.classList.add('is-in'); }, 1500);
  var pillPath = null, seen3d = null;
  function pillSync() {
    var p = path();
    if (p !== pillPath) {
      pillPath = p; pillOpen(false);
      var onProc = false;
      [].slice.call(pmenu.querySelectorAll('a')).forEach(function (a) {
        var here = a.getAttribute('href').split('#')[0] === p; if (here) { a.setAttribute('aria-current', 'page'); onProc = onProc || a.parentNode.className !== 'pill__all'; } else a.removeAttribute('aria-current');
      });
      plabel.textContent = onProc ? 'Other procedures' : 'See how your surgery is done';
    }
    // jump to the 3D section once the page content has rendered
    if (location.hash === '#see-3d' && seen3d !== location.href) {
      var sec = document.querySelector('.op3d'); if (!sec) return;
      var go3d = function () { var s = scroller(), off = bar.getBoundingClientRect().bottom + 8, d = sec.getBoundingClientRect().top - off; if (Math.abs(d) < 2) return; if (s) s.scrollTop += d; else window.scrollBy(0, d); };
      go3d(); setTimeout(go3d, 900);
      seen3d = location.href;
    }
  }
  new MutationObserver(function () { clearTimeout(pillSync.t); pillSync.t = setTimeout(pillSync, 120); }).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('popstate', pillSync);
  window.addEventListener('hashchange', function () { seen3d = null; pillSync(); });
  pillSync(); setTimeout(pillSync, 1200); setTimeout(pillSync, 3000);
  /* site-wide schema: cities served and surgeons (merges with each page's #organization by @id) */
  if (!document.getElementById('aces-org-ld')) { var ld = document.createElement('script'); ld.type = 'application/ld+json'; ld.id = 'aces-org-ld'; ld.textContent = "{\"@context\":\"https://schema.org\",\"@graph\":[{\"@type\":\"MedicalOrganization\",\"@id\":\"https://acessurgical.com/#organization\",\"name\":\"ACES National Surgical Team\",\"telephone\":\"+1-570-494-7027\",\"email\":\"support@acessurgical.com\",\"url\":\"https://acessurgical.com/\",\"areaServed\":[{\"@type\":\"City\",\"name\":\"Charleston\",\"containedInPlace\":{\"@type\":\"State\",\"name\":\"South Carolina\"}},{\"@type\":\"City\",\"name\":\"Southport\",\"containedInPlace\":{\"@type\":\"State\",\"name\":\"Connecticut\"}},{\"@type\":\"Place\",\"name\":\"Lakeshore, Wisconsin\",\"containedInPlace\":{\"@type\":\"State\",\"name\":\"Wisconsin\"}}],\"member\":[{\"@id\":\"https://acessurgical.com/team.html#ronen-elefant\"},{\"@type\":\"Physician\",\"name\":\"Brent Izu, MD, FACS\",\"medicalSpecialty\":\"Surgical\",\"memberOf\":{\"@id\":\"https://acessurgical.com/#organization\"}},{\"@type\":\"Physician\",\"name\":\"Daniel McMahon, MD, MBA, FACS\",\"medicalSpecialty\":\"Surgical\",\"memberOf\":{\"@id\":\"https://acessurgical.com/#organization\"}},{\"@type\":\"Physician\",\"name\":\"Justin Smith, MD\",\"medicalSpecialty\":\"Musculoskeletal\",\"memberOf\":{\"@id\":\"https://acessurgical.com/#organization\"}},{\"@type\":\"Physician\",\"name\":\"George Iskander, MD, FACOG, MBA\",\"medicalSpecialty\":\"Gynecologic\",\"memberOf\":{\"@id\":\"https://acessurgical.com/#organization\"}}]},{\"@type\":\"Physician\",\"@id\":\"https://acessurgical.com/team.html#ronen-elefant\",\"name\":\"Ronen Elefant, MD, MBA, MSEng\",\"medicalSpecialty\":[\"Surgical\",\"CriticalCare\"],\"memberOf\":{\"@id\":\"https://acessurgical.com/#organization\"}}]}"; document.head.appendChild(ld); }
  sync(); setTimeout(sync, 800); setTimeout(sync, 2500);
})();
