'use strict';
const getTrack=id=>tracks.find(t=>t.id===id);
const itemsOf=t=>t.lessons.map(id=>byId.get(id));
let activeTrack;
function prerequisites(l){
 return l.prereqs.length?`<div class="requires">${l.prereqs.map(id=>`<a class="link" href="#lesson/${id}">${icon(mastered(id)?'check':'book')} ${esc(byId.get(id).title)}</a>`).join('')}</div>`:'';
}
function paths(id){
 const t=getTrack(id)||tracks[0];
 if(!t||(id&&t.id!==id))return missing();
 const items=itemsOf(t),done=stats(items),next=items.find(l=>!mastered(l.id)),score=state.challenges[t.id];
 const itemLink=l=>`#lesson/${l.id}/${state.seen[l.id]||0}/${t.id}`;
 return `<a class="link" href="#learn">${icon('compass')} Explore the curriculum</a>
 <h1>Study paths</h1>
 <p>Choose a goal. Follow the suggested order or jump to any step.</p>
 <div class="pathLayout">
 <div class="pathMenu" aria-label="Study paths">${tracks.map((p,n)=>`<a href="#paths/${p.id}" ${p===t?'aria-current="page"':''}><span>${String(n+1).padStart(2,'0')}</span><strong>${esc(p.title)}</strong></a>`).join('')}</div>
 <label class="mobilePath field">Choose a path<select id="pathPick">${tracks.map(p=>`<option value="${p.id}" ${p===t?'selected':''}>${esc(p.title)}</option>`).join('')}</select></label>
 <section class="journey">
 <div class="routeHeader"><div class="kicker">Path ${String(tracks.indexOf(t)+1).padStart(2,'0')} · ${items.length} lessons · ${items.reduce((n,l)=>n+l.minutes,0)} min</div>
 <h2>${esc(t.title)}</h2><p>${esc(t.purpose)}</p>
 <div class="actions">${next?`<a class="btn" href="${itemLink(next)}">${done||next.id in state.seen?'Continue path':'Start path'} ${icon('play')}</a>`:''}
 ${t.project?`<a class="link" href="#project/${t.id}">${state.portfolio[t.id]?'Resume project':'Open project'}</a>`:''}
 <a class="link" href="#challenge/${t.id}">${state.mixed[t.id]?'Resume challenge':'Take challenge'}</a></div>
 <div class="pathProgress">${meter(done,items.length,t.title)} <span>${done} of ${items.length} mastered</span></div></div>
 <ol class="steps">${items.map((l,i)=>`<li><a class="s${l.stage}" href="${itemLink(l)}"><span class="node ${l===next?'current':''}">${mastered(l.id)?icon('check'):i+1}</span>
 <span class="grow"><small>${esc(l.course)}</small><strong>${esc(l.title)}</strong></span><span class="meta">${mastered(l.id)?'Mastered':l.minutes+' min'}</span></a></li>`).join('')}</ol>
 <div class="spread"><a class="link" href="#challenge/${t.id}">${icon('award')} Path challenge</a><p>${score?`Best score · ${score.best}/${score.total}`:'One question per lesson'}</p></div>
 ${t.project?`<div class="routeTask"><div class="kicker">Apply what you learned</div><a class="link" href="#project/${t.id}">${icon('book')} ${esc(t.project.title)}</a></div>`:''}
 </section></div>`;
}
function notesPanel(l){
 return `<details class="notebook" ${state.notes[l.id]?'open':''}><summary>My notes</summary>
 <label class="field">What would you want to remember tomorrow?
 <textarea id="note" maxlength="4000" rows="4" placeholder="Explain the idea in your own words.">${esc(state.notes[l.id]||'')}</textarea></label>
 <small id="noted">Saved with your progress and included in exports. Anyone using this browser profile can read these notes.</small></details>`;
}
function studyRecords(){
 const attempts=Object.entries(state.challenges);
 const due=lessons.filter(l=>state.review[l.id]?.length);
 const notes=lessons.filter(l=>state.notes[l.id]);
 return `<section class="studyRecords"><div class="spread"><h2>Study tools</h2><a href="#paths" class="link">${icon('tree')} Study paths</a></div>
 <details class="card" ${due.length?'open':''}><summary>Missed questions · ${due.reduce((s,l)=>s+state.review[l.id].length,0)}</summary>
 ${due.length?due.map(l=>`<a class="spread link" href="#review/${l.id}">${esc(l.title)} <span>${plural(state.review[l.id].length,'question')}</span></a>`).join(''):'<p>Questions you miss on a lesson check will appear here for extra practice.</p>'}</details>
 <details class="card"><summary>Lesson notes · ${notes.length}</summary>${notes.length?notes.map(l=>`<a class="link" href="#lesson/${l.id}">${esc(l.title)}</a><p class="memo">${esc(state.notes[l.id])}</p>`).join(''):'<p>Write a note in a lesson and it will appear here.</p>'}</details>
 <details class="card"><summary>Project drafts · ${Object.keys(state.portfolio).length}</summary>${Object.keys(state.portfolio).length?Object.entries(state.portfolio).map(([id,r])=>`<a class="link" href="#project/${id}">${esc(getTrack(id).project.title)}</a><p>${r.checks.filter(Boolean).length} of ${getTrack(id).project.checks.length} criteria checked</p>`).join(''):'<p>Open a project from a study path and save your reasoning here.</p>'}</details>
 <details class="card"><summary>Path challenges · ${attempts.length}</summary>${attempts.length?attempts.map(([id,v])=>`<a class="link" href="#paths/${id}">${esc(getTrack(id).title)}</a><p>Best ${v.best}/${v.total} · Last ${v.last}/${v.total} · ${plural(v.tries,'attempt')}</p>`).join(''):'<p>Try a mixed challenge in any study path. You can retry as often as you like.</p>'}</details></section>`;
}
function prepareChallenge(id){
 const t=getTrack(id);if(t)return Promise.all(t.lessons.map(ensureLesson));
}
function challenge(id,review){
 const t=review?null:getTrack(id),l=review?byId.get(id):null;
 if(!t&&!l)return missing();
 const back=t?'#paths/'+id:'#dashboard';
 return `<section class="reading"><a class="link" href="${back}">${t?'Return to path':'Dashboard'}</a>
 <h1>${t?'Path challenge':'Missed questions'}</h1><h2>${esc((t||l).title)}</h2>
 <p>${t?'One random question from each lesson. Score 80% for the path achievement. Your answers save as you go.':'Answer a question correctly to clear it from your review list.'} Lesson mastery and XP only change on a lesson knowledge check.</p><div id="mixed"></div></section>`;
}
function bindStudy(page,id){
 if($('#pathPick'))$('#pathPick').onchange=e=>location.hash='paths/'+e.target.value;
 if($('#note'))$('#note').oninput=e=>{
  const value=e.target.value;
  if(value.trim())state.notes[id]=value;else delete state.notes[id];
  $('#noted').textContent=save()?'Saved on this device · '+value.length+'/4000 · Included in progress exports':'Temporary note · Export your progress before closing.';
 };
 const root=$('#mixed');if(!root)return;
 const track=page==='challenge'?getTrack(id):null;
 function start(){
  if(track&&!state.mixed[id]){
   const lessons=itemsOf(track);
   const choices=lessons.map(l=>Math.floor(Math.random()*l.quiz.length));
   state.mixed[id]={choices,answers:choices.map(()=>''),versions:lessons.map(l=>l.quizVersion)};save();
  }
  const draft=track?state.mixed[id]:{choices:state.review[id]||[],answers:[]};
  const rows=draft.choices.map((k,i)=>{
   const l=byId.get(track?track.lessons[i]:id);
   return {l,k,q:l.quiz[k]};
  });
  if(!rows.length){root.innerHTML='<p>No questions left to review.</p><a href="#dashboard" class="link">Back to dashboard</a>';return}
  function draw(graded=false,score=0){
   root.innerHTML=`${graded?`<section class="card" id="mixedResult" tabindex="-1"><h3>${score} / ${rows.length} correct</h3><p>${track?pass(score,rows.length)?'Path challenge passed.':'Review the solutions, then try again.':score===rows.length?'Review list cleared for this lesson.':'Correct answers have been removed from your list.'}</p>
   ${track||score<rows.length?'<button id="repeat" class="btn">Try again</button>':'<a class="link" href="#dashboard">Return to dashboard</a>'}</section>`:''}
   <form id="mixForm">${rows.map(({l,q},i)=>`<div class="question">${promptHTML(q,i,draft.answers[i]||'',graded)}
   ${graded?feedback(q,draft.answers[i])+`<a class="link" href="#lesson/${l.id}/0">Review · ${esc(l.title)}</a>`:''}</div>`).join('')}
   ${graded?'':'<button class="btn">Check answers</button>'}</form>`;
   if(graded){$('#mixedResult').focus();if($('#repeat'))$('#repeat').onclick=()=>{start();$('#mixForm input').focus()};return}
   const form=$('#mixForm');
   form.oninput=e=>{e.target.setCustomValidity('');draft.answers[+e.target.name.slice(1)]=e.target.value;if(track)save()};
   form.onsubmit=e=>{
    e.preventDefault();
    if(!form.isConnected)return;
    for(const [i,{q}] of rows.entries())if(!validResponse(q,form.querySelector('[name=q'+i+']')))return;
    const missed=rows.filter(({q},i)=>!correct(q,draft.answers[i]));
    const total=rows.length,score=total-missed.length;
    if(track){
     const prev=state.challenges[id];
     state.challenges[id]={total,last:score,best:Math.max(prev?.total===total?prev.best:0,score),tries:(prev?.tries||0)+1};
     delete state.mixed[id];
    }else state.review[id]=missed.map(({k})=>k);
    save();draw(true,score);
   };
  }
  draw();
 }
 start();
}

