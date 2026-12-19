'use strict';
const paras=s=>s.split(/\n\n/).map(t=>`<p>${esc(t)}</p>`).join('');
const ordered=steps=>`<ol>${steps.map(t=>`<li>${esc(t)}</li>`).join('')}</ol>`;
const worked=s=>`<div class="worked"><div class="kicker">Worked example</div><h3>${esc(s.example)}</h3>${ordered(s.steps)}</div>`;
const route=(l,n)=>'#lesson/'+l.id+'/'+n+(activeTrack?.lessons.includes(l.id)?'/'+activeTrack.id:'');
function lesson(l,requested){
 const n=l.sections.length;
 const titles=['Overview',...l.sections.map(s=>s.title),'Practice Problems','Knowledge Check','Summary'];
 const pos=Number(requested??state.seen[l.id]??0);
 if(!Number.isInteger(pos)||pos<0||pos>=titles.length)return missing();
 state.path=activeTrack?.id||null;
 state.recent=[l.id,...state.recent.filter(x=>x!==l.id)].slice(0,10);state.seen[l.id]=pos;
 const saved=state.saved.includes(l.id);
 const toc=titles.map((t,i)=>`<a href="${route(l,i)}" ${i===pos?'aria-current="step"':''}><span>${i===0?icon('book'):i===n+3?icon('list'):i}</span>${esc(t)}</a>`).join('');
 const next=activeTrack?byId.get(activeTrack.lessons[activeTrack.lessons.indexOf(l.id)+1]):lessons[lessons.indexOf(l)+1];
 let html='';
 if(!pos){
  html=`<h2>What you’ll learn</h2>${paras(l.intro)}${ordered(l.goals)}
  <div class="worked"><h3>Before you start</h3>${paras(l.requires)}${prerequisites(l)}</div>
  <p>${l.practice.length} practice problems · ${l.quiz.length} knowledge check questions. Score at least 80% to earn mastery and 100 XP once. You can retry freely.</p>`;
 }else if(pos<=n){
  const s=l.sections[pos-1];
  html=`<h2>${esc(s.title)}</h2>${paras(s.body)}${labHTML(l,pos)}${worked(s)}${(s.more||[]).map(worked).join('')}
  ${pos===n?`<h3>Put it to work</h3>${paras(l.apply)}<div class="caution"><h3>Watch for this</h3>${paras(l.mistake)}</div>`:''}`;
 }else if(pos===n+1)html='<h2>Practice Problems</h2><div id="practice"></div>';
 else if(pos===n+2)html='<h2>Knowledge Check</h2><div id="quiz"></div>';
 else html=`<h2>Summary</h2>${paras(l.summary)}<h3>Recommended review</h3>${paras(l.review)}
 <details><summary>Review cards</summary>${l.sections.map(s=>`<details class="card"><summary>${esc(s.example)}</summary>${ordered(s.steps)}</details>`).join('')}</details>
 <details><summary>References and further reading</summary>${l.refs.map(([title,url])=>`<p><a class="link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(title)}</a></p>`).join('')}</details>
 <p>${mastered(l.id)?'Mastered · 100 XP earned':`<a class="link" href="${route(l,n+2)}">Take the knowledge check for mastery</a>`}</p>
 ${activeTrack?`<a class="btn" href="${next?route(next,0):'#challenge/'+activeTrack.id}">${next?'Next step · '+esc(next.title):'Take the path challenge'}</a>`:next?'<h3>Next lesson</h3>'+lessonRow(next):'<a class="link" href="#dashboard">Review your progress</a>'}`;
 save();
 return `<div class="spread">${activeTrack?`<a class="link" href="#paths/${activeTrack.id}">${icon('tree')} ${esc(activeTrack.title)} · Step ${activeTrack.lessons.indexOf(l.id)+1} of ${activeTrack.lessons.length}</a>`:`<a class="link" href="#${coursePath(l)}">${esc(l.subject)} / ${esc(l.course)}</a>`}
 <button class="link" id="saveLesson" aria-pressed="${saved}">${icon('bookmark')} ${saved?'Saved':'Save lesson'}</button></div>
 <h1 class="lessonTitle">${esc(l.title)}</h1><div class="meta">${esc(l.unit)} · ${l.difficulty} · ${l.minutes} min · ${mastered(l.id)?'Mastered':'100 XP'}</div>
 <div class="study"><aside><details id="outline" ${matchMedia('(min-width: 851px)').matches?'open':''}><summary>Lesson outline</summary><div class="toc">${toc}</div></details></aside>
 <article class="chapter"><div class="kicker">${pos&&pos<=n+2?'Section '+pos+' of '+(n+2):esc(l.topic)}</div>${html}
 <div class="spread pager">${pos?`<a href="${route(l,pos-1)}" class="link">Previous</a>`:'<span></span>'}
 ${pos<n+3?`<a class="btn ${pos===n+2?'secondary':''}" href="${route(l,pos+1)}">${!pos?'Begin lesson':pos===n?'Start practice':pos===n+1?'Knowledge check':pos===n+2?'View summary':'Next section'}</a>`:'<a class="btn" href="#dashboard">Dashboard</a>'}</div>${notesPanel(l)}</article></div>`;
}
function practice(l){
 const bank=l.practice,root=$('#practice');
 const data=state.exercises[l.id]??={revision:l.practiceVersion,index:0,answers:bank.map(()=>''),checked:bank.map(()=>false)};
 function display(move=false){
  const i=data.index,q=bank[i],v=data.answers[i];
  root.innerHTML=`<div class="spread"><p>${i?'Independent practice':'Guided practice'} · ${i+1} of ${bank.length}</p>${select('position','Problem',bank.map((q,j)=>[j,'#'+(j+1)+(data.checked[j]?(correct(q,data.answers[j])?' ✓':' · Review'):'')]),i)}</div>
   ${!i?`<p>First step · ${esc(q.hint)}</p>`:''}
   <form id="exercise">${promptHTML(q,i,v)}<div class="actions"><button class="btn">Check answer</button>${i?`<details><summary>Hint</summary><p>${esc(q.hint)}</p></details>`:''}</div>
   <div role="status" id="explain">${data.checked[i]?feedback(q,v):''}</div></form>
   <details class="solution"><summary>Show solution</summary><p>${esc(answerText(q))} · ${esc(q.why)}</p></details>
   <div class="actions">${i?'<button class="btn secondary" id="prevQ">Back one problem</button>':''}${i+1<bank.length?'<button class="btn secondary" id="nextQ">Next problem</button>':''}</div>
   ${l.id==='variables'?'<div id="generator"></div>':''}`;
  if(move){$('#position').focus({preventScroll:true});root.scrollIntoView({block:'start'})}
  const jump=j=>{data.index=j;save();display(true)};
  $('#position').onchange=e=>jump(+e.target.value);
  if($('#nextQ'))$('#nextQ').onclick=()=>jump(i+1);
  if($('#prevQ'))$('#prevQ').onclick=()=>jump(i-1);
  $('#exercise').oninput=e=>{e.target.setCustomValidity('');data.answers[i]=e.target.value;data.checked[i]=false;$('#explain').innerHTML='';$('#position').selectedOptions[0].textContent='#'+(i+1);save()};
  $('#exercise').onsubmit=e=>{e.preventDefault();if(!validResponse(q,e.target.querySelector('input')))return;
   data.checked[i]=true;save();$('#explain').innerHTML=feedback(q,data.answers[i]);$('#position').selectedOptions[0].textContent='#'+(i+1)+(correct(q,data.answers[i])?' ✓':' · Review');
  };
  if($('#generator'))generator();
 }
 display();
}
function quiz(l){
 const root=$('#quiz'),bank=l.quiz,d=state.attempts[l.id]??=freshQuiz(l);
 const points=()=>bank.filter((q,i)=>correct(q,d.answers[i])).length;
 function display(result=''){
  const score=points(),ok=pass(score,bank.length);
  root.innerHTML=`<p>Score at least 80% (${Math.ceil(.8*bank.length)} of ${bank.length}) to master this lesson. Each lesson earns XP once.</p>
   ${d.graded?`<section class="card" id="result" role="status" tabindex="-1"><h3>${score} / ${bank.length} correct · ${ok?'Passed':'Review and retry'}</h3><p>${esc(result)} ${esc(ok?l.summary:l.review)}</p>
    <div class="actions"><button class="btn" id="retryQuiz">Retry assessment</button><a class="link" href="${route(l,l.sections.length+1)}">Review practice</a>${state.review[l.id]?.length?`<a class="link" href="#review/${l.id}">Practice missed questions</a>`:''}</div></section>`:'<p id="savedCount"></p>'}
   <form id="assessment">${d.order.map((i,j)=>`<div class="question" data-index="${i}"><div class="kicker">Question ${j+1}</div>${promptHTML(bank[i],i,d.answers[i],d.graded,d.choices[i]).replace('<legend>'+(i+1)+'. ','<legend>')}${d.graded?feedback(bank[i],d.answers[i]):''}</div>`).join('')}
   ${d.graded?'':'<button class="btn">Submit assessment</button>'}</form>`;
  if(d.graded){
   $('#retryQuiz').onclick=()=>{state.attempts[l.id]=freshQuiz(l);save();quiz(l);root.scrollIntoView({block:'start'});root.querySelector('input')?.focus({preventScroll:true})};
   return;
  }
  function count(){$('#savedCount').textContent=d.answers.filter(x=>x.trim()).length+' of '+bank.length+' answered'+(persistent?' · Saved on this device':'')}
  count();
  $('#assessment').oninput=e=>{e.target.setCustomValidity('');d.answers[+e.target.name.slice(1)]=e.target.value;save();count()};
  $('#assessment').onsubmit=e=>{
   e.preventDefault();if(d.graded)return;
   for(const i of d.order)if(!validResponse(bank[i],e.target.querySelector('[name=q'+i+']')))return;
   const score=points(),first=pass(score,bank.length)&&!mastered(l.id);
   recordScore({id:l.id,time:Date.now(),score,total:bank.length});
   state.review[l.id]=d.order.filter(i=>!correct(bank[i],d.answers[i]));
   d.graded=true;save();$('.lessonTitle + .meta').textContent=l.unit+' · '+l.difficulty+' · '+l.minutes+' min · '+(mastered(l.id)?'Mastered':'100 XP');$('#xp').textContent=stats(lessons)*100+' XP';
   display(first?'Mastery earned! +100 XP.':mastered(l.id)?'Your previous mastery is safe.':'');
   $('#result').focus();$('#result').scrollIntoView({block:'center'});
  };
 }
 display();save();
}
function bindPage(page,id){
 if(page!=='lesson'||!$('#saveLesson'))return bindAccount(page);
 const l=byId.get(id);
 $('#saveLesson').onclick=e=>{
  const add=!state.saved.includes(id);state.saved=add?[id,...state.saved]:state.saved.filter(x=>x!==id);save();
  e.currentTarget.setAttribute('aria-pressed',add);e.currentTarget.innerHTML=icon('bookmark')+(add?'Saved':'Save lesson');
 };
 if($('#practice'))practice(l);
 if($('#quiz'))quiz(l);
 bindLab();
}
