// Historical scenario on a procedural atlas. All balances are gameplay values.
const powers=[
['Great Britain','London','Parliamentary monarchy','Textile mills and a strong fleet',4,9,7],
['French Republic','Paris','Consulate','Veteran army at war on two fronts',3,16,3],
['Habsburg Monarchy','Vienna','Monarchy','Large army facing France',2,14,2],
['Prussia','Berlin','Monarchy','Strong officer corps',2,15,1],
['Russian Empire','St Petersburg','Autocracy','Deep infantry reserves',2,17,3],
['Spain','Madrid','Monarchy','French alliance and Atlantic fleet',2,10,5],
['Portugal','Lisbon','Monarchy','Merchant shipping',2,8,6],
['Sweden','Stockholm','Monarchy','Ironworking and Baltic trade',3,10,4],
['Denmark–Norway','Copenhagen','Monarchy','Merchant fleet',2,8,6],
['Saint-Domingue','Cap-Français','Revolutionary colony','Defend emancipation and seek independence',1,13,2],
['Ottoman Empire','Constantinople','Sultanate','Large land and sea forces',2,14,5],
['Qajar Persia','Tehran','Monarchy','Mounted forces and caravan trade',2,12,1],
['Maratha Confederacy','Pune','Confederacy','Strong cavalry and regional lords',2,14,2],
['Qing Empire','Beijing','Imperial monarchy','Large workshops and armies',3,16,4],
['Tokugawa Japan','Edo','Shogunate','Established craft industries',3,11,3],
['Joseon','Hanseong','Monarchy','Agrarian kingdom',2,11,3],
['Siam','Bangkok','Monarchy','River commerce',2,11,4],
['Asante','Kumasi','Kingdom','Gold trade and a strong army',2,14,1],
['Morocco','Fez','Sultanate','Caravan and coastal trade',2,11,4],
['United States','Philadelphia','Federal republic','Growing ports and inland settlement',2,9,4]];
const key='dominion.industrial.1800.v1', C=D.clamp;
let sim,S,G,me,selected,view='',running=null;
// First entry is the capital area. Mixed lists include smaller historical units.
const atlas=[
'County|Middlesex|Kent|Yorkshire|Lancashire|Surrey|Glamorgan|Midlothian|Devon|Norfolk|Cornwall|Essex|Cheshire|Sussex|Dorset|Hampshire|Fife',
'Department|Seine|Nord|Gironde|Rhône|Bouches-du-Rhône|Finistère|Bas-Rhin|Calvados|Loire-Inférieure|Hérault|Seine-et-Oise|Somme|Var|Ain|Côte-d’Or',
'Crown land or territory|Lower Austria|Bohemia|Hungary|Galicia|Tyrol|Moravia|Styria|Carinthia|Carniola|Upper Austria|Transylvania|Croatia|Bukovina|Dalmatia',
'Historical territory|Brandenburg|East Prussia|West Prussia|South Prussia|New East Prussia|Pomerania|Silesia|New Silesia|Magdeburg|Cleves|Mark|Ravensberg|Minden|East Frisia|Ansbach|Bayreuth|Halberstadt|Lingen|Tecklenburg|Moers|Neuchâtel|Guelderland',
'Governorate|Saint Petersburg|Moscow|Tver|Novgorod|Kazan|Smolensk|Kiev|Tobolsk|Irkutsk|Arkhangelsk|Pskov|Vladimir|Vologda|Perm|Orenburg|Saratov|Kursk|Minsk',
'Province|Madrid|Galicia|Seville|Granada|Valencia|Toledo|Burgos|Córdoba|Murcia|Salamanca|Segovia|León|Zamora|Cuenca|Ávila',
'Province or comarca|Estremadura|Minho|Beira|Alentejo|Algarve|Trás-os-Montes|Coimbra|Porto|Évora|Braga|Viseu|Guarda|Lamego|Leiria|Setúbal',
'County|Stockholm|Uppsala|Malmöhus|Åbo och Björneborg|Nyland och Tavastehus|Österbotten (Vasa)|Västerbotten|Kalmar|Örebro|Gotland|Kronoberg|Halland|Södermanland|Jönköping|Blekinge',
'Amt|København|Frederiksborg|Odense|Akershus|Buskerud|Nordland|Stavanger|Roskilde|Holbæk|Vejle|Aalborg|Randers|Bornholm',
'Colonial parish|Le Cap|Port-au-Prince|Les Cayes|Léogâne|Jacmel|Saint-Marc|Les Gonaïves|Port-de-Paix|Jérémie|Petit-Goâve|Limonade|Fort-Dauphin',
'Imperial district or eyalet|Istanbul|Rumelia|Anatolia|Bosnia|Damascus|Aleppo|Baghdad|Egypt|Erzurum|Diyarbekir|Morea|Silistra|Trebizond|Van',
'Province or region|Tehran|Fars|Azerbaijan|Kerman|Gilan|Mazandaran|Isfahan|Yazd|Qazvin|Kurdistan|Hamadan|Kashan',
'Confederate territory or region|Pune|Nagpur|Baroda|Indore|Gwalior|Satara|Khandesh|Konkan|Malwa|Berar|Bundelkhand|Ujjain|Dhar|Dewas',
'Province|Zhili|Shandong|Jiangsu|Guangdong|Sichuan|Hubei|Yunnan|Fujian|Zhejiang|Henan|Shaanxi|Shanxi|Hunan|Jiangxi|Anhui|Guizhou|Guangxi|Gansu',
'Province (kuni)|Musashi|Satsuma|Mutsu|Yamashiro|Owari|Tosa|Chōshū (Nagato)|Dewa|Hizen|Shinano|Awa|Kai|Kaga|Ise|Echigo',
'Province (do) or local district|Gyeonggi|Chungcheong|Jeolla|Gyeongsang|Gangwon|Hwanghae|Pyeongan|Hamgyeong|Kaesong|Suwon|Jeonju|Pyongyang|Daegu|Gyeongju',
'Mueang|Krung Thep|Ayutthaya|Phitsanulok|Nakhon Ratchasima|Nakhon Si Thammarat|Songkhla|Thalang|Phetchaburi|Ratchaburi|Chanthaburi|Suphan Buri',
'Constituent state or territory|Kumasi|Mampong|Juaben|Bekwai|Kokofu|Nsuta|Kumawu|Offinso|Adansi|Banda|Bono|Akyem',
'Historical region|Saïss|Rif|Souss|Tafilalt|Haouz|Chaouia|Doukkala|Abda|Gharb|Tadla|Chiadma|Haha',
'State|Pennsylvania|Virginia|New York|Massachusetts|Maryland|Kentucky|Georgia|Tennessee|Vermont|North Carolina|South Carolina|Connecticut|Rhode Island|New Hampshire|New Jersey|Delaware'
].map(line=>line.split('|'));
function nameRegions(){
 if(made())return;
 for(const n of S.N){
  const [kind,...names]=atlas[n.i], cells=S.R.filter(r=>r.core===n.i);
  const seat=cells.find(r=>r.nm===n.city)||cells.find(r=>r.id===n.cap)||cells[0];
  cells.sort((a,b)=>(b===seat)-(a===seat)||G.land[a.id].y-G.land[b.id].y||a.id-b.id);
  cells.forEach((r,i)=>{
   if(r.division)return;
   const base=names[i%names.length];
   r.division=kind;
   r.nm=base;
   if(i+names.length<cells.length||i>=names.length){
    const parts=cells.filter((_,j)=>j%names.length===i%names.length);
    const idx=parts.indexOf(r);
    r.nm=(idx===0?'North ':idx===parts.length-1?'South ':idx===1?'Central ':'Lower ')+base;
    r.division='Map sector · '+kind;
   }
  });
 }
}
function bind(s){s.S.mail??=[];s.S.N.forEach(modernize);sim=s;S=s.S;G=s.G;me=s.me;selected=me.cap;nameRegions();initRoutes();civicInit();initCourts();influenceInit();initCentury();initAge()}
function newWorld(i,seed='Iron Dawn',legacy=false,rules=null){
 const own=rules?.world==='own',s=D.newGame({seed,shape:own?-2:10,me:-1}),a=s.S;
 if(rules)a.rules={...rules};
 a.me={n:i};a.tax=2;a.mo=0;a.events=[];a.log=[];a.trades=[];a.goal=false;
 for(const n of a.N){
 let [name,city,gov,brief,mills,army,fleet]=powers[n.i];
 if(own){name=n.name;city=s.S.R[n.cap].nm;gov='';brief='';n.short=n.name}
 Object.assign(n,{name,city,gov,brief,mills,army,fleet,cash:125,coal:15,iron:12,grain:24,stab:70,approval:63,mines:2,farms:3,roads:1,gun:1,horse:1,steam:0,rail:0,rights:0,school:0,research:0});
 for(const r of s.own(n.i)){if(!own)r.nm=r.id===n.cap?city:'';r.res=r.farm>1?'Grain':r.mine>.42?'Coal':'Iron';r.fort=r.id===n.cap?2:0}
 }
 if(!own)for(let [x,y] of [[0,1],[1,2]])a.wars.push({A:[x],B:[y],since:0});
 if(!own)for(let [x,y] of [[0,2],[1,5]])s.P(x,y).al=1;
 bind(s);openFrontiers();delete S.routes;initRoutes();if(!legacy){chartIslands();return startCentury()}log('The Second Coalition fights France. Select a province or open the cabinet to issue orders.');
}
function log(t){S.log.unshift(sim.date()+' • '+t);S.log.length=Math.min(60,S.log.length)}
function save(){try{localStorage.setItem(key,JSON.stringify(sim.save()));return true}catch{say('Storage unavailable. Export your campaign in Menu.');return false}}
function resume(a){if(!a||a.y0!==1800||!a.log||a.N.length!==20)throw Error('Wrong campaign');bind(new D.Sim(a))}
const projects=[
 ['mills','Textile mill',45,'+5 revenue when supplied'],['mines','Mine & foundry',35,'+2 coal and +1 iron / month'],['farms','Grain estate',30,'+3 grain / month'],['roads','Turnpike',40,'+3 monthly tolls'],['army','Line infantry',22,'+3 regiments · 2 iron'],['horse','Cavalry',35,'+1 mounted brigade'],['gun','Field cannon',40,'+1 battery · 4 iron'],['fleet','Frigate',38,'+1 ship · 3 iron'],['school','Academy',50,'+1 research / month'],['steam','Steam power',70,'+3 per working mill · 12 research'],['rail','Railroads',1800,'Research & construction'],['rights','Factory inspection',28,'+8 approval · +5 stability']];
