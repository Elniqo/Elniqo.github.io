const labs={
 'floor-plan':[1,'Draw a room at 1 cm per meter',[['Length in meters',1,10,7],['Width in meters',1,7,4]]],
 'solar-storage':[2,'Can you cover the demand?',[['Energy collected (Wh)',0,200,100],['Percentage delivered',1,100,80],['Evening demand (Wh)',0,200,85]]],
 'wait-times':[2,'Change the longest wait',[['Last person’s wait (minutes)',6,65,15]]],
 
 variables:[6,'Substitute a value for x',[['x',-6,6,2]]],
 binary:[1,'Turn the four bits on or off',[['Eights',0,1,0],['Fours',0,1,1],['Twos',0,1,1],['Ones',0,1,0]]],
 motion:[1,'An out-and-back trip',[['Outward distance (m)',0,10,7],['Return distance (m)',0,10,3]]],
 'signal-delay':[2,'Travel time for a reply',[['One-way distance (thousand km)',30,900,300]]],
 suffrage:[2,'Examine voting rights over time',[['Event',1,3,1]]],
 
 fractions:[1,'How much of the strip is filled?', [['Equal parts',1,12,5],['Shaded parts',0,5,3]]],
 'place-value':[1,'Build a three-digit number',[['Hundreds',1,9,2],['Tens',0,9,0],['Ones',0,9,5]]],
 'reading-data':[1,'Compare two counts',[['Day one',0,20,6],['Day two',0,20,11]]],
 'negative-numbers':[2,'Walk a number line',[['Start',-5,5,2],['Move',-5,5,-4]]]
};
function labHTML(l,pos){
 const lab=labs[l.id];if(!lab||pos!==lab[0])return '';
 return `<section class="lab" data-id="${l.id}"><h3>${lab[1]}</h3>${lab[2].map(([label,min,max,v],i)=>`<label>${label} <b id="v${i}">${v}</b><input type="range" min="${min}" max="${max}" value="${v}"></label>`).join('')}<div class="drawing"></div><output></output></section>`;
}
const plot=content=>`<svg viewBox="0 0 400 160" aria-hidden="true" stroke="currentColor" fill="none">${content}</svg>`;
function bindLab(){
 const el=$('.lab');if(!el)return;
 const inputs=$$('.lab input'),id=el.dataset.id;
 function draw(){
  if(id==='fractions')inputs[1].max=inputs[0].value;
  const [a,b,c]=inputs.map((e,i)=>+($('#v'+i).textContent=e.value));
  let figure='',label='';
  if(models[id]){[figure,label]=models[id](a,b,c)}else if(id==='floor-plan'){
   figure=plot(`<rect x="100" y="10" width="${a*20}" height="${b*20}" fill="var(--raised)" stroke="var(--link)" stroke-width="2"/>${Array.from({length:a-1},(_,j)=>`<path opacity=".3" d="M${120+j*20} 10v${b*20}"/>`).join('')}${Array.from({length:b-1},(_,j)=>`<path opacity=".3" d="M100 ${30+j*20}h${a*20}"/>`).join('')}`);
   label=`Draw a rectangle ${a} cm by ${b} cm on paper. The actual room covers ${a*b} square meters.`;
  }else if(id==='solar-storage'){
   const v=a*b/100;
   figure='Delivered energy'+meter(v,200,'Watt-hours delivered')+'Demand'+meter(c,200,'Watt-hours required');
   label=`${a} × ${b}/100 = ${v} Wh delivered. ${v>=c?'Surplus':'Shortfall'} of ${Number(Math.abs(v-c).toFixed(2))} Wh, assuming no other limits.`;
  }else if(id==='wait-times'){
   label=`2, 3, 4, 6, ${a} minutes. Mean = ${(15+a)/5} minutes. Median = 4 minutes. The middle position stays the same.`;
  }else if(id==='variables'){
   const x=200+a*28,y=88-9*a;
   figure=plot(`<path opacity=".45" d="M17 94H383 M200 5V150"/><path stroke="var(--link)" stroke-width="3" d="M32 142L368 34"/><path stroke-dasharray="4" d="M${x} 94V${y}H200"/><circle cx="${x}" cy="${y}" r="6" fill="var(--focus)"/><g fill="currentColor" stroke="none" font-size="13"><text x="14" y="16">y = 3x + 2</text><text x="207" y="14">y</text><text x="378" y="117">x</text><text x="31" y="118">−6</text><text x="365" y="118">6</text><text x="184" y="110">0</text><text x="382" y="16" text-anchor="end">(${a}, ${3*a+2})</text></g>`);
   label=`3(${a}) + 2 = ${3*a} + 2 = ${3*a+2}. Each step right adds 3 to the result.`;
  }else if(id==='motion'){
   figure=plot(`<path d="M10 90H390" opacity=".35"/><path stroke="var(--link)" stroke-width="6" d="M200 65h${18*a}"/><path stroke="var(--focus)" stroke-width="6" d="M${200+18*a} 83h${-18*b}"/><circle cx="${200+18*(a-b)}" cy="83" r="6" fill="var(--focus)"/><g stroke="none" fill="currentColor" font-size="14" text-anchor="middle"><text x="200" y="111">0 m</text><text x="26" y="111">−10</text><text x="376" y="111">10</text></g>`);
   label=`Right ${a} m, then left ${b} m. Distance = ${a+b} m. Displacement = ${a-b} m.`;
  }else if(id==='binary'){
   const bits=inputs.map(x=>+x.value);
   label=bits.join('')+' = '+bits.map((b,i)=>b*2**(3-i)).join(' + ')+' = '+bits.reduce((v,x)=>2*v+x,0);
  }else if(id==='signal-delay'){
   label=`At about 300,000 km/s, a signal travels ${a*1000} km in ${(a/300).toFixed(2)} s (rounded). An immediate reply arrives after about ${(a/150).toFixed(2)} s.`;
  }else if(id==='suffrage'){
   label=['1870 · The Fifteenth Amendment prohibited denying citizens a vote on grounds of race, color or previous enslavement.','1920 · The Nineteenth Amendment prohibited denying citizens a vote on the basis of sex.','1965 · The Voting Rights Act addressed barriers that continued to exclude Black voters.'][a-1];
  }else if(id==='fractions'){
   figure=`<div style="display:flex">${Array.from({length:a},(_,i)=>`<div style="flex:1;height:55px;border:1px solid var(--ink);background:${i<b?'var(--blue)':'transparent'}"></div>`).join('')}</div>`;
   label=`${b} of ${a} equal pieces · ${b}/${a} of the whole`;
  }else if(id==='place-value'){
   label=`${a} × 100 + ${b} × 10 + ${c} × 1 = ${100*a+10*b+c}`;
  }else if(id==='reading-data'){
   figure=[a,b].map((v,i)=>`<div>Day ${i+1} · ${v}</div>${meter(v,20,'Day '+(i+1))}`).join('');
   label=`The counts differ by ${Math.abs(a-b)}. Both bars use 20 as their maximum.`;
  }else if(id==='negative-numbers'){
   const x=t=>200+t*18;
   figure=plot(`<path d="M20 85H380"/>${Array.from({length:11},(_,i)=>`<path d="M${x(2*i-10)} 80v10"/><text x="${x(2*i-10)}" y="110" stroke="none" fill="currentColor" text-anchor="middle" font-size="14">${2*i-10}</text>`).join('')}<path d="M${x(a)} 85Q${x(a+b/2)} 0 ${x(a+b)} 85" stroke="var(--link)" stroke-width="3"/><circle cx="${x(a)}" cy="85" r="5" fill="var(--link)"/><circle cx="${x(a+b)}" cy="85" r="6" fill="var(--focus)"/>`);
   label=`Start at ${a}. Move ${Math.abs(b)} steps ${b<0?'left':'right'} to ${a+b}.`;
  }
  $('.drawing').innerHTML=figure;$('.lab output').textContent=label;
 }
 el.oninput=draw;draw();
}
function generator(){
 const g=$('#generator');
 const next=()=>{
  const rand=k=>Math.floor(Math.random()*k),a=rand(6)+2,b=rand(9)+1,x=rand(15)-7;
  const q={q:`Find ${a}x + ${b} when x = ${x}.`,answer:a*x+b,why:`Multiply first. ${a}(${x}) = ${a*x}. Add ${b} to get ${a*x+b}.`};
  g.innerHTML=`<details open class="card"><summary>Extra substitution practice</summary><form id="extra">${promptHTML(q,0,'')}<div class="actions"><button class="btn secondary">Check</button><button type="button" class="link" id="another">New problem</button></div><div role="status" id="extraResult"></div></form></details>`;
  $('#another').onclick=next;
  $('#extra').oninput=e=>e.target.setCustomValidity('');
  $('#extra').onsubmit=e=>{e.preventDefault();const input=$('#extra input');if(validResponse(q,input))$('#extraResult').innerHTML=feedback(q,input.value)};
 };
 next();
}
