// Builds the sections from content.js. An item with nothing filled in is shown as a placeholder.
{
  const { about, skills, posters, maps, repos, linkedin, art, artOpen } = window.SITE;
  const $ = id => document.getElementById(id);

  // Text always goes in as text, never as HTML.
  function el(tag, props = {}, ...kids) {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...kids.filter(Boolean));
    return node;
  }
  const newTab = { target: '_blank', rel: 'noopener noreferrer' };
  const words = (title, about, extra) =>
    el('div', { className: 'words' }, el('h3', { textContent: title }), about && el('p', { textContent: about }), extra);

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

  // ── Posters ──
  function result({ text, bars }) {
    return el('div', { className: 'poster finding' }, el('p', { textContent: text }),
      el('dl', {}, ...bars.flatMap(([label, value], i) => {
        const bar = el('i'); bar.style.width = value + '%';
        return [el('dt', { textContent: label }), el('dd', { className: i === bars.length - 1 ? 'main' : '' }, bar, el('b', { textContent: value + '%' }))];
      })));
  }
  $('poster-list').append(...posters.map(p => {
    const pdf = p.pdf && el('a', { href: p.pdf, textContent: 'Open the PDF', ...newTab });
    if (!p.image) {
      const blank = p.finding ? result(p.finding) : el('div', { className: 'poster empty' }, ...Array.from({ length: 6 }, () => el('i')));
      return el('article', {}, blank, words(p.title || 'Poster title', p.about || 'This poster is on its way.', pdf));
    }
    return el('article', {}, picture('poster', p.image, p.title || 'Poster'), words(p.title, p.about, pdf));
  }));

  // ── Maps ── (a map loads only when someone opens it, so scrolling past stays smooth)
  $('map-list').append(...maps.map(m => {
    const stage = el('div', { className: 'stage' }, m.image && el('img', { src: m.image, alt: '', loading: 'lazy' }));
    if (!m.image) stage.classList.add('empty');
    if (!m.map) return el('article', {}, stage, words(m.title || 'Map title', m.about || 'This map is on its way.'));
    const open = el('button', { type: 'button', textContent: 'Open the map' });
    open.addEventListener('click', () => {
      const frame = el('iframe', { src: m.map, title: m.title || 'Interactive map', allowFullscreen: true });
      stage.classList.remove('empty');
      stage.replaceChildren(frame);
      frame.focus();
    });
    stage.append(open);
    return el('article', {}, stage, words(m.title, m.about, el('a', { href: m.map, textContent: 'Full screen', ...newTab })));
  }));

  // ── Repos ──
  $('repo-list').append(...repos.map(r => {
    const row = r.link ? el('a', { href: r.link, ...newTab }) : el('div', { className: 'empty' });
    row.append(
      el('h3', { textContent: r.name || 'Repo name' }),
      el('p', { textContent: r.about || (r.link ? '' : 'What it does, in one line.') }),
      el('span', { className: 'go', textContent: r.link ? 'View on GitHub' : 'Coming soon' }));
    return el('li', {}, row);
  }));

  // ── Art ── (switched on with artOpen in content.js)
  if (artOpen) {
    $('art-list').append(...art.map(a => picture('', a.image, a.title)));
    $('art').hidden = false;
    $('art-note').textContent = 'Paintings and drawings.';
    $('art-button').disabled = false;
    $('art-button').addEventListener('click', () => $('art').scrollIntoView());
  }

  // ── LinkedIn ──
  $('links').prepend(el('li', {}, linkedin
    ? el('a', { href: linkedin, textContent: 'LinkedIn', ...newTab })
    : el('span', { className: 'soon', textContent: 'LinkedIn (coming soon)' })));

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
