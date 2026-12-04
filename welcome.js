'use strict';
const guide = document.body.dataset.guide;
const legacy = new Set(['start','settings','examples','commands','filters','plans','asl','imports','instructions','permissions','storage','forge','faq']);
function followOldBookmark() {
  const anchor = location.hash.slice(1);
  if (legacy.has(anchor)) location.replace(guide + (anchor === 'forge' ? '#asl' : location.hash));
}
followOldBookmark();
addEventListener('hashchange',followOldBookmark);
const lang = document.querySelector('.language-switch');
document.addEventListener('click',e => { if (lang?.open && !lang.contains(e.target)) lang.open = false; });
document.addEventListener('keydown',e => {
  if (e.key === 'Escape' && lang?.open) { lang.open = false; lang.querySelector('summary').focus(); }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); location.href=guide+'?search=1'; }
});
