'use strict';
// Diagram geometries use a 400 by 160 viewBox. Each has a parallel text description.
// A model returns [visual markup, text] and reads only the slider values.
const models=Object.create(null);
function model(id,section,prompt,sliders,draw){
 labs[id]=[section,prompt,sliders];models[id]=draw;
}
const repeatSvg=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const point=(x,y,r=6,color='var(--link)')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="none"/>`;
const caption=(x,y,t,fill='currentColor',size=16)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" stroke="none" text-anchor="middle">${esc(t)}</text>`;
const segment=(d,color='var(--link)',width=3)=>`<path d="${d}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
const box=(x,y,w,h,fill)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="none" rx="4"/>`;
const roundTo=n=>+n.toFixed(3);
model('balance',2,'Balance x + 3 = 8',[['Value of x',0,9,4],['Subtract from both sides',0,3,0]],(x,k)=>{
 const left=x+3-k,right=8-k;
 const blocks=(n,at,color)=>repeatSvg(n,i=>box(at+(i%4)*30,96-30*Math.floor(i/4),26,26,color));
 return [plot(blocks(left,40,'var(--link)')+blocks(right,246,'var(--ok)')+caption(200,82,left===right?'=':left>right?'>':'<','currentColor',30)+caption(98,149,`${x} + 3 − ${k}`)+caption(303,149,`8 − ${k}`)),
 `Left side ${left}, right side ${right}. ${left===right?'Balanced. The solution is x = 5.':`The left side is ${Math.abs(left-right)} ${left<right?'below':'above'} the right side.`} Subtracting the same number preserves the gap.`];
});
model('distribution',1,'Split one rectangle into two',[['Rows',1,6,3],['Columns on the left',1,7,4],['Columns on the right',1,6,2]],(a,b,c)=>{
 const start=200-(b+c)*14;
 return [plot(repeatSvg(a,i=>repeatSvg(b+c,j=>box(start+28*j,32+20*i,25,17,j<b?'var(--link)':'var(--ok)')))+caption(start+b*14,21,b)+caption(start+b*28+c*14,21,c)),`${a} × (${b} + ${c}) = ${a*b} + ${a*c} = ${a*(b+c)} squares. Both parts have the same ${a} rows.`];
});
model('inequalities',1,'Which numbers satisfy x > 2?',[['Test x',-5,5,2]],x=>{
 const pos=x=>200+31*x;
 return [plot(segment('M25 85H380','currentColor',1)+segment('M270 85H385l-11 -7M385 85l-11 7')+point(pos(2),85,8)+point(pos(2),85,5,'var(--panel)')+repeatSvg(11,i=>caption(pos(i-5),115,i-5))+segment(`M${pos(x)} 44v21`,'var(--focus)',3)+caption(pos(x),32,'x','var(--focus)')),
 `${x} ${x>2?'is':'is not'} greater than 2. The open circle excludes 2. The highlighted ray includes every real number to its right, including fractions.`];
});
model('slope',2,'Connect the origin to a second point',[['Run (horizontal change)',1,8,5],['Rise (vertical change)',-4,4,3]],(a,b)=>{
 const x=60+34*a,y=80-b*17;
 return [plot(segment('M22 80H380M60 4V156','currentColor',1)+segment(`M60 80H${x}V${y}`,'var(--ok)',2)+segment(`M60 80L${x} ${y}`)+point(60,80)+point(x,y)+caption(60+a*17,b<0?68:104,a)+caption(x+24,y+(b>0?10:0),b)),
 `From (0, 0) to (${a}, ${b}), slope = rise ÷ run = ${b}/${a} ≈ ${roundTo(b/a)}. ${b<0?'The line falls to the right.':b>0?'The line rises to the right.':'The line is horizontal.'} The axes use different drawing scales.`];
});
model('diagonals',2,'Find the diagonal',[['Horizontal leg',1,10,4],['Vertical leg',1,8,3]],(a,b)=>{
 const x=95+15*a,y=143-15*b;
 return [plot(segment(`M95 143H${x}V${y}Z`)+segment(`M${x-10} 143v-10h10`,'currentColor',1)+caption(95+a*7.5,159,a)+caption(x+20,147-7.5*b,b)+caption(80+a*7.5,129-7.5*b,roundTo(Math.hypot(a,b)),'var(--ok)')),
 `The two smaller squares have areas ${a*a} and ${b*b}. Their sum is ${a*a+b*b}. The diagonal length is √${a*a+b*b} ≈ ${roundTo(Math.hypot(a,b))} units.`];
});
model('percentages',1,'Shade a hundred square',[['Percent shaded',0,100,35]],a=>[
 plot(repeatSvg(100,i=>box(122+16*(i%10),2+16*Math.floor(i/10),14,14,i<a?'var(--link)':'var(--line)'))),
 `${a} of 100 squares = ${a}% = ${a}/100 = ${a/100}. Each row adds ten percentage points.`]);
