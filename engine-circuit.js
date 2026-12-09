(() => {
 'use strict';
 const surface = document.querySelector('[data-circuit]');
 if (!surface) return;
 const pick = sel => surface.querySelector(sel);
 const all = sel => [...surface.querySelectorAll(sel)];
 const {packs,text}=JSON.parse(pick('[data-circuit-data]').textContent);
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 const modes=all('[data-circuit-mode]'),scenario=pick('[data-circuit-case-select]'),cards=all('[data-circuit-step-card]');
 if(!scenario)return; // A cached reader may still contain the previous controls.
 const play=pick('[data-circuit-play]'),step=pick('[data-circuit-next]'),reset=pick('[data-circuit-reset]');
 const live=pick('[data-circuit-status]');
 let route=0,branch=0,progress=0,previous=null,playing=false,frame=0,drawn='';
 const clamp=x=>Math.min(1,Math.max(0,x));
 function paint(){
  cards.slice(0,2).forEach((el,i)=>el.style.setProperty('--travel',clamp(progress-i)));
  const at=Math.min(2,Math.floor(progress));
  const phase=playing?'playing':progress>=2?'done':progress>0?'paused':'ready';
  const key=phase+'-'+at;
  if(key===drawn)return;
  drawn=key;
  surface.dataset.phase=phase;
  const action=playing?text.pause:progress>=2?text.replay:progress>0?text.resume:text.start;
  play.querySelector('span').textContent=action;
  play.setAttribute('aria-label',action);play.title=action;
  cards.forEach((el,i)=>{
   el.dataset.current=String(i===at);el.dataset.visited=String(i<at);
   if(i===at)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');
  });
  const prefix=phase==='ready'?text.ready:phase==='playing'?text.running:phase==='done'?text.done:text.pause;
  reset.disabled=phase==='ready';
  live.replaceChildren();
  const spoken=document.createElement('span');spoken.className='visually-hidden';spoken.textContent=prefix+' · '+text.stage+' ';
  live.append(spoken,document.createTextNode((at+1)+' / 3'));
 }
 function stop(){playing=false;previous=null;if(frame)cancelAnimationFrame(frame);frame=0;}
 function select(mode,name){
  stop();route=mode;branch=name;progress=0;drawn='';
  const own=packs[route];
  surface.dataset.route=own.key;surface.dataset.branch=String(branch);
  modes.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===route)));
  Array.from(scenario.options).forEach((option,i)=>{option.textContent=own.names[i];});
  scenario.selectedIndex=branch;
  cards.forEach((el,i)=>{
   el.querySelector('path').setAttribute('d',i===2?own.ends[branch]:own.icons[i]);
   el.querySelector('strong').textContent=own.steps[branch][i][0];
   el.querySelector('.cc-stage-description').textContent=own.steps[branch][i][1];
  });
  paint();
 }
 function tick(time){
  if(!playing)return;
  if(previous!==null)progress=Math.min(2,progress+Math.min(64,time-previous)/850);
  previous=time;
  if(progress>=2)stop();
  paint();if(playing)frame=requestAnimationFrame(tick);
 }
 function advance(){stop();progress=progress>=2?0:Math.min(2,Math.floor(progress)+1);paint();}
 play.addEventListener('click',()=>{
  if(playing){stop();paint();return;}
  if(media.matches){advance();return;}
  if(progress>=2)progress=0;
  playing=true;paint();frame=requestAnimationFrame(tick);
 });
 step.addEventListener('click',advance);
 reset.addEventListener('click',()=>{stop();progress=0;paint();});
 modes.forEach((el,i)=>el.addEventListener('click',()=>select(i,0)));
 scenario.addEventListener('change',()=>select(route,scenario.selectedIndex));
 document.addEventListener('visibilitychange',()=>{if(playing&&document.hidden){stop();paint();}});
 media.addEventListener?.('change',()=>{if(playing&&media.matches){stop();paint();}});
 select(0,0);
})();
