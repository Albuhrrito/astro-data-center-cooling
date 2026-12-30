/* Behaviour for every page. Each part looks for its own markup and does nothing if it is not there.
   The pages read fine without any of it. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement;
  const motion = root.classList.contains('motion');

  /* ---------- light and dark: the new colours open out from the switch ---------- */
  const theme = $('.theme');
  const paint = () => {
    const dark = root.dataset.theme === 'dark';
    theme.setAttribute('aria-checked', dark);
    $('meta[name="theme-color"]').content = dark ? '#0F232C' : '#E8F0F2';
  };
  theme.hidden = false;
  theme.addEventListener('click', () => {
    const flip = () => {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.theme = root.dataset.theme; } catch { /* storage blocked: lasts for this visit */ }
      paint();
    };
    if (!motion || !document.startViewTransition) return flip();
    const r = theme.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.classList.add('flip');
    const vt = document.startViewTransition(flip);
    vt.ready.then(() => root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] },
      { duration: 520, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
    vt.finished.finally(() => root.classList.remove('flip'));
  });
  paint();

  /* ---------- menus ---------- */
  for (const menu of $$('.menu')) {
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) menu.open = false; });
    menu.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.open) { menu.open = false; $('summary', menu).focus(); }
    });
    document.addEventListener('click', (e) => { if (!menu.contains(e.target)) menu.open = false; });
  }

  /* ---------- drawings: start when seen; endless ones can be paused, the rest replayed ---------- */
  if (motion) {
    const seen = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target: fig } of entries) {
        if (isIntersecting) fig.classList.add('play');
        if (!fig.dataset.held) fig.classList.toggle('hold', !isIntersecting && fig.classList.contains('play'));
      }
    }, { threshold: 0.25, rootMargin: '0px 0px -8% 0px' });
    for (const fig of $$('.fig')) {
      seen.observe(fig);
      const again = $('.again', fig);
      if (!again) continue;
      again.hidden = false;
      const endless = $('.pulse', fig);
      if (!endless) again.textContent = 'Play again';
      again.addEventListener('click', () => {
        if (endless) {
          const stop = !fig.classList.contains('hold');
          fig.classList.toggle('hold', stop);
          if (stop) fig.dataset.held = 1; else delete fig.dataset.held;
          again.textContent = stop ? 'Play' : 'Pause';
          return;
        }
        fig.classList.remove('play');
        fig.classList.add('reset');
        void fig.offsetWidth; // restart the animations
        fig.classList.remove('reset');
        fig.classList.add('play');
      });
    }

    // chapter words move once when they arrive, and again under the pointer
    const go = (w) => { w.classList.remove('go'); void w.offsetWidth; w.classList.add('go'); };
    const words = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) if (isIntersecting) { go(target); words.unobserve(target); }
    }, { threshold: 0.8 });
    $$('.word').forEach((w) => words.observe(w));

    runLine();
  }

  /* ---------- the coolant line ----------
     The hero pipe, the map and every section are pieces of one path, listed here in the order the coolant
     runs. A single front moves along it: scrolling sets where it should be, and each piece fills up to it. */
  function runLine() {
    const page = (x, y) => [x + scrollX, y + scrollY];
    const vert = (el) => ({ el, y: () => { const r = el.getBoundingClientRect(); return [r.top + scrollY, r.bottom + scrollY]; }, len: () => el.getBoundingClientRect().height,
      at: (p) => { const r = el.getBoundingClientRect(); return page(r.left + r.width / 2, r.top + r.height * p); } });
    const flat = (el, right) => ({ el, flat: true, len: () => el.getBoundingClientRect().width, y: () => { const r = el.getBoundingClientRect(), m = r.top + r.height / 2 + scrollY; return [m, m]; },
      at: (p) => { const r = el.getBoundingClientRect(); return page(right ? r.left + r.width * p : r.right - r.width * p, r.top + r.height / 2); } });
    const bent = (el, path) => {
      const at = (p) => { const q = path.getPointAtLength(path.getTotalLength() * p), m = path.ownerSVGElement.getScreenCTM(); return page(m.a * q.x + m.c * q.y + m.e, m.b * q.x + m.d * q.y + m.f); };
      return { el, at, len: () => path.getTotalLength() * Math.abs(path.ownerSVGElement.getScreenCTM().d), y: () => [at(0)[1], at(1)[1]] };
    };
    const turn = (el) => bent(el, $$('.lit path', el)[2]);
    const hero = $('.hero-fig'), heroPath = $('.draw path', hero);
    const all = [bent(hero, heroPath), vert($('.map-head .pipe')), turn($('.turn.up'))];
    $$('.row').forEach((r, i) => all.push(vert($('.pipe', r)), flat($('.strip', r), i % 2 === 1), turn($('.half, .down', r))));
    all.push(vert($('.other .pipe')), ...$$('.line > .pipe').map(vert), vert($('.steps .pipe')));
    // the mask path in the hero has no screen position of its own: measure the drawing instead
    const box = $('svg', hero);
    all[0].at = (p) => { const q = heroPath.getPointAtLength(heroPath.getTotalLength() * p), r = box.getBoundingClientRect(), k = r.width / 480; return page(r.left + q.x * k, r.top + q.y * k); };
    all[0].len = () => heroPath.getTotalLength() * box.getBoundingClientRect().width / 480;

    const bead = document.createElement('i');
    bead.className = 'bead'; bead.setAttribute('aria-hidden', 'true');
    document.body.append(bead);
    const branches = $$('.branch, .time');
    let segs = [], knots = [], total = 0, first = 0, now = 0, raf = 0, last = 0;

    const measure = () => {
      const steps = $('.steps'); // the last riser starts exactly at the top of its section
      steps.style.setProperty('--rise', steps.getBoundingClientRect().top - $('#contact').getBoundingClientRect().top + (getComputedStyle($('.elbow', steps)).display === 'none' ? steps.offsetHeight - 14 : 0) + 'px');
      let s = 0;
      segs = all.filter((g) => g.el.getClientRects().length).map((g) => { const L = g.len(), y = g.y(), o = { ...g, s0: s, L, y0: y[0], y1: y[1], p: -1 }; s += L; return o; }).filter((g) => g.L > 0);
      total = s; first = segs[0].L;
      // which scroll height lights which point: level rows get a short band of scroll to themselves
      knots = [[-1e9, first]]; let f = segs[0].y1;
      knots.push([f, first]);
      segs.forEach((g, i) => {
        if (!i) return;
        const next = segs[i + 1], a = g.flat ? g.y0 - 55 : g.y0, b = g.flat ? g.y0 + 20 : next?.flat ? next.y0 - 55 : g.y1;
        f = Math.max(f, a); knots.push([f, g.s0]); f = Math.max(f + 0.01, b); knots.push([f, g.s0 + g.L]);
      });
      const joinY = joinTimeline();
      for (const b of branches) {
        const top = (b.matches('.time') ? joinY : b.getBoundingClientRect().top) + scrollY, g = segs.find((x) => !x.flat && x.el.matches('.line > .pipe') && x.y0 <= top && x.y1 >= top);
        b.at = b.matches('.steps') || !g ? total - 1 : g.s0 + top - g.y0;
      }
      ask();
    };
    const goal = () => {
      const y = scrollY + innerHeight * 0.62;
      if (y >= knots.at(-1)[0] || scrollY + innerHeight >= document.documentElement.scrollHeight - 4) return total;
      const i = knots.findIndex((k) => k[0] > y), [y0, s0] = knots[i - 1], [y1, s1] = knots[i];
      return s0 + (s1 - s0) * (y - y0) / (y1 - y0);
    };
    const step = (t) => {
      raf = 0;
      const dt = Math.min(0.3, last ? (t - last) / 1000 : 0.016), to = goal(), gap = to - now, calm = now < first && to === first; last = t;
      // the first run through the hero is unhurried, unless the visitor scrolls on; then the front keeps up
      now = Math.abs(gap) < 0.6 ? to : now + (calm ? Math.min(gap, 520 * dt) : gap * (1 - Math.exp(-dt * 10)));
      let here = segs[0];
      for (const g of segs) {
        const p = Math.min(1, Math.max(0, (now - g.s0) / g.L));
        if (p !== g.p) { g.p = p; g.el.style.setProperty('--p', p.toFixed(4)); }
        if (now >= g.s0) here = g;
      }
      const [x, y] = here.at(Math.min(1, (now - here.s0) / here.L));
      bead.style.transform = `translate(${x}px,${y}px)`;
      bead.hidden = now >= total;
      for (const b of branches) b.classList.toggle('on', now >= b.at);
      if (now !== to) ask(); else last = 0;
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(step); };
    addEventListener('scroll', ask, { passive: true });
    let wait = 0;
    new ResizeObserver(() => { clearTimeout(wait); wait = setTimeout(measure, 60); }).observe(document.body);
    addEventListener('resize', measure);
    measure();
  }

  /* the timeline branches off the main line: five strokes that leave the line and meet its strokes exactly, at any size */
  function joinTimeline() {
    const time = $('.time'), join = $('.join', time), art = $('svg:not(.join)', time), box = time.getBoundingClientRect(), a = art.getBoundingClientRect(), p = $('.why .pipe').getBoundingClientRect();
    const k = a.width / 1010, y = a.top + 150 * k, mid = p.left + p.width / 2, r = Math.min(44, (a.left - mid) * 0.8), cx = mid + r, cy = y - r;
    const sw = p.width > 20 ? 2 : 1.5, gap = (p.width - sw) / 4;
    const d = [0, 1, 2, 3, 4].map((i) => {
      const x = p.left + sw / 2 + gap * i, ty = y + (2 - i) * 4 * k;
      return `<path pathLength="1" d="M${x - box.left} ${cy - box.top}A${cx - x} ${ty - cy} 0 0 0 ${cx - box.left} ${ty - box.top}H${a.left - box.left + 1}"/>`;
    }).join('');
    join.style.strokeWidth = Math.max(1, 1.9 * k);
    join.innerHTML = `<g class="unlit">${d}</g><g class="lit">${d}</g>`;
    return cy;
  }
  if (!motion) { joinTimeline(); addEventListener('resize', joinTimeline); }

  /* ---------- 3D models ----------
     Built one at a time so they never fight over the graphics card: whichever is near the screen first,
     then the rest while the page is idle. A model that fails is tried again before the note is shown. */
  const models = $$('.model'), queue = [];
  let building = false;
  const pause = (ms) => new Promise((r) => { setTimeout(r, ms); });
  async function build(box) {
    const el = $('.stage', box), range = $('input', box), xray = $('.xray', box), hold = $('.hold', box);
    for (let go = 1; go <= 3; go++) {
      try {
        const s = await (await import('./stage.js' + (go > 1 ? '?again=' + go : ''))).mount(el, range.value / 100);
        range.addEventListener('input', () => s.set(range.value / 100));
        s.set(range.value / 100);
        xray.addEventListener('click', () => {
          const on = xray.getAttribute('aria-pressed') !== 'true';
          xray.setAttribute('aria-pressed', on);
          s.xray(on);
        });
        let held = s.held;
        const say = () => { hold.textContent = held ? 'Play' : 'Pause'; };
        hold.addEventListener('click', () => { held = !held; s.hold(held); say(); });
        say();
        return;
      } catch (e) {
        console.warn(`3D model, try ${go}:`, e.message);
        if (e.name === 'NoWebGL') break;
        await pause(600 * go);
      }
    }
    el.classList.add('off');
    $('.model-ctl', box).hidden = true;
  }
  async function work() {
    if (building) return;
    building = true;
    while (queue.length) { await build(queue.shift()); await pause(40); }
    building = false;
  }
  const want = (box, now) => {
    if (box.dataset.asked && !(now && queue.includes(box))) return;
    if (queue.includes(box)) queue.splice(queue.indexOf(box), 1);
    box.dataset.asked = 1;
    if (now) queue.unshift(box); else queue.push(box);
    work();
  };
  const near = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) if (isIntersecting) { near.unobserve(target); want(target, true); }
  }, { rootMargin: '700px' });
  models.forEach((b) => near.observe(b));
  const rest = () => (window.requestIdleCallback || setTimeout)(() => models.forEach((b) => want(b)));
  if (document.readyState === 'complete') setTimeout(rest, 1500); else addEventListener('load', () => setTimeout(rest, 1500));

  /* ---------- tests: point at one, see where it happens ---------- */
  for (const bench of $$('.bench')) {
    const fig = $('.fig', bench);
    let held = null;
    const show = (n) => {
      fig.classList.toggle('pick', !!n);
      for (const el of $$('[data-n]', bench)) el.classList.toggle('on', el.dataset.n === n);
    };
    const at = (e) => e.target.closest('[data-n]')?.dataset.n || null;
    bench.addEventListener('pointerover', (e) => e.pointerType === 'mouse' && show(at(e) || held));
    bench.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && show(held));
    bench.addEventListener('click', (e) => {
      const n = at(e);
      held = n && n !== held ? n : null;
      show(held);
    });
  }

  /* ---------- mark the current chapter ---------- */
  const links = $$('.nav a');
  if (links.length) {
    const spy = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        const a = links.find((l) => l.hash === '#' + target.id);
        if (isIntersecting) {
          a.setAttribute('aria-current', 'true');
        } else a.removeAttribute('aria-current');
      }
    }, { rootMargin: '-45% 0px -54% 0px' });
    links.forEach((l) => spy.observe($(l.hash)));
  }

  /* ---------- spec window: page pictures with real text and links on top ---------- */
  for (const reader of $$('.reader')) {
    const view = $('.reader-view', reader), count = $('.count', reader), open = $('.open', reader);
    const [out, inn] = $$('.zoom', reader);
    let z = 1, pages = [], doc = '';
    view.hidden = count.hidden = out.hidden = inn.hidden = false;
    const tell = () => {
      const mid = view.getBoundingClientRect().top + view.clientHeight * 0.4;
      const n = pages.findIndex((p) => p.getBoundingClientRect().bottom > mid);
      const s = `Page ${(n < 0 ? pages.length - 1 : n) + 1} of ${pages.length}`;
      if (count.textContent !== s) count.textContent = s;
    };
    const zoom = (d) => {
      const at = view.scrollTop / Math.max(1, view.scrollHeight);
      z = Math.min(2.5, Math.max(1, z + d * 0.5));
      view.style.setProperty('--z', z);
      out.disabled = z <= 1; inn.disabled = z >= 2.5;
      view.scrollTop = at * view.scrollHeight;
      view.scrollLeft = (view.scrollWidth - view.clientWidth) / 2;
    };
    const show = async (id, n, name) => {
      doc = id;
      open.href = `specs/${id}.pdf`;
      pages = Array.from({ length: n }, (_, i) => {
        const p = document.createElement('div');
        p.className = 'sheet-page';
        const img = new Image();
        img.loading = 'lazy'; img.alt = ''; img.src = `specs/${id}-${i + 1}.webp`;
        p.append(img);
        return p;
      });
      view.replaceChildren(...pages);
      if (name) view.setAttribute('aria-label', name + ', PDF pages');
      view.scrollTop = 0; tell();
      const layers = await fetch(`specs/${id}.json`).then((r) => r.json()).catch(() => null);
      if (!layers || doc !== id) return;
      layers.forEach(({ text, links: ls }, i) => {
        const put = (el, [x, y, w, h]) => { el.style.cssText = `left:${x}%;top:${y}%;width:${w}%;height:${h}%`; pages[i].append(el); };
        for (const [x, y, w, h, t] of text) {
          const s = document.createElement('span');
          s.textContent = t + '\n';
          put(s, [x, y, w, h]);
          s.style.fontSize = (h * 1.294 * 0.78).toFixed(2) + 'cqw';
        }
        for (const [x, y, w, h, u] of ls) {
          const a = document.createElement('a');
          a.href = u; a.target = '_blank'; a.rel = 'noopener';
          const hit = text.find((t) => Math.abs(t[1] - y) < 1.2 && t[0] < x + w && t[0] + t[2] > x);
          a.setAttribute('aria-label', (hit ? hit[4] : 'Document') + ', opens on opencompute.org');
          put(a, [x, y, w, h]);
        }
      });
    };
    view.addEventListener('scroll', tell, { passive: true });
    out.addEventListener('click', () => zoom(-1));
    inn.addEventListener('click', () => zoom(1));
    out.disabled = true;
    new IntersectionObserver(([e], ob) => {
      if (e.isIntersecting) { ob.disconnect(); if (!doc) show(reader.dataset.doc, +reader.dataset.pages); }
    }, { rootMargin: '600px' }).observe(reader);
  }

  /* ---------- space diagram ---------- */
  const web = $('.web');
  if (web) {
    const shared = $('.shared');
    const parts = $$('[data-a]:is(button)', web);
    const props = $$('[data-prop]', web);
    const paths = $$('.links path', web);
    const name = (b) => b.firstChild.textContent;
    const has = (b) => b.dataset.p.split(', ');
    const list = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1));
    const lower = (s) => (/^(CDU|3D)/.test(s) ? s : s[0].toLowerCase() + s.slice(1)).replace('lunar', 'Lunar').replace('martian', 'Martian');
    let chosen = null;

    const say = (rows) => shared.replaceChildren(...rows.map(([head, rest]) => {
      const p = document.createElement('p');
      const b = document.createElement('strong');
      b.textContent = head;
      p.append(b, ' ' + rest);
      return p;
    }));

    // light a choice; quiet = a preview under the pointer, without the sentence
    function light(btn, quiet) {
      const on = new Set();
      web.classList.toggle('pick', !!btn);
      if (!btn) {
        if (!quiet) say([['Pick a part or a test', 'to see what it shares.']]);
      } else if (btn.dataset.prop) {
        const q = btn.dataset.prop;
        on.add(btn);
        parts.filter((b) => has(b).includes(q)).forEach((b) => on.add(b));
        const side = (k) => list([...on].filter((b) => b.dataset.a?.startsWith(k)).map((b) => lower(name(b))));
        if (!quiet) say([[q + ' in space:', side('f') + '.'], [q + ' in the rack:', side('a') + '.']]);
      } else {
        const other = btn.dataset.a[0] === 'a' ? 'f' : 'a';
        on.add(btn);
        props.filter((b) => has(btn).includes(b.dataset.prop)).forEach((b) => on.add(b));
        parts.filter((b) => b.dataset.a[0] === other && has(b).some((q) => has(btn).includes(q))).forEach((b) => on.add(b));
        if (!quiet) say([
          [name(btn) + ':', 'tested for ' + list(has(btn)).toLowerCase() + '.'],
          ...has(btn).map((q) => [q + (other === 'f' ? ' in space:' : ' in the rack:'),
            list(parts.filter((b) => b.dataset.a[0] === other && has(b).includes(q)).map((b) => lower(name(b)))) + '.']),
        ]);
      }
      for (const b of [...parts, ...props]) b.classList.toggle('on', on.has(b));
      for (const p of paths) {
        const same = btn && (btn.dataset.prop || btn.dataset.p).split(', ').includes(p.dataset.p);
        p.classList.toggle('on', !!same && (!!btn.dataset.prop || p.dataset.a === btn.dataset.a || p.dataset.a[0] !== btn.dataset.a[0]));
      }
    }
    function choose(btn) {
      chosen = btn;
      for (const b of [...parts, ...props]) b.setAttribute('aria-pressed', b === chosen);
      light(chosen);
    }
    web.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) choose(b === chosen ? null : b); });
    web.addEventListener('pointerover', (e) => {
      if (e.pointerType !== 'mouse') return;
      const b = e.target.closest('button');
      if (b || !chosen) light(b || chosen, true); else light(chosen, true);
    });
    web.addEventListener('pointerleave', () => light(chosen, true));

    // one Tab stop per column, arrow keys inside it
    for (const col of $$('.col', web)) {
      const all = $$('button', col);
      all.forEach((b, i) => { b.tabIndex = i ? -1 : 0; });
      col.addEventListener('keydown', (e) => {
        const i = all.indexOf(document.activeElement);
        const to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: all.length - 1 }[e.key];
        if (i < 0 || to === undefined) return;
        e.preventDefault();
        const next = all[(to + all.length) % all.length];
        all.forEach((b) => { b.tabIndex = b === next ? 0 : -1; });
        next.focus();
      });
    }

    // small screens choose from a list instead
    const chooser = $('.chooser');
    const pickPart = $('#pick-part');
    const small = matchMedia('(max-width: 979px)');
    const fromPicker = () => choose(parts.find((b) => b.dataset.a === pickPart.value));
    const layout = () => { chooser.hidden = !small.matches; if (small.matches) fromPicker(); else choose(null); };
    pickPart.addEventListener('change', fromPicker);
    small.addEventListener('change', layout);
    layout();
  }

  /* ---------- contact ---------- */
  const MAIL = 'sales@astrotestlab.com';
  const form = $('#form');
  const f = form.elements;
  const status = $('#status');
  const TOPIC = { // subject line, message prompt
    talk: ['Book 30 minutes to talk', 'What would you like to cover, and when are you free?'],
    drawing: ['Send a drawing or part', 'What is the part, and what does it need to survive?'],
    print: ['Print a prototype', 'What should we print, and in what material?'],
  };
  const setTopic = () => { $('#msg-l').textContent = TOPIC[f.topic.value][1]; };
  form.addEventListener('change', (e) => { if (e.target.name === 'topic') setTopic(); });
  setTopic();

  // links around the page carry their part or topic into the form
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href="#contact"]');
    if (!a) return;
    if (a.dataset.part) f.part.value = a.dataset.part;
    if (a.dataset.topic) { f.topic.value = a.dataset.topic; setTopic(); }
  });

  const RULES = {
    name: (v) => (v ? '' : 'Enter your name.'),
    email: (v) => (/^\S+@\S+\.\S+$/.test(v) ? '' : v ? 'Check the email address. It should look like name@company.com.' : 'Enter an email address so we can reply.'),
    message: (v) => (v ? '' : 'Write a line or two so we know how to help.'),
  };
  const check = (k) => {
    const msg = RULES[k](f[k].value.trim());
    f[k].setAttribute('aria-invalid', !!msg);
    $('#' + f[k].id + '-e').textContent = msg;
    return !msg;
  };
  for (const k in RULES) {
    f[k].addEventListener('input', () => { if (f[k].getAttribute('aria-invalid') === 'true') check(k); });
  }
  const valid = () => {
    const bad = Object.keys(RULES).filter((k) => !check(k));
    if (bad.length) { f[bad[0]].focus(); status.textContent = ''; }
    return !bad.length;
  };
  const subject = () => TOPIC[f.topic.value][0];
  const body = () => [
    f.message.value.trim().replace(/\r?\n/g, '\r\n'), '',
    'Name: ' + f.name.value.trim(),
    'Email: ' + f.email.value.trim(),
    ...(f.part.value ? ['Part: ' + f.part.value] : []),
  ].join('\r\n');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!valid()) return;
    location.href = `mailto:${MAIL}?subject=${encodeURIComponent(subject())}&body=${encodeURIComponent(body())}`;
    status.textContent = `Your email app should be open with the message ready to send. Nothing opened? Copy the message and send it to ${MAIL}.`;
  });

  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch { /* older browsers */ }
    const t = document.createElement('textarea');
    t.value = text;
    t.style.cssText = 'position:fixed;opacity:0';
    document.body.append(t);
    t.select();
    const ok = document.execCommand('copy');
    t.remove();
    return ok;
  }
  const copyMsg = $('#copy-msg');
  const copyMail = $('#copy-mail');
  copyMsg.hidden = copyMail.hidden = false;
  copyMsg.addEventListener('click', async () => {
    if (!valid()) return;
    status.textContent = await copy(`To: ${MAIL}\r\nSubject: ${subject()}\r\n\r\n${body()}`)
      ? `Message copied. Paste it into an email to ${MAIL}.`
      : `Copying is blocked in this browser. Select your message and email it to ${MAIL}.`;
  });
  copyMail.addEventListener('click', async () => {
    copyMail.textContent = await copy(MAIL) ? 'Address copied' : 'Select the address to copy it';
    setTimeout(() => { copyMail.textContent = 'Copy address'; }, 3000);
  });

  /* ---------- phone contact bar: step aside when the form is on screen ---------- */
  const bar = $('.callbar');
  new IntersectionObserver(([e]) => bar.classList.toggle('away', e.isIntersecting), { rootMargin: '0px 0px -80px' }).observe($('#contact'));
})();