model('formulas',2,'Count atoms in Fe₂O₃',[['Formula units',1,4,2]],n=>{
 const units=repeatSvg(n,i=>{
  const x=200+(i-(n-1)/2)*94;
  return box(x-42,10,84,104,'var(--raised)')+point(x-14,40,12)+point(x+14,40,12)+repeatSvg(3,j=>point(x-24+24*j,84,10,'var(--focus)'));
 });
 return [plot(units+caption(110,147,'Top row · Fe','var(--link)')+caption(290,147,'Bottom row · O','var(--focus)')),
 `${n} × Fe₂O₃ contains ${n*2} iron atoms and ${n*3} oxygen atoms. Each box counts one formula unit. The dots show counts only, independent of the solid’s structure.`];
});
model('atoms',2,'Build a mass number',[['Protons',1,9,6],['Neutrons',0,10,6]],(a,b)=>{
 const row=(n,y,color)=>repeatSvg(n,i=>point(40+i*35,y,13,color));
 return [plot(row(a,47,'var(--link)')+row(b,120,'var(--ok)')+caption(200,19,'Protons')+caption(200,92,'Neutrons')),
 `${a} protons + ${b} neutrons = mass number ${a+b}. The proton count determines the element. This is a counting model. Some combinations are unstable or unbound.`];
});
model('force-map',2,'Compare opposing forces',[['Leftward force (N)',0,15,5],['Rightward force (N)',0,15,8]],(a,b)=>{
 function arrow(f,dir){
  if(!f)return '';
  const x=200+dir*28,d=dir*10*f;
  return segment(`M${x} 80h${d}l${-dir*7} -6M${x+d} 80l${-dir*7} 6`,dir>0?'var(--link)':'var(--ok)');
 }
 return [plot(box(177,57,46,46,'var(--muted)')+arrow(a,-1)+arrow(b,1)+caption(104,50,a+' N')+caption(298,50,b+' N')),
 `Right is positive. ${b} − ${a} = ${b-a} N. ${b===a?'Balanced forces mean constant velocity, which could be zero.':'The object accelerates to the '+(b>a?'right.':'left.')}`];
});
model('kinetic',2,'Change speed and compare energy',[['Speed (m/s)',1,10,4],['Mass (kg)',1,5,2]],(v,m)=>{
 const k=m*v*v/2;
 return [`At ${v} m/s${meter(k,1000,'Original energy in joules')}<br>At ${2*v} m/s${meter(k*4,1000,'Double speed energy in joules')}`,
 `½ × ${m} × ${v}² = ${k} J. Doubling speed gives ${4*k} J, four times the kinetic energy. Both scales run from 0 to 1,000 J.`];
});
model('waves',3,'Fit waves into a six-meter window',[['Full cycles',1,8,3],['Amplitude (cm)',1,5,4]],(n,a)=>{
 const wave=repeatSvg(361,i=>`${i?'L':'M'}${20+i} ${80-a*11*Math.sin(2*Math.PI*i*n/360)}`);
 return [plot(segment('M20 80H380','currentColor',1)+segment(wave)+caption(200,158,'6 meters')),
 `${n} complete cycles span 6 m. Wavelength = 6 ÷ ${n} ≈ ${roundTo(6/n)} m. The height above the center line is ${a} cm. Vertical scale enlarged.`];
});
model('levers',2,'Balance two turning effects',[['Left force (N)',1,10,4],['Left distance (m)',1,5,3],['Right force (N) at 2 m',1,10,6]],(a,b,c)=>{
 const down=(x,n)=>segment(`M${x} ${98-8*n}V98l-6 -7M${x} 98l6 -7`);
 return [plot(segment('M15 108H385','currentColor',5)+segment('M200 110l-15 26h30Z','var(--ok)')+down(200-34*b,a)+down(268,c)+caption(200-17*b,132,b+' m')+caption(250,132,'2 m')),
 `Left ${a*b} N·m, right ${2*c} N·m. ${a*b===2*c?'The turning effects balance.':(a*b>2*c?'Left':'Right')+' side turns down.'} The bar is ideal and weightless, with both forces perpendicular to it.`];
});
model('thermostat',2,'What does the controller remember?',[['Current temperature (°C)',16,24,20],['Heater before reading (0 off, 1 on)',0,1,1]],(a,b)=>{
 const on=a<=18||a<22&&b===1;
 return [plot(segment('M40 80H120','var(--link)',9)+segment('M120 80H280','var(--muted)',9)+segment('M280 80H360','var(--bad)',9)+caption(82,52,'On')+caption(200,52,'Keep state')+caption(322,52,'Off')+caption(120,118,'18 °C')+caption(280,118,'22 °C')+point(40+(a-16)*40,80,9,'var(--focus)')),
 `At ${a} °C the heater is now ${on?'on':'off'}. ${a<=18?'18 °C or less switches it on.':a>=22?'22 °C or more switches it off.':'Within the band, the previous setting decides the result.'}`];
});
model('species-counts',2,'Compare two groups of ten birds',[['Birds of species A',0,10,5]],n=>[
 plot(repeatSvg(10,i=>point(38+i*36,72,14,i<n?'var(--link)':'var(--ok)')+caption(38+i*36,116,i<n?'A':'B'))),
 `A has ${n} birds and B has ${10-n}. This sample contains ${n===0||n===10?'one species':'two species'}. A split of five and five is the most even possible here.`]);
