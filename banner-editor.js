"use strict";
(() => {
  const $ = id => document.getElementById(id);
  const variants = {
    community: ["Сообщество","messages active_members new_members peak_members engagement session retention growth"],
    auto: ["Автомодерация","hits blocked accuracy reaction flood adult scam links false_positives inspected prevented prevention_accuracy"],
    staff: ["Модерация","punishments new_offenders repeat_offenders reports warnings mutes bans deletions"],
    summary: ["Сводка","punishments reports new_offenders repeat_offenders flood adult scam links engagement session retention growth"],
    personal: ["Модератор","reviewed issued lifted duty warnings mutes bans deletions rating efficiency reaction resolved actions"],
  };
  const names = {
    hot_map:"Тепловая карта",messages:"Сообщения",active_members:"Активные участники",new_members:"Новые участники",peak_members:"Пик участников",engagement:"Вовлечённость",session:"Сессия",retention:"Удержание",growth:"Рост",hits:"Срабатывания",blocked:"Заблокировано",accuracy:"Точность",reaction:"Время реакции",flood:"Флуд",adult:"Нежелательный контент",scam:"Мошенничество",links:"Ссылки",false_positives:"Ложные срабатывания",inspected:"Проверено",prevented:"Предотвращено",prevention_accuracy:"Точность предотвращения",punishments:"Наказания",new_offenders:"Новые нарушители",repeat_offenders:"Повторные нарушители",reports:"Жалобы",warnings:"Предупреждения",mutes:"Муты",bans:"Баны",deletions:"Удаления",reviewed:"Рассмотрено",issued:"Выдано",lifted:"Снято",duty:"Дежурство",rating:"Рейтинг",efficiency:"Эффективность",resolved:"Решено",actions:"Действия"
  };
  const examples = {
    community: "$messages -> Sans-Serif#0xffffff <180, 320>, size(32), diff(Sans-Serif#(255, 255, 255) <180, 365>, size(20));\n$new_members -> Sans-Serif#(255, 255, 255) <180, 420>, size(32);\n$hot_map -> 5px <7, 20>, at(24, 80), palette(#211631, #7147a4, #e1baff);",
    auto: "$hits -> Sans-Bold#f6ebff <180, 320>, size(32);",
    staff: "$punishments -> Sans-Bold#f6ebff <180, 320>, size(32);",
    summary: "$reports -> Sans-Bold#f6ebff <180, 320>, size(32);",
    personal: "$reviewed -> Sans-Bold#f6ebff <180, 320>, size(32);",
  };
  const states = new Map();
  const defaults = ["#211631","#7147a4","#e1baff"];
  const declarationLimit = 8 * 1024, bundleLimit = 2 * 1024 * 1024, assetLimit=16;
  const aliasSource="[A-Za-z_][A-Za-z0-9_-]{0,31}";
  const aliasPattern=new RegExp("^"+aliasSource+"$");
  const filenamePattern=/^[A-Za-z0-9_][A-Za-z0-9_.-]{0,59}\.[pP][nN][gG]$/;
  let variant = "community", palette = [...defaults], raf = 0, cursor = null;
  const canvas = $("preview"), ctx = canvas.getContext("2d");
  const state = () => states.get(variant);
  const metrics = () => [...variants[variant][1].split(" "), ...(variant !== "personal" ? ["hot_map"] : [])];
  const int = (v,min,max,message) => {
    if(!/^\d+$/.test(String(v)) || +v<min || +v>max) throw Error(message + " ("+min+"–"+max+")");
    return +v;
  };
  const option = (value,label) => new Option(label,value);
  const announce = (el,msg,type) => {el.textContent=msg;el.dataset.state=type||"";};
  const colorExpr = "#(?:0x[0-9a-fA-F]{6}|[0-9a-fA-F]{6}|\\(\\s*\\d+\\s*,\\s*\\d+\\s*,\\s*\\d+\\s*\\))";
  const textExpr = "(Sans-Serif|Sans-Bold|Mono)\\s*("+colorExpr+")\\s*<\\s*(\\d+)\\s*,\\s*(\\d+)\\s*>\\s*,\\s*size\\(\\s*(\\d+)\\s*\\)";
  const placementPattern=new RegExp("^"+textExpr+"$");
  const textPattern = new RegExp("^"+textExpr+"(?:\\s*,\\s*diff\\(\\s*"+textExpr+"\\s*\\))?$");
  const heatPattern = /^(\d+)px\s*<\s*(\d+)\s*,\s*(\d+)\s*>\s*,\s*at\(\s*(\d+)\s*,\s*(\d+)\s*\)\s*,\s*palette\((.*)\)$/;
  const palettePattern = new RegExp("^"+colorExpr+"(?:\\s*,\\s*"+colorExpr+")*$");
  const splitPalette = new RegExp(colorExpr,"g");
  function color(token) {
    if(token[1] !== "(") return "#"+token.slice(1).replace(/^0x/,"").toLowerCase();
    return "#"+token.slice(2,-1).split(",").map(v=>int(v.trim(),0,255,"Недопустимый канал RGB").toString(16).padStart(2,"0")).join("");
  }
  function textPart(form,offset,w,h) {
    const size=int(form[offset+4],8,96,"Размер шрифта");
    const y=int(form[offset+3],0,h-1,"Координата Y за пределами баннера");
    if(y+size>h) throw Error("Текст выходит за нижний край баннера");
    return {
      font:form[offset], color:color(form[offset+1]),
      x:int(form[offset+2],0,w-1,"Координата X за пределами баннера"),
      y,size,
    };
  }
  function withoutComments(source) {return source.replace(/\/\/[^\r\n]*/g,s=>" ".repeat(s.length));}
  function statementList(source) {
    const clean=withoutComments(source), result=[];
    let level=0, start=0, quoted=false;
    for(let i=0;i<clean.length;i++){
      const c=clean[i];
      if(c==='"'){quoted=!quoted;continue;}
      if(quoted)continue;
      if(c==="("){level++;continue;}
      if(c===")"){
        if(--level<0) throw Error("Лишняя закрывающая скобка.");
        continue;
      }
      if(c===";" && level===0){
        const raw=clean.slice(start,i), trimmed=raw.trim();
        if(!trimmed) throw Error("Пустая строка перед «;».");
        const first=start+raw.indexOf(trimmed);
        result.push({first,end:i+1,text:trimmed,line:clean.slice(0,first).split("\n").length});
        start=i+1;
      }
    }
    if(quoted||level||clean.slice(start).trim()) throw Error("Незаконченная декларация: проверь кавычки, скобки и «;».");
    return result;
  }
  function header(statements) {
    const assets=new Map(), spellings=new Set();let background;
    for(const item of statements){
      let m;
      if(/^asset\s/.test(item.text)){
        m=new RegExp('^asset\\s+('+aliasSource+')\\s*=\\s*"([^"]+)"$').exec(item.text);
        if(!m || !filenamePattern.test(m[2])) throw Error("Строка "+item.line+': ожидается asset имя = "файл.png"; (латиница, цифры, _, . и -).');
        if(assets.has(m[1])||spellings.has(m[2].toLowerCase()))throw Error("Строка "+item.line+": повтор имени PNG или псевдонима.");
        if(assets.size>=assetLimit)throw Error("Допустимо не больше 16 PNG, включая фон.");
        assets.set(m[1],m[2]);spellings.add(m[2].toLowerCase());
      }else if(item.text.startsWith("canvas")){
        m=new RegExp("^canvas\\s*->\\s*@("+aliasSource+")$").exec(item.text);
        if(!m||background)throw Error("Строка "+item.line+": нужен ровно один canvas -> @фон;");
        background=m[1];
      }
    }
    if(background&&!assets.has(background))throw Error("Фон @"+background+" не объявлен через asset.");
    if(assets.size&&!background)throw Error("Для объявленных PNG укажи canvas -> @фон;");
    return {assets,background};
  }
  function sourceImage(meta,variantState=state()) {
    return meta.background ? variantState.assets.get(meta.assets.get(meta.background)) : variantState.file ? {file:variantState.file,image:variantState.image,bytes:variantState.bytes} : undefined;
  }
  function directional(spec,w,h,meta) {
    const main=new RegExp("^"+textExpr+"\\s*,\\s*diff\\((.*)\\)$").exec(spec);
    if(!main) return null;
    const value=textPart(main,1,w,h), tail=main[6].trim();
    if(!/^(up|down)\s*:/.test(tail))return null;
    const parts=tail.split(";");
    if(!parts[parts.length-1].trim())parts.pop();
    const branches={};
    for(const part of parts){
      const m=/^\s*(up|down)\s*:\s*(.+?)\s*$/.exec(part);
      if(!m || branches[m[1]]) throw Error("Каждое состояние up: и down: укажи не более одного раза");
      let t=m[2], asset;
      if(t.startsWith("@")){
        const ref=new RegExp("^@("+aliasSource+")\\s*,\\s*(.*)$").exec(t);
        if(!ref||!meta.assets.has(ref[1]))throw Error("Изображение ветки не объявлено через asset");
        asset=ref[1];t=ref[2];
      }
      const coords=placementPattern.exec(t);
      if(!coords) throw Error("После ветки ожидается шрифт, цвет, координаты и size(…)");
      const place=textPart(coords,1,w,h);
      if(asset){
        const img=state().assets.get(meta.assets.get(asset))?.image;
        if(img&&(place.x+img.width>w||place.y+img.height>h)) throw Error("Изображение ветки не помещается в баннер");
        place.asset=asset;
      }
      branches[m[1]]=place;
    }
    if(!Object.keys(branches).length)throw Error("Пустой diff(…)");
    value.branches=branches;
    return value;
  }
  function parse(source) {
    if(new TextEncoder().encode(source).length>declarationLimit) throw Error("Декларация больше 8 КиБ.");
    const statements=statementList(source), meta=header(statements), data=new Map(), available=metrics();
    const bg=sourceImage(meta);
    const w=bg?.image.width ?? (meta.background ? 1920 : 1280), h=bg?.image.height ?? (meta.background ? 1080 : 720);
    data.meta=meta;data.used=new Set(meta.background ? [meta.background] : []);
    for(const item of statements){
      if(/^asset\s/.test(item.text)||item.text.startsWith("canvas"))continue;
      const m=/^\$\s*([a-z_]+)\s*->\s*([\s\S]+)$/.exec(item.text);
      if(!m) throw Error("Строка "+item.line+": ожидается $поле -> настройка;");
      const key=m[1], spec=m[2].replace(/\s+/g," ");
      try {
        if(!available.includes(key)) throw Error("$"+key+" недоступно в этой статистике");
        if(data.has(key)) throw Error("$"+key+" уже объявлено");
        if(key==="hot_map"){
          const a=heatPattern.exec(spec);
          if(!a || !palettePattern.test(a[6].trim())) throw Error("Ожидается 5px <7, 20>, at(24, 80), palette(#211631, #e1baff)");
          const cell=int(a[1],1,1920,"Размер ячейки"), rows=int(a[2],1,7,"Число строк"), cols=int(a[3],1,30,"Число столбцов");
          const x=int(a[4],0,w-1,"Координата X"), y=int(a[5],0,h-1,"Координата Y");
          if(x+cols*cell>w || y+rows*cell>h) throw Error("Сетка не помещается в баннер");
          const stops=a[6].match(splitPalette).map(color);
          if(stops.length<2 || stops.length>8) throw Error("В палитре должно быть от 2 до 8 цветов");
          data.set(key,{cell,rows,cols,x,y,stops});
        }else{
          const a=textPattern.exec(spec);
          const value=a ? textPart(a,1,w,h) : directional(spec,w,h,meta);
          if(!value) throw Error("Ожидается Sans-Serif#ffffff <180, 320>, size(32) и, при необходимости, diff(…)");
          if(a?.[6]) value.diff=textPart(a,6,w,h);
          for(const branch of Object.values(value.branches||{}))if(branch.asset)data.used.add(branch.asset);
          data.set(key,value);
        }
      }catch(e){throw Error("Строка "+item.line+": "+e.message+".");}
    }
    return data;
  }
  const outputText=v=>v.font+v.color+" <"+v.x+", "+v.y+">, size("+v.size+")";
  function serialize(data){
    return [...data].map(([key,v])=>{
      const directions=["up","down"].filter(name=>v.branches?.[name]).map(name=>{
        const b=v.branches[name];
        return name+": "+(b.asset?"@"+b.asset+", ":"")+outputText(b)+";";
      });
      const diff=directions.length ? ", diff("+directions.join(" ")+")" : v.diff ? ", diff("+outputText(v.diff)+")" : "";
      const declaration=key==="hot_map" ? v.cell+"px <"+v.rows+", "+v.cols+">, at("+v.x+", "+v.y+"), palette("+v.stops.join(", ")+")"
        : outputText(v)+diff;
      return "$"+key+" -> "+declaration+";";
    }).join("\n");
  }
  function rewriteField(source,key,entry) {
    const replacement=entry ? serialize(new Map([[key,entry]])) : "";
    const match=statementList(source).find(i=>new RegExp("^\\$\\s*"+key+"\\s*->").test(i.text));
    if(match)return source.slice(0,match.first)+replacement+source.slice(match.end);
    return replacement ? source+(source && !source.endsWith("\n") ? "\n" : "")+replacement : source;
  }
  function paint(data) {
    const w=canvas.width, h=canvas.height, asset=data.meta ? sourceImage(data.meta)?.image : state().image;
    if(asset) ctx.drawImage(asset,0,0);
    else {
      const g=ctx.createLinearGradient(0,0,w,h);g.addColorStop(0,"#271938");g.addColorStop(.52,"#181120");g.addColorStop(1,"#312044");
      ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
      ctx.strokeStyle="#5a4269";ctx.lineWidth=1;
      for(let x=0;x<w;x+=64){ctx.beginPath();ctx.moveTo(x+.5,0);ctx.lineTo(x+.5,h);ctx.stroke();}
      for(let y=0;y<h;y+=64){ctx.beginPath();ctx.moveTo(0,y+.5);ctx.lineTo(w,y+.5);ctx.stroke();}
    }
    for(const [key,v] of data){
      if(key==="hot_map"){
        for(let r=0;r<v.rows;r++) for(let c=0;c<v.cols;c++){
          const idx=Math.min(v.stops.length-1,Math.floor(((r*13+c*11)%37)/37*v.stops.length));
          ctx.fillStyle=v.stops[idx];
          ctx.fillRect(v.x+c*v.cell,v.y+r*v.cell,v.cell,v.cell);
        }
        continue;
      }
      const display=({messages:"1284",new_members:"24",engagement:"64%",accuracy:"94%",reaction:"208 мс"})[key]||String(19+(metrics().indexOf(key)*17)%251);
      drawText(v,display);
      const sign=$("preview-state").value, branch=v.branches?.[sign] || v.diff;
      if(branch && sign!=="none"){
        const img=data.meta && state().assets.get(data.meta.assets.get(branch.asset))?.image;
        if(img)ctx.drawImage(img,branch.x,branch.y);
        drawText(branch,sign==="up"?"+12":"−12");
      }
    }
    if(cursor){
      const {x,y}=cursor, arms=Math.max(8,w*.018);
      ctx.lineWidth=Math.max(1,w/650);
      ctx.beginPath();ctx.moveTo(x-arms,y+.5);ctx.lineTo(x+arms,y+.5);ctx.moveTo(x+.5,y-arms);ctx.lineTo(x+.5,y+arms);
      ctx.strokeStyle="#1c1424";ctx.stroke();ctx.lineWidth=Math.max(1,w/1250);ctx.strokeStyle="#eed1ff";ctx.stroke();
    }
  }
  function drawText(v,text) {
    ctx.textBaseline="top";ctx.fillStyle=v.color;
    ctx.font=(v.font==="Sans-Bold"?"700 ":"")+v.size+"px "+(v.font==="Mono"?"monospace":"sans-serif");
    ctx.fillText(text,v.x,v.y);
  }
  function refresh() {
    if(raf) cancelAnimationFrame(raf);
    raf=requestAnimationFrame(()=>{
      raf=0;
      syncCanvas();
      try {
        const data=parse($("code").value);
        paint(data);
        announce($("diagnostic"),"Элементов в декларации: "+data.size+".","ok");
        $("export-dsl").disabled=false;
        $("copy-dsl").disabled=false;
        const command="/banner set "+variant;
        $("usage").textContent=data.meta.assets.size
          ? "Готовый ZIP приложи документом с подписью "+command+". Для отправки по файлам скопируй команду draft с декларацией."
          : (command+"\n"+$("code").value).length<=1024
            ? "Приложи PNG как файл и вставь команду с декларацией в подпись. Либо собери ZIP."
            : "Декларация не помещается в подпись. Отправь её текстом, затем ответь PNG с подписью "+command+".";
        showAssets(data);
        const why=checkBundle(data);
        $("export-zip").disabled=!!why;
        $("zip-status").textContent=why || "ZIP содержит banner.txt и PNG; достаточно одной команды "+command+".";
      }catch(e){
        paint(new Map());
        announce($("diagnostic"),e.message,"error");
        $("export-dsl").disabled=true;
        $("copy-dsl").disabled=true;
        $("usage").textContent="";
        $("export-zip").disabled=true;
        $("zip-status").textContent="";
        showAssets();
      }
    });
  }
  function updatePalette() {
    $("stops").replaceChildren();
    for(let i=0;i<palette.length;i++){
      const wrap=document.createElement("div");wrap.className="stop";
      const input=document.createElement("input");input.type="color";input.value=palette[i];input.setAttribute("aria-label","Цвет "+(i+1));input.addEventListener("input",()=>{palette[i]=input.value;});
      const remove=document.createElement("button");remove.type="button";remove.textContent="×";remove.setAttribute("aria-label","Удалить цвет "+(i+1));remove.disabled=palette.length<=2;
      remove.onclick=()=>{palette.splice(i,1);updatePalette();};
      wrap.append(input,remove);$("stops").append(wrap);
    }
    $("add-stop").disabled=palette.length>=8;
  }
  function assetOptions(meta,v){
    const alias=meta?.assets.has(v?.asset)?v.asset:"";
    const choices=[option("","Без PNG")];
    const names=new Set();
    for(const [id,file] of meta?.assets || []) {
      if(id===meta.background)continue;
      choices.push(option("@"+id,"@"+id+" · "+file));names.add(file);
    }
    for(const name of state().assets.keys()) {
      if(names.has(name) || name===meta?.assets.get(meta.background))continue;
      choices.push(option(name,name));
    }
    $("branch-asset").replaceChildren(...choices);
    $("branch-asset").value=alias ? "@"+alias : "";
  }
  function selected(resetDiff) {
    const key=$("metric").value, isHeat=key==="hot_map";
    if(resetDiff) {$("diff").checked=false;$("branch").value="legacy";}
    $("heat-options").hidden=!isHeat;$("text-options").hidden=isHeat;
    let data;
    try{data=parse($("code").value);}catch(_){}
    let v=data?.get(key);
    if(isHeat){
      for(const [k,value] of Object.entries(v||{cell:5,rows:7,cols:20,x:24,y:80})){
        if(k!=="stops") $(k).value=value;
      }
      palette=[...(v?.stops||defaults)];
      updatePalette();
    }else{
      const diff=$("diff").checked;
      $("branch-options").hidden=!diff;
      const branch=$("branch").value;
      $("branch-asset").disabled=!diff || branch==="legacy";
      if(diff) v=branch==="legacy" ? v?.diff : v?.branches?.[branch];
      assetOptions(data?.meta,v);
      for(const [k,value] of Object.entries(v||{font:"Sans-Serif",x:180,y:diff?365:320,size:diff?20:32,color:diff&&branch==="up"?"#65d69a":diff&&branch==="down"?"#f17986":"#ffffff"})){
        if(["font","x","y","size","color"].includes(k)) $(k).value=value;
      }
    }
  }
  function chooseAsset(source,meta,fileName){
    if(fileName.startsWith("@"))return {source,id:fileName.slice(1)};
    if(!filenamePattern.test(fileName))throw Error("Переименуй PNG: только латиница, цифры, _, . и -.");
    let additions="";
    if(!meta.background){
      const target=state();
      let name="background.png";
      let n=0;
      while([...target.assets.keys()].some(key=>key.toLowerCase()===name.toLowerCase()))name="background-"+(++n)+".png";
      if(target.file){
        const pending=new Map(target.assets);
        pending.set(name,{file:target.file,image:target.image,bytes:target.bytes});
        allBudget(pending);
        target.assets=pending;
      }
      additions='asset background = "'+name+'";\ncanvas -> @background;\n';
    }
    const base=fileName.slice(0,-4).replace(/[^a-zA-Z0-9_-]/g,"_").slice(0,26)||"image";
    let alias=/^[0-9]/.test(base)?"_"+base:base;
    for(let n=1;alias==="background"||meta.assets.has(alias);n++) alias=base.slice(0,24)+"_"+n;
    if(!aliasPattern.test(alias))throw Error("Не удалось выбрать псевдоним изображения.");
    additions+='asset '+alias+' = "'+fileName+'";\n';
    return {source:additions+source,id:alias};
  }
  function mutate(remove) {
    const originalAssets=state().assets;
    try {
      let source=$("code").value;
      const map=parse(source), key=$("metric").value, diff=$("diff").checked&&key!=="hot_map", branch=$("branch").value;
      const current=map.get(key);
      if(remove) {
        if(diff) {
          if(current){
            if(branch==="legacy") delete current.diff;
            else if(current.branches) delete current.branches[branch];
          }
        } else map.delete(key);
      }else{
        const at={x:$("x").value,y:$("y").value};
        if(key==="hot_map"){
          map.set(key,{...at,cell:$("cell").value,rows:$("rows").value,cols:$("cols").value,stops:palette});
        }else {
          const v={...at,font:$("font").value,color:$("color").value,size:$("size").value};
          if(diff){
            if(!current) throw Error("Сначала размести основное значение для этого поля.");
            if(branch==="legacy"){
              if(Object.keys(current.branches||{}).length)throw Error("Убери ветки роста и снижения перед использованием общего стиля.");
              current.diff=v;
            }else {
              const picked=$("branch-asset").value;
              if(picked){
                const chosen=chooseAsset(source,map.meta,picked);
                source=chosen.source;v.asset=chosen.id;
              }
              delete current.diff;
              (current.branches||={})[branch]=v;
              $("preview-state").value=branch;
            }
          }else {
            map.set(key,{...v,diff:current?.diff,branches:current?.branches});
          }
        }
      }
      const draft=rewriteField(source,key,map.get(key));
      parse(draft);
      $("code").value=draft;
      state().code=draft;
      selected(false);
      announce($("field-status"),remove?"Элемент убран.":"Координаты записаны.","ok");
      refresh();
    }catch(e){state().assets=originalAssets;announce($("field-status"),e.message,"error");}
  }
  function syncCanvas(){
    const s=state();let bg;
    try{bg=sourceImage(header(statementList(s.code)))?.image;}catch(_){bg=s.image;}
    const w=bg?.width||1280,h=bg?.height||720;
    if(canvas.width!==w||canvas.height!==h){
      canvas.width=w;canvas.height=h;cursor=null;
    }
    $("resolution").value=w+" × "+h;
    $("x").max=w-1;$("y").max=h-1;
    $("export-png").disabled=!s.file&&!bg;
  }
  function fit() {
    syncCanvas();
    cursor=null;
    $("pointer").value="Координаты: —";
    refresh();
  }
  function choose(kind){
    variant=kind;
    if(!states.has(kind)) states.set(kind,{code:examples[kind],assets:new Map()});
    $("code").value=state().code;
    $("metric").replaceChildren(...metrics().map(key=>option(key,names[key]+" · $"+key)));
    $("asset").value="";
    announce($("field-status"),"","");
    fit();selected(true);
  }
  function save(blob,name){
    const u=URL.createObjectURL(blob), a=document.createElement("a");
    a.href=u;a.download=name;document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(u),1000);
  }
  Object.entries(variants).forEach(([k,v])=>$("kind").append(option(k,v[0])));
  $("kind").onchange=()=>choose($("kind").value);
  $("metric").onchange=()=>selected(true);
  $("diff").onchange=()=>selected(false);
  $("branch").onchange=()=>{$("preview-state").value=$("branch").value==="down"?"down":"up";selected(false);refresh();};
  $("preview-state").onchange=refresh;
  $("example").onclick=()=>{
    if($("code").value && $("code").value!==examples[variant] && !window.confirm("Заменить текущую декларацию примером?")) return;
    $("code").value=state().code=examples[variant];selected(false);refresh();
  };
  $("code").oninput=()=>{state().code=$("code").value;refresh();};
  $("code").onblur=()=>selected(false);
  $("apply-field").onclick=()=>mutate(false);
  $("remove-field").onclick=()=>mutate(true);
  $("add-stop").onclick=()=>{if(palette.length<8){palette.push("#ffffff");updatePalette();}};
  $("export-dsl").onclick=()=>{
    try{parse($("code").value);save(new Blob([$("code").value],{type:"text/plain;charset=utf-8"}),"arsa-banner-"+variant+".txt");}
    catch(e){announce($("diagnostic"),e.message,"error");}
  };
  $("copy-dsl").onclick=async()=>{
    try{
      const source=$("code").value, data=parse(source), command="/banner "+(data.meta.assets.size?"draft ":"set ")+variant;
      const combined=source ? command+"\n"+source : command;
      const short=data.meta.assets.size||combined.length<=1024;
      const value=short ? combined : source;
      if(navigator.clipboard?.writeText) await navigator.clipboard.writeText(value);
      else {
        const box=document.createElement("textarea");box.classList.add("sr");box.value=value;
        document.body.append(box);box.select();
        const copied=document.execCommand("copy");box.remove();
        if(!copied) throw Error("Браузер не дал доступ к буферу обмена. Сохрани .txt.");
      }
      announce($("diagnostic"),short?"Команда с декларацией скопирована.":"Декларация скопирована. Для подписи используй "+command+".","ok");
    }catch(_){announce($("diagnostic"),"Не удалось скопировать. Сохрани .txt или выдели текст вручную.","error");}
  };
  $("export-png").onclick=()=>{
    try {
      const meta=header(statementList($("code").value)), bg=sourceImage(meta);
      if(bg)save(bg.file,meta.background?meta.assets.get(meta.background):"arsa-banner-"+variant+".png");
    }catch(e){announce($("field-status"),e.message,"error");}
  };
  $("import-dsl").onchange=async()=>{
    const file=$("import-dsl").files[0], target=state();
    $("import-dsl").value="";
    if(!file)return;
    if(file.size>declarationLimit){announce($("diagnostic"),"Декларация больше 8 КиБ.","error");return;}
    try{
      target.code=new TextDecoder("utf-8",{fatal:true}).decode(await file.arrayBuffer());
      if(target===state()){$("code").value=target.code;selected(false);refresh();}
    }catch(_){if(target===state())announce($("diagnostic"),"Файл должен быть в UTF-8.","error");}
  };
  let crcTable;
  function crc32(raw,start,end){
    if(!crcTable){
      crcTable=new Uint32Array(256);
      for(let i=0;i<256;i++){
        let entry=i;
        for(let bit=0;bit<8;bit++) entry=(entry>>>1)^((entry&1)?0xedb88320:0);
        crcTable[i]=entry;
      }
    }
    let crc=0xffffffff;
    for(let i=start;i<end;i++) crc=(crc>>>8)^crcTable[(crc^raw[i])&255];
    return (crc^0xffffffff)>>>0;
  }
  function pngInfo(raw){
    const dim=new DataView(raw.buffer,raw.byteOffset,raw.byteLength);
    if(![137,80,78,71,13,10,26,10].every((n,i)=>raw[i]===n) || dim.getUint32(12)!==0x49484452) throw Error("Файл не похож на PNG.");
    if(dim.getUint32(8)!==13 || crc32(raw,12,29)!==dim.getUint32(29)) throw Error("Повреждён заголовок PNG.");
    const width=dim.getUint32(16), height=dim.getUint32(20);
    if(!width || !height || width>1920 || height>1080) throw Error("Максимальное разрешение: 1920 × 1080.");
    let data=false;
    for(let i=33;i+12<=raw.length;){
      const length=dim.getUint32(i), type=dim.getUint32(i+4), end=i+8+length;
      if(end+4>raw.length || crc32(raw,i+4,end)!==dim.getUint32(end)) throw Error("Повреждён блок PNG.");
      if(type===0x6163544c || type===0x6663544c || type===0x66644154) throw Error("Анимированные PNG не поддерживаются.");
      if(type===0x49484452) throw Error("В PNG больше одного заголовка.");
      if(type===0x49444154 && length>0) data=true;
      if(type===0x49454e44){
        if(length===0 && data && end+4===raw.length) return {width,height};
        break;
      }
      i=end+4;
    }
    throw Error("PNG не содержит полного изображения.");
  }
  async function readPNG(file){
    if(file.size>bundleLimit || file.size<33) throw Error("Допустим PNG до 2 МиБ.");
    const bytes=new Uint8Array(await file.arrayBuffer());
    const {width:w,height:h}=pngInfo(bytes);
    const image=await createImageBitmap(new Blob([bytes],{type:"image/png"}));
    if(image.width!==w || image.height!==h){image.close();throw Error("Размер PNG не совпадает с заголовком.");}
    return {file,image,bytes};
  }
  function allBudget(assets){
    let bytes=0,pixels=0;
    for(const asset of assets.values()){
      bytes+=asset.bytes.length;
      pixels+=asset.image.width*asset.image.height;
    }
    if(assets.size>assetLimit)throw Error("Допустимо не больше 16 PNG, включая фон.");
    if(bytes>bundleLimit)throw Error("Общий размер загруженных PNG больше 2 МиБ.");
    if(pixels>4147200)throw Error("Сумма разрешений загруженных PNG превышает 4 147 200 пикселей.");
  }
  function putAsset(target,name,asset){
    const pending=new Map(target.assets);
    const previous=pending.get(name);
    const collision=[...pending.keys()].some(key=>key!==name&&key.toLowerCase()===name.toLowerCase());
    if(collision)throw Error("Имена PNG нельзя различать только регистром.");
    pending.set(name,asset);
    allBudget(pending);
    if(previous?.image!==target.image)previous?.image.close();
    target.assets=pending;
  }
  $("asset").onchange=async()=>{
    const file=$("asset").files[0], target=state();
    $("asset").value="";
    if(!file)return;
    const tag=Symbol();target.tag=tag;
    let asset;
    try{
      asset=await readPNG(file);
      if(target.tag!==tag){asset.image.close();return;}
      let meta;
      try{meta=header(statementList(target.code));}catch(_){}
      if(meta?.background)putAsset(target,meta.assets.get(meta.background),asset);
      else {
        if(![...target.assets.values()].some(item=>item.image===target.image))target.image?.close();
        Object.assign(target,asset);
      }
      if(target===state()){fit();selected(false);announce($("field-status"),"Фон загружен локально.","ok");}
    }catch(e){asset?.image.close();if(target.tag===tag&&target===state())announce($("field-status"),e.message||"Не удалось открыть PNG.","error");}
  };
  $("extra-assets").onchange=async()=>{
    const files=[...$("extra-assets").files], target=state();
    $("extra-assets").value="";
    if(!files.length)return;
    const tag=Symbol();target.extraTag=tag;
    const failures=[];let loaded=0;
    for(const file of files){
      if(target.extraTag!==tag)return;
      let asset;
      try{
        if(!filenamePattern.test(file.name))throw Error("Имя файла: латиница, цифры, _, . или -; до 64 символов.");
        asset=await readPNG(file);
        if(target.extraTag!==tag){asset.image.close();return;}
        putAsset(target,file.name,asset);
        loaded++;
      }catch(e){asset?.image.close();failures.push(file.name+": "+e.message);}
    }
    if(target===state()){
      announce($("asset-status"),[loaded?"Загружено PNG: "+loaded+".":"",...failures].filter(Boolean).join(" "),failures.length?"error":"ok");
      selected(false);refresh();
    }
  };
  function showAssets(data){
    const list=$("asset-list"), meta=data?.meta, entries=new Map();
    for(const [alias,name] of meta?.assets||[])entries.set(name,alias);
    for(const name of state().assets.keys())if(!entries.has(name))entries.set(name,"");
    list.replaceChildren();
    if(!entries.size){
      const empty=document.createElement("li");empty.textContent="Дополнительных PNG пока нет.";list.append(empty);
      return;
    }
    for(const [name,alias] of entries){
      const asset=state().assets.get(name), li=document.createElement("li"), title=document.createElement("span"), detail=document.createElement("small");
      title.textContent=name+(alias?" · @"+alias:"");
      detail.textContent=asset?(asset.image.width+" × "+asset.image.height):"нет файла";
      if(alias===meta?.background)detail.textContent+=" · фон";
      else if(alias&&!data?.used.has(alias))detail.textContent+=" · не используется";
      const actions=document.createElement("span");actions.className="asset-buttons";actions.append(detail);
      if(asset){
        const b=document.createElement("button");b.type="button";b.textContent="Скачать";b.setAttribute("aria-label","Скачать "+name);
        b.onclick=()=>save(asset.file,name);
        actions.append(b);
      }
      if(alias!==meta?.background && (!alias||!data?.used.has(alias))){
        const b=document.createElement("button");b.type="button";b.textContent="Убрать";b.setAttribute("aria-label","Убрать "+name);
        b.onclick=()=>{
          if(alias){
            const current=$("code").value;
            const item=statementList(current).find(i=>new RegExp("^asset\\s+"+alias.replaceAll("-","\\-")+"\\s*=").test(i.text));
            if(item)state().code=$("code").value=current.slice(0,item.first)+current.slice(item.end);
          }
          state().assets.delete(name);
          if(asset?.image!==state().image)asset?.image.close();
          selected(false);refresh();
        };
        actions.append(b);
      }
      li.append(title,actions);list.append(li);
    }
  }
  function checkBundle(data){
    const s=state(), meta=data.meta, bg=sourceImage(meta);
    if(!bg)return "Загрузи PNG фона, чтобы собрать ZIP.";
    const toPack=new Map();
    if(meta.background){
      for(const [alias,name] of meta.assets){
        if(!data.used.has(alias))return "Убери неиспользуемый asset "+alias+", чтобы собрать ZIP.";
        const asset=s.assets.get(name);
        if(!asset)return "Для ZIP не хватает файла "+name+".";
        toPack.set(name,asset);
      }
    }else {
      if(s.assets.size)return "Привяжи дополнительные PNG к веткам или убери их перед сборкой ZIP.";
      toPack.set("background.png",bg);
    }
    try{allBudget(toPack);}catch(e){return e.message;}
    let bytes=32+20*toPack.size+20*(data.size-(data.has("hot_map")?1:0));
    if(data.has("hot_map"))bytes+=36;
    for(const v of data.values())if(Object.keys(v.branches||{}).length)bytes+=24;
    for(const asset of toPack.values())bytes+=asset.bytes.length;
    if(bytes>bundleLimit)return "Готовый пакет с метаданными превышает 2 МиБ.";
    const sourceBytes=new TextEncoder().encode($("code").value).length;
    const zipSize=22+76+2*"banner.txt".length+sourceBytes+
      [...toPack].reduce((sum,[name,asset])=>sum+76+2*name.length+asset.bytes.length,0);
    return zipSize>bundleLimit?"ZIP превышает 2 МиБ с учётом заголовков.":"";
  }
  function storedZip(entries){
    // Canonical stored archive: no extra fields, comments, permissions, or data descriptors.
    const Encoder=new TextEncoder(), local=[], central=[];
    let offset=0, centralSize=0;
    for(const [filename,bytes] of entries){
      const name=Encoder.encode(filename), crc=crc32(bytes,0,bytes.length);
      const h=new Uint8Array(30+name.length), d=new DataView(h.buffer);
      d.setUint32(0,0x04034b50,true);d.setUint16(4,20,true);d.setUint16(12,33,true);
      d.setUint32(14,crc,true);d.setUint32(18,bytes.length,true);d.setUint32(22,bytes.length,true);
      d.setUint16(26,name.length,true);h.set(name,30);
      const c=new Uint8Array(46+name.length), e=new DataView(c.buffer);
      e.setUint32(0,0x02014b50,true);e.setUint16(4,20,true);e.setUint16(6,20,true);e.setUint16(14,33,true);
      e.setUint32(16,crc,true);e.setUint32(20,bytes.length,true);e.setUint32(24,bytes.length,true);
      e.setUint16(28,name.length,true);e.setUint32(42,offset,true);c.set(name,46);
      local.push(h,bytes);central.push(c);offset+=h.length+bytes.length;centralSize+=c.length;
    }
    const end=new Uint8Array(22), v=new DataView(end.buffer);
    v.setUint32(0,0x06054b50,true);v.setUint16(8,entries.length,true);v.setUint16(10,entries.length,true);
    v.setUint32(12,centralSize,true);v.setUint32(16,offset,true);
    return new Blob([...local,...central,end],{type:"application/zip"});
  }
  $("export-zip").onclick=()=>{
    try{
      const source=$("code").value, data=parse(source), why=checkBundle(data);
      if(why)throw Error(why);
      const meta=data.meta;
      const pngs=meta.background
        ? [...meta.assets.values()].sort().map(name=>[name,state().assets.get(name).bytes])
        : [["background.png",state().bytes]];
      const blob=storedZip([["banner.txt",new TextEncoder().encode(source)],...pngs]);
      if(blob.size>bundleLimit)throw Error("ZIP превышает 2 МиБ.");
      save(blob,"arsa-banner-"+variant+".zip");
      announce($("zip-status"),"Готово. Отправь ZIP документом с подписью /banner set "+variant+".","ok");
    }catch(e){announce($("zip-status"),e.message,"error");}
  };
  canvas.addEventListener("click",event=>{
    const rect=canvas.getBoundingClientRect();
    const x=Math.max(0,Math.min(canvas.width-1,Math.floor((event.clientX-rect.left)*canvas.width/rect.width)));
    const y=Math.max(0,Math.min(canvas.height-1,Math.floor((event.clientY-rect.top)*canvas.height/rect.height)));
    cursor={x,y};
    $("x").value=x;$("y").value=y;
    refresh();
    $("pointer").value="X: "+x+" · Y: "+y;
    announce($("field-status"),"Точка выбрана. Нажми «Записать в декларацию».","");
  });
  choose(variant);
})();
