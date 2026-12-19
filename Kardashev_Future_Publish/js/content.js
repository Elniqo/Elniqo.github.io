'use strict';
const requests=new Map();
let tracks=[];
async function readJSON(file){
 const r=await fetch('content/'+file);
 if(!r.ok)throw new Error('Missing collection '+file);
 return r.json();
}
async function loadCurriculum(){
 if(!window.offlineData&&location.protocol==='file:'){
  await new Promise((resolve,reject)=>{
   const s=document.createElement('script');s.src='portable.js';s.onload=resolve;s.onerror=reject;document.head.append(s);
  });
 }
 if(window.offlineData){
  const [paths,items,pathsOfStudy,rows]=window.offlineData;
  tracks=pathsOfStudy;organize(paths,rows);
  items.forEach(l=>Object.assign(byId.get(l.id),l));
 }else{
  const [paths,rows,pathsOfStudy]=await readJSON('catalog.json');
  tracks=pathsOfStudy;organize(paths,rows);
 }
}
function ensureLesson(id){
 const l=byId.get(id);
 if(!l||l.sections)return;
 const file=l.source;
 if(!requests.has(file)){
  const task=readJSON(file).then(items=>{
   if(!Array.isArray(items)||!items.some(row=>row.id===id))throw Error('Incomplete lesson data');
   items.forEach(item=>{
    const meta=byId.get(item.id);
    if(meta?.source===file)Object.assign(meta,item);
   });
  }).catch(error=>{requests.delete(file);throw error});
  requests.set(file,task);
 }
 return requests.get(file);
}
function offlinePanel(){
 return `<section class="card"><h2>Offline learning</h2>
 <p id="cacheStatus" role="status">${window.offlineData?'This edition already contains every lesson.':'Checking this browser’s offline storage…'}</p>
 ${window.offlineData?'':'<button class="btn secondary" id="cacheAll">Download all lessons</button>'}
 <p>Reading links need a connection. Browser storage can be cleared, so export your progress separately.</p></section>`;
}
async function offlineControls(){
 const btn=$('#cacheAll'),status=$('#cacheStatus');if(!btn)return;
 async function ask(action){
  btn.disabled=true;
  if(action==='download')status.textContent='Saving the curriculum to this browser…';
  try{
   if(!navigator.serviceWorker)throw Error();
   const message=new MessageChannel();
   const reply=await new Promise((resolve,reject)=>{
    const timeout=setTimeout(reject,action==='download'?45000:4500);
    message.port1.onmessage=e=>{clearTimeout(timeout);message.port1.close();resolve(e.data)};
    navigator.serviceWorker.ready.then(r=>r.active.postMessage(action,[message.port2])).catch(reject);
   });
   if(reply.error)throw Error();
   status.textContent=reply.count===reply.total?'All lesson collections are saved for offline use on this device.':
    `${reply.count} of ${reply.total} collections saved. Opening a lesson saves its collection automatically once caching is active.`;
   btn.textContent=reply.count===reply.total?'Refresh offline lessons':'Download all lessons';
  }catch{
   status.textContent='Offline storage is unavailable here. Reconnect and retry, or use the standalone HTML edition.';
  }finally{btn.disabled=false}
 }
 btn.onclick=()=>ask('download');await ask('check');
}
function watchUpdates(registration){
 const bar=$('#upgrade'),controlled=!!navigator.serviceWorker.controller;
 let requested=false;
 function show(ready){
  bar.hidden=false;
  bar.textContent=ready?'New lessons or fixes are available.':'This site has been updated.';
  const button=document.createElement('button');
  button.className='link';button.textContent=ready?'Update and reload':'Reload this tab';
  bar.append(button);
  button.onclick=()=>{
   if(!persistent||protectedRecord){
    bar.textContent='Export your temporary progress in Settings before reloading.';
    return;
   }
   const worker=registration.waiting;
   if(!ready||!worker){location.reload();return}
   requested=true;button.disabled=true;worker.postMessage('apply-update');
  };
 }
 if(registration.waiting)show(true);
 registration.addEventListener('updatefound',()=>{
  const worker=registration.installing;if(!worker)return;
  worker.addEventListener('statechange',()=>{
   if(worker.state==='installed'&&navigator.serviceWorker.controller)show(true);
  });
 });
 navigator.serviceWorker.addEventListener('controllerchange',()=>{
  if(requested&&persistent&&!protectedRecord)location.reload();
  else if(controlled)show(false);
 });
}
