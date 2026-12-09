/* Tool chrome and optional floating windows. The workbench never moves inputs
   between forms, serialises documents, or touches the ASL/QSL engines. */
(() => {
 'use strict';
 const all={
  ru:['Справка','Настройки группы','Справочник ASL','Свободные окна','Сбросить расположение','Переместить окно','Положение окна','Перетащи за ручку, используй стрелки или выбери угол. Shift со стрелкой переносит окно к краю.','Слева сверху','Справа сверху','Слева снизу','Справа снизу','Закрыть','Панели расположены по умолчанию.','Окно перемещено.'],
  en:['Help','Group settings','ASL reference','Free windows','Reset window positions','Move window','Window position','Drag the handle, use arrow keys, or pick a corner. Shift and an arrow move to the edge.','Top left','Top right','Bottom left','Bottom right','Close','Window positions reset.','Window moved.'],
  de:['Hilfe','Gruppeneinstellungen','ASL-Referenz','Freie Fenster','Fensterpositionen zurücksetzen','Fenster verschieben','Fensterposition','Am Griff ziehen, Pfeiltasten verwenden oder eine Ecke wählen. Mit Umschalt und Pfeil geht es zum Rand.','Oben links','Oben rechts','Unten links','Unten rechts','Schließen','Fensterpositionen zurückgesetzt.','Fenster verschoben.'],
  es:['Ayuda','Ajustes del grupo','Referencia de ASL','Ventanas libres','Restablecer posiciones','Mover ventana','Posición de la ventana','Arrastra el asa, usa las flechas o elige una esquina. Mayús y una flecha llevan la ventana al borde.','Arriba a la izquierda','Arriba a la derecha','Abajo a la izquierda','Abajo a la derecha','Cerrar','Posiciones restablecidas.','Ventana movida.'],
  fr:['Aide','Réglages du groupe','Référence ASL','Fenêtres libres','Réinitialiser les positions','Déplacer la fenêtre','Position de la fenêtre','Faites glisser la poignée, utilisez les flèches ou choisissez un coin. Maj et une flèche placent la fenêtre au bord.','En haut à gauche','En haut à droite','En bas à gauche','En bas à droite','Fermer','Positions réinitialisées.','Fenêtre déplacée.'],
  'pt-br':['Ajuda','Configurações do grupo','Referência de ASL','Janelas livres','Redefinir posições','Mover janela','Posição da janela','Arraste a alça, use as setas ou escolha um canto. Shift e uma seta movem a janela até a borda.','Superior esquerdo','Superior direito','Inferior esquerdo','Inferior direito','Fechar','Posições redefinidas.','Janela movida.']
 };
 const lang=document.documentElement.lang.toLowerCase(),t=all[lang]||all.ru;
 const mast=document.querySelector('.tool-header');
 if(mast){
  const sync=()=>document.documentElement.style.setProperty('--tool-head-height',mast.getBoundingClientRect().height+'px');
  sync();if(typeof ResizeObserver==='function')new ResizeObserver(sync).observe(mast);else window.addEventListener('resize',sync,{passive:true})
 }
 const summary=document.querySelector('.tool-context summary'),context=summary?.parentElement;
 if(summary){
  summary.querySelector('[data-ui-help]').textContent=t[0];summary.title=t[0];
  const link=context.querySelector('[data-ui-guide]'),id=link?.dataset.uiGuide;
  if(link&&id!=='banner-guide'){link.firstChild.textContent=(id==='settings'?t[1]:t[2])+' ';link.href=(lang==='ru'?'docs.html':'docs-'+(all[lang]?lang:'en')+'.html')+'#'+id}
  document.addEventListener('pointerdown',e=>{if(context.open&&!context.contains(e.target))context.open=false});
  context.addEventListener('keydown',e=>{if(context.open&&e.key==='Escape'){context.open=false;summary.focus();e.preventDefault()}});
 }
 const root=document.querySelector('.tool-workbench')||document.querySelector('.aslq-ui #bench');if(!root)return;
 const aslq=root.id==='bench',nativeReset=aslq?root.querySelector('#layout-reset'):null;
 const rail=root.querySelector(aslq?'.workspace-toolbar':'.tool-rail');if(!rail)return;
 const icons={windows:'<rect x="2" y="4" width="12" height="10" rx="1.5"/><path d="M6 4V2h12v10h-4"/>',reset:'<path d="M4 8a6 6 0 1 1 0 5M4 4v4h4"/>',grip:'<path d="M10 2v16M2 10h16M7 5l3-3 3 3M7 15l3 3 3-3M5 7l-3 3 3 3m10-6 3 3-3 3"/>'};
 function svg(shape){return '<svg aria-hidden="true" viewBox="0 0 20 20" fill="none">'+shape+'</svg>'}
 function node(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n}
 function button(cls){const b=node('button',cls);b.type='button';return b}
 const tool=aslq?'aslq':root.id==='rule-bench'?'rules':'banner';
 const key='arsa.workbench.windows.v1.'+tool;
 const defaults=()=>aslq?[[0,0],[1,0],[1,1]]:[[0,0],[1,0]];
 const bound=(v,min,max)=>Math.max(min,Math.min(max,v));
 const unit=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=1;
 let enabled=false,points=defaults();
 try{const a=JSON.parse(localStorage.getItem(key));if(a&&a.v===1&&typeof a.free==='boolean'&&Array.isArray(a.points)&&a.points.length===(aslq?3:2)&&a.points.every(p=>Array.isArray(p)&&p.length===2&&p.every(unit))){points=a.points;enabled=a.free}}catch{}
 const save=()=>{try{localStorage.setItem(key,JSON.stringify({v:1,free:enabled,points}))}catch{}};
 const media=matchMedia('(min-width:850px)'),tools=node('div','desk-tools'),toggle=button('desk-toggle'),reset=button('desk-reset');
 toggle.innerHTML=svg(icons.windows);toggle.append(node('span','',t[3]));toggle.title=t[3];
 reset.innerHTML=svg(icons.reset);reset.setAttribute('aria-label',t[4]);reset.title=t[4];tools.append(toggle,reset);rail.append(tools);
 const status=node('div','sr desk-sr');status.setAttribute('role','status');root.append(status);
 const dialog=node('dialog','desk-dialog'),dialogHead=node('header'),he=node('h2','',t[6]),ex=button('desk-close');
 he.id='desk-dialog-title';ex.textContent='×';ex.setAttribute('aria-label',t[12]);dialogHead.append(he,ex);
 const note=node('p','',t[7]);note.id='desk-dialog-note';dialog.setAttribute('aria-labelledby',he.id);dialog.setAttribute('aria-describedby',note.id);
 const choices=node('div','desk-choices');dialog.append(dialogHead,note,choices);document.body.append(dialog);
 const tips=node('span','sr desk-sr',t[7]);tips.id='desk-drag-instructions';root.append(tips);
 const corners=[[0,0],[1,0],[0,1],[1,1]];
 const arrows=['M15 15 5 5m0 7V5h7','M5 15 15 5M8 5h7v7','M15 5 5 15m0-7v7h7','M5 5l10 10m-7 0h7V8'];
 let choosing=null,drag=null,suppress=null,frame=0,active=null,wide=null;
 const stages=[...root.querySelectorAll(aslq?'#workspace-grid':'.tool-columns')].map(stage=>{
  const win=aslq?['editor','result','trace'].map(k=>stage.querySelector('[data-pane="'+k+'"]')):[stage.querySelector(':scope>.tool-input'),stage.querySelector(':scope>.tool-output')];
  if(win.some(w=>!w))return null;
  stage.classList.add('desk-stage');const group={stage,win,metrics:null};
  for(let i=0;i<win.length;i++){
   const w=win[i];w.classList.add('desk-window');w.dataset.window=aslq?w.dataset.pane:i?'output':'input';
   for(const h of w.querySelectorAll(aslq?'.dock-heading>h3':'.tool-pane>h2,.tool-pane>.tool-row-head>h2')){
    let head=h.parentElement;
    if(aslq){/* Native dock headings and handlers are kept intact. */}
    else if(head.classList.contains('tool-row-head')){head.classList.remove('tool-row-head');head.classList.add('desk-heading')}
    else{head=node('header','desk-heading');h.before(head);head.append(h)}
    const grip=button('desk-grip');grip.innerHTML=svg(icons.grip);grip.hidden=true;
    grip.setAttribute('aria-haspopup','dialog');grip.setAttribute('aria-describedby',tips.id);
    head.prepend(grip);
    function name(){const label=t[5]+': '+h.textContent.trim();grip.title=label;grip.setAttribute('aria-label',label)}
    name();
    grip.addEventListener('pointerdown',e=>start(e,i,group,grip));
    grip.addEventListener('pointermove',e=>move(e,grip));
    grip.addEventListener('pointerup',e=>finish(e,grip,false));
    grip.addEventListener('pointercancel',e=>finish(e,grip,true));
    grip.addEventListener('lostpointercapture',e=>finish(e,grip,true));
    grip.addEventListener('click',e=>{
     if(!live())return;
     if(suppress===grip&&e.detail!==0){suppress=null;return}
     suppress=null;choosing={i,group,grip};he.textContent=t[6]+' · '+h.textContent.trim();
     if(!dialog.open)dialog.showModal();
    });
    grip.addEventListener('keydown',e=>{
     if(e.key==='Escape'&&drag){finish(e,grip,true);return}
     const v=({ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]})[e.key];if(!v||!live())return;
     const m=group.metrics;if(!m)return;e.preventDefault();const p=coords(i,m),lim=box(i,m).max;
     for(let k=0;k<2;k++)if(v[k])p[k]=e.shiftKey?(v[k]>0?lim[k]:0):bound(p[k]+v[k]*16,0,lim[k]);
     place(group,i,p);save();status.textContent=t[14];
    });
   }
  }
  return group;
 }).filter(Boolean);
 if(!stages.length){tools.remove();dialog.remove();return}
 function live(){return enabled&&media.matches}
 function resized(){if(wide!==media.matches)observeState();else schedule()}
 const resize=typeof ResizeObserver==='function'?new ResizeObserver(resized):null;
 for(const g of stages)resize?.observe(g.stage);
 function observeState(){
  wide=media.matches;
  active=stages.find(g=>!g.stage.closest('[hidden]'))||null;
  for(const g of stages){
   g.stage.toggleAttribute('data-free',live());
   for(const b of g.stage.querySelectorAll('.desk-grip')){
    if(aslq)b.parentElement.classList.toggle('desk-heading',live());
    const h=b.parentElement.querySelector('h2,h3');b.setAttribute('aria-label',t[5]+': '+h.textContent.trim());b.title=b.getAttribute('aria-label');b.hidden=!live();
   }
  }
  tools.hidden=!media.matches;tips.hidden=!live();toggle.setAttribute('aria-pressed',String(live()));reset.disabled=!live()&&!aslq;
  if(aslq){const label=live()?t[4]:(nativeReset.title||nativeReset.textContent.trim());reset.title=label;reset.setAttribute('aria-label',label)}
  if(!live()){if(drag)finish(null,drag.grip,true);if(dialog.open)dialog.close()}
  schedule()
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;layout()})}
 function box(i,m){return m.boxes?m.boxes[i]:m}
 function coords(i,m){const max=box(i,m).max;return points[i].map((v,k)=>Math.round(v*max[k]))}
 function setCoords(i,p,m){const max=box(i,m).max;points[i]=[0,1].map(k=>max[k]?bound(p[k]/max[k],0,1):0)}
 function paint(g,i,p){const w=g.win[i];w.style.setProperty('--desk-x',(g.metrics.pad+p[0])+'px');w.style.setProperty('--desk-y',(g.metrics.pad+p[1])+'px')}
 function front(g,i){g.win.forEach((w,j)=>w.classList.toggle('is-front',i===j))}
 function layout(){
  if(!live()||!active||!active.stage.isConnected||drag)return;
  const el=active.stage,W=el.clientWidth,H=el.clientHeight;if(!W||!H)return;
  if(aslq){
   const pad=10,gap=10,room=[W-2*pad,H-2*pad];
   const boxes=[[.53,.79],[.44,.445],[.44,.445]].map((ratio,i)=>{
    const size=room.map((n,k)=>Math.floor((n-gap)*ratio[k])),w=active.win[i];
    w.style.setProperty('--desk-width',size[0]+'px');w.style.setProperty('--desk-height',size[1]+'px');
    return {size,max:room.map((n,k)=>n-size[k])}
   });
   const m=active.metrics={pad,gap,boxes};place(active,0,coords(0,m),false);return
  }
  const pad=10,gap=10,w=Math.floor((W-2*pad-gap)*.47),h=Math.floor((H-2*pad-gap)*.49);
  const m=active.metrics={pad,gap,size:[w,h],max:[W-w-pad*2,H-h-pad*2]};
  el.style.setProperty('--desk-width',w+'px');el.style.setProperty('--desk-height',h+'px');
  place(active,0,coords(0,m),false)
 }
 /* Resolve rectangle overlap only on release. Try each separating axis and
    direction, preferring to keep the actively placed window exactly where
    requested. Two half-size windows fit along either axis by construction. */
 function place(g,i,target,makeFront=true){
  const m=g.metrics;if(!m)return;if(m.boxes){placeThree(g,i,target,makeFront);return}const j=1-i;
  let a=target.map((v,k)=>bound(v,0,m.max[k])),b=coords(j,m);
  if(a.every((v,k)=>Math.abs(v-b[k])<m.size[k]+m.gap)){
   let best=null;
   for(let k=0;k<2;k++)for(const sign of [-1,1]){
    const sep=m.size[k]+m.gap,M=m.max[k];if(M<sep)continue;
    const ac=k===0?a[0]:a[1],bc=b[k];
    const av=sign>0?bound(ac,0,M-sep):bound(ac,sep,M);
    const bv=sign>0?bound(bc,av+sep,M):bound(bc,0,av-sep);
    const da=Math.abs(av-ac),db=Math.abs(bv-bc);
    if(!best||da<best.da||(da===best.da&&db<best.db))best={k,av,bv,da,db}
   }
   if(best){a[best.k]=best.av;b[best.k]=best.bv}
  }
  setCoords(i,a,m);setCoords(j,b,m);paint(g,i,a);paint(g,j,b);if(makeFront)front(g,i)
 }

 /* Three variable-size windows: keep the chosen point if possible, then minimize
    disturbance to the other panes. Candidate coordinates are obstacle edges or
    the stage boundaries, never a pixel grid; the small search is only on release. */
 function placeThree(g,i,target,makeFront){
  const m=g.metrics,old=g.win.map((_,k)=>coords(k,m)),b=m.boxes,gap=m.gap;
  const peers=[0,1,2].filter(j=>j!==i),desired=target.map((v,k)=>bound(v,0,b[i].max[k]));
  const apart=(a,pa,c,pc)=>[0,1].some(k=>pa[k]+b[a].size[k]+gap<=pc[k]||pc[k]+b[c].size[k]+gap<=pa[k]);
  const distance=(a,c)=>(a[0]-c[0])**2+(a[1]-c[1])**2;
  const coordsFor=(id,wanted,obs)=>{
   const axes=[0,1].map(k=>{
    const values=[wanted[k],0,b[id].max[k]];
    for(const [j,p] of obs)values.push(p[k]-b[id].size[k]-gap,p[k]+b[j].size[k]+gap);
    return [...new Set(values.map(n=>bound(n,0,b[id].max[k])))];
   });
   return axes[0].flatMap(x=>axes[1].map(y=>[x,y])).sort((a,c)=>distance(a,wanted)-distance(c,wanted))
  };
  let best=null,bestA=Infinity,bestP=Infinity;
  const initial=old.map(p=>p.slice());initial[i]=desired;
  if(apart(i,desired,peers[0],old[peers[0]])&&apart(i,desired,peers[1],old[peers[1]])&&apart(peers[0],old[peers[0]],peers[1],old[peers[1]])){best=initial}
  else {
   const anchors=peers.flatMap(j=>[[j,old[j]],[j,[0,0]],[j,b[j].max]]);
   for(const first of coordsFor(i,desired,anchors)){
    const ac=distance(first,desired);if(ac>bestA)break;
    for(const [j,k] of [peers,[peers[1],peers[0]]]){
     for(const second of coordsFor(j,old[j],[[i,first]])){
      const sc=distance(second,old[j]);if(ac===bestA&&sc>=bestP)break;
      if(!apart(i,first,j,second))continue;
      for(const third of coordsFor(k,old[k],[[i,first],[j,second]])){
       if(!apart(i,first,k,third)||!apart(j,second,k,third))continue;
       const pc=sc+distance(third,old[k]);if(ac<bestA||pc<bestP){bestA=ac;bestP=pc;best=[];best[i]=first;best[j]=second;best[k]=third}break;
      }
     }
    }
   }
  }
  // Guaranteed fitting corner layout even if fonts change or rounded CSS geometry differs.
  if(!best)best=defaults().map((p,n)=>p.map((v,k)=>v*b[n].max[k]));
  for(let j=0;j<3;j++){setCoords(j,best[j],m);paint(g,j,best[j])}if(makeFront)front(g,i)
 }
 function start(e,i,g,grip){
  if(!live()||!g.metrics||!e.isPrimary||e.button!==0||drag)return;suppress=null;
  if(e.pointerType==='mouse')grip.focus({preventScroll:true});
  drag={i,g,grip,id:e.pointerId,x:e.clientX,y:e.clientY,orig:coords(i,g.metrics),candidate:null,moved:false};
  try{grip.setPointerCapture(e.pointerId)}catch{}
 }
 function move(e,grip){
  const d=drag;if(!d||d.grip!==grip||e.pointerId!==d.id)return;
  const dx=e.clientX-d.x,dy=e.clientY-d.y;
  if(!d.moved&&Math.hypot(dx,dy)<4)return;
  if(!d.moved){d.moved=true;d.g.win[d.i].classList.add('is-dragging');front(d.g,d.i)}
  d.candidate=[dx,dy].map((v,k)=>bound(d.orig[k]+v,0,box(d.i,d.g.metrics).max[k]));
  paint(d.g,d.i,d.candidate)
 }
 function finish(e,grip,cancel){
  const d=drag;if(!d||d.grip!==grip||e?.pointerId!==undefined&&e.pointerId!==d.id)return;drag=null;
  try{if(grip.hasPointerCapture(d.id))grip.releasePointerCapture(d.id)}catch{}
  d.g.win[d.i].classList.remove('is-dragging');
  if(d.moved){
   if(cancel)paint(d.g,d.i,d.orig);else{
    const m=d.g.metrics,lim=box(d.i,m).max,p=d.candidate.map((v,k)=>v<14?0:lim[k]-v<14?lim[k]:v);
    place(d.g,d.i,p);save();status.textContent=t[14]
   }suppress=grip
  }
  schedule()
 }
 corners.forEach((corner,j)=>{
  const b=button('');b.innerHTML=svg('<path d="'+arrows[j]+'"/>');b.append(node('span','',t[8+j]));choices.append(b);
  b.addEventListener('click',()=>{if(choosing){const {i,group}=choosing;if(group.metrics){place(group,i,corner.map((v,k)=>v*box(i,group.metrics).max[k]));save();status.textContent=t[14]}}dialog.close()})
 });
 ex.addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
 dialog.addEventListener('close',()=>{const b=choosing?.grip;choosing=null;if(live()&&b&&!b.hidden)b.focus({preventScroll:true})});
 toggle.addEventListener('click',()=>{enabled=!enabled;observeState();save()});
 reset.addEventListener('click',()=>{if(aslq&&!live()){nativeReset.click();return}points=defaults();if(active){active.win.forEach(w=>{w.scrollTop=0;w.classList.remove('is-front')});layout()}save();status.textContent=t[13]});
 root.addEventListener('workbench:panelchange',observeState);
 media.addEventListener('change',observeState);window.addEventListener('resize',resized,{passive:true});
 observeState();
 if(aslq)requestAnimationFrame(observeState);
})();
