'use strict';
const searches=new Map(),expanded=new Set();
let courses=[], lessons=[], byId;
function organize(paths,items){
  courses=paths.flatMap((stage,i)=>Object.entries(stage).flatMap(([subject,names])=>names.map(name=>{
    const list=items.filter(l=>l.stage===i+1&&l.subject===subject&&l.course===name);
    return {stage:i+1,subject,name,slug:name.toLowerCase().replace(/[^a-z0-9]+/g,'-'),list};
  })));
  lessons=courses.flatMap(c=>c.list);
  byId=new Map(lessons.map(l=>[l.id,l]));
}
const stats=list=>list.filter(l=>mastered(l.id)).length;
const plural=(n,t)=>n+' '+t+(n===1?'':'s');
function meter(n,total,label='Mastery'){
 return `<div class="meter" role="progressbar" aria-label="${esc(label)}" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${n}"><div style="width:${100*n/total}%"></div></div>`
}
function home(){
 const recent=state.recent[0],next=recommend();
 const track=getTrack(state.path);
 const step=track&&track.lessons.find(id=>!mastered(id));
 const resume=track?step?'lesson/'+step+'/'+(state.seen[step]||0)+'/'+track.id:'paths/'+track.id:recent?'lesson/'+(mastered(recent)?next.id:recent):'';
 const picks=['variables','recall','bridges','kardashev'].map(x=>byId.get(x)).filter(Boolean);
 return landing(resume,
  `<section><div class="spread"><h2>Featured lessons</h2><a class="link" href="#paths">${icon("tree")} Study paths</a></div><div class="features">${picks.map(l=>lessonRow(l)).join('')}</div></section>`,i=>{
    const list=lessons.filter(l=>l.stage===i);
    return list.length?`<div class="stagefoot"><span>${plural(list.length,'lesson')}</span><span>${Math.round(stats(list)/list.length*100)}% mastered</span></div>${meter(stats(list),list.length,stages[i-1])}`:''
 });
}
function lessonRow(l,showSubject=true){
 return `<a href="#lesson/${l.id}" class="row s${l.stage}"><span class="tile">${icon(mastered(l.id)?'check':state.seen[l.id]!==undefined?'play':'book')}</span><span class="grow"><small>${esc(showSubject?l.subject+' · '+l.course:l.unit)}</small><strong>${esc(l.title)}</strong><span class="meta">${icon('time')} ${l.minutes} min · ${l.difficulty} · ${mastered(l.id)?'Mastered':l.id in state.seen?'In progress':'Available'}</span></span></a>`;
}
const select=(id,label,options,val='')=>`<label class="field">${label}<select id="${id}">${options.map(([value,text])=>`<option value="${esc(value)}" ${String(val)===String(value)?'selected':''}>${esc(text)}</option>`).join('')}</select></label>`;
function catalog(id,slug){
 const stage=Number(id)||0, c=courses.find(c=>c.stage===stage&&c.slug===slug);
 if(slug)return c?.list.length?courseView(c):missing();
 if(stage<0||stage>4||!Number.isInteger(stage))return missing();
 return `<div class="eyebrow">${icon('compass')} Learn</div><div class="spread"><h1>Explore the curriculum</h1><a class="btn secondary" href="#paths">${icon('tree')} Study paths</a></div>
 <div class="stageNav">${['All stages',...stages].map((t,i)=>`<a class="tab s${i}" href="#learn${i?'/'+i:''}" ${i===stage?'aria-current="page"':''}>${i?art(i):''}${t}</a>`).join('')}</div>
 <div class="filters"><label class="field">Search<input id="query" type="search" placeholder="Find a lesson, skill or course" maxlength="120"></label>
 ${select('subject','Subject',[['','All subjects'],...[...new Set(courses.filter(c=>!stage||stage===c.stage).map(c=>c.subject))].map(s=>[s,s])])}
 ${select('difficulty','Difficulty',[['','All levels'],...[...new Set(lessons.map(l=>l.difficulty))].map(s=>[s,s])])}
 ${select('completion','Progress',[['','All lessons'],['new','New'],['progress','In progress'],['mastered','Mastered'],['saved','Saved']])}</div>
 <div class="spread"><span id="count" role="status"></span><button class="link" id="clear">Clear filters</button></div><div id="matches"></div>`;
}
function bindCatalog(stage){
 const controls=$$('.filters input,.filters select');
 const prior=searches.get(stage);
 if(prior)controls.forEach((c,i)=>c.value=prior[i]);
 function filter(){
  searches.set(stage,controls.map(c=>c.value));
  const [text,subject,diff,completion]=controls.map(c=>c.value), terms=text.toLowerCase().trim().split(/\s+/);
  const match=s=>terms.every(t=>s.toLowerCase().includes(t));
  const available=[],planned=[];
  for(const c of courses){
   if((stage&&c.stage!==stage)||(subject&&subject!==c.subject))continue;
   const tags=[c.subject,c.name,stages[c.stage-1]].join(' ');
   if(!c.list.length&&!diff&&!completion&&match(tags))planned.push(c);
   const list=c.list.filter(l=>(!diff||l.difficulty===diff)&&(!completion||(completion==='saved'?state.saved.includes(l.id):completion===(mastered(l.id)?'mastered':l.id in state.seen?'progress':'new')))&&match([tags,l.title,l.unit,l.topic,...l.goals,...l.topics].join(' ')));
   if(list.length)available.push({c,list});
  }
  const count=available.reduce((a,b)=>a+b.list.length,0);
  $('#count').textContent=plural(count,'available lesson')+' · '+plural(available.length,'course')+' with lessons';
  const branch=({c,list})=>`<section class="branch s${c.stage}"><div class="branchHead"><div class="kicker">Stage 0${c.stage} · ${esc(c.subject)}</div><h2><a href="#learn/${c.stage}/${c.slug}">${esc(c.name)}</a></h2>
  <p>${stats(c.list)} of ${c.list.length} available lessons mastered</p>${meter(stats(c.list),c.list.length,c.name)}
  <a class="link" href="#learn/${c.stage}/${c.slug}">${icon('tree')} Course map</a></div><div class="tree">${list.map(l=>lessonRow(l,false)).join('')}</div></section>`;
  const grouped=new Map();
  for(const pair of available){
   const k=pair.c.stage+'-'+pair.c.subject;
   if(!grouped.has(k))grouped.set(k,[]);
   grouped.get(k).push(pair);
  }
  const useGroups=available.length>6&&!text.trim()&&!subject&&!completion&&!diff;
  const results=useGroups?[...grouped].map(([k,group])=>{
   const {stage,subject}=group[0].c,items=group.flatMap(p=>p.list);
   return `<details class="catalogGroup s${stage}" data-group="${esc(k)}" ${expanded.has(k)?'open':''}>
   <summary><span class="subjectIcon">${icon(subjectIcons[subject]||"book")}</span><span class="grow"><b>${esc(subject)}</b><small>${stages[stage-1]} · ${plural(group.length,'course')} · ${plural(items.length,'lesson')}</small></span>
   <span class="meta">${stats(items)} / ${items.length} mastered</span>
   <svg class="i" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 5 7 7-7 7"/></svg></summary>
   ${group.map(branch).join('')}</details>`;
  }).join(''):available.map(branch).join('');
  $('#matches').innerHTML=(!count?`<p class="card">No available lessons match these filters. Try a different subject or clear the filters.</p>`:'')+results+
  (planned.length?`<details class="card" ${count?'':'open'}><summary>${plural(planned.length,'planned course')}</summary><p>These subjects are on the roadmap. Lessons will appear here when available.</p>${planned.map(c=>`<p>${esc(c.subject)} · <strong>${esc(c.name)}</strong> · Planned</p>`).join('')}</details>`:'');
 }
 $('#matches').addEventListener('toggle',e=>{
  const k=e.target.dataset.group;if(k)e.target.open?expanded.add(k):expanded.delete(k);
 },true);
 controls.forEach(c=>c.oninput=filter);
 $('#clear').onclick=()=>{controls.forEach(c=>c.value='');filter();$('#query').focus()};
 filter();
}
function courseView(c){
 return `<section class="s${c.stage}"><a class="link" href="#learn/${c.stage}">${stages[c.stage-1]} / ${esc(c.subject)}</a><h1>${esc(c.name)}</h1>
 <p>Recommended order · ${stats(c.list)} of ${c.list.length} available lessons mastered. Start anywhere.</p>${meter(stats(c.list),c.list.length,c.name)}
 <div class="courseList">${c.list.map(l=>`<div class="branch"><div class="branchHead"><strong>${esc(l.topic)}</strong><p>Before starting · ${esc(l.requires)}</p>${prerequisites(l)}</div>${lessonRow(l,false)}</div>`).join('')}</div></section>`;
}
