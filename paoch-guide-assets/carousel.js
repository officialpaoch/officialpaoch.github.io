{
  const gallery = document.getElementById('paoch-feature-gallery');
  const controls = gallery.nextElementSibling;
  const [previous, playback, next] = controls.querySelectorAll('button');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const autoplayDelay = 3000;
  let playing = !reducedMotion.matches;
  let inView = false;
  let timer;
  function queueAdvance() {
    window.clearTimeout(timer);
    if (!playing || !inView || document.hidden || gallery.matches(':hover, :focus-within')) return;
    timer = window.setTimeout(() => {
      if (next.disabled) {
        gallery.scrollTo({left: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth'});
      } else {
        scrollCard(1);
      }
    }, autoplayDelay);
  }
  function setPlaying(value) {
    playing = value;
    playback.dataset.playing = String(playing);
    playback.setAttribute('aria-label', playing ? 'Pause automatic scrolling' : 'Play automatic scrolling');
    queueAdvance();
  }

  function updateControls() {
    previous.disabled = gallery.scrollLeft <= 1;
    next.disabled = gallery.scrollWidth - gallery.clientWidth - gallery.scrollLeft <= 1;
  }
  function scrollCard(direction) {
    const [first, second] = gallery.children;
    const distance = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    gallery.scrollBy({left: direction * distance, behavior: reducedMotion.matches ? 'auto' : 'smooth'});
  }
  previous.addEventListener('click', () => scrollCard(-1));
  next.addEventListener('click', () => scrollCard(1));
  gallery.addEventListener('scroll', () => {
    updateControls();
    queueAdvance();
  }, {passive: true});
  gallery.addEventListener('pointerenter', queueAdvance);
  gallery.addEventListener('pointerleave', queueAdvance);
  gallery.addEventListener('focusin', queueAdvance);
  gallery.addEventListener('focusout', () => window.requestAnimationFrame(queueAdvance));
  document.addEventListener('visibilitychange', queueAdvance);
  playback.addEventListener('click', () => setPlaying(!playing));
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) setPlaying(false);
  });
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    queueAdvance();
  }, {threshold: 0.2});
  observer.observe(gallery);
  window.addEventListener('resize', updateControls);
  controls.hidden = false;
  updateControls();
  setPlaying(playing);
}
