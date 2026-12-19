'use strict';
const transfer=()=>`<section class="card manage"><h2>Your progress file</h2><p>${persistent?'Progress is stored in this browser.':'Progress is temporary in this browser.'} Export a copy with your scores, drafts and notes to move devices or save a backup. Import replaces this browser’s record after confirmation.</p>
 <div class="actions"><button class="btn secondary" id="export">Export progress</button><button class="btn secondary" id="import">Import progress</button><input type="file" id="upload" hidden accept=".json,application/json"></div>
 <p role="status" id="transferStatus"></p></section>
 <dialog aria-labelledby="confirmTitle"><h2 id="confirmTitle"></h2><p id="detail"></p><div class="actions"><button class="btn secondary" id="cancel" autofocus>Cancel</button><button class="btn" id="confirm">Confirm</button></div></dialog>`;
function dashboard(){
 const count=stats(lessons),xp=count*100,last=byId.get(state.recent[0]),next=recommend();
 const hist=state.history.slice().reverse(),done=lessons.filter(l=>mastered(l.id));
 const today=done.filter(l=>new Date(earned(l.id).time).toDateString()===new Date().toDateString()).length;
 const list=(ls,empty)=>ls.length?ls.map(l=>lessonRow(l)).join(''):`<p>${empty}</p>`;
 const subjects=[...new Set(lessons.map(l=>l.subject))];
 const achievements=[['Pathfinder','Score at least 80% on a path challenge',Object.values(state.challenges).some(v=>pass(v.best,v.total))],['First mastery','Pass one knowledge check',count>=1],['Across disciplines','Master lessons in three subjects',new Set(done.map(l=>l.subject)).size>=3],['Project skills','Pass an applied skills lesson',done.some(l=>l.stage===3)],['Full orbit','Master one lesson at every stage',new Set(done.map(l=>l.stage)).size===4],['Deep focus','Master ten lessons',count>=10]];
 return `<div class="eyebrow">${icon('award')} Dashboard</div><h1>Your learning</h1>
 <div class="dashIntro">
  <div class="card summary"><div class="spread"><h2>Level ${1+Math.floor(xp/500)}</h2><strong>${xp} XP</strong></div>${meter(xp%500,500,'Level progress')}<p>${500-xp%500} XP until the next level</p>
  <div class="facts"><div><b>${count}/${lessons.length}</b>Lessons mastered</div><div><b>${hist.length+state.older}</b>Assessments taken</div><div><b>${Object.keys(state.seen).length}</b>Lessons opened</div></div></div>
  <div class="card">${state.path?`<a class="link" href="#paths/${state.path}">${icon("tree")} ${esc(getTrack(state.path).title)}</a>`:""}<h2>${last&&!mastered(last.id)?'Resume learning':count===lessons.length?'Revisit a lesson':'Recommended next'}</h2>
   ${lessonRow(last&&!mastered(last.id)?last:next)}
   ${state.prefs.goal?`<p>Today’s goal · ${today} of ${state.prefs.goal} new masteries</p>${meter(Math.min(today,state.prefs.goal),state.prefs.goal,'Daily goal')}`:'<a class="link" href="#settings">Set an optional daily goal</a>'}
  </div>
 </div>
 <div class="records">
 <section><h2>Learning library</h2><div class="actions">${['Saved','Recent','Mastered','Next'].map((s,i)=>`<button class="tab" data-list="${i}" aria-pressed="${i===0}">${s}</button>`).join('')}</div>
 <div id="myList">${[[state.saved.map(x=>byId.get(x)),'Select “Save lesson” in a lesson to keep it here.'],[state.recent.map(x=>byId.get(x)),'Your last ten visits will appear here.'],[done,'Pass a knowledge check with 80% to earn your first 100 XP.'],[lessons.filter(l=>!mastered(l.id)).slice(0,3),'All available lessons mastered.']].map(([ls,t],i)=>`<div ${i?'hidden':''}>${list(ls,t)}</div>`).join('')}</div>
 <h2>Achievements</h2>
 ${achievements.map(([name,desc,yes])=>`<div class="badge ${yes?'earned':''}">${icon(yes?'award':'orbit')}<div><strong>${name} · ${yes?'Earned':'Open'}</strong><p>${desc}</p></div></div>`).join('')}
 </section>
 <section><h2>Subject mastery</h2><p>Only available lessons count toward these totals.</p>
 ${stages.map((stage,i)=>{
   const ls=lessons.filter(l=>l.stage===i+1);
   return `<details class="card s${i+1}" ${i===0?'open':''}><summary>${stage} · ${stats(ls)} / ${ls.length}</summary>${subjects.map(s=>{
     const rows=ls.filter(l=>l.subject===s);
     return rows.length?`<div class="subject"><div class="spread"><span>${esc(s)}</span><strong>${stats(rows)} / ${rows.length}</strong></div>${meter(stats(rows),rows.length,s)}</div>`:'';
   }).join('')}</details>`;
 }).join('')}</section></div>
 ${studyRecords()}<section class="history"><h2>Assessment history</h2>${state.older?`<p>Showing the latest ${hist.length} attempts. Earlier passes still count.</p>`:""}${hist.length?hist.map(h=>`<a class="spread" href="#lesson/${h.id}/${byId.get(h.id).topics.length+2}"><span>${esc(byId.get(h.id).title)}<small> · ${esc(new Date(h.time).toLocaleString())}</small></span><strong class="${pass(h.score,h.total)?'good':'bad'}">${h.score}/${h.total} · ${pass(h.score,h.total)?'Passed':'Review'}</strong></a>`).join(''):'<p>Your scores will appear here after you submit a knowledge check.</p>'}</section>
 ${transfer()}`;
}
function settings(){
 const p=state.prefs;
 return `<div class="settings"><div class="eyebrow">${icon('gear')} Settings</div><h1>Learning preferences</h1>
 <section class="card"><h2>Reading and accessibility</h2>
 <div class="two">${select('theme','Theme',[['dark','Midnight'],['light','Daylight'],['contrast','High contrast']],p.theme)}
 ${select('size','Text size',['100','112','125','150'].map(x=>[x,x+'%']),p.size)}</div>
 <label class="choice"><input type="checkbox" id="motion" ${p.motion?'checked':''}>Reduce motion</label>
 <label class="choice"><input type="checkbox" id="spacing" ${p.spacing?'checked':''}>Increase reading space</label>
 <p>Changes apply immediately. Your device’s reduced motion setting is always respected.</p></section>
 <section class="card"><h2>Daily goal</h2><p>Choose how many new lessons you want to master today. This resets at local midnight. Missing a day has no penalty.</p>
 ${select('goal','New masteries per day',[[0,'Off'],[1,'1 lesson'],[2,'2 lessons'],[3,'3 lessons'],[5,'5 lessons']],p.goal)}</section>
 ${offlinePanel()}${transfer()}<section class="card"><h2>Reset learning progress</h2><p>This clears notes, projects, saved lessons, answers, scores and XP on this device. Your reading preferences stay in place.</p>
 <button class="btn secondary" id="reset">Reset progress</button></section></div>`;
}
function message(text){$('#transferStatus').textContent=text}
function confirmChange(title,detail,onConfirm){
 const dlg=$('dialog');$('#confirmTitle').textContent=title;$('#detail').textContent=detail;
 $('#cancel').onclick=()=>dlg.close();
 $('#confirm').onclick=()=>{dlg.close();onConfirm()};
 dlg.showModal();
}
function bindAccount(page){
 if(!$('#export'))return;
 $$('[data-list]').forEach(b=>b.onclick=()=>{
  $$('[data-list]').forEach(x=>x.setAttribute('aria-pressed',b===x));
  $$('#myList>div').forEach((el,i)=>el.hidden=i!==+b.dataset.list);
 });
 if(page==='settings'){
  for(const k of Object.keys(state.prefs)){
   const el=$('#'+k);
   el.onchange=()=>{state.prefs[k]=el.type==='checkbox'?el.checked:k==='goal'?+el.value:el.value;applySettings();save()};
  }
  $('#reset').onclick=()=>confirmChange('Reset all progress?','Your scores, notes, challenges, saved lessons and project drafts will be removed. Save an export first if you want to recover them.',()=>{
   state={...defaults(),prefs:state.prefs};unlockRecord();const stored=save();render();message(stored?'Progress reset.':'Reset applies to this session only.');
  });
 }
 $('#export').onclick=()=>{
  const file=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download='Kardashev-Progress.json';a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),5000);message('Export prepared. Keep the file somewhere private.');
 };
 $('#import').onclick=()=>$('#upload').click();
 $('#upload').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';if(!file)return;
  try{
   if(file.size>10_000_000)throw Error();
   const changes=[],imported=validate(await file.text(),changes);
   confirmChange('Replace progress?',`This file contains ${imported.history.length} assessment records and ${imported.saved.length} saved lessons. It will replace your progress and preferences on this device. ${changes.length?changes.length+' old answer sets will be reset because the questions changed.':''}`,()=>{
    state=imported;unlockRecord();applySettings();const stored=save();render();message(stored?'Progress imported.':'Imported for this session only. Export before closing.');
   });
  }catch{message('Could not import this file. Use a valid Kardashev Future progress export from this curriculum, under 10 MB. Your current progress is unchanged.')}
 };
}

function unlockRecord(){try{snapshot=localStorage.getItem(key)}catch{}protectedRecord=false;persistent=true;$('#notice').textContent=''}
