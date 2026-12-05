(() => {
  'use strict';
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  for (const lab of document.querySelectorAll('.ef-lab')) {
    const idle = lab.dataset.efWaiting;
    for (const flow of lab.querySelectorAll('[data-ef-flow]')) {
      const tabs = [...flow.querySelectorAll('[data-ef-case]')];
      const routes = [...flow.querySelectorAll('[data-case]')];
      const play = flow.querySelector('[data-ef-play]');
      const step = flow.querySelector('[data-ef-step]');
      const reset = flow.querySelector('[data-ef-reset]');
      const status = flow.querySelector('[data-ef-status]');
      let which = 0;
      let active = -1;
      let id = null;
      let running = false;
      const stations = () => [...routes[which].children];
      function draw() {
        const points = stations();
        for (const [n, el] of points.entries()) {
          el.dataset.state = n < active ? 'done' : n === active ? 'active' : 'untouched';
          if (n === active) el.setAttribute('aria-current', 'step');
          else el.removeAttribute('aria-current');
        }
        play.setAttribute('aria-pressed', String(running));
        play.textContent = running ? lab.dataset.efPause : lab.dataset.efPlay;
        const prefix = active === points.length - 1 ? lab.dataset.efDone : running ? lab.dataset.efRunning : idle;
        const label = points[active]?.querySelector('h5')?.textContent;
        status.textContent = label ? `${prefix} · ${lab.dataset.efStage} ${active + 1}/${points.length}: ${label}` : prefix;
      }
      function stop() {
        if (id !== null) clearTimeout(id);
        id = null;
        running = false;
      }
      function advance() {
        if (active < stations().length - 1) active++;
        if (active === stations().length - 1) stop();
        draw();
        if (running) id = setTimeout(advance, 1180);
      }
      function select(n) {
        stop();
        which = n;
        active = -1;
        tabs.forEach((tab, m) => tab.setAttribute('aria-pressed', String(n === m)));
        routes.forEach((route, m) => { route.hidden = n !== m; });
        draw();
      }
      tabs.forEach((tab, n) => tab.addEventListener('click', () => select(n)));
      play.addEventListener('click', () => {
        if (running) { stop(); draw(); return; }
        if (active >= stations().length - 1) active = -1;
        running = !motion.matches;
        advance();
      });
      step.addEventListener('click', () => {
        stop();
        if (active >= stations().length - 1) active = -1;
        advance();
      });
      reset.addEventListener('click', () => { stop(); active = -1; draw(); });
      document.addEventListener('visibilitychange', () => {
        if (running && document.hidden) { stop(); draw(); }
      });
      motion.addEventListener?.('change', () => {
        if (running && motion.matches) { stop(); draw(); }
      });
      draw();
    }
  }
})();
