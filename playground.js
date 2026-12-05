'use strict';

const keys = 'skip back loading ready failed intro examples command args attach schema schemaHint run validate reset output empty field type range required locate limits idle ok invalid preferRequired preferOptional codeError schemaError runtimeError engineError resetDone choice multiply condition wallet profile schemaWallet schemaProfile'.split(' ');
const locale = {
 ru:[
  'Перейти к редактору','К документации','Загрузка','Готов','Недоступен','Проверяй команды ASL и схемы QSL до установки в бота. Код выполняется в браузере, без отправки в Telegram.','Примеры','Код команды','Аргументы вызова','Подключить схему из вкладки QSL','Код схемы','Проверка использует ограничения схем ASL. Эту схему можно подключить на вкладке ASL.','Запустить','Проверить схему','Сбросить данные','Результат','Запусти пример или напиши свой код.','Поле','Тип','Диапазон','Присутствие','Показать в редакторе','Контекст чата тестовый, данные живут только в этой вкладке. Права Telegram здесь не проверяются.','Ожидание','Готово','Ошибка','Обязательное','Необязательное','Ошибка ASL','Ошибка схемы','Ошибка выполнения','Не удалось запустить WebAssembly. Перезагрузи страницу или открой её в браузере с поддержкой WebAssembly.','Тестовые данные удалены.','Выбрать пример','Умножение','Условие','Кошелёк QSL','Запись в QSL','Кошелёк','Профиль'
 ],
 en:[
  'Skip to the editor','Back to docs','Loading','Ready','Unavailable','Test ASL commands and QSL schemas before installing them in the bot. Code runs in your browser, without contacting Telegram.','Examples','Command source','Invocation arguments','Attach the schema from the QSL tab','Schema source','Validation applies the ASL schema limits. You can attach this schema in the ASL tab.','Run','Validate schema','Reset data','Output','Run an example or write your own code.','Field','Type','Range','Presence','Show in editor','The chat is simulated and data stays in this tab. Telegram permissions are not checked. Engine diagnostics may appear in Russian.','Idle','Success','Error','Required','Optional','ASL error','Schema error','Runtime error','WebAssembly failed to start. Reload the page or open it in a browser that supports WebAssembly.','Test data cleared.','Choose an example','Multiply','Conditional','QSL wallet','Write to QSL','Wallet','Profile'
 ],
 es:[
  'Ir al editor','Volver a la documentación','Cargando','Listo','No disponible','Prueba comandos ASL y esquemas QSL antes de instalarlos en el bot. El código se ejecuta en el navegador sin contactar con Telegram.','Ejemplos','Código del comando','Argumentos de la llamada','Adjuntar el esquema de la pestaña QSL','Código del esquema','La validación aplica los límites de esquemas de ASL. Puedes adjuntar el esquema en la pestaña ASL.','Ejecutar','Validar esquema','Borrar datos','Resultado','Ejecuta un ejemplo o escribe tu propio código.','Campo','Tipo','Rango','Presencia','Mostrar en el editor','El chat es simulado y los datos quedan en esta pestaña. No se comprueban permisos de Telegram. El diagnóstico del motor puede aparecer en ruso.','En espera','Correcto','Error','Obligatorio','Opcional','Error de ASL','Error de esquema','Error de ejecución','No se pudo iniciar WebAssembly. Recarga la página o ábrela en un navegador compatible.','Datos de prueba eliminados.','Elegir un ejemplo','Multiplicación','Condición','Cartera QSL','Escribir en QSL','Cartera','Perfil'
 ],
 de:[
  'Zum Editor','Zur Dokumentation','Wird geladen','Bereit','Nicht verfügbar','Teste ASL-Befehle und QSL-Schemata, bevor du sie im Bot installierst. Der Code läuft im Browser und kontaktiert Telegram nicht.','Beispiele','Befehlsquelltext','Aufrufargumente','Schema aus dem QSL-Tab einbinden','Schemaquelltext','Die Prüfung verwendet die ASL-Beschränkungen für Schemata. Du kannst dieses Schema im ASL-Tab einbinden.','Ausführen','Schema prüfen','Daten zurücksetzen','Ergebnis','Führe ein Beispiel aus oder schreibe eigenen Code.','Feld','Typ','Bereich','Vorkommen','Im Editor anzeigen','Der Chat ist simuliert, die Daten bleiben in diesem Tab. Telegram-Rechte werden nicht geprüft. Fehlermeldungen können auf Russisch erscheinen.','Wartet','Erfolgreich','Fehler','Pflichtfeld','Optional','ASL-Fehler','Schemafehler','Laufzeitfehler','WebAssembly konnte nicht starten. Lade die Seite neu oder verwende einen Browser mit WebAssembly-Unterstützung.','Testdaten gelöscht.','Beispiel auswählen','Multiplikation','Bedingung','QSL-Geldbörse','In QSL schreiben','Geldbörse','Profil'
 ],
 fr:[
  'Aller à l’éditeur','Retour à la documentation','Chargement','Prêt','Indisponible','Teste des commandes ASL et des schémas QSL avant de les installer. Le code s’exécute dans le navigateur, sans contacter Telegram.','Exemples','Code de la commande','Arguments de l’appel','Joindre le schéma de l’onglet QSL','Code du schéma','La validation applique les limites des schémas ASL. Tu peux joindre ce schéma dans l’onglet ASL.','Exécuter','Valider le schéma','Effacer les données','Résultat','Exécute un exemple ou écris ton propre code.','Champ','Type','Plage','Présence','Afficher dans l’éditeur','Le chat est simulé et les données restent dans cet onglet. Les permissions Telegram ne sont pas vérifiées. Le diagnostic du moteur peut être en russe.','En attente','Réussi','Erreur','Obligatoire','Facultatif','Erreur ASL','Erreur de schéma','Erreur d’exécution','Impossible de démarrer WebAssembly. Recharge la page ou ouvre-la dans un navigateur compatible.','Données de test effacées.','Choisir un exemple','Multiplication','Condition','Portefeuille QSL','Écrire dans QSL','Portefeuille','Profil'
 ],
 'pt-br':[
  'Ir para o editor','Voltar à documentação','Carregando','Pronto','Indisponível','Teste os comandos ASL e os esquemas QSL antes de instalá-los no bot. O código roda no navegador, sem contato com o Telegram.','Exemplos','Código do comando','Argumentos da chamada','Anexar o esquema da aba QSL','Código do esquema','A validação segue os limites de esquemas do ASL. Você pode anexar este esquema na aba ASL.','Executar','Validar esquema','Limpar dados','Resultado','Execute um exemplo ou escreva seu próprio código.','Campo','Tipo','Intervalo','Presença','Mostrar no editor','O chat é simulado e os dados ficam nesta aba. As permissões do Telegram não são verificadas. O diagnóstico do motor pode aparecer em russo.','Aguardando','Sucesso','Erro','Obrigatório','Opcional','Erro de ASL','Erro de esquema','Erro de execução','Não foi possível iniciar o WebAssembly. Recarregue a página ou use um navegador compatível.','Dados de teste apagados.','Escolher um exemplo','Multiplicação','Condição','Carteira QSL','Gravar no QSL','Carteira','Perfil'
 ]
};
const inputLocale = new URLSearchParams(location.search).get('lang')?.toLowerCase();
const lang = Object.hasOwn(locale, inputLocale ?? '') ? inputLocale : 'ru';
const words = locale[lang];
const t = (key) => words[keys.indexOf(key)] ?? locale.en[keys.indexOf(key)] ?? key;
const qs = (selector) => document.querySelector(selector);
const $ = (id) => document.getElementById(id);
document.documentElement.lang = lang === 'pt-br' ? 'pt-BR' : lang;
for (const el of document.querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t);
$('home-link').href = lang === 'ru' ? './' : lang + '.html';
$('modes').setAttribute('aria-label', 'ASL / QSL');
$('examples').setAttribute('aria-label', t('examples'));
if (/Mac|iPhone|iPad/.test(navigator.platform)) $('modifier').textContent = '⌘';

