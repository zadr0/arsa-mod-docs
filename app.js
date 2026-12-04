'use strict';
const qs = (selector, root = document) => root.querySelector(selector);
const qsa = (selector, root = document) => [...root.querySelectorAll(selector)];
const dialog = qs('#search-dialog'), query = qs('#query'), results = qs('#results');
const side = qs('#side'), toggle = qs('#nav-toggle'), searchButton = qs('#search-open');
const tr = JSON.parse(document.body.dataset.local);
const localeMenu = qs('.language-switch');
const toast = qs('#toast');
let toastTimer;
const sections = qsa('main section[id][data-search]').map((section) => ({
  id: section.id,
  title: qs('h2', section).textContent,
  description: qs('p', section)?.textContent || '',
  key: section.dataset.search + ' ' + section.textContent,
}));
const normalize = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ß','ss').trim();
function menu(open) {
  side.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? tr.closeMenu : tr.openMenu);
}
toggle.addEventListener('click', () => menu(!side.classList.contains('open')));
function markActive() {
  qsa('[data-language]').forEach(link => {
    const target = link.getAttribute('href').split('#',1)[0];
    link.setAttribute('href', target + location.hash);
  });
  const hash = location.hash.slice(1);
  qsa('#side nav a, .chapter-rail a').forEach(a => {
    if (a.getAttribute('href') === '#' + hash) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  });
}
window.addEventListener('hashchange', () => { markActive(); menu(false); });
markActive();
qsa('#side a').forEach(a => a.addEventListener('click', () => menu(false)));
document.addEventListener('click', e => {
  if (side.classList.contains('open') && !side.contains(e.target) && !toggle.contains(e.target)) menu(false);
});
function renderSearch() {
  const words = normalize(query.value).split(/\s+/).filter(Boolean);
  const matches = sections.map(item => {
    const name = normalize(item.title), haystack = normalize(item.key);
    const found = words.every(word => haystack.includes(word));
    return {item, score: found ? words.reduce((score, word) => score + (name.includes(word) ? 4 : 1), 0) : -1};
  }).filter(x => x.score >= 0).sort((a,b) => b.score - a.score);
  results.replaceChildren();
  if (!matches.length) {
    const p = document.createElement('p');
    p.textContent = tr.noResults;
    results.append(p);
  }
  for (const {item} of matches) {
    const a = document.createElement('a'), title = document.createElement('strong'), description = document.createElement('small');
    a.href = '#' + item.id;
    title.textContent = item.title;
    description.textContent = item.description;
    a.append(title, description);
    a.addEventListener('click', () => dialog.close());
    results.append(a);
  }
}
function openSearch() {
  if (dialog.open) return;
  menu(false);
  if (localeMenu) localeMenu.open = false;
  dialog.showModal();
  query.value = '';
  renderSearch();
  query.focus();
}
searchButton.addEventListener('click', openSearch);
query.addEventListener('input', renderSearch);
query.addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === 'ArrowDown') {
    const first = qs('a', results);
    if (first) {
      e.preventDefault();
      if (e.key === 'Enter') first.click();
      else first.focus();
    }
  }
});
dialog.addEventListener('click', e => {
  if (e.target !== dialog) return;
  const r = dialog.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && dialog.open) { e.preventDefault(); dialog.close(); return; }
  if (e.key === 'Escape' && localeMenu?.open) { localeMenu.open = false; qs('summary',localeMenu).focus(); }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); }
  if (e.key === 'Escape' && !dialog.open && side.classList.contains('open')) { menu(false); toggle.focus(); }
});
function announce(text) {
  toast.hidden = false;
  toast.textContent = text;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 2100);
}
function wireCopy(button) {
  if (!button.querySelector('svg')) {
    const label = button.textContent.trim();
    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const back = document.createElementNS(icon.namespaceURI, 'path');
    const front = document.createElementNS(icon.namespaceURI, 'rect');
    icon.setAttribute('viewBox', '0 0 24 24');
    icon.setAttribute('aria-hidden', 'true');
    back.setAttribute('d', 'M15 5H7a2 2 0 0 0-2 2v8');
    for (const [key,value] of Object.entries({x:8,y:8,width:11,height:11,rx:2})) front.setAttribute(key,value);
    icon.append(front,back);
    button.setAttribute('aria-label',label);
    button.title = label;
    button.classList.add('copy-icon');
    button.replaceChildren(icon);
  }
  button.hidden = false;
  button.addEventListener('click', async () => {
    const code = qs('code', button.closest('.code-box, .studio-pane, .command-sample'));
    try {
      await navigator.clipboard.writeText(code.textContent);
      announce(tr.copied);
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      announce(tr.select);
    }
  });
}
qsa('.copy').forEach(wireCopy);
document.addEventListener('click', e => {
  if (localeMenu?.open && !localeMenu.contains(e.target)) localeMenu.open = false;
});