/* the first mill is cheap. The fiftieth needs land, housing, a port and somebody’s vote */
function projectCost(n,j){const[k,,cost]=projects[j];if(!S.epoch||!S.age||j===10)return cost;const era=era10(),own=['mills','mines','farms','roads'].includes(k)?Math.max(0,n[k]-4)*.045:0;return Math.round(cost*(k==='steam'?1:era)*(1+own))}
const era10=()=>{const y=sim.year();return y<1870?1:y<1880?1.5:y<1890?2.2:y<1900?3:y<1910?4:y<1920?5.5:y<1930?7:y<1940?9:11};
function buy(n,j){
 if(j===10)return false;
 let k=projects[j][0],cost=projectCost(n,j),iron=({gun:4,army:2,fleet:3})[k]||0,points=({steam:12})[k]||0;
 if(n.cash<cost||n.iron<iron||n.research<points||k==='steam'&&n.steam)return false;
 n.cash-=cost;n.iron-=iron;n.research-=points;n[k]+=(k==='army'?3:1)*(n.line&&j>=4&&j<=7?2:1);
 if(k==='rights'){n.approval=Math.min(100,n.approval+8);n.stab=Math.min(100,n.stab+5)}
 return true
}
function budget(n,billing=false){
 let tax=n===me?S.tax:2,land=sim.own(n.i).length,hit=strikeHit(n),active=Math.floor(Math.min(n.mills,n.coal)*n.lab.health/100*hit[0]);
 let income=economy(n)-(n===me?(S.civic?.war?.ids.length||0)*(tax+4):0)+tolls(n)+land*tax+active*(5+3*n.steam+2*n.loom+6*n.power)+3*n.roads+18*n.rail+12*n.cars+S.trades.filter(t=>t.includes(n.i)).length*(5+3*n.wire);
 if(S.ties)for(let t of Object.values(S.ties))if((t.a===n.i||t.b===n.i)&&t.deals.commerce>S.day&&!sim.war(t.a,t.b)&&S.N[t.a].alive&&S.N[t.b].alive)income+=4;
 if(n===me&&S.culture?.show){const s=S.culture.show;income+=attendance(s.i,s.publicity).income}
 if(S.epoch&&S.age)income=Math.floor((income+ageIncome(n))*hit[1]*slumpOf(n));
 let expense=stateCost(n,income)+ageCost(n)+(n===me?patronageCost(billing):0)+Math.ceil((n.army*.6+n.fleet+n.gun+n.horse)*rgv(n,'arms',1)+n.school+n.rights+sim.warsOf(n.i).length*4);
 return {income,expense,net:income-expense,active}
}
function war(a,b){sim.P(a.i,b.i).al=0;S.trades=S.trades.filter(t=>!(t.includes(a.i)&&t.includes(b.i)));S.wars.push({A:[a.i],B:[b.i],since:S.mo});if(S.age)worldHeat(2.5);sim.op(a.i,b.i,-90);sim.op(b.i,a.i,-90);log(a.name+' declares war on '+b.name+'.'+(a.why?.i===b.i?' '+a.why.t:''));delete a.why}
function peace(a,b){let w=sim.war(a.i,b.i);S.wars=S.wars.filter(x=>x!==w);if(S.age)worldHeat(-2);log(a.name+' and '+b.name+' sign peace.')}
function attack(a,r,plan,outcome,paid=false){
 const way=S.epoch?approach(a,r.id):null;if(S.epoch&&!way&&(!paid||outcome===undefined))return false;
 let b=sim.n(r.owner),sea=S.epoch?atSea(a,r,way):!G.adj[r.id].some(e=>!e.sea&&S.R[e.r].owner===a.i);
 if(a.army<3||(!paid&&(a.cash<12||a.grain<4))||!S.epoch&&sea&&!a.fleet)return false;
 if(!paid){a.cash-=12;a.grain-=4;}
 let bonus=plan===0?a.army*.25:plan===1?a.gun*3+r.fort:a.horse*3;
 const support=n=>sim.allies(n.i).reduce((v,i)=>v+(sim.n(i).alive?2:0),0);
 let power=(a.army+a.gun*2+a.horse+bonus+support(a)+(sea?a.fleet*2:0))*sim.r.r(.76,1.3);
 let defense=(b.army+b.gun*2+b.horse+support(b)+r.fort*3+(sea?b.fleet*2+4:0))*sim.r.r(.76,1.3);
 const advantage=n=>1+.13*n.rifles+.15*n.shell+.18*n.rapid+(sea?0:.35*n.mg)+(sea?.18*n.paddle+.24*n.armor:0);
 power*=combatFactor(a,b,sea)*advantage(a)*(a===me&&surveyed(r.id)?1.15:1);defense*=combatFactor(b,a,sea)*advantage(b);
 let won=outcome??(power>=defense),loss=Math.min(a.army,won?1:3),other=Math.min(b.army,won?3:1);a.army-=loss;b.army-=other;if(S.epoch){if(loss)a.army+=healed(a);if(other)b.army+=healed(b)}
 if(won){r.owner=r.ctrl=a.i;r.fort=0;a.stab-=2;b.stab-=4;if(b===me)a.taken=(a.taken||0)+1;
 if(b.cap===r.id){let next=sim.own(b.i)[0];if(next){b.cap=next.id;b.city=next.nm;}else{b.alive=false;S.wars=S.wars.filter(w=>!w.A.includes(b.i)&&!w.B.includes(b.i));S.trades=S.trades.filter(t=>!t.includes(b.i));for(let n of sim.live())sim.P(n.i,b.i).al=0;log(b.name+' has fallen.');if(b===me)S.over='Your government has fallen.'}}}
 let result=a.name+(won?' captured ':' failed to take ')+r.nm+' from '+b.name+'. Struck from the rolls: '+a.name+' '+loss+', '+b.name+' '+other+' (regiments).';log(result);return result
}
const events={
 2:['Bread prices rise','A poor harvest has brought crowds to the markets.','Release 8 grain','Keep reserves'],
 12:['The mill petition','Workers ask for shorter shifts and safer machinery.','Fund inspections · £20','Protect output'],
 36:['Louisiana, 1803','France sells its claim to the United States. Indigenous nations still govern their lands. How will your envoys respond?','Fund treaty talks · £20','Stay neutral'],
 48:['Haitian independence','Formerly enslaved revolutionaries declare independence. Merchants debate whether to recognize Haiti.','Recognize Haiti · £15','Delay recognition'],
 72:['The Continental System','French restrictions on British commerce divide trading houses.','Support neutral shipping · £20','Stay neutral'],
 87:['The slave trade','Britain has outlawed its transatlantic slave trade. Slavery itself continues. Abolitionists call for enforcement.','Back enforcement · £20','Decline funding'],
 300:['The age of rail','Steam railways are now available to states with enough research.','Sponsor engineers · £20','Wait']};
