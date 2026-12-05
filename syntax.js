'use strict';
(() => {
  const words = new Set('import cmd btn mcr menu permissions moderator administrator admin owner group member users select required optional exe ir let const set if else while limit repeat ret reject md row rows button style to order lim fmt asc desc'.split(' '));
  const types = new Set('u8 u16 u32 i1 i32 str bool flags u64 i8 i16 i64 byte string User Chat'.split(' '));
  const ops = new Set('add sub mul div rem concat len eq ne lt le gt ge udiv urem and or xor shl lshr icmp call zext trunc ult ule ugt uge'.split(' '));
  const styles = new Set(['primary', 'success', 'danger', 'default']);
  const lexer = /\/\/[^\n]*|"(?:\\[^\n]|[^"\\\n])*(?:"|(?=\n|$))|\/asl\b(?:[ \t]+schema\b)?(?:[ \t]+(?:put|list|show|del)\b)?|@[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*|%[A-Za-z_0-9]\w*|\$q\b|-?(?:0x[\da-fA-F]+|\d+)(?:ms|s|m|h)?\b|[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*|->|=>|&&|\|\||!=|<=|>=|==|\.\.|[{}()[\]:;?,<>!=&%@|+*/.-]/g;
  const hostCall = /^(?:api|rng|db|text|mod|chat|user|button|rows)\./;
  function tokens(source, language) {
    const fragment = document.createDocumentFragment();
    let end = 0;
    let prev = '';
    let beforePrev = '';
    for (const m of source.matchAll(lexer)) {
      const value = m[0];
      const gap = source.slice(end, m.index);
      if (gap) fragment.append(gap);
      if (gap.includes('\n')) {
        prev = '';
        beforePrev = '';
      }
      const after = source.slice(m.index + value.length);
      let kind;
      if (value.startsWith('//')) kind = 'comment';
      else if (value.startsWith('"')) kind = 'string';
      else if (value.startsWith('/asl')) kind = 'command';
      else if (/^(?:-?\d|true$|false$)/.test(value)) kind = 'literal';
      else if (language === 'asl' && (value === '$q' || prev === '$q')) kind = value === '$q' ? 'keyword' : 'schema';
      else if (language === 'asl' && /^(?:order|lim|fmt)$/.test(value) && /^[ \t]*\(/.test(after)) kind = 'keyword';
      else if (language === 'qsl' && prev === '&' && /^[A-Za-z_]/.test(value)) kind = 'schema';
      else if (value === 'rows' && language === 'ir' && prev === 'call') kind = 'type';
      else if (language !== 'qsl' && /^%\w/.test(value)) kind = 'register';
      else if (language !== 'qsl' && /^@\w/.test(value)) kind = 'target';
      else if (language !== 'qsl' && (prev === '->' || prev === 'mcr' || prev === 'btn'
        || ((prev === 'rows' || prev === '&') && /^[ \t]*\(/.test(after)))) kind = 'target';
      else if (language !== 'qsl' && (prev === '&' || (prev === '!' && beforePrev === '&'))
        && /^[A-Za-z_]\w*$/.test(value) && !words.has(value)) kind = 'alias';
      else if (value === 'str' && language === 'asl' && ![':', 'to'].includes(prev)
        && /^[ \t]+(?:[A-Za-z_]|\d)/.test(after)) kind = 'op';
      else if (types.has(value)) kind = 'type';
      else if (language !== 'qsl' && (words.has(value) || (prev === 'style' && styles.has(value)))) kind = 'keyword';
      else if (language !== 'qsl' && (hostCall.test(value) || ops.has(value))) kind = 'op';
      else if (/^[{}()[\]:;?,<>!=&%@|.+*/-]/.test(value)) kind = 'mark';
      if (kind) {
        const span = document.createElement('span');
        span.className = 'sx-' + kind;
        span.textContent = value;
        fragment.append(span);
      } else fragment.append(value);
      beforePrev = prev;
      prev = value;
      end = m.index + value.length;
    }
    fragment.append(source.slice(end));
    return fragment;
  }

  function detect(source, declared) {
    if (declared) return declared;
    const start = source.replace(/^(?:\s|\/\/[^\n]*(?:\n|$))*/, '');
    if (/^(?:\/asl\s+schema\s+put\s+)?&[A-Za-z_]/.test(start)) return 'qsl';
    if (/\bexe[ \t]+ir\b/.test(start) || /^(?:%\w|call\s+(?:i32|i1|str|rows)\s+@)/.test(start)) return 'ir';
    if (/^(?:\/asl\s+put\b|(?:cmd|import|btn|mcr|menu|ret|row|button)\s)/.test(start)) return 'asl';
    return '';
  }
  for (const code of document.querySelectorAll('.guide-reading pre code, .guide-reading code[data-syntax], .guide-reading :is(.asl-signatures,.instruction-forms,.instruction-evaluation) code')) {
    const source = code.textContent;
    const declared = code.dataset.syntax || (code.closest('.instruction-forms')?.closest('.instruction-ir') ? 'ir'
      : code.closest('.asl-signatures, .instruction-forms, .instruction-evaluation') ? 'asl' : '');
    const kind = detect(source, declared);
    if (kind) {
      code.replaceChildren(tokens(source, kind));
      code.dataset.highlighted = kind;
    } else if (/^\s*\/\S/.test(source)) code.classList.add('telegram-command');
  }
  for (const code of document.querySelectorAll('.guide-reading code:not(pre code)')) {
    if (/^\s*\/\S/.test(code.textContent)) code.classList.add('telegram-command');
  }

  const pairs = new Map();
  for (const editor of document.querySelectorAll('.syntax-editor textarea[data-syntax]')) {
    const mirror = editor.parentElement.querySelector('pre');
    if (!mirror) continue;
    const syncScroll = () => {
      mirror.scrollTop = editor.scrollTop;
      mirror.scrollLeft = editor.scrollLeft;
    };
    function paint() {
      const code = editor.value;
      mirror.replaceChildren(tokens(code, editor.dataset.syntax === 'asl' ? detect(code) || 'asl' : editor.dataset.syntax));
      if (code.endsWith('\n') || !code) mirror.append('\u200b');
      syncScroll();
    }
    editor.addEventListener('input', paint);
    editor.addEventListener('scroll', syncScroll, {passive:true});
    editor.addEventListener('compositionstart', () => editor.parentElement.classList.add('composing'));
    editor.addEventListener('compositionend', () => {
      paint();
      editor.parentElement.classList.remove('composing');
    });
    editor.parentElement.classList.add('syntax-ready');
    pairs.set(editor, paint);
    paint();
  }

  document.addEventListener('arsa:refresh-syntax', () => {
    for (const paint of pairs.values()) paint();
  });
})();
