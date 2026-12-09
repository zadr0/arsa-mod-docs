'use strict';
(() => {
  const chapter = location.hash === '#forge' ? 'asl' : (location.hash === '#examples' || /^#auto-(rate|repeat|link|phrase|explicit|scam)$/.test(location.hash)) ? 'filters' : /^(#jpeg-lab|#engine-simulations)$/.test(location.hash) ? 'engine' : location.hash.slice(1);
  const ref = location.hash.startsWith('#ref-') ? location.hash.slice(5) : '';
  const instructionRefs = new Set(['constant','new-value','change-value','when','return','repeat','while','arithmetic','join-text','text-length','number-text']);
  const topic = /^#topic-([a-z]+)-/.exec(location.hash)?.[1];
  const names = ['start','settings','commands','filters','plans','asl','imports','instructions','permissions','storage','engine','faq'];
  document.documentElement.setAttribute('data-chapter-boot', ref ? (instructionRefs.has(ref) ? 'instructions' : 'imports') : names.includes(topic) ? topic : names.includes(chapter) ? chapter : 'start');
})();
