// Original pen-and-ink riverfront. Deterministic hatching keeps rerolls stable.
function riverfront(){
 const rng=new D.Rng('The Industrial Gazette'),rand=(a,b)=>rng.i(a,b);
 const ink='#27251f',paper='#efe6ce';
 let art='';
 const path=(d,fill='none',w=1)=>art+='<path stroke-width="'+w+'" fill="'+fill+'" d="'+d+'"/>';
 const rect=(x,y,w,h,f=ink)=>art+='<rect stroke="none" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'"/>';
 for(let i=0;i<160;i++){let x=rand(0,800),y=rand(3,140);path('M'+x+' '+y+'h'+rand(4,68),'none',.42)}
 art+='<circle cx="516" cy="90" r="51" fill="'+paper+'"/>';
 for(let i=0;i<3;i++){
 const x=[105,178,695][i],top=[58,89,49][i];
 for(let j=0;j<36;j++){
 let xx=x-j*4,yy=top-10-18*Math.sin(j/24)-j*.5;
 path('M'+xx+' '+yy+'q-8 -'+rand(2,15)+' -25 '+rand(-8,6),'none',rand(1,3))
 }
 path('M'+(x-9)+' 198l5 -'+(198-top)+'h9l5 '+(198-top)+'Z',ink);
 rect(x-8,top,17,5);rect(x+2,top+7,1.7,98,paper)
 }
 for(let x=0;x<800;x+=30){
 let y=rand(130,174);rect(x,y,31,202-y);
 path('M'+x+' '+y+'l15 -13 16 13Z',ink);
 for(let j=0;j<4;j++)for(let k=0;k<2;k++)rect(x+4+6*j,y+5+k*11,2,6,paper)
 }
 for(let x of [30,110,190,625,705]){
 path('M'+x+' 205v-69l40 -22 40 22v69Z',paper,2);
 for(let j=1;j<20;j++)rect(x+4*j,139,1,62);
 for(let j=0;j<5;j++){rect(x+j*15+5,148,11,29);rect(x+j*15+10,149,1,24,paper)}
 }
 rect(0,198,800,9);
 for(let j=0;j<520;j++)rect(rand(0,800),rand(209,273),rand(3,49),rand(1,2));
 path('M199 190L614 186 580 222H237Z',ink,3);
 path('M226 202H591','none',1);rect(227,196,357,3,paper);
 for(let x of [301,491]){
 path('M'+x+' 188V25m0 5L'+(x-65)+' 159m65 -129 79 156','none',2);
 for(let y of [53,95]){path('M'+(x-42)+' '+y+'h84l10 36q-49 -13 -103 0Z',paper,2);
 for(let j=-38;j<41;j+=6)path('M'+(x+j)+' '+y+'q-4 15 1 28','none',.6)}
 path('M'+x+' 24l42 6 -42 8Z',ink)
 }
 rect(340,156,110,34);rect(382,93,25,76);rect(379,91,32,9);
 for(let x=346;x<449;x+=11)rect(x,163,5,8,paper);
 for(let i=0;i<18;i++)path('M392 88q-55 -'+rand(15,65)+' -151 -'+rand(30,62),'none',1.2);
 art+='<circle cx="401" cy="201" r="31" fill="'+paper+'" stroke-width="5"/>';
 for(let i=0;i<16;i++)path('M401 201l'+(29*Math.cos(i*.393))+' '+(29*Math.sin(i*.393)),'none',2);
 return '<svg viewBox="0 0 800 274" stroke="'+ink+'" aria-hidden="true">'+art+'</svg>'
}
function frontPage(saved){
 const [name,role,ruler,,,gov,city]=edition[choice],p=powers[choice];
 const cont=saved?.N?.[saved.me?.n];
 return '<div class="issue"><span>World edition</span><span>Tuesday, 1 January 1850</span><span>One penny</span></div>'+
 '<h1>DOMINION</h1><div class="strap">The Industrial Gazette</div>'+
 '<div class="columns"><article>'+riverfront()+'<h2>Steam reshapes the world</h2><p>New shipping lanes open to merchants as independent settlements weigh offers for their land.</p></article>'+
 '<aside><small>Choose your power</small><select aria-label="Power" onchange="choice=+this.value;title()">'+edition.map(([s],i)=>'<option value="'+i+'" '+(choice===i?'selected':'')+'>'+s+'</option>').join('')+'</select>'+
 '<h3>'+ (city||p[1])+' dispatch</h3><p>'+role+' '+ruler+'<br>'+(gov||p[2])+'</p>'+stats({Mills:p[4],Infantry:p[5],Frigates:p[6],Treasury:'£650'})+'</aside></div>'+
 (cont?btn('Continue · '+cont.name+' · '+D.fdate(saved.day,saved.y0),'loadGame()','gold'):'')+
 btn('Begin campaign','begin()',cont?'':'gold')+
 '<div class="row">'+btn('Quick battle · 3D','drillDesk()')+btn('Change map · '+seed,'reroll()')+'</div><div class="folio">Alternate history &nbsp; ◆ &nbsp; 20 powers &nbsp; ◆ &nbsp; Generated atlas</div>'
}
let category='Industry';
function researchDesk(){
 let l=me.lab;
 return '<div class="row"><h2>Science & industry</h2>'+btn('Back',"openView('Industry')")+'</div>'+
 stats({Research:me.research,Monthly:'+'+researchRate(me),Iron:me.iron,Funds:'£'+me.cash})+
 '<p>'+l.teams+' research teams · '+l.stars+' eminent scientists</p><div class="grid">'+
 btn('Hire team · £'+(350+180*l.teams),"action(()=>hiring(me,'teams'))",'',l.teams>=8||me.cash<350+180*l.teams)+
 btn(l.teams<3?'Scientists need 3 teams':'Recruit scientist · £'+(2400+1200*l.stars),"action(()=>hiring(me,'stars'))",'',l.teams<3||l.stars>=5||me.cash<2400+1200*l.stars)+'</div>'+
 '<p>Research the design, then fund construction. Each quarter your factories deliver '+(me.line?3:1)+' of each unlocked vehicle.</p>'+
 stats({Cars:l.cars,Aircraft:l.planes,Armor:l.armor,Health:l.health+'%'})+
 Object.values(me.works).map(w=>'<p>'+w.label+' · '+(w.due-S.mo)+' mo left</p>').join('')+
 ['Industry','Health','Land','Sea','Air','Society','All'].map(s=>btn(s,"category='"+s+"';render();panel.scrollTop=0",s===category?'gold':'')).join('')+
 advances.map((a,i)=>[a,i]).filter(([[k]])=>category==='All'||(techMeta[k]?.section||(['gun','rifles','rapid','mg','shell'].includes(k)?'Land':['paddle','armor'].includes(k)?'Sea':['aid','medicine'].includes(k)?'Health':['wire','press','phone','photo'].includes(k)?'Society':'Industry'))===category).sort((a,b)=>a[0][2]-b[0][2]).map(([[k,t,y,pts,cost,iron],i])=>{
 const reason=missing(me,i),site=k==='canal'&&!me[k]?(me.works[k]?S.routes[me.works[k].site]:canalSite(me)):null;
 let text='<hr id="work-'+k+'"><small>'+y+' · '+(me[k]?'In service':pts+' research · £'+cost+' · '+iron+' iron · '+(durations[k]||0)+' mo')+'</small><h3>'+t+'</h3><p>'+advances[i][7]+'</p>';
 if(me[k])return text;
 if(site)text+='<p>'+routeName(site)+'</p>'+(me.works[k]?'':btn('Choose route',"openView('Routes')"));
 if(['civilAir','jetliner'].includes(k)&&me.plans[k]&&!me.works[k]&&!S.sponsored?.[k])text+=btn('Mercer financing · 50% grant, +12 grievances',"action(()=>sponsorAir('"+k+"'))",'',S.influence.houses[1].wealth<1.4||S.civic.laws.disclosure);
 return text+btn(reason||(me.plans[k]?'Fund construction':'Research design'),'action(()=>develop(me,'+i+'))',reason?'':'gold',!!reason)
 }).join('')
}
function nationalDesk(){
 const l=me.lab;
 let out=stats({Population:Math.round(sim.own(me.i).reduce((a,r)=>a+r.pop,0)*100)/100,Health:l.health+'%',Agents:l.agents,Research:me.research})+
 '<p>'+(S.healthNews||'No outbreak reported.')+' Population shown in millions.</p>'+btn('Research & construction',"openView('Research')",'gold')+
 '<hr><h3>Independent institutions</h3><p>Each meeting costs £60 and adds 12 trust. Institutions set their own positions.</p>';
 institutions.forEach((name,i)=>out+='<p>'+name+' · '+S.network[i]+'/100<br>'+['At 70 trust, awards 55 research every six months.','Helps sway bills. Below 30, trade loses £8/month.','Below 30, opposition costs 5 approval every six months.'][i]+'</p>'+btn('Meet representatives','action(()=>cultivate('+i+'))','',me.cash<60||S.visit?.[i]===S.mo));
 out+='<hr><h3>National policy</h3><p>'+(S.trust?'Monopoly active · +£20/month, +4 grievances every six months.':'No protected monopoly.')+' '+(S.civic.laws.bank?'Reserve bank chartered.':'Reserve bank unchartered.')+'</p>'+btn('Bank & monopoly laws',"openView('Laws')");
 if(me.broadcast)out+=btn(S.broadcasting?'Stop propaganda':'Broadcast propaganda · £10/mo','action(()=>{S.broadcasting=!S.broadcasting})')+'<p>Quarterly approval +'+(2+me.tv*2+me.computer)+' · Press trust −3</p>';
 out+='<hr><h3>Intelligence service</h3><p>'+(S.spaceWinner==null?'The space race is open.':S.N[S.spaceWinner].name+' led the space race.')+'</p>';
 if(!me.agency)return out+'<p>Research an intelligence service under Society to recruit agents.</p>';
 out+=btn('Recruit agent · £'+(500+250*l.agents),"action(()=>hiring(me,'agents'))",'',l.agents>=5||me.cash<500+250*l.agents)+'<p>Three agents and 30 national power on both sides allow repeated espionage to start a cold war. Missions can expose scientists, projects and deterrents. Exposure costs relations.</p><p>National power '+politicalPower(me)+' · Intelligence '+intelligence(me)+'</p>';
 for(const b of sim.live())if(b!==me)out+='<hr><h3>'+b.name+(cold(me,b)?' · Cold war':'')+'</h3><p>'+(S.reports[b.i]||'No report')+'</p>'+btn(l.lastSpy>S.mo-6?'Next mission · '+termDate(l.lastSpy+6):'Investigate · £100','action(()=>spy(me,S.N['+b.i+']))','',!l.agents||me.cash<100||l.lastSpy>S.mo-6);
 return out
}
