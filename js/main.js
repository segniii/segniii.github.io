// Builds the sections from content.js. An item with nothing filled in is left out, and so is a section with no items.
{
  const { about, skills, resume, linkedin, art, artOpen } = window.SITE;
  const $ = id => document.getElementById(id);
  const filled = (section, items, key) => {
    const kept = items.filter(item => item[key]);
    if (!kept.length) document.querySelectorAll(`#${section}, nav a[href="#${section}"]`).forEach(node => node.remove());
    return kept;
  };
  const posters = filled('posters', window.SITE.posters, 'title');
  const maps = filled('maps', window.SITE.maps, 'title');
  const repos = filled('repos', window.SITE.repos, 'link');
  const awards = filled('awards', window.SITE.awards, 'prize');

  // Text always goes in as text, never as HTML.
  function el(tag, props = {}, ...kids) {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...kids.filter(Boolean));
    return node;
  }
  const newTab = { target: '_blank', rel: 'noopener noreferrer' };

  // ── Picture viewer ──
  const viewer = $('viewer');
  function show(src, alt) { $('viewer-img').src = src; $('viewer-img').alt = alt; viewer.showModal(); }
  $('viewer-close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });
  function picture(className, src, alt) {
    const b = el('button', { type: 'button', className }, el('img', { src, alt, loading: 'lazy' }));
    b.addEventListener('click', () => show(src, alt));
    return b;
  }

  // ── About ──
  $('about-lead').textContent = about.lead;
  $('about-text').append(...about.text.map(t => el('p', { textContent: t })));
  $('skill-list').append(...skills.map(s => el('li', {},
    el('h3', { textContent: s.name }),
    el('ul', {}, ...s.how.map(h => el('li', { textContent: h }))))));

  // ── Project cards ── (two sides: js/scroll.js spins the front into view)
  function card(kind, media, title, about, buttons) {
    const front = el('div', { className: 'front' }, media,
      el('div', { className: 'words' }, el('h3', { textContent: title }), about && el('p', { textContent: about }),
        buttons.some(Boolean) && el('div', { className: 'buttons' }, ...buttons.filter(Boolean))));
    const back = el('div', { className: 'back' }, el('span', { textContent: kind }));
    back.setAttribute('aria-hidden', 'true');
    return el('article', { className: 'card ' + kind.toLowerCase() + '-card' }, el('div', { className: 'flip' }, front, back));
  }
  const link = (href, text) => el('a', { href, textContent: text, ...newTab });
  const github = repo => repo && link(repo, 'GitHub repo');

  // ── Posters ──
  function result({ text, bars }) {
    return el('div', { className: 'poster finding' }, el('p', { textContent: text }),
      el('dl', {}, ...bars.flatMap(([label, value], i) => {
        const bar = el('i'); bar.style.width = value + '%';
        return [el('dt', { textContent: label }), el('dd', { className: i === bars.length - 1 ? 'main' : '' }, bar, el('b', { textContent: value + '%' }))];
      })));
  }
  $('poster-list')?.append(...posters.map(p => {
    const media = p.image ? picture('poster', p.image, p.title || 'Poster')
      : p.finding ? result(p.finding)
      : null;
    return card('Poster', media, p.title, p.about,
      [p.pdf && link(p.pdf, 'Open the PDF'), github(p.repo)]);
  }));

  // ── Maps ── (each runs live inside its card, and loads when the card comes into view)
  // A map catches the scroll wheel and swipes, so it only takes them after a click on it, until the
  // pointer leaves. Otherwise nobody could scroll past.
  // It also waits until the card has turned to its front: a map that starts while hidden measures itself wrong.
  const seen = new IntersectionObserver(entries => entries.forEach(({ isIntersecting, target }) => {
    clearInterval(target.wait);
    if (!isIntersecting) return;
    target.wait = setInterval(() => {
      if (target.closest('.turned')) return;
      clearInterval(target.wait);
      seen.unobserve(target);
      target.start();
    }, 120);
  }), { threshold: .15 });
  $('map-list')?.append(...maps.map(m => {
    const stage = el('div', { className: 'stage' }, m.image && el('img', { src: m.image, alt: '', loading: 'lazy' }));
    if (!m.image) stage.classList.add('empty');
    if (m.map) {
      const frame = el('iframe', { title: m.title || 'Interactive map', allowFullscreen: true });
      const button = el('button', { type: 'button', textContent: 'Explore the map' });
      stage.start = () => { frame.src = m.map; stage.prepend(frame); };
      frame.addEventListener('load', () => stage.classList.add('ready'));
      stage.addEventListener('click', () => { stage.classList.add('using'); frame.focus({ preventScroll: true }); });
      stage.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') stage.classList.remove('using'); });
      document.addEventListener('pointerdown', e => { if (!stage.contains(e.target)) stage.classList.remove('using'); });
      stage.append(button);
      seen.observe(stage);
    }
    return card('Map', stage, m.title, m.about,
      [m.map && link(m.map, 'Full screen'), github(m.repo)]);
  }));

  // ── Repos ──
  $('repo-list')?.append(...repos.map(r => card('Repo', null, r.name || r.link.split('/').pop(), r.about,
    [r.app && link(r.app, 'Open the app'), link(r.link, 'View on GitHub')])));

  // ── Awards ──
  $('award-list')?.append(...awards.map(a => card('Award', el('p', { className: 'prize', textContent: a.prize }), a.title, a.about, [])));

  // ── Art ── (switched on with artOpen in content.js)
  if (artOpen) {
    $('art-door').hidden = false;
    $('art-list').append(...art.map(a => picture('', a.image, a.title)));
    $('art').hidden = false;
    $('art-button').addEventListener('click', () => (window.glide ? window.glide.scrollTo('#art', { offset: -88 }) : $('art').scrollIntoView()));
  }

  // ── Resume and LinkedIn ──
  if (resume) {
    $('about-text').append(el('p', { className: 'resume' }, link(resume, 'View my resume')));
    $('links').prepend(el('li', {}, link(resume, 'Resume')));
  }
  if (linkedin) $('links').prepend(el('li', {}, el('a', { href: linkedin, textContent: 'LinkedIn', ...newTab })));

  // ── Contact form ──
  const form = $('contact-form');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const status = $('form-status'), button = form.querySelector('button');
    button.disabled = true;
    status.textContent = 'Sending…';
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error('Not sent');
      form.reset();
      status.textContent = 'Thank you! Your message was sent.';
    } catch {
      status.textContent = 'Sorry, that didn’t send. Please try again, or send a message on Instagram.';
    } finally {
      button.disabled = false;
    }
  });
}
