'use strict';
const esc=v=>String(v).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const main=$('main');
const missing=()=>'<h1>Page unavailable</h1><a class="link" href="#learn">Browse lessons</a>';
function recommend(){
 const t=getTrack(state.path),last=byId.get(state.recent[0]);
 const remaining=l=>!mastered(l.id);
 return (t&&itemsOf(t).find(remaining))||courses.find(c=>c.list.includes(last))?.list.find(remaining)||lessons.find(remaining)||lessons[0];
}
const coursePath=l=>'learn/'+l.stage+'/'+courses.find(c=>c.list.includes(l)).slug;
function about(){
 return `<article class="reading"><img class="emblem" width="136" height="136" alt="Elniqo" src="assets/emblem.webp"><div class="eyebrow">Our mission</div><h1>Kardashev Future</h1>
 <p>Amare Freeman founded Kardashev Future as an Elniqo project. It began with a question about the future of civilization and a prototype that taught one algebra lesson. The next step was to connect that lesson to a path anyone could follow, from learning how to study to planning a solar energy system.</p>
 <h2>Education for everyone</h2><p>The idea is simple. Every person who learns something new contributes to what humanity can do together. Anyone can start here, regardless of age, location, income or years in school. The lessons are free. You can study without creating an account and take your progress with you in a file.</p>
 <h2>The Kardashev scale</h2><p>In 1964 astronomer Nikolai Kardashev proposed comparing hypothetical civilizations by the power they use. In a common modern interpretation, Type I refers to the scale of a planet, Type II to a star and Type III to a galaxy. Definitions and numerical cutoffs vary.</p>
 <p>We can measure power in watts today. Civilizations harnessing the power of entire stars or galaxies remain speculative. The scale measures one aspect of technology. It says little about fairness, quality of life or how wisely people use that energy.</p>
 <p>Our long-term goal is to help more people make thoughtful decisions about energy, technology and life on Earth. Type I gives us a question to work toward. What could humanity build together, and how could we do it responsibly?</p>
 ${byId.has('kardashev')?lessonRow(byId.get('kardashev')):'<a class="link" href="#learn">Explore the curriculum</a>'}</article>`;
}
let pendingView=0;
async function render(path){
 const ticket=++pendingView;
 const [page,id,sub,track]=(typeof path==='string'?path:location.hash.slice(1)||'home').split('/');
 const work=['lesson','review'].includes(page)?ensureLesson(id):page==='challenge'?prepareChallenge(id):null;
 if(work){
  main.setAttribute('aria-busy','true');
  try{await work}catch{
   if(ticket!==pendingView)return;
   main.className='frame page';
   main.innerHTML='<h1>Lesson unavailable offline</h1><p>Reconnect to load this collection. In Settings you can save the full curriculum before studying offline.</p><div class="actions"><button class="btn" id="retry">Try again</button><a class="link" href="#learn">Browse lessons</a></div>';
   $('#retry').onclick=()=>render(path);main.focus();return;
  }finally{if(ticket===pendingView)main.removeAttribute('aria-busy')}
 }
 if(ticket!==pendingView)return;
 main.removeAttribute('aria-busy');
 activeTrack=page==='lesson'&&getTrack(track)?.lessons.includes(id)?getTrack(track):null;
 const views={home,project:()=>projectView(id),paths:()=>paths(id),review:()=>challenge(id,true),challenge:()=>challenge(id,false),learn:()=>catalog(id,sub),lesson:()=>byId.has(id)?lesson(byId.get(id),sub):missing(),dashboard,about,settings};
 main.className=page==='home'?'':'frame page';
 main.innerHTML=Object.hasOwn(views,page)?views[page]():missing();
 $$('nav a,#gear').forEach(a=>{if(a.hash==='#'+(['lesson','paths','project','challenge','review'].includes(page)?'learn':page))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 document.title=page==='home'?'Kardashev Future':main.querySelector('h1').textContent+' · Kardashev Future';
 $('#xp').textContent=stats(lessons)*100+' XP';
 scrollTo(0,0);if(path!==undefined)main.focus({preventScroll:true});
 if($('#query')){bindCatalog(Number(id)||0);if(id==='search')$('#query').focus()}
 bindPage(page,id,sub);bindStudy(page,id);if(page==='project')bindProject(id);
 if(page==='settings')offlineControls();
 window.dispatchEvent(new Event('viewready'));
}
async function boot(){
 await loadCurriculum();
 initState();window.addEventListener('hashchange',render);
 document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a&&a.hash===location.hash&&!e.metaKey&&!e.ctrlKey){e.preventDefault();render()}});
 await render();
}
boot().catch(e=>{console.error(e);main.innerHTML='<div class="frame page"><h1>Lessons could not load</h1><p>Keep all project files together. If you are offline, open the downloaded copy or reconnect and reload.</p><button class="btn" id="retry">Reload</button></div>';$('#retry').onclick=()=>location.reload()});
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)&&location.search!=='?test'&&!window.offlineData){
 navigator.serviceWorker.register('./sw.js').then(watchUpdates).catch(()=>console.warn('Offline cache unavailable. Downloaded copies can still be used.'));
}
