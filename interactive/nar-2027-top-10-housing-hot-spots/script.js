const descriptions = {
  "Cincinnati, OH-KY-IN": "Better affordability could bring more buyers back to the market",
  "Greensboro-High Point, NC": "The only market on this year's list that outperforms the nation on all ten factors",
  "Kansas City, MO-KS": "Lower mortgage rates could make a bigger difference for younger buyers",
  "Minneapolis-St. Paul-Bloomington, MN-WI": "Homes for sale are relatively well aligned with local incomes",
  "Mobile, AL": "Local households could drive more home sales",
  "Omaha-Council Bluffs, NE-IA": "New construction could help meet additional housing demand",
  "Palm Bay-Melbourne-Titusville, FL": "Lower rates could help younger buyers, while home equity could help existing owners move",
  "Phoenix-Mesa-Chandler, AZ": "Strong home equity and domestic migration, but affordability remains a challenge",
  "Raleigh-Cary, NC": "A growing market where housing supply is relatively well aligned with local incomes",
  "Scranton--Wilkes-Barre, PA": "Faster income growth and lower rates could help more younger buyers"
};
const metros=[
['Raleigh-Cary, NC','Raleigh',-78.6382,35.7796,[-0.8,0.3,6.1,84.6,65.9,5.8,2.2,84.4,12.5,7.2]],
['Palm Bay-Melbourne-Titusville, FL','Palm Bay',-80.5887,28.0345,[-0.2,-0.3,7.1,81.4,69.3,1.9,0.2,75.1,14.2,5.5]],
['Scranton--Wilkes-Barre, PA','Scranton',-75.6624,41.409, [0.4,0.1,7.0,74.6,58.4,14.7,0.1,74.2,2.2,0.8]],
['Mobile, AL','Mobile',-88.0399,30.6954,[3.6,1.2,5.6,78.2,61.1,15.0,-0.4,82.2,-2.4,2.7]],
['Kansas City, MO-KS','Kansas City',-94.5786,39.0997,[-1.1,0.0,6.0,79.8,65.0,9.6,0.6,79.2,2.3,2.5]],
['Greensboro-High Point, NC','Greensboro',-79.792,36.0726,[-1.6,-0.2,5.2,79.2,64.1,12.3,0.6,73.0,3.1,3.0]],
['Omaha-Council Bluffs, NE-IA','Omaha',-95.998,41.2565,[-1.6,0.0,5.6,80.6,64.8,7.4,0.7,77.3,2.2,3.4]],
['Cincinnati, OH-KY-IN','Cincinnati',-84.512,39.1031,[-1.6,-0.2,5.5,79.9,64.1,10.3,0.3,81.6,0.8,1.9]],
['Phoenix-Mesa-Chandler, AZ','Phoenix',-112.074,33.4484,[-1.7,-0.8,6.5,86.9,66.7,6.3,0.5,66.2,4.3,4.1]],
['Minneapolis-St. Paul-Bloomington, MN-WI','Minneapolis',-93.265,44.9778,[-1.8,-0.1,5.6,83.9,58.8,7.6,0.5,83.9,2.0,2.3]]
].map(([name,short,lon,lat,values],id)=>({name,short,lon,lat,values,id,description:descriptions[name]}));
const labels=['Change in 25–44 owner-mover rate, 2022–2024','Change in 55–74 owner-mover rate, 2022–2024','Rate sensitivity, 25–44 (pp gained, 7% to 6%)','Lock-in: share of 2018–2025 loans below 6% (lower is better)','Equity share of 2025 value, 2015 buyer','Household income growth, 2023–2025','Job growth, 12-month avg YoY (Nov 2025–Oct 2026)','Listings-to-income score, Oct 2026','Net domestic migration per 1,000, 2025','Single-family permits per 1,000, Nov 2025–Oct 2026'];
const svg=d3.select('#map'),wrap=document.querySelector('#map-wrap'),tip=document.querySelector('#tooltip'),input=document.querySelector('#metro'),results=document.querySelector('#results');let states,selected=null,hovered=null,positions=new Map();
function show(d,pinned=false){hovered=d;tip.hidden=false;tip.innerHTML=`<div class="profile-header"><div class="eyebrow">2027 HOUSING HOT SPOT · INDICATOR PROFILE</div><h2>${d.name}</h2><p class="metro-description">${d.description}</p></div><div class="profile-body">`+[["Housing mobility",[0,1,2,3]],["Household finances & affordability",[4,5,7]],["Growth & housing supply",[6,8,9]]].map(([group,ids])=>`<section><div class="group">${group}</div>`+ids.map(i=>`<div class="metric"><span>${labels[i]}</span><b>${d.values[i].toFixed(1).replace('-','−')}${i===2?' pp':i<8?'%':''}</b></div>`).join('')+'</section>').join('')+'</div>';highlight()}
function position(){}
function highlight(){svg.selectAll('.marker').classed('active',d=>d===hovered||d===selected)}
function select(d){selected=d;input.value=d.name;results.hidden=true;show(d,true)}function reset(){selected=hovered=null;input.value='';results.hidden=true;show(metros[0]);highlight()}
function leave(){}
function render(){const w=Math.max(260,svg.node().clientWidth || wrap.clientWidth-12),h=Math.round(w*.54);svg.attr('viewBox',`0 0 ${w} ${h}`);svg.selectAll('*').remove();const projection=d3.geoAlbersUsa().scale(w*1.15).translate([w/2,h/2]);if(states){projection.fitExtent([[w*.035,h*.035],[w*.965,h*.965]],states);svg.append('g').selectAll('path').data(states.features).join('path').attr('class','state').attr('d',d3.geoPath(projection))}positions=new Map();const small=w<=600;const offsets={'Raleigh':[12,20],'Greensboro':[-12,-16],'Omaha':[-12,-10],'Kansas City':[12,15],'Mobile':[0,20],'Palm Bay':[12,12],'Scranton':[-10,-13],'Minneapolis':[12,-10],'Cincinnati':[12,-10],'Phoenix':[12,-10]};const points=metros.map(d=>{const p=projection([d.lon,d.lat]);let dx=0,dy=0;if(d.short==='Raleigh')dx=small?5:8;if(d.short==='Greensboro')dx=small?-5:-8;positions.set(d.id,[p[0]+dx,p[1]+dy]);return {...d,p,display:[p[0]+dx,p[1]+dy]}});const layer=svg.append('g');layer.selectAll('line').data(points.filter(d=>d.p[0]!==d.display[0])).join('line').attr('class','leader').attr('x1',d=>d.p[0]).attr('y1',d=>d.p[1]).attr('x2',d=>d.display[0]).attr('y2',d=>d.display[1]);const nodes=layer.selectAll('.marker').data(metros).join('g').attr('class','marker').attr('transform',d=>`translate(${positions.get(d.id)})`).attr('tabindex',0).attr('role','button').attr('aria-label',d=>d.name).on('pointerenter',(e,d)=>{if(e.pointerType!=='touch')show(d)}).on('pointerleave',leave).on('focus',(e,d)=>show(d)).on('blur',leave).on('click',(e,d)=>select(d)).on('keydown',(e,d)=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select(d)}if(e.key==='Escape')reset()});nodes.append('circle').attr('class','halo').attr('r',small?9:14);nodes.append('circle').attr('class','dot').attr('r',small?5.5:8);nodes.append('circle').attr('r',small?10:16).attr('fill','transparent');// Direct labels beside each metro, following the reference layout.
const font=Math.max(6,Math.min(14,w/68));
const specs={
 'Minneapolis':[['Minneapolis-St. Paul-','Bloomington, MN-WI'],0,-1,'middle'],
 'Omaha':[['Omaha-Council','Bluffs, NE-IA'],-1,0,'end'],
 'Kansas City':[['Kansas City,','MO-KS'],-1,1,'end'],
 'Phoenix':[['Phoenix-Mesa-','Chandler, AZ'],0,1,'middle'],
 'Cincinnati':[['Cincinnati,','OH-KY-IN'],0,-1,'middle'],
 'Scranton':[['Scranton--','Wilkes-Barre, PA'],0,-1,'middle'],
 'Greensboro':[['Greensboro-','High Point, NC'],-1,1,'end'],
 'Raleigh':[['Raleigh-','Cary, NC'],1,1,'start'],
 'Mobile':[['Mobile, AL'],-1,0,'end'],
 'Palm Bay':[['Palm Bay-','Melbourne-','Titusville, FL'],0,1,'middle']};
