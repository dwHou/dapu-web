// Optional decoration: fixed local elements, no user input or remote resources.
const frames = Array.from(document.querySelectorAll('[data-artwork-motion]'));

function enhanceArtwork() {
  if (!frames.length || typeof window.matchMedia !== 'function'
    || typeof window.IntersectionObserver !== 'function') return;
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (preference.matches) return;

  const timers = new Map();
  const ratios = new Map();
  let observer;
  const finish = frame => {
    window.clearTimeout(timers.get(frame));
    timers.delete(frame);
    frame.dataset.motionState = 'done';
    observer?.unobserve(frame);
  };
  const start = frame => {
    if (frame.dataset.motionState !== 'ready' || preference.matches || document.hidden
      || (ratios.get(frame) ?? 0) < .32) return;
    frame.dataset.motionState = 'playing';
    // Bounded fallback if animationend is unavailable or the CSS animation is disabled.
    timers.set(frame, window.setTimeout(() => finish(frame), 4000));
  };

  try {
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const frame = entry.target;
        ratios.set(frame, entry.intersectionRatio);
        if (!entry.isIntersecting && frame.dataset.motionState === 'playing') finish(frame);
        else start(frame);
      }
    }, { threshold: [0, .32] });
    for (const frame of frames) {
      frame.dataset.motionState = 'ready';
      frame.querySelector('.art-overlay')?.addEventListener('animationend', event => {
        if (event.target === event.currentTarget && event.animationName === 'artwork-cycle') finish(frame);
      });
      observer.observe(frame);
    }
    document.addEventListener('visibilitychange', () => {
      for (const frame of frames) {
        if (document.hidden && frame.dataset.motionState === 'playing') finish(frame);
        else if (!document.hidden) start(frame);
      }
    });
    preference.addEventListener('change', event => {
      if (event.matches) for (const frame of frames) finish(frame);
    });
  } catch {
    // Decoration may fail without hiding or affecting the fully rendered base images.
    observer?.disconnect();
    for (const frame of frames) finish(frame);
  }
}

enhanceArtwork();
