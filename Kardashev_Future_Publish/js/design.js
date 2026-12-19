'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const glyphs={
 search:'M17 17l5 5 M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0',
 bolt:'M14 2 4 14h7l-1 8 10-12h-7z',
 gear:'M10 2h4l.7 2.6 2.2 1.3 2.6-.7 2 3.5-1.9 1.9v2.8l1.9 1.9-2 3.5-2.6-.7-2.2 1.3L14 22h-4l-.7-2.6-2.2-1.3-2.6.7-2-3.5 1.9-1.9v-2.8L2.5 8.7l2-3.5 2.6.7 2.2-1.3z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0',
 book:'M2 5q5-2 10 1 5-3 10-1v15q-5-2-10 1-5-3-10-1z M12 6v15',
 map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16M15 5v16',
 orbit:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0 M4 12C-6 24 19 12 22 6Q23 3 17 6',
 grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 bookmark:'M5 4q0-2 2-2h10q2 0 2 2v18l-7-5-7 5z',
 time:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 6v6l4 2',
 check:'M4 13l5 5L20 6', play:'M6 4l14 8L6 20z',
 tree:'M12 8v5M5 16v-3h14v3M9 2h6v6H9zM2 16h6v6H2zM16 16h6v6h-6z',
 compass:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M17 7l-3 7-7 3 3-7z',
 award:'M19 9A7 7 0 1 1 5 9a7 7 0 1 1 14 0 M8 15l-1 7 5-3 5 3-1-7',
 list:'M8 5h13M8 12h13M8 19h13M3 5h.1M3 12h.1M3 19h.1'
};
const icon=k=>`<svg class="i i-${k}" aria-hidden="true" viewBox="0 0 24 24"><path d="${glyphs[k]}"/></svg>`;
$('#gear').innerHTML=icon('gear');$('#search').innerHTML=icon('search');$('.xp').insertAdjacentHTML('afterbegin',icon('bolt'));
$('#skip').onclick=()=>$('#main').focus();
const stages=['Foundations','Core Knowledge','Applied Skills','Future Skills'];
const blurbs=['Build the habits and basic skills to learn anything.','Explore math, science, technology and the humanities.','Put your knowledge to work on hands-on projects.','Investigate the technologies shaping our future.'];
const art=n=>`<span class="art s${n}" aria-hidden="true"></span>`;
function landing(resume,featured='',progressBar=()=>'',path=i=>'learn/'+i){
 return `<section class="hero"><div class="frame">
 <div class="eyebrow">${icon('orbit')} An Elniqo project</div>
 <h1>Learn Today.<br><span>Build Tomorrow.</span></h1>
 <p>Free, self-paced education for everyone. Build the knowledge and skills to help humanity reach a Type I civilization.</p>
 <div class="actions"><a class="btn" href="#${resume||(byId.has('curiosity')?'lesson/curiosity':'lesson/variables')}">${icon('book')} ${resume?'Continue Learning':'Start Learning'}</a>
 <a class="btn secondary" href="#learn">${icon('compass')} Explore Curriculum</a></div>
 </div></section>
 <div class="frame home"><section><div class="spread"><h2>Learning roadmap</h2><a class="link" href="#learn">${icon('grid')} View all courses</a></div>
 <div class="road">${stages.map((s,i)=>`<a class="stage s${i+1}" href="#${path(i+1)}">${art(i+1)}<span class="kicker">Stage 0${i+1}</span><h3>${s}</h3><p>${blurbs[i]}</p>${progressBar(i+1)}</a>`).join('')}</div></section>
 ${featured}
 <section class="mission"><div>${icon('orbit')}<h2>Why a Type I civilization?</h2></div><p>Imagine a world that can use energy on a planetary scale. Reaching it would take people who can read evidence, design tools and work together. Every new skill adds to what we can do together.</p><a class="link" href="#about">Our mission</a></section></div>`;
}

// Line icons for the subject index. The separate stage artwork marks the roadmap.
Object.assign(glyphs,{
 math:'M4 6h6M7 3v6M15 6h6M4 15l6 6M4 21l6-6M15 16h6M15 20h6',
 matter:'M9 3h6M10 3v7l-6 10q-1 1 1 1h14q2 0 1-1l-6-10V3M8 14h8M10 17h.1M14 18h.1',
 pulse:'M1 12h5l4-9 4 18 4-9h5',
 leaf:'M5 18C-2 6 12 5 21 3c0 11-2 21-16 15M3 21 16 9M11 13l-.8-4M11 13l5 .6',
 code:'M7 6l-6 6 6 6M17 6l6 6-6 6M14 3l-4 18',
 world:'M21.5 12A9.5 9.5 0 1 1 2.5 12a9.5 9.5 0 1 1 19 0M2.5 12h19M12 2.5c6 5 6 14 0 19-6-5-6-14 0-19',
 temple:'M2 8l10-5 10 5H2M3 21h18M4 18h16M6 11v5M12 11v5M18 11v5',
 stack:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 blocks:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M8 5l9 5',
 speak:'M4 4h16q1 0 1 2v10q0 1-2 1h-9l-6 4v-4q-1 0-1-2V6q0-2 1-2M7 9h10M7 13h6',
 growth:'M3 3v18h18M6 15l5-5 4 3 6-8M16 5h5v5',
 people:'M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M2 20a8 6 0 0 1 16 0M17 4q6 3 0 8M19 14q4 2 3 6'
});
const subjectIcons={
 'Learning How to Learn':'stack','Reading Comprehension':'book','Basic Mathematics':'math',
 'Scientific Thinking':'search','Internet Basics':'world',Mathematics:'math',Physics:'pulse',
 Chemistry:'matter',Biology:'leaf','Computer Science':'code','Humanities and Social Sciences':'temple',
 'Earth and Space Science':'orbit',Engineering:'gear',Computing:'code',Research:'search',Business:'growth',
 Communication:'speak',Design:'compass',Space:'orbit',Energy:'bolt',Sustainability:'leaf',Materials:'blocks',Society:'people'
};