const wallet = '&wallet {\n  u32?(0..100) coins;\n  str?(0..32) note;\n}';
const profiles = '&profile {\n  u32 id;\n  flags(1) verified;\n  str?(1..32) label;\n}';
const presets = {
 asl: {
  multiply:['cmd "mul" {\n  select { required a, b: u32 }\n  exe { ret mul a, b }\n}','/mul 6 7',false],
  condition:['cmd "rank" {\n  select { required score: u32 }\n  exe {\n    if score >= 70 { ret "Pass" }\n    ret "Try again"\n  }\n}','/rank 85',false],
  wallet:['import db wallet;\ncmd "wallet" {\n  select {}\n  exe { ret db.read wallet.coins, "demo" }\n}','/wallet',true],
  profile:['import db wallet;\ncmd "save" {\n  select { required n: u32 }\n  exe {\n    db.write wallet.coins, "demo", n\n    ret db.read wallet.coins, "demo"\n  }\n}','/save 12',true]
 },
 qsl:{schemaWallet:wallet,schemaProfile:profiles}
};
const phase = { compile:'codeError', schema:'schemaError', runtime:'runtimeError', request:'runtimeError', length:'runtimeError'};
const labels = {ru:{line:'строка',column:'столбец',byte:'байт'},en:{line:'line',column:'column',byte:'byte'},es:{line:'línea',column:'columna',byte:'byte'},de:{line:'Zeile',column:'Spalte',byte:'Byte'},fr:{line:'ligne',column:'colonne',byte:'octet'},'pt-br':{line:'linha',column:'coluna',byte:'byte'}}[lang];
const [aslSource,qslSource,args,useSchema,runButton,resetButton,exampleSelect] =
 ['asl-source','qsl-source','asl-args','use-schema','run','reset','examples'].map($);
