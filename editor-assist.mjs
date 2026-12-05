const item=(label,signature,ru,en,insert=label,select="")=>({label,signature,ru,en,insert,select});
const command=item("cmd",'cmd "name" { select {} exe { ret 0 } }',"Раздел команды с объявлением параметров и телом.","Declare a command with arguments and a body.",'cmd "name" {\n  select {}\n  exe { ret 0 }\n}',"name");
const schema=item("&schema","&profile { u32 points; }","Схема для тестовых данных ASL.","Schema for ASL test records.","&profile {\n  u32 points;\n}","profile");
const imports={
 db:item("db","import db wallet;","Открывает схему QSL из подключённой вкладки.","Use the attached QSL schema.","db wallet;","wallet"),
 api:item("api","import api;","Доступ к ID и названию тестового чата.","Read identifiers and the simulated chat title.","api;"),
 rng:item("rng","import rng;","Доступ к генератору случайных чисел.","Use the random-number generator.","rng;")
};
const structure=[
 item("select","select { required n: u32 }","Объявление аргументов. Обязательные идут раньше необязательных.","Declare arguments, with required arguments before optional ones.","select {\n  required n: u32\n}","n"),
 item("exe","exe { ret 0 }","Блок выполнения. Заверши его инструкцией ret.","Execution block. Finish the block with ret.","exe {\n  ret 0\n}","0"),
];
const args=[
 item("required","required n: u32","Обязательный аргумент вызова.","An argument that must be supplied.","required n: u32","n"),
 item("optional","optional n: u32 = 0","Необязательный аргумент с типовым значением или литералом по умолчанию.","An optional argument with a type default or literal default.","optional n: u32 = 0","n")
];
const types=[
 item("u32","u32","Беззнаковое целое число.","Unsigned 32-bit integer."),
 item("i1","i1","Логическое значение: true или false.","Boolean value: true or false."),
 item("str","str","Текстовое значение.","Text value.")
];
const statements=[
 item("ret","ret value","Возвращает результат. Типы всех ret должны совпадать.","Return a result. All ret statements must return the same type.","ret "),
 item("let","let score = 0","Создаёт изменяемую переменную.","Declare a mutable variable.","let score = 0","score"),
 item("const","const score = 0","Объявляет неизменяемое значение.","Declare a constant value.","const score = 0","score"),
 item("set","set score = 0","Присваивает значение существующей переменной того же типа.","Assign a new value of the same type to an existing mutable binding.","set "),
 item("if","if n >= 1 { ret 1 }","Выполняет блок, если условие истинно.","Run a block when its boolean condition is true.","if "),
 item("repeat","repeat 2 { ... }","Повторяет блок заданное число раз.","Repeat a block a fixed number of times.","repeat "),
 item("while","while n > 0 limit 4 { ... }","Выполняет цикл с обязательным пределом числа итераций.","Loop with a required iteration limit.","while ")
];
const expressions=[
 ...[["add","Сложение.","Add two numbers."],["sub","Вычитание.","Subtract one number from another."],["mul","Умножение.","Multiply two numbers."],["div","Целочисленное деление.","Integer division."],["rem","Остаток от деления.","Integer remainder."]].map(([n,r,e])=>item(n,n+" a, b → u32",r,e,n+" ")),
 item("concat","concat a, b → str","Соединяет две строки.","Join two strings.","concat "),
 item("len","len value → u32","Возвращает длину строки.","Return the length of a string.","len "),
 item("str","str value → str","Преобразует число в текст.","Convert a number to text.","str "),
 item("true","true → i1","Истина.","Boolean true."),
 item("false","false → i1","Ложь.","Boolean false."),
];
const special={
 db: [
 item("db.read",'db.read wallet.coins, "demo"',"Читает поле подключённой схемы по строковому ключу.","Read a field from the attached schema using a string key.","db.read "),
 item("db.write",'db.write wallet.coins, "demo", n',"Записывает поле подключённой схемы по строковому ключу.","Write a field of the attached schema using a string key.","db.write "),
 ],
 api:[item("api.chat_id","api.chat_id → str","Строковый ID тестового чата.","The simulated chat ID as text."),item("api.actor_id","api.actor_id → str","Строковый ID тестового пользователя.","The simulated actor ID as text."),item("api.chat_title","api.chat_title → str","Название тестового чата.","The simulated chat title.")],
 rng:[item("rng.u32","rng.u32 → u32","Случайное беззнаковое число.","A random unsigned 32-bit integer."),item("rng.range","rng.range min, max → u32","Число в заданном диапазоне.","A random number in the supplied range.","rng.range ")]
};
const fields=[
 item("u8","u8 field;","Беззнаковое число от 0 до 255.","Unsigned integer from 0 to 255.","u8 "),
 item("u16","u16 field;","Беззнаковое число от 0 до 65 535.","Unsigned integer from 0 to 65,535.","u16 "),
 item("u32","u32 field;","Беззнаковое 32-битное число.","Unsigned 32-bit integer.","u32 "),
 item("u32?","u32?(0..100) coins;","Необязательное числовое поле с диапазоном.","An optional numeric field with a value range.","u32?(0..100) coins;","coins"),
 item("str?","str?(0..32) note;","Необязательная строка с ограниченной длиной.","An optional string with bounded length.","str?(0..32) note;","note"),
 item("flags","flags(1) verified;","Однобитный флаг.","Single-bit flag.","flags(1) verified;","verified")
];
const catalog=[command,schema,...structure,...args,...types,...statements,...expressions,...Object.values(special).flat(),...fields];
const ui={
 ru:{complete:"Дополнить",help:"Справка в редакторе",results:"Подсказки к коду",none:"Нет подсказок для этого места.",move:"↑ ↓ выбор · Enter или Tab вставка · Esc закрыть",use:"Ctrl+Пробел · подсказки",finish:"Вставлено: ",local:"Аргумент"},
 en:{complete:"Complete",help:"Editor reference",results:"Code suggestions",none:"No suggestions at this position.",move:"↑ ↓ choose · Enter or Tab insert · Esc close",use:"Ctrl+Space · suggestions",finish:"Inserted: ",local:"Argument"}
};

