const $=id=>document.getElementById(id),canvas=$('map'),ctx=canvas.getContext('2d'),panel=$('panel'),start=$('start'),hud=$('hud'),nav=$('nav'),notice=$('notice');
let scale=1,cx=680,cy=950,W=innerWidth,H=innerHeight,active=false,timer,choice=0,seed='Iron Dawn',layer=false;
const btn=(label,action,cls='',off=false)=>'<button class="'+cls+'" onclick="'+action+'" '+(off?'disabled':'')+'>'+label+'</button>';
const stats=o=>'<div class="stats">'+Object.entries(o).map(([k,v])=>'<div><small>'+k+'</small>'+v+'</div>').join('')+'</div>';
function say(t){notice.textContent=t;clearTimeout(timer);timer=setTimeout(()=>notice.textContent='',4200)}
function showGround(show){
 if(is3())show=false;
 if(atlasCache?.sheet?.style)atlasCache.sheet.style.display=show?'block':'none'
}
function backing(fighting=!!field){
 const d=Math.min(fighting?2:1.5,devicePixelRatio),w=Math.round(W*d),h=Math.round(H*d);
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 ctx.setTransform(d,0,0,d,0,0)
}
function resize(){cancelMap();W=innerWidth;H=innerHeight;backing();draw()}
function fit(){cancelMap();const s=Math.min(W/G.W,(H-150)/(G.H*tilt()));if(is3())travel(G.W/2,G.H/2,s*1.12);else{cx=G.W/2;cy=G.H/2;scale=s}if(is3()&&Atlas3)Atlas3.cam.tyaw=0;draw()}
const is3=()=>typeof Atlas3!=='undefined'&&!!Atlas3;
function focusAt(id){cancelMap();let c=G.land[id],s=Math.max(scale,Math.min(W,H)/(is3()?330:520));if(is3())travel(c.x,c.y,s);else{cx=c.x;cy=c.y;scale=s}draw()}
function home(){selected=me.cap;focusAt(selected);openView('')}
function zoom(f){cancelMap();if(is3())travel(cx,cy,C(scale*f,Math.min(.15,W/G.W),3.6),260);else anchorZoom(scale*f,W/2,H/2+18);draw()}
function draw(sliding=false){
 if(field){paintField();return}
 if(is3())return;
 ctx.clearRect(0,0,W,H);
 ctx.save();ctx.translate(W/2,H/2+18);ctx.scale(scale,scale*tilt());ctx.translate(-cx,-cy);
 drawAtlas(ctx,sliding);ctx.restore()
}
function slideMap(){draw(true)}
let drag=null,mapFrame=0,velocity=null,finalPaint=0;
const fingers=new Map();
function clampCamera(){
 cx=C(cx,0,G.W);cy=C(cy,0,G.H)
}
function queueMap(){
 if(!mapFrame)mapFrame=requestAnimationFrame(mapStep)
}
function mapStep(now){
 mapFrame=0;
 if(!active||field){cancelMap();return}
 if(velocity){
 const dt=C(now-velocity.last,0,32);velocity.last=now;
 if(is3())haul(W/2-dt*velocity.x/2,H/2-dt*velocity.y/2,W/2+dt*velocity.x/2,H/2+dt*velocity.y/2);else{cx-=dt*velocity.x/scale;cy-=dt*velocity.y/(scale*tilt());clampCamera()}
 const friction=Math.exp(-dt/175);velocity.x*=friction;velocity.y*=friction;
 if(Math.hypot(velocity.x,velocity.y)<.025)velocity=null;
 else queueMap()
 }
 slideMap();clearTimeout(finalPaint);
 if(!velocity&&!drag)finalPaint=setTimeout(()=>{if(active&&!field&&!drag)draw()},90);


}
function cancelMap(){
 if(mapFrame)cancelAnimationFrame(mapFrame);
 mapFrame=0;velocity=drag=null;if(typeof flight!=='undefined')flight=null;fingers.clear();clearTimeout(finalPaint)
}
function gesture(){
 const [a,b]=fingers.values();
 return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(10,Math.hypot(a.x-b.x,a.y-b.y)),r:Math.atan2(b.y-a.y,b.x-a.x)}:{...a,d:0,r:0}
}
/* move so that the ground under one point of the glass comes to lie under another */
function haul(ax,ay,bx,by){Atlas3.aim(1);const a=Atlas3.Q(ax,ay),b=Atlas3.Q(bx,by),m=420/scale;cx-=C(b[0]-a[0],-m,m);cy-=C(b[1]-a[1],-m,m);clampCamera();Atlas3.aim(.0001)}
function anchorZoom(next,x,y){
 if(is3()){Atlas3.aim(.0001);const a=Atlas3.Q(x,y);scale=C(next,Math.min(.15,W/G.W),3.6);Atlas3.aim(.0001);const b=Atlas3.Q(x,y);cx+=C(a[0]-b[0],-300/scale,300/scale);cy+=C(a[1]-b[1],-300/scale,300/scale);clampCamera();return}
 const old=scale;scale=C(next,Math.min(.15,W/G.W),3.6);
 cx+=(x-W/2)*(1/old-1/scale);cy+=(y-H/2-18)*(1/old-1/scale)/tilt();clampCamera()
}
canvas.onpointerdown=e=>{
 if(field)return fieldDown(e);
 if(!active||field||fingers.size>=2)return;
 velocity=null;if(typeof flight!=='undefined')flight=null;canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 const p=gesture();drag={...p,start:p,t:e.timeStamp,tap:!p.d,vx:0,vy:0}
};
canvas.onpointermove=e=>{
 if(field)return fieldMove(e);
 if(!drag||!fingers.has(e.pointerId))return;
 fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 const p=gesture(),dx=p.x-drag.x,dy=p.y-drag.y,dt=Math.max(4,e.timeStamp-drag.t);
 if(drag.tap&&Math.hypot(p.x-drag.start.x,p.y-drag.start.y)<6)return;
 drag.tap=false;
 if(p.d)anchorZoom(scale*p.d/drag.d,drag.x,drag.y);
 if(is3()){haul(p.x-dx,p.y-dy,p.x,p.y);if(p.d&&drag.d){let dr=p.r-drag.r;if(dr>3)dr-=6.2832;if(dr<-3)dr+=6.2832;if(Math.abs(dr)<.4)Atlas3.cam.yaw=Atlas3.cam.tyaw=C(Atlas3.cam.yaw-dr*.9,-1.2,1.2)}}
 else{cx-=dx/scale;cy-=dy/(scale*tilt());clampCamera()}
 Object.assign(drag,p,{vx:.6*drag.vx+.4*dx/dt,vy:.6*drag.vy+.4*dy/dt,t:e.timeStamp});queueMap()
};
canvas.onpointercancel=e=>{if(field)return fieldUp(e);cancelMap();draw()};
canvas.oncontextmenu=e=>e.preventDefault();
canvas.onpointerup=e=>{
 if(field)return fieldUp(e);
 if(!drag||!fingers.delete(e.pointerId))return;
 if(fingers.size){const p=gesture();drag={...p,start:p,t:e.timeStamp,tap:false,vx:0,vy:0};return}
 const d=drag;drag=null;
 if(!d.tap){
 if(e.timeStamp-d.t<75)velocity={x:C(d.vx,-2,2),y:C(d.vy,-2,2),last:e.timeStamp};
 queueMap();return
 }
 const at=is3()?Atlas3.Q(e.clientX,e.clientY):[cx+(e.clientX-W/2)/scale,cy+(e.clientY-H/2-18)/(scale*tilt())],c=G.land.find(c=>D.inPoly(c.poly,at[0],at[1]));
 if(c){selected=c.r;openView('Province')}else openView('')
};
canvas.onwheel=e=>{
 if(field){e.preventDefault();zoomField(Math.exp(-C(e.deltaY,-150,150)*.0022));return}
 if(!active)return;
 e.preventDefault();velocity=null;anchorZoom(scale*Math.exp(-C(e.deltaY,-150,150)*.0018),e.clientX,e.clientY);queueMap()
};
function play(){active=true;start.hidden=true;hud.hidden=nav.parentElement.hidden=document.querySelector('.tools').hidden=false;home()}
/* the story asks for the desk: a chapter turns, a letter comes, a trade walks out */
function beckon(){const a=S.age,k=a?.stop;if(!k)return false;a.stop='';if(k==='Story'&&!a.queue.length&&!a.card)return false;if(running)resting=true;stop();view=a.card?'Chapter':a.queue.length?'Story':k;panel.scrollTop=0;return true}
function action(f){let t=f();save();render();if(t)say(t)}
function build(j){action(()=>buy(me,j)?projects[j][1]+' commissioned.':'Check treasury, iron, research and date requirements.')}
function relation(k){action(()=>sendOrder(me,S.N[S.R[selected].owner],k))}
function depart(manual){action(()=>sendOrder(me,S.N[S.R[selected].owner],'march',selected,manual))}
function decide(yes){action(()=>{let e=S.events.shift();if(yes){if(e===undefined)return;let bread=e[0]==='Bread prices rise';if(bread)me.grain-=8;else me.cash-=e[2].includes('15')?15:20;me.approval=C(me.approval+7,0,100);me.stab=C(me.stab+4,0,100);if(e[0]==='The age of rail')me.research+=20;if(e[0]==='Haitian independence'&&me.i!==9)sim.op(9,me.i,40)}else me.approval=C(me.approval-3,0,100);log(e[0]+' — '+e[yes?2:3]);view='Cabinet'})}
function exitGame(){cancelMap();stop();if(Atlas3)Atlas3.cam.tyaw=0;resting=false;if(S.over)record();save();active=false;modeBar=false;start.hidden=false;const al=$('alerts');if(al)al.hidden=true;hud.hidden=nav.parentElement.hidden=document.querySelector('.tools').hidden=true;panel.innerHTML='';notice.textContent='';layer=false;title();fit()}
function render(){
 draw();if(!active)return;if(S.over)record();
 let b=budget(me),r=S.R[selected],n=sim.n(r.owner),e=S.events[0];
 hud.innerHTML=masthead(b);nav.innerHTML=navBar();toolRow();
 const head=t=>'<div class="head"><h2>'+t+'</h2>'+btn('✕',"openView('')")+'</div>';
 let html='',special='';
 if(S.over)html=head(S.over)+'<p>'+sim.date()+' · '+me.name+'</p>'+(S.age?.log.length?'<p>'+S.age.log.slice(0,6).map(l=>termDate(l[0])+' · '+l[2]).join('<br>')+'</p>':'')+btn('Return to title','exitGame()','gold');
 else if(S.arrived)html=arrivalPanel();
 else if(e)html='<div class="letter"><small>Decision required</small><h2>'+e[0]+'</h2><p>'+e[1]+'</p><div class="picks">'+btn(e[2]+'<span>+7 approval · +4 stability</span>','decide(true)','gold',e[0]==='Bread prices rise'?me.grain<8:me.cash<(e[2].includes('15')?15:20))+btn(e[3]+'<span>−3 approval</span>','decide(false)')+'</div></div>';
 else if(view==='Chapter'&&S.age){html=chapterCard();special='chapter'}
 else if(view==='Story'&&S.age)html=S.age.queue.length?letterPanel():head('The story so far')+storyPanel();
 else if(view==='Treasury')html=head('Treasury')+(S.age?treasuryPanel():taxRow());
 else if(view==='Orbit'&&S.age){html=head('Orbit')+orbitPanel();special='book'}
 else if(view==='Works'&&S.age)html=head('Great works')+worksPanel();
 else if(view==='Ambitions'&&S.age)html=head('The story so far')+storyPanel();
 else if(view==='Labor'&&S.age)html=head('Unions')+laborPanel();
 else if(view==='Freedom'&&S.age&&me.sl)html=head(me.emancipated?'After slavery':'Slavery')+freedomPanel();
 else if(view==='Power'&&S.age)html=head('Electricity')+powerPanel();
 else if(view==='Laws')html=head('Laws & votes')+lawsPanel();
 else if(view==='Influence')html=head('Power & influence')+influencePanel();
 else if(view==='Cabinet')html=head(me.name)+cabinetPanel(b);
 else if(view==='Nation')html=head('National affairs')+nationalDesk();
 else if(view==='Culture')html=head('Tourism & performances')+culturePanel();
 else if(view==='Research')html=researchPage();
 else if(view==='Industry'||view==='Military'){
 let army=view==='Military';
 html=head(view)+(army?stats({Infantry:me.army,Cavalry:me.horse,Batteries:me.gun,Frigates:me.fleet}):stats({Coal:me.coal,Iron:me.iron,Grain:me.grain,Research:me.research}))+inventions()+'<p>'+(army?'Recruit here, then choose a foreign province on the map or in World to campaign. Iron available · '+me.iron:'Each mill burns one coal monthly. '+b.active+' of '+me.mills+' working'+(S.age?', and the market takes the output of '+millRoom(me):'')+'. Food shortages reduce approval.')+'</p><div class="grid">'+projects.map(([k,t,,d],j)=>j!==10&&army===(j>=4&&j<=7)?btn(t+' · '+me[k]+'<span>£'+projectCost(me,j)+' · '+d+'</span>','build('+j+')','',me.cash<projectCost(me,j)||k==='steam'&&!!me.steam):'').join('')+'</div>'+(army&&S.age?servicePanel():!army&&S.age?'<div class="desk">'+tile('Power','Electricity',me.station?current(me).supply+' MW supplied':'From 1882')+tile('Routes','Trade routes','£'+tolls(me)+' a month')+'</div>':'')
 }
 else if(view==='Routes')html=head('Trade routes')+routesPanel();
 else if(view==='Islands')html=head('Island ports')+islandPorts();
 else if(view==='World')html=head('World powers')+worldTemper()+'<div class="desk">'+tile('Routes','Trade routes','£'+tolls(me)+' a month')+tile('Islands','Islands','Ports and owners')+'</div>'+frontierList()+dispatchList()+'<p>Choose a power to negotiate or campaign. Provinces / infantry.</p><div class="list">'+sim.live().sort((a,b)=>sim.own(b.i).length-sim.own(a.i).length).map(x=>'<button onclick="selected='+x.cap+';focusAt(selected);openView(\'Province\')">'+flag(x,30)+'<div>'+safe(x.name)+(S.age&&x!==me?'<small>'+aims[aimOf(x)][0]+' · '+regimes[regimeOf(x)][0]+'</small>':'')+'</div><span>'+(x===me?'You · ':sim.war(me.i,x.i)?'War · ':sim.P(me.i,x.i).al?'Ally · ':'')+sim.own(x.i).length+' / '+x.army+'</span></button>').join('')+'</div>';
 else if(view==='Province'&&r.owner===-1){
 const t=claimRoute(me,r),q=S.claims.find(x=>x.i===me.i);
 html=head(r.nm)+'<small>Unclaimed frontier</small><p>'+G.land[r.id].terr+' · '+r.res+' · First arrival builds a fort.</p>';
 if(r.community){
 const a=r.community,blocked=S.claims.some(x=>x.id===r.id);
 html=head(r.nm)+'<small>Independent settlement</small><p>'+Math.round(r.pop*1000)+' thousand residents · '+a.army+' militia · '+r.res+'</p>';
 if(t)html+='<div class="grid">'+btn('Purchase by treaty · £'+a.price,"action(()=>settle(me,S.R[selected],'buy'))",'gold',blocked||me.cash<a.price)+btn('Battle for land · £'+t.cost,"action(()=>settle(me,S.R[selected]))",'',blocked||!!q||me.cash<t.cost||me.army<3||me.grain<5)+'</div><p>'+(blocked?'Expedition underway':t.time+' mo · 5 grain · 3 infantry required')+'</p>';
 else html+='<p>Requires a shared border or a fleet and coastal access.</p>'
 }
 else if(q)html+='<p>Regiment en route to '+S.R[q.id].nm+' · '+'arrives '+readyOn(q)+'</p>';
 else if(t)html+='<p>'+(t.land?'Overland':'Coastal landing')+' · '+t.time+' mo · 5 grain · 1 regiment away (3 required). Supplies spent even if beaten there.</p>'+btn('Claim land · £'+t.cost,'action(()=>settle(me,S.R[selected]))','gold',me.cash<t.cost||me.army<3||me.grain<5);
 else html+='<p>Requires a shared land border or a fleet and coastlines at both ends.</p>';
 html+=btn('All frontiers',"openView('World')");
 }
 else if(view==='Province'){
 const pl=(n.plants||[]).filter(q=>q.r===r.id).map(q=>plants[q.k][0]+(q.due>S.mo?' (building)':''));
 html=head(r.nm)+'<p>'+r.division+(r.island?' · '+r.island:'')+(r.id===n.cap?' · Capital: '+n.city:'')+'</p>'+dispatchList()+'<p>'+n.name+' · '+G.land[r.id].terr+' · '+r.res+' · Fort '+r.fort+' · '+Math.round(r.pop*100)/100+' million'+(pl.length?' · '+pl.join(', '):'')+'</p>';
 if(S.civic.war?.ids.includes(r.id))html+=btn('Rebel control · Civil war',"openView('Laws')");
 else if(n===me)html+='<div class="row">'+btn('Fortify · £25','me.cash-=25;S.R[selected].fort++;save();render()','',me.cash<25||r.fort>=5)+btn('Recruit forces',"openView('Military')")+(me.station?btn('Build a station',"openView('Power')"):'')+'</div>';
 else{
 let p=sim.P(me.i,n.i),op=sim.O(n.i,me.i),way=itinerary(me,r.id,true);
 html+=(S.age?'<div class="slot">'+flag(n,54)+'<div><b>'+safe(n.name)+'</b><span>'+regimes[regimeOf(n)][0]+' · '+aims[aimOf(n)][0]+'. '+aims[aimOf(n)][1]+'</span></div></div>':'')+stats({Relations:Math.round(op),Infantry:n.army,Frigates:n.fleet,Provinces:sim.own(n.i).length})+(S.age?'<p>Staff estimate · '+oddsText(weigh(me,n))+(Object.keys(n.br||{}).length?' · '+Object.keys(n.br).length+(Object.keys(n.br).length>1?' branches':' branch')+' of service':'')+'</p>':'')+'<hr>';
 if(sim.war(me.i,n.i))html+='<p>'+marchText(way,r)+' You have '+me.army+' infantry and '+me.grain+' grain.</p><div class="grid">'+['March · 3D','March · Auto'].map((t,i)=>btn(t,i?'depart(false)':'depart(true)',i?'':'gold',!way)).join('')+btn('Send peace terms',"relation('peace')")+'</div>';
 else html+='<div class="grid">'+btn('Send envoy · £15',"relation('gift')",'',me.cash<15)+btn('Trade · +25 needed',"relation('trade')",'',op<25||S.trades.some(t=>t.includes(n.i)&&t.includes(me.i)))+btn(p.al?'Allied':'Alliance · +50 needed',"relation('alliance')",'',op<50||p.al)+btn(sim.deal(me.i,n.i,'nap')?'Truce active':'Send declaration',"relation('war')",'',!!sim.deal(me.i,n.i,'nap'))+'</div>'
 if(me.photo&&sim.war(me.i,n.i))html+=sim.year()<1855?'<p>Field photography opens in 1855.</p>':surveyed(r.id)?'<p>Photographic survey · +15% attack · '+(S.culture.survey.until-S.mo)+' mo left</p>':btn('Photograph defenses · £15','action(photograph)','',me.cash<15)+'<p>+15% attack for 12 months. Replaces your previous survey.</p>';
 html+=correspondence(n)+officePanel(n)+lawPanel(n)+(S.age?'<hr><p>'+dossier[n.i][0]+'</p>':'')
 }}
 else if(view==='Gazette')html=head('The Gazette')+dispatchList()+S.log.map(x=>'<p>'+x+'</p><hr>').join('');
 else if(view==='Menu'){html=head('Menu')+menuPanel();special='book'}
 panel.className=special;alertRow();panel.innerHTML=html;if(view==='Orbit')mountSky()
}
const oddsText=w=>w>1.7?'we should win':w>1.15?'the odds favor us':w>.85?'an even fight':w>.55?'they are stronger':'we would lose badly';
function arrivalPanel(){
 const a=S.arrived,r=S.R[a.id];
 if(a.def){const f=S.N[a.a];return'<div class="letter"><small>Invasion</small><h2>'+f.name+' is at '+r.nm+'</h2>'+plate(sim.year()>1916?'tank':sim.year()>1890?'gun':'arsenal')+'<p>'+f.army+' regiments against our '+me.army+', and a fort of strength '+r.fort+'. '+folk(me)[4]+' asks whether you will take the field.</p><div class="picks">'+btn('Take command','arrival(true)','gold')+btn('Leave it to the generals','arrival(false)')+'</div></div>'}
 return'<div class="letter"><small>Expedition arrived</small><h2>'+(a.route!=null?routeName(S.routes[a.route]):r.nm)+'</h2><p>Supplies were paid on departure. The army is waiting for your word.</p><div class="picks">'+btn('Command in 3D','arrival(true)','gold')+btn('Auto-resolve','arrival(false)')+btn('Stand down','delete S.arrived;save();render()')+'</div></div>'
}
/* the instruments at the edge of the map */
let modeBar=false;
function setMode(k){mode=k;layer=k==='goods';render()}
function exportGame(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(sim.save())],{type:'application/json'}));a.download='Industrial-'+sim.year()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
newWorld(0);resize();fit();applySettings();title();if(D.audio){const wake=()=>{D.audio.on=D.display.sound;D.audio.music=D.display.music;D.audio.init();D.din?.prepare?.()};D.audio.apply=()=>{D.audio.on=D.display.sound;D.audio.setMusic(D.display.music)};addEventListener('pointerdown',wake,{passive:true})}if(typeof raiseAtlas==='function')setTimeout(raiseAtlas,80);onresize=resize;document.addEventListener('visibilitychange',()=>{if(document.hidden&&field){field.paused=true;fieldUI();if(!field.drill)save()}else if(document.hidden&&active){stop();save();render()}})
function inventions(){
 return '<div class="row">'+btn('Research & construction',"openView(\'Research\')",'gold')+'<small>'+me.research+' research</small></div>'
}
function researchPage(){return researchDesk()}
function frontierList(){
 const free=S.R.filter(r=>r.owner===-1),q=S.claims?.find(x=>x.i===me.i);
 return (q?'<p>Expedition to '+S.R[q.id].nm+' · '+'arrives '+readyOn(q)+'</p>':'')+
 (free.length?'<details><summary>Frontiers · '+free.length+'</summary><p>Ivory dots mark independent lands. Select one to see terms.</p>'+free.map(r=>{
 const t=claimRoute(me,r);
 return btn(r.nm+' · '+r.res+' · '+(t?t.time+' mo':'Out of reach'),"selected="+r.id+";focusAt(selected);openView('Province')")
 }).join(' ')+'</details>':'');
}
function lawPanel(n){
 const scope=slaveryLaws[n.i];
 if(!scope)return '';
 if(n.emancipated)return '<p>Slavery abolished · '+n.emancipated+' · '+scope+'</p>';
 return '<details><summary>Slavery permitted · '+scope+'</summary><p>'+(n.sl?Math.round(n.sl.p/10)/100+' million people are':'Enslaved people are')+' denied freedom and forced to work. Resistance and political conflict cost 1 stability each year.</p>'+
 (n===me?'<p>Emancipation ends slavery permanently. Opposition from slaveholders costs 4 stability once.</p>'+btn('Abolish slavery','action(()=>abolish(me))','gold'):'')+'</details>';
}
function tradeMap(g){
 if(view!=='Routes')return;
 for(const t of S.routes)if(t.known){
 const a=G.land[t.a],b=G.land[t.b],l=t.sea&&G.lanes.find(l=>l.a===t.a&&l.b===t.b);
 g.save();g.strokeStyle=t.owner===me.i?'#ffe395':t.sea?'#57edfa':'#fff';
 g.lineWidth=(t.canal?7:3)/scale;if(!guarded(t))g.setLineDash([5/scale,4/scale]);
 g.beginPath();g.moveTo(a.x,a.y);if(l)g.quadraticCurveTo(l.cx,l.cy,b.x,b.y);else g.lineTo(b.x,b.y);g.stroke();g.restore()
 }
}
function routesPanel(){
 const order=(t,k,p=0)=>"action(()=>routeOrder("+t.id+",'"+k+"',"+p+"))";
 let out='<p>Monthly trade £'+tolls(me)+' · Gold routes are yours. Dashed routes lack protection.</p>';
 for(const sea of [false,true]){
 const hidden=S.routes.find(t=>t.sea===sea&&!t.known&&!S.voyages.some(v=>v.id===t.id));
 if(hidden)out+=btn('Survey '+(sea?'sea':'land')+' · £8',order(hidden,'survey'),' ',me.cash<8||sea&&!me.fleet);
 }
 if(!me.fleet)out+='<p>Sea surveys require a frigate.</p>';
 for(const v of S.voyages)out+='<p>'+ (v.k==='survey'?(S.routes[v.id].sea?'Sea':'Land')+' survey':routeName(S.routes[v.id])+' · '+v.k)+' · '+readyOn(v)+'</p>';
 out+='<p>Access pays £4/mo (£8 for canals) for 12 months. Trust and larger offers help. Refused payments return. Attacks cost 4 grain and 35 relations.</p>';
 for(const t of S.routes.filter(t=>t.known)){
 const n=S.N[t.owner],ours=n===me;
 out+='<hr><small>'+(t.sea?'Sea':'Land')+' · '+n.name+' · '+(guarded(t)?'Protected':'Exposed')+'</small><h3>'+routeName(t)+'</h3>'+btn('Locate','focusAt('+t.a+')');
 if(t.canal||t.works)out+=t.canal?' Canal · +£24/mo ':' Canal under construction ';
 if(ours&&!t.canal&&!t.works&&!me.canal&&!me.works.canal)out+=btn('Select canal site',"me.site="+t.id+";category='Industry';save();openView('Research');document.getElementById('work-canal').scrollIntoView()");
 if(ours)out+=' £'+(t.sea?7+5*me.steamship:5+4*me.cars)+'/mo '+btn(t.guard?'Recall escort':'Escort · £2/mo',order(t,'guard'));
 else if(!S.voyages.some(v=>v.id===t.id)){
 if(t.until>S.mo)out+=' Permit · '+(t.until-S.mo)+' mo'+(sim.war(me.i,n.i)?' (suspended)':'');
 else if(!sim.war(me.i,n.i))for(const p of [20,35])out+=btn('Offer £'+p,order(t,'offer',p),'',me.cash<p);
 out+=btn('Fight for tolls · £12',order(t,'raid'));
 }
 }
 return out
}
function civicPanel(){
 const c=S.civic,d=c.draft,w=c.war;
 let out=stats({Racial:c.race,Legal:c.legal,Tax:c.tax,Unrest:tension()})+
 '<p>Warning at 70. At 100 unrest, provinces can revolt. High taxes, restrictions on dissent, low approval and racial injustice raise grievances. Tax relief, jury trials and equal rights can lower them.</p>';
 if(w){
 out+='<hr><h3>Civil war</h3><p>Rebel districts · '+w.ids.map(i=>S.R[i].nm).join(', ')+'. Each costs its land tax and £4 monthly. Stability falls 2 per month.</p>'+
 btn('Fight in '+S.R[w.ids[0]].nm,'civilBattle()','gold',me.army<3||me.cash<12||me.grain<4||w.last===S.mo)+
 '<p>One battle per month · 3 infantry required · £12 and 4 grain. A defeat costs 2 regiments and 6 stability.</p>'+
 btn('Negotiate peace · £150','action(negotiateRevolt)','',me.cash<150||S.tax===3||!!c.laws.sedition)+'<p>Requires low or normal taxes and no sedition act.</p>'
 }
 out+='<hr><h3>'+chambers()[0]+'</h3><p>'+votes().map(v=>v.name+' · '+v.support+'%').join('<br>')+'</p><p>Projected support · 67% per body for a charter, 51% for legislation. Approval, stability, taxes, wealthy families and the proposed law influence support.</p>';
 if(!S.epoch&&me.i===1&&!c.laws.charter)out+='<p>The Tribunate debates proposals. Legislative approval and constitutional review are simplified here.</p>';
 if(me.i===19&&!c.laws.charter)out+='<p>The US Constitution is in force. Drafting a charter proposes a replacement.</p>';
 if(d){
 const [name,,end,,writer,sponsor]=bills[d.k],left=d.due-S.mo;
 out+='<hr><h3>'+name+' '+(d.mode||'')+'</h3><p>'+(left>0?left+' months to vote':'Ready for vote')+' · Needs '+offices[sponsor][0]+'</p>'+
 btn('Seek compromise · £35','action(compromise)','',me.cash<35||c.last===S.mo||c.lobby>=50)+'<p>+10 support once per month, up to +50.</p>'+
 btn(d.sponsored?'Ratify · Sponsored':'Ratify · £'+end,"action(()=>legalOrder('"+d.k+"'))",'gold',left>0||(!d.sponsored&&me.cash<end)||!c.staff[sponsor]||votes().some(v=>v.support<(d.k==='charter'?67:51)))+
 btn('Shelve draft · No refund','action(()=>{delete S.civic.draft;S.civic.lobby=0})')
 }
 out+='<hr><h3>Appointments · £'+me.cash+'</h3><div class="grid">'+Object.entries(offices).map(([k,[name,cost]])=>btn(name+(c.staff[k]?' ✓':' · £'+cost),"action(()=>hireOffice('"+k+"'))",'',c.staff[k]||me.cash<cost)).join('')+'</div>';
 for(const [k,[name,start,end,months,writer,sponsor,desc]] of Object.entries(bills)){
 if(k==='repeal'&&!c.laws.sedition)continue;
 out+='<hr><h3>'+name+'</h3><p>'+desc+'</p>';
 if(c.laws[k]){out+='<small>In force since '+c.laws[k]+(k==='charter'?' · '+c.mode:'')+'</small>';continue}
 out+='<p>'+offices[writer][0]+' · £'+start+' to draft · '+months+' mo<br>'+offices[sponsor][0]+' · £'+end+' to ratify</p>';
 if(k==='charter')out+='<p>Representative rule lowers legal grievances monthly. Executive rule adds 15 grievances and 10 stability.</p>';
 for(const mode of k==='charter'?['Representative','Executive']:[''])out+=btn(mode||'Draft bill',"action(()=>legalOrder('"+k+"','"+mode+"'))",'',!!d||!c.staff[writer]||me.cash<start)
 }
 return out
}
function civilBattle(){
 const w=S.civic.war;
 if(!w||w.last===S.mo||me.army<3||me.cash<12||me.grain<4)return;
 selected=w.ids[0];launchField(false,false,true)
}
function officePanel(n){
 const o=n.office;
 let out='<hr><small>'+o.title+'</small><h3>'+n.leader.nm+'</h3>';
 if(o.term){
 out+='<p>'+o.term/12+'-year term · Renewal '+termDate(o.due)+'<br>Challenger · '+o.heir+'</p>';
 if(o.consuls)out+=o.consuls.map((x,j)=>'<p>'+(j?'Third':'Second')+' Consul · '+x.nm+' · Renewal '+termDate(x.due)+'</p>').join('');
 if(n.i===19)out+='<p>Vice President · '+(o.vice||'Vacant')+' · 4 years</p>';
 if(n===me){
 out+='<p>'+(o.retire?'Standing down':('Retention score '+incumbentScore(n)+' · 50 needed. Approval, stability, unrest and time in office affect the result.'))+' You continue as the nation.</p>';
 if(o.due-S.mo<=12&&!o.retire)out+=btn('Build support +8 · £60','action(()=>seekTerm(false))','',!!o.campaign||me.cash<60)+btn('Stand down at term end','action(()=>seekTerm(true))');
 }
 }else{
 out+='<p>No fixed term · Expected successor '+o.heir+'</p>';
 if(!S.epoch&&n.i===6&&!o.round)out+='<p>Prince Regent João governs for Queen Maria I.</p>';
 if(n.i===14&&!o.round&&S.mo<192)out+='<p>Imperial court · Emperor Kōkaku</p>';
 if(n.i===12&&S.mo<96)out+='<p>Chhatrapati · Shahu II</p>';
 }
 if(o.session){
 const details=n.i===19?'House · 2 years. Senate · 6 years, one third renewed every 2 years.':n.i===0?'Commons · Up to 7 years. Lords · No regular election.':S.epoch?'National Assembly · 3 years.':'Legislative Body and Tribunate · One fifth renewed yearly. Senate · Life tenure.';
 out+='<p>'+details+' Next renewal · '+termDate(o.session)+'</p>';
 }
 return out+'<hr>'
}
function culturePanel(){
 const c=S.culture,s=c.show;
 let out='<small>'+me.city+' · Performance season</small>'+stats({Visitors:c.total,Reputation:c.fame+'/60',Treasury:'£'+me.cash})+
 '<p>Transport and reputation draw crowds. War and instability reduce attendance. Repeating the last show draws 30% fewer visitors. Profitable runs earn 2 approval.</p>';
 if(c.report)out+='<p>Last run · '+c.report+'</p>';
 if(!me.photo)out+=btn('Photography · Research from 1839',"openView('Research')");
 if(s){
 const [type,title,artist]=repertoire[s.i],a=attendance(s.i,s.publicity);
 out+='<hr><small>'+type+' · '+s.left+' mo left</small><h2>'+title+'</h2><p>'+artist+'</p>'+stats({Visitors:s.visitors,Receipts:'£'+s.gross,Costs:'£'+s.paid})+'<p>Forecast · '+a.visitors+' visitors and £'+a.income+' per month, included in treasury income.</p>';
 if(me.photo)out+=s.publicity?'<p>Portrait campaign active · +45% attendance</p>':btn('Commission portraits · £10','action(portraits)','gold',me.cash<10)+'<p>+45% attendance for the remaining run.</p>';
 return out
 }
 for(const [i,[type,title,artist,fee,months,,from]] of repertoire.entries()){if(from&&(sim.year()<from||!S.epoch))continue;
 const a=attendance(i);
 out+='<hr><small>'+type+' · '+months+' mo</small><h3>'+title+'</h3><p>'+artist+'</p><p>Forecast · '+a.visitors+' visitors/mo · £'+a.income*months+' total receipts before fees</p>'+btn('Book · £'+fee,'action(()=>bookShow('+i+'))','gold',me.cash<fee)
 }
 return out
}
function influencePanel(){
 const I=S.influence,c=S.civic,sign=x=>x>0?'+'+x:String(x);
 let out=(I.news?'<p>'+I.news+'</p>':'')+'<h3>Protection of office</h3><p>'+me.office.title+' · '+me.leader.nm+'<br>Quarterly assassination risk · '+(S.mo<(me.office.safeUntil||0)?'Temporary protection through '+termDate(me.office.safeUntil):(100*threat(me)).toFixed(2)+'%')+'</p>'+
 btn(I.guard?'Dismiss protective detail':'Protect office · £4/mo','action(()=>{S.influence.guard=!S.influence.guard})')+
 '<p>Protection reduces risk by 75%. Unrest, instability and civil war increase it. A succession crisis costs 12 stability.</p><hr><h3>Millionaire families</h3>'+
 stats({Lobbying:sign(influence(c.draft?.k)),Retention:me.office.term?sign(influence()):'—',Expenses:'£'+patronageCost()+'/mo'})+
 '<p>Lobbying shifts support in each chamber. Families can oppose a bill even after financing you. Private wealth is shown in millions.</p>';
 for(const [i,[name,industry,aim]] of houses.entries()){
 const h=I.houses[i];
 out+='<hr><small>'+industry+' · £'+h.wealth.toFixed(2)+' million</small><h3>House '+name+'</h3><p>'+aim+'<br>Legislative support '+sign(leverage(i,c.draft?.k))+(me.office.term?' · Retention '+sign(leverage(i)):'')+'</p>';
 if(h.until>S.mo)out+='<p>Public contract · '+(h.until-S.mo)+' mo remaining</p>';
 else if(!c.laws.disclosure)out+=btn(h.cool>S.mo?'Available '+termDate(h.cool):h.wealth<1.2?'Insufficient private capital':'Accept £150','action(()=>acceptPatron('+i+'))','',h.cool>S.mo||h.wealth<1.2)
 }
 return out+'<hr><p>'+(c.laws.disclosure?'Public accounts act in force. New contracts prohibited.':'Each deal adds 10 legal grievances and costs £5 monthly for 18 months. The family backs your leadership during the contract. Limit private influence with the Public accounts act.')+'</p>'+btn('Constitution & laws',"openView('Laws')")
}

