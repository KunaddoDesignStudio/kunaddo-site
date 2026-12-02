/* Kunaddo Design Studio v2 · no dependencies */
(() => {
  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const desktop = matchMedia('(min-width: 1024px)');

  /* old single-page links: #case-slug -> /work/slug/ */
  const legacy = () => { if (!location.hash.startsWith('#case-')) return false; const s = location.hash.slice(6); location.replace(s === 'privacy' ? '/privacy/' : '/work/' + s + '/'); return true; };
  addEventListener('hashchange', legacy);
  if (legacy()) return;

  /* ---------- theme (white <-> green) ---------- */
  const themeBtn = $('#themeBtn');
  const syncTheme = () => {
    const dark = root.dataset.theme === 'dark';
    themeBtn?.setAttribute('aria-checked', dark ? 'true' : 'false');
    if (themeBtn) themeBtn.title = dark ? 'Switch to white' : 'Switch to green';
    const m = $('meta[name="theme-color"]'); if (m) m.content = dark ? '#303821' : '#ffffff';
  };
  syncTheme();
  themeBtn?.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('kds-theme', root.dataset.theme); } catch (e) {}
    syncTheme();
  });

  /* ---------- mobile menu ---------- */
  const burger = $('#burger'), menu = $('#mobileMenu');
  let lastFocus = null;
  const focusables = () => [burger, themeBtn, ...$$('a, button', menu)].filter(Boolean);
  const openMenu = () => {
    lastFocus = document.activeElement;
    document.body.classList.add('menu-open');
    burger.setAttribute('aria-expanded', 'true'); burger.setAttribute('aria-label', 'Close menu');
    setTimeout(() => $('nav a', menu)?.focus(), 60);
  };
  const closeMenu = (restore) => {
    if (!document.body.classList.contains('menu-open')) return;
    document.body.classList.remove('menu-open');
    burger?.setAttribute('aria-expanded', 'false'); burger?.setAttribute('aria-label', 'Open menu');
    if (restore) (lastFocus && lastFocus.focus ? lastFocus : burger)?.focus();
  };
  burger?.addEventListener('click', () => document.body.classList.contains('menu-open') ? closeMenu(true) : openMenu());
  menu?.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(false); });
  document.addEventListener('keydown', e => {
    if (!document.body.classList.contains('menu-open')) return;
    if (e.key === 'Escape') { e.preventDefault(); closeMenu(true); return; }
    if (e.key === 'Tab') {
      const f = focusables(); const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  desktop.addEventListener?.('change', ev => { if (ev.matches) closeMenu(false); });

  /* ---------- header state, progress, action bar ---------- */
  const header = $('.site-header'), bar = $('#actionBar'), totop = $('.totop'), ring = $('.totop .ring .bar'), footer = $('.site-footer');
  let footerVisible = false;
  if (footer && 'IntersectionObserver' in window) new IntersectionObserver(es => { footerVisible = es[0].isIntersecting; onScroll(); }, { threshold: 0.05 }).observe(footer);
  function onScroll() {
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    header?.classList.toggle('scrolled', y > 8);
    const past = y > Math.min(640, innerHeight * 0.9);
    bar?.classList.toggle('show', past && !footerVisible);
    totop?.classList.toggle('show', past);
    if (ring) ring.style.strokeDashoffset = String(157.08 * (1 - (max > 0 ? Math.min(y / max, 1) : 0)));
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  $$('[data-top]').forEach(b => b.addEventListener('click', () => { scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); $('.brand-link')?.focus({ preventScroll: true }); }));

  /* active section in desktop nav */
  const navLinks = $$('.main-nav a[href^="#"]');
  if (navLinks.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (!en.isIntersecting) return;
      navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
    }), { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach(a => { const s = $(a.getAttribute('href')); if (s) io.observe(s); });
  }

  /* ---------- reveal ---------- */
  const rv = $$('[data-reveal]');
  if (reduce || !('IntersectionObserver' in window)) rv.forEach(el => el.classList.add('in'));
  else {
    const io = new IntersectionObserver((es, ob) => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); ob.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(el => io.observe(el));
  }

  /* ---------- live screenshot thumbnails (retry while generating) ---------- */
  $$('img[data-shot]').forEach(img => {
    let tries = 0;
    const check = () => {
      if (img.naturalWidth && img.naturalWidth < 600 && tries < 8) { tries++; setTimeout(() => { img.src = img.dataset.shot + '&r=' + tries; }, 3500); }
    };
    img.addEventListener('load', check);
    img.addEventListener('error', () => {
      const ph = document.createElement('div');
      ph.className = 'ph'; ph.style.setProperty('--c', img.dataset.accent || '#4B5320');
      ph.textContent = img.alt.replace(/ website design.*$/i, '');
      img.replaceWith(ph);
    });
    if (img.complete) check();
  });

  /* ---------- signature: hero project showcase ---------- */
  const sc = $('#showcase');
  if (sc) {
    const slides = $$('.sc-slide', sc), tabs = $$('.sc-tab', sc);
    const link = $('#scLink'), go = $('#scGo'), t = $('#scTitle'), ind = $('#scInd'), u = $('#scUrl');
    let cur = 0, timer = null, paused = reduce;
    if (paused) sc.classList.add('paused');
    const show = (i, focus) => {
      cur = (i + slides.length) % slides.length;
      slides.forEach((s, k) => s.classList.toggle('on', k === cur));
      tabs.forEach((b, k) => { b.setAttribute('aria-selected', k === cur ? 'true' : 'false'); b.tabIndex = k === cur ? 0 : -1; });
      const s = slides[cur];
      link.href = go.href = s.dataset.href; t.textContent = s.dataset.title; ind.textContent = s.dataset.ind; u.textContent = s.dataset.url;
      link.setAttribute('aria-label', 'Open the ' + s.dataset.title + ' case study');
      const row = tabs[cur].parentElement;
      if (row.scrollWidth > row.clientWidth) { const tl = tabs[cur].offsetLeft - row.offsetLeft, l = tl < row.scrollLeft ? tl : (tl + tabs[cur].offsetWidth > row.scrollLeft + row.clientWidth ? tl + tabs[cur].offsetWidth - row.clientWidth : row.scrollLeft); row.scrollTo({ left: l, behavior: reduce ? 'auto' : 'smooth' }); }
      if (focus) tabs[cur].focus({ preventScroll: true });
      // restart progress bar
      const b = $('.bar', tabs[cur]); if (b) { b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; }
      schedule();
    };
    const schedule = () => { clearTimeout(timer); if (!paused && !document.hidden) timer = setTimeout(() => show(cur + 1), 6000); };
    tabs.forEach((b, k) => b.addEventListener('click', () => { paused = true; sc.classList.add('paused'); show(k); }));
    sc.addEventListener('keydown', e => {
      if (!e.target.classList.contains('sc-tab')) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); paused = true; sc.classList.add('paused'); show(cur + 1, true); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); paused = true; sc.classList.add('paused'); show(cur - 1, true); }
    });
    sc.addEventListener('mouseenter', () => { if (!paused) { clearTimeout(timer); sc.classList.add('paused'); } });
    sc.addEventListener('mouseleave', () => { if (!paused) { sc.classList.remove('paused'); schedule(); } });
    document.addEventListener('visibilitychange', schedule);
    tabs.forEach((b, k) => { b.tabIndex = k === 0 ? 0 : -1; });
    schedule();
  }

  /* ---------- work index: filter, ranked search, show more ---------- */
  const grid = $('#grid');
  if (grid) {
    const cards = $$('.pcard', grid), chips = $$('.chip'), q = $('#q'), cnt = $('#cnt'), empty = $('#empty'), more = $('#showAll');
    const limit = +grid.dataset.limit || 9;
    let ind = 'all', expanded = false;
    const score = (c, words) => {
      let s = 0;
      for (const w of words) {
        let hit = false;
        if ((c.dataset.title || '').includes(w)) { s += 6; hit = true; }
        if ((c.dataset.indl || '').includes(w)) { s += 4; hit = true; }
        if ((c.dataset.svc || '').includes(w)) { s += 3; hit = true; }
        if ((c.dataset.sum || '').includes(w)) { s += 1; hit = true; }
        if (!hit) return -1;
      }
      return s;
    };
    const apply = (animate) => {
      const words = (q?.value || '').toLowerCase().trim().split(/\s+/).filter(Boolean);
      const filtering = words.length > 0 || ind !== 'all';
      const ranked = cards.map((c, i) => ({ c, i, s: words.length ? score(c, words) : 0 }));
      const matches = ranked.filter(r => (ind === 'all' || r.c.dataset.ind === ind) && (!words.length || r.s > 0));
      if (words.length) matches.sort((a, b) => (b.s - a.s) || (a.i - b.i));
      const set = new Set(matches.map(r => r.c));
      const order = words.length ? matches.map(r => r.c).concat(cards.filter(c => !set.has(c))) : cards;
      order.forEach(c => grid.appendChild(c));
      let shown = 0;
      order.forEach(c => {
        const ok = set.has(c) && (filtering || expanded || shown < limit);
        if (ok) shown++;
        const was = c.classList.contains('is-hidden');
        c.classList.toggle('is-hidden', !ok);
        if (ok && was && animate && !reduce) { c.classList.remove('fade-in'); void c.offsetWidth; c.classList.add('fade-in'); }
      });
      cnt.textContent = matches.length;
      empty.style.display = matches.length ? 'none' : 'block';
      if (more) more.hidden = filtering || expanded || matches.length <= limit;
    };
    chips.forEach(ch => ch.addEventListener('click', () => {
      chips.forEach(c => c.setAttribute('aria-pressed', c === ch ? 'true' : 'false'));
      ind = ch.dataset.ind; apply(true);
    }));
    let tq; q?.addEventListener('input', () => { clearTimeout(tq); tq = setTimeout(() => apply(true), 120); });
    more?.addEventListener('click', () => { expanded = true; const first = cards.find(c => c.classList.contains('is-hidden')); apply(true); first?.focus(); });
    apply(false);
  }

  /* ---------- FAQ: one open at a time ---------- */
  const faqs = $$('.faq details');
  faqs.forEach(d => d.addEventListener('toggle', () => { if (d.open) faqs.forEach(o => { if (o !== d) o.open = false; }); }));

  /* ---------- enquiry form (FormSubmit) ---------- */
  const form = $('form.enq');
  form?.addEventListener('submit', async e => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const btn = $('button[type=submit]', form), label = $('span', btn), msg = $('.formmsg', form);
    btn.disabled = true; label.textContent = 'Sending…';
    try {
      const fd = new FormData(form), data = {};
      fd.forEach((v, k) => { if (k === 'bot-field' || k === 'consent') return; data[k] = data[k] ? data[k] + ', ' + v : v; });
      if (fd.get('bot-field')) throw 0;
      data._subject = 'New website enquiry from ' + (data.name || 'your site'); data._template = 'table'; data._captcha = 'false';
      const r = await fetch('https://formsubmit.co/ajax/contact.kunaddotech@gmail.com', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
      if (!r.ok) throw 0;
      form.reset(); msg.style.display = 'none'; form.classList.add('sent'); const ok = $('.form-ok', form); ok.hidden = false; form.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); $('#sendAnother')?.focus({ preventScroll: true });
    } catch (err) {
      msg.style.display = 'block'; msg.textContent = 'Something went wrong. Please email contact.kunaddotech@gmail.com directly.';
    }
    btn.disabled = false; label.textContent = 'Send my project enquiry';
  });

  /* ---------- case study contents ---------- */
  const toc = $$('.toc a');
  if (toc.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) toc.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id)); }), { rootMargin: '-35% 0px -60% 0px' });
    $$('.chapter').forEach(ch => io.observe(ch));
  }


  /* =========== v3 effects =========== */
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const prog = $('.scroll-prog');
  const setProg = () => { const max = document.documentElement.scrollHeight - innerHeight; prog?.style.setProperty('--p', max > 0 ? Math.min(scrollY / max, 1) : 0); };
  addEventListener('scroll', setProg, { passive: true }); setProg();

  /* split headings into words, reveal on scroll */
  const splits = $$('[data-split]');
  splits.forEach(h => {
    const walk = (node, acc) => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { acc.push(document.createTextNode(' ')); return; }
            const o = document.createElement('span'); o.className = 'sw'; const i = document.createElement('span'); i.textContent = part; o.appendChild(i); acc.push(o);
          });
        } else acc.push(n);
      });
      return acc;
    };
    const parts = walk(h, []); h.textContent = ''; parts.forEach(p => h.appendChild(p));
    $$('.sw', h).forEach((s, k) => s.style.setProperty('--i', k));
  });
  if (reduce || !('IntersectionObserver' in window)) splits.forEach(h => h.classList.add('in'));
  else { const io = new IntersectionObserver((es, ob) => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); ob.unobserve(en.target); } }), { rootMargin: '0px 0px -10% 0px' }); splits.forEach(h => io.observe(h)); }

  /* footer wordmark */
  const fw = $('.f-word');
  if (fw) { if (reduce) fw.classList.add('in'); else new IntersectionObserver((es, ob) => { if (es[0].isIntersecting) { fw.classList.add('in'); ob.disconnect(); } }, { threshold: .2 }).observe(fw); }

  /* counters (real numbers only) */
  $$('[data-count]').forEach(el => {
    const end = +el.dataset.count; if (reduce) return;
    el.textContent = '0';
    new IntersectionObserver((es, ob) => es.forEach(en => {
      if (!en.isIntersecting) return; ob.disconnect();
      const t0 = performance.now(), d = 1400;
      const step = t => { const k = Math.min((t - t0) / d, 1); el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }), { threshold: .6 }).observe(el);
  });

  if (fine && !reduce) {
    /* hero spotlight */
    const hero = $('.hero');
    hero?.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); hero.style.setProperty('--mx', (e.clientX - r.left) + 'px'); hero.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
    /* showcase tilt + glare */
    $$('.frame.tilt').forEach(f => {
      f.addEventListener('pointermove', e => {
        const r = f.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        f.classList.add('active');
        f.style.transform = `rotateY(${(px - .5) * 8}deg) rotateX(${(.5 - py) * 7}deg) translateZ(0)`;
        f.style.setProperty('--gx', px * 100 + '%'); f.style.setProperty('--gy', py * 100 + '%');
      });
      f.addEventListener('pointerleave', () => { f.classList.remove('active'); f.style.transform = ''; });
    });
    /* magnetic buttons */
    $$('.mag, .site-footer .btn, .header-tools .btn').forEach(el => {
      el.classList.add('mag');
      el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px,${(e.clientY - r.top - r.height / 2) * .28}px)`; });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
    /* cursor bubble on project cards */
    const bub = $('.cursor-bubble');
    if (bub) {
      document.documentElement.classList.add('has-bubble');
      let x = -200, y = -200, cx = x, cy = y, raf = 0;
      const loop = () => { cx += (x - cx) * .22; cy += (y - cy) * .22; bub.style.setProperty('--cx', cx + 'px'); bub.style.setProperty('--cy', cy + 'px'); raf = Math.abs(x - cx) + Math.abs(y - cy) > .5 ? requestAnimationFrame(loop) : 0; };
      addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; if (!raf) raf = requestAnimationFrame(loop); }, { passive: true });
      document.addEventListener('pointerover', e => { const c = e.target.closest('.pcard'); bub.classList.toggle('on', !!c); });
    }
  }

  /* process studio: auto-advancing flow */
  const studio = $('#studio');
  if (studio) {
    const tabs = $$('.st-step', studio), panes = $$('.st-pane', studio), DUR = [5600, 5200, 6400, 5200];
    let cur = 0, timer = null, inView = false, paused = reduce;
    if (paused) studio.classList.add('paused');
    const show = (i, focus) => {
      cur = (i + tabs.length) % tabs.length;
      tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === cur ? 'true' : 'false'); t.tabIndex = k === cur ? 0 : -1; t.style.setProperty('--dur', DUR[k] + 'ms'); });
      panes.forEach((p, k) => { if (k === cur) { p.classList.remove('on'); void p.offsetWidth; p.classList.add('on'); } else p.classList.remove('on'); });
      const bar = $('.st-bar i', tabs[cur]); if (bar) { bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = ''; }
      if (innerWidth < 1000) { const s = studio.querySelector('.st-steps'); s.scrollTo({ left: tabs[cur].offsetLeft - s.offsetLeft - parseFloat(getComputedStyle(s).paddingLeft), behavior: reduce ? 'auto' : 'smooth' }); }
      if (focus) tabs[cur].focus({ preventScroll: true });
      plan();
    };
    const plan = () => { clearTimeout(timer); if (!paused && inView && !document.hidden) timer = setTimeout(() => show(cur + 1), DUR[cur]); };
    const stop = () => { paused = true; studio.classList.add('paused'); clearTimeout(timer); };
    tabs.forEach((t, k) => t.addEventListener('click', () => { stop(); show(k); }));
    studio.addEventListener('keydown', e => {
      if (!e.target.classList.contains('st-step')) return;
      const dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (dir) { e.preventDefault(); stop(); show(cur + dir, true); }
    });
    tabs.forEach((t, k) => { t.tabIndex = k === 0 ? 0 : -1; });
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { const was = inView; inView = es[0].isIntersecting; if (inView && !was) show(cur); else plan(); }, { threshold: .35 }).observe(studio);
    document.addEventListener('visibilitychange', plan);
  }


  /* =========== v4 bold effects =========== */
  /* A. intro (first visit per session) */
  const intro = $('#intro');
  if (intro) {
    let seen = false; try { seen = sessionStorage.getItem('kds-intro'); } catch (e) {}
    if (seen || reduce) intro.classList.add('gone');
    else {
      document.body.style.overflow = 'hidden';
      const end = () => { intro.classList.add('done'); document.body.style.overflow = ''; setTimeout(() => intro.classList.add('gone'), 1000); try { sessionStorage.setItem('kds-intro', '1'); } catch (e) {} };
      setTimeout(end, 1500); intro.addEventListener('click', end, { once: true });
    }
  }

  /* B. typewriter roles */
  const typer = $('.typer');
  if (typer && !reduce) {
    const words = typer.dataset.words.split('|'); let w = 0, n = words[0].length, del = true;
    const tick = () => {
      const word = words[w];
      if (del) { n--; if (n <= 0) { del = false; w = (w + 1) % words.length; } }
      else { n++; if (n >= words[w].length) { del = true; typer.textContent = words[w]; return setTimeout(tick, 1900); } }
      typer.textContent = (del ? word : words[w]).slice(0, Math.max(n, 0)) || ' ';
      setTimeout(tick, del ? 38 : 70);
    };
    setTimeout(tick, 2600);
  }

  /* C. scramble eyebrows when they enter */
  const GL = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789/<>#*';
  const scramble = el => {
    const node = [...el.childNodes].reverse().find(n => n.nodeType === 3 && n.textContent.trim()); if (!node) return;
    const final = node.textContent; let f = 0; const total = 18;
    const run = () => { f++; node.textContent = final.split('').map((c, i) => c === ' ' || i < (f / total) * final.length ? c : GL[(Math.random() * GL.length) | 0]).join(''); if (f < total) requestAnimationFrame(() => setTimeout(run, 28)); else node.textContent = final; };
    run();
  };
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((es, ob) => es.forEach(en => { if (en.isIntersecting) { ob.unobserve(en.target); scramble(en.target); } }), { threshold: .8 });
    $$('.eyebrow').forEach(e => io.observe(e));
  }

  /* D. scroll-lit statement */
  const stmt = $('[data-words-light]');
  let litWords = [];
  if (stmt) {
    const walk = n => [...n.childNodes].forEach(c => {
      if (c.nodeType === 3) { const frag = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(p => { if (!p) return; if (/^\s+$/.test(p)) frag.appendChild(document.createTextNode(p)); else { const s = document.createElement('span'); s.className = 'lw'; s.textContent = p; frag.appendChild(s); } }); c.replaceWith(frag); }
      else walk(c);
    });
    walk(stmt); litWords = $$('.lw', stmt);
  }

  /* E-M. scroll-linked effects (one rAF loop) */
  const featured = $$('.featured .pcard .media img');
  const grows = $$('.section.grow');
  const tickerTrack = $('.ticker-track');
  let lastY = scrollY, vel = 0, ticking = false;
  const frame = () => {
    ticking = false;
    const vh = innerHeight, y = scrollY; vel = vel * .8 + (y - lastY) * .2; lastY = y;
    if (litWords.length) {
      const r = stmt.getBoundingClientRect(); const p = Math.min(Math.max((vh * .82 - r.top) / (r.height + vh * .35), 0), 1);
      const k = Math.round(p * litWords.length); litWords.forEach((w, i) => w.classList.toggle('lit', reduce || i < k));
    }
    if (!reduce) {
      featured.forEach(img => { if (!img.isConnected || !img.parentElement) return; const r = img.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return; const c = (r.top + r.height / 2 - vh / 2) / vh; img.style.setProperty('--py', (c * -36).toFixed(1) + 'px'); });
      grows.forEach(s => { const r = s.getBoundingClientRect(); const p = Math.min(Math.max((vh - r.top) / (vh * .7), 0), 1); const g = innerWidth < 640 ? 10 : 36; s.style.setProperty('--gx', ((1 - p) * g).toFixed(1) + 'px'); s.style.setProperty('--gr', ((1 - p) * 36).toFixed(1) + 'px'); });
      if (tickerTrack) tickerTrack.style.transform = `skewX(${Math.max(-10, Math.min(10, -vel * .35)).toFixed(2)}deg)`;
    }
  };
  const onFx = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', onFx, { passive: true }); addEventListener('resize', onFx); frame();
  // keep ticker skew easing back to zero
  if (!reduce && tickerTrack) setInterval(() => { if (Math.abs(vel) > .2) { vel *= .7; onFx(); } }, 60);
  // ticker moves inside its own wrapper so skew and marquee don't fight
  if (tickerTrack) { tickerTrack.style.animation = 'none'; const inner = document.createElement('div'); inner.className = 'ticker-move'; inner.innerHTML = tickerTrack.innerHTML; tickerTrack.innerHTML = ''; tickerTrack.appendChild(inner); }

  /* F. image wipes */
  const cardsAll = $$('.pcard');
  if (reduce || !('IntersectionObserver' in window)) cardsAll.forEach(c => c.classList.add('wiped'));
  else { const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('wiped'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -6% 0px' }); cardsAll.forEach(c => io.observe(c)); }

  /* services stagger reveal */
  const svcs = $$('.svc-grid .svc');
  if (reduce || !('IntersectionObserver' in window)) svcs.forEach(s => s.classList.add('in'));
  else { const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' }); svcs.forEach(s => io.observe(s)); }

  /* I. ripple on press (touch + mouse) */
  if (!reduce) document.addEventListener('pointerdown', e => {
    const t = e.target.closest('.btn, .chip, .st-step, .sc-tab'); if (!t) return;
    const r = t.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2, s = document.createElement('span');
    s.className = 'ripple'; s.style.width = s.style.height = d + 'px'; s.style.left = (e.clientX - r.left - d / 2) + 'px'; s.style.top = (e.clientY - r.top - d / 2) + 'px';
    t.appendChild(s); setTimeout(() => s.remove(), 700);
  });

  if (fine && !reduce) {
    /* H. services glow follows pointer */
    svcs.forEach(s => s.addEventListener('pointermove', e => { const r = s.getBoundingClientRect(); s.style.setProperty('--sx', (e.clientX - r.left) + 'px'); s.style.setProperty('--sy', (e.clientY - r.top) + 'px'); }));
    /* K. project card tilt */
    $$('.pcard .media').forEach(m => {
      m.addEventListener('pointermove', e => { const r = m.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5; m.classList.add('tilting'); m.style.transform = `perspective(900px) rotateY(${px * 7}deg) rotateX(${-py * 6}deg) translateY(-6px)`; });
      m.addEventListener('pointerleave', () => { m.classList.remove('tilting'); m.style.transform = ''; });
    });
    /* J. custom cursor */
    const dot = $('.cur-dot'), ring = $('.cur-ring');
    if (dot && ring) {
      let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y;
      addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; root.classList.add('cursor-on'); dot.style.transform = `translate3d(${x}px,${y}px,0)`; }, { passive: true });
      document.addEventListener('pointerleave', () => root.classList.remove('cursor-on'));
      const loop = () => { rx += (x - rx) * .18; ry += (y - ry) * .18; ring.style.transform = `translate3d(${rx}px,${ry}px,0)`; requestAnimationFrame(loop); }; loop();
      document.addEventListener('pointerover', e => {
        const card = e.target.closest('.pcard'), link = e.target.closest('a, button, input, textarea, label, summary');
        ring.classList.toggle('hide', !!card); dot.classList.toggle('hide', !!card);
        ring.classList.toggle('hov', !card && !!link);
      });
    }
  }


  /* =========== v5 pricing estimator & contact =========== */
  $('#sendAnother')?.addEventListener('click', () => { const f = $('form.enq'); f.classList.remove('sent'); $('.form-ok', f).hidden = true; $('#fn', f)?.focus(); });
  const est = $('#estTotal');
  if (est) {
    const fmt = n => '$' + n.toLocaleString('en-US');
    const lines = $('#estLines'), monthly = $('#estMonthly');
    let last = null;
    const calc = () => {
      const pk = $('input[name="pkg"]:checked'); let total = 0, mon = 0, html = '';
      if (pk) { total += +pk.dataset.price; html += `<li><span>${pk.dataset.name}</span><b>${fmt(+pk.dataset.price)}</b></li>`; }
      $$('input[name="addon"]:checked').forEach(a => {
        const pr = +a.dataset.price, u = a.dataset.unit;
        if (u === 'per month') { mon += pr; html += `<li><span>${a.dataset.name}</span><b>${fmt(pr)}/mo</b></li>`; }
        else { total += pr; html += `<li><span>${a.dataset.name}${u === 'from' ? ' (from)' : ''}</span><b>${fmt(pr)}</b></li>`; }
      });
      lines.innerHTML = html;
      if (total !== last) { est.textContent = fmt(total); if (!reduce && last !== null) { est.classList.remove('bump'); void est.offsetWidth; est.classList.add('bump'); } last = total; }
      monthly.hidden = !mon; monthly.textContent = mon ? `+ ${fmt(mon)} per month care plan` : '';
    };
    $$('input[name="pkg"], input[name="addon"]').forEach(i => i.addEventListener('change', calc)); calc();
    const toForm = (subject, message, helps) => {
      const f = $('form.enq'); if (!f) return;
      f.classList.remove('sent'); const ok = $('.form-ok', f); if (ok) ok.hidden = true;
      const sel = $('#fs', f); if (sel && subject) [...sel.options].forEach(o => { if (o.text === subject) sel.value = o.value; });
      const ta = $('#fm', f); if (ta && message) ta.value = message;
      (helps || []).forEach(h => { const c = $(`input[name="help"][value="${h}"]`, f); if (c) c.checked = true; });
      $('#contact').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      setTimeout(() => $('#fn', f)?.focus({ preventScroll: true }), reduce ? 0 : 700);
    };
    $('#estSend')?.addEventListener('click', () => {
      const pk = $('input[name="pkg"]:checked');
      const adds = $$('input[name="addon"]:checked').map(a => '- ' + a.dataset.name);
      const msg = `Hi Jeremiah, I'd like a quote for the ${pk ? pk.dataset.name : 'website'} package` + (adds.length ? ` with:\n${adds.join('\n')}` : '.') + `\nStarting estimate shown: ${est.textContent}${monthly.hidden ? '' : ' ' + monthly.textContent}.\n\nA little about my business: `;
      const helps = ['Website design']; if (adds.some(a => /automation/i.test(a))) helps.push('Automation'); if (adds.some(a => /care plan/i.test(a))) helps.push('SEO & maintenance');
      toForm('New website', msg, helps);
    });
    $$('[data-subject]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); toForm(a.dataset.subject, 'Hi Jeremiah, I already have a website and would like to talk about a redesign. My current site: ', ['Website redesign']); }));
  }


  /* =========== v6 scroll-mask hero =========== */
  const mh = $('#mhero');
  if (mh && !reduce) {
    const win = $('#mhWin'), title = $('.mh-title'), cue = $('.mh-cue'), cap = $('.mh-cap'), status = $('.mh-status');
    const slides = $$('.mh-slide');
    const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = mh.getBoundingClientRect(), span = r.height - (innerHeight - (parseFloat(getComputedStyle(root).getPropertyValue('--header')) || 64));
      const p = Math.min(Math.max(-r.top / Math.max(span, 1), 0), 1);
      const t = ease(Math.min(Math.max((p - .08) / .72, 0), 1));
      win.style.setProperty('--wi', (50 * (1 - t)).toFixed(2) + '%');
      win.style.setProperty('--wr', (24 * (1 - t)).toFixed(1) + 'px');
      win.style.setProperty('--ws', (1.15 - .15 * t).toFixed(3));
      title.style.transform = `scale(${(1 + t * .35).toFixed(3)})`;
      title.style.opacity = String(Math.max(0, 1 - t * 1.6).toFixed(3));
      if (cue) cue.style.opacity = String(Math.max(0, 1 - p * 6));
      if (status) status.style.opacity = String(Math.max(0, 1 - t * 2));
      const co = Math.min(Math.max((p - .66) / .16, 0), 1);
      cap.style.setProperty('--co', co.toFixed(3)); cap.classList.toggle('live', co > .5);
    };
    const req = () => { if (!raf) raf = requestAnimationFrame(update); };
    addEventListener('scroll', req, { passive: true }); addEventListener('resize', req); update();
    if (slides.length > 1) { let i = 0; setInterval(() => { if (document.hidden) return; slides[i].classList.remove('on'); i = (i + 1) % slides.length; slides[i].classList.add('on'); }, 3800); }
  }

  $$('[data-year]').forEach(y => y.textContent = new Date().getFullYear());
})();