function advance(){
 if(S.arrived||!me.alive||S.events.length||S.over)return;
 S.day+=30;S.mo++;deliver();frontierTurn();routesTurn();
 for(const n of sim.live()){
 officeTurn(n);finishWorks(n);centuryMonth(n);if(S.epoch)ageMonth(n);
 let b=budget(n,true),regions=sim.own(n.i),count=k=>regions.filter(r=>r.res===k).length;
 n.cash+=b.net;if(n===me){n.cash-=S.paid||0;n.research-=S.learned||0;S.paid=S.learned=0;cultureTurn()}n.coal=C(n.coal+n.mines*2+count('Coal')-b.active,0,120);n.iron=C(n.iron+n.mines*(1+n.steel)+count('Iron'),0,120);
 n.grain=C(n.grain+n.farms*(3+2*n.thresher)+count('Grain')-Math.ceil(n.army/4)-Math.ceil(regions.length*.6),0,120);
 n.research+=researchRate(n);
 if(n.press&&S.mo%3===0)n.approval=Math.min(100,n.approval+2);
 if(n!==me&&S.mo%3===0)industryAI(n);
 abolitionTurn(n);
 let fatigue=sim.atWar(n.i)?1:0,tax=n===me?S.tax:2;
 n.approval=C(n.approval+(2-tax)*2+(n.grain?0:-5)+(n.cash<0?-4:0)-fatigue+(n.approval<62?1:0),0,100);
 n.stab=C(n.stab+(n.approval<40?-3:n.approval>65?1:0)+(n.cash<0?-2:0),0,100);
 if(n!==me&&n.cash>55&&(S.mo%4===0||n.army<5)){S.epoch?ministry(n):buy(n,sim.r.pick(fatigue?[4,4,6,2,7]:[0,1,2,3,4,8,9,11]));}
 }
 for(const n of sim.live()){
 if(n===me||!n.alive)continue;
 if(S.epoch){if(!S.daily)statecraft(n);continue}
 let foe=sim.live().find(b=>sim.war(n.i,b.i));
 if(foe&&foe!==me&&S.mo-sim.war(n.i,foe.i).since>=18&&sim.r.chance(.12)){sendOrder(n,foe,'peace');continue}
 if(!foe&&sim.r.chance(S.epoch?.003:.008)){let t=sim.neigh(n.i).filter(i=>i>=0&&!sim.P(n.i,i).al&&!S.N[i].deterrent&&!cold(n,S.N[i]));if(t.length)sendOrder(n,sim.n(sim.r.pick(t)),'war')}
 else if(foe&&sim.r.chance(.17)){let r=sim.r.pick(sim.own(foe.i));if(r)sendOrder(n,foe,'march',r.id,false,sim.r.i(0,2))}
 }
 if(S.mo===48&&S.N[9].alive){S.N[9].name='Haiti';S.N[9].gov='Independent state'}
 if(S.mo===11&&S.N[19].alive){S.N[19].city='Washington'}
 if(S.epoch)affairsMonth();
 else if(events[S.mo])S.events.push(events[S.mo]);
 else if(S.mo%9===0)S.events.push(sim.r.pick([events[2],events[12]]));
 civicTurn();politicalTurn();if(S.epoch)ageTurn();
 if(!me.alive||me.stab<=0||me.cash< -150)S.over='Your government has fallen.';
 if(!S.goal&&budget(me).active>=8&&me.steam&&me.stab>=60&&me.cash>=250){S.goal=true;log('Industrial power achieved. Your campaign continues.')}
}