const labelLayer=svg.append('g').attr('class','metro-label-layer');
const occupied=points.map(d=>({x:d.display[0]-font*.8,y:d.display[1]-font*.8,width:font*1.6,height:font*1.6}));
const overlap=(a,b)=>a.x<b.x+b.width+2&&a.x+a.width+2>b.x&&a.y<b.y+b.height+2&&a.y+a.height+2>b.y;
for(const d of points){
 const [lines,dx,dy,anchor]=specs[d.short], [px,py]=d.display;
 const t=labelLayer.append('text').attr('class','city-label').attr('text-anchor',anchor).style('font-size',font+'px');
 lines.forEach((line,j)=>t.append('tspan').attr('x',0).attr('y',j*font*1.08).text(line));
 const box=t.node().getBBox();const gap=font+4;
 const baseX=px+dx*gap,baseY=py+(dy<0?-gap-(lines.length-1)*font*1.08:dy>0?gap+font*.65:font*.3);
 let best=null;
 for(let ring=0;ring<=12&&!best;ring++){
  for(let k=0;k<(ring?16:1);k++){
   const angle=k*Math.PI/8;let x=baseX+ring*font*.65*Math.cos(angle),y=baseY+ring*font*.65*Math.sin(angle);
   x=Math.max(3-box.x,Math.min(w-3-box.x-box.width,x));y=Math.max(3-box.y,Math.min(h-3-box.y-box.height,y));
   const rect={x:x+box.x,y:y+box.y,width:box.width,height:box.height};
   if(!occupied.some(b=>overlap(rect,b))){best={x,y,rect};break;}
  }
 }
 if(!best){const x=Math.max(3-box.x,Math.min(w-3-box.x-box.width,baseX)),y=Math.max(3-box.y,Math.min(h-3-box.y-box.height,baseY));best={x,y,rect:{x:x+box.x,y:y+box.y,width:box.width,height:box.height}};}
 occupied.push(best.rect);t.attr('transform',`translate(${best.x},${best.y})`).datum(metros[d.id]).on('pointerenter',(e,m)=>{if(e.pointerType!=='touch')show(m)}).on('click',(e,m)=>select(m));
}
highlight();if(hovered)position(hovered)}
function search(){const q=input.value.toLowerCase().trim();results.replaceChildren();const matches=metros.filter(d=>d.name.toLowerCase().includes(q)).sort((a,b)=>a.name.localeCompare(b.name,'en'));matches.forEach(d=>{const b=document.createElement('button');b.textContent=d.name;b.onclick=()=>select(d);results.append(b)});if(!matches.length)results.textContent='No matching metro areas.';results.hidden=false}input.addEventListener('input',search);input.addEventListener('focus',search);input.addEventListener('keydown',e=>{if(e.key==='Escape')results.hidden=true;if(e.key==='Enter')results.querySelector('button')?.click()});document.addEventListener('click',e=>{if(!e.target.closest('.controls'))results.hidden=true});document.querySelector('#reset').onclick=reset;show(metros[0]);let lastMapWidth=0;new ResizeObserver(()=>{const width=wrap.clientWidth;if(width!==lastMapWidth){lastMapWidth=width;render()}}).observe(wrap);d3.json('https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json').then(data=>{states=topojson.feature(data,data.objects.states);states.features=states.features.filter(d=>d.id!=='72');render()}).catch(()=>{document.querySelector('#status').textContent='Basemap could not load. Use the search field to explore metro indicators.';render()});

// Notify a cooperating parent embed whenever the content height changes.
function reportHeight(){if(window.parent!==window){window.parent.postMessage({type:"nar-visualization-height",height:Math.ceil(document.querySelector(".container").getBoundingClientRect().height)},"*")}}
new ResizeObserver(reportHeight).observe(document.querySelector(".container"));
if(document.fonts)document.fonts.ready.then(()=>{render();reportHeight()});