/* ---------- booking calendar (Calendly) ---------- */
(() => {
  const days = document.getElementById('calDays'), embed = document.getElementById('calEmbed');
  if (!days || !embed) return;
  const base = embed.dataset.base, mLabel = document.getElementById('calMonth'), sel = document.getElementById('calSel'), open = document.getElementById('calOpen');
  const today = new Date(); today.setHours(0, 0, 0, 0);
  let view = new Date(today.getFullYear(), today.getMonth(), 1), chosen = null, loaded = false;
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const ym = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
  const urlFor = () => {
    const q = new URLSearchParams({ hide_gdpr_banner: '1', primary_color: '4b5320', month: chosen ? ym(chosen) : ym(view) });
    if (chosen) q.set('date', ymd(chosen));
    return base + '?' + q.toString();
  };
  let timer;
  const load = () => {
    const url = urlFor(); open.href = url;
    clearTimeout(timer);
    timer = setTimeout(() => {
      loaded = true;
      if (window.Calendly && Calendly.initInlineWidget) { embed.innerHTML = ''; Calendly.initInlineWidget({ url, parentElement: embed }); }
      else embed.innerHTML = `<iframe title="Book a discovery call" src="${url}&embed_type=Inline&embed_domain=${location.hostname}" loading="lazy"></iframe>`;
    }, 150);
  };
  const render = () => {
    mLabel.textContent = view.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    const first = (view.getDay() + 6) % 7, dim = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
    let html = '';
    for (let i = 0; i < first; i++) html += '<span></span>';
    for (let d = 1; d <= dim; d++) {
      const dt = new Date(view.getFullYear(), view.getMonth(), d), wd = dt.getDay();
      const past = dt < today, weekend = wd === 0 || wd === 6;
      const cls = [(!past && !weekend) ? 'avail' : '', +dt === +today ? 'today' : '', chosen && +dt === +chosen ? 'on' : ''].join(' ').trim();
      html += `<button type="button" class="${cls}" data-d="${ymd(dt)}" ${past ? 'disabled' : ''} aria-label="${dt.toDateString()}"${chosen && +dt === +chosen ? ' aria-pressed="true"' : ''}>${d}</button>`;
    }
    days.innerHTML = html;
    document.getElementById('calPrev').disabled = ym(view) === ym(today);
  };
  days.addEventListener('click', e => {
    const b = e.target.closest('button[data-d]'); if (!b) return;
    const [y, m, d] = b.dataset.d.split('-').map(Number); chosen = new Date(y, m - 1, d);
    sel.textContent = 'Showing times for ' + chosen.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
    render(); load();
    if (innerWidth < 1000) embed.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  const shift = n => { view = new Date(view.getFullYear(), view.getMonth() + n, 1); chosen = null; sel.textContent = 'Showing all available days'; render(); if (loaded) load(); };
  document.getElementById('calPrev').addEventListener('click', () => shift(-1));
  document.getElementById('calNext').addEventListener('click', () => shift(1));
  render();
  // load the embed only when the booking section approaches the viewport
  if ('IntersectionObserver' in window) new IntersectionObserver((es, ob) => { if (es[0].isIntersecting) { ob.disconnect(); load(); } }, { rootMargin: '600px 0px' }).observe(embed);
  else load();
})();
