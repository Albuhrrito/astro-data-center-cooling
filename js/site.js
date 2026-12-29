/* Plays the diagrams, links tests to drawings, runs the space diagram and the contact form.
   The page reads fine without it. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const motion = document.documentElement.classList.contains('motion');

  /* ---------- light and dark ---------- */
  const root = document.documentElement;
  const theme = $('.theme');
  const paint = () => {
    const dark = root.dataset.theme === 'dark';
    theme.setAttribute('aria-checked', dark);
    $('meta[name="theme-color"]').content = dark ? '#0F232C' : '#E8F0F2';
  };
  theme.hidden = false;
  theme.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.theme = root.dataset.theme; } catch { /* storage blocked: lasts for this visit */ }
    paint();
  });
  paint();

  /* ---------- diagrams: play once when seen, replay on request ---------- */
  if (motion) {
    const seen = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        target.classList.add('play');
        seen.unobserve(target);
      }
    }, { threshold: 0.45 });

    for (const fig of $$('.fig')) {
      seen.observe(fig);
      const again = $('.again', fig);
      if (!again) continue;
      again.hidden = false;
      again.addEventListener('click', () => {
        fig.classList.remove('play');
        fig.classList.add('reset');
        void fig.offsetWidth; // restart the animations
        fig.classList.remove('reset');
        fig.classList.add('play');
      });
    }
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

  /* ---------- header: mark the current chapter, close the menu after a choice ---------- */
  const links = $$('.nav a');
  const spy = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      const a = links.find((l) => l.hash === '#' + target.id);
      if (isIntersecting) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    }
  }, { rootMargin: '-45% 0px -54% 0px' });
  links.forEach((l) => spy.observe($(l.hash)));

  const menu = $('.menu');
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) menu.open = false; });
  menu.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.open) { menu.open = false; $('summary', menu).focus(); }
  });
  document.addEventListener('click', (e) => { if (!menu.contains(e.target)) menu.open = false; });

  /* ---------- space diagram ---------- */
  const web = $('.web');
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

  function choose(btn) {
    chosen = btn === chosen ? null : btn;
    const on = new Set();
    web.classList.toggle('pick', !!chosen);
    if (!chosen) {
      say([['Pick a part or a test', 'to see what it shares.']]);
    } else if (chosen.dataset.prop) {
      const q = chosen.dataset.prop;
      on.add(chosen);
      parts.filter((b) => has(b).includes(q)).forEach((b) => on.add(b));
      const side = (k) => list([...on].filter((b) => b.dataset.a?.startsWith(k)).map((b) => lower(name(b))));
      say([[q + ' in space:', side('f') + '.'], [q + ' in the rack:', side('a') + '.']]);
    } else {
      const other = chosen.dataset.a[0] === 'a' ? 'f' : 'a';
      on.add(chosen);
      props.filter((b) => has(chosen).includes(b.dataset.prop)).forEach((b) => on.add(b));
      parts.filter((b) => b.dataset.a[0] === other && has(b).some((q) => has(chosen).includes(q))).forEach((b) => on.add(b));
      say([
        [name(chosen) + ':', 'tested for ' + list(has(chosen)).toLowerCase() + '.'],
        ...has(chosen).map((q) => [q + (other === 'f' ? ' in space:' : ' in the rack:'),
          list(parts.filter((b) => b.dataset.a[0] === other && has(b).includes(q)).map((b) => lower(name(b)))) + '.']),
      ]);
    }
    for (const b of [...parts, ...props]) {
      b.classList.toggle('on', on.has(b));
      b.setAttribute('aria-pressed', b === chosen);
    }
    for (const p of paths) {
      const same = chosen && (chosen.dataset.prop || chosen.dataset.p).split(', ').includes(p.dataset.p);
      p.classList.toggle('on', !!same && (!!chosen.dataset.prop || p.dataset.a === chosen.dataset.a || p.dataset.a[0] !== chosen.dataset.a[0]));
    }
  }
  web.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) choose(b); });

  // one Tab stop per column, arrow keys inside it
  for (const col of $$('.col', web)) {
    const all = $$('button', col);
    all.forEach((b, i) => { b.tabIndex = i ? -1 : 0; b.setAttribute('aria-pressed', 'false'); });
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
  const fromPicker = () => { chosen = null; choose(parts.find((b) => b.dataset.a === pickPart.value)); };
  const layout = () => {
    chooser.hidden = !small.matches;
    if (small.matches) fromPicker();
    else { chosen = web; choose(web); }
  };
  pickPart.addEventListener('change', fromPicker);
  small.addEventListener('change', layout);
  layout();

  /* ---------- contact ---------- */
  const MAIL = 'sales@astrotestlab.com';
  const form = $('#form');
  const f = form.elements;
  const status = $('#status');
  const TOPIC = {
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
