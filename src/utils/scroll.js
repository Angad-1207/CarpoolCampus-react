const SECTION_GAP = {
  features: -1,
  'how-it-works': -1,
  corridors: 40,
  'fare-section': 20,
  'about-section': 30,
  'reviews-section': 0,
  'faq-section': 30
};

export function scrollToSection(id) {
  const el = document.getElementById(id);
  if (!el) return false;
  el.querySelectorAll('.sr:not(.in)').forEach((x) => x.classList.add('in', 'settled'));
  const hd = document.querySelector('.site-header');
  const gap = SECTION_GAP[id] !== undefined ? SECTION_GAP[id] : 14;
  const top = el.getBoundingClientRect().top + window.pageYOffset - (hd ? hd.offsetHeight : 76) - gap;
  window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  if (window.matchMedia && window.matchMedia('(hover: hover)').matches) {
    document.body.classList.add('nohover');
    const off = () => {
      document.body.classList.remove('nohover');
      document.removeEventListener('mousemove', off);
      document.removeEventListener('wheel', off);
      document.removeEventListener('keydown', off);
    };
    setTimeout(() => {
      document.addEventListener('mousemove', off, { once: true });
      document.addEventListener('wheel', off, { once: true, passive: true });
      document.addEventListener('keydown', off, { once: true });
      setTimeout(off, 700);
    }, 60);
  }
  return true;
}
