export function words(text,pattern) {
 const tokens = s => (s.normalize("NFC").toLocaleLowerCase().match(/[\p{L}\p{N}\p{M}_]+/gu)||[]);
 const all=tokens(text); const matches=[];
 for(const p of pattern.split("\n").slice(0,64)){const parts=tokens(p);if(parts.length&&all.some((_,i)=>parts.every((v,j)=>v===all[i+j]))) matches.push(p.trim());}
 return matches;
}
export function flood(input,limit,window){
 if(!Number.isInteger(limit)||limit<1||limit>100||!Number.isFinite(window)||window<0.1||window>3600) throw new Error("limits");
 let prev=-Infinity;const queue=new Map();const rows=[];
 for(const [index,line] of input.split("\n").slice(0,150).entries()){
 if(!line.trim())continue;
 const m=line.trim().match(/^(\d+(?:[.,]\d+)?)\s+(\S{1,32})$/u);
 if(!m)throw new Error(String(index+1));
 const time=Number(m[1].replace(",","."));if(!Number.isFinite(time)||time<prev)throw new Error(String(index+1));
 prev=time; const sender=m[2];const kept=(queue.get(sender)||[]).filter(t=>t>time-window);kept.push(time);queue.set(sender,kept);
 rows.push({time,sender,count:kept.length,exceeded:kept.length>limit});
 }
 return rows;
}
export function urlLines(text) {
 return text.split("\n").map(v=>v.trim()).filter(Boolean).slice(0,64).map(value=>{
   try {const url=new URL(value);return ["https:","http:"].includes(url.protocol)?url:null;}catch{return null;}
 }).map((url,index)=>({url,index}));
}
