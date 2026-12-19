'use strict';
// Keep the RC1 key intact, so opening either archive is reversible.
const testSuffix=location.search==='?test'?':test':'';
const key='kardashev-future:3'+testSuffix,oldKey='kardashev-future:2'+testSuffix;
const defaults=()=>({version:3,path:null,seen:{},recent:[],saved:[],history:[],older:0,first:{},attempts:{},exercises:{},challenges:{},mixed:{},portfolio:{},notes:{},review:{},prefs:{theme:'dark',size:'100',motion:false,spacing:false,goal:0}});
let state=defaults(),persistent=true,protectedRecord=false,snapshot=null;
const pass=(score,total)=>total>0&&score*5>=total*4;
const mastered=id=>Object.hasOwn(state.first,id);
const earned=id=>state.first[id];
const maxHistory=300;
function recordScore(item,target=state){
 if(pass(item.score,item.total)&&!Object.hasOwn(target.first,item.id))target.first[item.id]=item;
 target.history.push(item);
 if(target.history.length>maxHistory){target.older++;target.history.shift()}
}
function applySettings(){
 const p=state.prefs,r=document.documentElement;
 r.dataset.theme=p.theme;r.style.fontSize=p.size+'%';r.classList.toggle('still',p.motion);
 r.classList.toggle('spaced',p.spacing);
}
function conflict(){
 protectedRecord=true;persistent=false;
 $('#notice').innerHTML='Another tab has saved newer progress. Your changes here are temporary. <a href="#settings" class="link">Export this session</a> or <button id="latest" class="link">load the newer copy</button>.';
 $('#latest').onclick=()=>location.reload();
}
function save(){
 if(protectedRecord)return false;
 try{
  if(snapshot!==localStorage.getItem(key)){conflict();return false}
  const next=JSON.stringify(state);
  if(next!==snapshot){localStorage.setItem(key,next);snapshot=next}
  if(!persistent){persistent=true;$('#notice').textContent='Progress saved again.'}
  return true;
 }catch{
  persistent=false;
  $('#notice').textContent='This browser could not save the latest changes. Export your progress before closing.';
  return false;
 }
}
// Strict field reconstruction keeps untrusted file data out of the UI and preserves
// historical scores if an author later changes the size of a question bank.
function validate(raw,changes=[]){
 const data=JSON.parse(raw);
 function check(ok){if(!ok)throw Error('Invalid progress file')}
 const int=(n,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
 const entries=dict=>{check(dict&&typeof dict==='object'&&!Array.isArray(dict));return Object.entries(dict)};
 const known=id=>typeof id==='string'&&byId.has(id);
 check([2,3].includes(data?.version));
 const legacy=data.version===2,out=defaults();
 for(const k of ['recent','saved']){
  check(Array.isArray(data[k])&&data[k].every(known));
  out[k]=[...new Set(data[k])];
 }
 out.recent=out.recent.slice(0,10);
 const p=data.prefs;
 check(['dark','light','contrast'].includes(p.theme)&&['100','112','125','150'].includes(p.size)&&typeof p.spacing==='boolean'&&typeof p.motion==='boolean'&&[0,1,2,3,5].includes(p.goal));
 for(const k of Object.keys(out.prefs))out.prefs[k]=p[k];
 function result({id,time,score,total}){
  check(known(id)&&int(total,1000)&&total>0&&int(score,total)&&int(time,8640000000000000));
  return {id,time,score,total};
 }
 if(!legacy){
  if(data.path&&tracks.some(t=>t.id===data.path))out.path=data.path;
  check(int(data.older));out.older=data.older;
  for(const [id,h] of entries(data.first)){
   const r=result(h);check(r.id===id&&pass(r.score,r.total));out.first[id]=r;
  }
  for(const [id,text] of entries(data.notes)){
   check(known(id)&&typeof text==='string'&&text.length<=4000);out.notes[id]=text;
  }
  for(const [id,obj] of entries(data.review)){
   check(known(id)&&Array.isArray(obj)&&obj.every(x=>int(x,1000)));
   out.review[id]=[...new Set(obj.filter(x=>x<byId.get(id).quizShape.length))];
  }
  for(const [id,obj] of entries(data.portfolio??{})){
   const assignment=tracks.find(t=>t.id===id)?.project;
   check(assignment&&obj&&typeof obj.draft==='string'&&obj.draft.length<=6000);
   check(Array.isArray(obj.checks)&&obj.checks.every(x=>typeof x==='boolean'));
   out.portfolio[id]={draft:obj.draft,checks:obj.checks.length===assignment.checks.length?obj.checks:[]};
  }
  for(const [id,obj] of entries(data.mixed??{})){
   const t=tracks.find(t=>t.id===id);check(t&&obj);
   const {choices,versions,answers}=obj;
   check([choices,answers,versions].every(Array.isArray));
   if(t.lessons.length!==choices.length||t.lessons.some((l,i)=>byId.get(l).quizVersion!==versions[i])){changes.push(t.title);continue}
   check(answers.length===choices.length);
   t.lessons.forEach((l,i)=>{
    const shape=byId.get(l).quizShape,a=answers[i];check(int(choices[i],shape.length-1));
    const n=shape[choices[i]];
    check(typeof a==='string'&&a.length<=160&&(!n||!a||Array.from({length:n},(_,j)=>String(j)).includes(a)));
   });
   out.mixed[id]={choices,versions,answers};
  }
  for(const [id,obj] of entries(data.challenges)){
   const track=tracks.find(t=>t.id===id);check(track&&obj&&typeof obj==='object');
   const {total,best,tries,last}=obj;
   check(int(total,1000)&&total>0&&int(best,total)&&int(tries)&&tries>0&&int(last,total));
   out.challenges[id]={best,total,tries,last};
  }
 }
 check(Array.isArray(data.history));
 for(const h of data.history)recordScore(result(h),out);
 for(const [id,v] of entries(data.seen)){
  check(known(id)&&int(v,1000));out.seen[id]=v<=byId.get(id).topics.length+3?v:0;
 }
 for(const k of ['attempts','exercises']){
  for(const [id,v] of entries(data[k])){
   check(known(id));
   const l=byId.get(id),quiz=k==='attempts',name=quiz?'quiz':'practice';
   const shape=l[name+'Shape'],revision=l[name+'Version'];
   check(v&&Array.isArray(v.answers)&&v.answers.every(x=>typeof x==='string'&&x.length<=160));
   if(v.answers.length!==shape.length||(!legacy&&revision!==v.revision)){
    if(quiz)delete out.review[id];changes.push(l.title+' · '+name);continue;
   }
   check(v.answers.every((x,i)=>!x||!shape[i]||(/^(0|[1-9]\d*)$/.test(x)&&+x<shape[i])));
   if(quiz){
    check(Array.isArray(v.order)&&v.order.length===shape.length&&new Set(v.order).size===shape.length&&v.order.every(i=>int(i,shape.length-1))&&typeof v.graded==='boolean');
    const choices=v.choices||shape.map(n=>Array.from({length:n},(_,i)=>i));
    check(Array.isArray(choices)&&choices.length===shape.length&&choices.every((order,i)=>Array.isArray(order)&&order.length===shape[i]&&new Set(order).size===shape[i]&&order.every(x=>int(x,shape[i]-1))));
    out[k][id]={revision,order:v.order,choices,answers:v.answers,graded:v.graded};
   }else{
    check(int(v.index,shape.length-1)&&Array.isArray(v.checked)&&v.checked.length===shape.length&&v.checked.every(x=>typeof x==='boolean'));
    out[k][id]={revision,index:v.index,answers:v.answers,checked:v.checked};
   }
  }
 }
 return out;
}
function initState(){
 try{
  snapshot=localStorage.getItem(key);
  const raw=snapshot??localStorage.getItem(oldKey),changes=[];
  if(raw){
   state=validate(raw,changes);
   if(!snapshot||changes.length)save();
   if(changes.length&&persistent)$('#notice').textContent='Your scores are safe. Updated questions reset '+changes.length+' old answer sets.';
  }
  addEventListener('storage',e=>{
   if((e.key===key||e.key===null)&&!protectedRecord&&localStorage.getItem(key)!==snapshot)conflict();
  });
 }catch{
  protectedRecord=true;persistent=false;
  $('#notice').textContent='The local record is unavailable or unreadable. Export this session before closing, or import a valid backup.';
 }
 applySettings();
}
function shuffled(list){
 const order=list.map((_,i)=>i);
 for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
 return order;
}
function freshQuiz(l){
 const order=shuffled(l.quiz),choices=l.quiz.map(q=>shuffled(q.options||[]));
 return {revision:l.quizVersion,order,choices,answers:order.map(()=>''),graded:false};
}
function numeric(value){
 const words=String(value).trim().replaceAll('−','-').split('/').map(s=>s.trim());
 if(words.length>2||words.some(x=>!/^[-+]?(?:\d+\.?\d*|\.\d+)$/.test(x)))return NaN;
 const [n,d=1]=words.map(Number);
 return Number.isFinite(n)&&Number.isFinite(d)&&d!==0?n/d:NaN;
}
function correct(q,v){
 if(!String(v??'').trim())return false;
 if(q.options)return String(q.answer)===String(v);
 if(Array.isArray(q.answer))return q.answer.some(a=>a.toLowerCase().trim()===v.trim().toLowerCase());
 return Math.abs(numeric(v)-q.answer)<1e-9;
}
const answerText=q=>q.options?q.options[q.answer]:Array.isArray(q.answer)?q.answer[0]:q.answer;
function feedback(q,v){
 const ok=correct(q,v);
 return `<div class="feedback ${ok?'good':'bad'}"><strong>${ok?'Correct':'Review this answer'} · ${esc(answerText(q))}</strong><p>${esc(q.why)}</p></div>`;
}
function promptHTML(q,i,v,locked=false,order=q.options?.map((_,j)=>j)){
 return `<fieldset ${locked?'disabled':''}><legend>${i+1}. ${esc(q.q)}</legend>${q.options?order.map(j=>`<label class="choice"><input type="radio" name="q${i}" value="${j}" ${v===String(j)?'checked':''} required><span>${esc(q.options[j])}</span></label>`).join(''):
 `<label class="field">${Array.isArray(q.answer)?'Your answer':'Number or fraction'}<input required type="text" maxlength="160" value="${esc(v)}" name="q${i}" autocomplete="off" spellcheck="false"></label>`}</fieldset>`;
}
function validResponse(q,input){
 if(q.options)return true;
 let msg=!input.value.trim()?'Enter an answer.':(!Array.isArray(q.answer)&&!Number.isFinite(numeric(input.value)))?'Enter a number or a fraction such as 3/4. The denominator must be nonzero.':'';
 input.setCustomValidity(msg);return input.reportValidity();
}