// Dates are scenario balance gates. Completing a blueprint still requires a build.
const advances=[
 ['aid','Field hospitals',1800,5,35,2,'school','Wounded squads withdraw once to recover'],
 ['press','Printed gazette',1800,6,40,1,'school','Restore approval quarterly'],
 ['loom','Power looms',1800,10,60,4,'mills','+2 per operating mill'],
 ['shell','Howitzer batteries',1800,12,75,6,'gun','Stronger barrages and siege attacks'],
 ['paddle','Steam frigates',1810,24,95,8,'steam','+18% naval firepower'],
 ['thresher','Mechanical harvesting',1815,18,65,4,'loom','+2 grain per farm'],
 ['rifles','Rifled muskets',1820,30,100,8,'school','Longer range and faster volleys'],
 ['wire','Telegraph network',1835,110,950,28,'rail','One month per telegram · Orders reload 2s faster · +£3 per trade'],
 ['steel','Steelworks',1855,55,150,10,'steam','Double foundry iron production'],
 ['armor','Ironclads',1859,60,165,15,'steel','Reduce incoming naval damage 28%'],
 ['rapid','Breech-loading guns',1860,70,175,12,'shell','Faster fire and battery reload'],
 ['power','Industrial electricity',1880,260,3200,45,'generator','+£6 per operating mill'],
 ['canal','Ship & freight canal',1800,100,1200,35,'roads','+£24 monthly to the route controller. Access permits pay £8.'],
 ['rail','National railroads',1825,160,1800,55,'steam','+£18 monthly and faster land transport'],
 ['mg','Maxim machine gun corps',1884,320,4500,85,'rapid','Rapid fire for line formations and +35% base land strength'],
 ['phone','Telephone exchanges',1876,210,2500,45,'wire','Direct calls between connected governments · Orders reload 1s faster than telegraph'],
 ['photo','Photographic studio',1839,45,180,5,'school','Publicity portraits raise attendance 45%. Field surveys available from 1855.'],
 ['cars','Motor car industry',1886,280,3500,65,'engine','+£12 monthly, faster ground travel and +£4 per land route']
];
const durations={power:16,wire:12,phone:18,canal:18,rail:24,mg:30,cars:24};
function canalSite(n){
 const sites=S.routes.filter(t=>t.owner===n.i&&!t.canal&&!t.works);
 return sites.find(t=>t.id===n.site) || sites.find(t=>t.sea) || sites[0]
}
function finishWorks(n){
 for(const [k,w] of Object.entries(n.works)){
 if(!ready(w))continue;
 if(k==='canal'){
 const t=S.routes[w.site];delete t.works;t.canal=true;
 }
 n[k]=1;delete n.works[k];
 if(n===me||k==='canal'&&S.routes[w.site].owner===me.i)log(n.name+' completed '+w.label+(k==='canal'?' · '+routeName(S.routes[w.site]):''));
 }
}
function modernize(n){n.works??={};n.plans??={};for(let [k] of advances)n[k]??=0}
function missing(n,i){
 const [k,,year,,,,pre]=advances[i],{g:gap,pts,cost,iron}=priceOf(n,i);
 if(n[k])return 'In service';
 if(n.works[k])return 'Ready '+readyOn(n.works[k]);
 if(S.epoch&&n===me&&(k==='space'||k==='sat'))return 'By way of the rocket program, under Orbit';
 if(k==='canal'&&n.plans[k]&&!canalSite(n))return 'Gain control of a trade route';
 if(gap<0)return 'Opens in '+(never[k]>sim.year()?never[k]:real()||!S.epoch?year:year-(open()?40:15));
 let needs=[pre,...(k==='cars'?['rail']:k==='mg'?['rifles']:k==='armor'?['paddle']:k==='rapid'?['steel']:[])].find(p=>!n[p]);
 if(needs)return 'Needs '+(advances.find(a=>a[0]===needs)||projects.find(a=>a[0]===needs))[1];
 const req=scienceNeeds(n,k);if(req)return req;
 if(!n.plans[k])return n.research<pts?'Needs '+pts+' research':'';
 return n.cash<cost||n.iron<iron?'Needs £'+cost+' and '+iron+' iron':''
}
function develop(n,i){
 if(missing(n,i))return false;
 const [k,label]=advances[i],{g:gap,pts,cost,iron}=priceOf(n,i);if(n===me&&gap>0)S.age.lead=Math.max(S.age.lead||0,Math.floor(gap));
 if(!n.plans[k]){n.research-=pts;n.plans[k]=1;return label+' researched. Build to activate.'}
 n.cash-=cost;n.iron-=iron;
 if(durations[k]){
 const w=n.works[k]={due:S.mo+durations[k],at:nowD()+durations[k]*30,label};
 if(k==='canal'){const t=canalSite(n);w.site=t.id;t.works=true}
 return label+' funded · '+durations[k]+' months'
 }
 n[k]=1;if(n===me)log(label+' enters service.');return label+' built.'
}
function industryAI(n){
 strategyAI(n);if(S.epoch)ageAI(n);
 if(n.cash<85)return;
 if(!n.school){buy(n,8);return}
 if(!n.steam&&n.research>=12){buy(n,9);return}

 let choices=advances.map((_,i)=>i).filter(i=>!missing(n,i));
 if(choices.length)develop(n,sim.r.pick(choices))
}

// Leave one peripheral province open where removing it preserves internal routes.
function openFrontiers(){
 S.claims=[];
 for(const n of S.N){
  const own=sim.own(n.i),cap=G.land[n.cap];
  const distance=r=>Math.hypot(G.land[r.id].x-cap.x,G.land[r.id].y-cap.y);
  if(own.length<5)continue;
  for(const r of own.sort((a,b)=>distance(b)-distance(a))){
   if(r.id===n.cap||!G.adj[r.id].some(e=>!e.sea&&S.R[e.r].owner===n.i))continue;
   const reach=new Set([n.cap]);
   for(const id of reach)for(const e of G.adj[id])if(e.r!==r.id&&S.R[e.r].owner===n.i)reach.add(e.r);
   if(reach.size!==own.length-1)continue;
   r.owner=r.ctrl=-1;r.pop=r.fac=r.inf=r.fort=0;
   break;
  }
 }
}
function claimRoute(n,r){
 const land=G.adj[r.id].some(e=>!e.sea&&S.R[e.r].owner===n.i);
 if(!land&&(!n.fleet||!G.land[r.id].coast||!sim.own(n.i).some(x=>G.land[x.id].coast)))return null;
 const way=itinerary(n,r.id,true);if(!way)return null;
 return {time:way.time+1,cost:land?20:35,land};
}
function settle(n,r,mode='fight'){
 if(r.community&&mode==='buy'){
 if(r.owner!==-1||!claimRoute(n,r)||n.cash<r.community.price||S.claims.some(q=>q.id===r.id))return 'Treaty unavailable';
 n.cash-=r.community.price;r.owner=r.ctrl=n.i;delete r.community;log(n.name+' purchased '+r.nm+' by treaty.');return 'Treaty signed'
 }
 const route=claimRoute(n,r);
 if(S.claims.some(q=>q.id===r.id)||!route||r.owner!==-1||!n.alive||n.army<3||n.grain<5||n.cash<route.cost||S.claims.some(q=>q.i===n.i))return 'Expedition unavailable';
 n.cash-=route.cost;n.grain-=5;n.army--;
 S.claims.push({i:n.i,id:r.id,due:S.mo+route.time,at:nowD()+route.time*30});
 return 'Expedition dispatched to '+r.nm;
}
function frontierTurn(){
 if(!S.claims)return;
 for(const q of S.claims.filter(ready)){
  const n=S.N[q.i],r=S.R[q.id];
  if(!n.alive)continue;
  n.army++;
  if(r.owner!==-1){if(n===me)log(r.nm+' already claimed by '+S.N[r.owner].name+'. Expedition returned.');continue}
  if(r.community){
   if(n===me&&S.arrived){q.due++;if(q.at)q.at+=6;n.army--;continue}
   if(n===me&&n.army>=3)S.arrived={frontier:true,id:r.id};
   else resolveSettlement(n,r);
   continue
  }
  r.owner=r.ctrl=n.i;r.pop=.1;r.inf=1;r.fort=1;
  log(n.name+' established an outpost in '+r.nm+'.');
 }
 S.claims=S.claims.filter(q=>!ready(q));
 if(S.mo%3===0&&!S.dom)for(const n of sim.live()){
  if(n===me||n.cash<45||n.grain<9||!sim.r.chance(.07))continue;
  const targets=S.R.filter(r=>r.owner===-1&&claimRoute(n,r));
  if(targets.length)settle(n,sim.r.pick(targets),sim.r.chance(.45)?'buy':'fight');
 }
}