model('parallel-work',2,'Split a ten-minute job',[['Minutes that must run in sequence',0,10,2],['Workers',1,8,4]],(a,b)=>{
 const t=a+(10-a)/b;
 return [`One worker${meter(10,10,'Single worker time')}<br>${plural(b,'worker')}${meter(t,10,'Shared time')}`,
 `${a} min + ${10-a} min ÷ ${b} ≈ ${roundTo(t)} min. Speedup ≈ ${roundTo(10/t)}×. This model assumes perfectly divisible work and no coordination cost.`];
});
model('main-idea',2,'Reveal the evidence one sentence at a time',[['Sentences visible',1,3,1]],n=>{
 const lines=['The library now opens an hour earlier.','It also lends books at the bus station.','On Fridays, volunteers deliver books to readers who cannot travel.'];
 return [lines.slice(0,n).map((line,i)=>`<p><b>${i+1}.</b> ${line}</p>`).join(''),
 ['Opening hours fit the first detail. Will that idea cover the next one?','Opening hours alone cannot explain the bus station. What do the two changes make easier?','The library is making books easier to reach. This statement connects time, location and delivery.'][n-1]];
});
model('inference',2,'Compare explanations',[['Clues available',1,3,2]],n=>[
 ['A wet umbrella lies by the door.','A dry towel hangs beside it.','Outside, drops are falling onto the sidewalk.'].slice(0,n).map(t=>`<p>${t}</p>`).join(''),
 ['Rain is possible. Someone might also have rinsed the umbrella.','A towel nearby leaves both explanations open.','Drops outside strengthen the rain explanation. We still do not know who used the umbrella.'][n-1]]);
