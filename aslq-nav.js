(() => {
 'use strict';
 const copy = {
   ru:['Инструменты','Проверка правил','Шаблоны баннеров','К проверке правил'],
   en:['Tools','Rule testing','Banner templates (RU)','Skip to rule testing'],
   de:['Werkzeuge','Regeltest','Banner-Vorlagen (RU)','Zum Regeltest'],
   es:['Herramientas','Prueba de reglas','Plantillas de banners (RU)','Ir a las pruebas'],
   fr:['Outils','Test des règles','Modèles de bannières (RU)','Aller au test des règles'],
   'pt-br':['Ferramentas','Teste de regras','Modelos de banners (RU)','Ir ao teste de regras']
 };
 const param = new URLSearchParams(location.search).get('lang')?.toLowerCase();
 const lang = Object.hasOwn(copy, param ?? '') ? param : 'ru';
 document.documentElement.lang = lang === 'pt-br' ? 'pt-BR' : lang;
 const isRules = location.pathname.endsWith('/rule-test.html');
 if(isRules) document.title = copy[lang][1] + ' · Arsa Mod';
 for(const nav of document.querySelectorAll('[data-tool-label]'))nav.setAttribute('aria-label',copy[lang][0]);
 for(const link of document.querySelectorAll('[data-tool]')){
   const tool=link.dataset.tool;
   if(tool==='rules') link.textContent=copy[lang][1];
   if(tool==='banners') link.textContent=copy[lang][2];
   if(tool===(isRules?'rules':'aslq')) link.setAttribute('aria-current','page');
   if(tool!=='banners'&&lang!=='ru') link.search='?lang='+lang;
 }
 if(isRules) document.querySelector('#home-link').href=lang==='ru'?'docs.html':'docs-'+lang+'.html';
 for(const skip of document.querySelectorAll('[data-tool-skip]'))skip.textContent=copy[lang][3];
})();