// Scenario coverage only. The political effects and AI timing are game rules.
const slaveryLaws={
 0:'British Caribbean colonies',
 5:'Spanish Cuba',
 6:'Brazil, which stays under Lisbon in this game. In real history it was independent from 1822',
 8:'Danish West Indies',
 19:'Some US states, including Virginia and Georgia'
};
function abolish(n){
 if(!slaveLand(n)||n.emancipated)return;
 n.emancipated=sim.year();if(n===me)S.civic.legal=C(S.civic.legal+10,0,100);
 n.stab=C(n.stab-4,0,100);
 if(S.epoch)setFree(n,n===me?'Decree':'Law');
 log(n.name+' abolished slavery. Former slaveholders oppose emancipation.');
 return 'Emancipation enacted';
}
function abolitionTurn(n){
 if(!slaveLand(n)||n.emancipated||S.mo%12)return;
 if(n!==me){if(S.epoch?false:sim.r.chance(.025+.025*Math.min(3,n.rights)))return abolish(n)}
 n.stab=Math.max(0,n.stab-1);
 if(n===me)log('Enslaved people resist bondage. Abolitionists petition the government. Stability −1.');
}

// Civil government models the player cabinet. Support is a percentage, not a historical roll call.
const assemblies={
 0:['Parliament','House of Commons','House of Lords'],
 1:['Constitution of Year VIII','Corps législatif','Sénat conservateur'],
 7:['Riksdag of the Estates','Nobility','Clergy','Burghers','Peasantry'],
 19:['Congress','House of Representatives','Senate']
};
const offices={jurist:['Constitutional jurist',90],delegate:['Provincial delegate',60],judge:['Chief judge',100],minister:['Finance minister',75],advocate:['Civil rights advocate',65]};
const bills={
 bank:['Central & reserve bank',160,240,9,'minister','delegate','+£15/month and a one-time £350 credit reserve.'],
 antitrust:['Break up monopolies',120,210,8,'jurist','judge','Ends exclusive charters and their grievances.'],
 monopoly:['Exclusive trading charters',80,110,5,'minister','delegate','Protect monopolies for £20/month. Legal grievances rise 4 every six months.'],
 disclosure:['Public accounts act',100,165,6,'minister','judge','Disclose political funding, cut lobbying power by roughly two thirds and prohibit new patronage deals. Existing contracts run to term.'],
 charter:['Written constitution',210,360,12,'jurist','delegate','Ratify a charter with a choice of executive powers.'],
 jury:['Trial by jury',90,130,6,'jurist','judge','Reduces legal grievances each month.'],
 equality:['Equal civil rights',120,180,8,'advocate','judge','Equal standing in civil courts. Reduces racial grievances over time.'],
 tax:['Tax relief act',65,110,4,'minister','delegate','Caps land taxes at normal and eases tax unrest.'],
 pressLaw:['Freedom of the press',85,95,5,'jurist','advocate','Improves approval quarterly unless the sedition act is in force.'],
 sedition:['Sedition act',65,90,3,'minister','judge','Restricts dissent. +8 stability now, but legal grievances grow.'],
 repeal:['Repeal the sedition act',40,55,2,'delegate','jurist','Ends restrictions on dissent.']
};
function civicInit(){
 S.culture??={fame:0,total:0};
 S.civic??={staff:{},laws:{},race:slaveLand(me)&&!me.emancipated?28:5,legal:8,tax:0,lobby:0,mode:'Representative'};
}
function chambers(){
 const c=S.civic;
 if(S.epoch&&hid(me)===1)return ['Second Republic','National Assembly'];
 if(hid(me)===1&&c.laws.charter)return ['Constitutional legislature','Corps législatif','Sénat conservateur'];
 return (!made()&&assemblies[me.i])||(c.laws.charter&&c.mode==='Representative'?['National legislature','Elected assembly']:['Government','Council of state'])
}
function votes(){
 const c=S.civic;
 return chambers().slice(1).map((name,i)=>{
 const reform=['equality','charter','pressLaw'].includes(c.draft?.k);
 const base=i%2?me.stab:me.approval;
 const support=C(Math.round(28+Math.round((S.network[1]-55)/8)+base*.5+influence(c.draft?.k)+(me.office.shift[i]||0)+c.lobby+unionVote(c.draft?.k)+cause(c.draft?.k,i)+rgv(me,'vote')-(i%2&&reform?12:0)-(i%2===0&&S.tax===3?12:0)-(c.draft?.k==='sedition'&&i%2===0?12:0)),0,100);
 return {name,support}
 });
}
function hireOffice(k){
 const c=S.civic,[name,cost]=offices[k];
 if(c.staff[k]||me.cash<cost)return 'Appointment unavailable';
 me.cash-=cost;c.staff[k]=true;return name+' appointed'
}
function legalOrder(k,mode){
 const c=S.civic,[name,start,end,months,writer,sponsor]=bills[k];
 if(c.laws[k]||k==='repeal'&&!c.laws.sedition)return 'Unavailable';
 const gate=lawGate(k);if(gate)return gate;
 if(!c.draft){
 if(!c.staff[writer]||me.cash<start)return 'Appoint the drafter and fund the project first';
 me.cash-=start;c.draft={k,mode,due:S.mo+Math.max(1,months-(me.typewriter?1:0))};c.lobby=S.age?.push&&[k,'*'].includes(S.age.push.k)?S.age.push.v:0;if(c.lobby)S.age.push=null;log(name+' enters drafting.');return
 }
 if(c.draft.k!==k||S.mo<c.draft.due||!c.staff[sponsor]||(!c.draft.sponsored&&me.cash<end))return 'Check drafting time, sponsor and funds';
 const threshold=k==='charter'||k==='income'&&c.struck?.income?67:51;
 if(rolled.has(k)){if(!rollCall(k))return loseVote(k)}else if(votes().some(v=>v.support<threshold))return 'Insufficient support. Seek a compromise.';
 if(!c.draft.sponsored)me.cash-=end;c.laws[k]=sim.year();
 if(k==='bank')me.cash+=350;
 if(k==='antitrust'){S.trust=false;delete c.laws.monopoly}
 if(k==='monopoly'){S.trust=true;delete c.laws.antitrust}
 if(k==='charter'){c.mode=c.draft.mode;if(c.mode==='Executive')me.stab=Math.min(100,me.stab+10);me.gov=c.mode==='Representative'?'Representative constitutional government':'Chartered executive';c.legal+=c.mode==='Representative'?-8:15}
 if(k==='equality'){c.race-=15;c.legal+=10}
 if(k==='tax'){S.tax=Math.min(S.tax,2);c.tax-=25}
 if(k==='jury')c.legal-=12;
 if(k==='sedition'){delete c.laws.repeal;c.legal+=24;me.stab=C(me.stab+8,0,100)}
 if(k==='repeal'){delete c.laws.sedition;c.legal-=24}
 for(const key of ['legal','tax','race'])c[key]=C(c[key],0,100);
 delete c.draft;c.lobby=0;if(rolled.has(k))enact(k);if(S.epoch)note('law',name);log(name+' ratified in '+sim.year()+'.');return 'Ratified'
}
function compromise(){
 const c=S.civic;
 if(!c.draft||c.lobby>=50||me.cash<35||c.last===S.mo)return;
 me.cash-=35;c.lobby+=10;c.last=S.mo
}
function tension(){const c=S.civic;return Math.min(100,c.race+c.tax+c.legal)}
function civicTurn(){
 const c=S.civic,l=c.laws;
 const before=tension();
 c.tax=C(c.tax+(S.tax===3?4:S.tax===1?-5:-2),0,100);
 c.legal=C(c.legal+(l.sedition?3:0)+(me.approval<40?2:0)-(l.jury?1:0)-(l.charter&&c.mode==='Representative'?1:0),0,100);
 c.race=C(c.race+(slaveLand(me)&&!me.emancipated&&S.mo%3===0?1:0)-(l.equality?2:me.emancipated?1:0),0,100);
 if(l.pressLaw&&!l.sedition&&S.mo%3===0)me.approval=Math.min(100,me.approval+2);
 if(c.draft?.due===S.mo)log(bills[c.draft.k][0]+' ready for a vote in Cabinet.');
 if(!c.war){
 if(before<70&&tension()>=70)log('Civil war warning · Open Cabinet to address grievances.');
 if(tension()<100||S.mo<(c.truce||0))return;
 const provinces=sim.own(me.i).filter(r=>r.id!==me.cap);
 if(!provinces.length)return;
 const ids=provinces.slice(0,Math.ceil(provinces.length/3)).map(r=>r.id);
 const defect=Math.floor(me.army*.3);me.army-=defect;
 c.war={ids,army:Math.max(4,defect),last:-1};
 log('Civil war! '+defect+' regiments defected. Open Cabinet to negotiate or fight.');
 }else{
 c.war.ids=c.war.ids.filter(id=>S.R[id].owner===me.i&&id!==me.cap);
 if(!c.war.ids.length){endRevolt();return}
 me.stab=Math.max(0,me.stab-2);
 }
}
function endRevolt(){
 const c=S.civic;delete c.war;c.tax=0;c.legal=Math.min(c.legal,15);c.race=Math.min(c.race,40);c.truce=S.mo+12;log('Civil war ended. A twelve-month armistice begins.')
}
function negotiateRevolt(){
 const c=S.civic;
 if(!c.war||me.cash<150||S.tax===3||c.laws.sedition)return;
 me.cash-=150;endRevolt()
}
function civilResult(won){
 const w=S.civic.war;w.last=S.mo;
 if(won){w.ids.shift();if(!w.ids.length)endRevolt()}
 else{me.army=Math.max(0,me.army-2);me.stab=Math.max(0,me.stab-6)}
 const msg=won?'Government forces restored control.':'The rebels held. Two regiments lost and stability fell by six.';
 log(msg);return msg
}