const [state,message,returned,fields,fieldsWrap,locate] = ['state','message','returned','fields','fields-wrap','locate'].map($);
const engineStatus = $('engine-status'), engineLight = $('engine-light');
const encoder = new TextEncoder(), decoder = new TextDecoder();
let engine, mode = 'asl', locationHint, exampleSchema = null;
const outputs = new Map();

function populateExamples() {
 const options = new DocumentFragment();
 const placeholder = document.createElement('option');
 placeholder.value = ''; placeholder.textContent = t('choice'); options.append(placeholder);
 for (const language of mode === 'both' ? ['asl','qsl'] : [mode]) {
  const group = mode === 'both' ? document.createElement('optgroup') : options;
  if (mode === 'both') group.label = language.toUpperCase();
  for (const key of Object.keys(presets[language])) {
   const option = document.createElement('option'); option.value = mode === 'both' ? language+':'+key : key;
   option.textContent = t(key); group.append(option);
  }
  if (mode === 'both') options.append(group);
 }
 exampleSelect.replaceChildren(options);
 document.dispatchEvent(new Event('arsa:examples'));
}

function resetOutput() {
 state.className = 'state';
 state.textContent = t('idle');
 message.textContent = t('empty');
 returned.hidden = true;
 fieldsWrap.hidden = true;
 locate.hidden = true;
 locationHint = null;
 document.dispatchEvent(new CustomEvent('arsa:diagnostic',{detail:null}));
 document.dispatchEvent(new CustomEvent('arsa:trace',{detail:null}));
}

const modes = ['asl','qsl','both','rules'];
const dualAction = {
 ru:['Запустить ASL','Проверить QSL','Использовать открытую схему QSL при запуске ASL'],
 en:['Run ASL','Check QSL','Use the open QSL schema when running ASL'],
 es:['Ejecutar ASL','Validar QSL','Usar el esquema QSL abierto al ejecutar ASL'],
 de:['ASL ausführen','QSL prüfen','Das offene QSL-Schema beim Ausführen von ASL verwenden'],
 fr:['Exécuter ASL','Valider QSL','Utiliser le schéma QSL ouvert lors de l’exécution ASL'],
 'pt-br':['Executar ASL','Validar QSL','Usar o esquema QSL aberto ao executar ASL']
}[lang];
const validateBoth = $('validate-both');
function tab(next, focus = false, retain = false, reflect = true) {
 if (!modes.includes(next)) return;
 mode = next;
 for (const name of modes) {
  const button = $(name + '-tab');
  button.setAttribute('aria-selected', String(name === next));
  button.tabIndex = name === next ? 0 : -1;
  if (name==='asl'||name==='qsl') $(name+'-panel').hidden = next!=='both' && name!==next;
 }
 $('lab-surface').hidden = mode === 'rules';
 $('rule-bench').hidden = mode !== 'rules';
 if (mode !== 'rules') {
  $('lab-surface').setAttribute('aria-labelledby', mode + '-tab');
  $('lab-surface').dataset.mode = mode;
  runButton.textContent = mode === 'both' ? dualAction[0] : t(mode === 'asl' ? 'run' : 'validate');
  validateBoth.textContent = dualAction[1];
  validateBoth.hidden = mode !== 'both';
  resetButton.hidden = mode === 'qsl';
  $('editor-actions').hidden = mode === 'qsl';
  schemaLabel();
  document.querySelector('[data-t="schemaHint"]').textContent = mode === 'both' ? dualAction[2] + '.' : t('schemaHint');
  populateExamples();
  if (!retain) {
   const result = outputs.get(mode);
   if (result) showResult(result); else resetOutput();
  }
  document.dispatchEvent(new Event('arsa:refresh-syntax'));
 }
 document.dispatchEvent(new CustomEvent('arsa:mode',{detail:mode}));
 if (reflect) {
  const url = new URL(location.href);
  url.searchParams.set('mode',mode);
  history.replaceState(null,'',url);
 }
 if (focus) $(mode + '-tab').focus();
}

