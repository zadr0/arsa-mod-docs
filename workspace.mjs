const words={
 ru:{spaces:"Рабочие пространства",rules:"Правила",eyebrow:"ARSA LAB · РЕДАКТОР",editor:"Редактор",trace:"Трассировка",traceEmpty:"Запусти проверку, чтобы увидеть шаги движка.",traceUnavailable:"Для этого результата трассировка недоступна.",reset:"Сбросить панели",move:"Переместить панель",drag:"Перетащить панель",asl:"Редактор ASL",aslHint:"Команда, аргументы и фактический результат выполнения.",qsl:"Редактор QSL",qslHint:"Схема, поля и шаги её проверки.",byte:"Байт",optional:"необязательное",required:"обязательное",stages:["Запрос","Лексика QSL","Разбор QSL","Проверка схемы","Поле схемы","Компиляция ASL","Аргументы вызова","Выполнение","Инструкция","Сохранение данных","Возврат результата"]},
 en:{spaces:"Workspaces",rules:"Rules",eyebrow:"ARSA LAB · EDITOR",editor:"Editor",trace:"Trace",traceEmpty:"Run a check to see the engine steps.",traceUnavailable:"No trace is available for this result.",reset:"Reset layout",move:"Move pane",drag:"Drag pane",asl:"ASL editor",aslHint:"Command source, arguments and execution output.",qsl:"QSL editor",qslHint:"Schema, fields and validation steps.",byte:"Byte",optional:"optional",required:"required",stages:["Request","QSL tokenization","QSL parsing","Schema validation","Schema field","ASL compilation","Invocation arguments","Execution","Instruction","Store changes","Return value"]},
 es:{spaces:"Espacios de trabajo",rules:"Reglas",eyebrow:"ARSA LAB · EDITOR",editor:"Editor",trace:"Traza",traceEmpty:"Ejecuta una comprobación para ver los pasos.",traceUnavailable:"Este resultado no tiene traza.",reset:"Restablecer paneles",move:"Mover panel",drag:"Arrastrar panel",asl:"Editor ASL",aslHint:"Comando, argumentos y resultado.",qsl:"Editor QSL",qslHint:"Esquema, campos y validación.",byte:"Byte",optional:"opcional",required:"obligatorio",stages:["Solicitud","Tokens QSL","Análisis QSL","Validación","Campo","Compilación ASL","Argumentos","Ejecución","Instrucción","Guardar cambios","Resultado"]},
 de:{spaces:"Arbeitsbereiche",rules:"Regeln",eyebrow:"ARSA LAB · EDITOR",editor:"Editor",trace:"Ablauf",traceEmpty:"Starte eine Prüfung, um die Schritte zu sehen.",traceUnavailable:"Für dieses Ergebnis gibt es keinen Ablauf.",reset:"Anordnung zurücksetzen",move:"Bereich verschieben",drag:"Bereich ziehen",asl:"ASL-Editor",aslHint:"Befehl, Argumente und Ergebnis.",qsl:"QSL-Editor",qslHint:"Schema, Felder und Validierung.",byte:"Byte",optional:"optional",required:"erforderlich",stages:["Anfrage","QSL-Tokens","QSL-Syntax","Schemavalidierung","Schemafeld","ASL-Kompilierung","Argumente","Ausführung","Anweisung","Änderungen speichern","Rückgabewert"]},
 fr:{spaces:"Espaces de travail",rules:"Règles",eyebrow:"ARSA LAB · ÉDITEUR",editor:"Éditeur",trace:"Trace",traceEmpty:"Lancez une vérification pour afficher les étapes.",traceUnavailable:"Ce résultat ne contient pas de trace.",reset:"Réinitialiser les panneaux",move:"Déplacer le panneau",drag:"Faire glisser le panneau",asl:"Éditeur ASL",aslHint:"Commande, arguments et résultat.",qsl:"Éditeur QSL",qslHint:"Schéma, champs et validation.",byte:"Octet",optional:"facultatif",required:"obligatoire",stages:["Requête","Jetons QSL","Analyse QSL","Validation","Champ","Compilation ASL","Arguments","Exécution","Instruction","Enregistrer","Valeur de retour"]},
 "pt-br":{spaces:"Áreas de trabalho",rules:"Regras",eyebrow:"ARSA LAB · EDITOR",editor:"Editor",trace:"Rastreamento",traceEmpty:"Execute uma verificação para ver as etapas.",traceUnavailable:"Não há rastreamento neste resultado.",reset:"Redefinir painéis",move:"Mover painel",drag:"Arrastar painel",asl:"Editor ASL",aslHint:"Comando, argumentos e resultado.",qsl:"Editor QSL",qslHint:"Esquema, campos e validação.",byte:"Byte",optional:"opcional",required:"obrigatório",stages:["Solicitação","Tokens QSL","Análise QSL","Validação","Campo","Compilação ASL","Argumentos","Execução","Instrução","Salvar alterações","Resultado"]}
};
const bothNames={
 ru:['ASL и QSL вместе','Схема и команда рядом. Можно проверить каждую отдельно.'],
 en:['ASL and QSL together','Keep the schema and command side by side, and test each independently.'],
 es:['ASL y QSL juntos','El esquema y el comando, uno al lado del otro.'],
 de:['ASL und QSL zusammen','Schema und Befehl nebeneinander prüfen.'],
 fr:['ASL et QSL côte à côte','Testez séparément la commande et le schéma.'],
 'pt-br':['ASL e QSL lado a lado','Teste o esquema e o comando separadamente.']
};
const stageNames=['request','schema-lex','schema-parse','schema','field','compile','invoke','execute','operation','commit','return'];
const lang=document.documentElement.lang.toLowerCase();
const t=words[lang]||words.en;
const $=id=>document.getElementById(id);
for(const el of document.querySelectorAll('[data-ws]')) el.textContent=t[el.dataset.ws];
for(const el of document.querySelectorAll('[data-ws-title],[data-ws-aria]')){
 const key=el.dataset.wsTitle||el.dataset.wsAria;if(el.dataset.wsTitle)el.title=t[key];el.setAttribute('aria-label',t[key]);
}
for(const el of document.querySelectorAll('[data-grip]'))el.title=t.drag;
const grid=$('workspace-grid'),divider=$('ide-divider'),trace=$('trace-rows'),empty=$('trace-empty'),count=$('trace-count');
const paneNames=['editor','result','trace'];
const paneElements=Object.fromEntries(paneNames.map(id=>[id,grid.querySelector('[data-pane="'+id+'"]')]));
const storageKey='arsa.ide.dock.v2';
const defaults=(m)=>({order:[...paneNames],part:m==='both'?70:56});
function cleaned(v,m){
 if(!v||!Array.isArray(v.order)||v.order.length!==3||new Set(v.order).size!==3||v.order.some(x=>!paneNames.includes(x)))return defaults(m);
 return {order:[...v.order],part:Number.isFinite(v.part)?Math.max(27,Math.min(73,v.part)):56};
}
let stored={};
try{stored=JSON.parse(localStorage.getItem(storageKey)||'{}')||{};}catch{}
let mode='asl', state={asl:cleaned(stored.asl,'asl'),qsl:cleaned(stored.qsl,'qsl'),both:cleaned(stored.both,'both')};
let drag=null;
function save(){try{localStorage.setItem(storageKey,JSON.stringify(state));}catch{}}
function resize(value){
 const part=state[mode].part=Math.max(27,Math.min(73,Math.round(value)));
 grid.style.setProperty('--editor-part',part+'%');
 divider.setAttribute('aria-valuenow',part);
}
function arrange(focus){
 if(mode==='rules')return;
 const order=state[mode].order;
 for(let i=0;i<order.length;i++) paneElements[order[i]].dataset.slot=['left','right','bottom'][i];
 grid.append(paneElements[order[0]],divider,paneElements[order[1]],paneElements[order[2]]);
 resize(state[mode].part);
 if(focus)focus.focus({preventScroll:true});
}
function swap(from,to,focus){
 if(!from||!to||from===to||mode==='rules')return;
 const order=state[mode].order;
 const a=order.indexOf(from),b=order.indexOf(to);
 if(a<0||b<0)return;
 [order[a],order[b]]=[order[b],order[a]];
 arrange(focus);save();
}
function selectMode(next){
 mode=next;
 if(mode==='rules')return;
 $('workspace-name').textContent=mode==='both'?(bothNames[lang]||bothNames.en)[0]:t[mode];
 $('workspace-hint').textContent=mode==='both'?(bothNames[lang]||bothNames.en)[1]:t[mode+'Hint'];
 arrange();
}
for(const btn of document.querySelectorAll('[data-move-pane]')){
 const name=btn.dataset.movePane;
 let label=t[name]||btn.closest('[data-pane]').querySelector('h3').textContent;
 btn.setAttribute('aria-label',t.move+': '+label);
 btn.addEventListener('click',()=>{
  const order=state[mode].order;
  swap(name,order[(order.indexOf(name)+1)%3],btn);
 });
}
function clearDrag(){
 if(drag){delete paneElements[drag.name].dataset.dragging; if(drag.target)delete paneElements[drag.target].dataset.target;drag=null;}
}
for(const grip of grid.querySelectorAll('[data-grip]')){
 const name=grip.closest('[data-pane]').dataset.pane;
 grip.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||mode==='rules')return;
  e.preventDefault();
  grip.setPointerCapture(e.pointerId);drag={name,target:null,id:e.pointerId};
  paneElements[name].dataset.dragging='true';
 });
 grip.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const candidate=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-pane]')?.dataset.pane;
  const target=candidate===name?null:candidate||null;
  if(drag.target===target)return;
  if(drag.target)delete paneElements[drag.target].dataset.target;
  drag.target=target;
  if(target)paneElements[target].dataset.target='true';
 });
 grip.addEventListener('pointerup',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const {target}=drag;clearDrag();swap(name,target);
 });
 grip.addEventListener('pointercancel',clearDrag);
 grip.addEventListener('lostpointercapture',clearDrag);
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&drag)clearDrag();});
divider.min=27;divider.max=73;
divider.setAttribute('aria-valuemin','27');divider.setAttribute('aria-valuemax','73');
divider.setAttribute('aria-label',({ru:'Ширина левой панели',en:'Left pane width',es:'Ancho del panel izquierdo',de:'Breite des linken Bereichs',fr:'Largeur du panneau gauche','pt-br':'Largura do painel esquerdo'})[lang]||'Left pane width');
let resizing=null;
divider.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0)return;
 resizing=e.pointerId;divider.setPointerCapture(e.pointerId);divider.focus();
});
divider.addEventListener('pointermove',e=>{
 if(resizing!==e.pointerId)return;
 const box=grid.getBoundingClientRect();resize(100*(e.clientX-box.left)/box.width);
});
for(const event of ['pointerup','pointercancel','lostpointercapture'])divider.addEventListener(event,()=>{if(resizing!==null){resizing=null;save();}});
divider.addEventListener('keydown',e=>{
 if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
 e.preventDefault();
 resize(e.key==='Home'?27:e.key==='End'?73:state[mode].part+(e.key==='ArrowLeft'?-2:2));
 save();
});
$('layout-reset').addEventListener('click',()=>{state[mode]=defaults(mode);arrange();save();});
function valueText(event){
 const v=event.value;
 if(v===undefined||v===null)return '';
 if(typeof v!=='object')return String(v);
 if(event.stage==='operation'&&Number.isInteger(v.pc))return '#'+v.pc;
 if(event.stage==='field'&&v.kind){
  const bounds=v.min===v.max?String(v.min):v.min+'…'+v.max;
  return [v.kind,bounds,v.optional?t.optional:t.required].join(' · ');
 }
 return JSON.stringify(v);
}
function renderTrace(result){
 const entries=Array.isArray(result?.trace)?result.trace.slice(0,160):[];
 trace.replaceChildren();
 empty.hidden=!!entries.length;
 empty.textContent=result&&result.mode!=='reset'?t.traceUnavailable:t.traceEmpty;
 count.hidden=!entries.length;
 count.textContent=entries.length+(result?.traceTruncated?'+':'');
 for(const event of entries){
  const li=document.createElement('li'),line=document.createElement('span'),name=document.createElement('strong');
  li.dataset.state=event.status;line.className='trace-row-content';
  name.textContent=t.stages[stageNames.indexOf(event.stage)]||event.stage;line.append(name);
  const value=valueText(event);
  if(event.label||value){const code=document.createElement('code');code.textContent=[event.label,value].filter(Boolean).join(' · ');line.append(code);}
  if(Number.isInteger(event.byte)&&event.byte>0){
   const jump=document.createElement('button');jump.type='button';jump.textContent=t.byte+' '+event.byte;
   jump.addEventListener('click',()=>$('locate').click());line.append(jump);
  }
  li.append(line);trace.append(li);
 }
}
document.addEventListener('arsa:trace',e=>renderTrace(e.detail));
document.addEventListener('arsa:mode',e=>selectMode(e.detail));
selectMode(document.querySelector('[data-mode][aria-selected=true]')?.dataset.mode||'asl');
