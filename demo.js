'use strict';
(() => {
  const region = document.querySelector('.automod-cases');
  if (!region) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const scenes = new Map();
  const motionTime = 2400;
  const resultTime = 3400;

  function canLoop(item) {
    return !reduced.matches && !document.hidden && item.disclosure.open && item.visible && !item.paused;
  }

  function stop(item) {
    clearTimeout(item.timer);
    item.timer = 0;
    item.scene.classList.remove('demo-playing');
  }

  function play(item) {
    stop(item);
    if (reduced.matches || document.hidden || !item.disclosure.open) return;
    void item.scene.offsetWidth;
    item.scene.classList.add('demo-playing');
    item.timer = setTimeout(() => {
      item.timer = 0;
      item.scene.classList.remove('demo-playing');
      if (!canLoop(item)) return;
      item.timer = setTimeout(() => { if (canLoop(item)) play(item); else stop(item); },resultTime);
    },motionTime);
  }

  function sync(item) {
    if (canLoop(item)) {
      if (!item.timer) play(item);
    } else stop(item);
  }

  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const {target,intersectionRatio} of entries) {
      const item = scenes.get(target);
      item.visible = intersectionRatio >= .38;
      sync(item);
    }
  }, {threshold: .38}) : null;

  for (const scene of region.querySelectorAll('.demo-scene')) {
    const disclosure = scene.closest('details');
    const controls = scene.querySelector('.demo-controls');
    const replay = scene.querySelector('.demo-replay');
    const pause = scene.querySelector('.demo-pause');
    const item = {scene,disclosure,visible:false,paused:false,timer:0};
    scenes.set(scene,item);
    controls.hidden = reduced.matches;
    pause.hidden = !observer;
    replay.addEventListener('click', () => play(item));
    pause.addEventListener('click', () => {
      item.paused = !item.paused;
      const label = item.paused ? pause.dataset.resume : pause.dataset.pause;
      pause.setAttribute('aria-label',label);
      pause.title = label;
      pause.toggleAttribute('data-paused',item.paused);
      sync(item);
    });
    disclosure.addEventListener('toggle', () => sync(item));
    reduced.addEventListener('change', () => {
      controls.hidden = reduced.matches;
      sync(item);
    });
    observer?.observe(scene);
  }
  document.addEventListener('visibilitychange', () => scenes.forEach(sync));
  function showTarget() {
    const item = document.getElementById(location.hash.slice(1));
    if (item?.matches('.demo-case')) item.open = true;
  }
  addEventListener('hashchange',showTarget);
  showTarget();
})();
