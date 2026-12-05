"use strict";
self.onmessage = ({data:{pattern,urls}}) => {
 try {
   if(typeof pattern!=="string"||pattern.length>256||!Array.isArray(urls)||urls.length>64)throw new Error();
   const regexp=new RegExp(pattern,"iu");
   self.postMessage({matches:urls.map(url=>typeof url==="string"&&url.length<=8192?regexp.test(url):null)});
 } catch {self.postMessage({error:true});}
};
