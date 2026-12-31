/*
  Scrolling: the page glides to a stop (Lenis), project cards spin from their
  back to their front as they come into view, and the About line fills in word
  by word. The city behind the page takes no part in this: it follows the pointer.
  People who ask their device for less motion get a plain page.
*/
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const clamp = v => Math.min(1, Math.max(0, v));
  const cards = [...document.querySelectorAll('.card')].map(box => ({ box, flip: box.firstElementChild, angle: null }));

  const lead = document.getElementById('about-lead');
  const words = lead.textContent.split(' ').map(text => Object.assign(document.createElement('span'), { textContent: text }));
  lead.replaceChildren(...words.flatMap(word => [word, ' ']));

  function update() {
    const h = innerHeight;
    // Read every position first, then write, so the browser lays the page out once.
    const at = cards.map(c => c.box.getBoundingClientRect());
    const top = lead.getBoundingClientRect().top;
    cards.forEach((c, i) => {
      const right = at[i].left > innerWidth * .45;
      // Starts as the card enters and ends in the upper half of the screen. The right column follows the left.
      const p = clamp((h * (right ? .88 : .94) - at[i].top) / (h * .62));
      const angle = Math.round((1 - p * p * (3 - 2 * p)) * (right ? 180 : -180) * 10) / 10;
      if (angle === c.angle) return;
      c.angle = angle;
      c.flip.style.transform = angle ? `perspective(${Math.round(Math.max(1200, at[i].width * 1.8, at[i].height * 3.2))}px) rotateY(${angle}deg)` : '';
      c.box.classList.toggle('turned', Math.abs(angle) > 90);
    });
    const filled = clamp((h * .92 - top) / (h * .4)) * words.length;
    words.forEach((word, i) => { word.style.opacity = .16 + .84 * clamp(filled - i); });
  }

  const glide = new Lenis({
    lerp: .09,
    anchors: { offset: -88 },
    autoRaf: true,
    prevent: node => node.closest?.('#viewer, textarea'),
  });
  glide.on('scroll', update);
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  document.fonts?.ready.then(update);
  update();
  window.glide = glide;
}
