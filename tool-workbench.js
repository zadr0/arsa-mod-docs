/* Tab selection is a view change: input values, canvas and results stay in place. */
(() => {
 'use strict';
 const copy = {
  ru:['К документации','К рабочей области','Тип проверки','Входные данные','Результат','Здесь появится журнал: время, имя, число сообщений в окне и результат проверки.','Здесь появятся только слова и фразы из списка, которые найдены в сообщении.','Здесь появится результат для каждой ссылки в том же порядке, что и во входном списке.'],
  en:['Documentation','Skip to the workspace','Rule type','Input','Result','The event log will show the time, name, message count within the window and the outcome.','Words and phrases from your list that match the message will appear here.','The outcome for each link will appear in the same order as your input.'],
  de:['Zur Dokumentation','Zum Arbeitsbereich','Regeltyp','Eingabe','Ergebnis','Das Protokoll zeigt Uhrzeit, Name, Anzahl der Nachrichten im Zeitfenster und das jeweilige Ergebnis.','Hier erscheinen die Wörter und Ausdrücke aus der Liste, die im Text gefunden wurden.','Die Ergebnisse folgen der Reihenfolge der eingegebenen Links.'],
  es:['Documentación','Ir al espacio de trabajo','Tipo de regla','Entrada','Resultado','El registro mostrará el tiempo, el nombre, los mensajes dentro del intervalo y el resultado.','Aquí aparecerán las palabras y frases de la lista que estén en el mensaje.','Los resultados de los enlaces aparecerán en el mismo orden de entrada.'],
  fr:['Documentation','Aller à l’espace de travail','Type de règle','Entrée','Résultat','Le journal indiquera le temps, le nom, le nombre de messages dans l’intervalle et le résultat.','Les mots et expressions de votre liste trouvés dans le message apparaîtront ici.','Le résultat de chaque lien apparaîtra dans l’ordre de saisie.'],
  'pt-br':['Documentação','Ir para a área de trabalho','Tipo de regra','Entrada','Resultado','O registro mostrará o tempo, o nome, o total de mensagens no intervalo e o resultado.','Aqui aparecerão as palavras e frases da lista encontradas na mensagem.','O resultado de cada link aparecerá na ordem em que foi inserido.']
 };
 const fields=['docs','skip','ruleType','input','result','floodEmpty','wordsEmpty','regexEmpty'];
 const rows=copy[document.documentElement.lang.toLowerCase()]||copy.ru;
 for(const el of document.querySelectorAll('[data-wb] [data-wb-label]')){const i=fields.indexOf(el.dataset.wbLabel);if(i>=0)el.setAttribute('aria-label',rows[i]);}
 for(const el of document.querySelectorAll('[data-wb]')){const i=fields.indexOf(el.dataset.wb);if(i>=0)el.textContent=rows[i];}
 for(const root of document.querySelectorAll('.tool-workbench')){
  const rail=root.querySelector('[data-wb-tabs]');if(!rail)continue;
  const buttons=[...rail.querySelectorAll('button[role=tab]')];
  const panels=buttons.map(b=>document.getElementById(b.getAttribute('aria-controls')));
  if(!panels.length||panels.some(p=>!p||!root.contains(p)))continue;
  function show(i,focus=false){
   for(let j=0;j<buttons.length;j++){
    const on=j===i;
    buttons[j].setAttribute('aria-selected',String(on));buttons[j].tabIndex=on?0:-1;
    panels[j].hidden=!on;
   }
   if(focus)buttons[i].focus();
   root.dispatchEvent(new Event("workbench:panelchange"));
  }
  function fromHash(){
   const key=location.hash.slice(1),el=key&&document.getElementById(key);
   if(!el)return -1;
   return buttons.findIndex((b,i)=>b===el||panels[i].contains(el));
  }
  panels.forEach((p,i)=>{p.setAttribute('role','tabpanel');p.setAttribute('aria-labelledby',buttons[i].id);});
  buttons.forEach((b,i)=>{
   b.addEventListener('click',()=>show(i));
   b.addEventListener('keydown',e=>{
    const n=buttons.length;
    const j=e.key==='ArrowRight'?(i+1)%n:e.key==='ArrowLeft'?(i+n-1)%n:e.key==='Home'?0:e.key==='End'?n-1:-1;
    if(j>=0){e.preventDefault();show(j,true);}
   });
  });
  root.querySelectorAll('[data-wb-open]').forEach(b=>b.addEventListener('click',()=>{
   const i=buttons.findIndex(t=>t.id==='tab-'+b.dataset.wbOpen);
   if(i>=0)show(i,true);
  }));
  rail.hidden=false;show(Math.max(0,fromHash()));
  window.addEventListener('hashchange',()=>{const i=fromHash();if(i>=0)show(i);});
 }
})();
