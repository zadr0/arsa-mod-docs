
import { words,flood,urlLines } from "./policy-model.mjs";
const text = {
 ru:["Перетяни разделитель или используй ←/→","Строка","Столбец","Проверка правил","Локальная модель","Пробуй правила на примерах. Это модель для проверки замысла, не копия серверного движка. Ни один запрос не отправляется в Telegram или по введённым ссылкам.","Антифлуд","Слова и фразы","Regexp для ссылок","Тестировать","Лимит сообщений","Окно, с","События (секунда и имя)","По одному событию на строку. Время не убывает. Лимит проверяется отдельно для каждого имени.","Список слов и фраз, по одному на строку","Текст сообщения","Сравниваются целые слова без учёта регистра, знаки препинания разделяют слова.","Шаблон JavaScript RegExp","Цель проверки","Имя хоста","Полный URL","HTTP(S)-ссылки, по одной на строку","До 64 ссылок за тест, без сетевых запросов. Синтаксис RegExp браузера может отличаться от синтаксиса бота.","Лимит превышен","В норме","Совпадений нет","Совпадение","Не совпало","Некорректная ссылка","Недопустимый шаблон","Превышено время проверки","Проверь параметры или формат строки","Диагностика"],
 en:["Drag the divider or use ←/→","Line","Column","Rule bench","Local model","Try rules on sample inputs. This is a design aid, not a copy of the server engine. Nothing is sent to Telegram or to the links you enter.","Rate limit","Words and phrases","URL RegExp","Test","Message limit","Window, s","Events (second and name)","One event per line, sorted by time. The limit is counted separately for each name.","One word or phrase per line","Message text","Whole words are matched case-insensitively; punctuation separates words.","JavaScript RegExp pattern","Match against","Hostname","Full URL","One HTTP(S) link per line","Up to 64 links per run, no network calls. Browser RegExp syntax may differ from the bot.","Limit exceeded","Within limit","No matches","Match","No match","Invalid link","Invalid pattern","Test timed out","Check the limits or line format","Diagnostics"],
 es:["Arrastra el divisor o usa ←/→","Línea","Columna","Banco de reglas","Modelo local","Prueba reglas con ejemplos. Es un modelo, no el motor del servidor. No se envía nada a Telegram ni a los enlaces introducidos.","Antiflood","Palabras y frases","RegExp de URL","Probar","Límite de mensajes","Ventana, s","Eventos (segundo y nombre)","Un evento por línea en orden temporal. El límite se calcula por nombre.","Una palabra o frase por línea","Texto del mensaje","Se comparan palabras completas sin distinguir mayúsculas. La puntuación separa palabras.","Patrón JavaScript RegExp","Comparar con","Nombre de host","URL completa","Un enlace HTTP(S) por línea","Hasta 64 enlaces, sin red. La sintaxis del navegador puede diferir del bot.","Límite superado","Dentro del límite","No hay coincidencias","Coincidencia","Sin coincidencia","Enlace no válido","Patrón no válido","Tiempo agotado","Revisa los límites o el formato","Diagnóstico"],
 de:["Trenner ziehen oder ←/→ verwenden","Zeile","Spalte","Regelprüfstand","Lokales Modell","Regeln mit Beispielen prüfen. Das Modell ersetzt nicht die Server-Engine. Es sendet nichts an Telegram oder an eingegebene Links.","Flutkontrolle","Wörter und Ausdrücke","URL-RegExp","Testen","Nachrichtenlimit","Fenster, s","Ereignisse (Sekunde und Name)","Ein Ereignis pro Zeile, nach Zeit sortiert. Das Limit gilt pro Name.","Ein Wort oder Ausdruck pro Zeile","Nachrichtentext","Ganze Wörter werden ohne Groß-/Kleinschreibung verglichen. Satzzeichen trennen Wörter.","JavaScript-RegExp-Muster","Prüffeld","Hostname","Vollständige URL","Ein HTTP(S)-Link pro Zeile","Bis zu 64 Links ohne Netzaufrufe. Die Browser-Syntax kann vom Bot abweichen.","Limit überschritten","Im Limit","Keine Treffer","Treffer","Kein Treffer","Ungültiger Link","Ungültiges Muster","Zeitlimit erreicht","Grenzen oder Zeilenformat prüfen","Diagnose"],
 fr:["Déplacez le séparateur ou utilisez ←/→","Ligne","Colonne","Banc de règles","Modèle local","Essayez les règles avec des exemples. Ce modèle ne reproduit pas le moteur du serveur. Rien n’est envoyé à Telegram ni aux liens saisis.","Antiflood","Mots et expressions","RegExp d’URL","Tester","Limite de messages","Fenêtre, s","Événements (seconde et nom)","Un événement par ligne, par ordre chronologique. Le calcul se fait par nom.","Un mot ou une expression par ligne","Texte du message","Les mots entiers sont comparés sans tenir compte de la casse. La ponctuation sépare les mots.","Motif JavaScript RegExp","Comparer avec","Nom d’hôte","URL complète","Un lien HTTP(S) par ligne","Jusqu’à 64 liens, sans réseau. La syntaxe du navigateur peut différer de celle du bot.","Limite dépassée","Sous la limite","Aucune correspondance","Correspondance","Aucune correspondance","Lien invalide","Motif invalide","Délai dépassé","Vérifiez les limites ou le format","Diagnostic"],
 "pt-br":["Arraste o divisor ou use ←/→","Linha","Coluna","Bancada de regras","Modelo local","Teste regras com exemplos. O modelo não é o motor do servidor. Nada é enviado ao Telegram ou aos links informados.","Antiflood","Palavras e frases","RegExp de URL","Testar","Limite de mensagens","Janela, s","Eventos (segundo e nome)","Um evento por linha, em ordem de horário. O limite é contado por nome.","Uma palavra ou frase por linha","Texto da mensagem","A comparação usa palavras inteiras sem diferenciar maiúsculas. A pontuação separa palavras.","Padrão JavaScript RegExp","Comparar com","Nome do host","URL completa","Um link HTTP(S) por linha","Até 64 links por teste, sem rede. A sintaxe do navegador pode diferir da do bot.","Limite excedido","Dentro do limite","Sem resultados","Encontrado","Não encontrado","Link inválido","Padrão inválido","Tempo esgotado","Verifique os limites ou o formato","Diagnóstico"]
};
const locale=document.documentElement.lang.toLowerCase();
const t=(i)=>(text[locale]||text.en)[i];
const by=id=>document.getElementById(id);
for(const el of document.querySelectorAll("[data-ide]"))el.textContent=t(Number(el.dataset.ide));
const editors = ["asl","qsl"].map(mode=>({editor:by(mode+"-source"),lines:by(mode+"-lines"),caret:by(mode+"-caret"),panel:by(mode+"-panel")})).filter(item=>item.editor&&item.lines&&item.caret&&item.panel);
let currentDiagnostic=null;
function paint(item){
 const {editor,lines,caret,panel}=item;
 const all=editor.value.split("\n");
 const viewport=all.map((_,i)=>{
   if(currentDiagnostic?.editor===editor && currentDiagnostic?.line===i+1){
     const span=document.createElement("span");span.textContent=String(i+1);span.className="has-error";return span;
   }
   const span=document.createElement("span");span.textContent=String(i+1);return span;
 });
 lines.replaceChildren(...viewport);lines.scrollTop=editor.scrollTop;
 const prefix=editor.value.slice(0,editor.selectionStart).split("\n");
 caret.textContent=t(1)+" "+prefix.length+" · "+t(2)+" "+(Array.from(prefix.at(-1)).length+1);
 panel.classList.toggle("ide-error-line",currentDiagnostic?.editor===editor);
}
for(const item of editors){
 const {editor,lines}=item;
 editor.addEventListener("scroll",()=>{lines.scrollTop=editor.scrollTop;},{passive:true});
 for(const event of ["keyup","pointerup","select","focus"])editor.addEventListener(event,()=>paint(item));
 editor.addEventListener("input",()=>{if(currentDiagnostic?.editor===editor)currentDiagnostic=null;paint(item);});
}
document.addEventListener("arsa:refresh-syntax",()=>editors.forEach(paint));
document.addEventListener("arsa:diagnostic",e=>{currentDiagnostic=e.detail;editors.forEach(paint);});
editors.forEach(paint);
function listen(id,cb){
 const form=by(id); if(!form)return; const result=form.querySelector("output");
 form.addEventListener("submit",async e=>{e.preventDefault();if(form.ariaBusy==="true")return;const data=new FormData(form);form.ariaBusy="true";try{result.textContent=await cb(data);}catch(err){result.textContent=err.kind==="timeout"?t(30):err.kind==="pattern"?t(29):t(31)+(/^\d+$/.test(err.message)?" · "+t(1)+" "+err.message:"");}finally{form.ariaBusy="false";result.hidden=false;}});
}
listen("test-flood",data=>{const rows=flood(data.get("events").slice(0,4096),Number(data.get("limit")),Number(data.get("window")));return rows.map(r=>r.time+"s  "+r.sender+"  "+r.count+"  "+t(r.exceeded?23:24)).join("\n")||t(25);});
listen("test-words",data=>words(data.get("message").slice(0,4096),data.get("phrases").slice(0,4096)).join("\n")||t(25));
listen("test-regex",async data=>{
 const pattern=data.get("pattern");
 if(!pattern||pattern.length>256)throw {kind:"pattern"};
 const rows=urlLines(data.get("urls").slice(0,8192));
 if(!rows.length)return t(25);
 const host=data.get("target")==="host";
 const output=await new Promise((resolve,reject)=>{
   const worker=new Worker("policy-regex-worker.js");
   const timeout=setTimeout(()=>{worker.terminate();reject({kind:"timeout"});},350);
   worker.onmessage=({data})=>{clearTimeout(timeout);worker.terminate();data.error?reject({kind:"pattern"}):resolve(data.matches);};
   worker.onerror=()=>{clearTimeout(timeout);worker.terminate();reject({kind:"pattern"});};
   worker.postMessage({pattern, urls:rows.map(({url})=>url?host?url.hostname:url.href:null)});
 });
 return output.map((match,i)=>String(i+1)+". "+t(match===null?28:match?26:27)).join("\n");
});

