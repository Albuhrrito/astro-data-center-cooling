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
  for (const menu of $$('.menu, .drop')) {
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
      if (!endless) again.textContent = fig.classList.contains('race') ? 'Run again' : 'Play again';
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
    $$('.words a').forEach((a) => a.addEventListener('pointerenter', () => go($('.word', a))));

    // the coolant line fills as you scroll
    const lines = $$('.line');
    let queued = false;
    const fill = () => {
      queued = false;
      const front = innerHeight * 0.62;
      for (const l of lines) {
        const r = l.getBoundingClientRect();
        if (r.bottom < -200 || r.top > innerHeight + 200) { l.style.setProperty('--y', r.top > 0 ? '0px' : r.height + 'px'); continue; }
        const y = Math.max(0, Math.min(r.height, front - r.top));
        l.style.setProperty('--y', y + 'px');
        l.style.setProperty('--bead', y > 0 && y < r.height ? 1 : 0);
      }
    };
    const ask = () => { if (!queued) { queued = true; requestAnimationFrame(fill); } };
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    fill();
  }

  /* ---------- 3D: fetched only when a stage comes near ---------- */
  const stages = new Map();
  const states = $$('.problems a[data-state]');
  const load = (el) => stages.get(el) || stages.set(el, import('./stage.js').then((m) => {
    const s = m.mount(el);
    if (el.dataset.stage === 'plate') s.set(el.dataset.state);
    return s;
  }).catch(() => null)).get(el); // no WebGL: the drawing stays
  const near = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) if (isIntersecting) { near.unobserve(target); load(target); }
  }, { rootMargin: '300px' });
  $$('.stage').forEach((el) => near.observe(el));

  // home: each problem changes what the part is doing
  if (states.length) {
    const el = $('.open-stage .stage');
    const pick = (a) => {
      if (a.classList.contains('on')) return;
      states.forEach((s) => s.classList.toggle('on', s === a));
      el.dataset.state = a.dataset.state;
      stages.get(el)?.then((s) => s?.set(a.dataset.state));
    };
    pick(states[0]);
    states.forEach((a) => { a.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && pick(a)); a.addEventListener('focus', () => pick(a)); });
    if (matchMedia('(hover: none)').matches) { // touch: whichever problem is mid-screen
      const mid = new IntersectionObserver((entries) => { for (const e of entries) if (e.isIntersecting) pick(e.target); }, { rootMargin: '-62% 0px -34% 0px' });
      states.forEach((a) => mid.observe(a));
    }
  }

  // quick disconnect controls
  const join = $('#join');
  if (join) {
    const el = $('.stage[data-stage="coupling"]');
    const inside = $('#inside');
    join.addEventListener('input', () => load(el).then((s) => s?.join(join.value / 100)));
    inside.addEventListener('click', () => {
      const on = inside.getAttribute('aria-pressed') !== 'true';
      inside.setAttribute('aria-pressed', on);
      load(el).then((s) => s?.open(on));
    });
  }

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

  /* ---------- parts page: mark the current chapter ---------- */
  const links = $$('.sub a');
  if (links.length) {
    const spy = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        const a = links.find((l) => l.hash === '#' + target.id);
        if (isIntersecting) {
          a.setAttribute('aria-current', 'true');
          const bar = a.parentElement;
          bar.scrollTo({ left: a.offsetLeft - bar.clientWidth / 2 + a.clientWidth / 2, behavior: motion ? 'smooth' : 'auto' });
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
    const tabs = $$('.tabs button', reader);
    tabs.forEach((b) => b.addEventListener('click', () => {
      tabs.forEach((t) => t.setAttribute('aria-pressed', t === b));
      reader.style.setProperty('--c', b.style.getPropertyValue('--c'));
      show(b.dataset.doc, +b.dataset.pages, b.textContent);
    }));
    new IntersectionObserver(([e], ob) => {
      if (e.isIntersecting) { ob.disconnect(); if (!doc) show(reader.dataset.doc, +reader.dataset.pages); }
    }, { rootMargin: '600px' }).observe(reader);
  }

  /* ---------- pick a part, see what its spec asks for ---------- */
  const pickSpec = $('#pick');
  if (pickSpec) {
    const data = JSON.parse($('#spec-data').textContent);
    const box = $('.picker');
    const fillSheet = () => {
      const [sec, i] = pickSpec.value.split('/');
      const d = data[sec].docs[i], a = $('.sheet-doc a');
      box.style.setProperty('--c', `var(--${data[sec].c})`);
      a.textContent = d.doc; a.href = d.url;
      $('.where span').textContent = d.where;
      $('.asks').replaceChildren(...d.points.map((p, k) => {
        const li = document.createElement('li');
        li.textContent = p; if (!/\d/.test(p)) li.className = 'note'; li.style.setProperty('--k', k);
        return li;
      }));
      $$('.reader .tabs button').find((b) => b.dataset.doc === sec && b.getAttribute('aria-pressed') !== 'true')?.click();
      const part = $('#part');
      part.selectedIndex = Object.keys(data).indexOf(sec) + 1;
    };
    pickSpec.addEventListener('change', fillSheet);
  }

  /* ---------- what did it do? ---------- */
  const signs = $$('.signs button');
  if (signs.length) {
    const lists = $$('.signlists > div');
    lists.forEach((l) => $$('li', l).forEach((li, k) => li.style.setProperty('--k', k)));
    const pick = (k) => {
      signs.forEach((b) => b.setAttribute('aria-pressed', b.dataset.sign === k));
      lists.forEach((l) => l.classList.toggle('on', l.dataset.for === k));
    };
    signs.forEach((b) => b.addEventListener('click', () => pick(b.dataset.sign)));
    pick(signs[0].dataset.sign);
  }

  /* ---------- three joint rigs ---------- */
  const RIG = {
    pull: (v, r) => {
      const gone = v >= 82;
      r.classList.toggle('gone', gone);
      r.style.setProperty('--pull', gone ? 14 : v * 0.05);
      return v < 5 ? 'How much force before it lets go?' : gone ? 'It let go. Now we know the limit, and where it broke.' : 'Holding.';
    },
    fatigue: (v, r) => {
      r.style.setProperty('--bend', Math.sin(v * 0.75) * 3.4);
      r.style.setProperty('--crack', Math.max(0, (v - 45) / 55));
      return v < 5 ? 'How many cycles before a crack starts?' : v < 45 ? 'Bending, no crack yet.' : v < 95 ? 'A crack has started at the weld.' : 'Cracked through.';
    },
    section: (v) => (v < 5 ? 'What does the joint look like inside?' : v < 95 ? 'Cutting.' : 'The holes are gaps in the braze. Leaks can start there.'),
  };
  for (const rig of $$('.rig')) {
    const input = $('input', rig), say = $('.hint', rig);
    input.addEventListener('input', () => {
      rig.style.setProperty('--v', input.value);
      const s = RIG[rig.dataset.rig](+input.value, rig);
      if (say.textContent !== s) say.textContent = s;
    });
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
    quote: ['Get a quote', 'What needs testing, and how many?'],
    drawing: ['Send a drawing or part', 'What is the part, and what does it need to survive?'],
    compare: ['Compare two parts', 'What are the two parts, and what matters most?'],
    plan: ['Get a test plan', 'What is the part, and which spec does it have to meet?'],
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