function masked(source){
 let state="normal",escaped=false,chars=[];
 for(let i=0;i<source.length;i++){
  const c=source[i];
  if(state==="comment"){
   if(c==="\n"){state="normal";chars.push(c);}else chars.push(" ");
  }else if(state==="string"){
   chars.push(" ");
   if(escaped)escaped=false;
   else if(c==="\\")escaped=true;
   else if(c==='"')state="normal";
  }else if(c==="/"&&source[i+1]==="/"){
   state="comment";chars.push(" ");
  }else if(c==='"'){
   state="string";chars.push(" ");
  }else chars.push(c);
 }
 return {plain:chars.join(""),state};
}
const tokenText=/[A-Za-z_][A-Za-z0-9_.]*\??$|&[A-Za-z0-9_]*$/;
const suffix=/^[A-Za-z0-9_.]*\??/;
function context(name,plain,prefix){
 const trimmed=plain.trimEnd(), parent=[];
 let previous="";
 for(const m of plain.matchAll(/[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*|[{};]|"/g)){
  const word=m[0];
  if(word==="{")parent.push(previous);
  else if(word==="}")parent.pop();
  previous=word;
 }
 if(name==="qsl"){
  if(!parent.length)return !trimmed?[schema]:[];
  if(/(?:^|[\{;])\s*$/.test(plain))return fields;
  return [];
 }
 if(/\bimport\s+$/.test(plain))return Object.values(imports);
 if(!parent.length)return [
  command,item("import","import db wallet;","Подключает возможность выполнения.","Import a capability or schema.","import "),
 ];
 if(parent.includes("select"))return /:\s*$/.test(plain)?types:args;
 if(parent.includes("exe") || parent.includes("ir")){
  if(parent.includes("ir"))return [];
  const exprStart=/(?:\bret\b|\bif\b|=|\bwhile\b)\s*$/.test(plain);
  const expressionList=exprStart||/^\w+\./.test(prefix)||/^(?:ad|su|mu|di|re|co|le|st|tr|fa)/.test(prefix);
  const db=/\bimport\s+db\s+\w+\s*;/.test(plain);
  const api=/\bimport\s+api\s*;/.test(plain);
  const rng=/\bimport\s+rng\s*;/.test(plain);
  const vars=[];
  for(const m of plain.matchAll(/\b(?:required|optional)\s+([A-Za-z_]\w*(?:\s*,\s*[A-Za-z_]\w*)*)\s*:\s*(u32|i1|str|bool)\b/g)){
   for(const v of m[1].split(/\s*,\s*/))if(!vars.some(x=>x.label===v))vars.push(item(v,v+" : "+m[2],"Аргумент из select.","Argument declared in select."));
  }
  return [
   ...(exprStart?[]:statements),
   ...(expressionList?[...vars,...expressions]:[]),
   ...(db&&(expressionList||!prefix)?special.db:[]),
   ...(api&&(expressionList||!prefix)?special.api:[]),
   ...(rng&&(expressionList||!prefix)?special.rng:[]),
  ];
 }
 return structure;
}
export function suggestions(source,caret,language,force=false){
 const end=Math.max(0,Math.min(caret,source.length));
 const left=source.slice(0,end), {plain,state}=masked(left);
 if(state!=="normal")return {start:end,end,items:[]};
 const prefix=(plain.match(tokenText)||[""])[0];
 const start=end-prefix.length;
 const right=(source.slice(end).match(suffix)||[""])[0];
 const replacementEnd=prefix.length?end+right.length:end;
 if(!force && prefix.length<2)return {start,end:replacementEnd,items:[]};
 const candidates=context(language,plain.slice(0,start),prefix);
 const ranked=candidates.filter(v=>v.label.startsWith(prefix))
   .sort((a,b)=>Number(b.label===prefix)-Number(a.label===prefix)||Number(a.insert.includes("\n"))-Number(b.insert.includes("\n")));
 return {start,end:replacementEnd,items:ranked.slice(0,8)};
}
export function signature(source,caret,language){
 const left=source.slice(0,caret), {plain,state}=masked(left);
 if(state==="comment")return null;
 const line=plain.slice(plain.lastIndexOf("\n")+1);
 const tokens=line.match(/[A-Za-z_][\w.]*\??/g)||[];
 if(language==="qsl")return fields.find(x=>x.label===tokens[0])||null;
 // Operation help is more useful than the surrounding ret or if once operands are entered.
 for(let i=tokens.length-1;i>=0;i--){
  const row=expressions.find(x=>x.label===tokens[i])||Object.values(special).flat().find(x=>x.label===tokens[i]);
  if(row&&row.label!=="true"&&row.label!=="false")return row;
 }
 for(let i=tokens.length-1;i>=0;i--){
  const row=catalog.find(x=>x.label===tokens[i]);if(row)return row;
 }
 return null;
}
export function replacement(current,selected){
 const found=selected.select ? selected.insert.indexOf(selected.select) : -1;
 return {text:selected.insert,from:current.start,to:current.end,caret:current.start+(found<0?selected.insert.length:found),selection:found<0?0:selected.select.length};
}

function mount(editor,mode){
 if(!editor||editor.dataset.assist==="on")return;
 editor.dataset.assist="on";
 const lang=document.documentElement.lang.startsWith("ru")?"ru":"en", words=ui[lang];
 const group=editor.closest(".ide-editor-wrap")||editor.parentElement;
 const toolbar=document.createElement("div");toolbar.className="assist-bar";
 const open=document.createElement("button");open.type="button";open.className="quiet assist-trigger";open.textContent=words.complete;open.title=words.use;
 const inline=document.createElement("span");inline.className="assist-inline";inline.title=words.help;
 toolbar.append(open,inline);
 const panel=document.createElement("section");panel.className="assist-panel";panel.hidden=true;
 const list=document.createElement("ul");list.className="assist-options";list.id=editor.id+"-suggestions";list.setAttribute("role","listbox");list.setAttribute("aria-label",words.results);
 const tip=document.createElement("p");tip.className="assist-tip";tip.textContent=words.move;
 const status=document.createElement("span");status.className="assist-sr";status.setAttribute("role","status");
 panel.append(list,tip);group.after(toolbar,panel,status);
 editor.setAttribute("aria-autocomplete","list");
 editor.setAttribute("aria-controls",list.id);
 editor.setAttribute("aria-keyshortcuts","Control+Space");
 open.setAttribute("aria-controls",list.id);
 open.setAttribute("aria-expanded","false");
 let data=null,index=0,composing=false,lastFocused=false;
 const syncSignature=()=>{
   if(document.activeElement!==editor && !lastFocused)return;
   let current=signature(editor.value,editor.selectionStart,mode);
   inline.replaceChildren();
   if(current){
    const code=document.createElement("code");code.textContent=current.signature;
    const explanation=document.createElement("span");explanation.textContent=current[lang];
    inline.append(code,explanation);
   }else inline.textContent=words.use;
 };
 function close(){
  data=null;panel.hidden=true;open.setAttribute("aria-expanded","false");editor.removeAttribute("aria-activedescendant");
 }
 function choose(next){
  if(!data?.items.length)return;
  index=(next+data.items.length)%data.items.length;
  for(const [i,node] of Array.from(list.children).entries()){
   node.setAttribute("aria-selected",String(i===index));
   if(i===index){editor.setAttribute("aria-activedescendant",node.id);node.scrollIntoView({block:"nearest",inline:"nearest"});}
  }
 }
 function accept(i){
  if(!data?.items[i]||editor.selectionStart!==editor.selectionEnd){close();return;}
  const selected=data.items[i], r=replacement(data,selected);
  if(editor.maxLength>=0 && editor.value.length-(r.to-r.from)+r.text.length>editor.maxLength)return;
  close();
  editor.setRangeText(r.text,r.from,r.to,"end");
  editor.focus();editor.setSelectionRange(r.caret,r.caret+r.selection);
  editor.dispatchEvent(new Event("input",{bubbles:true}));
  status.textContent=words.finish+selected.label;
 }
 function show(force){
  if(composing||editor.selectionStart!==editor.selectionEnd){close();return;}
  data=suggestions(editor.value,editor.selectionStart,mode,force);
  if(!data.items.length){close();if(force)status.textContent=words.none;return;}
  list.replaceChildren();
  for(const [i,row] of data.items.entries()){
   const opt=document.createElement("li");opt.id=list.id+"-"+i;opt.setAttribute("role","option");
   const title=document.createElement("code");title.textContent=row.signature;
   const description=document.createElement("span");description.textContent=row[lang];
   opt.append(title,description);opt.addEventListener("pointerdown",e=>e.preventDefault());
   opt.addEventListener("click",()=>accept(i));
   list.append(opt);
  }
  panel.hidden=false;open.setAttribute("aria-expanded","true");status.textContent=words.results+": "+data.items.length;
  index=0;
  const top=list.firstElementChild;
  top.setAttribute("aria-selected","true");editor.setAttribute("aria-activedescendant",top.id);
 }
 open.addEventListener("pointerdown",e=>e.preventDefault());
 open.addEventListener("click",()=>{const visible=!panel.hidden;editor.focus();if(visible)close();else show(true);});
 editor.addEventListener("focus",()=>{lastFocused=true;syncSignature();});
 editor.addEventListener("blur",()=>{lastFocused=false;close();});
 editor.addEventListener("compositionstart",()=>{composing=true;close();});
 editor.addEventListener("compositionend",()=>{composing=false;syncSignature();});
 editor.addEventListener("input",e=>{syncSignature();if(e.isComposing||composing)return;if(e.inputType?.startsWith("insert")&&e.inputType!=="insertFromPaste")show(false);else close();});
 editor.addEventListener("pointerup",()=>{close();syncSignature();});
 editor.addEventListener("keyup",e=>{if(["ArrowLeft","ArrowRight","Home","End","ArrowUp","ArrowDown"].includes(e.key))syncSignature();});
 editor.addEventListener("keydown",e=>{
  if(e.isComposing||composing)return;
  if((e.ctrlKey||e.metaKey)&&e.code==="Space"){e.preventDefault();show(true);return;}
  if((e.ctrlKey||e.metaKey)&&e.key==="Enter"){close();return;}
  if(panel.hidden)return;
  if(e.key==="Escape"){e.preventDefault();e.stopPropagation();close();}
  else if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();choose(index+(e.key==="ArrowDown"?1:-1));}
  else if(e.key==="Enter"||(e.key==="Tab"&&!e.shiftKey)){e.preventDefault();accept(index);}
  else if(["ArrowLeft","ArrowRight","Home","End","Tab"].includes(e.key))close();
 });
 document.addEventListener("arsa:refresh-syntax",()=>{close();syncSignature();});
}
if(typeof document!=="undefined"){
 const start=()=>{mount(document.getElementById("asl-source"),"asl");mount(document.getElementById("qsl-source"),"qsl");};
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
}
