(() => {
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  // Scroll progress and subtle pointer spotlight.
  const progress = $('#scrollProgress');
  const cursorGlow = $('.cursor-glow');
  let scrollTick = false;
  const updateScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
    scrollTick = false;
  };
  window.addEventListener('scroll', () => {
    if (!scrollTick) { window.requestAnimationFrame(updateScroll); scrollTick = true; }
  }, { passive: true });
  updateScroll();

  if (window.matchMedia('(pointer:fine)').matches && cursorGlow) {
    window.addEventListener('pointermove', (event) => {
      cursorGlow.style.left = `${event.clientX}px`;
      cursorGlow.style.top = `${event.clientY}px`;
      document.body.classList.add('pointer-ready');
    }, { passive: true });
    window.addEventListener('pointerleave', () => document.body.classList.remove('pointer-ready'));
  }

  // Reveal elements as they enter view.
  const revealItems = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach(item => revealObserver.observe(item));
  } else revealItems.forEach(item => item.classList.add('in-view'));

  // Mobile navigation.
  const menuToggle = $('#menuToggle');
  const nav = $('.main-nav');
  menuToggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  $$('.nav-link').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }));

  // Highlight the navigation item matching the section in view.
  const sections = ['home', 'work', 'about', 'contact'].map(id => document.getElementById(id));
  if ('IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          $$('.nav-link').forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
        }
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    sections.forEach(section => section && navObserver.observe(section));
  }

  // Theme switch: remembers the visitor's choice for this browser session.
  const themeToggle = $('#themeToggle');
  themeToggle.addEventListener('click', () => {
    const next = document.body.dataset.theme === 'light' ? 'dark' : 'light';
    document.body.dataset.theme = next;
    themeToggle.setAttribute('aria-label', next === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
    const metaTheme = $('meta[name="theme-color"]');
    if (metaTheme) metaTheme.content = next === 'light' ? '#f3f0e8' : '#15231d';
  });

  // Projects: clicking the left-side selector swaps the full case study.
  const projectTabs = $$('[data-project-tab]');
  const projectPanels = $$('[data-project-panel]');
  function openProject(name, shouldScroll = false) {
    const tab = $(`[data-project-tab="${name}"]`);
    const panel = $(`[data-project-panel="${name}"]`);
    if (!tab || !panel) return;
    projectTabs.forEach(item => {
      const active = item === tab;
      item.classList.toggle('active', active);
      item.setAttribute('aria-selected', String(active));
      item.tabIndex = active ? 0 : -1;
    });
    projectPanels.forEach(item => {
      const active = item === panel;
      item.classList.toggle('active', active);
      item.hidden = !active;
    });
    if (shouldScroll && window.innerWidth < 700) {
      $('#workbench').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
  projectTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => openProject(tab.dataset.projectTab));
    tab.addEventListener('keydown', event => {
      if (!['ArrowRight', 'ArrowLeft'].includes(event.key)) return;
      event.preventDefault();
      const next = (index + (event.key === 'ArrowRight' ? 1 : -1) + projectTabs.length) % projectTabs.length;
      projectTabs[next].focus();
      openProject(projectTabs[next].dataset.projectTab);
    });
  });
  $$('[data-open-project]').forEach(button => button.addEventListener('click', () => {
    openProject(button.dataset.openProject, true);
    $('#work').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));

  // BITAC workshop explorer: the detail changes on each click.
  const workshopCopy = {
    cnc: 'Exposure to high-precision CNC environments and the role of programmed machining in modern production.',
    machining: 'An opportunity to connect machining fundamentals with workshop practice, equipment, and production workflow.',
    foundry: 'A closer look at foundry operations and how material transformation fits into a wider manufacturing system.',
    heat: 'Explored heat-treatment environments and how controlled thermal processes contribute to material properties.'
  };
  const workshopDetail = $('#workshopDetail');
  $$('[data-workshop]').forEach(button => button.addEventListener('click', () => {
    $$('[data-workshop]').forEach(chip => chip.classList.toggle('active', chip === button));
    workshopDetail.textContent = workshopCopy[button.dataset.workshop];
    workshopDetail.animate([{ opacity: .25, transform: 'translateY(5px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 260, easing: 'ease-out' });
  }));

  // Interactive approach steps.
  const approachCopy = {
    observe: { icon: '◎', text: 'Start with the real situation. Ask questions, listen to people involved, and understand the process before jumping to a solution.' },
    analyze: { icon: '⌁', text: 'Break the problem into parts. Look for patterns, check assumptions, and use data or evidence to understand what is really happening.' },
    build: { icon: '↗', text: 'Turn the strongest insight into something practical: a model, a process change, a prototype, or a clear recommendation.' },
    improve: { icon: '✳', text: 'Review what happened, learn from the result, and refine the work. A useful solution should keep getting better.' }
  };
  $$('[data-step]').forEach(button => button.addEventListener('click', () => {
    $$('[data-step]').forEach(item => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-selected', String(active));
    });
    const selected = approachCopy[button.dataset.step];
    $('#approachIcon').textContent = selected.icon;
    const text = $('#approachText');
    text.textContent = selected.text;
    text.animate([{ opacity: .15, transform: 'translateY(7px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 280, easing: 'ease-out' });
  }));

  // Clickable toolkit chips reveal a short, specific explanation.
  const toolCopy = {
    python: 'I use Python for data processing and statistical analysis in research work.',
    excel: 'Advanced Excel helps me organize information, work with PivotTables, analyze data, and communicate patterns through charts.',
    statistics: 'Design of Experiments, ANOVA, and t-tests help me think systematically about variables, comparisons, and evidence.',
    deep: 'My research work has introduced me to convolutional neural networks and Mel-spectrogram-based audio classification.',
    operations: 'My IPE foundation includes production planning, quality management, supply chain management, and operations research.',
    collaboration: 'I have worked in a three-member research team and value clear communication, shared ownership, and learning from others.'
  };
  const toolOrder = ['python', 'excel', 'statistics', 'deep', 'operations', 'collaboration'];
  $$('[data-tool]').forEach(button => button.addEventListener('click', () => {
    $$('[data-tool]').forEach(item => item.classList.toggle('active', item === button));
    const index = toolOrder.indexOf(button.dataset.tool);
    $('#toolIndex').textContent = `${String(index + 1).padStart(2, '0')} / 06`;
    const toolText = $('#toolText');
    toolText.textContent = toolCopy[button.dataset.tool];
    toolText.animate([{ opacity: .15, transform: 'translateY(6px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 260, easing: 'ease-out' });
  }));

  // Gentle portrait parallax and magnetic CTA movement on fine pointers.
  const heroArt = $('#heroArt');
  const portraitFrame = $('#portraitFrame');
  if (window.matchMedia('(pointer:fine)').matches && heroArt && portraitFrame) {
    heroArt.addEventListener('pointermove', event => {
      const rect = heroArt.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      portraitFrame.style.transform = `rotate(${2 + x * 3}deg) translate(${x * 8}px, ${y * 8}px)`;
      heroArt.style.setProperty('--mouse-x', `${(x + .5) * 100}%`);
      heroArt.style.setProperty('--mouse-y', `${(y + .5) * 100}%`);
    });
    heroArt.addEventListener('pointerleave', () => { portraitFrame.style.transform = 'rotate(2deg)'; });
    $$('.magnetic').forEach(button => {
      button.addEventListener('pointermove', event => {
        const rect = button.getBoundingClientRect();
        const dx = (event.clientX - rect.left - rect.width / 2) * .09;
        const dy = (event.clientY - rect.top - rect.height / 2) * .12;
        button.style.transform = `translate(${dx}px, ${dy}px)`;
      });
      button.addEventListener('pointerleave', () => { button.style.transform = ''; });
    });
  }

  // Small haptic-like confirmation when a user jumps from the hero to work.
  const toast = $('#toast');
  let toastTimer;
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('show'), 1800);
  }
  $$('[data-open-project]').forEach(button => button.addEventListener('click', () => {
    showToast(`${button.dataset.openProject.toUpperCase()} PROJECT SELECTED`);
  }));
})();