// Opening courts and first transitions, rounded to campaign months.
// Later reigns and election results are simulated, not a historical timeline.
const courts=[
 ['King','George III',240,'George IV','King'],
 ['First Consul','Napoleon Bonaparte',119,'Jean-Jacques Cambacérès'],
 ['Holy Roman Emperor','Francis II',422,'Ferdinand I','Emperor'],
 ['King','Frederick William III',485,'Frederick William IV'],
 ['Emperor','Paul I',14,'Alexander I'],
 ['King','Charles IV',98,'Ferdinand VII'],
 ['Queen','Maria I',194,'John VI','King'],
 ['King','Gustav IV Adolf',110,'Charles XIII'],
 ['King','Christian VII',98,'Frederick VI'],
 ['Commander-in-chief','Toussaint Louverture',180,'Jean-Jacques Dessalines','Head of state'],
 ['Sultan','Selim III',88,'Mustafa IV'],
 ['Shah','Fath-Ali Shah',417,'Mohammad Shah'],
 ['Peshwa','Baji Rao II',221,'Amrit Rao'],
 ['Emperor','Jiaqing',247,'Daoguang'],
 ['Shogun','Tokugawa Ienari',448,'Tokugawa Ieyoshi'],
 ['King','Jeongjo',6,'Sunjo'],
 ['King','Rama I',111,'Rama II'],
 ['Asantehene','Osei Kwame Panyin',36,'Opoku Fofie'],
 ['Sultan','Moulay Sulayman',274,'Moulay Abd al-Rahman'],
 ['President','John Adams',14,'Thomas Jefferson']
];
const crownLine=[[365,'King','William IV'],[449,'Queen','Victoria'],[1212,'King','Edward VII'],[1324,'King','George V']];
function termDate(m){return D.MONTH[m%12]+' '+(1800+Math.floor(m/12))}
function initCourts(){
 for(const n of S.N){
 if(n.office)continue;
 const [title,nm,due,heir]=courts[n.i];
 n.office={title,due,heir,term:hid(n)===19?48:hid(n)===1?120:0,round:0,mandate:1,shift:[0,0],vice:hid(n)===19?'Thomas Jefferson':''};
 n.leader={nm};
 if(hid(n)===19)n.office.session=14;
 if(hid(n)===0)n.office.session=30;
 if(hid(n)===1){
 n.office.session=12;
 n.office.consuls=[{nm:'Jean-Jacques Cambacérès',due:119},{nm:'Charles-François Lebrun',due:59}];
 }
 // Catch up legacy saves without replaying political effects or consuming RNG.
 while(n.office.due<=S.mo)rotateOffice(n,true);renewConsuls(n);
 while(n.office.session<=S.mo)n.office.session+=sessionLength(n);
 if(hid(n)===9&&S.mo>=48)n.office.title='Head of state';
 if(hid(n)===2&&S.mo>=55)n.office.title='Emperor';
 }
 for(const t of Object.values(S.ties||{})){t.la??=S.N[t.a]?.leader?.nm;t.lb??=S.N[t.b]?.leader?.nm}
}
function sessionLength(n){return hid(n)===19?24:hid(n)===0?84:S.epoch?36:12}
function incumbentScore(n){
 return (n===me?influence()+unionSeat():0)+Math.round(.7*n.approval+.3*n.stab)+(n.office.campaign||0)-(n===me?Math.floor(tension()/8):0)-Math.max(0,n.office.mandate-2)*8
}
function rotateOffice(n,legacy=false){
 const o=n.office,old=n.leader.nm,i=n.i;
 const stays=o.term&&!legacy&&!o.retire&&incumbentScore(n)>=50;
 if(!stays){
 n.leader.nm=o.heir;o.mandate=1;if(S.epoch&&!legacy&&ruleOf('rivals')!=='real'&&luck('heir'+i).chance(.3))n.aim=luck('aim'+i).pick(Object.keys(aims));
 if(!legacy)for(const [key,t] of Object.entries(S.ties||{}))if(t.a===i||t.b===i)delete S.ties[key];
 }else o.mandate++;
 o.round++;
 if(o.term){
 o.due+=o.term;
 if(i===19&&S.epoch){if(!stays||!o.vice)o.vice=nominee(o.round,1);o.heir=personOf(n,o.round+5)}else if(i===19){
 const pool=['Thomas Jefferson','James Madison','James Monroe','John Quincy Adams','Andrew Jackson','Martin Van Buren'];
 if(!stays||!o.vice)o.vice=o.round===1?'Aaron Burr':nominee(o.round,1);
 o.heir=pool.slice(o.round).find(x=>x!==n.leader.nm)||nominee(o.round,0)
 }else o.heir=S.epoch?personOf(n,o.round):nominee(o.round,2);
 o.retire=false;o.campaign=0;
 }else{
 if(S.epoch&&i===0)o.nextTitle='King';o.title=o.nextTitle||courts[i][4]||courts[i][0];
 const next=i===0&&crownLine[o.round-1+(S.epoch?3:0)];
 if(next){[o.due,o.nextTitle,o.heir]=next}
 else{
 o.due+=12*(12+(i*7+o.round*5)%19);
 o.nextTitle=i===0?'King':o.title;
 o.heir=S.epoch?(['crown','auto'].includes(regimeOf(n))?crownName(n,o.round):personOf(n,o.round)):royalSuccessor(i,o.round)
 }
 }
 if(!legacy&&(n===me||n!==me&&sim.P(n.i,me.i)?.al))log(n.name+' · '+(stays?old+' retained office.':o.title+' '+n.leader.nm+' succeeded '+old+'.'));
}
function nominee(r,type){
 if(made())return ownName('nominee'+r+'/'+type+'/'+S.mo);
 const first=type===2?['Louis','Pierre','Jean','Charles','Jacques','Henri']:['William','Henry','Charles','James','John','Samuel'];
 const last=type===2?['Mercier','Laurent','Bernard','Leroux','Duval','Lefèvre','Martin']:['Brooks','Hale','Reed','Cole','Morgan','Hayes','Ward'];
 return first[(r+type)%6]+' '+last[(r*3+type)%7]
}
function royalSuccessor(i,r){
 if(made())return ownName('heir'+i+'/'+r);
 const names=['Albert','Henri','Karl','Wilhelm','Nikolai','Alfonso','Pedro','Gustav','Christian','Laurent','Mehmed','Abbas','Madhav Rao','Yong','Tokugawa Haru','Yi Jun','Rama','Osei','Moulay Ali'];
 return names[i]+' '+(r+4)
}
function renewConsuls(n){
 const o=n.office;
 for(const [j,x] of (o.consuls||[]).entries()){
 while(x.due<=S.mo){
 x.due+=120;
 if(x.nm===n.leader.nm||n.stab<50)x.nm=nominee(Math.floor(x.due/120)+j+3,2)
 }
 }
}
function officeTurn(n){
 const o=n.office;
 if(!S.epoch&&hid(n)===9&&S.mo>=48)o.title='Head of state';
 if(hid(n)===2&&S.mo>=55)o.title='Emperor';
 if(hid(n)===19&&S.mo===o.due-4&&n===me)log('Presidential term ends in March. Review the ticket in Cabinet.');
 if(S.mo>=o.due)rotateOffice(n);renewConsuls(n);
 if(S.mo>=o.session){
 const change=C(Math.round((n.approval-55)/3),-15,12);
 o.shift=[change,hid(n)===19?Math.round((o.shift[1]*2+change)/3):0];
 if(hid(n)===1)o.shift[0]=Math.round(change/5);
 o.session+=sessionLength(n);
 if(n===me)log(chambers()[0]+' · Membership renewed. Check projected votes in Cabinet.')
 }
}
function seekTerm(retire){
 const o=me.office;
 if(!o.term||o.due-S.mo>12||o.retire)return;
 if(retire)o.retire=true;
 else if(me.cash>=60&&!o.campaign){me.cash-=60;o.campaign=8}
}