function projectView(id){
 const track=getTrack(id),project=track?.project;
 if(!project)return missing();
 const entry=state.portfolio[id]||{draft:'',checks:[]};
 return `<article class="reading"><a href="#paths/${id}" class="link">${icon('tree')} ${esc(track.title)}</a>
 <div class="eyebrow projectLabel">${icon('book')} Path project</div><h1>${esc(project.title)}</h1>
 ${paras(project.brief)}
 <div class="worked"><label for="draft"><strong>Your response</strong></label>
 <textarea id="draft" maxlength="6000" rows="8" placeholder="Show your reasoning. State any assumptions and check your conclusion.">${esc(entry.draft)}</textarea>
 <small id="draftStatus">Saved in this browser when storage is available. Included in progress exports. Leave personal information out.</small></div>
 <h2>Check your work</h2><p>Mark the criteria you can support with evidence in your response. These are your own checks and award no XP.</p>
 ${project.checks.map((c,i)=>`<label class="choice"><input type="checkbox" data-check="${i}" ${entry.checks[i]?'checked':''}><span>${esc(c)}</span></label>`).join('')}
 <p id="projectCount" role="status">${entry.checks.filter(Boolean).length} of ${project.checks.length} criteria checked</p>
 <details class="card"><summary>Compare with a worked response</summary>${paras(project.model)}<p>Where does your reasoning differ? Revise one sentence or calculation and explain why.</p></details>
 <details class="card"><summary>Revisit the lessons</summary>${itemsOf(track).map(l=>`<a class="link" href="#lesson/${l.id}/0/${id}">${esc(l.title)}</a>`).join('')}</details>
 <div class="actions"><a href="#challenge/${id}" class="btn">Take the challenge</a><a class="link" href="#dashboard">Dashboard</a></div></article>`;
}
function bindProject(id){
 const draft=$('#draft');if(!draft)return;
 const checks=$$('[data-check]');
 function storeWork(){
  const text=draft.value,flags=checks.map(el=>el.checked),count=flags.filter(Boolean).length;
  if(text.trim()||count)state.portfolio[id]={draft:text,checks:flags};else delete state.portfolio[id];
  const ok=save();
  $('#draftStatus').textContent=`${text.length} / 6000 · ${ok?'Saved on this device. Included in exports.':'Temporary. Export before closing.'}`;
  $('#projectCount').textContent=count+' of '+checks.length+' criteria checked';
 }
 draft.oninput=storeWork;
 checks.forEach(el=>el.onchange=storeWork);
}
