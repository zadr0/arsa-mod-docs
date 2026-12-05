(() => {
 'use strict';
 const surface = document.querySelector('[data-circuit]');
 if (!surface) return;
 const pick = sel => surface.querySelector(sel);
 const all = sel => [...surface.querySelectorAll(sel)];
 const {packs,shapes,text}=JSON.parse(pick('[data-circuit-data]').textContent);
 const media = matchMedia('(prefers-reduced-motion: reduce)');
 const modes=all('[data-circuit-mode]'),cases=all('[data-circuit-case]'),cards=all('[data-circuit-step-card]');
 const play=pick('[data-circuit-play]'),step=pick('[data-circuit-next]'),reset=pick('[data-circuit-reset]');
 const live=pick('[data-circuit-status]'),index=pick('[data-circuit-index]');
 const pulse=pick('[data-circuit-pulse]'),feeder=pick('[data-circuit-pulse-aux]');
 const incoming=pick('[data-circuit-wire="in"]'), auxiliary=pick('[data-circuit-wire="aux"]');
 const inkIn=pick('[data-circuit-ink="in"]'),inkOut=pick('[data-circuit-ink="out"]');
 const outs=[0,1].map(i=>pick('[data-circuit-wire="out'+i+'"]'));
 const ports=Object.fromEntries(['in','hub','aux','out0','out1'].map(name=>[name,pick('[data-circuit-port="'+name+'"]')]));
 const labels=all('[data-circuit-exit-label]');
 let route=0,branch=0,progress=0,previousStamp=null,playing=false,frame=0,cached={},drawn='';
 const smooth=x=>x*x*(3-2*x);
 const clamp=x=>Math.min(1,Math.max(0,x));
 function status(){
  const at=Math.min(2,Math.floor(progress+0.0001));
  const phase=playing?'playing':progress>=2?'done':progress>0?'paused':'ready';
  const key=phase+'-'+at;
  if(key===drawn)return;
  drawn=key;surface.dataset.phase=phase;
  if (play) play.querySelector('span').textContent=playing?text.pause:progress>=2?text.replay:progress>0?text.resume:text.start;
  play.setAttribute('aria-pressed',String(playing));
  cards.forEach((el,i)=>{
   el.dataset.current=String(i===at);
   if(i===at)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');
  });
  const prefix=phase==='ready'?text.ready:phase==='playing'?text.running:phase==='done'?text.done:text.pause;
  live.textContent=prefix+' · '+text.stage+' '+(at+1)+'/3';
  index.replaceChildren(document.createTextNode('0'+(at+1)+' '),indexSeparator(),document.createTextNode(' 03'));
 }
 function indexSeparator(){const el=document.createElement('span');el.textContent='/';return el;}
 function track(path,portion,art){
  const x=clamp(portion)*path.size;
  art.setAttribute('stroke-dasharray',Math.max(.001,x).toFixed(2)+' '+(path.size+1).toFixed(2));
  art.setAttribute('opacity',portion>0?'1':'0');
 }
 function move(path,fraction,el){
  const p=path.el.getPointAtLength(path.size*clamp(fraction));
  el.setAttribute('transform','translate('+p.x.toFixed(2)+' '+p.y.toFixed(2)+')');
 }
 function lit(name,on){const el=ports[name],v=String(on);if(el.dataset.lit!==v)el.dataset.lit=v;}
 function paint(){
  const one=smooth(clamp(progress)),two=smooth(clamp(progress-1));
  track(cached.in,one,inkIn);track(cached.out,two,inkOut);
  pulse.setAttribute('opacity',progress>0&&progress<2?'1':'0');
  if(progress>0&&progress<2)move(progress>1?cached.out:cached.in,progress>1?two:one,pulse);
  const auxActive=cached.aux&&progress>0&&progress<1;
  feeder.setAttribute('opacity',auxActive?'1':'0');
  if(auxActive)move(cached.aux,route===2?one*.82:one,feeder);
  lit('in',true);lit('aux',!!cached.aux&&progress<1&&progress>0);lit('hub',progress>=1);
  lit('out0',branch===0&&progress>=2);lit('out1',branch===1&&progress>=2);
  status();
 }
 function stop(){playing=false;previousStamp=null;if(frame)cancelAnimationFrame(frame);frame=0;}
 function select(mode,name){
  stop();route=mode;branch=name;progress=0;drawn='';
  const own=packs[route],shape=shapes[own.key];
  surface.dataset.route=own.key;
  modes.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===route)));
  cases.forEach((el,i)=>{el.textContent=own.names[i];el.setAttribute('aria-pressed',String(i===branch));});
  function transform(port,p){port.setAttribute('transform','translate('+p.join(' ')+')');}
  transform(ports.in,shape.startPt);transform(ports.hub,shape.enginePt);
  ports.aux.setAttribute('opacity',shape.aux?'1':'0');
  if(shape.aux){auxiliary.setAttribute('d',shape.aux);transform(ports.aux,shape.auxPt);}
  auxiliary.setAttribute('opacity',shape.aux?'1':'0');
  pick('[data-circuit-icon="in"]').setAttribute('d',own.icons[0]);
  pick('[data-circuit-icon="hub"]').setAttribute('d',own.icons[1]);
  pick('[data-circuit-icon="aux"]').setAttribute('d',route===1?own.icons[1]:own.icons[0]);
  incoming.setAttribute('d',shape.start);inkIn.setAttribute('d',shape.start);inkOut.setAttribute('d',shape.paths[branch]);
  outs.forEach((el,i)=>{
   el.setAttribute('d',shape.paths[i]);el.dataset.selected=String(i===branch);
   const port=ports['out'+i],point=shape.outPts[i];
   transform(port,point);port.dataset.case=i;port.dataset.faint=String(i!==branch);
   pick('[data-circuit-icon="out'+i+'"]').setAttribute('d',own.ends[i]);
   labels[i].textContent=own.steps[i][2][0];labels[i].setAttribute('x',point[0]);labels[i].setAttribute('y',point[1]+37);
   labels[i].dataset.active=String(i===branch);
  });
  const path=el=>({el,size:el.getTotalLength()});
  cached={in:path(incoming),out:path(outs[branch]),aux:shape.aux?path(auxiliary):null};
  cards.forEach((el,i)=>{
   el.querySelector('strong').textContent=own.steps[branch][i][0];
   el.querySelector('.cc-stage-description').textContent=own.steps[branch][i][1];
  });
  paint();
 }
 function tick(time){
  if(!playing)return;
  if(previousStamp!==null)progress=Math.min(2,progress+Math.min(64,time-previousStamp)/1040);
  previousStamp=time;
  if(progress>=2)stop();
  paint();if(playing)frame=requestAnimationFrame(tick);
 }
 function advance(){
  stop();progress=progress>=2?0:Math.min(2,Math.floor(progress+.0001)+1);paint();
 }
 play.addEventListener('click',()=>{
  if(playing){stop();paint();return;}
  if(media.matches){advance();return;}
  if(progress>=2)progress=0;
  playing=true;paint();frame=requestAnimationFrame(tick);
 });
 step.addEventListener('click',advance);
 reset.addEventListener('click',()=>{stop();progress=0;paint();});
 modes.forEach((el,i)=>el.addEventListener('click',()=>select(i,0)));
 cases.forEach((el,i)=>el.addEventListener('click',()=>select(route,i)));
 document.addEventListener('visibilitychange',()=>{if(playing&&document.hidden){stop();paint();}});
 media.addEventListener?.('change',()=>{if(playing&&media.matches){stop();paint();}});
 select(0,0);
})();