function islandPorts(){
 const ports=S.R.filter(r=>r.island);
 if(!ports.length)return '<p>Add four islands and new sea routes to this save. '+sim.live().slice(0,2).map(n=>n.name).join(' and ')+' will hold the new ports. Existing borders stay in place.</p>'+btn('Add islands to this save','action(chartIslands)','gold');
 return '<p>Landings require a fleet unless you already hold a neighboring port. Select a port to inspect it.</p>'+
 [...new Set(ports.map(r=>r.island))].map(name=>{
 const group=ports.filter(r=>r.island===name);
 return '<h3>'+name+'</h3><small>'+(new Set(group.map(r=>r.owner)).size>1?'Divided control':'Single power')+'</small>'+
 group.map(r=>'<div class="row">'+btn(r.nm,`selected=${r.id};focusAt(selected);openView('Province')`)+'<b>'+S.N[r.owner].name+'</b></div>').join('')
 }).join('')+btn('World powers',"openView('World')")
}

/* the instruments at the edge of the map */
function toolRow(){
 const t=document.querySelector('.tools'),h='<button onclick="home()" aria-label="Home province">'+svg(icons.home)+'</button><button onclick="fit()" aria-label="Whole atlas">'+svg(icons.globe)+'</button><button onclick="zoom(1.45)" aria-label="Closer">'+svg(icons.plus)+'</button><button onclick="zoom(.69)" aria-label="Farther">'+svg(icons.minus)+'</button><button class="'+(modeBar?'on':'')+'" onclick="modeBar=!modeBar;render()" aria-label="Map layers">'+svg(icons.layers)+'</button>'+(S.age?'<button class="'+(view==='Orbit'?'on':'')+'" onclick="openView(\'Orbit\')" aria-label="Orbit desk">'+svg(icons.Orbit)+'</button>':'')+(modeBar?'<div class="modes">'+Object.entries(modes).filter(([k])=>S.age||['nations','terrain','goods'].includes(k)).map(([k,n])=>btn(n,"setMode('"+k+"')",mode===k?'active':'')).join('')+'</div>':'');
 if(t.shown!==h){t.shown=h;t.innerHTML=h}
}

/* what the staff says about the road before anyone walks it */
function marchText(way,r){
 if(!way)return me.fleet?'<b>No way there.</b> Neutral countries will not let your army through. Make an ally on the road, or fight your way across.':'<b>No way there on foot.</b> Build a fleet, or win the countries between.';
 const via=way.path.map((i,k)=>way.sail?.[k]?null:S.R[i]).slice(1,-1).filter(q=>q&&q.owner!==me.i&&q.owner!==r.owner),who=[...new Set(via.map(q=>q.owner<0?'open country':S.N[q.owner].name))].slice(0,3);
 const how=way.landing?(atSea(me,r,way)?'By sea. Their fleet will be waiting off the coast.':'By sea, with a landing nobody can stop with ships.'):way.water?'By sea for part of the way, then overland. Fought on land.':'Overland. Fought on land.';
 return how+(who.length?' Through '+who.join(', ')+'.':'')+' '+way.days+' days · £12 and 4 grain.'
}
