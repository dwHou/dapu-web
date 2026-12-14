// Fixed local artwork only. No user HTML, external resource selection or inline styles.
const frames = Array.from(document.querySelectorAll('[data-artwork-motion]'));

function enhanceArtwork() {
  if (!frames.length || typeof window.matchMedia !== 'function'
    || typeof window.IntersectionObserver !== 'function') return;
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hoverDevice = window.matchMedia('(hover: hover) and (pointer: fine)');
  const records = [];
  let observer;

  const eligible = record => !record.disabled && !preference.matches && !document.hidden && record.ratio >= .32;
  const restore = record => {
    if (record.image.getAttribute('src') !== record.source) record.image.setAttribute('src', record.source);
    record.frame.dataset.motionStep = record.kind === 'concept' ? '6' : '1';
  };
  const stop = record => {
    record.session += 1;
    record.hovered = false;
    record.used = true;
    window.clearTimeout(record.timer);
    record.mode = 'idle';
    record.frame.dataset.artworkSelected = 'false';
    record.frame.dataset.motionState = 'done';
    record.frame.dataset.motionMode = 'idle';
    restore(record);
  };

  const prepare = async record => {
    if (record.preparing) return record.preparing;
    if (record.kind !== 'concept') {
      record.assetsReady = true;
      return Promise.resolve();
    }
    const source = new URL(record.source, window.location.href);
    if (source.origin !== window.location.origin || source.search || source.hash
      || !/^\/(?:[a-zA-Z0-9_-]+\/)*images\/dapu-concept\.[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*\.svg$/.test(source.pathname)) {
      record.disabled = true;
      stop(record);
      return Promise.resolve();
    }
    record.sources = [1, 2, 3, 4, 5, 6].map(step => step === 6 ? record.source : source.pathname.replace(/\.svg$/, `.step-${step}.svg`));
    record.preloads = record.sources.map(src => {
      const image = new Image();
      image.decoding = 'async';
      image.src = src;
      return image;
    });
    record.preparing = Promise.all(record.preloads.map(image => image.decode())).then(() => {
      record.assetsReady = true;
    }).catch(() => {
      // A missing optional step image leaves a fully readable static illustration.
      record.disabled = true;
      stop(record);
    });
    return record.preparing;
  };

  const requestLoop = record => {
    const session = record.session;
    prepare(record).then(() => {
      if (session !== record.session || !record.hovered || !record.assetsReady || !eligible(record)
        || record.mode === 'intro' || record.mode === 'hover') return;
      play(record, 1, 'hover');
    }).catch(() => {
      record.disabled = true;
      stop(record);
    });
  };

  const complete = record => {
    if (record.frame.dataset.motionState !== 'playing') return;
    window.clearTimeout(record.timer);
    const { mode } = record;
    record.frame.dataset.motionState = 'done';
    if (!record.hovered || !eligible(record)) {
      record.mode = 'idle';
      record.frame.dataset.motionMode = 'idle';
      restore(record);
      return;
    }
    if (mode === 'intro') {
      record.mode = 'idle';
      requestLoop(record);
    } else if (record.step < record.count) {
      play(record, record.step + 1, 'hover');
    } else {
      record.frame.dataset.motionState = 'waiting';
      const session = record.session;
      record.timer = window.setTimeout(() => {
        if (session === record.session && record.hovered && eligible(record)) play(record, 1, 'hover');
      }, 700);
    }
  };

  const play = (record, step, mode) => {
    if (!eligible(record) || !Number.isInteger(step) || step < 1 || step > record.count) return;
    window.clearTimeout(record.timer);
    record.used = true;
    record.mode = mode;
    record.step = step;
    record.frame.dataset.motionState = 'ready';
    record.frame.dataset.motionMode = mode;
    record.frame.dataset.motionStep = String(step);
    if (record.kind === 'concept' && record.assetsReady) record.image.setAttribute('src', record.sources[step - 1]);
    // One bounded style flush per step restarts the local CSS sequence, not a per-frame loop.
    void record.frame.offsetWidth;
    record.frame.dataset.motionState = 'playing';
    const duration = mode === 'intro' ? 3600 : record.kind === 'concept' ? 1500 : 2000;
    record.timer = window.setTimeout(() => complete(record), duration + 250);
  };

  try {
    for (const frame of frames) {
      const kind = frame.dataset.artworkMotion;
      const image = frame.querySelector('img');
      const count = Number(frame.dataset.stepCount);
      if (!(image instanceof HTMLImageElement) || !['concept', 'replay'].includes(kind)
        || count !== (kind === 'concept' ? 6 : 4)) continue;
      const record = { frame, kind, image, count, source: image.getAttribute('src'), ratio: 0,
        used: false, hovered: false, disabled: false, assetsReady: kind === 'replay',
        preparing: null, preloads: [], sources: [], timer: undefined, mode: 'idle', step: kind === 'concept' ? 6 : 1, session: 0 };
      records.push(record);
      frame.dataset.motionState = preference.matches ? 'static' : 'ready';
      frame.addEventListener('pointerenter', event => {
        if (!hoverDevice.matches || !['mouse', 'pen'].includes(event.pointerType) || record.disabled) return;
        record.hovered = true;
        frame.dataset.artworkSelected = 'true';
        if (eligible(record)) requestLoop(record);
      });
      frame.addEventListener('pointerleave', () => {
        if (record.hovered) stop(record);
      });
      frame.querySelector('.art-overlay')?.addEventListener('animationend', event => {
        if (event.target === event.currentTarget && event.animationName === 'artwork-cycle') complete(record);
      });
    }
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const record = records.find(item => item.frame === entry.target);
        if (!record) continue;
        record.ratio = entry.intersectionRatio;
        if (!entry.isIntersecting && (record.mode !== 'idle' || record.hovered)) stop(record);
        else if (eligible(record)) {
          if (!record.used) play(record, record.kind === 'concept' ? 6 : 1, 'intro');
          if (record.hovered) requestLoop(record);
        }
      }
    }, { threshold: [0, .32] });
    for (const record of records) observer.observe(record.frame);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) for (const record of records) {
        if (record.mode !== 'idle' || record.hovered) stop(record);
      }
    });
    preference.addEventListener('change', event => {
      if (event.matches) for (const record of records) stop(record);
    });
    hoverDevice.addEventListener('change', event => {
      if (!event.matches) for (const record of records) {
        if (record.hovered) stop(record);
      }
    });
  } catch {
    observer?.disconnect();
    for (const record of records) stop(record);
  }
}

enhanceArtwork();