// Fictional repertoire. Revenue is credited once per month through budget().
const repertoire=[
 ['Play','The Minister’s Missing Coat','Capital Players',24,2,430],
 ['Drama','The Last Ferry Home','Lantern Theatre Company',48,3,560],
 ['Concert','Songs of the Open Road','Amara Bell · vocalist',40,2,640],
 ['Recital','The Winter Garden','Émile Renard · violinist',58,3,610],
 ['Opera','A Crown of Salt','Isabel Costa & the Harbour Orchestra',95,4,760]
];
function attendance(i,publicity=false){
 const audience=repertoire[i][5],c=S.culture;
 const access=1+.25*me.lamp+.6*me.civilAir+me.jetliner+Math.min(.2,me.roads*.03)+(me.rail?.25:0)+(me.cars?.15:0);
 const safety=(sim.atWar(me.i)?.7:1)*(S.civic.war?.45:1)*(.45+me.stab/150);
 const draw=(S.epoch?showBoost(me):1)*(1+c.fame/100)*(publicity?1.45:1)*(c.last===i?.7:1);
 const visitors=Math.round(audience*access*safety*draw);
 return {visitors,income:Math.floor(visitors/25)}
}
function bookShow(i){
 const c=S.culture,[type,title,artist,fee,months]=showOf(i);
 if(c.show||me.cash<fee)return 'Booking unavailable';
 me.cash-=fee;c.show={i,left:months,paid:fee,visitors:0,gross:0,publicity:false};
 log(artist+' booked for '+title+' in '+me.city+'.');
}
function portraits(){
 const s=S.culture.show;
 if(!me.photo||!s||s.publicity||me.cash<10)return;
 s.publicity=true;s.paid+=10;me.cash-=10;
 log('Portraits of '+showOf(s.i)[2]+' circulate in illustrated advertisements.')
}
function cultureTurn(){
 const c=S.culture,s=c.show;
 if(!s)return;
 const a=attendance(s.i,s.publicity);
 s.visitors+=a.visitors;s.gross+=a.income;c.total+=a.visitors;
 if(--s.left)return;
 const net=s.gross-s.paid;
 c.last=s.i;c.fame=Math.min(60,c.fame+(net>0?4:1));
 if(net>0)me.approval=Math.min(100,me.approval+2);
 c.report=showOf(s.i)[1]+' · '+s.visitors+' visitors · Net '+(net<0?'−':'')+'£'+Math.abs(net);
 log(c.report);delete c.show
}
function photograph(){
 const r=S.R[selected];
 if(!me.photo||sim.year()<1855||me.cash<15||r.owner<0||!sim.war(me.i,r.owner)||surveyed(r.id))return 'Survey unavailable';
 me.cash-=15;S.culture.survey={id:r.id,until:S.mo+12};
 return 'Field plates prepared · 12 months'
}
function surveyed(id){
 const p=S.culture?.survey;
 return p&&p.id===id&&p.until>S.mo
}

