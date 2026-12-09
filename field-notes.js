/* Visibility and a user-controlled loop, not an animation of benchmark timing. */
(() => {
  'use strict';
  const figure = document.querySelector('.lab-figure');
  const button = figure?.querySelector('[data-lab-toggle]');
  const source = document.querySelector('[data-circuit-data]');
  if (!figure || !button || !source || !('IntersectionObserver' in window)) return;
  const { text } = JSON.parse(source.textContent);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  let enabled = true;
  const draw = () => {
    button.hidden = motion.matches;
    button.setAttribute('aria-pressed', String(enabled));
    button.querySelector('span').textContent = enabled ? text.pause : text.resume;
    figure.toggleAttribute('data-running', visible && enabled && !motion.matches && !document.hidden);
  };
  button.addEventListener('click', () => { enabled = !enabled; draw(); });
  motion.addEventListener?.('change', draw);
  document.addEventListener('visibilitychange', draw);
  const observer = new IntersectionObserver(entries => {
    visible = entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= .3);
    draw();
  }, { threshold: [0, .3] });
  observer.observe(figure);
  draw();
})();
