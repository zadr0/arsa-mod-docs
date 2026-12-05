const get=id=>document.getElementById(id);
const source=get('examples'),trigger=get('examples-button'),popup=get('examples-list'),caption=get('examples-current');
const shell=trigger.closest('.example-picker');
let entries=[],current=0, search='', timer;
function labelText(){
 caption.textContent=source.selectedOptions[0]?.textContent||source.options[0]?.textContent||'';
 for(const [i,item] of entries.entries()) item.option.setAttribute('aria-selected',String(item.value===source.value));
}
function highlight(i, scroll=true){
 if(!entries.length)return;
 current=(i+entries.length)%entries.length;
 for(const [pos,item] of entries.entries())item.option.classList.toggle('is-active',pos===current);
 const target=entries[current].option;
 popup.setAttribute('aria-activedescendant',target.id);
 if(scroll){
  const bounds=popup.getBoundingClientRect(),item=target.getBoundingClientRect();
  if(item.top<bounds.top) popup.scrollTop-=bounds.top-item.top+5;
  else if(item.bottom>bounds.bottom) popup.scrollTop+=item.bottom-bounds.bottom+5;
 }
}
function close(focus=false){
 if(popup.hidden)return;
 popup.hidden=true;trigger.setAttribute('aria-expanded','false');
 popup.removeAttribute('aria-activedescendant');
 if(focus)trigger.focus({preventScroll:true});
}
function choose(i){
 if(!entries[i])return;
 source.value=entries[i].value;
 close(true);
 source.dispatchEvent(new Event('change',{bubbles:true}));
 labelText();
}
function update(){
 close();entries=[];popup.replaceChildren();
 for(const child of source.children){
  const group=child.tagName==='OPTGROUP'?document.createElement('div'):popup;
  if(group!==popup){
   group.setAttribute('role','group');group.setAttribute('aria-label',child.label);
   const title=document.createElement('div');title.className='examples-group';title.setAttribute('aria-hidden','true');title.textContent=child.label;
   group.append(title);popup.append(group);
  }
  for(const native of child.tagName==='OPTGROUP'?child.children:[child]){
   if(!native.value||native.disabled)continue;
   const item=document.createElement('div'),i=entries.length;
   item.id='examples-option-'+i;item.setAttribute('role','option');item.textContent=native.textContent;
   item.addEventListener('pointerenter',()=>highlight(i,false));
   item.addEventListener('pointerdown',e=>e.preventDefault());
   item.addEventListener('click',()=>choose(i));
   entries.push({value:native.value,option:item});group.append(item);
  }
 }
 labelText();
}
function open(last=false){
 if(!entries.length)return;
 popup.hidden=false;trigger.setAttribute('aria-expanded','true');
 const selected=entries.findIndex(item=>item.value===source.value);
 highlight(selected<0?(last?entries.length-1:0):selected);
 popup.focus({preventScroll:true});
}
trigger.addEventListener('click',()=>popup.hidden?open():close(true));
trigger.addEventListener('keydown',e=>{
 if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;
 e.preventDefault();open(e.key==='ArrowUp');
});
popup.addEventListener('keydown',e=>{
 if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close(true);return;}
 if(e.key==='Tab'){close();if(!e.shiftKey)trigger.focus({preventScroll:true});return;}
 if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();choose(current);return;}
 if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){
  e.preventDefault();
  highlight(e.key==='Home'?0:e.key==='End'?entries.length-1:current+(e.key==='ArrowDown'?1:-1));return;
 }
 if(e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
  search+=e.key.toLocaleLowerCase();clearTimeout(timer);timer=setTimeout(()=>{search='';},450);
  const found=entries.findIndex(item=>item.option.textContent.toLocaleLowerCase().startsWith(search));
  if(found>=0){e.preventDefault();highlight(found);}
 }
});
document.addEventListener('pointerdown',e=>{if(!shell.contains(e.target))close();});
document.addEventListener('focusin',e=>{if(!shell.contains(e.target))close();});
document.addEventListener('arsa:examples',update);
document.addEventListener('arsa:examples-selection',labelText);
update();
