'use strict';
(() => {
  const words = new Set('import cmd permissions moderator administrator owner member users select required optional exe ir let const set if else while limit repeat ret to'.split(' '));
  const types = new Set('u8 u16 u32 i1 i32 str bool flags u64 i8 i16 i64 byte string'.split(' '));
  const ops = new Set('add sub mul div rem concat len eq ne lt le gt ge udiv urem and or xor shl lshr icmp call zext trunc ult ule ugt uge str'.split(' '));
  const lexer = /\/\/[^\n]*|"(?:\\[\s\S]|[^"\\\n])*(?:"|(?=\n|$))|\/asl\b(?:[ \t]+schema\b)?(?:[ \t]+(?:put|list|show|del)\b)?|&[A-Za-z_]\w*|[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*|\b(?:0x[\da-f]+|\d+)\b|!=|<=|>=|==|\.\.|[{}()[\]:;?,<>!=&%@|]/gi;
  function tokens(source, language) {
    const fragment = document.createDocumentFragment();
    let end = 0;
    for (const m of source.matchAll(lexer)) {
      const value = m[0];
      if (m.index > end) fragment.append(source.slice(end, m.index));
      let kind;
      if (value.startsWith('//')) kind = 'comment';
      else if (value.startsWith('"')) kind = 'string';
      else if (value.startsWith('/asl')) kind = 'command';
      else if (value.startsWith('&') && value.length > 1) kind = 'schema';
      else if (/^(?:\d|true$|false$)/.test(value)) kind = 'literal';
      else if (types.has(value)) kind = 'type';
      else if (language === 'asl' && words.has(value)) kind = 'keyword';
      else if (language === 'asl' && (/^(?:api|rng|db)\./.test(value) || ops.has(value))) kind = 'op';
      else if (/^[{}()[\]:;?,<>!=&%@|.]/.test(value)) kind = 'mark';
      if (kind) {
        const span = document.createElement('span');
        span.className = 'sx-' + kind; span.textContent = value;
        fragment.append(span);
      } else fragment.append(value);
      end = m.index + value.length;
    }
    fragment.append(source.slice(end));
    return fragment;
  }
  for (const code of document.querySelectorAll('.guide-reading pre code')) {
    const source = code.textContent;
    const kind = /^\s*(?:\/asl\s+schema\s+put\s+)?&[A-Za-z_]/.test(source) ? 'qsl'
      : /^\s*(?:\/asl\s+put\b|(?:cmd|import)\s)/.test(source) ? 'asl' : '';
    if (kind) code.replaceChildren(tokens(source,kind));
    else if (/^\s*\/\S/.test(source)) code.classList.add('telegram-command');
  }
  for (const code of document.querySelectorAll('.guide-reading code:not(pre code)')) {
    if (/^\s*\/\S/.test(code.textContent)) code.classList.add('telegram-command');
  }
  const pairs = new Map();
  for (const editor of document.querySelectorAll('.syntax-editor textarea[data-syntax]')) {
    const mirror = editor.parentElement.querySelector('pre');
    if (!mirror) continue;
    function syncScroll() { mirror.scrollTop = editor.scrollTop; mirror.scrollLeft = editor.scrollLeft; }
    function paint() {
      mirror.replaceChildren(tokens(editor.value, editor.dataset.syntax));
      if (editor.value.endsWith('\n') || !editor.value) mirror.append('\u200b');
      syncScroll();
    }
    editor.addEventListener('input', paint);
    editor.addEventListener('scroll', syncScroll, {passive:true});
    editor.addEventListener('compositionstart', () => editor.parentElement.classList.add('composing'));
    editor.addEventListener('compositionend', () => { paint(); editor.parentElement.classList.remove('composing'); });
    editor.parentElement.classList.add('syntax-ready');
    pairs.set(editor, paint);
    paint();
  }
  document.addEventListener('arsa:refresh-syntax', () => {
    for (const paint of pairs.values()) paint();
  });
})();
