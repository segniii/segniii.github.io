// ── Lightbox ──
const items = [...document.querySelectorAll('.g-item')];
let currentIndex = 0;

const lightboxImg = document.getElementById('lightbox-img');

function showCurrent() {
  const { src, alt } = items[currentIndex].querySelector('img');
  lightboxImg.src = src;
  lightboxImg.alt = alt;
}

function openLightbox(index) {
  currentIndex = index;
  showCurrent();
  document.getElementById('lightbox').classList.add('open');
  document.querySelector('.lb-close').focus();
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  document.getElementById('lightbox').classList.remove('open');
  document.body.style.overflow = '';
  items[currentIndex].focus({ preventScroll: true });
}

function shiftLightbox(dir) {
  currentIndex = (currentIndex + dir + items.length) % items.length;
  lightboxImg.style.opacity = 0;
  setTimeout(() => {
    showCurrent();
    lightboxImg.style.opacity = 1;
  }, 150);
}

items.forEach((item, i) => item.addEventListener('click', () => openLightbox(i)));
document.querySelector('.lb-close').addEventListener('click', closeLightbox);
document.querySelector('.lb-prev').addEventListener('click', () => shiftLightbox(-1));
document.querySelector('.lb-next').addEventListener('click', () => shiftLightbox(1));

// Close on backdrop click
document.getElementById('lightbox').addEventListener('click', function(e) {
  if (e.target === this) closeLightbox();
});

// Keyboard navigation
document.addEventListener('keydown', e => {
  if (!document.getElementById('lightbox').classList.contains('open')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft')  shiftLightbox(-1);
  if (e.key === 'ArrowRight') shiftLightbox(1);
});

// ── Contact form ──
const contactForm = document.getElementById('contact-form');

contactForm.addEventListener('submit', async e => {
  e.preventDefault();
  const status = document.getElementById('form-status');
  const button = contactForm.querySelector('.form-send');
  button.disabled = true;
  status.textContent = 'Sending…';
  try {
    const response = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(contactForm)))
    });
    const result = await response.json();
    if (!response.ok || !result.success) throw new Error('Not sent');
    contactForm.reset();
    status.textContent = 'Thank you! Your message was sent.';
  } catch {
    status.textContent = 'Sorry, that didn’t send. Please try again, or send a message on Instagram.';
  } finally {
    button.disabled = false;
  }
});

// ── Scroll reveal ──
const observer = new IntersectionObserver(entries => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      entry.target.style.transitionDelay = (i * 0.1) + 's';
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