function schemaLabel() {
 const Demo = {ru:'Используется схема примера. Переключи флажок для своей QSL-схемы.',en:'Using the example schema. Toggle the checkbox to use your QSL draft.',es:'Se usa el esquema del ejemplo. Cambia la casilla para usar tu borrador.',de:'Das Beispiel verwendet sein eigenes Schema. Umschalten, um den QSL-Entwurf zu nutzen.',fr:'Le schéma de l’exemple est actif. Basculez la case pour utiliser votre brouillon QSL.','pt-br':'Esquema do exemplo ativo. Alterne a caixa para usar seu rascunho QSL.'};
 const hint = document.querySelector('[data-t="attach"]');
 hint.textContent = mode === 'both' ? dualAction[2] : exampleSchema ? Demo[lang] : t('attach');
}

function applyExample(value) {
 const [language,key] = mode === 'both' ? value.split(':',2) : [mode,value];
 if (!key || !presets[language] || !Object.hasOwn(presets[language], key)) return;
 outputs.delete(mode);
 outputs.delete('both');
 outputs.delete(language);
 if (language === 'qsl') {
  if(useSchema.checked && !exampleSchema) outputs.delete('asl');
  qslSource.value = presets.qsl[key];
 } else {
  [aslSource.value,args.value,useSchema.checked] = presets.asl[key];
  exampleSchema = useSchema.checked ? wallet : null;
  schemaLabel();
 }
 document.dispatchEvent(new Event('arsa:refresh-syntax'));
 exampleSelect.value = value;
 document.dispatchEvent(new Event('arsa:examples-selection'));
 resetOutput();
}

function call(payload) {
 const bytes = encoder.encode(JSON.stringify(payload));
 const ptr = engine.arsa_input_buffer(bytes.length);
 if (!ptr) throw new Error('Request too large');
 new Uint8Array(engine.memory.buffer,ptr,bytes.length).set(bytes);
 engine.arsa_execute();
 const result = new Uint8Array(engine.memory.buffer,engine.arsa_output_buffer(),engine.arsa_output_length());
 return JSON.parse(decoder.decode(result));
}

function showResult(result) {
 resetOutput();
 document.dispatchEvent(new CustomEvent('arsa:trace',{detail:result}));
 state.classList.add(result.ok ? 'good' : 'bad');
 state.textContent = t(result.ok ? 'ok' : 'invalid');
 if (!result.ok) {
  let position = '';
  if (Number.isInteger(result.byte) && result.byte > 0) {
   const source = result.phase === 'schema' ? qslSource : aslSource;
   const prefix = decoder.decode(encoder.encode(source.value).slice(0,result.byte - 1));
   const lines = prefix.split('\n');
   position = ' · ' + labels.line + ' ' + lines.length + ', ' + labels.column + ' ' + (Array.from(lines.at(-1)).length + 1) + ' (' + labels.byte + ' ' + result.byte + ')';
   locationHint = {editor:source, index:prefix.length};
   document.dispatchEvent(new CustomEvent('arsa:diagnostic',{detail:{editor:source,line:lines.length}}));
   locate.hidden = false;
  }
  message.textContent = t(phase[result.phase] ?? 'runtimeError') + position;
  returned.textContent = result.detail;
  returned.hidden = false;
  return;
 }
 if (result.mode === 'schema') {
  message.textContent = '&' + result.name + ' · ' + result.layout;
  const rows = document.createDocumentFragment();
  for (const field of result.fields) {
   const tr = document.createElement('tr');
   for (const item of [field.name, field.kind, field.min === field.max ? String(field.min) : field.min + '…' + field.max,t(field.optional ? 'preferOptional':'preferRequired')]) {
    const td = document.createElement('td'); td.textContent = item; tr.append(td);
   }
   rows.append(tr);
  }
  fields.replaceChildren(rows);
  fieldsWrap.hidden = false;
 } else if (result.mode === 'reset') {
  message.textContent = t('resetDone');
 } else {
  message.textContent = '/' + result.name + ' · ' + result.kind;
  returned.textContent = result.kind === 'str' && result.result === '' ? '""' : String(result.result);
  returned.hidden = false;
 }
}

