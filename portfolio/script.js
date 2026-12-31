(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;

  // Restore the visitor's theme choice across page reloads.
  const themeToggle = $('#themeToggle');
  const themeMeta = $('meta[name="theme-color"]');
  function applyTheme(theme) {
    document.body.dataset.theme = theme;
    const isDark = theme === 'dark';
    themeToggle?.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    themeToggle?.setAttribute('aria-pressed', String(isDark));
    if (themeMeta) themeMeta.content = isDark ? '#171d19' : '#f2efe7';
  }
  let savedTheme = 'light';
  try {
    const storedTheme = localStorage.getItem('abid-portfolio-theme');
    if (storedTheme === 'light' || storedTheme === 'dark') savedTheme = storedTheme;
  } catch (_) { /* Storage may be disabled; the site remains usable. */ }
  applyTheme(savedTheme);
  themeToggle?.addEventListener('click', () => {
    const nextTheme = document.body.dataset.theme === 'light' ? 'dark' : 'light';
    applyTheme(nextTheme);
    try { localStorage.setItem('abid-portfolio-theme', nextTheme); } catch (_) { /* Theme still changes for this visit. */ }
  });

  // Scroll progress indicator.
  const progressBar = $('#scrollProgress');
  let scrollQueued = false;
  function updateScrollProgress() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    if (progressBar) progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
    scrollQueued = false;
  }
  window.addEventListener('scroll', () => {
    if (!scrollQueued) {
      window.requestAnimationFrame(updateScrollProgress);
      scrollQueued = true;
    }
  }, { passive: true });
  updateScrollProgress();

  // Cursor light and small pointer-based parallax on desktop.
  const cursorGlow = $('.cursor-glow');
  if (finePointer && !reducedMotion) {
    window.addEventListener('pointermove', event => {
      if (cursorGlow) {
        cursorGlow.style.left = `${event.clientX}px`;
        cursorGlow.style.top = `${event.clientY}px`;
        document.body.classList.add('pointer-ready');
      }
    }, { passive: true });
    window.addEventListener('pointerleave', () => document.body.classList.remove('pointer-ready'));

    const heroSide = $('#heroSide');
    const portraitWrap = $('#portraitWrap');
    heroSide?.addEventListener('pointermove', event => {
      const rect = heroSide.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      if (portraitWrap) portraitWrap.style.transform = `translate(calc(-50% + ${x * 12}px), calc(-48% + ${y * 10}px)) rotate(${2 + x * 2.2}deg)`;
    });
    heroSide?.addEventListener('pointerleave', () => {
      if (portraitWrap) portraitWrap.style.transform = 'translate(-50%,-48%) rotate(2deg)';
    });

    // Gentle tilt makes project cards respond to the pointer without hiding content.
    $$('[data-tilt]').forEach(card => {
      card.addEventListener('pointermove', event => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - .5;
        const y = (event.clientY - rect.top) / rect.height - .5;
        card.style.transform = `perspective(900px) rotateY(${x * 1.8}deg) rotateX(${-y * 1.4}deg) translateY(-2px)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
    $$('.magnetic').forEach(button => {
      button.addEventListener('pointermove', event => {
        const rect = button.getBoundingClientRect();
        const dx = (event.clientX - rect.left - rect.width / 2) * .045;
        const dy = (event.clientY - rect.top - rect.height / 2) * .06;
        button.style.transform = `translate(${dx}px, ${dy}px)`;
      });
      button.addEventListener('pointerleave', () => { button.style.transform = ''; });
    });
  }

  // Reveal content as it enters the viewport.
  const revealItems = $$('.reveal');
  if (!reducedMotion && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .12, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach(item => revealObserver.observe(item));
  } else revealItems.forEach(item => item.classList.add('in-view'));

  // Mobile navigation.
  const menuToggle = $('#menuToggle');
  const nav = $('#mainNav');
  menuToggle?.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
  });
  $$('.nav-link').forEach(link => link.addEventListener('click', () => {
    nav?.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
    menuToggle?.setAttribute('aria-label', 'Open navigation menu');
  }));

  // Highlight navigation according to the section in view.
  const observedSections = ['work', 'about', 'journey', 'contact']
    .map(id => document.getElementById(id)).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          $$('.nav-link').forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
        }
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    observedSections.forEach(section => navObserver.observe(section));
  }

  // Project case-study dialogs.
  const dialogMap = {
    research: $('#researchDialog'),
    bitac: $('#bitacDialog'),
    pocket: $('#pocketDialog')
  };
  let lastDialogTrigger = null;
  function openProjectDialog(name, trigger) {
    const dialog = dialogMap[name];
    if (!dialog) return;
    lastDialogTrigger = trigger || document.activeElement;
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    document.body.classList.add('dialog-open');
    const closeButton = $('[data-close-dialog]', dialog);
    closeButton?.focus();
  }
  function closeDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
    document.body.classList.remove('dialog-open');
    lastDialogTrigger?.focus?.();
  }
  $$('[data-open-dialog]').forEach(button => {
    button.addEventListener('click', () => openProjectDialog(button.dataset.openDialog, button));
  });
  $$('.project-dialog').forEach(dialog => {
    $$('[data-close-dialog]', dialog).forEach(button => button.addEventListener('click', () => closeDialog(dialog)));
    dialog.addEventListener('click', event => {
      if (event.target === dialog) closeDialog(dialog);
    });
    dialog.addEventListener('close', () => document.body.classList.remove('dialog-open'));
  });

  // BITAC workshop explorer.
  const workshopCopy = {
    cnc: 'Exposure to high-precision CNC environments and the role of programmed machining in modern production.',
    machining: 'Connected machining fundamentals with workshop practice, equipment use, and the flow of work across production activities.',
    foundry: 'Observed foundry environments and how material transformation fits into a wider manufacturing system.',
    heat: 'Explored heat-treatment environments and how controlled thermal processes contribute to material properties and manufacturing quality.'
  };
  const workshopDetail = $('#workshopDetail');
  $$('[data-workshop]').forEach(button => button.addEventListener('click', () => {
    $$('[data-workshop]').forEach(chip => {
      const active = chip === button;
      chip.classList.toggle('active', active);
      chip.setAttribute('aria-pressed', String(active));
    });
    if (workshopDetail) {
      workshopDetail.textContent = workshopCopy[button.dataset.workshop];
      if (!reducedMotion && workshopDetail.animate) {
        workshopDetail.animate([{ opacity: .2, transform: 'translateY(5px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 250, easing: 'ease-out' });
      }
    }
  }));

  // Skill selector: each capability shows a concrete example of where it is used.
  const capabilityCopy = {
    python: {
      symbol: '⌘',
      text: 'I use Python for data processing and statistical analysis, particularly in research workflows that involve preparing data and interpreting results.',
      related: 'RELATED WORK: HEART MURMUR RESEARCH'
    },
    excel: {
      symbol: '▦',
      text: 'Advanced Excel helps me organize information, work with PivotTables, analyze datasets, and communicate patterns through charts.',
      related: 'RELATED WORK: DATA ORGANIZATION & ANALYSIS'
    },
    statistics: {
      symbol: '∑',
      text: 'Design of Experiments, ANOVA, and t-tests help me examine variables, compare alternatives, and evaluate whether observed differences are meaningful.',
      related: 'RELATED WORK: RESEARCH & MODEL EVALUATION'
    },
    deep: {
      symbol: '◌',
      text: 'My research work has introduced me to convolutional neural networks and Mel-spectrogram-based audio classification for heart murmur detection.',
      related: 'RELATED WORK: PCG CLASSIFICATION'
    },
    operations: {
      symbol: '⚙',
      text: 'My IPE foundation covers production planning, quality management, supply chain management, operations research, and process improvement.',
      related: 'RELATED WORK: AUST COURSEWORK & BITAC'
    },
    collaboration: {
      symbol: '↗',
      text: 'I have worked in a three-member research team and taken part in team-based university activities. I value clear communication, shared ownership, and learning from others.',
      related: 'RELATED WORK: TEAM RESEARCH & CAMPUS ACTIVITIES'
    }
  };
  const capabilityButtons = $$('[data-capability]');
  capabilityButtons.forEach((button, index) => button.addEventListener('click', () => {
    capabilityButtons.forEach(item => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    const content = capabilityCopy[button.dataset.capability];
    if (!content) return;
    $('#capabilityIndex').textContent = `CAPABILITY / ${String(index + 1).padStart(2, '0')}`;
    $('#capabilitySymbol').textContent = content.symbol;
    $('#capabilityText').textContent = content.text;
    $('#capabilityRelated').textContent = content.related;
    const output = $('.capability-output');
    if (!reducedMotion && output?.animate) {
      output.animate([{ opacity: .45, transform: 'translateY(5px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 260, easing: 'ease-out' });
    }
  }));

  // Project media slots show an intentional, accessible placeholder until a real image is added.
  $$('[data-media-slot] img').forEach(image => {
    const slot = image.closest('[data-media-slot]');
    const markImageReady = () => slot?.classList.add('has-image');
    image.addEventListener('load', markImageReady, { once: true });
    image.addEventListener('error', () => {
      image.removeAttribute('src');
      image.hidden = true;
      slot?.classList.remove('has-image');
    }, { once: true });
    if (image.complete && image.naturalWidth > 0) markImageReady();
  });

  // Portrait slot: remains blank until assets/profile-photo.jpg is supplied by the site owner.
  const profilePhoto = $('#profilePhoto');
  const portraitPlaceholder = $('#portraitPlaceholder');
  if (profilePhoto) {
    profilePhoto.addEventListener('load', () => {
      profilePhoto.hidden = false;
      if (portraitPlaceholder) portraitPlaceholder.hidden = true;
    }, { once: true });
    profilePhoto.addEventListener('error', () => {
      profilePhoto.hidden = true;
      if (portraitPlaceholder) portraitPlaceholder.hidden = false;
      profilePhoto.removeAttribute('src');
    }, { once: true });
    if (profilePhoto.complete && profilePhoto.naturalWidth > 0) {
      profilePhoto.hidden = false;
      if (portraitPlaceholder) portraitPlaceholder.hidden = true;
    }
  }

  // Keep the document from scrolling behind an open project dialog.
  $$('.project-dialog').forEach(dialog => {
    dialog.addEventListener('close', () => {
      if (!$('.project-dialog[open]')) document.body.classList.remove('dialog-open');
    });
  });

  // Illustrative heart-sound trace (synthetic, not patient or research data).
  const canvas = $('#pcg');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let murmur = false, paused = reducedMotion, t = 0;
    const burst = (p, at, w) => Math.exp(-(((p - at) / w) ** 2));
    function draw() {
      const w = canvas.clientWidth, h = canvas.clientHeight, d = window.devicePixelRatio || 1;
      if (canvas.width !== Math.round(w * d)) { canvas.width = w * d; canvas.height = h * d; }
      ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = '#ff8f70'; ctx.lineWidth = 1.5; ctx.beginPath();
      for (let x = 0; x <= w; x++) {
        const s = x / 260 + t, p = s % 1;
        const noise = Math.sin(s * 911) * Math.sin(s * 577);
        let y = Math.sin(s * 420) * (burst(p, .12, .035) + .65 * burst(p, .46, .028));
        if (murmur) y += noise * .45 * burst(p, .29, .09);
        ctx.lineTo(x, h / 2 - y * h * .42);
      }
      ctx.stroke();
    }
    let visible = true;
    const loop = () => { if (!paused && visible) { t += .004; draw(); } requestAnimationFrame(loop); };
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
    const pause = $('#signalPause');
    const syncPause = () => { pause.textContent = paused ? 'Play' : 'Pause'; pause.setAttribute('aria-pressed', String(paused)); };
    pause.addEventListener('click', () => { paused = !paused; syncPause(); });
    $$('[data-signal]').forEach(button => button.addEventListener('click', () => {
      murmur = button.dataset.signal === 'murmur';
      $$('[data-signal]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
      draw();
    }));
    window.addEventListener('resize', draw);
    syncPause(); draw(); loop();
  }

  // Gallery lightbox. Native <dialog> handles Escape and focus return.
  const lightbox = $('#lightbox');
  $$('.shot').forEach(shot => shot.addEventListener('click', () => {
    const source = $('img', shot), target = $('img', lightbox);
    target.src = source.src; target.alt = source.alt;
    $('p', lightbox).textContent = shot.dataset.caption;
    lightbox.showModal();
  }));
  lightbox?.addEventListener('click', e => { if (e.target === lightbox || e.target.closest('button')) lightbox.close(); });
})();