// Fictional households. Private fortunes are measured in millions, public budgets in game pounds.
const houses=[
 ['Vale','Textiles','Favors low taxes and opposes sedition.'],
 ['Mercer','Shipping','Wants peace and commercial treaties.'],
 ['Bell','Newspapers','Supports civil rights and a free press.']
];
function influenceInit(){
 S.influence??={guard:false,houses:houses.map((_,i)=>({wealth:[2.5,1.8,1.3][i],until:0,cool:0}))}
}
function patronPosition(i){
 const c=S.civic,l=c.laws;
 if(i===0)return S.tax===3||l.sedition?-1:S.tax===1||l.tax?1:0;
 if(i===1)return sim.atWar(me.i)?-1:S.trades.some(x=>x.includes(me.i))?1:0;
 return l.sedition?-1:l.pressLaw||l.equality?1:0
}
function leverage(i,bill){
 const h=S.influence.houses[i],active=h.until>S.mo;
 let side=active?1:patronPosition(i);
 if(bill){
 const pref=[{tax:1,sedition:-1,repeal:1},{jury:1,tax:1},{pressLaw:1,equality:1,sedition:-1,repeal:1}][i][bill];
 if(pref)side=pref;
 if(['disclosure','antitrust'].includes(bill))side=-1;if(['bank','monopoly'].includes(bill))side=1;
 }
 const weight=Math.min(9,Math.floor(h.wealth*2)+1);
 return side*Math.ceil(weight/(S.civic.laws.disclosure?3:S.civic.laws.ballotbox?1.5:1))
}
function influence(bill){return houses.reduce((sum,_,i)=>sum+leverage(i,bill),0)}
function patronageCost(billing=false){return S.influence.houses.filter(h=>h.until>S.mo-(billing?1:0)).length*5+(S.influence.guard?4:0)}
function acceptPatron(i){
 const h=S.influence.houses[i];
 if(S.civic.laws.disclosure||h.cool>S.mo||h.wealth<1.2)return;
 h.wealth-=.15;h.until=S.mo+18;h.cool=S.mo+36;
 me.cash+=150;S.civic.legal=C(S.civic.legal+10,0,100);
 log('House '+houses[i][0]+' finances the treasury. Public contracts awarded for 18 months.')
}
function threat(n){
 const domestic=n===me;
 const stress=(domestic?tension()/100:0)+Math.max(0,50-n.stab)/50;
 return (.001+.012*stress+(domestic&&S.civic.war?.04:0))*(domestic&&S.influence.guard?.25:1)
}
function successionCrisis(n){
 const o=n.office,old=n.leader.nm;
 if(o.term){
 const next=hid(n)===19?o.vice:o.consuls?.[0].nm;
 n.leader.nm=next||o.heir;
 if(hid(n)===19)o.vice='';
 else if(o.consuls)o.consuls[0].nm=nominee(o.round+5,2);
 if(o.heir===n.leader.nm)o.heir=hid(n)===19?nominee(o.round+2,0):nominee(o.round+7,2);
 o.campaign=0;o.retire=false;o.mandate=1;
 for(const [key,t] of Object.entries(S.ties||{}))if(t.a===n.i||t.b===n.i)delete S.ties[key];
 }else rotateOffice(n);
 n.stab=Math.max(0,n.stab-12);o.safeUntil=S.mo+24;
 const news=n.name+' · '+old+' was assassinated. '+n.leader.nm+' takes office. Stability −12.';
 log(news);
 if(n===me){S.influence.news=news;S.influence.alert=S.mo}
}
function politicalTurn(){
 if(S.mo%3)return;
 const I=S.influence;
 I.houses.forEach((h,i)=>{
 const growth=[Math.min(10,me.mills),Math.min(10,me.fleet),me.press?5:1][i];
 h.wealth=C(h.wealth+.006*growth+.04*patronPosition(i)+(h.until>S.mo?.08:0),1,12)
 });
 const rng=new D.Rng(S.seed+' courts '+S.mo);
 for(const n of sim.live()){
 if(S.mo<(n.office.safeUntil||0)||!rng.chance(threat(n)))continue;
 if(n===me&&S.arrived)continue;
 successionCrisis(n)
 }
}

// Grow islands in open water. Only the new cell IDs and their provinces are saved.
// An empty ring of sea cells keeps each island separate, even on rerolled maps.
function chartIslands(){
 if(S.extension?.length)return;
 const powers=sim.live().sort((a,b)=>a.i-b.i);
 if(!powers.length)return;
 const [a,b=a]=powers;
 const plans=[
 ['Crown Island',.16,.36,[[a,'Westhaven','forest'],[b,made()?'Eastport':'Port Est','hills']]],
 ['Isle of Pines',.84,.64,[[b,made()?'Greenbank':'Belle Rive','farm'],[a,'Pinewatch','forest']]],
 ['Gull Island',.15,.68,[[a,'Gull Island','hills']]],
 [made()?'Green Isle':'Île Verte',.85,.31,[[b,made()?'Green Isle':'Île Verte','forest']]]
 ];
 const water=G.cells.filter(c=>!c.edge&&!c.land&&c.nb.every(j=>!G.cells[j].land)&&
 c.poly.every(([x,y])=>x>6&&x<G.W-6&&y>6&&y<G.H-6));
 const blocked=new Set(),groups=[],regions=[];
 for(const [name,x,y,ports] of plans){
  const distance=c=>Math.hypot(c.x-x*G.W,c.y-y*G.H);
  const pool=water.filter(c=>!blocked.has(c.id)).sort((u,v)=>distance(u)-distance(v));
  const first=pool.find(c=>ports.length===1||pool.some(p=>c.nb.includes(p.id)));
  if(!first)continue;
  const cells=[first];
  if(ports.length>1)cells.push(pool.find(p=>first.nb.includes(p.id)));
  cells.sort((u,v)=>u.x-v.x);
  groups.push(cells.map((c,j)=>{
   blocked.add(c.id);for(const id of c.nb)blocked.add(id);
   const [n,nm,terr]=ports[j],owner=n.i;
   regions.push({id:S.R.length+regions.length,island:name,nm,division:'Island port',owner,ctrl:owner,core:owner,
    pop:.24,farm:terr==='farm'?1.2:.6,mine:.28,nrg:.1,fac:.3,inf:1,fort:1,dev:0,unr:0,wx:1,
    res:terr==='farm'?'Grain':terr==='hills'?'Iron':'Coal',sg:null});
   return [c.id,terr,terr==='hills'?.85:.42]
  }))
 }
 if(!groups.length)return;
 const oldLanes=G.lanes.length;
 const expanded=G.extend(groups);
 G=sim.G=expanded;S.extension=groups;S.R.push(...regions);
 // Append only. Existing concessions, voyages, and canal orders use route indices.
 for(const l of G.lanes.slice(oldLanes))addTradeRoute(l.a,l.b,true);
 return 'Island ports added to the chart.'
}