function execute(requested = mode) {
 if (!engine || mode === 'rules') return;
 try {
  const request = requested === 'reset' ? {mode:'reset'} : requested === 'qsl'
   ? {mode:'schema',schema:qslSource.value}
   : {mode:'run',source:aslSource.value,args:args.value,schema:useSchema.checked ? (mode === 'both' ? qslSource.value : (exampleSchema ?? qslSource.value)) : ''};
  const result = call({...request,trace:requested !== 'reset'});
  outputs.set(mode,result);
  showResult(result);
 } catch {
  outputs.delete(mode);
  resetOutput();
  state.classList.add('bad');
  state.textContent = t('invalid');
  message.textContent = t('engineError');
 }
}

for (const button of document.querySelectorAll('[data-mode]')) {
 button.addEventListener('click', () => tab(button.dataset.mode));
 button.addEventListener('keydown', (e) => {
  if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
  e.preventDefault();
  const offset = e.key === 'ArrowRight' ? 1 : modes.length - 1;
  tab(e.key === 'Home' ? modes[0] : e.key === 'End' ? modes.at(-1)
   : modes[(modes.indexOf(button.dataset.mode) + offset) % modes.length],true);
 });
}
exampleSelect.addEventListener('change', () => applyExample(exampleSelect.value));
runButton.addEventListener('click', () => execute());
resetButton.addEventListener('click', () => execute('reset'));
validateBoth.addEventListener('click',()=>execute('qsl'));
locate.addEventListener('click', () => {
 if (!locationHint) return;
 const {editor,index} = locationHint;
 if (editor === qslSource && mode !== 'qsl' && mode !== 'both') tab('qsl',false,true);
 if (editor === aslSource && mode !== 'asl' && mode !== 'both') tab('asl',false,true);
 editor.focus();
 editor.setSelectionRange(index, Math.min(index + 1, editor.value.length));
});
document.addEventListener('keydown', (e) => {
 if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !e.defaultPrevented && engine && mode !== 'rules' && !e.target.closest('.sandbox')) { e.preventDefault(); execute(mode === 'both' && e.target === qslSource ? 'qsl' : mode); }
});
for (const input of [aslSource,args,qslSource,useSchema]) input.addEventListener('input', () => {
 if (input === useSchema) { exampleSchema = null; schemaLabel(); }
 const affected = input === qslSource ? 'qsl' : 'asl';
 outputs.delete(affected);
 outputs.delete('both');
 if (affected === 'qsl' && useSchema.checked && !exampleSchema) outputs.delete('asl');
 if (mode === affected || mode === 'both') { exampleSelect.value = ''; document.dispatchEvent(new Event('arsa:examples-selection')); resetOutput(); }
});

qslSource.value = wallet;
const initialMode = new URLSearchParams(location.search).get('mode') ?? (location.hash === '#rule-bench' ? 'rules' : null);
tab('asl',false,false,false);
applyExample('multiply');
if (initialMode === 'qsl' || initialMode === 'rules' || initialMode === 'both') tab(initialMode,false,false,false);
(async () => {
 try {
  const response = await fetch('playground.wasm');
  if (!response.ok) throw new Error('WASM unavailable');
  const {instance} = await WebAssembly.instantiate(await response.arrayBuffer(),{});
  engine = instance.exports;
  engine.arsa_seed(crypto.getRandomValues(new Uint32Array(1))[0]);
  engineStatus.textContent = t('ready');
  engineLight.classList.add('ready');
  runButton.disabled = false; resetButton.disabled = false; validateBoth.disabled = false;
 } catch {
  engine = undefined;
  engineStatus.textContent = t('failed');
  engineLight.classList.add('failure');
  state.textContent = t('invalid');
  state.classList.add('bad');
  message.textContent = t('engineError');
 }
})();
