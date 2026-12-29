const $=id=>document.getElementById(id),canvas=$('map'),ctx=canvas.getContext('2d'),panel=$('panel'),start=$('start'),hud=$('hud'),nav=$('nav'),notice=$('notice');
let scale=1,cx=680,cy=950,W,H,active=false,timer,choice=0,seed='Iron Dawn',layer=false;
const btn=(label,action,cls='',off=false)=>'<button class="'+cls+'" onclick="'+action+'" '+(off?'disabled':'')+'>'+label+'</button>';
const stats=o=>'<div class="stats">'+Object.entries(o).map(([k,v])=>'<div><small>'+k+'</small>'+v+'</div>').join('')+'</div>';
function say(t){notice.textContent=t;clearTimeout(timer);timer=setTimeout(()=>notice.textContent='',4200)}
function resize(){W=innerWidth;H=innerHeight;let d=Math.min(2,devicePixelRatio);canvas.width=W*d;canvas.height=H*d;ctx.setTransform(d,0,0,d,0,0);draw()}
function fit(){cx=G.W/2;cy=G.H/2;scale=Math.min(W/G.W,(H-150)/G.H);draw()}
function focusAt(id){let c=G.land[id];cx=c.x;cy=c.y;scale=Math.max(scale,Math.min(W,H)/520);draw()}
function home(){selected=me.cap;focusAt(selected);openView('')}
function zoom(f){scale=C(scale*f,.15,3);draw()}
function draw(){
 if(field){paintField();return}
 const g=ctx;g.save();g.fillStyle='#112d3b';g.fillRect(0,0,W,H);
 g.translate(W/2,H/2+18);g.scale(scale,scale*tilt());g.translate(-cx,-cy);
 g.strokeStyle='#8baea726';g.lineWidth=1/scale;g.beginPath();for(let i=-3000;i<5000;i+=110){g.moveTo(i,-3000);g.lineTo(i,5000);g.moveTo(-3000,i);g.lineTo(5000,i)}g.stroke();
 function path(p){g.beginPath();for(let [x,y] of p)g.lineTo(x,y)}
 for(let l of G.lanes){let a=G.land[l.a],b=G.land[l.b];g.setLineDash([5,7]);g.beginPath();g.moveTo(a.x,a.y);g.quadraticCurveTo(l.cx,l.cy,b.x,b.y);g.strokeStyle='#b5d3d177';g.stroke();g.setLineDash([])}
 for(let c of G.land){let r=S.R[c.r],n=S.N[r.owner];path(c.poly);g.closePath();g.fillStyle=S.civic.war?.ids.includes(r.id)?'#aa3e39':layer?({Coal:'#677981',Iron:'#c6855e',Grain:'#cebc78'})[r.res]:n?.col||'#dfd6b6';g.fill();g.fillStyle=r.owner===me.i?'#ffe9b51f':'#1b252e48';g.fill();g.strokeStyle='#13272f88';g.lineWidth=.9/scale;g.stroke();
 if(!tilted&&scale>.45)for(let p of c.dec){g.fillStyle='#152e3070';let x=p.x,y=p.y;if(c.terr==='forest'||c.terr==='mount'||c.terr==='hills'){let h=c.terr==='mount'?11:6;path([[x-5,y],[x,y-h],[x+5,y]]);g.fill()}else g.fillRect(x,y,4,1)}
 }
 for(let river of G.rivers){path(river.pts);g.strokeStyle='#a0d6d7a0';g.lineWidth=1.6;g.stroke()}
 for(let c of G.land){for(let {e} of c.ed){let edge=G.edges[e],d=G.cells[edge.a===c.id?edge.b:edge.a];if(!d?.land||S.R[d.r].owner!==S.R[c.r].owner){path(edge.pts);g.strokeStyle='#0c2029';g.lineWidth=1.65/scale;g.stroke()}}}
 if(active){path(G.land[selected].poly);g.closePath();g.strokeStyle='#ffe6a0';g.lineWidth=3/scale;g.stroke()}
 relief(g);if(active)tradeMap(g);
 for(const r of S.R)if(r.owner===-1){
  const c=G.land[r.id];g.save();g.translate(c.x,c.y);g.scale(1/scale,1/(scale*tilt()));
  g.fillStyle='#fff2b8';g.strokeStyle='#25312e';g.lineWidth=2;
  g.beginPath();g.arc(0,scale>.56?-11:0,4,0,Math.PI*2);g.fill();g.stroke();g.restore();
 }
if(active)drawDispatch(g);g.textAlign='center';g.lineJoin='round';
 if(active&&scale>.56){
  g.save();g.font='bold 12px Georgia';g.fillStyle='#fff2d2';g.strokeStyle='#112329';g.lineWidth=3;
  const box=(id,w,h)=>{const c=G.land[id];return {x:c.x*scale,y:c.y*scale*tilt(),w,h}};
  const used=sim.live().map(n=>box(n.cap,Math.max(70,g.measureText(n.name).width*.65),28));
  for(const r of [S.R[selected],...S.R]){
   const b=box(r.id,g.measureText(r.nm).width/2+4,9);
   if(used.some(a=>Math.abs(a.x-b.x)<a.w+b.w&&Math.abs(a.y-b.y)<a.h+b.h))continue;
   used.push(b);const c=G.land[r.id];
   g.save();g.translate(c.x,c.y);g.scale(1/scale,1/(scale*tilt()));
   g.strokeText(r.nm,0,4);g.fillText(r.nm,0,4);g.restore();
  }
  g.restore();
 }
 for(let n of sim.live().sort((a,b)=>(a===me)-(b===me))){let c=G.land[n.cap];g.save();g.translate(c.x,c.y);g.scale(1/scale,1/(scale*tilt()));g.fillStyle=n===me?'#ffd37d':'#f9eed3';g.strokeStyle='#0a1c25';g.lineWidth=3;g.font='bold 16px Georgia';g.strokeText(n===me?'★':'◆',0,4);g.fillText(n===me?'★':'◆',0,4);g.font='bold '+(scale<.4?10:14)+'px Georgia';let label=scale<.4?n.name.split(' ')[0]:n.name;g.strokeText(label,0,-10);g.fillText(label,0,-10);if(scale>.56){g.font='11px system-ui';g.strokeText(n.city,0,20);g.fillText(n.city,0,20)}g.restore()}
 g.restore()
}
let drag=null;
canvas.onpointerdown=e=>{if(!active||field)return;canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,cx,cy]};
canvas.onpointermove=e=>{if(!drag)return;cx=drag[2]-(e.clientX-drag[0])/scale;cy=drag[3]-(e.clientY-drag[1])/(scale*tilt());draw()};
canvas.onpointercancel=()=>drag=null;
canvas.onpointerup=e=>{if(!drag)return;let tap=Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<7;drag=null;if(!tap)return;
let c=G.land.find(c=>D.inPoly(c.poly,cx+(e.clientX-W/2)/scale,cy+(e.clientY-H/2-18)/(scale*tilt())));
if(c){selected=c.r;openView('Province')}else openView('')};
canvas.onwheel=e=>!field&&zoom(e.deltaY>0?.85:1.18);
function title(){
 let saved;try{saved=JSON.parse(localStorage.getItem(key))}catch{}
 let n=powers[choice];
 start.innerHTML='<small>Grand campaign &nbsp; · &nbsp; January 1800</small><hr><h1>DOMINION</h1><h2>INDUSTRIAL</h2><svg id="etch" viewBox="0 0 360 98" aria-hidden="true"><circle cx="246" cy="47" r="42" fill="#e3b271"/><g fill="#8b9893" opacity=".65"><path d="M57 35Q58 23 86 19T144 4Q132 19 101 23T57 35M151 24Q166 12 190 13T226 5Q216 20 177 19Z"/></g><path fill="#14252c" stroke="#d2b17e" d="M0 87H17V62L39 50V62L54 54V35H62L64 62H85V42H92L94 65L114 50V62L133 50V64H145L148 24H157L159 65H174V46L207 64V86H222V77Q246 26 277 77V86H290V61L311 49V64L333 51V69H360V96H0Z"/><path d="M221 86Q247 35 278 86M0 92H360" stroke="#c0a57e" fill="none"/>'+Array.from({length:26},(_,i)=>'<rect x="'+(23+i*7)+'" y="71" width="3" height="6" fill="#cfaa70"/>').join('')+'</svg><br><small>Choose your power</small><select aria-label="Power" onchange="choice=+this.value;title()">'+powers.map((p,i)=>'<option value="'+i+'" '+(i===choice?'selected':'')+'>'+p[0]+'</option>').join('')+'</select><p>'+n[1]+' · '+n[2]+'<br>'+n[3]+'</p>'+stats({Mills:n[4],Infantry:n[5],Frigates:n[6],Treasury:'£125'})+btn('Begin campaign','begin()','gold')+btn('Quick battle · 3D','practice()')+(saved?btn('Continue · '+saved.N[saved.me.n].name+' · '+D.fdate(saved.day,1800),'loadGame()'):'')+btn('Change map · '+seed,'reroll()')+'<p>20 historical powers on a generated map. Your choices shape an alternate history.</p>'
}
function reroll(){seed='Atlas '+Math.floor(Math.random()*99999);newWorld(choice,seed);fit();title()}
function begin(){if(localStorage.getItem(key)&&!confirm('Replace your Industrial autosave with a new campaign?'))return;newWorld(choice,seed);play();save();openView('Cabinet')}
function loadGame(){resume(JSON.parse(localStorage.getItem(key)));play();if(S.field)enterField(S.field)}
function play(){active=true;start.hidden=true;hud.hidden=nav.parentElement.hidden=document.querySelector('.tools').hidden=false;home()}
function stop(){clearInterval(running);running=null}
function toggle(){if(running)stop();else if(!S.arrived&&!S.events.length&&!S.over){view='';running=setInterval(tick,1700)}render()}
function tick(){let l=S.log[0],risk=tension(),warBefore=S.civic.war;advance();if(!warBefore&&S.civic.war||risk<70&&tension()>=70||S.civic.draft?.due===S.mo){stop();view='Laws'}if(S.influence.alert===S.mo){stop();view='Influence'}if(S.events.length||S.over||S.arrived)stop();if(l!==S.log[0])say(S.log[0]);save();render()}
function openView(v){stop();view=v;render();panel.scrollTop=0}
function action(f){let t=f();save();render();if(t)say(t)}
function build(j){action(()=>buy(me,j)?projects[j][1]+' commissioned.':'Check treasury, iron, research and date requirements.')}
function relation(k){action(()=>sendOrder(me,S.N[S.R[selected].owner],k))}
function depart(manual){action(()=>sendOrder(me,S.N[S.R[selected].owner],'march',selected,manual))}
function decide(yes){action(()=>{let e=S.events.shift();if(yes){if(e===undefined)return;let bread=e[0]==='Bread prices rise';if(bread)me.grain-=8;else me.cash-=e[2].includes('15')?15:20;me.approval=C(me.approval+7,0,100);me.stab=C(me.stab+4,0,100);if(e[0]==='The age of rail')me.research+=20;if(e[0]==='Haitian independence'&&me.i!==9)sim.op(9,me.i,40)}else me.approval=C(me.approval-3,0,100);log(e[0]+' — '+e[yes?2:3]);view='Cabinet'})}
function exitGame(){stop();save();active=false;start.hidden=false;hud.hidden=nav.parentElement.hidden=document.querySelector('.tools').hidden=true;panel.innerHTML='';notice.textContent='';layer=false;title();fit()}
function render(){
 draw();if(!active)return;
 let b=budget(me),r=S.R[selected],n=sim.n(r.owner),e=S.events[0];
 hud.innerHTML='<div class="row"><div><small>'+sim.date()+'</small><h3>'+me.name+'</h3></div><div>'+btn(running?'Pause':'▶ Play','toggle()','',!!e||!!S.over||!!S.arrived)+' '+btn('+3 mo','season()','',!!e||!!S.over||!!S.arrived)+' '+btn('+1 mo','tick()','gold',!!e||!!S.over||!!S.arrived)+'</div></div>'+stats({Treasury:'£'+me.cash,Monthly:(b.net>=0?'+':'')+b.net,Approval:me.approval+'%',Stability:me.stab+'%'});
 nav.innerHTML=['Cabinet','Industry','Military','World','Gazette','Menu'].map(v=>btn(v,"openView('"+(view===v?'':v)+"')",view===v?'active':'')).join('');
 const head=t=>'<div class="row"><h2>'+t+'</h2>'+btn('✕',"openView('')")+'</div>';
 let html='';
 if(S.over)html='<h2>'+S.over+'</h2><p>'+sim.date()+' · '+me.name+'</p>'+btn('Return to title','exitGame()');
 else if(S.arrived)html='<small>Expedition arrived</small><h2>'+(S.arrived.route!=null?routeName(S.routes[S.arrived.route]):S.R[S.arrived.id].nm)+'</h2><p>Campaign paused. Supplies were paid on departure.</p>'+btn('Command in 3D','arrival(true)','gold')+' '+btn('Auto-resolve','arrival(false)')+' '+btn('Stand down','delete S.arrived;save();render()');
 else if(e)html='<small>Decision required</small><h2>'+e[0]+'</h2><p>'+e[1]+'</p><div class="grid">'+btn(e[2]+'<span>+7 approval · +4 stability</span>','decide(true)','gold',e[0]==='Bread prices rise'?me.grain<8:me.cash<(e[2].includes('15')?15:20))+btn(e[3]+'<span>−3 approval</span>','decide(false)')+'</div>';
 else if(view==='Laws')html=head('Constitution & laws')+civicPanel();
 else if(view==='Influence')html=head('Power & influence')+influencePanel();
 else if(view==='Cabinet')html=head(me.name)+btn('Millionaires & security',"openView('Influence')")+btn('Tourism & performances',"openView('Culture')")+officePanel(me)+btn((S.civic.war?'Civil war':'Constitution & laws')+' · Unrest '+tension()+'/100',"openView('Laws')",'gold')+lawPanel(me)+'<p>'+me.gov+' · '+me.city+' · '+sim.own(me.i).length+' provinces</p><small>'+(S.goal?'Industrial power achieved':'Campaign objective')+'</small><p>Operate 8 mills, adopt steam power and hold £250 with at least 60% stability. Build an economy or expand by conquest.</p>'+stats({Revenue:'£'+b.income,Expenses:'£'+b.expense,Grain:me.grain,Wars:sim.warsOf(me.i).length+(S.civic.war?1:0)})+'<hr><small>Land tax per province</small><div class="row">'+[1,2,3].map(i=>btn(['Low £1','Normal £2','High £3'][i-1],'S.tax='+i+';save();render()',S.tax===i?'gold':'',i===3&&!!S.civic.laws.tax)).join('')+'</div><p>High taxes lower approval. Low taxes rebuild it. At zero stability or below −£150, your government falls.</p>'+btn('Research',"openView('Research')")+' '+btn('Open industry',"openView('Industry')",'gold');
 else if(view==='Culture')html=head('Tourism & performances')+culturePanel();
 else if(view==='Research')html=researchPage();
 else if(view==='Industry'||view==='Military'){
 let army=view==='Military';
 html=head(view)+inventions()+(army?stats({Infantry:me.army,Cavalry:me.horse,Batteries:me.gun,Frigates:me.fleet}):stats({Coal:me.coal,Iron:me.iron,Grain:me.grain,Research:me.research}))+'<p>'+(army?'Recruit here, then select a foreign province on the map or in World to campaign. Iron available · '+me.iron:'Each mill burns one coal monthly. '+b.active+' of '+me.mills+' working. Food shortages reduce approval.')+'</p><div class="grid">'+projects.map(([k,t,c,d],j)=>j!==10&&army===(j>=4&&j<=7)?btn(t+' · '+me[k]+'<span>£'+c+' · '+d+'</span>','build('+j+')','',me.cash<c||k==='steam'&&!!me.steam):'').join('')+'</div>'
 }
 else if(view==='Routes')html=head('Trade routes')+routesPanel();
 else if(view==='World')html=head('World powers')+btn('Trade routes',"openView('Routes')",'gold')+frontierList()+dispatchList()+'<p>Choose a power to negotiate or campaign. Figures show provinces and infantry.</p>'+sim.live().sort((a,b)=>sim.own(b.i).length-sim.own(a.i).length).map(x=>'<div class="row">'+btn(x.name,'selected='+x.cap+';focusAt(selected);openView(\'Province\')')+'<b>'+(sim.war(me.i,x.i)?'War · ':x!==me&&sim.P(me.i,x.i).al?'Ally · ':'')+sim.own(x.i).length+' / '+x.army+'</b></div>').join('');
 else if(view==='Province'&&r.owner===-1){
 const t=claimRoute(me,r),q=S.claims.find(x=>x.i===me.i);
 html=head(r.nm)+'<small>Unclaimed frontier</small><p>'+G.land[r.id].terr+' · '+r.res+' · First arrival builds a fort.</p>';
 if(q)html+='<p>Regiment en route to '+S.R[q.id].nm+' · '+(q.due-S.mo)+' mo remaining</p>';
 else if(t)html+='<p>'+(t.land?'Overland':'Coastal landing')+' · '+t.time+' mo · 5 grain · 1 regiment away (3 required). Supplies spent even if beaten there.</p>'+btn('Claim land · £'+t.cost,'action(()=>settle(me,S.R[selected]))','gold',me.cash<t.cost||me.army<3||me.grain<5);
 else html+='<p>Requires a shared land border or a fleet and coastlines at both ends.</p>';
 html+=btn('All frontiers',"openView('World')");
 }
 else if(view==='Province'){
 html=head(r.nm)+'<p>'+r.division+(r.id===n.cap?' · Capital: '+n.city:'')+'</p>'+dispatchList()+'<p>'+n.name+' · '+G.land[r.id].terr+' · '+r.res+' · Fort '+r.fort+'</p>';
 if(S.civic.war?.ids.includes(r.id))html+=btn('Rebel control · Civil war',"openView('Laws')");
 else if(n===me)html+=btn('Fortify · £25','me.cash-=25;S.R[selected].fort++;save();render()','',me.cash<25||r.fort>=5)+' '+btn('Recruit forces',"openView('Military')");
 else{
 let p=sim.P(me.i,n.i),op=sim.O(n.i,me.i),sea=!G.adj[r.id].some(x=>!x.sea&&S.R[x.r].owner===me.i);
 html+=officePanel(n)+lawPanel(n)+stats({Relations:op,Infantry:n.army,Frigates:n.fleet,Provinces:sim.own(n.i).length})+'<hr>';
 if(sim.war(me.i,n.i))html+='<p>'+(sea?'Overseas landing · Fleet required':'Land frontier')+' · Depart now · '+itinerary(me,r.id,true).time+' mo travel · Costs £12 and 4 grain. You have '+me.army+' infantry and '+me.grain+' grain.</p><div class="grid">'+['March · 3D','March · Auto'].map((t,i)=>btn(t,i?'depart(false)':'depart(true)',i?'':'gold')).join('')+btn('Send peace terms',"relation('peace')")+'</div>';
 else html+='<div class="grid">'+btn('Send envoy · £15',"relation('gift')",'',me.cash<15)+btn('Trade · +25 needed',"relation('trade')",'',op<25||S.trades.some(t=>t.includes(n.i)&&t.includes(me.i)))+btn(p.al?'Allied':'Alliance · +50 needed',"relation('alliance')",'',op<50||p.al)+btn(sim.deal(me.i,n.i,'nap')?'Truce active':'Send declaration',"relation('war')",'',!!sim.deal(me.i,n.i,'nap'))+'</div>'
 if(me.photo&&sim.war(me.i,n.i))html+=sim.year()<1855?'<p>Field photography opens in 1855.</p>':surveyed(r.id)?'<p>Photographic survey · +15% attack · '+(S.culture.survey.until-S.mo)+' mo left</p>':btn('Photograph defenses · £15','action(photograph)','',me.cash<15)+'<p>+15% attack for 12 months. Replaces your previous survey.</p>';
 html+=correspondence(n)
 }}
 else if(view==='Gazette')html=head('The Gazette')+dispatchList()+S.log.map(x=>'<p>'+x+'</p><hr>').join('');
 else if(view==='Menu')html=head('Dominion · Industrial')+'<p>'+S.seed+' · Autosaves on this device after each turn or order. Use the official link in the same browser to continue.</p><div class="grid">'+btn('Save now',"if(save())say('Campaign saved')")+btn(layer?'Political map':'Resource map','layer=!layer;openView(\'\')')+btn('Export campaign','exportGame()')+btn('Return to title','exitGame()')+'</div><p>Drag to move, + / − to zoom, ⌂ for home and ◎ for the full atlas. The resource map shows amber grain, slate coal and copper iron.</p>';
 panel.innerHTML=html
}
function exportGame(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(sim.save())],{type:'application/json'}));a.download='Industrial-'+sim.year()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
newWorld(0);resize();fit();title();onresize=resize;document.addEventListener('visibilitychange',()=>{if(document.hidden&&field){field.paused=true;fieldUI();if(!field.drill)save()}else if(document.hidden&&active){stop();save();render()}})
function inventions(){
 return '<div class="row">'+btn('Research & construction',"openView(\'Research\')",'gold')+'<small>'+me.research+' research</small></div>'
}
function researchPage(){
 return '<div class="row"><h2>Royal & civic works</h2>'+btn('Back',"openView(\'Industry\')")+'</div>'+stats({Research:me.research,Monthly:'+'+(1+me.school),Iron:me.iron,Treasury:'£'+me.cash})+'<p>Major projects</p>'+Object.keys(durations).map(k=>btn(advances.find(a=>a[0]===k)[1],"document.getElementById('work-"+k+"').scrollIntoView()")).join(' ')+'<p>Research a design, then pay to build it. Academies accelerate discovery. Dates are campaign unlocks.</p>'+advances.map(([k,t,y,pts,cost,iron,pre],i)=>{
 let reason=missing(me,i),ready=me.plans[k],label=me[k]?'In service':me.works[k]?'Under construction':ready?'Build · £'+cost+' / '+iron+' iron':'Research · '+pts;
 let site=k==='canal'&&!me[k]?(me.works[k]?S.routes[me.works[k].site]:canalSite(me)):null;
 let detail=durations[k]?'<p>'+pts+' research · £'+cost+' · '+iron+' iron · '+durations[k]+' mo</p>':'';
 if(site)detail+='<p>Site · '+routeName(site)+'</p>'+(me.works[k]?'':btn('Choose route',"openView('Routes')"));
 return '<hr id="work-'+k+'"><div class="row"><h3>'+t+'</h3><small>'+y+'</small></div><p>'+advances[i][7]+'</p>'+detail+'<div class="row">'+btn(label,'action(()=>develop(me,'+i+'))',reason?'':'gold',!!reason)+'<b>'+(me[k]?'✓':reason||(!ready?'Build £'+cost+' · '+iron+' iron':''))+'</b></div>'
 }).join('')
}
function season(){
 stop();for(let i=0;i<3&&!S.arrived&&!S.events.length&&!S.over;i++){advance();if(S.influence.alert===S.mo){view='Influence';break}}save();render()
}
function frontierList(){
 const free=S.R.filter(r=>r.owner===-1),q=S.claims?.find(x=>x.i===me.i);
 return (q?'<p>Expedition to '+S.R[q.id].nm+' · '+(q.due-S.mo)+' mo remaining</p>':'')+
 (free.length?'<details><summary>Unclaimed land · '+free.length+'</summary><p>Ivory dots mark open land. First arrival wins.</p>'+free.map(r=>{
 const t=claimRoute(me,r);
 return btn(r.nm+' · '+r.res+' · '+(t?t.time+' mo':'Out of reach'),"selected="+r.id+";focusAt(selected);openView('Province')")
 }).join(' ')+'</details>':'');
}
function lawPanel(n){
 const scope=slaveryLaws[n.i];
 if(!scope)return '';
 if(n.emancipated)return '<p>Slavery abolished · '+n.emancipated+' · '+scope+'</p>';
 return '<details><summary>Slavery permitted · '+scope+'</summary><p>Enslaved people are denied freedom and forced to work. Resistance and political conflict cost 1 stability each year.</p>'+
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
 for(const v of S.voyages)out+='<p>'+ (v.k==='survey'?(S.routes[v.id].sea?'Sea':'Land')+' survey':routeName(S.routes[v.id])+' · '+v.k)+' · '+Math.max(0,v.due-S.mo)+' mo</p>';
 out+='<p>Access pays £4/mo (£8 for canals) for 12 months. Trust and larger offers help. Refused payments return. Attacks cost 4 grain and 35 relations.</p>';
 for(const t of S.routes.filter(t=>t.known)){
 const n=S.N[t.owner],ours=n===me;
 out+='<hr><small>'+(t.sea?'Sea':'Land')+' · '+n.name+' · '+(guarded(t)?'Protected':'Exposed')+'</small><h3>'+routeName(t)+'</h3>'+btn('Locate','focusAt('+t.a+')');
 if(t.canal||t.works)out+=t.canal?' Canal · +£24/mo ':' Canal under construction ';
 if(ours&&!t.canal&&!t.works&&!me.canal&&!me.works.canal)out+=btn('Select canal site',"me.site="+t.id+";save();openView('Research');document.getElementById('work-canal').scrollIntoView()");
 if(ours)out+=' £'+(t.sea?7:5+4*me.cars)+'/mo '+btn(t.guard?'Recall escort':'Escort · £2/mo',order(t,'guard'));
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
 if(me.i===1&&!c.laws.charter)out+='<p>The Tribunate debates proposals. Legislative approval and constitutional review are simplified here.</p>';
 if(me.i===19&&!c.laws.charter)out+='<p>The US Constitution is in force. Drafting a charter proposes a replacement.</p>';
 if(d){
 const [name,,end,,writer,sponsor]=bills[d.k],left=d.due-S.mo;
 out+='<hr><h3>'+name+' '+(d.mode||'')+'</h3><p>'+(left>0?left+' months to vote':'Ready for vote')+' · Needs '+offices[sponsor][0]+'</p>'+
 btn('Seek compromise · £35','action(compromise)','',me.cash<35||c.last===S.mo||c.lobby>=50)+'<p>+10 support once per month, up to +50.</p>'+
 btn('Ratify · £'+end,"action(()=>legalOrder('"+d.k+"'))",'gold',left>0||me.cash<end||!c.staff[sponsor]||votes().some(v=>v.support<(d.k==='charter'?67:51)))+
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
 if(n.i===6&&!o.round)out+='<p>Prince Regent João governs for Queen Maria I.</p>';
 if(n.i===14&&!o.round&&S.mo<192)out+='<p>Imperial court · Emperor Kōkaku</p>';
 if(n.i===12&&S.mo<96)out+='<p>Chhatrapati · Shahu II</p>';
 }
 if(o.session){
 const details=n.i===19?'House · 2 years. Senate · 6 years, one third renewed every 2 years.':n.i===0?'Commons · Up to 7 years. Lords · No regular election.':'Legislative Body and Tribunate · One fifth renewed yearly. Senate · Life tenure.';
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
 for(const [i,[type,title,artist,fee,months]] of repertoire.entries()){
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
