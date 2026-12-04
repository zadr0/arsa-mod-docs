'use strict';
const studio = document.querySelector('.studio');
if (studio) {
  const tabs = [...studio.querySelectorAll('[role="tab"]')];
  const panels = tabs.map(b => document.getElementById(b.getAttribute('aria-controls')));
  function select(index, focus = false) {
    for (const [i, tab] of tabs.entries()) {
      const active = i === index;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[i].hidden = !active;
    }
    if (focus) tabs[index].focus();
  }
  for (const [index, tab] of tabs.entries()) {
    tab.addEventListener('click', () => select(index));
    tab.addEventListener('keydown', e => {
      const max = tabs.length;
      const next = { ArrowLeft:(index+max-1)%max, ArrowRight:(index+1)%max, Home:0, End:max-1 }[e.key];
      if (next !== undefined) { e.preventDefault(); select(next, true); }
    });
  }
}
const rail = document.querySelector('.chapter-rail');
if (rail) {
  const anchors = Array.from(rail.querySelectorAll('a'));
  const targets = anchors.map(link => document.getElementById(link.hash.slice(1))).filter(Boolean);
  let scheduled = false;
  const readPosition = () => {
    const marker = Math.min(innerHeight * .3, 220);
    let active = targets[0];
    for (const target of targets) {
      if (target.getBoundingClientRect().top <= marker) active = target;
    }
    for (const link of anchors) {
      if (link.hash === '#' + active?.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
    scheduled = false;
  };
  const onScroll = () => {
    if (!scheduled) { scheduled = true; requestAnimationFrame(readPosition); }
  };
  addEventListener('scroll', onScroll, {passive:true});
  addEventListener('resize', onScroll);
  addEventListener('hashchange', onScroll);
  readPosition();
}
