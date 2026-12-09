'use strict';
const pageFlow = JSON.parse(document.body.dataset.flow);
const chapters = [...document.querySelectorAll('.guide-reading section[id]')];
const paginator = document.querySelector('.guide-pagination');
const docIds = new Map(chapters.map((section,index) => [section.id,index]));
function pager(section,label,side) {
  const a = document.createElement('a');
  const text = document.createElement('span');
  const kicker = document.createElement('span');
  const name = document.createElement('strong');
  const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const arrow = document.createElementNS(icon.namespaceURI, 'path');
  icon.setAttribute('viewBox','0 0 24 24');
  icon.setAttribute('aria-hidden','true');
  icon.classList.add('chapter-arrow');
  arrow.setAttribute('d',side === 'prev' ? 'M19 12H5m6-6-6 6 6 6' : 'M5 12h14m-6-6 6 6-6 6');
  icon.append(arrow);
  a.href = '#' + section.id;
  a.classList.add('chapter-link','chapter-'+side);
  if (side === 'next') a.rel = 'next';
  else a.rel = 'prev';
  text.classList.add('chapter-text');
  kicker.classList.add('chapter-label');
  kicker.textContent = label;
  name.textContent = section.querySelector('h2').textContent;
  text.append(kicker,name);
  a.append(icon,text);
  return a;
}
const reading = document.querySelector('.guide-reading');
const pageIndex = reading.querySelector('.on-page-index');
const inlineIndex = document.createElement('details');
inlineIndex.className = 'on-page-mobile';
const indexLabel = document.createElement('summary');
indexLabel.textContent = pageFlow.toc;
const inlineList = document.createElement('ul');
inlineIndex.append(indexLabel,inlineList);
inlineList.addEventListener('click', event => {
  if (event.target.closest('a')) inlineIndex.open = false;
});
document.addEventListener('click', event => {
  if (inlineIndex.open && !inlineIndex.contains(event.target)) inlineIndex.open = false;
});
inlineIndex.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || !inlineIndex.open) return;
  event.preventDefault();
  inlineIndex.open = false;
  indexLabel.focus();
});

function showIndex(chapter,active) {
  const entries = [...chapter.querySelectorAll('[data-toc][id]')];
  reading.classList.toggle('has-page-index',entries.length>1);
  pageIndex.hidden = entries.length <= 1;
  pageIndex.replaceChildren();
  inlineIndex.remove();
  if (entries.length <= 1) return;
  const title = document.createElement('strong');
  title.textContent = pageFlow.toc;
  const list = document.createElement('ul');
  for (const entry of entries) {
    const link = document.createElement('a');
    link.href = '#' + entry.id;
    link.textContent = entry.dataset.toc || entry.textContent;
    if (entry === active) link.setAttribute('aria-current','location');
    const item = document.createElement('li');
    item.append(link);
    list.append(item);
  }
  pageIndex.append(title,list);
  inlineIndex.open = false;
  inlineList.replaceChildren(...Array.from(list.children,child=>child.cloneNode(true)));
  chapter.querySelector('h2').after(inlineIndex);
}
function showGuide(go) {
  if (location.hash === '#forge') history.replaceState(null, '', '#asl');
  const anchor = location.hash.slice(1);
  const target = document.getElementById(anchor);
  const owner = target?.closest('section[data-search]');
  const index = docIds.get(owner?.id || anchor) ?? 0;
  const subtopic = owner === chapters[index] && target !== owner ? target : null;
  for (const [i,section] of chapters.entries()) section.hidden = index !== i;
  if (subtopic?.matches('details')) subtopic.open = true;
  showIndex(chapters[index],subtopic);
  document.documentElement.removeAttribute('data-chapter-boot');
  for (const link of document.querySelectorAll('#side nav a')) {
    if (link.hash === '#' + chapters[index].id) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
  for (const link of document.querySelectorAll('.language-switch a[data-language]')) {
    const url=link.getAttribute('href').split('#',1)[0];
    link.href = url + '#' + (subtopic?.id || chapters[index].id);
  }
  paginator.replaceChildren();
  if (index>0) paginator.append(pager(chapters[index-1],pageFlow.previous,"prev"));
  if (index+1<chapters.length) paginator.append(pager(chapters[index+1],pageFlow.next,"next"));
  if (go) requestAnimationFrame(() => {
    const heading=subtopic?.matches('details') ? subtopic.querySelector('summary')
      : subtopic?.matches('.jpeg-lab') ? subtopic.querySelector('h3')
      : subtopic || chapters[index].querySelector('h2');
    heading.tabIndex=-1;
    heading.focus({preventScroll:true});
    (subtopic || chapters[index]).scrollIntoView({block:'start',behavior:'instant'});
  });
}
addEventListener('hashchange', () => showGuide(true));
showGuide(docIds.has(location.hash.slice(1)) || ['#forge','#examples','#jpeg-lab','#engine-simulations'].includes(location.hash) || /^#(?:auto|ref|topic)-/.test(location.hash));
const request = new URL(location.href);
if (request.searchParams.get('search')==='1') {
  request.searchParams.delete('search');
  history.replaceState(null,'',request);
  document.getElementById('search-open')?.click();
}