model('redshift',2,'Shift a spectral line',[['Observed wavelength (nm)',400,700,550]],a=>{
 const scale=x=>30+340*(x-400)/300;
 return [plot(segment('M30 45H370M30 112H370','currentColor',1)+segment(`M${scale(500)} 31v28`,'var(--ok)',5)+segment(`M${scale(a)} 98v28`,'var(--link)',5)+caption(200,20,'Laboratory · 500 nm')+caption(200,88,'Observed · '+a+' nm')+caption(30,150,400)+caption(370,150,700)),
 `z = (${a} − 500) ÷ 500 = ${(a-500)/500}. ${a===500?'No shift.':a>500?'Redshift. The observed wavelength is longer.':'Blueshift. The observed wavelength is shorter.'} Both scales run from 400 to 700 nanometers.`];
});
model('loop-counter',3,'Step through a counting loop',[['Items visited',0,6,2],['Count values at least',1,9,5]],(a,b)=>{
 const values=[3,6,5,2,8,7],seen=values.slice(0,a),n=seen.filter(v=>v>=b).length;
 return [plot(values.map((v,i)=>box(22+i*60,42,52,54,i<a?'var(--raised)':'var(--bg)')+caption(48+i*60,77,v)+caption(48+i*60,125,i<a?v>=b?'+1':'+0':'–',i<a&&v>=b?'var(--ok)':'var(--muted)')).join('')),
 `Visited ${a} of 6. Count = ${n}. ${a?'The last value '+seen[a-1]+(seen[a-1]>=b?' met':' missed')+' the threshold of '+b+'.':'Start the counter at zero.'} A dash marks a value you have yet to visit.`];
});
model('matrix-vector',2,'Trace one row at a time',[['First input',-4,4,3],['Second input',-4,4,1],['Active row',1,2,1]],(a,b,r)=>{
 const x=r===1?2:-1,y=r===1?3:4;
 const pair=(u,v,left)=>caption(left,60,u)+caption(left,113,v);
 return [plot(box(17,25+(r-1)*53,130,50,'var(--raised)')+box(307,25+(r-1)*53,75,50,'var(--raised)')+pair(2,-1,53)+pair(3,4,113)+caption(171,86,'×')+pair(a,b,225)+caption(277,86,'=')+pair(2*a+3*b,-a+4*b,344)+segment('M30 25h-12v103h12M132 25h13v103h-13M208 25h-12v103h12M243 25h12v103h-12M320 25h-12v103h12M368 25h12v103h-12','var(--link)',2)),
 `Row ${r} gives ${x} × (${a}) + ${y} × (${b}) = ${x*a+y*b}. The output entries are ${2*a+3*b} and ${-a+4*b}, in that order.`];
});
model('map-scale',2,'Compare a route and a shortcut',[['East on map (cm)',1,8,4],['North on map (cm)',1,5,3],['Meters per centimeter',1,100,50]],(a,b,c)=>{
 const x=85+a*24,y=140-b*24;
 return [plot(segment(`M85 140H${x}V${y}`)+`<path d="M85 140L${x} ${y}" stroke-dasharray="5 5" stroke="var(--ok)" stroke-width="2"/>`+caption(85+12*a,158,a+' cm')+caption(x+40,145-b*12,b+' cm')+point(85,140)+point(x,y)),
 `At 1 cm to ${c} m, the two legs total (${a} + ${b}) × ${c} = ${(a+b)*c} m. The dashed shortcut would be about ${roundTo(Math.hypot(a,b)*c)} m if it were passable. Distances assume level ground.`];
});
